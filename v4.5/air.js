// A voice in small packets, for two people whose computers can't open a sound line to each other. It goes over whatever does reach
// them: the game's own link, a friend who can reach both, or the relays (a quarter of a second at a time). Nothing is kept.
const RATE=48000,N=2880,MS=60; // sixty thousandths of a second in each packet
export const canAir=()=>typeof AudioEncoder!=='undefined'&&typeof AudioDecoder!=='undefined'&&!!window.AudioWorkletNode;
const b64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)},un=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};
let MOD=null;const TAP=`class Tap extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(${N});this.i=0;this.f=0;this.p=0;this.k=${RATE}/sampleRate;this.port.onmessage=()=>{this.end=1}}
process(I){if(this.end)return false;const a=I[0][0];if(!a)return true;for(let j=0;j<a.length;j++){this.f+=this.k;while(this.f>=1){this.f-=1;const u=this.k<1?1-this.f/this.k:1;this.b[this.i++]=this.p+(a[j]-this.p)*Math.max(0,Math.min(1,u));if(this.i===${N}){this.port.postMessage(this.b);this.b=new Float32Array(${N});this.i=0}}this.p=a[j]}return true}}registerProcessor('tap',Tap)`;
const load=c=>MOD??=c.audioWorklet.addModule(URL.createObjectURL(new Blob([TAP],{type:'text/javascript'}))).catch(e=>{MOD=null;throw e});
// your own voice, packed. out(seq, packet) is only called while you are talking
export class Packer{constructor(c,node,out,loud){this.live=true;this.n=0;this.talk=0;load(c).then(()=>{if(!this.live)return;this.w=new AudioWorkletNode(c,'tap',{numberOfInputs:1,numberOfOutputs:0,channelCount:1,channelCountMode:'explicit'});node.connect(this.w);this.node=node;
  this.e=new AudioEncoder({output:(k,m)=>{const u=new Uint8Array(k.byteLength);k.copyTo(u);out(Math.round(k.timestamp/1000/MS),b64(u))},error:e=>{console.warn('voice packets',e.message);this.stop()}});this.e.configure({codec:'opus',sampleRate:RATE,numberOfChannels:1,bitrate:16000,opus:{frameDuration:MS*1000,application:'voip'}});
  this.w.port.onmessage=e=>{if(!this.live)return;const t=performance.now();if(loud()>.02)this.talk=t;const k=this.n++;if(t-this.talk>500||this.e.state!=='configured'||this.e.encodeQueueSize>8)return;const d=new AudioData({format:'f32-planar',sampleRate:RATE,numberOfFrames:N,numberOfChannels:1,timestamp:k*MS*1000,data:e.data});this.e.encode(d);d.close()}}).catch(e=>console.warn('voice packets',e.message))}
 stop(){this.live=false;try{this.node?.disconnect(this.w);this.w?.port.postMessage(0);if(this.e?.state!=='closed')this.e?.close()}catch{}}}
// somebody else's voice, unpacked into `node`
export class Unpacker{constructor(c,node){this.c=c;this.node=node;this.at=0;this.wait=0;this.ran=0;this.was=-1;this.make()}
 make(){this.d=new AudioDecoder({output:a=>this.play(a),error:e=>{console.warn('voice packets',e.message);this.d=null}});this.d.configure({codec:'opus',sampleRate:RATE,numberOfChannels:1})}
 // list: [number, packet] pairs. far: they come a second at a time, so allow for some being late
 take(list,far){const lo=this.lo=far?.26:.10;if(!this.wait||this.far!==far){this.far=far;this.wait=lo}for(const[n,s]of list.slice(-60)){if(!Number.isInteger(n)||typeof s!=='string'||s.length>4000||n<=this.was&&this.was-n<500)continue;this.was=n;if(!this.d)this.make();try{this.d.decode(new EncodedAudioChunk({type:'key',timestamp:n*MS*1000,data:un(s)}))}catch(e){this.d=null}}}
 play(a){const c=this.c,n=a.numberOfFrames,b=c.createBuffer(1,n,a.sampleRate);a.copyTo(b.getChannelData(0),{planeIndex:0,format:'f32-planar'});a.close();const t=c.currentTime;// run dry in the middle of a sentence: keep a little more in hand from now on. A good while without that, and it comes back down
  if(this.at<t+.01){if(this.at&&t-this.at<.35){this.wait=Math.min(1,this.wait+.07);this.ran=t}else if(t-this.ran>15){this.wait=Math.max(this.lo,this.wait-.05);this.ran=t}this.at=t+this.wait}if(this.at>t+this.wait+.7)return;const s=c.createBufferSource();s.buffer=b;s.connect(this.node);s.start(this.at);this.at+=n/b.sampleRate}
 stop(){try{if(this.d?.state!=='closed')this.d?.close()}catch{}this.d=null}}
