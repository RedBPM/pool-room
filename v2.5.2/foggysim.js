// Foggy's Nine Lives: running, jumping, crates and baddies. No drawing in here, and no buttons.
import {LEVELS} from './foggylevels.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=6.2831853,tri=u=>{u=((u%1)+1)%1;return u<.5?u*4-1:3-u*4};
export const G=27,RUN=6.4,R=.33,PH=1.5;
export const off=(s,t)=>s.mv?s.mv.amp*Math.sin(TAU*(t/s.mv.per+(s.mv.ph||0))):0;
export const barrels=(z,t)=>{const o=[],T=z.n/z.v,k=Math.floor(t/z.per);for(let i=k;i>=0&&(t-i*z.per)<T;i--)o.push({x:z.x,d:z.d+z.n-(t-i*z.per)*z.v,i});return o};
export const steamOn=(z,t)=>((t+z.ph)%z.per)<z.on,swingX=(z,t)=>z.A*Math.sin(TAU*(t/z.w+z.ph));
export const foe=(f,t)=>{if(f.k==='rat'){const L=Math.max(.1,f.b-f.a),u=tri(t*f.v/(2*L));return{x:(f.a+f.b)/2+u*L/2,d:f.d,dir:((t*f.v/(2*L))%1)<.5?1:-1}}const u=tri(t*f.v/(4*f.n/2));return{x:f.x,d:f.d+u*f.n/2,dir:((t*f.v/(2*f.n))%1)<.5?1:-1}};
export class Run{
 constructor(i,o={}){this.i=i;const D=LEVELS[i],L=this.L=D.f();this.D=D;this.t=0;this.ft=0;this.brk=new Set();this.kill=new Map();this.got=new Set();this.fuse=new Map();this.cy=L.cr.map(c=>c.y);this.n=L.cr.filter(c=>c.k!=='k').length;this.cnt=0;this.lives=o.lives??9;this.balls=o.balls||0;this.cp={x:0,d:L.start,y:0};this.P=this.spawn();this.won=0;this.over=false;this.boom=[];if(D.chase)this.ball=-9;if(D.boss)this.B={hp:5,x:0,st:'in',t:0,sh:[],n:0,hit:0,y:0}}
 spawn(){return{x:this.cp.x,d:this.cp.d,y:this.cp.y+.02,vx:0,vd:0,vy:0,gr:true,j:0,a:0,sp:0,sc:0,sl:0,inv:0,sh:this.P?.sh||0,dead:0,co:0,sq:0}}
 clone(){const c=Object.create(Run.prototype);Object.assign(c,this,{P:{...this.P},brk:new Set(this.brk),kill:new Map(this.kill),got:new Set(this.got),fuse:new Map(this.fuse),cy:this.cy.slice(),boom:[],cp:{...this.cp},B:this.B&&{...this.B,sh:this.B.sh.map(q=>({...q}))}});return c}
 // the highest floor under a point
 floor(x,d,y,r=.2){let b=null;for(const s of this.L.sl){if(d<s.a-r||d>s.b+r)continue;const o=off(s,this.t),ox=s.mv?.ax==='x'?o:0,oy=s.mv?.ax==='y'?o:0;if(x<s.l+ox-r||x>s.r+ox+r)continue;const t=s.y+oy;if(t<=y+.36&&(!b||t>b.y))b={y:t,s}}return b}
 wall(x,d,y){for(const s of this.L.sl){if(d<s.a-R||d>s.b+R)continue;const o=off(s,this.t),ox=s.mv?.ax==='x'?o:0,t=s.y+(s.mv?.ax==='y'?o:0);if(x<s.l+ox-R||x>s.r+ox+R)continue;if(t>y+.36&&t-s.h<y+1)return s}return null}
 step(q,h,ev=()=>{}){const P=this.P,L=this.L;this.t+=h;if(this.won){this.won+=h;P.vd=Math.max(0,P.vd-6*h);P.vx=0;return}
  if(P.dead){P.dead+=h;P.vy-=G*h;if(P.fallen)P.y+=P.vy*h;if(P.dead>1.5){if(this.lives<=0){this.over=true;return}const sh=0;this.P=this.spawn();this.P.sh=sh;this.P.inv=1.2;if(this.ball!=null)this.ball=this.P.d-9;ev('back');return}if(this.B)this.boss(h,ev,true);return}
  if(!this.idle||q.mx||q.md||q.jump){this.idle=false;this.ft+=h}
  for(const k of['inv','sp','sc','sl','co','sq'])if(P[k]>0)P[k]=Math.max(0,P[k]-h);
  // running
  let mx=q.mx||0,md=q.md||0;const m=Math.hypot(mx,md);if(m>1){mx/=m;md/=m}if(this.D.chase){md=1;mx*=.8}const sl=P.sl>0,tx=sl?P.sx:mx*RUN,td=sl?P.sd:md*RUN,ac=P.gr?48:26;P.vx+=cl(tx-P.vx,-ac*h,ac*h);P.vd+=cl(td-P.vd,-ac*h,ac*h);if(m>.15||sl)P.a=Math.atan2(sl?P.sx:mx,sl?P.sd:md);
  // jump, jump again, slide and spin
  if(P.gr){P.co=.12;P.j=0}if(q.jump)P.jb=.13;else if(P.jb>0)P.jb-=h;if(P.jb>0){if(P.co>0){P.vy=sl?9.8:9.5;P.gr=false;P.co=0;P.j=1;P.jb=0;if(sl){P.vx=P.sx*1.02;P.vd=P.sd*1.02;P.sl=0;P.lj=1}ev('jump')}else if(P.j<2){let near=P.vy>8.3;if(P.vy<0&&P.jb>h*1.5){const f=this.floor(P.x,P.d,P.y,.12);near=!!f&&P.y-f.y<-P.vy*.10}if(!near){P.vy=Math.max(P.vy,8.8);P.j=2;P.jb=0;P.lj=0;P.bn=0;ev('jump2')}}else if(P.vy>0)P.jb=0}if(!q.hold&&P.j===1&&P.vy>5.4&&!P.bn)P.vy=5.4;if(P.vy<=0)P.bn=0;
  if(q.slide&&P.gr&&!sl&&Math.hypot(P.vx,P.vd)>2.5&&P.sc<=0){const v=Math.hypot(P.vx,P.vd);P.sl=.48;P.sx=P.vx/v*9.6;P.sd=P.vd/v*9.6;P.sc=.62;ev('slide')}
  if(q.spin&&P.sp<=0&&!P.sw){P.sp=.42;P.sw=.62;ev('spin')}if(P.sw>0)P.sw=Math.max(0,P.sw-h);
  // move, with things in the way
  const low=P.sl>0?.7:PH;let nx=P.x+P.vx*h,nd=P.d+P.vd*h;const g0=P.on&&P.on.mv?P.on:null;if(g0&&P.gr){const a=off(g0,this.t-h),b=off(g0,this.t);if(g0.mv.ax==='x')nx+=b-a;else P.y+=b-a}
  if(this.wall(nx,P.d,P.y)){nx=P.x;P.vx=0}if(this.wall(nx,nd,P.y)){nd=P.d;P.vd=0}const road=this.floor(nx,nd,P.y+.1);if(P.y<-.2-0&&0)nx=P.x;if(this.B){nx=cl(nx,-4.6,4.6);nd=cl(nd,.8,13)}nd=Math.max(.5,nd);
  for(const z of L.hz)if(z.k==='beam'&&Math.abs(nd-z.d)<.42&&P.y<z.y+2.5&&P.y+low>z.y+1){nd=P.d<z.d?z.d-.43:z.d+.43;P.vd=0}
  P.x=nx;P.d=nd;const y0=P.y;P.vy-=G*h;if(P.vy<-20)P.vy=-20;P.y+=P.vy*h;
  this.crates(ev,y0,low,h);if(P.dead)return;
  const f=this.floor(P.x,P.d,Math.max(P.y,y0),.12);const was=P.gr;if(f&&P.y<=f.y&&P.vy<=0&&y0>=f.y-.37){if(!was&&P.vy<-6){ev('land');P.sq=.12}P.y=f.y;P.vy=0;P.gr=true;P.on=f.s;P.lj=0}else if(P.vy<=0&&was&&f&&P.y-f.y<.3){P.y=f.y;P.vy=0;P.gr=true;P.on=f.s}else if(!P.cr){P.gr=false;P.on=null}
  let base=1e9;for(const s of L.sl)if(P.d>s.a-14&&P.d<s.b+14)base=Math.min(base,s.y);if(P.y<base-5){this.die(ev,true);return}
  // balls
  for(let i=0;i<L.pb.length;i++){const b=L.pb[i];if(this.got.has(i)||Math.abs(b.d-P.d)>.8)continue;if(Math.abs(b.x-P.x)<.75&&b.y>P.y-.4&&b.y<P.y+1.9){this.got.add(i);this.ball1(1,ev,b)}}
  this.foes(ev,low);if(P.dead)return;this.hazards(ev,low);if(P.dead)return;
  if(this.ball!=null){const gap=P.d-this.ball;this.ball+=cl(6.0+(gap-7.5)*.55,5.4,9.5)*h;if(P.d-this.ball<2.1){ev('squash');P.sh=0;this.die(ev)}}
  if(this.B)this.boss(h,ev);if(P.d>=L.goal&&P.gr){this.won=.001;ev('won')}}
 ball1(n,ev,b){this.balls+=n;ev('ball',b);while(this.balls>=100){this.balls-=100;this.lives=Math.min(99,this.lives+1);ev('life')}}
 die(ev,fall){const P=this.P;if(P.dead)return;if(!fall){if(P.inv>0)return;if(P.sh>0){P.sh--;P.inv=1.6;P.vy=6;ev('shield');return}}P.dead=.001;P.fallen=!!fall;P.vy=fall?P.vy:0;this.lives--;ev(fall?'fell':'die')}
 bang(i,ev){const c=this.L.cr[i];if(this.brk.has(i))return;this.brk.add(i);this.cnt++;this.fuse.delete(i);const y=this.cy[i];ev('bang',{x:c.x,y,d:c.d});this.L.cr.forEach((o,k)=>{if(k!==i&&!this.brk.has(k)&&Math.hypot(o.x-c.x,o.d-c.d,this.cy[k]-y)<2.3){if(o.k==='r')this.bang(k,ev);else if(o.k!=='k')this.smash(k,ev,true)}});this.L.fo.forEach((f,k)=>{const p=foe(f,this.t);if(!this.kill.has(k)&&Math.hypot(p.x-c.x,p.d-c.d)<2.4&&Math.abs(f.y-y)<2)this.kill.set(k,this.t)});const P=this.P;if(Math.hypot(P.x-c.x,P.d-c.d,P.y-y)<2.2)this.die(ev)}
 smash(i,ev,quiet){const c=this.L.cr[i];if(this.brk.has(i))return;this.brk.add(i);this.cnt++;const at={x:c.x,y:this.cy[i],d:c.d};ev('crate',at);if(c.k==='p')this.ball1(quiet?1:2,ev,at);else if(c.k==='?'){if((i*7+this.i*3)%6===0){this.lives=Math.min(99,this.lives+1);ev('life')}else this.ball1(5+(i*5)%5,ev,at)}else if(c.k==='m'){this.P.sh=Math.min(2,this.P.sh+1);ev('mat')}else if(c.k==='b'){this.cp={x:cl(c.x,-1.5,1.5),d:c.d+1.2,y:c.y-(c.h||0)};ev('bell')}}
 crates(ev,y0,low,h){const P=this.P,L=this.L;P.cr=false;for(let i=0;i<L.cr.length;i++){if(this.brk.has(i))continue;const c=L.cr[i];if(Math.abs(c.d-P.d)>3)continue;
   // a crate drops when the one under it goes
   if(c.h){let sup=c.y-c.h;for(let k=0;k<L.cr.length;k++){const o=L.cr[k];if(k!==i&&!this.brk.has(k)&&o.d===c.d&&Math.abs(o.x-c.x)<.9&&o.h<c.h)sup=Math.max(sup,this.cy[k]+1)}if(this.cy[i]>sup)this.cy[i]=Math.max(sup,this.cy[i]-7*h)}
   const y=this.cy[i],dx=P.x-c.x,dd=P.d-c.d,ox=.5+R-Math.abs(dx),od=.5+R-Math.abs(dd),spin=P.sp>0&&Math.hypot(dx,dd)<1.45&&P.y<y+1.05&&P.y+1.2>y;
   if(spin&&c.k!=='k'){c.k==='r'?this.bang(i,ev):this.smash(i,ev);if(P.dead)return;continue}if(ox<=0||od<=0||P.y>=y+1||P.y+low<=y)continue;
   if(P.vy<=0&&y0>=y+.62){P.y=y+1;if(c.k==='k'){P.vy=14.6;P.bn=1;P.j=1;ev('boing',{x:c.x,y:y+1,d:c.d})}else if(c.k==='r'){if(!this.fuse.has(i)){this.fuse.set(i,this.t+2.4);ev('fuse')}P.vy=8;P.bn=1;P.j=1}else{P.vy=this.hold?9.4:6.4;P.bn=1;P.j=1;this.smash(i,ev)}P.gr=false;continue}
   if(P.sl>0&&c.k!=='k'){c.k==='r'?this.bang(i,ev):this.smash(i,ev);if(P.dead)return;continue}if(P.vy>2&&y0+low<=y+.35&&c.k!=='k'){P.vy=0;P.y=y-low;c.k==='r'?this.bang(i,ev):this.smash(i,ev);if(P.dead)return;continue}
   if(this.D.chase&&od<ox+.2&&dd<0&&c.k!=='k'){this.smash(i,ev);P.vd*=.35;continue}
   if(ox<od){P.x+=Math.sign(dx)*ox;P.vx=0}else{P.d+=Math.sign(dd)*od;P.vd=0}}
  for(const[i,t]of[...this.fuse]){const l=t-this.t;if(l<=0)this.bang(i,ev);else if(Math.ceil(l/.8)!==Math.ceil((l+h)/.8))ev('tick')}}
 foes(ev,low){const P=this.P;this.L.fo.forEach((f,i)=>{if(this.kill.has(i)||Math.abs(f.d-P.d)>5)return;const p=foe(f,this.t),dx=P.x-p.x,dd=P.d-p.d,r=Math.hypot(dx,dd);if(r>1.35||P.y>f.y+1||P.y+low<f.y)return;const hd=f.k==='rat'?.78:.95;
   if(P.vy<0&&P.y>f.y+hd*.55&&r<.85){if(f.k==='rat'){P.vy=8.5;P.bn=1;P.j=1;ev('cap',{x:p.x,y:f.y+.8,d:p.d})}else{P.vy=8;P.bn=1;P.j=1;this.kill.set(i,this.t);ev('pow',{x:p.x,y:f.y,d:p.d})}return}
   if(P.sp>0){if(f.k==='snail'){P.vx=dx/(r||1)*7;P.vd=dd/(r||1)*7;P.sp=0;ev('cap',{x:p.x,y:f.y+.6,d:p.d})}else{this.kill.set(i,this.t);ev('pow',{x:p.x,y:f.y,d:p.d})}return}if(P.sl>0&&f.k==='rat'&&r<.95){this.kill.set(i,this.t);ev('pow',{x:p.x,y:f.y,d:p.d});return}if(r<.72)this.die(ev)})}
 hazards(ev,low){const P=this.P,t=this.t;for(const z of this.L.hz){if(z.k==='barrel'){if(P.d<z.d-1||P.d>z.d+z.n+1)continue;for(const b of barrels(z,t))if(Math.abs(b.d-P.d)<.42+R&&Math.abs(b.x-P.x)<.80+R*.6&&P.y<z.y+.86)this.die(ev)}else if(Math.abs(z.d-P.d)>1.2)continue;else if(z.k==='steam'){if(steamOn(z,t)&&Math.hypot(z.x-P.x,z.d-P.d)<.58&&P.y<z.y+2.6)this.die(ev)}else if(z.k==='swing'){const x=swingX(z,t);if(Math.abs(z.d-P.d)<.5&&Math.abs(x-P.x)<.62&&P.y<z.y+1.5&&P.y+low>z.y+.30)this.die(ev)}if(P.dead)return}}
 // ---------- the Rat King. Dodge what he throws, then spin the red keg back at him
 boss(h,ev,idle){const B=this.B,P=this.P,k=1+(5-B.hp)*.13;B.t+=h*k;if(B.hit>0)B.hit-=h;const go=(s)=>{B.st=s;B.t=0;B.did=0};
  if(B.st==='in'){if(B.t>1.6)go('lob')}
  else if(B.st==='lob'){B.x+=(Math.sin(this.t*1.2)*3-B.x)*h*2;const n=3+(B.hp<3?1:0);if(B.did<n&&B.t>.5+B.did*.62){B.did++;B.sh.push({k:'glass',x:cl(P.x+P.vx*.35,-4.4,4.4),d:cl(P.d+P.vd*.3,1,14),t:0,T:1.05/Math.sqrt(k),x0:B.x});ev('throw')}if(B.t>.5+n*.62+1)go(B.hp%2?'roll':'slam')}
  else if(B.st==='roll'){const w=B.hp<3?2:1;if(B.did<=w&&B.t>.6+B.did*1.15){B.did++;const free=(Math.random()*4|0)*2.4-3.6;for(const x of[-3.6,-1.2,1.2,3.6])if(Math.abs(x-free)>.1)B.sh.push({k:'barrel',x,d:16,t:0,v:7*Math.sqrt(k)});ev('throw')}if(B.t>.6+(w+1)*1.15+1.2)go('keg')}
  else if(B.st==='slam'){const T=.9;const u=B.t%(T+.55);B.y=u<T?Math.sin(u/T*Math.PI)*3.2:0;const n=B.hp<3?3:2,c=Math.floor(B.t/(T+.55));if(u>=T&&B.did<=c&&B.did<n){B.did=c+1;B.sh.push({k:'ring',r:0,t:0,x:B.x});ev('slam')}if(B.t>n*(T+.55)){B.y=0;go('keg')}}
  else if(B.st==='keg'){if(!B.did&&B.t>.5){B.did=1;B.sh.push({k:'keg',x:cl(P.x*.5+(Math.random()*4-2),-3.6,3.6),d:7.5,t:0,T:1,x0:B.x,f:4.2});ev('throw')}if(B.did&&!B.sh.some(s=>s.k==='keg'))go(B.hp>0?'lob':'dead')}
  for(const s of B.sh.slice()){s.t+=h;const rm=()=>{const i=B.sh.indexOf(s);if(i>=0)B.sh.splice(i,1)},near=r=>Math.hypot(s.x-P.x,s.d-P.d)<r;if(s.k==='glass'){if(s.t>s.T){ev('smashg',{x:s.x,y:0,d:s.d});if(!idle&&near(1.05)&&P.y<1)this.die(ev);rm()}}else if(s.k==='barrel'){s.d-=s.v*h;if(!idle&&Math.abs(s.d-P.d)<.75&&Math.abs(s.x-P.x)<1&&P.y<.86)this.die(ev);if(s.d<-1)rm()}else if(s.k==='ring'){s.r+=7.5*h;const r=Math.hypot(P.x-s.x,P.d-17);if(!idle&&Math.abs(r-s.r)<.45&&P.y<.4)this.die(ev);if(s.r>19)rm()}else if(s.k==='keg'){if(s.back){s.b+=h*2.2;if(s.b>=1){rm();B.hp--;B.hit=1.2;ev('bang',{x:B.x,y:1.4,d:17});if(B.hp<=0){go('dead');ev('kingdown')}else ev('ouch')}}else if(s.t>s.T){if(!idle&&P.sp>0&&near(1.7)&&P.y<1.2){s.back=1;s.b=0;s.bx=B.x;ev('clang')}else if(s.t>s.T+s.f/k){ev('bang',{x:s.x,y:.4,d:s.d});if(!idle&&near(2.4))this.die(ev);rm()}else if(near(.85)&&P.y<1){const a=Math.atan2(P.x-s.x,P.d-s.d);P.x=s.x+Math.sin(a)*.86;P.d=s.d+Math.cos(a)*.86}}}if(P.dead&&!idle)return}
  if(B.st==='dead'&&B.t>2.6&&!this.won){this.won=.001;ev('won')}}
}
