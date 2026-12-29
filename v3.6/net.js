// Players finding and talking to each other, with no server of our own.
// The password is turned into a secret key in the browser. Free public message servers ("relays") carry small encrypted notes that
// introduce the browsers to each other; after that, data goes straight between them. If a direct link can't be made (some routers block
// it), the same relays pass the important messages along instead.
import {finalizeEvent,getPublicKey} from '../vendor/nostr.js';
const RELAYS=()=>window.__relays||['wss://nos.lol','wss://relay.primal.net','wss://relay.snort.social','wss://nostr.mom','wss://offchain.pub','wss://relay.nostr.net','wss://relay.damus.io'];
const LIVE=20777,KEEP=30078,ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
const te=new TextEncoder(),td=new TextDecoder(),b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const rid=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
export const tidy=w=>w.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
// wins ('w-') and unlocks ('u-') only ever add up: mixing a newer copy with an older one keeps the higher count and everything unlocked
// 'z-' is Last Orders (best round, kills, headshots), 'b-' is beer pong wins, 'x-' the best shootout time, 'g-' Split the G (wins, closest), 'q-' the quiz (wins, right answers), 's-' best at Snake, 'v-' Fruits v Zombies (levels won, longest Lock-In, levels won cleanly), 'r-' Block Breaker (best score, games played)
const SUM=/^[wubxgqsvraz]-/,both=(a,b)=>[...new Set([...(a||[]),...(b||[])])],most=(a,b)=>{const o={...(b||{})};for(const k in a||{})o[k]=Math.max(a[k]||0,o[k]??-1e12);return o},mix=(k,n,o)=>k[0]==='a'?{...n,s:most(n.s,o.s)}:k[0]==='x'?{...n,t:Math.min(n.t||1e9,o.t||1e9)}:k[0]==='g'?{...n,w:Math.max(n.w||0,o.w||0),b:Math.min(n.b??99,o.b??99)}:k[0]==='s'?{...n,b:Math.max(n.b||0,o.b||0)}:k[0]==='r'?{...n,b:Math.max(n.b||0,o.b||0),p:Math.max(n.p||0,o.p||0)}:k[0]==='v'?{...n,l:Math.max(n.l||0,o.l||0),e:Math.max(n.e||0,o.e||0),cl:(n.cl|0)|(o.cl|0)}:k[0]==='z'?{...n,b:Math.max(n.b||0,o.b||0),k:Math.max(n.k||0,o.k||0),h:Math.max(n.h||0,o.h||0)}:k[0]==='q'?{...n,w:Math.max(n.w||0,o.w||0),r:Math.max(n.r||0,o.r||0)}:k[0]==='w'||k[0]==='b'?{...n,w:Math.max(n.w||0,o.w||0)}:{...n,c:both(n.c,o.c),s:both(n.s,o.s),k:both(n.k,o.k),e:both(n.e,o.e),t:both(n.t,o.t),a:both(n.a,o.a),y:Math.max(n.y||0,o.y||0),l:Math.max(n.l||0,o.l||0),f:Math.max(n.f||0,o.f||0),h:Math.max(n.h||0,o.h||0),o:Math.max(n.o||0,o.o||0)};
export class Net{
 constructor(me){this.me=me;this.sid=rid();this.peers=new Map();this.ws=new Map();this.seen=new Set();this.h={};this.closed=false;this.docs=new Map();this.tk=0;this.synced=false}
 on(t,f){this.h[t]=f;return this}
 emit(t,...a){try{this.h[t]?.(...a)}catch(e){console.error(t,e)}}
 async join(word){const base=await crypto.subtle.importKey('raw',te.encode(tidy(word)),'PBKDF2',false,['deriveBits']);const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('pool-room/v1'),iterations:300000},base,512));this.key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);this.sk=bits.slice(32);this.pub=getPublicKey(this.sk);this.room=this.pub.slice(0,12);
  RELAYS().forEach(u=>this.dial(u,0));this.tm=[setInterval(()=>this.tick(),1000)];addEventListener('pagehide',this.bye=()=>{this.send('bye',{});this.relay({t:'bye'})});return this}
 leave(){this.bye?.();this.closed=true;this.tm?.forEach(clearInterval);removeEventListener('pagehide',this.bye);for(const w of this.ws.values())setTimeout(()=>w.close(),300);for(const p of this.peers.values())setTimeout(()=>p.pc?.close(),300);this.peers.clear()}
 get up(){let n=0;for(const w of this.ws.values())if(w.readyState===1)n++;return n}
 // ---- relays
 dial(u,n){if(this.closed)return;let w;try{w=new WebSocket(u)}catch{return}this.ws.set(u,w);w.onopen=()=>{n=0;w.send(JSON.stringify(['REQ','r',{authors:[this.pub],kinds:[LIVE],since:Math.floor(Date.now()/1000)-20},{authors:[this.pub],kinds:[KEEP],limit:300}]));this.emit('status');this.hello();clearTimeout(w.k);w.k=setTimeout(()=>this.refill(w),3500)};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m[0]==='EVENT')this.inbound(m[2],w);else if(m[0]==='EOSE')setTimeout(()=>{if(!this.synced){this.synced=true;this.emit('doc',{k:'sync'})}},700)};w.onclose=()=>{this.emit('status');if(!this.closed)setTimeout(()=>this.dial(u,n+1),Math.min(60000,2000*2**n)*(0.7+Math.random()*.6))};w.onerror=()=>{}}
 async seal(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,te.encode(JSON.stringify(o))));const u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)}
 async open(s){const u=un64(s);return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},this.key,u.slice(12))))}
 pubAll(ev,only){const s=JSON.stringify(['EVENT',ev]);for(const w of only?[only]:this.ws.values())if(w.readyState===1)w.send(s)}
 async relay(o){if(!this.key)return;o.f=this.sid;o.i=rid();const ev=finalizeEvent({kind:LIVE,created_at:Math.floor(Date.now()/1000),tags:[],content:await this.seal(o)},this.sk);this.pubAll(ev)}
 async inbound(ev,w){if(!ev||this.seen.has(ev.id)&&ev.kind===LIVE||ev.pubkey!==this.pub)return;this.seen.add(ev.id);if(this.seen.size>4000)this.seen=new Set([...this.seen].slice(-1500));let o;try{o=await this.open(ev.content)}catch{return}
  if(ev.kind===KEEP){(w.has=w.has||new Set()).add(o.k+':'+o.u);this.merge(o);return}
  if(o.f===this.sid||o.to&&o.to!==this.sid||this.closed)return;this.route(o)}
 // ---- kept documents (messages, results). Newest version of each wins
 merge(o){const c=this.docs.get(o.k);if(o.k==='host'&&c&&c.d.h!==o.d?.h){if(!(o.d?.c<c.d.c)){clearTimeout(this.hk);this.hk=setTimeout(()=>this.keep('host',this.docs.get('host').d),1500);return false}this.docs.set(o.k,o);this.emit('doc',o);return true}if(c&&c.d&&o.d&&SUM.test(o.k)){const nw=o.u>c.u?o:c,d=mix(o.k,nw.d,nw===o?c.d:o.d),same=nw===c&&JSON.stringify(d)===JSON.stringify(c.d),lost=JSON.stringify(d)!==JSON.stringify(nw.d);if(same)return false;this.docs.set(o.k,o={k:o.k,d,u:nw.u});this.emit('doc',o);
   // the newest copy was missing something: whoever knows better saves the full one again
   if(lost){const k=o.k;setTimeout(()=>{const q=this.docs.get(k);if(!this.closed&&q&&q.u===nw.u)this.keep(k,q.d)},800+Math.random()*2500)}return true}
  if(c&&c.u>=o.u)return false;this.docs.set(o.k,o);this.emit('doc',o);return true}
 async keep(k,d,share=true){const c=this.docs.get(k);if(c?.d&&d&&SUM.test(k))d=mix(k,d,c.d);const o={k,d,u:Math.max(Date.now(),(c?.u||0)+1)};this.docs.set(k,o);this.emit('doc',o);if(share)this.send('doc',o);this.pubAll(await this.sealDoc(o));return o}
 async sealDoc(o){return finalizeEvent({kind:KEEP,created_at:Math.floor(o.u/1000),tags:[['d','pr-'+o.k]],content:await this.seal(o)},this.sk)}
 async refill(w){if(w.readyState!==1)return;let n=0;for(const o of this.docs.values())if(!w.has?.has(o.k+':'+o.u)&&n++<40)this.pubAll(await this.sealDoc(o),w)}
 // ---- people
 hello(to){this.relay({t:'hi',to,me:this.me})}
 peer(sid,me){let p=this.peers.get(sid);if(!p){p={sid,me,last:performance.now(),made:performance.now(),tries:0,q:[]};this.peers.set(sid,p);this.emit('join',p);this.hello(sid);const l=this.wait?.get(sid);if(l){this.wait.delete(sid);setTimeout(()=>l.forEach(o=>this.route(o)),0)}}else if(me)p.me=me;return p}
 route(o,p0){if(o.t==='hi'){const nw=!this.peers.has(o.f),p=this.peer(o.f,o.me);p.last=performance.now();if(!nw)this.emit('me',p);if(!p.dc&&!p.pc&&this.sid<o.f)this.call(p);return}
  const p=this.peers.get(o.f)||p0;if(!p){const w=this.wait=this.wait||new Map(),l=w.get(o.f)||[];if(l.length<20)l.push(o);w.set(o.f,l);if(w.size>20)w.delete(w.keys().next().value);return}p.last=performance.now();if(o.t==='sig'){this.signal(p,o.d);return}if(o.t==='bye'){this.drop(p);return}if(o.t==='pg'){this.send('po',o.d,{to:p.sid,quick:true});return}if(o.t==='po'){p.rtt=Math.round(performance.now()-o.d);return}if(o.i&&p0===undefined){if(p.got?.has(o.i))return;(p.got=p.got||new Set()).add(o.i)}if(o.t==='doc'){this.merge(o.d);return}if(o.n){p.nn=p.nn||new Set();if(p.nn.has(o.n))return;p.nn.add(o.n);if(p.nn.size>300)p.nn=new Set([...p.nn].slice(-120))}this.emit(o.t,o.d,p)}
 drop(p){if(!this.peers.delete(p.sid))return;try{p.pc?.close()}catch{}this.emit('leave',p)}
 rtc(p){const pc=p.pc=new RTCPeerConnection(ICE);p.at=performance.now();p.zc=null;
  // a second line for things that are out of date the moment a newer one arrives: nothing on it is ever sent twice or waited for
  try{const z=pc.createDataChannel('z',{negotiated:true,id:9,ordered:false,maxRetransmits:0});z.onopen=()=>{if(p.pc===pc)p.zc=z};z.onclose=()=>{if(p.zc===z)p.zc=null};z.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}p.last=performance.now();this.emit(o.t,o.d,p)}}catch{}pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)&&p.pc===pc){p.dc=null;p.pc=null;p.live=false;this.emit('status')}};return pc}
 wire(p,dc){dc.onopen=()=>{p.dc=dc;p.live=true;p.tries=0;this.emit('link',p);this.emit('status')};dc.onclose=()=>{if(p.dc===dc){p.dc=null;p.live=false;this.emit('status')}};dc.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}o.f=p.sid;this.route(o,p)}}
 async ice(pc){if(pc.iceGatheringState==='complete')return;await new Promise(r=>{const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})})}
 async call(p){try{p.tries++;const pc=this.rtc(p);this.wire(p,pc.createDataChannel('d',{ordered:true}));await pc.setLocalDescription(await pc.createOffer());await this.ice(pc);this.relay({t:'sig',to:p.sid,d:{o:pc.localDescription.sdp}})}catch(e){p.pc=null}}
 async signal(p,d){try{if(d.o){try{p.pc?.close()}catch{}const pc=this.rtc(p);pc.ondatachannel=e=>this.wire(p,e.channel);await pc.setRemoteDescription({type:'offer',sdp:d.o});await pc.setLocalDescription(await pc.createAnswer());await this.ice(pc);this.relay({t:'sig',to:p.sid,d:{a:pc.localDescription.sdp}})}else if(d.a&&p.pc?.signalingState==='have-local-offer')await p.pc.setRemoteDescription({type:'answer',sdp:d.a})}catch(e){console.warn('link',e.message)}}
 // recordings of a game being played. near: only the people with a direct link. far: once round by the relays, for everybody else
 links(){let a=0,b=0;for(const p of this.peers.values())p.dc?.readyState==='open'?a++:b++;return[a,b]}
 lane(t,d,far){if(far){this.lt=performance.now();this.relay({t,d,n:rid()});return}const s=JSON.stringify({t,d});for(const p of this.peers.values())if(p.dc?.readyState==='open')try{p.dc.send(s)}catch{}}
  fast(t,d){const s=JSON.stringify({t,d});for(const p of this.peers.values()){const c=p.zc?.readyState==='open'?p.zc:p.dc?.readyState==='open'?p.dc:null;if(c&&c.bufferedAmount<30000)try{c.send(s)}catch{}}}
 // send to everyone (or one). quick = position updates that don't matter if lost
 send(t,d,{to,quick}={}){const o={t,d};if(!quick)o.n=rid();const s=JSON.stringify(o);let far=false;for(const p of this.peers.values()){if(to&&p.sid!==to)continue;if(p.dc?.readyState==='open'){if(quick&&p.dc.bufferedAmount>60000)continue;try{p.dc.send(s)}catch{far=true}}else far=true}
  if(far){const now=performance.now();if(quick){if(now-(this.lq||0)<(now-(this.lt||-9e9)<3000?2600:1100))return;this.lq=now}this.relay({...o,to})}}
 tick(){const now=performance.now();if(!(++this.tk%3))for(const p of this.peers.values())if(p.live)this.send('pg',now,{to:p.sid,quick:true});if(this.up&&now-(this.lh||0)>(this.peers.size?25000:6000)){this.lh=now;this.hello()}for(const p of[...this.peers.values()]){const quiet=now-p.last;if(quiet>(p.live?14000:45000)){this.drop(p);continue}if(!p.live&&!p.dc&&this.sid<p.sid&&now-(p.at||0)>9000&&p.tries<4){try{p.pc?.close()}catch{}this.call(p)}}}
}
