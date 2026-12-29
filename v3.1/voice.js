// Voice chat. Whoever turns their microphone on opens a one-way line to each other person in the room, straight between the two
// computers and scrambled on the way. Nothing goes through a server and nothing is kept. Mouths move from the sound itself.
import * as A from './audio.js';
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rid=()=>Math.random().toString(36).slice(2,9);
const WANT=id=>({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(id?{deviceId:{exact:id}}:{})}});
export const canTalk=()=>!!navigator.mediaDevices?.getUserMedia&&'RTCPeerConnection'in window;
// how loud somebody is, 0 to about 1.1, above whatever hum their microphone always has
class Ear{constructor(node){const c=node.context;this.an=c.createAnalyser();this.an.fftSize=1024;this.buf=new Float32Array(1024);node.connect(this.an);this.src=node;this.fl=.004;this.v=0;this.t=performance.now()}
 get(){const t=performance.now(),d=Math.min(.2,(t-this.t)/1000);if(d<.008)return this.v;this.t=t;this.an.getFloatTimeDomainData(this.buf);let s=0;for(const x of this.buf)s+=x*x;const r=Math.sqrt(s/this.buf.length);this.fl+=(r-this.fl)*(1-Math.exp(-d*(r<this.fl?6:.05)));this.fl=Math.min(this.fl,.02);const db=20*Math.log10(Math.max(r,1e-5)/Math.max(this.fl*2.2,.0035));return this.v=clamp(db/22,0,1.1)}}
// what goes wrong when a microphone won't open, in words somebody can do something about
const WHY=e=>e?.name==='NotAllowedError'||e?.name==='SecurityError'?['Your browser is blocking the microphone','Click the lock or the microphone next to the web address, allow it, then try again']:e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?['No microphone found','Plug one in, then try again']:e?.name==='NotReadableError'?['That microphone is busy','Something else is using it. Close that, or pick another one in Settings']:['The microphone wouldn\'t start','Try again, or pick another one in Settings'];
export class Voice{
 // o: say(title,text), changed(), get(k,d), set(k,v)
 constructor(o){this.o=o;this.net=null;this.on=false;this.mu=false;this.me=0;this.st=null;this.ear=null;this.out=new Map();this.inn=new Map();this.id=o.get('mic','');this.vol=o.get('vvol',1);this.per=o.get('vper',{});this.tn=0;this.busy=false;
  navigator.mediaDevices?.addEventListener?.('devicechange',()=>this.devs())}
 // ---- your own microphone
 async open(id){try{return await navigator.mediaDevices.getUserMedia(WANT(id))}catch(e){if(id&&/NotFound|Overconstrained/.test(e?.name)){this.lost=true;return navigator.mediaDevices.getUserMedia(WANT(''))}throw e}}
 async take(){const s=await this.open(this.id),t=s.getAudioTracks()[0];t.onended=()=>{if(this.st===s)this.gone()};const old=this.st;this.st=s;A.unlock();const c=A.ctx();if(c){try{this.node?.disconnect()}catch{}this.node=c.createMediaStreamSource(s);this.ear=new Ear(this.node)}t.enabled=!this.mu||!!this.tn;for(const q of this.out.values())q.tx?.replaceTrack(t).catch(()=>{});old?.getTracks().forEach(q=>{q.onended=null;q.stop()});if(this.lost){this.lost=false;this.o.say('Your microphone isn\'t plugged in',`Using ${this.name()} instead`)}this.devs();return s}
 drop(){this.st?.getTracks().forEach(t=>{t.onended=null;t.stop()});this.st=null;this.ear=null;try{this.node?.disconnect()}catch{}this.node=null;this.me=0}
 name(){return this.st?.getAudioTracks()[0]?.label||'another microphone'}
 async gone(){if(!this.on&&!this.tn)return;try{await this.take();this.o.say('Your microphone was unplugged',`Using ${this.name()} now`)}catch{this.stop();this.o.say('Your microphone was unplugged','Plug it back in, then turn voice on again')}this.o.changed()}
 async start(){if(this.on||this.busy)return;if(!canTalk()){this.o.say('Voice doesn\'t work in this browser','Try Chrome, Edge or Safari');return}this.busy=true;this.o.changed();try{if(!this.st)await this.take();this.on=true;this.mu=false;this.st.getAudioTracks()[0].enabled=true;this.o.set('voice',1);this.tell();this.dialAll()}catch(e){if(!this.tn)this.drop();this.o.say(...WHY(e))}this.busy=false;this.o.changed()}
 stop(keep){this.on=false;this.mu=false;if(!keep)this.o.set('voice',0);for(const k of[...this.out.keys()])this.shut(k,true);if(!this.tn)this.drop();this.tell();this.o.changed()}
 mute(v=!this.mu){if(!this.on)return;this.mu=v;const t=this.st?.getAudioTracks()[0];if(t)t.enabled=!v||!!this.tn;for(const q of this.out.values())q.tx?.replaceTrack(v?null:t).catch(()=>{});this.tell();this.o.changed()}
 // the test bar in Settings: only you see it, nobody hears it unless your voice was on already
 async test(v){if(v===!!this.tn)return;if(v){this.tn=1;try{if(!this.st)await this.take();else this.st.getAudioTracks()[0].enabled=true}catch(e){this.tn=0;if(!this.on)this.drop();this.o.say(...WHY(e))}}else{this.tn=0;if(!this.on)this.drop();else if(this.mu)this.st.getAudioTracks()[0].enabled=false}this.o.changed()}
 async use(id){this.id=id;this.o.set('mic',id);if(this.st)try{await this.take()}catch(e){this.o.say(...WHY(e));this.id='';this.o.set('mic','');try{await this.take()}catch{this.tn=0;this.stop(true)}}this.o.changed()}
 async devs(){if(!navigator.mediaDevices?.enumerateDevices)return this.list=[];let l=[];try{l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default'&&d.deviceId!=='communications')}catch{}this.list=l;this.named=l.some(d=>d.label);this.o.changed('devs');return l}
 // ---- the room
 join(net){this.net=net;this.inn.clear();this.out.clear()}
 leave(){for(const k of[...this.out.keys()])this.shut(k,true);for(const k of[...this.inn.keys()])this.hush(k);this.net=null;this.on=false;this.mu=false;if(!this.tn)this.drop()}
 tell(sid){this.net?.send('vs',{on:this.on?1:0,mu:this.mu?1:0,v:1},sid?{to:sid}:{})}
 link(p){this.tell(p.sid);if(this.on&&p.vs)this.dial(p)}
 bye(p){this.shut(p.sid);this.hush(p.sid)}
 state(m,p){if(!m)return;const nw=!p.vs;p.vs={on:!!m.on,mu:!!m.mu};if(!m.on)this.hush(p.sid);if(nw&&this.on)this.dial(p);if(nw)this.tell(p.sid);this.o.changed()}
 dialAll(){if(this.net)for(const p of this.net.peers.values())if(p.vs)this.dial(p)}
 // a line out to one person
 async dial(p,n=0){if(!this.on||!this.st||!p.live)return;this.shut(p.sid);const pc=new RTCPeerConnection(ICE),q={pc,id:rid(),n,ice:[]};this.out.set(p.sid,q);const t=this.st.getAudioTracks()[0],to={to:p.sid};q.tx=pc.addTransceiver(t,{direction:'sendonly',streams:[this.st]}).sender;if(this.mu)q.tx.replaceTrack(null).catch(()=>{});
  pc.onicecandidate=e=>{if(e.candidate)this.net?.send('vc',{id:q.id,s:'o',c:e.candidate.toJSON()},to)};
  const again=()=>{if(this.out.get(p.sid)!==q||q.dead)return;q.dead=1;if(q.n<3&&p.live)setTimeout(()=>{if(this.on&&this.out.get(p.sid)===q)this.dial(p,q.n+1)},1500*(q.n+1));else{p.vbad=true;this.net?.send('vc',{id:q.id,bad:1},to);this.o.changed()}};
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')again();else if(pc.connectionState==='connected'){q.up=true;q.n=0;p.vbad=false;this.o.changed()}};setTimeout(()=>{if(!q.up)again()},14000);
  try{await pc.setLocalDescription(await pc.createOffer());this.net?.send('vc',{id:q.id,o:pc.localDescription.sdp},to)}catch{again()}}
 shut(sid,say){const q=this.out.get(sid);if(!q)return;this.out.delete(sid);q.dead=1;try{q.pc.close()}catch{}if(say)this.net?.send('vc',{id:q.id,x:1},{to:sid})}
 async msg(m,p){if(!m||typeof m.id!=='string')return;
  if(typeof m.o==='string'){this.hush(p.sid);const pc=new RTCPeerConnection(ICE),q={pc,id:m.id,ice:[]};this.inn.set(p.sid,q);p.vbad=false;pc.onicecandidate=e=>{if(e.candidate)this.net?.send('vc',{id:q.id,s:'a',c:e.candidate.toJSON()},{to:p.sid})};pc.ontrack=e=>this.play(p,q,e);
   try{await pc.setRemoteDescription({type:'offer',sdp:m.o});for(const c of q.ice.splice(0))pc.addIceCandidate(c).catch(()=>{});q.rd=1;await pc.setLocalDescription(await pc.createAnswer());this.net?.send('vc',{id:q.id,a:pc.localDescription.sdp},{to:p.sid})}catch(e){console.warn('voice',e.message)}return}
  const mine=m.s!=='o'&&!m.x&&!m.bad,q=(mine?this.out:this.inn).get(p.sid);if(!q||q.id!==m.id)return;
  if(m.x){this.hush(p.sid);return}if(m.bad){p.vbad=true;this.o.changed();return}
  if(typeof m.a==='string'){try{await q.pc.setRemoteDescription({type:'answer',sdp:m.a});q.rd=1;for(const c of q.ice.splice(0))q.pc.addIceCandidate(c).catch(()=>{})}catch{}return}
  if(m.c){if(q.rd)q.pc.addIceCandidate(m.c).catch(()=>{});else q.ice.push(m.c)}}
 // somebody's voice arriving: an <audio> keeps it flowing, and the game's own sound engine places it in the room
 play(p,q,e){const s=e.streams[0]||new MediaStream([e.track]);q.s=s;const a=q.a=new Audio();a.muted=true;a.srcObject=s;a.play().catch(()=>{});A.unlock();const c=A.ctx();if(!c)return;if(!this.bus){this.bus=c.createGain();const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;this.bus.connect(k);k.connect(c.destination)}q.n1=c.createMediaStreamSource(s);q.ear=new Ear(q.n1);q.g=c.createGain();q.g.gain.value=0;q.pan=c.createStereoPanner?.();q.n1.connect(q.g);if(q.pan){q.g.connect(q.pan);q.pan.connect(this.bus)}else q.g.connect(this.bus);this.o.changed()}
 hush(sid){const q=this.inn.get(sid);if(!q)return;this.inn.delete(sid);try{q.pc.close();q.n1?.disconnect();q.g?.disconnect();q.pan?.disconnect()}catch{}if(q.a){q.a.srcObject=null}q.v=0}
 // ---- every frame. where(p): how far, how much to the side, and whether they can be heard at all
 step(where){this.me=this.ear&&(this.on&&!this.mu||this.tn)?this.ear.get():0;const c=A.ctx();for(const[sid,q]of this.inn){const p=this.net?.peers.get(sid);if(!p||!q.ear)continue;const live=p.vs?.on&&!p.vs.mu;q.v=live?q.ear.get():0;const w=where(p),k=this.mine(p),near=1/(1+Math.pow(Math.max(0,w.d-.9)*.62,1.35));const g=w.ok&&!k.m?near*1.5*k.v*this.vol:0;const t=c.currentTime;q.g.gain.setTargetAtTime(g,t,.06);q.pan?.pan.setTargetAtTime(clamp(w.pan,-.85,.85),t,.05);q.far=!w.ok}}
 talk(sid){const q=this.inn.get(sid);return q&&!q.far?q.v||0:0}
 // how loud you have each person: kept by name, on this device
 key(p){return String(p.me?.name||'').toLowerCase()}mine(p){const k=this.per[this.key(p)];return{v:Number.isFinite(k?.v)?k.v:1,m:!!k?.m}}
 turn(p,o){this.per[this.key(p)]={...this.mine(p),...o};this.o.set('vper',this.per);this.o.changed('per')}
 setVol(v){this.vol=v;this.o.set('vvol',v)}
}
