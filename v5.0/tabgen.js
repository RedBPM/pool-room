// The Tab: how a level is put together. Everybody in the run is given the same number to start from, so every computer builds the same
// house without it ever being sent. Rooms sit on a grid, each a different size inside its square, with short passages joining them.
import {LOOT,PROPS} from './tabstuff.js';
export const C=9,DW=1.05,DH=2.45; // size of a square, half the width of a doorway, height of one
export const rng=s=>{s=(s>>>0)||1;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.of=a=>a[Math.floor(f()*a.length)];f.mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};return f};
export const extsOf=l=>l<2?1:l<4?2:l<6?3:l<15?4:5;
export const roomsOf=l=>Math.min(24,9+Math.round(l*1.6));
export const worthOf=l=>34000+9000*l+500*l*l;
export const curve=l=>l<10?.42+.033*(l-1):Math.min(1,.72+.028*(l-10));
// how many of each danger, as the levels go on
export const foesOf=l=>l<3?[1,0,1]:l<6?[1,1,1]:l<9?[2,2,2]:l<11?[2,3,2]:[3,3,3];
export const SIDE=[[0,-1],[1,0],[0,1],[-1,0]];
// w: which wallpaper, f: floor, h: how high, n: how small and large the inside is, big: may be two squares joined together
export const KIND={
 hall:{n:'Hall',w:0,f:0,h:3.1,s:[2.9,3.2],thin:1},
 lounge:{n:'Drawing room',w:1,f:1,h:3.5,s:[7,8.5]},library:{n:'Library',w:2,f:0,h:3.9,s:[7,8.5]},dining:{n:'Dining room',w:3,f:0,h:3.5,s:[7.2,8.6]},
 kitchen:{n:'Kitchen',w:4,f:2,h:3.0,s:[6.8,8.2]},bedroom:{n:'Bedroom',w:1,f:1,h:3.1,s:[6.4,8]},study:{n:'Study',w:2,f:1,h:3.1,s:[5.6,7]},
 gallery:{n:'Gallery',w:3,f:0,h:4.2,s:[7,8.6]},bath:{n:'Bathroom',w:4,f:2,h:2.9,s:[5.4,6.6]},store:{n:'Store room',w:5,f:3,h:2.8,s:[5.4,7.4]},
 ball:{n:'Ballroom',w:3,f:0,h:5.0,s:[8,8.7],big:1},great:{n:'Great hall',w:2,f:0,h:5.0,s:[7.8,8.7],big:1},
 shop:{n:'The Offy',w:5,f:2,h:3.0,s:[8,8]},bay:{n:'Collection',w:5,f:3,h:3.6,s:[7,7.4]},yard:{n:'Outside',w:6,f:4,h:9,s:[9,9],out:1}};
const WANT=['lounge','library','dining','kitchen','bedroom','study','gallery','bath','store','bedroom','lounge','dining'];
const key=(x,z)=>x+','+z;
export function gen(seed,lvl){
 for(let k=0;k<30;k++){const L=attempt((seed+k*7919)>>>0,lvl);if(L){L.seed=seed;L.lvl=lvl;return L}}throw new Error('no level');}
function attempt(seed,lvl){const R=rng(seed),N=roomsOf(lvl),E=extsOf(lvl),cells=new Map(),rooms=[];
 const put=(L,kind)=>{const r={i:rooms.length,kind,K:KIND[kind],cells:L,links:[],props:[],lamps:[],doors:[],d:0};rooms.push(r);for(const[x,z]of L)cells.set(key(x,z),r);return r};
 const yard=put([[0,0]],'yard'),first=put([[0,-1]],'hall');
 const free=(x,z)=>z<0&&!cells.has(key(x,z))&&Math.abs(x)<=5&&z>-11,edges=[[0,0,0,-1]];
 const near=(r)=>{const o=[];for(const[x,z]of r.cells)SIDE.forEach(([a,b])=>{if(free(x+a,z+b))o.push([x,z,x+a,z+b])});return o};
 let want=R.mix(WANT),halls=0;const cool=[];
 while(rooms.length-1<N){const pool=[];for(const r of rooms){if(r===yard)continue;const n=near(r),w=r.kind==='hall'?3:r.links.length>2?.3:1;for(const e of n)pool.push([e,w*(1+.08*Math.abs(e[3]))])}if(!pool.length)return null;let t=R()*pool.reduce((a,b)=>a+b[1],0),e=pool[0][0];for(const[q,w]of pool){t-=w;if(t<=0){e=q;break}}
  const[x0,z0,x,z]=e,from=cells.get(key(x0,z0));let kind;if(from.kind!=='hall'&&halls<N*.3&&R()<.42){kind='hall';halls++}else{if(!want.length)want=R.mix(WANT);kind=want.pop()}
  let L=[[x,z]];if(kind!=='hall'&&lvl>1&&R()<.16&&cool.length<1+lvl/4){const[a,b]=R.of(SIDE);if(free(x+a,z+b)){L.push([x+a,z+b]);kind=R.of(['ball','great']);cool.push(1)}}
  const r=put(L,kind);edges.push(e);r.links.push(from);from.links.push(r)}
 // a few extra ways round, so you can be cornered less often
 for(const r of rooms){if(r===yard)continue;for(const[x,z]of r.cells)for(const[a,b]of[SIDE[1],SIDE[2]]){const q=cells.get(key(x+a,z+b));if(q&&q!==r&&q!==yard&&!r.links.includes(q)&&R()<.24){r.links.push(q);q.links.push(r);edges.push([x,z,x+a,z+b])}}}
 const dist=(from)=>{const D=new Map([[from,0]]),q=[from];while(q.length){const a=q.shift();for(const b of a.links)if(!D.has(b)){D.set(b,D.get(a)+1);q.push(b)}}return D};let D=dist(yard);
 // where the loot is collected: the first one close to the truck, the rest as far out as they'll go
 const bays=[];for(let i=0;i<E;i++){const c=[];for(const r of rooms){if(r===yard||r.kind==='bay')continue;for(const e of near(r)){const d=D.get(r),far=bays.reduce((m,b)=>Math.min(m,Math.hypot(b.cells[0][0]-e[2],b.cells[0][1]-e[3])),9);c.push([e,(i?d*1.3+far*1.1:-Math.abs(d-2)*2)+R()*1.5,r])}}if(!c.length)return null;c.sort((a,b)=>b[1]-a[1]);const[e,,r]=c[0],b=put([[e[2],e[3]]],'bay');edges.push(e);b.links.push(r);r.links.push(b);bays.push(b);D=dist(yard)}
 for(const r of rooms)r.d=D.get(r);
 // the inside of each room
 for(const r of rooms){const xs=r.cells.map(c=>c[0]),zs=r.cells.map(c=>c[1]),X0=Math.min(...xs)*C,X1=(Math.max(...xs)+1)*C,Z0=Math.min(...zs)*C,Z1=(Math.max(...zs)+1)*C;let w=R.r(...r.K.s),d=R.r(...r.K.s);if(r.kind==='hall'){const l=r.links.map(q=>q.cells[0]),h=edges.filter(e=>cells.get(key(e[0],e[1]))===r||cells.get(key(e[2],e[3]))===r).filter(e=>e[0]!==e[2]).length,v=r.links.length-h;if(h>v)w=8.6;else d=8.6}
  if(r.cells.length>1){if(X1-X0>C)w+=C;else d+=C}const jx=Math.max(0,(X1-X0-w)/2-.12),jz=Math.max(0,(Z1-Z0-d)/2-.12),ox=r.K.thin||r.K.out?0:R.r(-jx,jx)*.8,oz=r.K.thin||r.K.out?0:R.r(-jz,jz)*.8,mx=(X0+X1)/2+ox,mz=(Z0+Z1)/2+oz;Object.assign(r,{x0:mx-w/2,x1:mx+w/2,z0:mz-d/2,z1:mz+d/2,h:r.K.h+(r.K.out?0:R.r(-.1,.2))})}
 // the doorways. a passage runs from the wall of one room to the wall of the next
 const doors=[];for(const[x0,z0,x1,z1]of edges){const a=cells.get(key(x0,z0)),b=cells.get(key(x1,z1)),v=x0===x1,mid=v?(x0+.5)*C:(z0+.5)*C;let j=a.K.thin||b.K.thin||a.K.out||b.K.out?0:R.r(-1.3,1.3);const lo=Math.max(v?a.x0:a.z0,v?b.x0:b.z0)+DW+.25,hi=Math.min(v?a.x1:a.z1,v?b.x1:b.z1)-DW-.25,at=Math.max(lo,Math.min(hi,mid+j));if(hi<lo)return null;const s=v?Math.sign(z1-z0):Math.sign(x1-x0),p=v?(s>0?a.z1:a.z0):(s>0?a.x1:a.x0),q=v?(s>0?b.z0:b.z1):(s>0?b.x0:b.x1);const d={i:doors.length,a,b,v,at,p:Math.min(p,q),q:Math.max(p,q)};doors.push(d);a.doors.push(d);b.doors.push(d)}
 const L={cells,rooms,doors,bays,yard,first,C,R};furnish(L,R,lvl);if(!reach(L))return null;stock(L,R,lvl);haunt(L,R,lvl);
 // the truck stands with its back to the front door
 L.truck={x:4.5,z:5.6};L.start=[[3.9,5.9],[5.1,5.9],[4.5,6.5],[4.5,5.3]];return L}
// ---- furniture. Against the walls first, then something in the middle, and never where it would block the way through
const SETS={hall:{w:['side','plant','stand','side','plinth'],m:[],n:[2,4]},lounge:{w:['fire','book','sideb','side','plant','stand','cabinet'],m:['suite'],n:[4,7]},library:{w:['book','book','book','book','desk','fire','book'],m:['tableS','plinth2'],n:[6,9]},dining:{w:['sideb','fire','cabinet','side','plant','sideb'],m:['tableL'],n:[4,6]},kitchen:{w:['counter','stove','counter','counter','shelf','sink'],m:['island'],n:[5,8]},bedroom:{w:['bed','ward','side','desk','sideb','sheet'],m:[],n:[4,6]},study:{w:['desk','book','side','cabinet','fire','stand'],m:['globe_'],n:[4,6]},gallery:{w:['plinth','plinth','plinth','sideb','bench'],m:['plinth2'],n:[5,7]},bath:{w:['tub','sink','shelf','side'],m:[],n:[3,5]},store:{w:['shelf','crates','crates','shelf','sheet','barrel'],m:['sheet2'],n:[5,8]},ball:{w:['plinth','sideb','fire','plant','stand','bench','plinth'],m:['pillars'],n:[8,12]},great:{w:['fire','book','sideb','plinth','stand','plant','sheet'],m:['tableL','pillars'],n:[8,12]},bay:{w:['crates','barrel'],m:[],n:[1,2]},yard:{w:[],m:[],n:[0,0]}};
function boxOf(p){const P=PROPS[p.k],c=Math.abs(Math.cos(p.ry)),s=Math.abs(Math.sin(p.ry)),w=P.w/2,d=P.d/2;return[p.x-c*w-s*d,p.z-s*w-c*d,p.x+c*w+s*d,p.z+s*w+c*d]}
const hits=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
function zones(r){return r.doors.map(d=>{const g=1.35;if(d.v){const top=Math.abs(r.z0-d.q)<.01,z=top?r.z0:r.z1;return[d.at-DW-.15,top?z:z-g,d.at+DW+.15,top?z+g:z]}const left=Math.abs(r.x0-d.q)<.01;const x=left?r.x0:r.x1;return[left?x:x-g,d.at-DW-.15,left?x+g:x,d.at+DW+.15]})}
// somewhere along a wall that something this size will go
function along(r,R,w,d,taken,gap,tries=26){for(let t=0;t<tries;t++){const s=R.i(0,3),v=s%2===0,len=v?r.x1-r.x0:r.z1-r.z0;if(len<w+.1)continue;const u=R.r(w/2+.03,len-w/2-.03),x=v?r.x0+u:s===1?r.x1-d/2-.03:r.x0+d/2+.03,z=v?(s===0?r.z0+d/2+.03:r.z1-d/2-.03):r.z0+u,ry=[0,-Math.PI/2,Math.PI,Math.PI/2][s],c=v?[x-w/2,z-d/2,x+w/2,z+d/2]:[x-d/2,z-w/2,x+d/2,z+w/2];if(taken.some(q=>hits(c,q,gap)))continue;return{x,z,ry,c,s}}return null}
function furnish(L,R,lvl){for(const r of L.rooms){const S=SETS[r.kind],Z=zones(r),taken=[...Z];r.zones=Z;r.taken=taken;if(r.kind==='yard')continue;const add=(k,x,z,ry,c)=>{const p={k,x,z,ry};r.props.push(p);taken.push(c||boxOf(p));return p};const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;
  if(r.kind==='bay'){taken.push([cx-2.0,cz-2.0,cx+2.0,cz+2.0]);r.pad={x:cx,z:cz}}
  for(const m of S.m){if(m==='suite'){const a=R.i(0,3)*Math.PI/2,s=Math.sin(a),c=Math.cos(a),q=(k,x,z,ry)=>{const p={k,x:cx+x*c+z*s,z:cz-x*s+z*c,ry:ry+a},b=boxOf(p);if(!taken.some(t=>hits(b,t,.1)))add(k,p.x,p.z,p.ry,b)};r.rug=[cx,cz,3.4,2.6,a];q('sofa',0,1.15,Math.PI);q('low',0,0,0);if(R()<.8)q('arm',-1.75,-.35,Math.PI/2);if(R()<.8)q('arm',1.75,-.35,-Math.PI/2)}
   else if(m==='pillars'){const n=r.cells.length,lx=r.x1-r.x0,lz=r.z1-r.z0;for(const a of[-1,1])for(const b of lx>lz?[-.33,0,.33]:[-1,1])for(const e of lx>lz?[0]:[-.33,0,.33]){const x=cx+(lx>lz?b*lx:a*lx*.30),z=cz+(lx>lz?a*lz*.30:e*lz),p={k:'pillar',x,z,ry:0},q=boxOf(p);if(!taken.some(t=>hits(q,t,.7))&&!r.props.some(o=>o.k==='pillar'&&Math.hypot(o.x-x,o.z-z)<1))add('pillar',x,z,0,q)}}
   else if(m==='globe_'||m==='plinth2'||m==='sheet2'){const k=m==='sheet2'?'sheet':'plinth',x=cx+R.r(-.6,.6),z=cz+R.r(-.6,.6),p={k,x,z,ry:R.r(0,6)},q=boxOf(p);if(!taken.some(t=>hits(q,t,.9)))add(k,x,z,p.ry,q)}
   else{const lx=r.x1-r.x0>r.z1-r.z0,ry=lx?0:Math.PI/2,p={k:m,x:cx,z:cz,ry},q=boxOf(p);if(!taken.some(t=>hits(q,t,.75))){add(m,cx,cz,ry,q);if(m!=='island'){const P=PROPS[m],n=m==='tableL'?3:1;for(const s of[-1,1])for(let i=0;i<n;i++){if(R()<.2)continue;const u=(i-(n-1)/2)*.85,x=cx+(lx?u:s*(P.d/2+.18)),z=cz+(lx?s*(P.d/2+.18):u),c={k:'chair',x:x+R.r(-.06,.06),z:z+R.r(-.06,.06),ry:(lx?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2))+R.r(-.25,.25)},b=boxOf(c);if(!Z.some(t=>hits(b,t)))add('chair',c.x,c.z,c.ry,b)}}}}}
  let n=R.i(...S.n);const W=R.mix(S.w);let fire=0;for(let i=0;i<n&&W.length;i++){const k=W[i%W.length];if(k==='fire'&&fire++)continue;const P=PROPS[k],q=along(r,R,P.w,P.d,taken,k==='book'||k==='counter'||k==='shelf'?.02:.16);if(q){const p=add(k,q.x,q.z,q.ry,q.c);if(k==='fire'){p.lit=R()<.6;if(p.lit)r.lamps.push({x:p.x+Math.sin(p.ry)*.35,y:.55,z:p.z+Math.cos(p.ry)*.35,c:'#ff7a2a',i:7,k:'fire',r:6})}}}
  // pictures, windows and what light there is
  r.wall=[];for(let i=0;i<R.i(2,5);i++){const w=R.r(.6,1.3),q=along(r,R,w,.08,Z,.1);if(!q||q.c&&r.props.some(p=>PROPS[p.k].h>1.3&&hits(boxOf(p),q.c,.1))||r.wall.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<1.5))continue;r.wall.push({x:q.x,z:q.z,ry:q.ry,w,h:w*R.r(.7,1.35),y:R.r(1.65,1.9),n:R.i(0,11),k:R()<.16&&r.kind!=='store'?'window':R()<.12?'antlers':'pic'})}
  const u=R();if(r.kind==='bay')r.lamps.push({x:cx,y:r.h-.25,z:cz,c:'#ffb43a',i:16,k:'bulb',r:9});else if(u<(r===L.first?1:.40)){const red=R()<.22;r.lamps.push({x:cx,y:r.h-(r.h>4?1.3:.7),z:cz,c:red?'#ff2a1a':R.of(['#ffab55','#ffc27a','#ff9a4a']),i:red?9:r.K.big?22:11,k:r.kind==='kitchen'||r.kind==='store'||r.kind==='bath'?'bulb':'chand',r:r.K.big?13:8.5,fl:R()<.3})}else if(u<.62){const w=r.props.filter(p=>PROPS[p.k].s?.length&&p.k!=='book');if(w.length){const p=R.of(w),s=PROPS[p.k].s[0],c=Math.cos(p.ry),n=Math.sin(p.ry);p.used=1;r.lamps.push({x:p.x+s[0]*c+s[2]*n,y:s[1]+.42,z:p.z-s[0]*n+s[2]*c,b:s[1],c:'#ffb060',i:5,k:'table',r:5.5,fl:R()<.2})}}}
}
// can you get from the front door to everywhere, pushing something as wide as the cart
export function grid(L,rad=.34){const G=.3,xs=L.rooms.map(r=>r.x0),x0=Math.min(...xs)-.6,x1=Math.max(...L.rooms.map(r=>r.x1))+.6,z0=Math.min(...L.rooms.map(r=>r.z0))-.6,z1=Math.max(...L.rooms.map(r=>r.z1))+.6,W=Math.ceil((x1-x0)/G),H=Math.ceil((z1-z0)/G),g=new Uint8Array(W*H);
 const fill=(a,b,c,d,v)=>{for(let j=Math.max(0,Math.ceil((b-z0)/G-.5));j<=Math.min(H-1,Math.floor((d-z0)/G-.5));j++)for(let i=Math.max(0,Math.ceil((a-x0)/G-.5));i<=Math.min(W-1,Math.floor((c-x0)/G-.5));i++)g[j*W+i]=v};
 for(const r of L.rooms)fill(r.x0+rad,r.z0+rad,r.x1-rad,r.z1-rad,1);for(const d of L.doors){const w=DW-rad+.05;if(d.v)fill(d.at-w,d.p-rad-.3,d.at+w,d.q+rad+.3,1);else fill(d.p-rad-.3,d.at-w,d.q+rad+.3,d.at+w,1)}
 for(const r of L.rooms)for(const p of r.props){if(PROPS[p.k].soft)continue;const b=boxOf(p);fill(b[0]-rad,b[1]-rad,b[2]+rad,b[3]+rad,0)}if(L.truckSolid)for(const b of L.truckSolid)fill(b[0]-rad,b[1]-rad,b[2]+rad,b[3]+rad,0);return{G,x0,z0,W,H,g,at:(x,z)=>{const i=Math.floor((x-x0)/G),j=Math.floor((z-z0)/G);return i<0||j<0||i>=W||j>=H?-1:j*W+i},xy:n=>[x0+(n%W+.5)*G,z0+(Math.floor(n/W)+.5)*G]}}
export function flood(N,from,D=new Int32Array(N.W*N.H).fill(-1)){const q=[];for(const f of[].concat(from))if(f>=0&&D[f]<0){D[f]=0;q.push(f)}for(let h=0;h<q.length;h++){const n=q[h],x=n%N.W;for(const m of[x>0?n-1:-1,x<N.W-1?n+1:-1,n-N.W,n+N.W])if(m>=0&&m<D.length&&D[m]<0&&N.g[m]){D[m]=D[n]+1;q.push(m)}}return D}
function reach(L){for(let t=0;t<40;t++){const N=grid(L,.62),D=flood(N,N.at(4.5,1.2));let bad=null;for(const d of L.doors){const m=(d.p+d.q)/2,n=d.v?N.at(d.at,m):N.at(m,d.at);if(D[n]<0){bad=d;break}}if(!bad)for(const r of L.bays)if(D[N.at(r.pad.x,r.pad.z)]<0)bad=r.doors[0];if(!bad)return true;let did=0;for(const r of[bad.a,bad.b]){const q=r.props.map((p,i)=>[i,p]).filter(e=>!/pillar/.test(e[1].k)||t>20);if(q.length){const m=q[q.length-1];r.props.splice(m[0],1);if(m[1].lit)r.lamps=r.lamps.filter(l=>l.k!=='fire');did=1}}if(!did)return false}return false}
// ---- what there is to take. Small things on top of the furniture, big things standing about
function stock(L,R,lvl){const out=[];let sum=0,q=0,lite=0;const T=worthOf(lvl),add=(k,x,y,z,ry,r)=>{const D=LOOT[k],v=Math.round(R.r(...D.v)*(1+.035*(lvl-1))/50)*50;out.push({k,x,y,z,ry,v,r:r.i});sum+=v;if(D.c==='small'||D.c==='mid')lite+=v;q+=D.c==='huge'?v*.25:D.c==='heavy'?v*.55:v};
 const inn=L.rooms.filter(r=>!r.K.out&&r.kind!=='bay'),spots=[];for(const r of inn)for(const p of r.props){const P=PROPS[p.k];if(!P.s)continue;P.s.forEach((s,i)=>{if(p.used&&!i)return;const c=Math.cos(p.ry),n=Math.sin(p.ry);spots.push({x:p.x+s[0]*c+s[2]*n,y:s[1],z:p.z-s[0]*n+s[2]*c,ry:p.ry,m:s[3]||.4,r,low:s[1]<1.5})})}
 const S=R.mix(spots),by=c=>Object.keys(LOOT).filter(k=>LOOT[k].c===c&&!LOOT[k].no),heavy=lvl<2?1:Math.min(6,1+Math.round(lvl*.6)),huge=lvl<2?(R()<.5?1:0):lvl<6?1:2;
 const stand=(k)=>{const D=LOOT[k],w=D.s[0]+.06,d=D.s[2]+.06;for(const r of R.mix(inn)){if(r.kind==='bath'||r.out)continue;const a=along(r,R,w,d,r.taken,.12,18);if(!a)continue;r.taken.push(a.c);r.props.push({k:'ghost',x:a.x,z:a.z,ry:a.ry,gw:w,gd:d});add(k,a.x,0,a.z,a.ry,r);return true}return false};
 for(let i=0;i<huge;i++)stand(R.of(by('huge')));for(let i=0;i<heavy;i++)stand(R.of(by('heavy')));let g=0;while(lite<T&&g++<260){const med=R()<.34;if(med&&R()<.45){stand(R.of(by('mid').filter(k=>LOOT[k].fl)));continue}const s=S.pop();if(!s)break;const L_=by(med?'mid':'small').filter(k=>Math.max(LOOT[k].s[0],LOOT[k].s[2])/2<=s.m&&!(LOOT[k].fl===2));if(!L_.length)continue;add(R.of(L_),s.x,s.y,s.z,s.ry+R.r(-.4,.4),s.r)}
 for(const r of L.rooms)r.props=r.props.filter(p=>p.k!=='ghost');L.loot=out;L.worth=sum;const each=q*.7*curve(lvl)/L.bays.length;L.quota=L.bays.map(()=>Math.max(1500,Math.round(each/100)*100))}
const T1=['egg','lamb'],T2=['dust','stand'],T3=['tuner','widow'];export const TIER={egg:1,lamb:1,dust:2,stand:2,tuner:3,widow:3};
function haunt(L,R,lvl){const n=foesOf(lvl),far=L.rooms.filter(r=>r.d>2&&r.kind!=='bay'&&r.kind!=='yard').sort((a,b)=>b.d-a.d),o=[];[T1,T2,T3].forEach((T,i)=>{const m=R.mix(T);for(let k=0;k<n[i];k++){const r=far[Math.floor(R()*Math.max(1,far.length*.7))]||L.rooms[2];o.push({k:m[k%m.length],r:r.i})}});L.foes=o}
// the shop is always the same place. Only what's on the shelves changes
export function shopLevel(seed,lvl,n=1){const R=rng(seed^0x5a5a),mk=(i,kind,x0,z0,x1,z1)=>({i,kind,K:KIND[kind],cells:[[0,-i]],links:[],props:[],lamps:[],doors:[],wall:[],d:i,x0,x1,z0,z1,h:KIND[kind].h,zones:[]}),y=mk(0,'yard',0,0,9,9),s=mk(1,'shop',.5,-8.4,8.5,0),d={i:0,a:y,b:s,v:true,at:4.5,p:0,q:0};y.links.push(s);s.links.push(y);y.doors.push(d);s.doors.push(d);
 for(const[k,x,z,ry]of[['shelf',1.6,-8.15,0],['shelf',3.1,-8.15,0],['shelf',5.9,-8.15,0],['shelf',7.4,-8.15,0],['counter',.85,-5.6,Math.PI/2],['counter',.85,-3.9,Math.PI/2],['counter',8.15,-5.6,-Math.PI/2],['counter',8.15,-3.9,-Math.PI/2],['barrel',1.0,-.6,0],['crates',7.8,-.7,.2],['plant',5.9,-.4,0]])s.props.push({k,x,z,ry});
 s.lamps=[{x:2.6,y:2.6,z:-5.2,c:'#ffd9a0',i:16,k:'bulb',r:10},{x:6.4,y:2.6,z:-5.2,c:'#ffd9a0',i:16,k:'bulb',r:10}];const L={rooms:[y,s],doors:[d],bays:[],yard:y,first:s,C,loot:[],foes:[],quota:[],seed,lvl,shop:1,truck:{x:4.5,z:5.6},start:[[3.9,5.9],[5.1,5.9],[4.5,6.5],[4.5,5.3]]};
 const at=[];for(const p of s.props)if(p.k==='counter'){for(const q of[-.45,.05,.52])at.push([p.x+q*Math.cos(p.ry),1.06,p.z-q*Math.sin(p.ry),p.ry,'u'])}else if(p.k==='shelf')for(const q of[-.38,.08,.46])at.push([p.x+q,.74,p.z+.03,0,'g'],[p.x+q,1.36,p.z+.03,0,'g']);
 L.at=at;L.R=R;return L}
export {boxOf,along};
