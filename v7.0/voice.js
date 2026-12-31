// Voice chat. Whoever turns their microphone on opens a one-way line to each other person in the room, straight between the two
// computers and scrambled on the way. Nothing goes through a server and nothing is kept. Mouths move from the sound itself.
import * as A from './audio.js';
import {Packer,Unpacker,canAir} from './air.js';
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rid=()=>Math.random().toString(36).slice(2,9);
const WANT=(id,own,ph)=>({audio:{echoCancellation:!ph,noiseSuppression:!own,autoGainControl:!own,...(id?{deviceId:{exact:id}}:{})}});
// what's in the way of voice on this browser, if anything
export const why=()=>!isSecureContext?'http':!('RTCPeerConnection'in window)?'calls':!navigator.mediaDevices?.getUserMedia?'nomic':'';
export const canTalk=()=>!why();
// loudness to mouth. Normal talking, brought to the same level for everybody, opens it about a third; twice as loud, twice as far
const LV=70,T=-27;/* quiet talking still moves it */export const open=db=>db<-51?0:db<T?.315*Math.pow((db+51)/(T+51),1.35):clamp(.36*Math.pow(10,(db-T)/20*.92)-.045,0,1.1);
let PROC=null;const procs=c=>PROC??=Promise.all([c.audioWorklet.addModule(new URL('./voiceproc.js',import.meta.url)),fetch(new URL('./voice/rnnoise.wasm',import.meta.url)).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()})]).then(q=>q[1]).catch(e=>{PROC=null;throw e});
// how loud somebody is, as it reaches you
class Ear{constructor(node){const c=node.context;this.an=c.createAnalyser();this.an.fftSize=1024;this.buf=new Float32Array(1024);node.connect(this.an);this.v=0;this.t=0}
 get(){const t=performance.now();if(t-this.t<8)return this.v;this.t=t;this.an.getFloatTimeDomainData(this.buf);let s=0;for(const x of this.buf)s+=x*x;return this.v=open(10*Math.log10(s/this.buf.length+1e-10))}}
// what goes wrong when a microphone won't open, in words somebody can do something about
const WHY=e=>e?.name==='NotAllowedError'||e?.name==='SecurityError'?'blocked':e?.name==='NotFoundError'||e?.name==='OverconstrainedError'?'none':e?.name==='NotReadableError'||e?.name==='AbortError'?'busy':'other';
export class Voice{
 // o: say(title,text), help(what's wrong), changed(), get(k,d), set(k,v)
 constructor(o){this.o=o;this.net=null;this.on=false;this.mu=false;this.me=0;this.st=null;this.ear=null;this.out=new Map();this.inn=new Map();this.air=new Map();this.id=o.get('mic','');this.vol=o.get('vvol',1);this.per=o.get('vper',{});this.nr=o.get('vnr',1)!==0;this.sens=o.get('vsens',.5);this.ph=!!o.get('vph',0);this.tn=0;this.busy=false;
  navigator.mediaDevices?.addEventListener?.('devicechange',()=>this.devs())}
 // ---- your own microphone
 async open(id){const own=!!window.AudioWorkletNode;try{return await navigator.mediaDevices.getUserMedia(WANT(id,own,this.ph))}catch(e){if(id&&/NotFound|Overconstrained/.test(e?.name)){this.lost=true;return navigator.mediaDevices.getUserMedia(WANT('',own,this.ph))}throw e}}
 // the microphone, through the cleaner, and out again as the track everybody gets
 async take(){const s=await this.open(this.id),t=s.getAudioTracks()[0];t.onended=()=>{if(this.st===s)this.gone()};A.unlock();const c=A.ctx(),old=this.st,ch=this.ch;let q=null;
  if(c){q={src:c.createMediaStreamSource(s)};try{const wasm=await procs(c),k='mlv.'+(t.getSettings?.().deviceId||''),n=q.w=new AudioWorkletNode(c,'clean',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit',processorOptions:{wasm:wasm.slice(0),ref:this.o.get(k,null)??undefined,sens:this.sens,nr:this.nr}});q.l=-99;let sv=0;n.port.onmessage=e=>{const m=e.data;if(m.bad)console.warn('voice',m.bad);if('l'in m){q.l=m.l;if(m.say)q.sy=performance.now();q.pk=m.pk;if(m.pk>3e-5)q.heard=1;q.at=performance.now();if(m.seen>150&&q.at-sv>5000){sv=q.at;this.o.set(k,Math.round(m.ref*10)/10)}}};q.out=c.createMediaStreamDestination();q.src.connect(n);n.connect(q.out);q.tr=q.out.stream.getAudioTracks()[0]}
   catch(e){console.warn('voice',e);q.w=null;q.ear=new Ear(q.src);try{await t.applyConstraints({echoCancellation:true,noiseSuppression:true,autoGainControl:true})}catch{}}}
 this.st=s;this.ch=q;this.tr=q?.tr||t;t.enabled=!this.mu||!!this.tn;for(const o of this.out.values())if(!this.mu)o.tx?.replaceTrack(this.tr).catch(()=>{});this.cut(ch);old?.getTracks().forEach(o=>{o.onended=null;o.stop()});if(this.lost){this.lost=false;this.o.say('Your microphone isn\'t plugged in',`Using ${this.name()} instead`)}this.devs();return s}
 cut(q){if(!q)return;try{q.src.disconnect();q.w?.port.postMessage({stop:1});q.w?.disconnect();q.tr?.stop()}catch{}}
 tune(o){if('sens'in o){this.sens=o.sens;this.o.set('vsens',o.sens)}if('nr'in o){this.nr=o.nr;this.o.set('vnr',o.nr?1:0)}this.ch?.w?.port.postMessage(o)}
 // on headphones nothing can come back round, so the browser needn't keep cutting you off while somebody else is talking
 async phones(v){this.ph=!!v;this.o.set('vph',v?1:0);if(this.st)try{await this.take()}catch(e){this.o.help(WHY(e))}this.o.changed()}
 drop(){this.st?.getTracks().forEach(t=>{t.onended=null;t.stop()});this.st=null;this.cut(this.ch);this.ch=null;this.tr=null;this.me=0}
 name(){return this.st?.getAudioTracks()[0]?.label||'another microphone'}
 async gone(){if(!this.on&&!this.tn)return;try{await this.take();this.o.say('Your microphone was unplugged',`Using ${this.name()} now`)}catch{this.stop();this.o.say('Your microphone was unplugged','Plug it back in, then turn voice on again')}this.o.changed()}
 // just: only for your own character, when there's nobody in the room to talk to
 async start(just){if(this.on||this.busy)return;{const w=why();if(w){this.o.help(w);return}}this.busy=true;this.o.changed();try{if(!this.st)await this.take();this.on=true;this.just=!!just;if(just)this.selfie=true;this.quietAt=0;this.mu=false;this.st.getAudioTracks()[0].enabled=true;if(!just)this.o.set('voice',1);this.tell();this.dialAll()}catch(e){if(!this.tn)this.drop();this.o.help(WHY(e))}this.busy=false;this.o.changed()}
 async again(){if(this.on||this.busy||why()||!this.o.get('voice',0))return false;try{const p=await navigator.permissions.query({name:'microphone'});if(p.state!=='granted')return false}catch{return false}await this.start();return this.on}
 stop(keep){this.on=false;this.mu=false;if(!keep)this.o.set('voice',0);for(const k of[...this.out.keys()])this.shut(k,true);if(!this.tn)this.drop();this.tell();this.o.changed()}
 mute(v=!this.mu){if(!this.on)return;this.mu=v;const t=this.st?.getAudioTracks()[0];if(t)t.enabled=!v||!!this.tn;for(const q of this.out.values())q.tx?.replaceTrack(v?null:this.tr).catch(()=>{});this.tell();this.o.changed()}
 // the test bar in Settings: only you see it, nobody hears it unless your voice was on already
 async test(v){if(v===!!this.tn)return;if(v){this.tn=1;try{if(!this.st)await this.take();else this.st.getAudioTracks()[0].enabled=true}catch(e){this.tn=0;if(!this.on)this.drop();this.o.help(WHY(e))}}else{this.tn=0;if(!this.on)this.drop();else if(this.mu)this.st.getAudioTracks()[0].enabled=false}this.o.changed()}
 async use(id){this.id=id;this.o.set('mic',id);if(this.st)try{await this.take()}catch(e){this.o.help(WHY(e));this.id='';this.o.set('mic','');try{await this.take()}catch{this.tn=0;this.stop(true)}}this.o.changed()}
 async devs(){if(!navigator.mediaDevices?.enumerateDevices)return this.list=[];let l=[];try{l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default'&&d.deviceId!=='communications')}catch{}this.list=l;this.named=l.some(d=>d.label);this.o.changed('devs');return l}
 // ---- the room
 join(net){if(this.on&&this.just)this.stop(true);this.net=net;this.inn.clear();this.out.clear();this.air.clear()}
 leave(){for(const k of[...this.out.keys()])this.shut(k,true);for(const k of[...this.inn.keys()])this.hush(k);for(const k of[...this.air.keys()])this.airOff(k);this.packOff();this.net=null;this.on=false;this.mu=false;if(!this.tn)this.drop()}
 tell(sid){this.net?.send('vs',{on:this.on?1:0,mu:this.mu?1:0,v:canAir()?2:0},sid?{to:sid}:{})}
 link(p){this.tell(p.sid);if(this.on&&p.vs)this.dial(p)}
 // how wide your mouth is, told to everybody apart from the sound itself, so a mouth still moves for somebody your voice can't reach.
 // Straight there when there's a direct link; if not, half a second at a time by way of the relays (not during a zombie game, which needs them)
 mouth(){const n=this.net;if(!n)return;const t=performance.now(),up=this.on&&!this.mu;if(!up){if(this.pk)this.packOff();this.fq=null;this.lz=0;return}if(t-(this.lt||0)<LV)return;this.lt=t;const v=Math.round(Math.min(1.1,this.me||0)*100);let far=false;if(t-(this.pkT||0)>300){this.pkT=t;this.pack()}
  if(v)this.lz=3;if(v||this.lz>0){if(!v)this.lz--;for(const p of n.peers.values())n.hand(p,'vl',v)}
  for(const p of n.peers.values())if(n.how(p)==='far')far=true;if(!far||t-(n.fz??-9e9)<3000){this.fq=null;return}
  const q=this.fq??=(v?{a:[],t}:null);if(!q)return;q.a.push([Math.round(t-q.t),v]);if(t-q.t>=420){this.fq=null;if(q.a.some(x=>x[1]))n.post('vl',q.a)}}
 told(m,p){const t=performance.now(),ok=v=>Number.isFinite(v)?clamp(v/100,0,1.1):0;if(typeof m==='number'){p.vl={v:ok(m),t};p.vq=null;return}
  if(!Array.isArray(m)||p.vl&&t-p.vl.t<3000)return;const l=p.vq??=[],b=Math.max(t,l.length?l.at(-1)[0]+LV:0);if(b-t>4000)return;for(const x of m.slice(0,40))if(Array.isArray(x))l.push([b+clamp(+x[0]||0,0,2000),ok(x[1])])}
 // the mouth as they said it was, right now
 said(p){const t=performance.now();if(p.vl&&t-p.vl.t<350)return p.vl.v;const l=p.vq;if(!l?.length)return 0;while(l.length>1&&l[1][0]<=t)l.shift();if(l[0][0]>t)return 0;if(t-l[0][0]>350){if(l.length<2)p.vq=null;return 0}return l[0][1]}
 bye(p){this.shut(p.sid);this.hush(p.sid);this.airOff(p.sid)}
 // ---- voices in packets, for people no sound line reaches. The one talking works out who needs them
 lacks(p){if(!p.vs?.v)return false;if(p.want)return true;const h=this.net.how(p);if(h!=='near')return true;const q=this.out.get(p.sid);return!q?.up&&performance.now()-(p.dialAt||0)>4000}
 packOff(){this.pk?.stop();this.pk=null}
 pack(){const c=A.ctx(),n=this.net,q=this.ch;if(!n||!canAir()){this.packOff();return}const need=this.on&&!this.mu&&!!c&&!!q?.w&&[...n.peers.values()].some(p=>this.lacks(p));if(!need){this.packOff();return}if(this.pk&&this.pk.q===q)return;this.packOff();
  this.pk=new Packer(c,q.w,(k,s)=>{if(!this.on||this.mu||!this.net)return;let far=false;for(const p of this.net.peers.values())if(this.lacks(p)&&!this.net.hand(p,'va',[[k,s]]))far=true;if(far){const L=this.fl??=[];L.push([k,s]);if(L.length>30)L.shift();this.net.post('va',[...this.fo||[],...L],{key:'va'})}},()=>performance.now()-(q.sy||-9e9)<120);this.pk.q=q}
 // each parcel carries the one before it as well, in case that went missing
 posted(){this.fo=this.fl;this.fl=null}
 airOff(sid){const q=this.air.get(sid);if(!q)return;this.air.delete(sid);q.u.stop();try{q.g.disconnect();q.pan?.disconnect()}catch{}}
 heard(d,p,far){if(!Array.isArray(d)||!canAir())return;const now=performance.now();if(now-(p.eh2??-9e9)<1500)return;A.unlock();const c=A.ctx();if(!c)return;let q=this.air.get(p.sid);if(!q){this.mkBus(c);const e=c.createGain();q={e,ear:new Ear(e),g:c.createGain(),pan:c.createStereoPanner?.()};q.g.gain.value=0;e.connect(q.g);if(q.pan){q.g.connect(q.pan);q.pan.connect(this.bus)}else q.g.connect(this.bus);q.u=new Unpacker(c,e);this.air.set(p.sid,q)}q.t=now;q.u.take(d,far)}
 mkBus(c){if(this.bus)return;this.bus=c.createGain();const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;this.bus.connect(k);k.connect(c.destination)}
 state(m,p){if(!m)return;const nw=!p.vs;p.vs={on:!!m.on,mu:!!m.mu,v:m.v|0};if(!m.on||m.mu){p.vl=p.vq=null;p.deaf=0}if(!m.on)this.hush(p.sid);if(nw&&this.on)this.dial(p);if(nw)this.tell(p.sid);this.o.changed()}
 dialAll(){if(this.net)for(const p of this.net.peers.values())if(p.vs)this.dial(p)}
 // a line out to one person
 async dial(p,n=0){if(!this.on||!this.st||!p.live)return;this.shut(p.sid);if(!n)p.dialAt=performance.now();const pc=new RTCPeerConnection(ICE),q={pc,id:rid(),n,ice:[]};this.out.set(p.sid,q);const t=this.tr,to={to:p.sid};q.tx=pc.addTransceiver(t,{direction:'sendonly',streams:[new MediaStream([t])]}).sender;if(this.mu)q.tx.replaceTrack(null).catch(()=>{});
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
 play(p,q,e){const s=e.streams[0]||new MediaStream([e.track]);q.s=s;const a=q.a=new Audio();a.muted=true;a.srcObject=s;a.play().catch(()=>{});A.unlock();const c=A.ctx();if(!c)return;this.mkBus(c);q.n1=c.createMediaStreamSource(s);q.ear=new Ear(q.n1);q.g=c.createGain();q.g.gain.value=0;q.pan=c.createStereoPanner?.();q.n1.connect(q.g);if(q.pan){q.g.connect(q.pan);q.pan.connect(this.bus)}else q.g.connect(this.bus);this.o.changed()}
 hush(sid){const q=this.inn.get(sid);if(!q)return;this.inn.delete(sid);try{q.pc.close();q.n1?.disconnect();q.g?.disconnect();q.pan?.disconnect()}catch{}if(q.a){q.a.srcObject=null}q.v=0}
 // ---- every frame. where(p): how far, how much to the side, and whether they can be heard at all
 step(where){{const q=this.ch,up=this.on&&!this.mu||this.tn;if(up&&q?.w&&!q.heard&&!q.told){const t=performance.now();q.t0??=t;if(t-q.t0>6000&&performance.now()-(q.at||0)<500){q.told=1;this.o.say('Your microphone is silent',`Nothing is coming from ${this.name()}. Pick another one in Settings`)}}this.me=!q||!up?0:q.w?performance.now()-(q.at||0)<250?open(q.l):0:q.ear?.get()||0}this.mouth();const c=A.ctx();for(const[sid,q]of this.inn){const p=this.net?.peers.get(sid);if(!p||!q.ear)continue;const live=p.vs?.on&&!p.vs.mu;q.v=live?q.ear.get():0;const w=where(p),k=this.mine(p),near=1/(1+Math.pow(Math.max(0,w.d-.9)*.62,1.35));const g=w.ok&&!k.m?near*1.5*k.v*this.vol:0;const t=c.currentTime;q.g.gain.setTargetAtTime(g,t,.06);q.pan?.pan.setTargetAtTime(clamp(w.pan,-.85,.85),t,.05);q.far=!w.ok}
  for(const[sid,q]of this.air){const p=this.net?.peers.get(sid);if(!p)continue;const live=p.vs?.on&&!p.vs.mu;q.v=live?q.ear.get():0;const w=where(p),k=this.mine(p),near=1/(1+Math.pow(Math.max(0,w.d-.9)*.62,1.35)),t=c.currentTime;q.g.gain.setTargetAtTime(w.ok&&!k.m&&live&&performance.now()-(p.eh2??-9e9)>1500?near*1.5*k.v*this.vol:0,t,.06);q.pan?.pan.setTargetAtTime(clamp(w.pan,-.85,.85),t,.05)}
  // whose mouth is open: from the sound if it's getting here, or else from what they told us. deaf: they're talking and nothing arrives
  const now=performance.now(),dt=Math.min(100,now-(this.lw||now));this.lw=now;if(this.net)for(const p of this.net.peers.values()){const e2=this.inn.get(p.sid)?.v||0,e=Math.max(e2,this.air.get(p.sid)?.v||0),s=this.said(p);if(e2>.03)p.eh2=now;if(e>.03){p.eh=now;p.deaf=0}else if(s>.12&&now-(p.eh??-9e9)>1500){p.deaf=(p.deaf||0)+dt;if(p.deaf>900&&now-(p.vnT??-9e9)>4000){p.vnT=now;if(!this.net.hand(p,'vn',1))this.net.post('vn',1,{to:p.sid})}}p.lv=!where(p).ok?0:now-(p.eh??-9e9)<1500?e:s}}
 talk(sid){return this.net?.peers.get(sid)?.lv||0}
 // no sound from them though they're talking
 unheard(p){return(p.deaf||0)>3500||!!p.vbad&&!canAir()}
 // they can see you talking but hear nothing: send them packets from now on
 wants(p){p.want=true}
 // how loud you have each person: kept by name, on this device
 key(p){return String(p.me?.name||'').toLowerCase()}mine(p){const k=this.per[this.key(p)];return{v:Number.isFinite(k?.v)?k.v:1,m:!!k?.m}}
 turn(p,o){this.per[this.key(p)]={...this.mine(p),...o};this.o.set('vper',this.per);this.o.changed('per')}
 setVol(v){this.vol=v;this.o.set('vvol',v)}
}
