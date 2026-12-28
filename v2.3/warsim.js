// Bar Wars: the ground you can blow holes in, the rats, everything they throw, and how the computer picks a shot. No drawing here.
export const W=1600,H=900,G=640,RR=11,TAU=6.2831853,TURN=45;const cl=(v,a,b)=>v<a?a:v>b?b:v;
export const rnd=s=>{s=(s>>>0)%2147483646+1;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
// k: name of the picture, am: how many you get (99 is no limit), v: fastest throw, tgt: pick a place with the pointer, util: doesn't use up your go
export const ARMS=[
 {k:'dart',n:'Dart',d:'Straight and fast',am:99,v:1500,g:.18,r:26,dmg:42,kn:.8},
 {k:'keg',n:'Fizzy Keg',d:'Bounces, then blows after 3 seconds',am:99,v:900,g:1,r:66,dmg:50,kn:1,fuse:3,bo:.45,char:1},
 {k:'ball',n:'Eight Ball',d:'Rolls until it hits somebody',am:3,v:800,g:1,r:60,dmg:52,kn:1.1,fuse:5,bo:.35,roll:1,char:1},
 {k:'stool',n:'Bar Stool',d:'Swing it, and send them flying',am:99,mel:1},
 {k:'egg',n:'Pickled Egg',d:'Leaves a cloud of stink: 6 a turn',am:2,v:850,g:1,w:1,r:30,dmg:12,kn:.3,gas:1,char:1},
 {k:'cue',n:'Cue Shove',d:'Poke them off the edge',am:99,mel:2},
 {k:'nuts',n:'Dry Roasted',d:'Splits into five little bangs',am:2,v:850,g:1,r:34,dmg:22,kn:.6,fuse:2.2,bo:.4,split:5,char:1},
 {k:'rain',n:'Dart Storm',d:'Darts from the ceiling. Pick a place',am:1,tgt:1},
 {k:'cat',n:'Release the Cat',d:'Foggy pounces. Pick a place',am:1,tgt:1},
 {k:'rope',n:'Bar Towel Rope',d:'Swing about. Doesn\'t use your go',am:3,util:1},
 {k:'plank',n:'Plank',d:'Build a bridge or a wall. Doesn\'t use your go',am:2,util:1,tgt:1},
 {k:'drill',n:'Corkscrew',d:'Dig a tunnel. Doesn\'t use your go',am:2,util:1}];
export const arm=k=>ARMS.find(a=>a.k===k);
// ---------- the ground
export class Land{
 constructor(pl,seed){this.pl=pl;this.seed=seed;this.m=new Uint8Array(W*H);const r=rnd(seed*7+pl*1013+3);this.sh=[];const A=[0,1,2,3].map(i=>[(.6+r()*.8)*[70,42,24,10][i],[1.1,2.3,4.1,9][i]*(.8+r()*.5),r()*TAU]),base=pl===2?600:pl===1?640:620,mid=pl===1?(r()-.5)*1.4:0;this.h=new Float32Array(W);for(let x=0;x<W;x++){let y=base;for(const[a,f,p]of A)y+=a*Math.sin(x/W*TAU*f+p);const e=Math.min(x,W-1-x);if(e<60&&pl!==1)y+=(60-e)*1.6;const c=Math.abs(x/W-.5-mid*.2);if(pl===1&&c<.10)y+=150*(1-c/.10);this.h[x]=cl(y,360,800)}for(let x=0;x<W;x++)this.m.fill(1,0,0);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y>=this.h[x])this.m[y*W+x]=1;
  if(pl===1){this.top=new Float32Array(W);const p=r()*TAU;for(let x=0;x<W;x++){const t=70+50*Math.sin(x/W*TAU*1.7+p)+30*Math.sin(x/W*TAU*4+p*2);this.top[x]=t>62?t:-1;for(let y=0;y<this.top[x];y++)this.m[y*W+x]=1}}
  // shelves, and things standing on the ground
  const n=pl===1?2:3+(r()*2|0);for(let i=0;i<n;i++){const x=W*(.10+.80*(i+.25+r()*.5)/n),w=150+r()*170,y=cl(this.h[x|0]-150-r()*190,170,560);this.box(x-w/2,y,w,pl===2?26:40,(r()-.5)*.10,2)}
  for(let i=0;i<4;i++){const x=cl(W*(.08+.84*r()),90,W-130)|0,y=this.h[x];if(r()<.5){const z=60+r()*24,k=1+(r()*2|0),b=Math.max(this.h[x],this.h[Math.min(W-1,x+z*k|0)]);for(let j=0;j<k;j++)this.box(x+j*z,b-z,z,z+6,0,4)}else{let b=Math.max(this.h[x],this.h[Math.min(W-1,x+130)])+4;for(let j=0;j<3;j++){this.box(x+(r()-.5)*22,b-26,120+r()*24,26,0,5+j);b-=26}}}}
 box(x,y,w,h,a,k){this.sh.push([x,y,w,h,a,k]);this.poly(x+w/2,y+h/2,w,h,a,1)}
 poly(cx,cy,w,h,a,v){const c=Math.cos(a),s=Math.sin(a),R=Math.hypot(w,h)/2+1;for(let y=Math.max(0,cy-R|0);y<Math.min(H,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<Math.min(W,cx+R);x++){const dx=x-cx,dy=y-cy;if(Math.abs(dx*c+dy*s)<=w/2&&Math.abs(-dx*s+dy*c)<=h/2)this.m[y*W+x]=v}}
 cut(cx,cy,r){for(let y=Math.max(0,cy-r|0);y<Math.min(H,cy+r);y++){const q=Math.sqrt(Math.max(0,r*r-(y-cy)**2)),a=Math.max(0,cx-q|0),b=Math.min(W,cx+q|0);if(b>a)this.m.fill(0,y*W+a,y*W+b)}}
 // what's been done to it, so that somebody who comes in late can catch up
 op(o){if(o[0]===0)this.cut(o[1],o[2],o[3]);else this.poly(o[1],o[2],130,18,o[3],1)}
 at(x,y){x|=0;y|=0;return x>=0&&x<W&&y>=0&&y<H&&this.m[y*W+x]===1}
 hit(x,y,r){for(let i=0;i<8;i++)if(this.at(x+Math.cos(i*.7854)*r,y+Math.sin(i*.7854)*r))return true;return this.at(x,y)}
 normal(x,y,r){let nx=0,ny=0;for(let i=0;i<16;i++){const a=i*TAU/16;for(const q of[r*.7,r+3])if(this.at(x+Math.cos(a)*q,y+Math.sin(a)*q)){nx-=Math.cos(a);ny-=Math.sin(a)}}const l=Math.hypot(nx,ny);return l?[nx/l,ny/l]:[0,-1]}
}
const NAMES=['Nibbles','Cheddar','Scratch','Bitey','Fizz','Squeak','Crumbs','Whiskers','Gnasher','Brie','Stilton','Skitter','Pickles','Snout','Biscuit','Twitch'];
export const ratNames=(r,used)=>{const o=[];while(o.length<4){const n=NAMES[r()*NAMES.length|0];if(!o.includes(n)&&!(used?.has(n)&&r()<.9)){o.push(n);used?.add(n)}}return o};
export const TCOL=['#ff6a5a','#6ab4ff','#6ae088','#ffd04a'],TNAME=['The Reds','The Blues','The Greens','The Yellows'];
// ---------- a match in progress, on the device that's running this go
export class War{
 constructor(S,land){this.S=S;this.L=land;this.p=[];this.gas=S.gas||[];this.ev=()=>{};this.t=0}
 static fresh(pl,seed,teams){const S={rev:1,ph:'play',pl,seed,teams:teams.map((t,i)=>({...t,am:Object.fromEntries(ARMS.map(a=>[a.k,a.am])),next:0})),rats:[],turn:0,n:0,wind:0,sea:H-34,ops:[],gas:[],act:-1,st:'ready',tl:TURN},L=new Land(pl,seed),r=rnd(seed+99),xs=[];teams.forEach((t,i)=>{for(let k=0;k<4;k++){let x=0,y=0;for(let q=0;q<400;q++){x=60+r()*(W-120);const ys=[];for(let v=pl===1?130:40;v<S.sea-40;v++)if(!L.at(x,v-1)&&L.at(x,v)&&!L.hit(x,v-RR-3,RR-1)&&!L.at(x,v-34))ys.push(v);if(!ys.length)continue;y=ys[r()*ys.length|0];if(xs.every(([a,b])=>Math.hypot(a-x,b-y)>(q<200?80:q<300?46:10)))break}xs.push([x,y]);S.rats.push({t:i,n:t.names[k],hp:100,x:Math.round(x),y,vx:0,vy:0,f:x<W/2?1:-1,fly:0,po:0,a:.5})}});S.turn=r()*teams.length|0;return[S,L]}
 alive(t){return this.S.rats.filter(q=>q.hp>0&&(t==null||q.t===t))}
 left(){return this.S.teams.map((_,i)=>i).filter(i=>this.alive(i).length)}
 // whose go is it now
 begin(){const S=this.S,T=S.teams[S.turn],mine=S.rats.map((q,i)=>i).filter(i=>S.rats[i].t===S.turn&&S.rats[i].hp>0);if(!mine.length)return;S.act=mine[T.next%mine.length];T.next++;S.wind=Math.round((Math.random()*2-1)*5);S.st='ready';S.tl=TURN;this.wt=0;this.p=[];this.shot=0;this.rope=null;const q=S.rats[S.act];q.a??=.5}
 // ---------- things flying about
 throwIt(k,x,y,vx,vy,o={}){const a=arm(k);this.p.push({k,x,y,vx,vy,t:0,fuse:o.fuse??a.fuse??9,a:0,rest:0,...o})}
 step(h){this.t+=h;const S=this.S,L=this.L;for(const p of this.p.slice()){p.t+=h;const A=p.A||arm(p.k),gone=()=>{const i=this.p.indexOf(p);if(i>=0)this.p.splice(i,1)};if(p.k==='cat'){p.u=(p.u||0)+h*1.6;if(p.u>=1){gone();this.boom(p.tx,p.ty,92,62,1.5,'cat')}else{p.x=p.x0+(p.tx-p.x0)*p.u;p.y=p.y0+(p.ty-p.y0)*p.u-260*Math.sin(p.u*Math.PI)}continue}
   p.vy+=G*(A.g??1)*h;if(A.w)p.vx+=S.wind*20*h;const v=Math.hypot(p.vx,p.vy),n=Math.max(1,Math.ceil(v*h/4)),r=p.k==='dart'?3:p.small?6:9;let done=false;for(let i=0;i<n&&!done;i++){const ox=p.x,oy=p.y;p.x+=p.vx*h/n;p.y+=p.vy*h/n;
     if(p.y>S.sea+6){this.ev('plop',{x:p.x,y:S.sea});gone();done=true;break}if(p.x<-300||p.x>W+300){gone();done=true;break}
     // a rat in the way
     const q=p.t>(p.k==='dart'?.02:.12)||p.sky?S.rats.find((q,j)=>q.hp>0&&(j!==p.by||p.t>.35)&&Math.hypot(q.x-p.x,q.y-14-p.y)<15+r):null;if(q&&(!A.bo||A.roll)){gone();this.land1(p,A);done=true;break}
     if(L.hit(p.x,p.y,r)){if(!A.bo||p.sky){gone();this.land1(p,A);done=true;break}const[nx,ny]=L.normal(p.x,p.y,r);p.x=ox+nx*.6;p.y=oy+ny*.6;const d=p.vx*nx+p.vy*ny;if(d<0){const e=A.roll?(Math.abs(d)<130?0:.3):A.bo;p.vx-=(1+e)*d*nx;p.vy-=(1+e)*d*ny;const f=A.roll?.996:.90;p.vx*=f;p.vy*=f;if(-d>60)this.ev('bounce',{x:p.x,y:p.y,k:p.k,v:-d})}if(Math.hypot(p.vx,p.vy)<(A.roll?14:20)){p.vx*=.8;p.vy*=.8;if(A.roll)p.rest+=h/n;if(p.rest>.7){gone();this.land1(p,A);done=true}}break}}
   if(done)continue;p.a+=(p.k==='dart'?0:p.vx*h/r*.6);if(p.t>p.fuse){gone();this.land1(p,A)}}
  // rats
  S.rats.forEach((q,i)=>{if(q.gone)return;if(!q.fly&&q.y>S.sea+10){q.fly=1;q.vx=0;q.vy=60;q.y=Math.max(q.y,S.sea+15)}if(!q.fly&&!L.at(q.x,q.y+1)&&!L.at(q.x-5,q.y+2)&&!L.at(q.x+5,q.y+2)&&!(this.rope&&i===S.act)){q.fly=1;q.vx=q.vx||0;q.vy=0}if(!q.fly)return;q.vy+=G*h;q.air=(q.air||0)+h;const v=Math.hypot(q.vx,q.vy),n=Math.max(1,Math.ceil(v*h/3));for(let k=0;k<n;k++){const ox=q.x,oy=q.y;q.x+=q.vx*h/n;q.y+=q.vy*h/n;const cy=q.y-RR-1;if(q.y>S.sea+14){if(q.hp>0&&!q.wet){q.wet=1;q.dm=0;q.hp=0;q.gone=1;this.ev('splash',{x:q.x,y:S.sea,i})}q.gone=1;return}if(q.x<-60||q.x>W+60){q.x=cl(q.x,-60,W+60);q.vx=0}
     if(L.hit(q.x,cy,RR)){const[nx,ny]=L.normal(q.x,cy,RR);q.x=ox;q.y=oy;const d=q.vx*nx+q.vy*ny,imp=-d;if(d<0){q.vx-=1.32*d*nx;q.vy-=1.32*d*ny;q.vx*=.82;q.vy*=.82}q.x+=nx*.5;q.y+=ny*.5;if(imp>540&&ny<-.4&&q.hp>0){q.dm=(q.dm||0)+Math.min(28,Math.round((imp-540)/12));this.ev('thud',{x:q.x,y:q.y})}
       if(Math.hypot(q.vx,q.vy)<46&&ny<-.35){q.fly=0;q.air=0;q.vx=q.vy=0;for(let j=0;j<8&&!L.at(q.x,q.y+1);j++)q.y++;while(L.at(q.x,q.y)&&q.y>10)q.y--}break}}})}
 land1(p,A){if(p.k==='nuts'&&!p.small){this.boom(p.x,p.y,30,20,.6,'nuts');for(let i=0;i<5;i++)this.p.push({k:'nuts',small:1,A:{...A,fuse:1.6,bo:.35},x:p.x,y:p.y-8,vx:(i-2)*95+(Math.random()-.5)*50,vy:-250-Math.random()*150,t:0,fuse:1+Math.random()*.7,a:0,rest:0,by:-1});return}if(A.gas){this.S.gas.push([Math.round(p.x),Math.round(p.y-10),3]);this.gas=this.S.gas;this.boom(p.x,p.y,A.r,A.dmg,A.kn,'egg');return}this.boom(p.x,p.y,A.r,A.dmg,A.kn,p.k)}
 boom(x,y,r,dmg,kn=1,k=''){const S=this.S;const o=[0,Math.round(x),Math.round(y),Math.round(r)];this.L.op(o);S.ops.push(o);let n=0;S.rats.forEach((q,i)=>{if(q.gone||q.hp<=0)return;const dx=q.x-x,dy=q.y-13-y,d=Math.hypot(dx,dy),R=r*1.45+8;if(d>R)return;const f=1-Math.max(0,d-r*.35)/(R-r*.35),D=Math.round(dmg*cl(f,0,1));if(D>0){q.dm=(q.dm||0)+D;n++}const s=460*kn*(.35+.65*f)*Math.min(1.35,.6+r/110),l=d||1;q.fly=1;q.vx=dx/l*s;q.vy=dy/l*s*.8-190*kn*(.4+f*.6);q.by=S.act});this.ev('boom',{x,y,r,k,n,o});return n}
 push(q,vx,vy,D){q.fly=1;q.vx=vx;q.vy=vy;q.dm=(q.dm||0)+D}
 // ---------- a rat's own moves
 walk(q,dir,h){if(q.fly||this.rope)return;q.f=dir;q.w=(q.w||0)+h*82;while(q.w>=1){q.w--;const x=q.x+dir;if(x<8||x>W-8)return;let y=q.y,k=0;while(this.L.at(x,y)&&k<6){y--;k++}if(k>=6||this.L.hit(x,y-RR-2,RR-3))return;let f=0;while(!this.L.at(x,y+1)&&f<7){y++;f++}q.x=x;q.y=y;if(f>=7){q.fly=1;q.vx=dir*70;q.vy=0;return}}q.st=(q.st||0)+h}
 jump(q,back){if(this.rope){const R=this.rope;q.vx=R.w*R.l*Math.cos(R.a)*1.1;q.vy=-R.w*R.l*Math.sin(R.a)*1.1-60;q.fly=1;this.rope=null;this.ev('jump',q);return}if(q.fly)return;q.fly=1;q.vx=q.f*(back?-60:165);q.vy=back?-370:-285;q.y-=2;this.ev('jump',q)}
 dir(q){return[q.f*Math.cos(q.a),-Math.sin(q.a)]}
 hand(q){const[x,y]=this.dir(q);return[q.x+x*20,q.y-17+y*20]}
 // use what's in hand. pw 0 to 1, x and y for the ones that need a place. Gives back true if it uses up the go
 use(k,pw,x,y){const S=this.S,q=S.rats[S.act],T=S.teams[S.turn],A=arm(k);if(!q||T.am[k]<=0)return null;const[dx,dy]=this.dir(q),[hx,hy]=this.hand(q);if(k==='rope'){let i=0;for(i=12;i<340;i+=3)if(this.L.at(q.x+dx*i,q.y-14+dy*i))break;if(i>=340||dy>-.12){this.ev('no');return null}T.am.rope--;const ax=q.x+dx*i,ay=q.y-14+dy*i;this.rope={x:ax,y:ay,l:Math.hypot(ax-q.x,ay-(q.y-14)),a:Math.atan2(q.x-ax,q.y-14-ay),w:0};q.fly=0;this.ev('rope',{x:ax,y:ay});return false}
  if(k==='plank'){if(Math.hypot(x-q.x,y-q.y)>300||this.pBad(x,y)){this.ev('no');return null}T.am.plank--;const o=[1,Math.round(x),Math.round(y),Math.round((this.pa||0)*100)/100];this.L.op(o);S.ops.push(o);this.ev('plank',{x,y,o});return false}
  if(k==='drill'){T.am.drill--;for(let i=0;i<13;i++){const o=[0,Math.round(q.x+dx*(16+i*11)),Math.round(q.y-15+dy*(16+i*11)),19];this.L.op(o);S.ops.push(o);this.ev('drill',{x:o[1],y:o[2],o,i})}return false}
  if(A.am<99)T.am[k]--;if(k==='stool'||k==='cue'){this.ev('swing',{x:hx,y:hy,k});let n=0;S.rats.forEach((o,i)=>{if(i===S.act||o.hp<=0||o.gone)return;const ex=o.x-q.x,ey=o.y-q.y;if(k==='stool'?Math.hypot(ex-q.f*22,ey)<48:ex*q.f>0&&ex*q.f<78&&Math.abs(ey-dy*40)<40){n++;if(k==='stool')this.push(o,q.f*390,-330,26);else this.push(o,q.f*620*Math.cos(q.a)+q.f*60,-140-260*Math.max(0,Math.sin(q.a)),12);o.by=S.act}});this.ev(n?'whack':'whiff',{x:hx,y:hy,k});return true}
  if(k==='rain'){for(let i=0;i<8;i++)this.p.push({k:'dart',sky:1,A:{g:.5,r:26,dmg:21,kn:.5},x:x-105+i*30+(Math.random()-.5)*16-S.wind*4,y:-60-i*46-Math.random()*40,vx:S.wind*6,vy:520,t:0,fuse:9,a:0,rest:0,by:-1});this.ev('rain',{x});return true}
  if(k==='cat'){this.p.push({k:'cat',x0:x<W/2?W+80:-80,y0:140,tx:x,ty:y,x:0,y:0,t:0,u:0,by:-1});this.ev('meow',{x});return true}
  const v=A.v*(.12+.88*pw);this.throwIt(k,hx,hy,dx*v,dy*v,{by:S.act});this.ev('throw',{x:hx,y:hy,k});return true}
 pBad(x,y){const a=this.pa||0;for(let i=-60;i<=60;i+=12)for(const j of[-5,5])if(this.L.at(x+Math.cos(a)*i-Math.sin(a)*j,y+Math.sin(a)*i+Math.cos(a)*j))return true;return this.S.rats.some(q=>q.hp>0&&Math.abs((q.x-x)*-Math.sin(a)+(q.y-12-y)*Math.cos(a))<24&&Math.abs((q.x-x)*Math.cos(a)+(q.y-12-y)*Math.sin(a))<74)}
 swing(q,lr,ud,h){const R=this.rope;if(!R)return;R.l=cl(R.l+ud*130*h,24,360);R.w+=(-G*.9/R.l*Math.sin(R.a)+lr*3.0*Math.max(.25,Math.cos(R.a)))*h;R.w*=Math.exp(-.35*h);R.w=cl(R.w,-5,5);const a=R.a+R.w*h,x=R.x+Math.sin(a)*R.l,y=R.y+Math.cos(a)*R.l;if(this.L.hit(x,y,RR-1)){R.w*=-.45;if(ud>0)R.l-=130*h*1.2}else{R.a=a;q.x=x;q.y=y+14}q.f=R.w>0?1:-1;q.vx=q.vy=0;q.fly=0}
 still(){return!this.p.length&&this.S.rats.every(q=>q.gone||!q.fly)}
 // ---------- the end of a go: stink, numbers, and who's out
 poison(){const S=this.S;S.gas=S.gas.map(([x,y,n])=>[x,y,n-1]).filter(g=>g[2]>0);S.rats.forEach(q=>{if(q.gone||q.hp<=0)return;if(S.gas.some(([x,y])=>Math.hypot(q.x-x,q.y-14-y)<82))q.po=3;if(q.po>0){q.po--;q.dm=(q.dm||0)+Math.min(6,Math.max(0,q.hp-(q.dm||0)-1))}});this.gas=S.gas}
 count(){let any=false;this.S.rats.forEach((q,i)=>{if(q.dm>0&&q.hp>0){const d=Math.min(q.hp,q.dm);q.hp-=d;any=true;this.ev('hurt',{i,d,x:q.x,y:q.y})}q.dm=0});return any}
 bury(){const i=this.S.rats.findIndex(q=>q.hp<=0&&!q.gone);if(i<0)return false;const q=this.S.rats[i];q.gone=1;q.grave=[Math.round(q.x),Math.round(q.y)];this.ev('bye',{i,x:q.x,y:q.y});this.boom(q.x,q.y-12,28,14,.5,'bye');return true}
 next(){const S=this.S,L=this.left();if(L.length<=1){S.ph='end';S.win=L.length?L[0]:-1;return}S.n++;if(S.n>=S.teams.length*9)S.sea-=22;do S.turn=(S.turn+1)%S.teams.length;while(!this.alive(S.turn).length);this.poison();this.begin()}
}
// ---------- the computer. Try a lot of throws in its head, and keep the best
export function* think(w,lv){const S=w.S,L=w.L,me=S.rats[S.act],T=S.teams[S.turn],foes=S.rats.filter(q=>q.hp>0&&!q.gone&&q.t!==me.t),pals=S.rats.filter(q=>q.hp>0&&!q.gone&&q.t===me.t);let best={s:-1e9},n=0;const score=(x,y,A)=>{let s=0;const R=A.r*1.45+8,near=q=>{const d=Math.hypot(q.x-x,q.y-13-y);return d>R?0:A.dmg*(1-Math.max(0,d-A.r*.35)/(R-A.r*.35))};for(const q of foes){const d=near(q);if(d>0){s+=Math.min(d,q.hp)+(d>=q.hp?34:0);if(q.y>S.sea-150)s+=10}}for(const q of pals){const d=near(q);s-=d*(q===me?2.2:1.5)}if(!s){let m=1e9;for(const q of foes)m=Math.min(m,Math.hypot(q.x-x,q.y-y));s=-m*.02}return s};
 const kinds=[['keg',1],['dart',1],...(T.am.ball>0?[['ball',S.n<S.teams.length*2?.7:.95]]:[]),...(T.am.nuts>0&&lv?[['nuts',.95]]:[]),...(T.am.egg>0&&lv?[['egg',.8]]:[])];
 for(const f of[1,-1])for(const[k,wt]of kinds){const A=arm(k),N=lv===2?26:lv===1?18:13,P=k==='dart'?[1]:lv===2?[.25,.36,.47,.58,.69,.8,.9,1]:[.3,.45,.6,.75,.9];for(let i=0;i<N;i++){const a=k==='dart'?-1.0+i/N*2.3:-.5+i/N*2.0;for(const pw of P){const dx=f*Math.cos(a),dy=-Math.sin(a),v=A.v*(.12+.88*pw);let x=me.x+dx*20,y=me.y-17+dy*20,vx=dx*v,vy=dy*v,t=0,h=1/60,hit=null;if(L.at(x,y)&&k==='dart')continue;const fu=A.fuse||6,r=k==='dart'?3:9;while(t<fu){t+=h;vy+=G*(A.g??1)*h;if(A.w)vx+=S.wind*20*h;const q=Math.max(1,Math.ceil(Math.hypot(vx,vy)*h/9));let b=false;for(let j=0;j<q;j++){const ox=x,oy=y;x+=vx*h/q;y+=vy*h/q;if(y>S.sea||x<-60||x>W+60){hit=null;b=true;t=99;break}if((!A.bo||A.roll)&&t>.1&&S.rats.some(z=>z.hp>0&&!z.gone&&(z!==me||t>.35)&&Math.hypot(z.x-x,z.y-14-y)<15+r)){hit=[x,y];b=true;t=99;break}if(L.hit(x,y,r)){if(!A.bo){hit=[x,y];b=true;t=99;break}const[nx,ny]=L.normal(x,y,r);x=ox+nx*.6;y=oy+ny*.6;const d=vx*nx+vy*ny;if(d<0){const e=A.roll?(-d<130?0:.3):A.bo,g=A.roll?.996:.9;vx=(vx-(1+e)*d*nx)*g;vy=(vy-(1+e)*d*ny)*g}if(Math.hypot(vx,vy)<(A.roll?14:20)){hit=[x,y];b=true;t=99}break}}if(b)break}if(t<99&&t>=fu)hit=[x,y];if(!hit)continue;const s=score(hit[0],hit[1],A)*wt+Math.random()*.6;if(s>best.s)best={s,k,a,pw,f};if(++n%26===0)yield}}}
 // close enough to hit with something
 for(const q of foes){const dx=q.x-me.x,dy=Math.abs(q.y-me.y);if(Math.abs(dx)<62&&dy<36){const s=32+(q.y>S.sea-170?26:0);if(s>best.s)best={s,k:'stool',a:.2,pw:1,f:Math.sign(dx)||1}}}
 // no shot at all: boxed in. Point at the nearest one and make a hole
 if(best.k==null&&foes.length){const q=foes.reduce((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)<Math.hypot(b.x-me.x,b.y-me.y)?a:b),f=Math.sign(q.x-me.x)||1;return{s:0,k:'dart',a:cl(Math.atan2(me.y-q.y,Math.abs(q.x-me.x))+.25,-1.2,1.3),pw:1,f}}
 // the ones you only get once
 if(lv>0)for(const k of['cat','rain'])if(T.am[k]>0&&S.n>S.teams.length*2)for(const q of foes){const A=k==='cat'?{r:92,dmg:62}:{r:70,dmg:46};if(k==='rain'){let c=false;for(let y=0;y<q.y-40;y+=6)if(L.at(q.x,y)){c=true;break}if(c)continue}const s=score(q.x,q.y-10,A)*.92;if(s>best.s+8)best={s,k,x:q.x,y:q.y-10}}
 const off=[.085,.04,.012][lv],pof=[.09,.045,.012][lv],z=()=>Math.random()+Math.random()-1;if(best.a!=null){best.a=cl(best.a+z()*off,-1.4,1.5);best.pw=cl(best.pw+z()*pof,.05,1)}return best}
