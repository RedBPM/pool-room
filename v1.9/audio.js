import {SFX,helper as SFH} from './sfx.js';
// Sound, worked out from how the real things make noise. Two of the ball sounds, the claps and a few others are recordings.
// - Ball on ball: solid balls do not ring in the range we hear. The click is the short pressure pulse of two balls stopping and
//   starting each other (about a third of a millisecond, longer when soft), then slate, then the room.
// - Cue tip: the same idea with a much longer, softer contact (leather), plus the shaft shivering.
// - Cushion: a long dull push that shakes the wooden rail.
// - Pot: knocks and rolling noise fed through a bank of cabinet resonances, so everything inside the table sounds like it is inside.
let ac=null,out,dry,wet;const SR=()=>ac.sampleRate;
export const sets={strike:['Medium tip','Soft tip','Hard tip','Old club cue'],click:['Solid and crisp','Real balls','Real balls, heavier','Deep and dull'],cushion:['Firm rail','Soft rail','Lively','Loose rail'],pot:['Pub table','Deep cabinet','Wooden channel','Long runway'],clap:['In a room','Full hands','Polite applause','Bright and snappy'],clink:['Pint glass','Thick mug','Tumbler','Crystal'],dart:['Sisal thud','Tight board','Old soft board','Heavy dart'],chalk:['Dry squeak','Soft rub','Gritty twist','Quick scrape'],spark:['Fizz and crackle','Big burst','Sparkler','Chimes']};
export const pick={strike:0,click:0,cushion:0,pot:0,clap:0,clink:0,dart:0,chalk:0,spark:0};let vol=.9;
export function setVol(v){vol=v;if(out)out.gain.value=v}
export function unlock(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();out=ac.createGain();out.gain.value=vol;const c=ac.createDynamicsCompressor();c.threshold.value=-8;c.ratio.value=4;c.attack&&(c.attack.value=.002);out.connect(c);c.connect(ac.destination);
  // the room: a carpet-free loft with soft furniture. A few early bounces off slope, wall and floor, then a short tail
  const sr=SR(),n=sr*.5|0,ir=ac.createBuffer(2,n,sr);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(const[t,a]of[[.0043,.5],[.0071,-.36],[.0098,.33],[.0127,.28],[.0163,-.24],[.0214,.2],[.0272,.15]]){const i=Math.floor((t*(k?1.07:.95))*sr);d[i]+=a;d[i+1]+=a*.5}let l1=0,l2=0;for(let i=Math.floor(.011*sr);i<n;i++){const t=i/sr,cut=.5*Math.exp(-t*7)+.05;l1+=cut*((Math.random()*2-1)-l1);l2+=cut*(l1-l2);d[i]+=l2*.55*Math.exp(-t*15.5)}}
  const cv=ac.createConvolver();cv.normalize=false;cv.buffer=ir;wet=ac.createGain();wet.gain.value=.3;wet.connect(cv);cv.connect(out)}
 wake();return ac}
// phones and browsers switch the sound off when you leave the page, and an iPhone calls it 'interrupted'
export function wake(){if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{});return awake()}
export const awake=()=>!!ac&&ac.state==='running';
export const ctx=()=>ac;
export const now=()=>ac?ac.currentTime:performance.now()/1000;
const buf=(sec,f)=>{const n=Math.ceil(sec*SR()),b=ac.createBuffer(1,n,SR());f(b.getChannelData(0),SR());return b};
const J=(x,r=.04)=>x*(1+(Math.random()*2-1)*r),R=Math.random;
// sound of a push of length T seconds: the slope of a rounded force pulse
const push=(d,sr,at,T,a)=>{const n=Math.max(4,T*sr),s=at*sr;const i0=Math.ceil(s),i1=Math.min(d.length-1,Math.floor(s+n));for(let i=Math.max(0,i0);i<=i1;i++){const x=(i-s)/n;d[i]+=a*Math.sin(2*Math.PI*x)*Math.sin(Math.PI*x)**2*1.35}};
const ring=(d,sr,at,a,list)=>{const s=Math.floor(at*sr);for(const[f,g,tau]of list){if(f>sr*.45)continue;const w=2*Math.PI*f/sr,k=Math.exp(-1/(tau*sr)),n=Math.min(d.length-s,Math.ceil(tau*7*sr));let e=g*a;const ph=R()*6.28,at0=Math.max(2,sr*.35/f);for(let i=0;i<n;i++){if(s+i>=0)d[s+i]+=Math.sin(w*i+ph)*e*Math.min(1,i/at0);e*=k}}};
const hiss=(d,sr,at,a,tau,lp)=>{const s=Math.floor(at*sr),n=Math.min(d.length-s,Math.ceil(tau*6*sr)),c=1-Math.exp(-2*Math.PI*lp/sr);let y=0,z=0,e=a;const k=Math.exp(-1/(tau*sr));for(let i=0;i<n;i++){y+=c*((R()*2-1)-y);z+=c*(y-z);if(s+i>=0)d[s+i]+=z*e;e*=k}};
const level=(d,p)=>{let m=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>m)m=v}if(m>0){const g=p/m;for(let i=0;i<d.length;i++)d[i]*=g}};
const live=new Set();export function stopAll(){for(const s of live)try{s.stop()}catch{}live.clear()}
function play(b,t,g,pan=0,far=1){const s=ac.createBufferSource();s.buffer=b;const a=ac.createGain();a.gain.value=g;s.connect(a);let n=a;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.75,Math.min(.75,pan));a.connect(p);n=p}n.connect(out);const w=ac.createGain();w.gain.value=far;n.connect(w);w.connect(wet);s.start(Math.max(t,ac.currentTime));live.add(s);s.onended=()=>live.delete(s)}
export function strike(t,sp,pan){if(!ac)return;const v=Math.min(1,sp/8),o=pick.strike,T=[.00125,.0019,.0008,.0014][o]*Math.pow(Math.max(.25,sp)/3,-.16);
 play(buf(.16,(d,sr)=>{push(d,sr,.0005,J(T),1);push(d,sr,.0005+T*.25,J(T*.42),.34+.3*v); // leather, then the harder core of the tip
  const sh=[[[186,.20,.030],[402,.17,.020],[735,.13,.011],[1290,.09,.006]],[[172,.22,.032],[370,.16,.02],[690,.09,.01]],[[214,.13,.022],[468,.16,.016],[905,.15,.009],[1720,.12,.005]],[[158,.28,.045],[331,.26,.032],[604,.2,.02],[1035,.14,.012],[1610,.08,.007]]][o];ring(d,sr,.0008,.55,sh.map(m=>[J(m[0],.02),m[1],m[2]]));hiss(d,sr,.0005,.5+.8*v,.0018,700+900*v);{const c=1-Math.exp(-2*Math.PI*[2100,1300,3300,1700][o]*(.7+.5*v)/sr);let y=0;for(let i=0;i<d.length;i++){y+=c*(d[i]-y);d[i]=y}}level(d,1)}),t,.10+.62*Math.pow(v,.62),pan,.8)}
// recordings of real balls meeting: nine hits in one file, 40 ms each
let hits=null,hitLast=-1;const hitFile='./clicks/hits.wav';
export async function loadHits(){if(hits||!ac)return;const b=await sample(hitFile);if(!b||hits)return;const n=Math.round(b.sampleRate*.04),d=b.getChannelData(0);hits=[...Array(Math.round(b.length/n)).keys()].map(k=>d.slice(k*n,k*n+n))}
const lpf=(d,sr,f)=>{const c=1-Math.exp(-2*Math.PI*f/sr);let y=0,z=0;for(let i=0;i<d.length;i++){y+=c*(d[i]-y);z+=c*(y-z);d[i]=z}};
export function click(t,sp,pan){if(!ac||sp<.015)return;const o=[3,1,2,4][pick.click]??3,v=Math.min(1,Math.pow(sp/6,.78));if(o>0&&o<3&&!hits)loadHits();
 const kind=o===1||o===2?(hits?'rec':'syn'):'syn';
 play(buf(.11,(d,sr)=>{
  if(kind==='rec'){let k=R()*hits.length|0;if(k===hitLast)k=(k+1)%hits.length;hitLast=k;const h=hits[k],q=J(o===2?.86:1,.05)*(.96+.08*v);for(let i=0;i<d.length;i++){const x=i*q,j=x|0;if(j+1>=h.length)break;d[i]=h[j]+(h[j+1]-h[j])*(x-j)}lpf(d,sr,(o===2?5200:9000)*(.4+.75*v));level(d,1)}
  else{const lo=o===4,T=(lo?.00062:.00046)*Math.pow(Math.max(.05,sp),-.2);push(d,sr,.0004,J(T,.05),1);push(d,sr,.0004+J(.0004,.1),J(T*1.2),-.4);
   ring(d,sr,.0005,lo?.42:.5,(lo?[[1310,1,.0022],[1720,.8,.0018],[2240,.35,.0012],[830,.5,.003]]:[[1880,1,.0019],[2380,.8,.0016],[1610,.55,.0022],[2820,.3,.001]]).map(m=>[J(m[0],.03),m[1],m[2]]));lpf(d,sr,(lo?3600:5600)*(.5+.6*v));level(d,1)}
  // the weight of the balls going into the slate and the table under it
  const w=[0,0,.13,.07,.08][o]*(.35+.65*v);if(w)ring(d,sr,.001,w,[[J(134,.05),.8,.013],[J(238,.05),1,.010],[J(462,.05),.9,.0065],[J(550,.05),.5,.006]])
 }),t,.03+.9*v,pan,.75)}
export function cushion(t,sp,pan){if(!ac||sp<.05)return;const o=pick.cushion,v=Math.min(1,Math.pow(sp/5,.85)),T=[.0062,.0088,.0048,.0066][o]*Math.pow(Math.max(.2,sp),-.1);
 const rail=[[[92,1,.040],[171,.75,.030],[268,.48,.02],[455,.24,.012],[820,.09,.006]],[[78,1.1,.036],[139,.7,.026],[226,.3,.016]],[[118,.9,.05],[214,.85,.04],[352,.6,.028],[610,.34,.016],[1040,.15,.008]],[[97,1,.05],[186,.8,.045],[301,.6,.035],[540,.36,.024],[905,.22,.015]]][o];
 play(buf(.42,(d,sr)=>{push(d,sr,.0005,T,.8);ring(d,sr,.001,.62,rail.map((m,i)=>[J(m[0],.03),m[1]*(i>2?.4+.9*v:1),m[2]]));hiss(d,sr,.0003,1.1,.0042,380+420*v);if(o===3||v>.8)for(let k=1;k<4;k++)hiss(d,sr,.014*k+R()*.008,.5*v/k,.0028,1500);level(d,1)}),t,.05+.78*v,pan,.9)}
// cabinet resonances for each table
const CAB=[{lo:88,n:30,tau:.052,br:.62,seed:3},{lo:58,n:28,tau:.085,br:.38,seed:11},{lo:112,n:32,tau:.044,br:.85,seed:23},{lo:76,n:30,tau:.068,br:.55,seed:41}];
const SPD=[.66,.58,.74,.5];
export function pot(t,sp,dist,inTray,pan,white){const o=pick.pot,C=CAB[o],fall=.17+R()*.02,v0=SPD[o]+Math.min(.3,sp*.05),acc=.2,run=dist+.12,T=(-v0+Math.sqrt(v0*v0+2*acc*run))/acc,end=fall+T;if(!ac)return end;
 play(buf(end+1.0,(d,sr)=>{const N=d.length,x=new Float32Array(N),f=new Float32Array(N),H=Math.min(1,.3+sp/4.5);
  // x = knocks and rolling that shake the timber
  const knock=(at,a,Tc)=>{push(x,sr,at,Tc,a)};
  // back of the pocket: leather slap
  push(f,sr,0,.0024,.34*H);hiss(f,sr,0,.7*H,.007,1300);knock(.001,.45*H,.0022);if(sp>1.6){const q=.03+R()*.01;push(f,sr,q,.0019,.16*H);knock(q,.22*H,.002)}
  // drop on to the runway, with two small bounces
  const dz=.62+.3*H;knock(fall,dz,.0013);hiss(f,sr,fall,.10,.003,3000);const b1=fall+.088+R()*.018,b2=b1+.05+R()*.01;knock(b1,dz*.34,.0014);knock(b2,dz*.13,.0015);
  // rolling: thousands of tiny knocks, stronger as the ball speeds up, rising and falling once per turn because no runway is flat
  const s=Math.floor((b2+.01)*sr),n=Math.max(1,Math.floor(end*sr)-s),t0=b2+.01-fall;let pos=v0*t0+.5*acc*t0*t0,ph=R()*6,l1=0,l2=0,slow=0;const jo=[];for(let q=.1+R()*.08;q<run;q+=.24+R()*.09)jo.push(q);while(jo.length&&jo[0]<pos)jo.shift();const bend=run>1.25?run*.42:9;let bent=false;
  for(let i=0;i<n;i++){const tt=t0+i/sr,v=v0+acc*tt;pos+=v/sr;ph+=v/.0254/sr;if(jo.length&&pos>jo[0]){jo.shift();knock((s+i)/sr,.10+.06*R(),.0011);if(R()<.6)knock((s+i)/sr+.0035+R()*.003,.05,.001)}if(!bent&&pos>bend){bent=true;knock((s+i)/sr,.3,.0014);knock((s+i)/sr+.031,.11,.0014)}
   slow+=.0009*((R()*2-1)-slow);const g=(.62+.26*Math.sin(ph)+.14*Math.sin(2*ph+1.3)+slow*9)*Math.min(1,i/(.05*sr))*Math.pow(v/.8,1.4);l1+=.33*((R()*2-1)-l1);l2+=.33*(l1-l2);const grit=R()<.011*v?(R()*2-1)*R()*1.5:0;x[s+i]+=(l2*.068+grit*.04)*g}
  // arrival: into the balls already waiting, which pass the knock along, or on to the end stop
  const hits=inTray>0?[[0,1.5],[.0031,.7],[.0066,.34],[.052+R()*.02,.55],[.094+R()*.03,.2]]:[];for(const[q,a]of hits){push(f,sr,end+q,.00052,a*.62);push(f,sr,end+q+.0004,.0006,-a*.26);knock(end+q,a*.62,.0011)}
  if(!inTray){knock(end,.6,.0017);knock(end+.082,.24,.0017);knock(end+.135,.09,.0018)}
  // run the knocks through the cabinet
  let sd=C.seed;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let i=0;i<8;i++)rn();
  for(let m=0;m<C.n;m++){const q=m/(C.n-1),fr=C.lo*Math.pow(2900/C.lo,q)*(1+.10*(rn()-.5)),tau=C.tau*Math.pow(C.lo/fr,.58),r=Math.exp(-1/(tau*sr)),w=2*Math.PI*fr/sr,c1=2*r*Math.cos(w),c2=r*r,g=(1-r)*2.6*Math.pow(1-q*.82,1/C.br)*(.55+.9*rn())*(m%2?1:-1)*Math.pow(fr/250,.1);let a=0,b=0;for(let i=0;i<N;i++){const y=x[i]*g+c1*a-c2*b;b=a;a=y;d[i]+=y}}
  // the wood in the way takes the edge off what happens inside after the drop
  let y1=0,y2=0;const c=1-Math.exp(-2*Math.PI*[1500,900,2100,1250][o]/sr),fs=Math.floor(fall*sr);let mx=1e-6;for(let i=0;i<N;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<N;i++){let u=d[i]/mx+f[i]*.9;if(i>fs){y1+=c*(u-y1);y2+=c*(y1-y2);u=y2*1.5+(i/sr>end-.002&&i/sr<end+.2?f[i]*.35:0)}else y1=y2=u;d[i]=u}level(d,1)}),t,.72,pan,.7);return end}
export function rack(t){if(!ac)return;for(let k=0;k<11;k++)click(t+k*.055+R()*.04,.12+R()*.5,(R()-.5)*.3);cushion(t+.74,.9,0);for(let k=0;k<7;k++)click(t+.80+R()*.1,.15+R()*.4,0)}
// a steel point stopping dead in packed fibre: a dull knock, a little crunch, and the cabinet behind it
export function dart(t,pan=0){if(!ac)return;const o=pick.dart,f=[190,310,135,105][o]*(.96+R()*.08);play(buf(.35,(d,sr)=>{push(d,sr,0,.0022,[.9,1,.7,1][o]);hiss(d,sr,0,[.5,.35,.8,.45][o],.006,[2600,4200,1500,1900][o]);ring(d,sr,0,.8,[[f,1,.022],[f*2.3,.45,.011],[f*4.9,o===1?.4:.16,.006]]);level(d,1)}),t,.55,pan)}
export function dartMiss(t,pan=0){if(!ac)return;play(buf(.3,(d,sr)=>{push(d,sr,0,.0011,1);hiss(d,sr,0,.4,.004,5200);ring(d,sr,0,.7,[[420,1,.018],[1130,.5,.010],[2750,.35,.006]]);level(d,1)}),t,.45,pan)}
export function dartFloor(t,pan=0){if(!ac)return;for(const[a,g]of[[0,.34],[.085,.18],[.15,.1],[.19,.06]])play(buf(.16,(d,sr)=>{push(d,sr,0,.0009,.8);ring(d,sr,0,1,[[1650+R()*300,1,.012],[3900,.6,.008],[260,.5,.02]]);level(d,1)}),t+a,g,pan)}
export function cabinet(t,open,pan=0){if(!ac)return;play(buf(.9,(d,sr)=>{if(open){push(d,sr,0,.0012,.6);ring(d,sr,0,.4,[[1450,1,.008],[620,.7,.014]])}for(let k=0;k<26;k++)hiss(d,sr,.05+k*.018+R()*.008,.05+R()*.06,.006,900+k*22);if(!open){push(d,sr,.52,.003,1);ring(d,sr,.52,.9,[[150,1,.03],[330,.6,.018],[1300,.3,.006]])}level(d,1)}),t,.3,pan)}
// recordings: fetched once, kept, and played from memory
const bank=new Map(),raw=new Map(),file=u=>{if(!raw.has(u))raw.set(u,fetch(new URL(u,import.meta.url)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw.delete(u);return null}));return raw.get(u)};
export const prefetch=u=>file(u);
export async function sample(u){if(bank.has(u))return bank.get(u);const d=await file(u);if(!d||!ac)return null;if(!bank.has(u))bank.set(u,ac.decodeAudioData(d.slice(0)).catch(()=>null));return bank.get(u)}
// real hands, recorded by people who gave them away (CC0). Eight takes of each, so no two claps in a row are the same
const CLAPS=8,clapBuf=new Map(),clapFile=o=>[2,0,1,3][o]??2;let clapLast=-1;
export async function loadClaps(){const o=clapFile(pick.clap),l=await Promise.all([...Array(CLAPS).keys()].map(k=>sample(`./claps/${o}${k}.m4a`)));if(l.every(Boolean))clapBuf.set(o,l)}
export function clap(t,g=.5,pan=0){if(!ac)return;const l=clapBuf.get(clapFile(pick.clap));if(!l){loadClaps();return}let k=R()*CLAPS|0;if(k===clapLast)k=(k+1)%CLAPS;clapLast=k;play(l[k],t,g*(.82+R()*.36),pan)}
// t is when the figure starts; its hands meet first after .37 s and then every .3307 s
export function applause(t,pan){if(!ac)return;const go=()=>{for(let k=0;k<8;k++){const at=t+.37+k*.3307+(R()-.5)*.014;if(at>ac.currentTime-.02)clap(at,.55,pan)}};if(clapBuf.has(clapFile(pick.clap)))go();else loadClaps().then(go)}
// ---- farts: private recordings. The files are scrambled, and only open with the code that is kept in the room
export const FARTS=1200;let fkey=null;const recent=(()=>{try{return JSON.parse(localStorage.getItem('tenner.fr'))||[]}catch{return[]}})(),next=[],fbuf=new Map();
export const tidyCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const fget=async(n,k)=>{const r=await fetch(new URL(`./farts/${n}.bin`,import.meta.url));if(!r.ok)throw 0;const d=await r.arrayBuffer();return crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))};
// true if the code is right, false if it is wrong, null if it could not be checked
export async function unlockFarts(c){c=tidyCode(c);if(c.length!==24)return false;const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('tenner '+c)),'AES-GCM',false,['decrypt']);try{const d=await fget('check',k);if(new TextDecoder().decode(d)!=='ready')return false;fkey=k;return true}catch(e){return e?.name==='OperationError'?false:null}}
export const fartsOpen=()=>!!fkey;
const fraw=i=>{if(!fkey)return Promise.resolve(null);let q=fbuf.get(i);if(!q){q=fget(String(i).padStart(4,'0'),fkey).catch(()=>{fbuf.delete(i);return null});fbuf.set(i,q);if(fbuf.size>14)for(const k of fbuf.keys())if(!next.includes(k)&&k!==i){fbuf.delete(k);break}}return q};
// the next few are chosen early, so they are already here when the button is pressed
export function fartsReady(){if(!fkey)return;while(next.length<3){let i;do{i=R()*FARTS|0}while(recent.includes(i)||next.includes(i));next.push(i)}for(const i of next)fraw(i)}
export function pickFart(){fartsReady();const i=next.shift();recent.push(i);while(recent.length>700)recent.shift();try{localStorage.setItem('tenner.fr',JSON.stringify(recent))}catch{}fartsReady();return i}
// a little quieter and duller further away, but always easy to hear: never under two thirds of full
export const fartAt=d=>({g:.67+.33/(1+(d/1.6)**2),lp:Math.max(5500,14000*Math.exp(-d*.22)),wet:Math.min(.5,.25+d*.06)});
// quiet recordings are turned up as they play, louder ones are left alone. The loudest tenth of a second decides
export function fartLift(b){const d=b.getChannelData(0),w=Math.max(1,b.sampleRate/10|0);let m=0,pk=0;for(let i=0;i+w<=d.length||i===0;i+=w){let e=0;const n=Math.min(d.length,i+w);for(let j=i;j<n;j++){const v=d[j];e+=v*v;if(v>pk)pk=v;else if(-v>pk)pk=-v}m=Math.max(m,e/w)}m=Math.sqrt(m);return m<1e-5?1:Math.max(1,Math.min(.20/m,1.3/pk,10))}
// where() gives {d: metres away, pan}; it is asked again every frame, so a long one follows whoever is walking
export async function fart(i,where,late=0){const d=await fraw(i);if(!d||!ac)return null;const b=await ac.decodeAudioData(d.slice(0)).catch(()=>null);if(!b)return null;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;const up=fartLift(b);s.buffer=b;f.type='lowpass';f.Q.value=.4;s.connect(f);f.connect(g);let n=g;if(p){g.connect(p);n=p}n.connect(out);n.connect(w);w.connect(wet);
 const set=q=>{const v=where(),a=fartAt(v.d),t=ac.currentTime,to=(x,y)=>q?x.setTargetAtTime(y,t,.08):x.value=y;to(g.gain,a.g*.62*up);to(f.frequency,a.lp);to(w.gain,a.wet);if(p)to(p.pan,Math.max(-.85,Math.min(.85,v.pan)))};set(0);const h={i,on:true,dur:b.duration,step:()=>set(1)};s.onended=()=>{h.on=false};s.start(ac.currentTime,Math.min(late,b.duration*.9));return h}
// glass on glass: a handful of notes that do not line up, the higher ones dying first
export function clink(t,pan=0){if(!ac)return;const o=pick.clink,f=[2350,1480,3150,3900][o],l=[.16,.07,.12,.5][o];for(const[dt,g]of[[0,.34],[.055,.12]])play(buf(l*4+.2,(d,sr)=>{push(d,sr,0,.0003,.5);ring(d,sr,0,1,[[f,1,l],[f*1.52,.6,l*.7],[f*2.31,.45,l*.45],[f*3.17,.25,l*.3],[f*.51,.18,l*.25]]);level(d,1)}),t+dt,g,pan)}
// chalk twisting on a leather tip: grains catching and letting go, with a dry squeak in it
export function chalkCue(t,pan=0){if(!ac)return;const o=pick.chalk,n=[4,3,5,2][o];for(let k=0;k<n;k++)play(buf(.36,(d,sr)=>{const L=[.26,.32,.24,.14][o],lp=[5200,2300,3800,6200][o],c=1-Math.exp(-2*Math.PI*lp/sr),hp=1-Math.exp(-2*Math.PI*[1500,500,900,1900][o]/sr);let y=0,z=0,g=0,ph=0;const f0=J([2350,0,1500,2900][o],.05);for(let i=0;i<L*sr&&i<d.length;i++){const u=i/(L*sr),e=Math.sin(Math.PI*u)**.7;if(R()<[.02,.05,.012,.03][o])g=.35+R();y+=c*((R()*2-1)*g-y);z+=hp*(y-z);ph+=6.283*f0*(1+.10*Math.sin(u*9))/sr;d[i]=((y-z)*1.6+(f0?Math.sin(ph)*.13*Math.sin(Math.PI*u)**3*(R()*.4+.8):0))*e}level(d,1)}),t+k*[.34,.42,.28,.24][o],[.17,.2,.2,.2][o],pan)}
export function sparks(t,pan=0){if(!ac)return;const o=pick.spark;play(buf(2.4,(d,sr)=>{const pops=[150,60,230,70][o],tau=[.55,.5,.8,.5][o];if(o===1||o===0){hiss(d,sr,.001,o?2.4:1.1,o?.12:.07,o?1100:2400);ring(d,sr,.001,o?.9:.3,[[62,1,.16],[104,.6,.1]])}for(let i=0;i<pops;i++){const a=Math.min(2.2,-Math.log(1-R()*.985)*tau);push(d,sr,a,.00012+R()*.0005,(.15+R()**3)*.8);hiss(d,sr,a,.5*R(),.002+R()*.004,5000+R()*4000)}hiss(d,sr,.01,[.7,.5,1,.3][o],[.35,.4,.6,.2][o],9000);if(o===3)[1047,1319,1568,2093,2637].forEach((f,i)=>ring(d,sr,.03+i*.085,.34,[[f,1,.4],[f*2.76,.35,.16],[f*5.4,.12,.07]]));level(d,1)}),t,[.34,.42,.3,.32][o],pan)}
// a hollow ball on cloth over wood, a ball on a plastic cup, and a ball dropping into a drink
export function pingpong(t,s=2,pan=0){if(!ac)return;const v=Math.min(1,s/4);play(buf(.09,(d,sr)=>{push(d,sr,.0004,J(.0009),1);ring(d,sr,.0006,.8,[[J(610,.03),.6,.010],[J(1240,.03),1,.007],[J(2350,.03),.35,.004]]);level(d,1)}),t,.10+.30*v,pan)}
export function cupTap(t,s=1,pan=0){if(!ac)return;const v=Math.min(1,s/3);play(buf(.11,(d,sr)=>{push(d,sr,.0004,.0011,.8);ring(d,sr,.0005,1,[[J(880,.06),1,.012],[J(1730,.05),.7,.008],[J(3100,.05),.4,.005]]);hiss(d,sr,.0005,.25,.006,4200);level(d,1)}),t,.10+.24*v,pan)}
export function plop(t,pan=0){if(!ac)return;play(buf(.5,(d,sr)=>{ring(d,sr,0,.5,[[J(900,.05),1,.010],[1750,.5,.006]]);let ph=0;const s0=Math.floor(.028*sr);for(let i=0;i<.13*sr;i++){const u=i/(.13*sr);ph+=6.283*(330+520*u*u)/sr;d[s0+i]+=Math.sin(ph)*Math.sin(Math.PI*u)**.6*(1-u)*.9}hiss(d,sr,.03,.6,.04,2600);for(let k=0;k<5;k++)ring(d,sr,.11+R()*.2,.16,[[700+R()*900,1,.012]]);level(d,1)}),t,.42,pan)}
export function chalk(t){if(!ac)return;play(buf(.4,(d,sr)=>{for(let k=0;k<3;k++)hiss(d,sr,k*.1+R()*.02,.7,.02,5200);level(d,.5)}),t,.4,0)}
// ---- Fruits v Zombies: its theme, which only the player hears, and its noises
const TH={fvz:[7.2727,65.4545],'fvz-fast':[6.2696,56.4263],fvz2:[1.519,62.2785],'fvz2-fast':[1.3095,53.6883],fvz3:[1.4634,54.1463],'fvz3-fast':[1.2616,46.6779],fvz4:[4.2857,72.8571],'fvz4-fast':[3.6946,62.8079],fvz5:[6.4,57.6],'fvz5-fast':[5.5172,49.6552]};
export const themeReady=n=>file(`./music/${n}.m4a`);let thN='',thS=null,thG=null;
export const themeNow=()=>thN;
export async function theme(name,v=1){if(!ac)return;if(name===thN){thG?.gain.setTargetAtTime(v*.42,ac.currentTime,.15);return}const from=thN;thN=name;const old=[thS,thG];thS=thG=null;const drop=()=>{if(old[0]){old[1].gain.setTargetAtTime(0,ac.currentTime,.12);try{old[0].stop(ac.currentTime+.7)}catch{}}};if(!name){drop();return}const b=await sample(`./music/${name}.m4a`);drop();if(thN!==name||!b)return;for(const k of bank.keys())if(/music\/fvz/.test(k)&&k!==`./music/${name}.m4a`)bank.delete(k);const s=thS=ac.createBufferSource(),g=thG=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=TH[name][0];s.loopEnd=TH[name][1];g.gain.value=v*.42;s.connect(g);g.connect(out);s.start(0,from&&from.split('-')[0]===name.split('-')[0]?TH[name][0]:0)}
const fvAt={};
export function fvz(k){if(!ac)return;const t=now()+.005,q=performance.now(),gap={hit:70,spit:60,bite:160,clang:80,fire:150}[k]||30;if(q-(fvAt[k]||0)<gap)return;fvAt[k]=q;const sq=(d,sr,at,f0,f1,T,a)=>{const s=Math.floor(at*sr),n=Math.min(d.length-s,Math.floor(T*sr));let p=0;for(let i=0;i<n;i++){const u=i/n;p+=(f0+(f1-f0)*u)/sr;d[s+i]+=Math.sin(6.2832*p)*a*Math.min(1,i/60)*(1-u)}},tune=(d,sr,L,st,a=.5)=>L.forEach((f,i)=>f&&ring(d,sr,.004+i*st,a,[[f,1,.13],[f*2,.35,.06],[f*3,.12,.03]]));
 const F={plant:[.25,(d,sr)=>{push(d,sr,.002,.006,1);hiss(d,sr,.004,.5,.03,1300);sq(d,sr,.03,220,420,.12,.35)},.34],dig:[.22,(d,sr)=>{hiss(d,sr,.002,.7,.03,1800);sq(d,sr,.02,420,200,.13,.3)},.3],spit:[.09,(d,sr)=>{sq(d,sr,.002,R()*90+620,300,.06,.8);push(d,sr,.002,.002,.5)},.10],hit:[.08,(d,sr)=>{push(d,sr,.002,.004,1);hiss(d,sr,.003,.6,.012,2400)},.13],clang:[.25,(d,sr)=>ring(d,sr,.002,.8,[[930,1,.05],[2210,.6,.03]]),.16],
  sun:[.35,(d,sr)=>tune(d,sr,[1047,1568],.07,.6),.24],made:[.3,(d,sr)=>tune(d,sr,[1319],.1,.4),.12],bite:[.16,(d,sr)=>{for(const o of[0,.05]){hiss(d,sr,.002+o,.9,.010,2600);push(d,sr,.002+o,.003,.8)}},.24],gone:[.3,(d,sr)=>{hiss(d,sr,.002,.8,.05,1500);sq(d,sr,.02,300,110,.2,.5)},.3],die:[.35,(d,sr)=>{push(d,sr,.002,.008,1);hiss(d,sr,.005,.6,.05,900);ring(d,sr,.14,.6,[[150,1,.04],[330,.5,.02]])},.32],hat:[.4,(d,sr)=>{ring(d,sr,.002,.8,[[1480,1,.06],[2900,.7,.04],[4700,.4,.02]]);for(let i=0;i<6;i++)hiss(d,sr,.02+i*.03,.3,.006,6000)},.28],
  boom:[1.2,(d,sr)=>{hiss(d,sr,.002,1.6,.22,700);hiss(d,sr,.002,.8,.06,3800);ring(d,sr,.002,1.2,[[46,1,.22],[83,.7,.14],[131,.4,.07]])},.62],fire:[.5,(d,sr)=>{for(let i=0;i<14;i++)hiss(d,sr,.002+i*.022,.5*Math.sin((i+1)/15*3.14),.03,900+i*70)},.24],slip:[.5,(d,sr)=>{sq(d,sr,.002,300,1350,.26,.6);push(d,sr,.30,.006,1);hiss(d,sr,.30,.5,.02,1500)},.26],dart:[.2,(d,sr)=>{hiss(d,sr,.002,.4,.02,4200);push(d,sr,.11,.0016,1);ring(d,sr,.11,.5,[[390,1,.02]])},.22],roll:[1.3,(d,sr)=>{for(let i=0;i<34;i++)hiss(d,sr,.002+i*.03,.5*Math.sin((i+2)/36*3.14),.025,420+(i%3)*90);ring(d,sr,.002,.5,[[92,1,.2]])},.5],
  big:[1.6,(d,sr)=>{for(const o of[0,.34,.68])ring(d,sr,.004+o,.9,[[1318,1,.28],[2637,.45,.16],[3954,.2,.08]])},.34],boss:[1.6,(d,sr)=>{for(const o of[0,.5,1.0]){ring(d,sr,.004+o,1.2,[[55,1,.2],[82,.7,.14]]);push(d,sr,.004+o,.012,.8)}},.6],bossdown:[1.8,(d,sr)=>{for(const o of[0,.28,.5,.9]){hiss(d,sr,.004+o,1,.14,800);ring(d,sr,.004+o,.9,[[60,1,.2],[98,.6,.1]])}},.6],bell:[1.1,(d,sr)=>{for(const o of[0,.26])ring(d,sr,.004+o,.9,[[1760,1,.3],[3520,.4,.12],[5270,.2,.06]])},.28],barrel:[.7,(d,sr)=>{for(let i=0;i<16;i++)hiss(d,sr,.004+i*.035,.4,.02,600);ring(d,sr,.004,.8,[[130,1,.05],[280,.5,.03]])},.4],smash:[.5,(d,sr)=>{for(let i=0;i<7;i++){push(d,sr,.004+i*.022,.0015,1-i*.1);ring(d,sr,.004+i*.022,.5,[[300+R()*500,1,.018]])}hiss(d,sr,.004,.6,.06,1800)},.4],
  pick:[.06,(d,sr)=>ring(d,sr,.002,.6,[[880,1,.015]]),.16],no:[.2,(d,sr)=>{sq(d,sr,.002,190,150,.08,.8);sq(d,sr,.10,170,130,.08,.8)},.2],win:[1.6,(d,sr)=>tune(d,sr,[587,740,880,0,740,880,1175,0,1175],.13),.4],lose:[1.7,(d,sr)=>tune(d,sr,[587,0,554,0,523,0,494,466,440],.16),.38]}[k];if(!F)return;play(buf(F[0],(d,sr)=>{F[1](d,sr);level(d,1)}),t,F[2],0)}
// cards: paper on paper, paper on cloth, a knuckle on the table
export function card(k,g=1){if(!ac)return;const t=now()+.01,flick=(d,sr,at,a)=>{hiss(d,sr,at,.5*a,.010,5200);push(d,sr,at+.012,.0011,.8*a);ring(d,sr,at+.012,.25*a,[[820,1,.005],[1650,.5,.003]])},pat=(d,sr,at,a)=>{push(d,sr,at,.004,a);ring(d,sr,at,.5*a,[[118,1,.03],[230,.6,.018]]);hiss(d,sr,at,.18*a,.012,2600)};
 const F={move:[.12,(d,sr)=>flick(d,sr,.002,1),.32],draw:[.16,(d,sr)=>{hiss(d,sr,.002,.25,.03,3400);flick(d,sr,.05,1)},.34],tap:[.10,(d,sr)=>hiss(d,sr,.002,.5,.018,2600),.20],enter:[.2,(d,sr)=>{flick(d,sr,.002,.7);pat(d,sr,.035,.7)},.42],land:[.22,(d,sr)=>{flick(d,sr,.002,.5);pat(d,sr,.03,1)},.42],cast:[.45,(d,sr)=>{flick(d,sr,.002,.8);ring(d,sr,.04,.5,[[523,.6,.12],[784,.5,.10],[1175,.3,.07]])},.34],
  attack:[.4,(d,sr)=>{for(let q=0;q<3;q++)pat(d,sr,.002+q*.085,.6+q*.2)},.5],hit:[.4,(d,sr)=>{pat(d,sr,.002,1.2);ring(d,sr,.002,1,[[72,1,.09],[140,.6,.05]])},.6],die:[.35,(d,sr)=>{hiss(d,sr,.002,.5,.06,1600);pat(d,sr,.09,.7)},.42],life:[.25,(d,sr)=>ring(d,sr,.002,.6,[[660,1,.05],[990,.5,.04]]),.24],turn:[.7,(d,sr)=>{ring(d,sr,.002,.6,[[587,1,.14],[1174,.3,.08]]);ring(d,sr,.12,.6,[[880,1,.16],[1760,.25,.08]])},.28],bell:[1.2,(d,sr)=>{for(const q of[0,.22])ring(d,sr,.002+q,.7,[[1318,1,.25],[2637,.4,.14],[3950,.2,.08]])},.32],
  dice:[.7,(d,sr)=>{let at=.002;for(let q=0;q<7;q++){push(d,sr,at,.0009,1-q*.1);ring(d,sr,at,.6-q*.06,[[1900+R()*900,1,.006],[610,.6,.012]]);at+=.05+R()*.05}},.4],shuffle:[1.0,(d,sr)=>{for(let q=0;q<46;q++){const at=.01+q*.0125+(q>23?.16:0)+R()*.004;push(d,sr,at,.0008,.5+R()*.4);hiss(d,sr,at,.3,.005,4600)}pat(d,sr,.86,.5)},.34],undo:[.14,(d,sr)=>hiss(d,sr,.002,.5,.03,2200),.24]}[k];if(!F)return;play(buf(F[0],(d,sr)=>{F[1](d,sr);level(d,1)}),t,F[2]*g,0)}
export function lightSwitch(t){if(!ac)return;play(buf(.12,(d,sr)=>{push(d,sr,.001,.0007,1);ring(d,sr,.001,.4,[[1900,1,.004],[3100,.6,.003],[480,.7,.009]]);push(d,sr,.012,.0006,.5);ring(d,sr,.012,.2,[[2300,1,.003]]);level(d,1)}),t,.4,0)}
export function test(k){unlock();const t=ac.currentTime+.05;if(k==='strike'){strike(t,1.2,0);strike(t+.5,5,0)}if(k==='click'){click(t,.4,0);click(t+.4,1.6,0);click(t+.8,5,0)}if(k==='cushion'){cushion(t,.8,0);cushion(t+.45,3.5,0)}if(k==='pot')pot(t,1.5,1.4,3,0);if(k==='clap')applause(t-.3,0);if(k==='clink')clink(t,0);if(k==='chalk')chalkCue(t,0);if(k==='spark')sparks(t,0);if(k==='dart'){dart(t,0);dart(t+.55,0);dart(t+1.0,0)}}
// ---- the TV and the quiz. g: how loud, so it stays quiet when you are across the room
const tone=(d,sr,at,f,a,len,rich=.35)=>ring(d,sr,at,a,[[f,1,len],[f*2,rich,len*.7],[f*3,rich*.45,len*.45]]);
const say=(sec,g,f)=>{if(!ac)return;play(buf(sec,(d,sr)=>{f(d,sr);level(d,1)}),ac.currentTime+.01,g,0)};
// the newer games' sounds, from sfx.js. A few takes of each are kept, so a busy game isn't making them all the time
const sfC=new Map();export function sfx(k,g=1,pan=0,rate=1){if(!ac||g<.01)return;const q=SFX[k];if(!q)return;let l=sfC.get(k);if(!l)sfC.set(k,l=[]);let b;if(l.length<3){b=buf(q[0],(d,sr)=>{q[2](d,sr,{push,ring,hiss,tone,J,R,slide:SFH.slide});level(d,1);const n=Math.min(d.length,sr*.012|0);for(let i=0;i<n;i++)d[d.length-1-i]*=i/n});l.push(b)}else b=l[R()*3|0];play(b,ac.currentTime+.005,q[1]*g*.5,pan)}
export function tv(k,g=1){if(!ac)return;const v=g*.30;
 if(k==='on')say(.7,v*.8,(d,sr)=>{push(d,sr,.002,.0009,.7);let p=0;const n=.45*sr|0;for(let i=0;i<n;i++){const u=i/n;p+=6.283*(140+1900*u*u)/sr;d[i+40]+=Math.sin(p)*.16*(1-u)}hiss(d,sr,.02,.35,.05,5000)});
 if(k==='off')say(.4,v*.7,(d,sr)=>{let p=0;const n=.22*sr|0;for(let i=0;i<n;i++){const u=i/n;p+=6.283*(1500*(1-u)**3+90)/sr;d[i]+=Math.sin(p)*.3*(1-u)}push(d,sr,.2,.0012,.5)});
 if(k==='blip')say(.25,v*.7,(d,sr)=>{tone(d,sr,0,880,.7,.05);tone(d,sr,.05,1320,.6,.07)});
 if(k==='in')say(.5,v*.8,(d,sr)=>[523,659,784].forEach((f,i)=>tone(d,sr,i*.07,f,.6,.13)));
 if(k==='ask')say(1.1,v*.8,(d,sr)=>[[0,392],[.11,523],[.22,659],[.33,523],[.44,784]].forEach(([a,f])=>tone(d,sr,a,f,.6,.16,.5)));
 if(k==='lock')say(.3,v*.8,(d,sr)=>{push(d,sr,.001,.0011,.7);tone(d,sr,.005,330,.6,.07);tone(d,sr,.07,495,.6,.1)});
 if(k==='other')say(.15,v*.4,(d,sr)=>tone(d,sr,0,660,.5,.035));
 if(k==='tick')say(.12,v*.7,(d,sr)=>{push(d,sr,.001,.0006,1);ring(d,sr,.001,.5,[[1900,1,.012],[950,.6,.02]])});
 if(k==='drum')say(2,v*.75,(d,sr)=>{for(let t=0;t<1.72;t+=.043+R()*.004){const a=.18+.6*(t/1.72)**2;ring(d,sr,t,a,[[J(172,.02),1,.05],[J(262,.03),.5,.03]]);hiss(d,sr,t,a*.75,.018,6500)}ring(d,sr,1.76,1,[[95,1,.16],[150,.6,.08]]);hiss(d,sr,1.76,1.5,.14,7500)});
 if(k==='right')say(1.6,v,(d,sr)=>[[0,523],[.09,659],[.18,784],[.27,1047]].forEach(([a,f])=>tone(d,sr,a,f,.55,.34,.4)));
 if(k==='wrong')say(1.1,v*.8,(d,sr)=>[[0,311],[.2,294],[.4,262]].forEach(([a,f])=>tone(d,sr,a,f,.6,a>.3?.3:.13,.8)));
 if(k==='eat')say(.22,v*.8,(d,sr)=>{let p=0;const n=.09*sr|0;for(let i=0;i<n;i++){const u=i/n;p+=6.283*(260+520*u)/sr;d[i+20]+=Math.sin(p)*Math.sin(Math.PI*u)**.6}push(d,sr,.001,.0009,.5);tone(d,sr,.06,784+R()*60,.25,.05)});
 if(k==='gold')say(1,v,(d,sr)=>[1047,1319,1568,2093].forEach((f,i)=>ring(d,sr,i*.055,.5,[[f,1,.20],[f*2.76,.25,.09]])));
 if(k==='brick')say(.2,v*.62,(d,sr)=>{push(d,sr,.001,.0008,.9);ring(d,sr,.001,.8,[[J(1180,.10),1,.022],[J(2350,.10),.5,.012],[J(620,.08),.6,.03]]);hiss(d,sr,.004,.35,.02,3800)});
 if(k==='crack')say(.2,v*.6,(d,sr)=>{push(d,sr,.001,.0012,.8);ring(d,sr,.001,.7,[[J(540,.06),1,.03],[J(1390,.06),.4,.016]]);hiss(d,sr,.003,.5,.03,2400)});
 if(k==='steel')say(.5,v*.4,(d,sr)=>ring(d,sr,.001,.7,[[J(1720,.02),1,.09],[J(2890,.02),.6,.06],[J(4310,.02),.35,.04]]));
 if(k==='bcue')say(.16,v*.75,(d,sr)=>{push(d,sr,.001,.0010,1);ring(d,sr,.001,.8,[[J(410,.05),1,.018],[J(980,.05),.5,.010]])});
 if(k==='rail')say(.12,v*.3,(d,sr)=>{push(d,sr,.001,.0022,.9);ring(d,sr,.001,.6,[[J(190,.05),1,.02]])});
 if(k==='get')say(.55,v*.8,(d,sr)=>[587,740,880,1175].forEach((f,i)=>tone(d,sr,i*.05,f,.55,.10)));
 if(k==='fade')say(.3,v*.45,(d,sr)=>{tone(d,sr,0,587,.5,.06);tone(d,sr,.07,440,.5,.09)});
 if(k==='lost')say(.7,v*.75,(d,sr)=>{push(d,sr,.001,.003,.8);ring(d,sr,.001,.8,[[J(150,.05),1,.07]]);tone(d,sr,.12,330,.45,.10,.7);tone(d,sr,.26,247,.45,.2,.7)});
 if(k==='clear')say(1.7,v,(d,sr)=>[[0,523],[.10,523],[.20,659],[.30,784],[.45,659],[.55,1047]].forEach(([a,f])=>{tone(d,sr,a,f,.5,a>.5?.45:.10,.5);if(a>.5)for(const q of[784,1319])tone(d,sr,a,q,.3,.45,.4)}));
 if(k==='turnover')say(1.3,v*.9,(d,sr)=>{push(d,sr,.001,.004,1);ring(d,sr,.001,.7,[[110,1,.09],[210,.5,.05]]);[[.16,392],[.32,330],[.48,262],[.64,196]].forEach(([a,f])=>tone(d,sr,a,f,.5,a>.6?.3:.11,.7))});
 if(k==='win')say(2.9,v*1.1,(d,sr)=>{for(const[a,l]of[[0,[523,659,784]],[.16,[523,659,784]],[.32,[523,659,784]],[.48,[698,880,1047]],[.80,[587,784,988]],[1.12,[659,784,1047,1319]]])for(const f of l)tone(d,sr,a,f,.32,a>1?.75:.17,.6);for(let i=0;i<40;i++)hiss(d,sr,1.12+R()*.9,.25*R(),.05,8000)})}
// ---- pints: a mouthful going down, the glass back on the sill, a purr
export function glug(t,L=.5,pan=0){if(!ac)return;play(buf(.32,(d,sr)=>{let p=0;const f0=J(150,.10)+90*(1-L),n=.17*sr|0;for(let i=0;i<n;i++){const u=i/n;p+=6.283*(f0+150*Math.sin(u*3.14)**2)/sr;d[i+200]+=Math.sin(p)*Math.sin(Math.PI*u)**.7}p=0;const m=.06*sr|0,s=.17*sr|0;for(let i=0;i<m;i++){const u=i/m;p+=6.283*(f0*2.1+420*u)/sr;d[s+i]+=Math.sin(p)*Math.sin(Math.PI*u)*.45}hiss(d,sr,.01,.10,.05,1800);level(d,1)}),t,.34,pan)}
export function setDown(t,pan=0){if(!ac)return;play(buf(.5,(d,sr)=>{push(d,sr,.001,.0022,.9);ring(d,sr,.001,.9,[[J(420,.03),1,.022],[J(1180,.03),.5,.05],[J(2540,.03),.3,.09]]);hiss(d,sr,.004,.35,.010,2600);push(d,sr,.075,.0016,.25);ring(d,sr,.075,.22,[[1180,1,.03]]);level(d,1)}),t,.36,pan)}
export function split(t,k,pan=0){if(!ac)return;if(k==='count')play(buf(.3,(d,sr)=>{tone(d,sr,0,523,.8,.07);level(d,1)}),t,.22,pan);if(k==='go')play(buf(.7,(d,sr)=>{tone(d,sr,0,1047,.8,.18);level(d,1)}),t,.26,pan);
 if(k==='perfect')play(buf(2.2,(d,sr)=>{[1047,1319,1568,2093,2637,3136].forEach((f,i)=>ring(d,sr,.02+i*.07,.5,[[f,1,.45],[f*2.76,.3,.18]]));level(d,1)}),t,.34,pan);if(k==='reveal')play(buf(.8,(d,sr)=>{ring(d,sr,0,.6,[[784,1,.16],[1568,.5,.12],[2350,.3,.08]]);level(d,1)}),t,.26,pan)}
export function purr(t,pan=0){if(!ac)return;play(buf(2.3,(d,sr)=>{for(let a=.04;a<2.05;a+=J(.0395,.05)){const e=Math.min(1,a*3,(2.2-a)*2)*(a%1.05<.55?1:.68);push(d,sr,a,.0085,.8*e);hiss(d,sr,a,.42*e,.008,520)}level(d,1)}),t,.30,pan)}
