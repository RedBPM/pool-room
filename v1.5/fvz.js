// Fruits v Zombies: the garden, the fruit, the zombies, the levels and the boss. No drawing or sound in here.
// The person playing works it out; everybody else is sent what it looks like a few times a second.
export const ROWS=5,COLS=9,DT=1/30;
// cost in sunshine, seconds before you can plant another, health
export const FRUIT={
 satsuma:{n:'Sunny Satsuma',cost:50,rc:5,hp:300,tx:'Makes sunshine'},
 grape:{n:'Grape Gunner',cost:100,rc:5,hp:300,tx:'Spits pips down the lane'},
 coconut:{n:'Coconut Bouncer',cost:50,rc:18,hp:3600,tx:'Nobody gets past easily'},
 rasp:{n:'Slush Raspberry',cost:175,rc:6,hp:300,tx:'Freezing shots slow them down'},
 banana:{n:'Banana Skin',cost:25,rc:11,hp:300,tx:'Slips one back up the lane'},
 pom:{n:'Pom-Grenade',cost:150,rc:30,hp:900,tx:'Blows up everything close by'},
 pine:{n:'Prickly Pineapple',cost:125,rc:7,hp:300,tx:'Hurts anything walking over it'},
 dragon:{n:'Dragon Fruit',cost:225,rc:7,hp:450,tx:'Breathes fire over three squares'}};
export const ORDER=Object.keys(FRUIT);
// health, what it wears, columns a second, bites a second
export const ZOMBIE={shuffler:{n:'Shuffler',hp:200,hat:0,v:.205},pint:{n:'Pint Head',hp:200,hat:320,v:.20},keg:{n:'Keg Head',hp:200,hat:820,v:.185},sprint:{n:'Sprinter',hp:190,hat:0,v:.40},darts:{n:'Darts Player',hp:380,hat:0,v:.17},boss:{n:'The Landlord',hp:7000,hat:0,v:0}};
const BITE=95;
// w: waves of [seconds after the last one, {kind:how many}, big?]
export const LEVELS=[
 {n:'Opening Time',f:['satsuma','grape'],nw:'grape',sun:150,first:16,w:[[0,{shuffler:1}],[13,{shuffler:1}],[12,{shuffler:1}],[11,{shuffler:2}],[13,{shuffler:2}],[11,{shuffler:2}],[13,{shuffler:3}],[15,{shuffler:7},1]]},
 {n:'Happy Hour',f:['satsuma','grape','coconut','rasp'],nw:'rasp',sun:150,first:16,w:[[0,{shuffler:1}],[12,{shuffler:1}],[11,{pint:1}],[12,{shuffler:2}],[12,{pint:1,shuffler:1}],[14,{shuffler:4,pint:2},1],[17,{pint:2}],[12,{shuffler:3}],[12,{pint:2,shuffler:2}],[16,{shuffler:6,pint:4},1]]},
 {n:'Karaoke Night',f:['satsuma','grape','coconut','rasp','banana','pom'],nw:'pom',sun:150,first:15,w:[[0,{shuffler:1}],[12,{sprint:1}],[11,{shuffler:2}],[11,{pint:1,sprint:1}],[12,{shuffler:3}],[15,{sprint:3,shuffler:3},1],[18,{pint:2,sprint:1}],[12,{shuffler:3,sprint:1}],[12,{pint:3}],[12,{sprint:2,shuffler:2}],[19,{shuffler:5,pint:3,sprint:2},1]]},
 {n:'Darts Final',f:['satsuma','grape','coconut','rasp','banana','pom','pine'],nw:'pine',sun:175,first:15,w:[[0,{shuffler:1}],[13,{shuffler:1}],[12,{sprint:1}],[12,{darts:1}],[13,{pint:2}],[14,{keg:1}],[14,{darts:2,shuffler:4,pint:1},1],[17,{keg:2}],[13,{darts:1,pint:2}],[13,{keg:2,shuffler:2}],[13,{sprint:3,darts:1}],[16,{shuffler:7,pint:5,keg:3,sprint:4,darts:2},1]]},
 {n:'Last Orders',f:ORDER,nw:'dragon',sun:200,first:15,boss:1,w:[[0,{shuffler:1}],[13,{shuffler:1}],[12,{pint:1}],[13,{sprint:1,shuffler:1}],[14,{keg:1}],[13,{darts:1,pint:2}],[14,{shuffler:5,pint:3,sprint:1},1],[17,{keg:2,sprint:1}],[13,{pint:3,darts:1}],[14,{shuffler:6,keg:2,sprint:3,darts:2},1],[22,{boss:1},2]]}];
export const ENDLESS={n:'Lock-In',f:ORDER,sun:250,first:14,endless:1};
export const HOUSE=-.35,EDGE=9.55;
const R=Math.random,pick=a=>a[R()*a.length|0];
export const level=n=>n<0?ENDLESS:LEVELS[n];
export function fresh(n){const L=level(n);return{lv:n,ph:'play',t:0,sun:L.sun,w:-1,nx:L.first,wt:L.first,fr:[],zo:[],sh:[],su:[],bar:[],balls:Array(ROWS).fill(0),bx:Array(ROWS).fill(0),cd:{},id:1,ev:[],en:0,sky:6,used:0,kills:0,ln:[0,0,0,0,0]}}
const E=(g,k,x)=>{g.ev.push({i:++g.en,k,...x});if(g.ev.length>26)g.ev.shift()};
export const fruitAt=(g,r,c)=>g.fr.find(f=>f.r===r&&f.c===c);
export const waves=g=>g.lv<0?0:LEVELS[g.lv].w.length;
// why this can't be planted there, or ''
export function cant(g,k,r,c){const F=FRUIT[k];if(!F||!level(g.lv).f.includes(k))return'no';if(g.cd[k]>0)return'wait';if(g.sun<F.cost)return'sun';if(r!=null&&(r<0||r>=ROWS||c<0||c>=COLS||fruitAt(g,r,c)))return'full';return''}
export function plant(g,k,r,c){if(g.ph!=='play'||cant(g,k,r,c))return false;const F=FRUIT[k];g.sun-=F.cost;g.cd[k]=F.rc;g.fr.push({i:g.id++,k,r,c,hp:F.hp,cd:k==='satsuma'?5:k==='pom'?.95:k==='dragon'||k==='grape'||k==='rasp'?.35:0,b:g.t});E(g,'plant',{r,c,f:k});return true}
export function dig(g,r,c){const f=fruitAt(g,r,c);if(!f||g.ph!=='play')return false;g.fr=g.fr.filter(x=>x!==f);E(g,'dig',{r,c,f:f.k});return true}
export function sunshine(g,i){const s=g.su.find(s=>s.i===i);if(!s||g.ph!=='play')return false;g.su=g.su.filter(x=>x!==s);g.sun=Math.min(9990,g.sun+s.v);E(g,'sun',{x:s.x,y:s.y,v:s.v});return true}
const spawn=(g,k,r,x)=>{const Z=ZOMBIE[k];if(r==null){const m=Math.min(...g.ln);const L=[0,1,2,3,4].filter(q=>g.ln[q]<=m+1);r=pick(L)}g.ln[r]++;g.zo.push({i:g.id++,k,r,x:x??EDGE+R()*1.1,hp:Z.hp,hat:Z.hat,v:Z.v*(.94+R()*.12),sl:0,e:0,cd:1.2+R(),hit:-9,f:0})};
function send(g){const L=level(g.lv);g.w++;let W;if(L.endless){const n=g.w,big=n%5===4,b=1.6+n*.75+(big?4+n*.6:0);const K=n<2?['shuffler']:n<4?['shuffler','pint']:n<6?['shuffler','pint','sprint']:n<8?['shuffler','pint','sprint','darts']:['shuffler','pint','sprint','darts','keg','keg'],C={shuffler:1,pint:1.8,sprint:1.6,darts:2,keg:3.6};const o={};let q=b*(1+Math.max(0,n-20)*.04);while(q>0&&Object.values(o).reduce((a,b)=>a+b,0)<34){const k=pick(K);o[k]=(o[k]||0)+1;q-=C[k]}W=[big?17:Math.max(8,12.5-n*.12),o,big?1:0];if(n%15===14)o.boss=1}else W=L.w[g.w];
 const l=[];for(const k in W[1])for(let i=0;i<W[1][k];i++)l.push(k);l.sort(()=>R()-.5);if(W[2]){g.ln=[0,0,0,0,0];E(g,W[2]===2?'boss':'big',{})}for(const k of l)if(k==='boss')spawn(g,'boss',2,EDGE+1.6);else spawn(g,k,null,EDGE+(W[2]?R()*4.2:R()*1.2));
 const nw=L.endless?null:L.w[g.w+1];g.nx=L.endless?W[0]:nw?nw[0]:1e9;g.wt=g.nx}
const hurt=(g,z,d,k)=>{if(z.hp<=0)return;z.hit=g.t;if(z.k==='boss'){z.hp-=k==='boom'?Math.min(d,650):k==='ball'?Math.min(d,1200):d}else{if(z.hat>0){const was=z.hat;z.hat-=d;if(z.hat<=0){E(g,'hat',{r:z.r,x:z.x,z:z.k});d=-z.hat;z.hat=0}else d=0}z.hp-=d}if(z.hp<=0){g.kills++;E(g,z.k==='boss'?'bossdown':'die',{r:z.r,x:z.x,z:z.k,w:k})}};
export function step(g){if(g.ph!=='play')return;const d=DT,L=level(g.lv);g.t+=d;for(const k in g.cd)g.cd[k]=Math.max(0,g.cd[k]-d);
 // sunshine from the sky, then what each satsuma makes
 if((g.sky-=d)<=0){g.sky=6+R()*1.5+Math.min(4,g.t*.01);const x=.6+R()*7.6;g.su.push({i:g.id++,x,y:-1,ty:.4+R()*4,v:25,t:g.t})}for(const s of g.su)if(s.y<s.ty)s.y=Math.min(s.ty,s.y+d*(s.f?1.6:.75));g.su=g.su.filter(s=>g.t-s.t<11);
 // the next lot come early if the garden is empty
 if((g.nx-=d)<=0||g.w>=0&&!g.zo.length&&g.nx>3.5&&(L.endless||g.w<L.w.length-1)&&(g.nx=Math.min(g.nx,3.5),false))if(L.endless||g.w<L.w.length-1)send(g);
 for(const f of g.fr){f.cd-=d;const k=f.k;if(k==='satsuma'){if(f.cd<=0){f.cd=11.5+R()*2;g.su.push({i:g.id++,x:f.c+.5+(R()-.5)*.5,y:f.r+.1,ty:f.r+.72,v:25,t:g.t,f:1});E(g,'made',{r:f.r,c:f.c})}}
  else if(k==='grape'||k==='rasp'){if(f.cd<=0){if(g.zo.some(z=>z.hp>0&&z.r===f.r&&z.x>f.c+.2&&z.x<9.35||z.k==='boss'&&Math.abs(z.r-f.r)<=1&&z.x<9.35)){f.cd=1.25;f.s=g.t;g.sh.push({i:g.id++,k,r:f.r,x:f.c+.85});E(g,'spit',{r:f.r,c:f.c,f:k})}else f.cd=.12}}
  else if(k==='dragon'){if(f.cd<=0){const H=g.zo.filter(z=>z.hp>0&&(z.r===f.r||z.k==='boss'&&Math.abs(z.r-f.r)<=1)&&z.x>f.c&&z.x<f.c+4.0);if(H.length){f.cd=1.15;f.s=g.t;for(const z of H){hurt(g,z,46,'fire');z.sl=0}E(g,'fire',{r:f.r,c:f.c})}else f.cd=.12}}
  else if(k==='pine'){if(f.cd<=0){const H=g.zo.filter(z=>z.hp>0&&z.k!=='boss'&&z.r===f.r&&Math.abs(z.x-f.c-.5)<.72);if(H.length){f.cd=.75;f.s=g.t;for(const z of H)hurt(g,z,26,'prick')}else f.cd=.1}}
  else if(k==='pom'&&f.cd<=0){f.hp=0;f.x=1;for(const z of g.zo)if(Math.abs(z.r-f.r)<=1&&Math.abs(z.x-f.c-.5)<1.75||z.k==='boss'&&Math.abs(z.r-f.r)<=2&&z.x-f.c<2.6)hurt(g,z,1800,'boom');for(const b of g.bar)if(Math.abs(b.r-f.r)<=1&&Math.abs(b.x-f.c-.5)<1.75)b.hp=0;E(g,'boom',{r:f.r,c:f.c})}}
 // pips in the air
 for(const s of g.sh){s.x+=d*5.2;const b=g.bar.find(b=>b.r===s.r&&Math.abs(b.x-s.x)<.3);if(b){b.hp-=20;s.x=99;E(g,'clang',{r:b.r,x:b.x});continue}let z=null;for(const q of g.zo)if(q.hp>0&&(q.r===s.r&&s.x>q.x-.18&&s.x<q.x+.55||q.k==='boss'&&Math.abs(q.r-s.r)<=1&&s.x>q.x-.45)&&(!z||q.x<z.x))z=q;if(z){hurt(g,z,20,s.k);if(s.k==='rasp'&&z.k!=='boss')z.sl=4;E(g,'hit',{r:s.r,x:s.x,f:s.k});s.x=99}}g.sh=g.sh.filter(s=>s.x<9.8);
 for(const z of g.zo){if(z.hp<=0)continue;if(z.sl>0)z.sl-=d;const q=z.sl>0?.5:1;if(z.k==='boss'){boss(g,z,d);continue}
  if(z.back){const m=Math.min(z.back,d*7);z.x+=m;z.back-=m;if(z.back<.01)z.back=0;z.x=Math.min(z.x,9.7);continue}
  const c=Math.floor(z.x-.12),f=fruitAt(g,z.r,c);z.e=0;if(f&&f.k==='banana'&&f.hp>0&&z.x-f.c<.75){f.hp=0;f.x=1;z.back=3.6;hurt(g,z,70,'slip');E(g,'slip',{r:z.r,c:f.c});continue}
  if(z.k==='darts'&&(z.cd-=d*q)<=0&&z.x<9.1){const t=g.fr.filter(f=>f.r===z.r&&f.k!=='pine'&&f.c<z.x-1&&f.c>z.x-5).sort((a,b)=>b.c-a.c)[0];if(t){z.cd=1.9;z.th=g.t;t.hp-=40;t.hit=g.t;E(g,'dart',{r:z.r,x:z.x,c:t.c})}else z.cd=.3}
  if(z.k==='darts'&&g.t-(z.th??-9)<.5)continue;
  if(f&&f.k!=='pine'&&f.k!=='banana'){z.e=1;f.hp-=BITE*d*q;f.hit=g.t;if(g.t-(z.bt||0)>.55){z.bt=g.t;E(g,'bite',{r:z.r,x:z.x,f:f.k})}continue}
  z.x-=z.v*d*q;if(z.x<HOUSE+.35&&!g.balls[z.r]){g.balls[z.r]=1;g.bx[z.r]=-.2;g.used++;E(g,'roll',{r:z.r})}if(z.x<HOUSE-.35){g.ph='over';E(g,'over',{r:z.r});return}}
 // the pool balls, once each
 for(let r=0;r<ROWS;r++)if(g.balls[r]===1){g.bx[r]+=d*4.6;for(const z of g.zo)if(z.r===r&&z.hp>0&&Math.abs(z.x-g.bx[r])<.5)hurt(g,z,9999,'ball');if(g.bx[r]>10.2)g.balls[r]=2}
 for(const b of g.bar){b.x-=d*1.55;const f=g.fr.find(f=>f.r===b.r&&f.k!=='pine'&&f.hp>0&&Math.abs(f.c+.5-b.x)<.42);if(f){if(f.k==='coconut'){f.hp-=1500;b.hp=0}else{f.hp=0;b.hp-=150}f.hit=g.t}if(b.x<-.1)b.hp=0;if(b.hp<=0)E(g,'smash',{r:b.r,x:b.x})}g.bar=g.bar.filter(b=>b.hp>0);
 for(const f of g.fr)if(f.hp<=0&&!f.x)E(g,'gone',{r:f.r,c:f.c,f:f.k});g.fr=g.fr.filter(f=>f.hp>0);g.zo=g.zo.filter(z=>z.hp>0);
 if(!L.endless&&g.w>=L.w.length-1&&!g.zo.length){g.ph='won';E(g,'won',{})}}
// The Landlord walks up and down the far end, rolls barrels, and calls more in. He gets angrier as he goes down
function boss(g,z,d){const u=1-z.hp/ZOMBIE.boss.hp;if(z.x>8.35){z.x-=d*.55;return}z.a??='wait';z.at??=1.5;z.at-=d;z.ty??=z.r;if(z.y==null)z.y=z.r;const dy=z.ty-z.y;if(Math.abs(dy)>.01){z.y+=Math.sign(dy)*Math.min(Math.abs(dy),d*1.1);if(Math.abs(z.ty-z.y)<.5)z.r=z.ty;return}
 if(z.at<=0){z.n=(z.n||0)+1;const m=z.n%4;if(m===1||m===3){z.a='roll';z.th=g.t;const L=[0,1,2,3,4].filter(r=>Math.abs(r-z.r)<=(u>.3?2:1)).sort(()=>R()-.5).slice(0,u>.5?2:1);for(const r of L)g.bar.push({i:g.id++,r,x:8.0,hp:200});E(g,'barrel',{r:z.r});z.at=5-u*1.6}else if(m===2){z.a='bell';z.th=g.t;const k=u>.6?['keg','pint','sprint','shuffler']:u>.3?['pint','pint','sprint']:['shuffler','shuffler','pint'];for(const q of k)spawn(g,q,null,EDGE+R());E(g,'bell',{});z.at=5.2-u*1.4}else{z.a='walk';z.ty=pick([1,2,3].filter(r=>r!==z.r));z.at=1.6}}}
// ---- what the others are sent
const r2=x=>Math.round(x*100)/100;
export function pack(g){return{lv:g.lv,ph:g.ph,t:r2(g.t),sun:g.sun,w:g.w,nx:r2(Math.min(999,g.nx)),fr:g.fr.map(f=>[f.i,ORDER.indexOf(f.k),f.r,f.c,Math.round(f.hp),r2(Math.min(9,g.t-(f.s??-9))),r2(Math.min(9,f.cd))]),zo:g.zo.map(z=>[z.i,Object.keys(ZOMBIE).indexOf(z.k),z.k==='boss'?r2(z.y??z.r):z.r,r2(z.x),Math.round(z.hp),Math.round(z.hat),z.sl>0?1:0,z.e?1:0,r2(z.v),r2(Math.min(9,g.t-(z.th??-9))),z.back?1:0]),sh:g.sh.map(s=>[s.i,s.k==='rasp'?1:0,s.r,r2(s.x)]),su:g.su.map(s=>[s.i,r2(s.x),r2(s.y),r2(s.ty),r2(s.t)]),bar:g.bar.map(b=>[b.i,b.r,r2(b.x)]),balls:g.balls,bx:g.bx.map(r2),cd:Object.fromEntries(Object.entries(g.cd).filter(([,v])=>v>0).map(([k,v])=>[k,r2(v)])),ev:g.ev.slice(-12),k:g.kills}}
const num=(a,n)=>Array.isArray(a)&&a.length>=n&&a.every(Number.isFinite),list=(l,n,f,mx=90)=>Array.isArray(l)?l.slice(0,mx).filter(a=>num(a,n)).map(f):[];
export function unpack(m){if(!m||!Number.isInteger(m.lv)||m.lv<-1||m.lv>=LEVELS.length||!/^(play|pause|over|won)$/.test(m.ph)||!Number.isFinite(m.t))return null;const Z=Object.keys(ZOMBIE);return{lv:m.lv,ph:m.ph,t:m.t,sun:m.sun|0,w:m.w|0,nx:+m.nx||0,wt:15,fr:list(m.fr,7,a=>({i:a[0],k:ORDER[a[1]]||'grape',r:a[2]|0,c:a[3]|0,hp:a[4],s:m.t-a[5],cd:a[6],b:-9}),45),zo:list(m.zo,11,a=>{const k=Z[a[1]]||'shuffler';return{i:a[0],k,r:k==='boss'?Math.round(a[2]):a[2]|0,y:a[2],x:a[3],hp:a[4],hat:a[5],sl:a[6],e:a[7],v:a[8],th:m.t-a[9],back:a[10],hit:-9}}),sh:list(m.sh,4,a=>({i:a[0],k:a[1]?'rasp':'grape',r:a[2]|0,x:a[3]})),su:list(m.su,5,a=>({i:a[0],x:a[1],y:a[2],ty:a[3],t:a[4]})),bar:list(m.bar,3,a=>({i:a[0],r:a[1]|0,x:a[2],hp:1})),balls:num(m.balls,5)?m.balls:[0,0,0,0,0],bx:num(m.bx,5)?m.bx:[0,0,0,0,0],cd:m.cd&&typeof m.cd==='object'?m.cd:{},ev:Array.isArray(m.ev)?m.ev.filter(e=>e&&Number.isInteger(e.i)&&typeof e.k==='string').slice(-12):[],en:0,kills:m.k|0}}
// between messages, things carry on the way they were going
export function glide(g,d){if(g.ph!=='play')return;g.t+=d;g.nx=Math.max(0,g.nx-d);for(const z of g.zo)if(z.back)z.x=Math.min(9.7,z.x+d*7);else if(!z.e&&z.k!=='boss')z.x-=z.v*d*(z.sl?.5:1);for(const s of g.sh)s.x+=d*5.2;g.sh=g.sh.filter(s=>s.x<9.8);for(const b of g.bar)b.x-=d*1.55;for(let r=0;r<ROWS;r++)if(g.balls[r]===1)g.bx[r]+=d*4.6;for(const s of g.su)if(s.y<s.ty)s.y=Math.min(s.ty,s.y+d);for(const k in g.cd)g.cd[k]=Math.max(0,g.cd[k]-d)}
