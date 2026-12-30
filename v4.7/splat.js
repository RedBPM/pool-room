// Splat: one person clears the table while everybody else is an inch or two tall and running about on it, trying not to be flattened.
// The pool itself (aiming, shots, balls) is the ordinary game. This is everything else: the little people, the clocks, who's out, the score.
import * as THREE from 'three';
import {Person} from './people.js';
import {P,pockets} from './physics.js';
import {T,CLOTH} from './room.js';
export const K=.05,SHOT=10,ROUND=90,HOLD=3.4;            // how small, seconds a shot, seconds of thinking time a round, the countdown
const RUN=.54,DIVE=1.15,DT=.34,DWAIT=3,RAD=.011,TALL=.078; // metres a second, how long a dive lasts and how long till the next
const PK=pockets(),cl=(v,a,b)=>v<a?a:v>b?b:v,R4=v=>Math.round(v*1e4)/1e4,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ez=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
export const total=(sp,pid)=>sp.sc?.[pid]||0;
export const table=sp=>sp.order.map(p=>[p.n,total(sp,p.pid),p.pid]).sort((a,b)=>b[1]-a[1]);
// how a little person is posed. w: 1 running, 2 diving, 3 flat out, 4 down a pocket. u: how long for
export function pose(p,w,u,dt,moving){const t=performance.now()/1000+p.seed*3;p.mk=K;p.kr=30;p.tall=true;p.noCue=true;p.g.rotation.order='YXZ';let tilt=0,hop=0,sq=1,wide=1;
 if(w===2){tilt=-1.36*ez(u/.10);hop=.030*Math.sin(Math.PI*cl(u/DT,0,1))+.004;p.flail=2}else if(w===3){const q=ez(u/.07);tilt=1.5708*q;sq=1-.93*q;wide=1+.32*q+.16*Math.sin(cl(u/.35,0,1)*9.4)*(1-cl(u/.35,0,1));p.flail=3;hop=.0022}else{tilt=(p.g.rotation.x||0)*Math.exp(-dt*16);p.flail=1}
 p.star=w===3?1:0;p.yell=w===3?.9:.42+.30*Math.sin(t*9)+(moving?.1:0);p.oy=CLOTH+hop;p.g.rotation.x=tilt;p.g.scale.set(K*wide,K*(w===3?1.12:1),K*sq);
 if(p.wfa!==w){p.wfa=w;p.face(w===3?'dizzy':'wide',-1)}
 if(p.tag){p.tag.visible=w<3&&!p.quiet;p.tag.scale.set(.46*4.2,.1*4.2,1);p.tag.position.y+=.24}}
export function unpose(p){p.mk=0;p.kr=11;p.flail=0;p.star=0;p.yell=0;p.oy=0;p.wfa=null;p.g.rotation.x=0;p.g.scale.setScalar(1);p.face('normal',.01);if(p.tag){p.tag.visible=!!p.name;p.tag.scale.set(.46,.1,1)}}
export class Splat{
 // o: pid(), balls (the 16 meshes), rolling(), here(pid), send(m,to), look(pid), snd(k,g,pan), pan(x,z), keys, toast, out(pid,why,mine), end(winner), left(pid), hush(), fx, low()
 constructor(sc,o){this.sc=sc;this.o=o;this.sp=null;this.id='';this.outs={};this.flat=new Map();this.me=null;this.left=ROUND;this.shot=SHOT;this.hold=0;this.was=[];this.gone=new Map();
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const q=new THREE.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);this.shg=q;this.shm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false});this.sh=[]}
 get on(){return!!this.sp}
 shooter(){return this.sp?.order[this.sp.i]?.pid}
 runners(){return this.sp?this.sp.order.filter((p,i)=>i!==this.sp.i):[]}
 alive(){return this.runners().filter(p=>!this.outs[p.pid])}
 plays(pid=this.o.pid()){return!!this.sp?.order.some(p=>p.pid===pid)}
 in(){return!!this.r} // I'm one of the little people, or have only just stopped being one
 mine(){return!!this.sp&&this.shooter()===this.o.pid()}
 // the table everybody shares has changed: take in what it says about this game
 sync(S){const s=S?.mode==='splat'&&S.phase!=='over'?S.sp:null;if(!s){if(this.sp)this.clear();return}this.sp=s;if(s.id!==this.id){this.id=s.id;this.outs={...s.out};this.tidy();this.left=s.left??ROUND;this.shot=SHOT;this.hold=performance.now()-(this.fresh||-9e9)<3000?HOLD:0;this.still=0;this.sg=null;this.lastC=9;this.gone.clear();this.ended=false;this.was=[];const me=this.o.pid();if(this.runners().some(p=>p.pid===me)&&!this.outs[me])this.enter();return'new'}
  for(const k in s.out)this.outs[k]??=s.out[k];s.out={...s.out,...this.outs}}
 clear(){const w=!!this.r;this.sp=null;this.id='';this.tidy();if(w)this.o.leave()}
 tidy(){for(const f of this.flat.values()){f.p.free()}this.flat.clear();this.drop();for(const m of this.sh)m.visible=false}
 drop(){if(this.me){this.me.free();this.me=null}this.r=null}
 // ---- being tiny
 enter(){const i=this.runners().findIndex(p=>p.pid===this.o.pid()),n=Math.max(1,this.runners().length),a=-1.9+3.8*((i+.5)/n)+(Math.random()-.5)*.3;
  // spread along the long sides, clear of the first shot
  const x=cl(-.35+.55*Math.sin(a*1.3)+(Math.random()-.5)*.2,-.75,.25),y=(i%2?1:-1)*(.27+Math.random()*.08);this.r={x,y,vx:0,vy:0,h:y>0?Math.PI:0,w:1,u:0,cool:0,stepT:0};this.yaw=this.r.h;
  const p=this.me=new Person(this.o.look(),'');p.quiet=true;p.onready=()=>this.o.poke();p.tpos.set(T.x+x,0,T.z-y);p.tyaw=this.yaw;this.sc.add(p.g);this.o.enter(this.yaw)}
 dive(){const r=this.r;if(!r||r.w!==1||r.cool>0||this.hold>0)return;r.w=2;r.u=0;r.cool=DWAIT;const l=Math.hypot(r.vx,r.vy);r.dx=l>.05?r.vx/l:-Math.sin(r.h);r.dy=l>.05?r.vy/l:Math.cos(r.h);this.o.snd('spdive',.9)}
 // what the others are told: where I am, in the room's own measurements
 pos(){const r=this.r;return{x:R4(T.x+r.x),z:R4(T.z-r.y),y:Math.round(r.h*100)/100,p:0,s:-1,sl:r.w}}
 // keys are how you want to go as you see it: up is away from the camera
 walk(dt,k,yaw){const r=this.r,f=(k.f||0)-(k.b||0),s=(k.r||0)-(k.l||0);let tx=0,ty=0;if(this.hold<=0&&(f||s)){const l=Math.hypot(f,s),wx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)/l,wz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)/l;tx=wx*RUN;ty=-wz*RUN}
  if(r.w===2){const v=DIVE*(1-.75*ez((r.u-.16)/(DT-.16)));r.vx=r.dx*v;r.vy=r.dy*v}else{const q=1-Math.exp(-dt*11);r.vx+=(tx-r.vx)*q;r.vy+=(ty-r.vy)*q}
  const n=Math.max(1,Math.ceil(Math.hypot(r.vx,r.vy)*dt/.006));for(let i=0;i<n;i++){r.x+=r.vx*dt/n;r.y+=r.vy*dt/n;this.fit(r)}
  const sp=Math.hypot(r.vx,r.vy);if(sp>.03){const h=Math.atan2(-r.vx,r.vy);r.h+=wrap(h-r.h)*(1-Math.exp(-dt*16))}
  if(r.w===1&&sp>.1){r.stepT-=dt;if(r.stepT<0){r.stepT=.105;this.o.snd('spstep',.5)}}return s}
 // stay on the cloth and out of balls that are lying still. The mouths of the pockets are open
 fit(r){const A=P.a-RAD,B=P.b-RAD,cn=Math.abs(r.x)>P.a-.066&&Math.abs(r.y)>P.b-.066,md=Math.abs(r.x)<.040&&Math.abs(r.y)>P.b-.03;if(!cn&&!md){r.x=cl(r.x,-A,A);r.y=cl(r.y,-B,B)}else if(cn){r.x=cl(r.x,-A-.03,A+.03);r.y=cl(r.y,-B-.03,B+.03)}else r.y=cl(r.y,-B-.05,B+.05);
  for(const b of this.bl||[]){if(b.v>.13)continue;const dx=r.x-b.x,dy=r.y-b.y,d=Math.hypot(dx,dy),m=b.r*.92+RAD;if(d<m&&d>1e-6){r.x=b.x+dx/d*m;r.y=b.y+dy/d*m}}}
 hit(r,dt){if(this.hold>0||r.w>2)return;for(const[x,y,q]of PK)if(Math.hypot(r.x-x,r.y-y)<q*.97){this.lose('pocket');return}
  if(!this.o.rolling())return;for(const b of this.bl){if(b.v<.13||b.z-b.r>TALL*(r.w===2?.45:1)||b.z<b.r*.5)continue;const ax=b.px,ay=b.py,dx=b.x-ax,dy=b.y-ay,l=dx*dx+dy*dy,u=l>1e-12?cl(((r.x-ax)*dx+(r.y-ay)*dy)/l,0,1):0,ex=r.x-ax-dx*u,ey=r.y-ay-dy*u,d=Math.hypot(ex,ey);if(d>b.r*.60+RAD*.5)continue;if((r.x-ax)*dx+(r.y-ay)*dy<0)continue;this.lose('ball',Math.atan2(-dx,dy),b);return}}
 lose(why,h,b){const r=this.r,pid=this.o.pid();if(!r||r.w>2)return;r.w=why==='ball'?3:4;r.u=0;if(h!=null)r.h=h;const m={k:'out',id:this.id,pid,w:why,x:R4(r.x),y:R4(r.y),h:Math.round(r.h*100)/100};this.o.send(m);this.took(m)}
 // somebody is out
 took(m){if(!this.sp||m.id!==this.id||this.outs[m.pid]||!this.plays(m.pid)||m.pid===this.shooter())return;const w=m.w==='ball'||m.w==='pocket'?m.w:'left';this.outs[m.pid]=w;this.sp.out={...this.sp.out,[m.pid]:w};const mine=m.pid===this.o.pid();
  if(w!=='left'&&[m.x,m.y,m.h].every(Number.isFinite)){const x=cl(m.x,-1.1,1.1),y=cl(m.y,-.7,.7),p=mine&&this.me?this.me:new Person(this.o.look(m.pid),'');if(mine)this.me=null;else{p.onready=()=>this.o.poke();this.sc.add(p.g)}p.quiet=true;p.tpos.set(T.x+x,0,T.z-y);p.pos.copy(p.tpos);p.tyaw=p.yaw=m.h;p.first=true;this.flat.set(m.pid,{p,w:w==='ball'?3:4,u:0,x,y,h:m.h});const at=new THREE.Vector3(T.x+x,CLOTH+.02,T.z-y);if(w==='ball')this.o.fx.dust(at,this.o.low()?14:26,1.3);this.o.snd(w==='ball'?'splat':'spfall',1,this.o.pan(at.x,at.z))}
  this.o.out(m.pid,w,mine);if(mine&&w==='left')this.drop()}
 msg(m,pid){if(!m||!this.sp||m.id!==this.id)return;if(m.k==='out'){if(m.pid===pid)this.took(m)}else if(m.k==='t'&&pid===this.shooter()){if(Number.isFinite(m.l)&&Math.abs(m.l-this.left)>.8)this.left=cl(m.l,0,ROUND);if(Number.isFinite(m.s)&&Math.abs(m.s-this.shot)>.8)this.shot=cl(m.s,0,SHOT)}}
 turn(){this.shot=SHOT}
 // ---- every frame. Gives back true while anything moves
 step(t,dt,k,cam){if(!this.sp)return false;const roll=this.o.rolling(),me=this.o.pid();
  // where the balls are and how fast they're going, as they look on this screen
  this.bl=[];this.o.balls.forEach((b,i)=>{const w=this.was[i],x=b.position.x-T.x,y=T.z-b.position.z,z=b.position.y-CLOTH;if(!b.visible){this.was[i]=null;return}const jump=!w||!roll||Math.hypot(x-w[0],y-w[1])>.6;this.bl.push({i,x,y,z,r:i?P.R:P.Rc,px:jump?x:w[0],py:jump?y:w[1],v:jump||!dt?0:Math.hypot(x-w[0],y-w[1])/dt});this.was[i]=[x,y]});
  if(this.hold>0){this.hold-=dt;const c=Math.ceil(this.hold);if(c!==this.lastC){this.lastC=c;if(c>0&&c<=3)this.o.snd('tick',1);if(c<=0)this.o.snd('spgo',1)}}
  else if(!roll&&!this.ended&&!this.sp.clr){this.left=Math.max(0,this.left-dt);this.shot=Math.max(0,this.shot-dt);const c=Math.ceil(this.shot);if(c!==this.sc_){this.sc_=c;if(c<=3&&c>0&&(this.mine()||this.r))this.o.snd('tick',.8)}}
  if(this.mine()){if(t-(this.tt||0)>1.4){this.tt=t;this.o.send({k:'t',id:this.id,l:Math.round(this.left*10)/10,s:Math.round(this.shot*10)/10})}
   for(const p of this.alive()){if(this.o.here(p.pid)){this.gone.delete(p.pid);continue}const g=this.gone.get(p.pid)??t;this.gone.set(p.pid,g);if(t-g>6&&!roll){const m={k:'gone',id:this.id,pid:p.pid,w:'left'};this.took(m);this.o.push()}}
   // somebody a second behind may still be watching the last shot, so they get a moment before it's called
   this.still=roll?0:(this.still||0)+dt;if(!this.ended&&!roll&&this.hold<=0){const n=this.alive().length;if(!n||this.still>1.8&&(this.sp.clr||this.left<=0)){this.ended=true;this.o.end(n?1:0,!n?'all':this.sp.clr?'clear':'time')}}}
  // the shooter has gone altogether: whoever is first in the list puts the game away
  else if(!this.o.here(this.shooter())){this.sg??=t;const f=this.sp.order.find(p=>this.o.here(p.pid));if(t-this.sg>12&&f?.pid===me&&!this.ended){this.ended=true;this.o.gone()}}else this.sg=null;
  const r=this.r;if(r){r.u+=dt;r.cool=Math.max(0,r.cool-dt);let s=0;if(r.w<=2){if(r.w===2&&r.u>DT){r.w=1;r.u=0}s=this.walk(dt,k,cam.yaw);this.hit(r,dt);if(this.r===r&&r.w===1&&s&&!(t-cam.drag<.8))cam.turn(-s*dt*1.35)}
   const p=this.me;if(p){p.tpos.set(T.x+r.x,0,T.z-r.y);p.tyaw=r.h;p.update(dt);pose(p,r.w,r.u,dt,Math.hypot(r.vx,r.vy)>.05)}
   if(r.w>2&&r.u>(this.alive().length?2.1:1.2)){this.drop();this.o.leave()}}
  for(const[pid,f]of this.flat){f.u+=dt;const p=f.p;if(f.w===4){if(f.u>1.1){p.free();this.flat.delete(pid);continue}p.update(dt);pose(p,1,f.u,dt,true);p.g.position.y=CLOTH-2.2*f.u*f.u;p.g.rotation.y+=f.u*9;continue}if(f.u<.9||!f.done){p.update(dt);pose(p,3,f.u,dt);if(f.u>.9&&p.eyes)f.done=true}}
  return true}
 // soft shadows under everybody on the cloth
 shadows(L){let n=0;const put=(x,z,s,a)=>{let m=this.sh[n];if(!m){m=this.sh[n]=new THREE.Mesh(this.shg,this.shm);m.renderOrder=1;this.sc.add(m)}m.visible=true;m.position.set(x,CLOTH+.0012,z);m.scale.set(s,1,s);n++};if(this.sp){for(const g of L)put(g.x,g.z,.052);for(const f of this.flat.values())if(f.w===3)put(T.x+f.x,T.z-f.y,.10)}for(;n<this.sh.length;n++)this.sh[n].visible=false}
 // low behind yourself, so the balls are enormous
 view(gp,at,yaw,pitch,asp,dt){const r=this.r,q=cl(-pitch,-.15,1.1),d=(asp<1?.30:.235)+(r.w>2?.05:0),up=.062+.20*Math.sin(.18+q*.9)+(r.w>2?.10:0);const x=T.x+r.x,z=T.z-r.y,c=this.cv??=new THREE.Vector3(x,0,z);if(c.distanceTo(gp.set(x,0,z))>.4)c.copy(gp);else c.lerp(gp,1-Math.exp(-dt*14));gp.set(c.x+Math.sin(yaw)*d,CLOTH+up,c.z+Math.cos(yaw)*d);at.set(c.x-Math.sin(yaw)*.16,CLOTH+(r.w>2?0:.045),c.z-Math.cos(yaw)*.16);return asp<1?70:62}
}
