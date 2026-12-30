// Corin on the move: running, leaping, climbing, hanging, sliding, diving. One set of rules, every move flows into the next.
import * as A from './anim.js';import {B} from './anim.js';import {hgt} from './city.js';
import {cl,mix,ss,hy,damp,dampA,wrap,qa,qm,qv,PI,TAU,S,C} from './util.js';
const GR=21,HANG=1.86,OUT=.36;
const ease=t=>t*t*(3-2*t),eo=t=>1-(1-t)**3;
export class Player{
 constructor(ph){this.ph=ph;this.pos=[0,0,0];this.vel=[0,0,0];this.yaw=PI;this.st='ground';this.t=0;this.sk=new A.Skel();this.p=A.pose();this.q=A.pose();this.r=A.pose();this.flow=new A.Flow();this.ph1=0;this.sp=0;this.lean=0;this.pitch=0;this.sq=0;this.sqv=0;this.air=0;this.fallY=0;this.crouch=false;this.ev=[];this.act=null;this.lk=[0,0];this.gn=[0,1,0];this.feet=[{y:0,on:0},{y:0,on:0}];this.pd=0;this.turn=0;this.roll=0;this.tilt=0;this.steps=0;this.beam=null;this.coyote=0;this.idleT=0;this.hp=1;this.up=[0,1,0];this.gq=[0,0,0,1];this.wx=0;this.climbSw=0;this.hop=null;this.buf=0;this.camY=0}
 say(k,v){this.ev.push([k,v])}
 go(st,sp=13){if(st!==this.st){this.prev=this.st;this.st=st}this.t=0;this.flow.start(sp)}
 place(x,z,yaw,y){this.pos=[x,y??((this.ph.floor(x,hgt(x,z)+.6,z,0.01,3)||{y:hgt(x,z)}).y),z];this.vel=[0,0,0];this.yaw=yaw;this.st='ground';this.t=0;this.flow.first=true;this.camY=this.pos[1];this.fallY=this.pos[1]}
 // ---- one tick. i: {x,z (which way, in the world), run, jump, jumpP, crouchP, act}
 step(dt,i){this.ev.length=0;const n=Math.max(1,Math.ceil(dt/.012));for(let k=0;k<n;k++){this.tick(dt/n,i);i={...i,jumpP:false,crouchP:false}}}
 tick(dt,i){this.t+=dt;this.i=i;this.im=Math.min(1,hy(i.x,i.z));if(this.im>.05)this.iy=Math.atan2(i.x,i.z);if(i.jumpP)this.buf=.16;else this.buf-=dt;this['s_'+this.st](dt,i);this.sqv+=(-this.sq*320-this.sqv*24)*dt;this.sq+=this.sqv*dt}
 fwd(){return[S(this.yaw),C(this.yaw)]}
 s_ground(dt,i){const P=this.pos,V=this.vel,ph=this.ph;if(i.crouchP){if(this.sp>5.6&&i.run){this.say('slide');this.slv=Math.max(8.2,this.sp+1.4);this.go('slide',16);return}this.crouch=!this.crouch;this.flow.start(10)}
  if(this.crouch&&i.run&&this.im>.5)this.crouch=false;
  const want=this.im<.05?0:this.crouch?2.3*this.im:i.run?7.4:i.walk?1.55:mix(1.3,4.1,ss(.3,.95,this.im));
  // turning: snappy when slow, a smooth arc at speed
  let dy=0;if(this.im>.05){dy=wrap(this.iy-this.yaw);const back=ab(dy)>2.2&&this.sp>4.6;const rate=this.sp<.6?16:mix(13,6.4,cl((this.sp-2)/5));const o=this.yaw;this.yaw=dampA(this.yaw,this.iy,rate,dt);this.turn=damp(this.turn,wrap(this.yaw-o)/dt,14,dt);if(back)this.sp=damp(this.sp,2.0,7,dt)}else this.turn=damp(this.turn,0,12,dt);
  if(this.sp>5.2&&i.run&&ab(dy)>.75&&ab(dy)<2.6&&this.t>.15&&this.post(dy))return;
  const face=Math.max(0,C(dy)),tv=want*mix(.35,1,face);const o=this.sp;this.sp=damp(this.sp,tv,tv>this.sp?(this.sp<1?9:4.4):(this.im<.05?8.5:5),dt);if(want===0&&this.sp<.05)this.sp=0;this.acc=damp(this.acc||0,(this.sp-o)/dt,10,dt);
  // steep roofs slow you a little going up, and hurry you coming down
  const f=this.fwd(),gs=f[0]*this.gn[0]+f[1]*this.gn[2];const k=1+cl(gs,-.7,.7)*.42;V[0]=f[0]*this.sp*k;V[2]=f[1]*this.sp*k;
  if(this.beam&&!this.offBeam(dt))return;
  if(this.buf>0){this.buf=0;if(this.tryUp(i,true))return;this.jump(i);return}
  if(this.im>.3&&(i.run||this.sp>2.5)&&this.tryUp(i,false))return;
  const ox=P[0],oz=P[2];P[0]+=V[0]*dt;P[2]+=V[2]*dt;this.walls(.29,.50);
  const mv=hy(P[0]-ox,P[2]-oz)/dt;if(this.sp>1&&mv<this.sp*.5)this.sp=damp(this.sp,mv,10,dt);
  const g=this.ground(.55,.62);if(!g||g.y<P[1]-.50){ // nothing underfoot
   if(this.gone===undefined)this.gone=0;this.gone+=dt;if(i.run&&this.im>.5){this.jump(i,true);return}
   if(this.sp<3&&!i.run){ // stop at the edge unless he means it
    if(!this.edgeT)this.edgeT=0;this.edgeT+=dt;if(this.edgeT<.55||!g&&this.hangOff()){if(this.edgeT<.55){P[0]=ox;P[2]=oz;this.sp=0;return}return}}
   this.edgeT=0;this.fallY=P[1];V[1]=0;this.go('air',10);this.tgt=null;return}
  this.edgeT=0;this.gn=[damp(this.gn[0],g.n[0],14,dt),damp(this.gn[1],g.n[1],14,dt),damp(this.gn[2],g.n[2],14,dt)];this.gk=g.k;P[1]=g.y>P[1]?damp(P[1],g.y,26,dt):damp(P[1],g.y,30,dt);if(g.y-P[1]>.3)P[1]=g.y-.3;V[1]=0;this.fallY=P[1];
  if(g.k==='beam'||g.k==='ridge')this.onBeam(g)
  // feet that make noise
  const len=this.sp>5.6?2.5:this.sp>2.4?1.75:.72;this.sd=(this.sd||0)+this.sp*dt;if(this.sd>len){this.sd-=len;this.steps++;this.say('step',{k:g.k,v:this.crouch?.15:cl(this.sp/7.4,.2,1)})}}
 onBeam(g){const c=this.ph.cols[g.i];if(!c)return;if(this.beam&&this.beam.i===g.i)return;const d=qv(c.q,...(c.h[0]>c.h[2]?[1,0,0]:[0,0,1])),L=Math.max(c.h[0],c.h[2]);if(L<.8)return;this.beam={i:g.i,p:c.p,d,L,k:g.k}}
 // catch a lamp post and swing round it without losing speed
 post(dy){const P=this.pos,f=this.fwd(),s=dy>0?1:-1;const lx=f[1]*s,lz=-f[0]*s;let b=null;this.ph.push([P[0]+f[0]*.35+lx*.45,P[1]+1.2,P[2]+f[1]*.35+lz*.45],.75,null,(x,y,z,i)=>{if(this.ph.k[i]!=='thin')return;const c=this.ph.cols[i];if(c.h[1]<1)return;const dx=c.p[0]-P[0],dz=c.p[2]-P[2],d=hy(dx,dz);if(d>.3&&d<1.35&&(dx*lx+dz*lz)/d>.35)b=c});if(!b)return false;const a=Math.atan2(P[0]-b.p[0],P[2]-b.p[2]);this.sw={c:[b.p[0],b.p[2]],a,s,r:hy(P[0]-b.p[0],P[2]-b.p[2]),v:Math.max(6.6,this.sp),d:0};this.go('swing',15);this.say('grab',.8);return true}
 s_swing(dt,i){const w=this.sw,P=this.pos;w.r=damp(w.r,.62,10,dt);const da=w.v/Math.max(.62,w.r)*.62*dt;w.a+=da*w.s;w.d+=da;P[0]=w.c[0]+S(w.a)*w.r;P[2]=w.c[1]+C(w.a)*w.r;this.yaw=dampA(this.yaw,w.a+w.s*PI/2,22,dt);const f=this.fwd();this.vel=[f[0]*w.v,0,f[1]*w.v];const g=this.ground(.6,.8);if(!g){this.sp=w.v;this.leap(f,w.v,5.5,false,true);return}P[1]=damp(P[1],g.y,26,dt);this.gn=g.n;this.fallY=P[1];const off=ab(wrap(this.iy-this.yaw));if(w.d>.35&&(off<.25||this.im<.3||w.d>2.9||!i.run)||this.buf>0){this.sp=w.v;this.go('ground',13);if(!this.ph.clear(P[0],P[1]+.15,P[2],1.5,.2))this.walls(.29,.5)}}
 // keeps him centred on a beam or a ridge, but lets him step off when he pushes sideways
 offBeam(dt){const b=this.beam,P=this.pos;const dx=P[0]-b.p[0],dz=P[2]-b.p[2],l=hy(b.d[0],b.d[2]);const ux=b.d[0]/l,uz=b.d[2]/l,al=dx*ux+dz*uz,sd=dx*uz-dz*ux;if(ab(al)>b.L*l+.1||ab(sd)>.6||this.gk!=='beam'&&this.gk!=='ridge'){this.beam=null;return true}if(this.im>.05){const a=ab(S(this.iy)*ux+C(this.iy)*uz);if(a>.62){const s=S(this.iy)*ux+C(this.iy)*uz>0?1:-1;const y=Math.atan2(ux*s,uz*s);this.yaw=dampA(this.yaw,y,16,dt);P[0]-=uz*sd*Math.min(1,dt*12);P[2]+=ux*sd*Math.min(1,dt*12);const f=this.fwd();if(b.k==='beam')this.sp=Math.min(this.sp,5.6);this.vel[0]=f[0]*this.sp;this.vel[2]=f[1]*this.sp}else if(b.k==='beam'&&!this.i.run){this.vel[0]*=.25;this.vel[2]*=.25}}return true}
 ground(up,down){const P=this.pos;let b=null;for(const[x,z]of[[0,0],[.15,0],[-.15,0],[0,.15],[0,-.15]]){const g=this.ph.floor(P[0]+x,P[1],P[2]+z,up,down,'cloth thin');if(g&&g.n[1]>.42&&(!b||g.y>b.y+.001)&&!(b&&g.y-b.y<.25&&x))b=b&&g.y-b.y>.35?b:g}return b}
 walls(r,lo){const P=this.pos;for(const h of[lo+r*.55,1.0,1.42]){const p=[P[0],P[1]+h,P[2]];this.ph.push(p,r,'cloth low'+(h<1?' step':''),(x,y,z)=>{const l=hy(x,z);if(ab(y)>l*1.2)return;P[0]+=x;P[2]+=z;p[0]+=x;p[2]+=z})}
  const p=[P[0],P[1]+.62,P[2]];this.ph.push(p,.24,null,(x,y,z,i)=>{if(this.ph.k[i]!=='low')return;const l=hy(x,z);if(ab(y)>l)return;P[0]+=x;P[2]+=z})}
 // ---- walls and obstacles in front: vault it, step up, pull up, or start climbing
 tryUp(i,press){const P=this.pos,f=this.im>.3?[S(this.iy),C(this.iy)]:this.fwd(),ph=this.ph;if(wrap(Math.atan2(f[0],f[1])-this.yaw)**2>1.2)return false;const reach=.42+this.sp*.10+(press?.35:0);let h=null;for(const y of[.45,.95,1.5]){const r=ph.ray(P[0],P[1]+y,P[2],f[0],0,f[1],reach+.2,'cloth thin beam step');if(r&&r.n[1]<.5&&r.t<(h?h.t:9))h={t:r.t,n:r.n.slice(),y,k:r.k}}
  if(!h)return false;const nl=hy(h.n[0],h.n[2])||1,n=[h.n[0]/nl,h.n[2]/nl];const dn=-(f[0]*n[0]+f[1]*n[1]);if(dn<.68&&press&&i.run&&this.wallrun(h,n))return true;if(dn<.45||dn<.68&&!press)return false;
  const wx=P[0]+f[0]*h.t,wz=P[2]+f[1]*h.t;const top=(d)=>{const g=ph.floor(wx-n[0]*d,P[1]+2.55,wz-n[1]*d,.0,2.6,'cloth thin beam');return g&&g.n[1]>.45&&g.y>P[1]+.35?g:null};const a=top(.16);
  if(a){const y=a.y-P[1];if(y<1.35&&(i.run||press)&&y>.38){ // low: over it if there is floor beyond, else up onto it
     let far=null;for(const d of[.5,.9,1.3,1.8,2.3]){const g=ph.floor(wx-n[0]*d,P[1]+1.6,wz-n[1]*d,0,3.4,'cloth thin beam');if(g&&g.y<a.y-.35){far={d:d+.42,y:g.y};break}}
     if(far&&this.sp>2.2){const ex=wx-n[0]*far.d,ez=wz-n[1]*far.d;const e=ph.floor(ex,P[1]+1.4,ez,0,3.4,'cloth thin');if(e&&ph.clear(ex,e.y+.05,ez)){this.move('vault',[ex,e.y,ez],Math.max(.42,hy(ex-P[0],ez-P[2])/Math.max(5.6,this.sp)),a.y,n);return true}}
     const x=wx-n[0]*.45,z=wz-n[1]*.45;const e=ph.floor(x,a.y+.5,z,0,.9,'cloth thin');if(e&&ph.clear(x,e.y+.05,z,1.5)){this.move('mount',[x,e.y,z],.40,a.y,n);return true}}
   else if(y>=1.35&&y<2.45&&(press||i.run)){const x=wx-n[0]*.42,z=wz-n[1]*.42;const e=ph.floor(x,a.y+.6,z,0,1.1,'cloth thin');if(e&&ph.clear(x,e.y+.05,z,1.2)){this.move('pull',[x,e.y,z],y>1.9?.66:.54,a.y,n);return true}}}
  if(!(press||i.run))return false;return this.grab(P[0]+f[0]*h.t,P[2]+f[1]*h.t,n,1.45,3.75)}
 // best hold on a wall in front. lo..hi = how high above the feet
 grab(x,z,n,lo,hi){let b=null,bs=1e9;const P=this.pos;this.ph.ledges(x,P[1]+2.3,z,2.6,(l,t,px,py,pz,d)=>{const h=py-P[1];if(h<lo||h>hi)return;if(l.n[0]*n[0]+l.n[1]*n[1]<.75)return;const sd=hy(px-x,pz-z);if(sd>1.35)return;const s=ab(h-2.75)*.8+sd*1.5;if(s<bs&&this.room(l,px,py,pz)){bs=s;b=[l,t]}});if(!b)return false;this.catch(b[0],b[1],hy(this.sp)>4?.30:.36,'up');return true}
 room(l,x,y,z){const r=this.ph.ray(x+l.n[0]*.5,y-.6,z+l.n[1]*.5,-l.n[0],0,-l.n[1],.46,'cloth thin beam');if(r&&r.t<.05)return false;let bad=false;this.ph.push([x+l.n[0]*.42,y-1.0,z+l.n[1]*.42],.16,'cloth thin beam',()=>{bad=true});return!bad}
 lp(l,t){return[l.a[0]+(l.b[0]-l.a[0])*t,l.a[1]+(l.b[1]-l.a[1])*t,l.a[2]+(l.b[2]-l.a[2])*t]}
 hangPos(l,t){const p=this.lp(l,t);return[p[0]+l.n[0]*OUT,p[1]-HANG,p[2]+l.n[1]*OUT]}
 // reach for a hold: he springs, stretches, and the hands arrive first
 catch(l,t,T,dir){const a=this.pos.slice(),b=this.hangPos(l,t);this.hop={a,b,T,l0:this.led,t0:this.lt,l,t,dir,y0:this.yaw,y1:Math.atan2(-l.n[0],-l.n[1]),from:this.st};this.led=l;this.lt=t;this.sp=0;this.beam=null;this.crouch=false;this.go('hop',16);this.say('reach',dir)}
 s_hop(dt,i){const h=this.hop,u=cl(this.t/h.T),e=h.from==='air'?eo(u):ease(Math.min(1,u*1.04));const P=this.pos;const up=h.b[1]-h.a[1],out=h.dir==='side'?.10:h.dir==='up'?.06:.10;const arc=S(u*PI);for(let k=0;k<3;k++)P[k]=mix(h.a[k],h.b[k],e);P[0]+=h.l.n[0]*out*arc;P[2]+=h.l.n[1]*out*arc;P[1]+=(h.dir==='side'?.10:h.dir==='air'?.0:.05)*arc;this.yaw=h.y0+wrap(h.y1-h.y0)*eo(Math.min(1,u*1.5));this.vel=[(h.b[0]-h.a[0])/h.T,up/h.T,(h.b[2]-h.a[2])/h.T];if(i.jumpP)this.buf=.25;
  if(u>=1){this.sqv=-1.5-(h.from==='air'?2.6:.6);this.wx=(h.dir==='side'?cl((h.b[0]-h.a[0])*C(this.yaw)-(h.b[2]-h.a[2])*S(this.yaw),-1,1):0);this.say('grab',h.from==='air'?1:.6);this.go('hang',15);this.vel=[0,0,0];this.fallY=P[1];if(h.from!=='air'&&this.im>.4)this.t=.2}}
 s_hang(dt,i){const l=this.led,P=this.pos;const n=l.n,rx=-n[1],rz=n[0]; // right along the wall, seen by him
  this.yaw=dampA(this.yaw,Math.atan2(-n[0],-n[1]),14,dt);this.wx=damp(this.wx,0,5,dt);let ix=0,iy=0;if(this.im>.25){const dx=S(this.iy),dz=C(this.iy);ix=-(dx*rx+dz*rz);ix=(dx*C(this.yaw)-dz*S(this.yaw));iy=-(dx*n[0]+dz*n[1])}
  this.cx=ix;this.cy=iy;if(i.crouchP){this.drop();return}
  if(this.buf>0){this.buf=0;if(iy<-.35||this.im<.2){this.eject(i);return}if(ab(ix)>.6){if(this.side(ix,true))return;this.eject(i,ix);return}if(this.climbUp(ix,true))return}
  const wait=i.run?.02:.09;if(this.t>wait){if(iy>.45){if(this.climbUp(ix,i.run))return}else if(iy<-.5&&ab(ix)<.6){if(this.t>wait+.05&&this.climbDown(ix))return}}
  // shuffle sideways along the ledge
  const v=ab(ix)>.4&&ab(iy)<.8?ix*(i.run?2.3:1.35):0;this.shv=damp(this.shv||0,v,10,dt);if(ab(this.shv)>.02){const d=[(l.b[0]-l.a[0])/l.len,(l.b[2]-l.a[2])/l.len],s=(d[0]*C(this.yaw)-d[1]*S(this.yaw))>0?1:-1;const nt=this.lt+this.shv*s*dt/l.len,pad=Math.min(.24/l.len,.5);if(nt>pad&&nt<1-pad){this.lt=nt;this.climbSw+=ab(this.shv)*dt}else{this.shv=0;if(this.t>.06&&this.side(ix,i.run))return}}
  const b=this.hangPos(l,this.lt);for(let k=0;k<3;k++)P[k]=damp(P[k],b[k],24,dt);this.fallY=P[1]}
 find(fn,R=2.7,y=0){let b=null,bs=1e9;const l0=this.led,p=this.lp(l0,this.lt);const cy=C(this.yaw),sy=S(this.yaw);this.ph.ledges(p[0],p[1]+y,p[2],R,(l,t,x,yy,z)=>{if(l===l0)return;const dx=x-p[0],dz=z-p[2];const s=fn(dx*cy-dz*sy,yy-p[1],-(dx*l0.n[0]+dz*l0.n[1]),l.n[0]*l0.n[0]+l.n[1]*l0.n[1],l);if(s!==null&&s<bs&&this.room(l,x,yy,z)){bs=s;b=[l,t]}});return b}
 climbUp(ix,fast){let h=this.find((sx,dy,din,nn,l)=>dy>.35&&dy<1.95&&ab(sx)<1.3&&nn>.6&&din>-.95&&din<.8?ab(sx-ix*.5)*1.3+(l.k==='eave'?-.3:0)-Math.min(dy,1.55)*.75+ab(din)*.3:null,2.7,1);if(!h)h=this.find((sx,dy,din,nn,l)=>dy>.3&&dy<3.15&&ab(sx)<2.2-Math.max(0,dy-1.9)&&nn>.6&&din>-1.1&&din<.9?ab(sx-ix*.5)*1.1+dy*.5+ab(din)*.3:null,3.6,1.4);
  // onto the top if there is one, as long as nothing better is close above
  const l=this.led,p=this.lp(l,this.lt);let top=null;for(const d of[.42,.62,.25]){const x=p[0]-l.n[0]*d,z=p[2]-l.n[1]*d,g=this.ph.floor(x,p[1]+.95,z,0,1.15,'cloth thin');if(g&&g.n[1]>.42&&g.y>p[1]-.25&&this.ph.clear(x,g.y+.08,z,1.35,.2)){top=[x,g.y,z,g];break}}
  if(top&&!(h&&h[0].k!=='eave'&&false)){this.move('mantle',top.slice(0,3),fast?.50:.62,p[1],l.n);return true}
  if(h){const q=this.lp(h[0],h[1]),d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);this.catch(h[0],h[1],(fast?.215:.27)+d*.055,'up');return true}return false}
 climbDown(ix){const g=this.ph.floor(this.pos[0],this.pos[1]+.6,this.pos[2],0,1.5,'cloth thin');if(g&&g.y>this.pos[1]-.9){this.drop();return true}const h=this.find((sx,dy,din,nn)=>dy<-.45&&dy>-2.1&&ab(sx)<1.1&&nn>.6&&din>-.9&&din<.95?ab(sx-ix*.4)*1.3+ab(dy+1.3)*.5+ab(din)*.3:null,2.7,-1);if(h){this.catch(h[0],h[1],.36,'down');return true}return false}
 side(ix,fast){const s=ix>0?1:-1;let h=this.find((sx,dy,din,nn)=>sx*s>.3&&sx*s<2.35&&ab(dy)<.95&&nn>.6&&ab(din)<.9?ab(dy)*1.6+sx*s*.8+ab(din)*.5:null,2.6);if(!h)h=this.find((sx,dy,din,nn)=>ab(nn)<.6&&ab(sx)<1.2&&ab(dy)<.9&&hy(sx,din)<1.4?ab(dy)*1.5+ab(sx)+ab(din)*.5:null,2);if(h){this.catch(h[0],h[1],fast?.30:.37,'side');return true}return false}
 drop(){this.vel=[this.led.n[0]*.9,-.5,this.led.n[1]*.9];this.tgt=null;this.fallY=this.pos[1];this.noGrab=.32;this.go('air',11);this.say('drop')}
 // over the edge backwards, to hang from it
 hangOff(){const P=this.pos,f=this.fwd();let b=null,bs=1e9;this.ph.ledges(P[0]+f[0]*.3,P[1],P[2]+f[1]*.3,1.3,(l,t,x,y,z,d)=>{if(l.n[0]*f[0]+l.n[1]*f[1]<.5||y>P[1]+.4)return;if(d<bs&&this.room(l,x,y,z)){bs=d;b=[l,t]}});if(!b)return false;this.catch(b[0],b[1],.52,'over');return true}
 // push away from the wall and turn in the air
 eject(i,ix=0){const n=this.led.n;let d=[n[0],n[1]];if(ix){const c=C(this.yaw),s=S(this.yaw);d=[n[0]*.55+c*ix,n[1]*.55-s*ix]}else if(this.im>.2)d=[S(this.iy)*.7+n[0]*.5,C(this.iy)*.7+n[1]*.5];const l=hy(...d);d=[d[0]/l,d[1]/l];this.iy=Math.atan2(d[0],d[1]);this.sp=6;this.noGrab=.22;this.led0=this.led;this.leap(d,6.0,6.2,true);this.say('leap',1)}
 // ---- jumping. He looks for somewhere worth landing and shapes the leap to reach it
 jump(i,edge){const f=this.im>.3?[S(this.iy),C(this.iy)]:this.fwd(),sp=this.im>.3?Math.max(this.sp,i.run?5.8:3.2):this.sp*.6;this.crouch=false;this.beam=null;this.leap(f,sp,edge&&sp<4?4.2:6.9,false,edge);this.sqv=2.2;this.say('leap',cl(sp/7,.4,1))}
 leap(f,sp,vy,fromWall,edge){const P=this.pos,V=this.vel;this.fallY=P[1];this.tgt=null;const T=this.aim(f,sp,fromWall,edge);if(T){const d=hy(T.p[0]-P[0],T.p[2]-P[2]),dy=T.p[1]-P[1];let vh=cl(sp,4.6,7.6),t=d/vh;let v=(dy+.5*GR*t*t)/t;const lo=edge?2.6:4.2;if(v<lo){v=lo;t=(v+Math.sqrt(Math.max(0,v*v-2*GR*dy)))/GR}if(v>9.6){v=9.6;t=(v+Math.sqrt(Math.max(0,v*v-2*GR*dy)))/GR}V[0]=(T.p[0]-P[0])/t;V[2]=(T.p[2]-P[2])/t;V[1]=v;this.tgt={...T,T:t};this.sp=hy(V[0],V[2]);if(T.k==='hay'){this.st='';this.go('dive',9);this.dv={T:t,n:0};this.yaw=Math.atan2(V[0],V[2]);this.say('dive');return}}else{V[0]=f[0]*sp;V[2]=f[1]*sp;V[1]=vy;this.sp=sp}
  this.face=Math.atan2(V[0],V[2]);if(hy(V[0],V[2])<.5)this.face=this.yaw;this.jt=(this.jt||0)+1;this.go('air',14)}
 aim(f,sp,wall,edge){const P=this.pos,ph=this.ph;let b=null,bs=1e9;const put=(p,k,s,x)=>{const dx=p[0]-P[0],dz=p[2]-P[2],d=hy(dx,dz);if(d<1.1)return;const a=(dx*f[0]+dz*f[1])/d;if(a<.80)return;s+=(1-a)*22;if(s<bs){bs=s;b={p,k,...x}}};const mx=sp>5?7.4:sp>2.8?5.2:3.0;if(sp<1.2&&!wall)return null;
  // hay below: the big dive
  const h0=P[1]-hgt(P[0],P[2]);if(edge!==false||h0>4)for(const h of ph.hay){const dx=h.p[0]-P[0],dz=h.p[2]-P[2],d=hy(dx,dz),dy=P[1]-h.p[1];if(dy>4.5&&d<Math.min(15,3+dy*.8)&&(dx*f[0]+dz*f[1])/d>.86){return{p:[h.p[0],h.p[1]-.1,h.p[2]],k:'hay',hay:h}}}
  ph.perches(P[0]+f[0]*mx*.5,P[2]+f[1]*mx*.5,mx*.6,q=>{const dy=q.p[1]-P[1];if(dy>1.35||dy<-3.6)return;const d=hy(q.p[0]-P[0],q.p[2]-P[2]);if(d>mx-Math.max(0,dy)*1.5+Math.max(0,-dy)*.3||d<1.4)return;put(q.p.slice(),'perch',ab(d-4.6)*.25+ab(dy)*.35-.4,{q})});
  // roofs, walls, beams: feel along the line ahead
  let seen=0;for(let d=1.5;d<mx+1.4;d+=.45){const x=P[0]+f[0]*d,z=P[2]+f[1]*d;const g=ph.floor(x,P[1]+1.35,z,0,5.2,'cloth thin');if(!g||g.n[1]<.42||g.k==='ground'&&h0>2.4&&P[1]-g.y>2.6)continue;const dy=g.y-P[1];if(d>mx+Math.min(1.5,Math.max(0,-dy)*.45)-Math.max(0,dy)*1.6)continue;if(ph.clear(x,g.y+.1,z,1.4,.2))put([x,g.y,z],'floor',ab(d-(edge?3.6:4.2))*.42+(dy>0?dy*.5:-dy*.55)+(g.k==='ground'?1.6:0),{g})}
  // an edge to catch with the hands
  if(sp>3||wall)ph.ledges(P[0]+f[0]*mx*.55,P[1]+1.2,P[2]+f[1]*mx*.55,mx*.75+1,(l,t,x,y,z)=>{const nn=l.n[0]*f[0]+l.n[1]*f[1];if(nn>-.45)return;const d=hy(x-P[0],z-P[2]),dy=y-P[1];if(dy>3.3||dy<-1.2||d<1.7||d>mx+.9-Math.max(0,dy-1.9)*1.6)return;if(wall&&l===this.led)return;if(!this.room(l,x,y,z))return;const p=this.hangPos(l,t);put(p,'ledge',1.9+ab(d-4)*.3+ab(dy-2)*.45,{l,t})});
  return b}
 s_air(dt,i){const P=this.pos,V=this.vel;this.noGrab=(this.noGrab||0)-dt;this.air+=dt;if(this.t<dt*1.5)this.air=0;const f0=V[1];V[1]-=GR*dt*(V[1]>0&&!this.tgt&&!i.jump&&this.t>.08?1.5:1);if(V[1]<-32)V[1]=-32;
  if(!this.tgt&&this.im>.2){V[0]=damp(V[0],S(this.iy)*Math.max(this.sp,2.6),1.5,dt);V[2]=damp(V[2],C(this.iy)*Math.max(this.sp,2.6),1.5,dt)}
  const sp=hy(V[0],V[2]);if(sp>.6)this.yaw=dampA(this.yaw,Math.atan2(V[0],V[2]),this.noGrab>0?9:11,dt);
  P[0]+=V[0]*dt;P[1]+=(f0+V[1])/2*dt;P[2]+=V[2]*dt;if(P[1]>this.fallY)this.fallY=P[1];
  const T=this.tgt;if(T&&T.k==='ledge'&&this.t>T.T-.13){this.catch(T.l,T.t,.15,'air');this.hop.from='air';return}
  if(!T||this.t>T.T*.6)this.walls(.26,.35);if(T&&this.t>T.T+.25)this.tgt=null;
  // hands out for anything passing
  if(this.noGrab<=0&&(!T||this.t>T.T+.05)&&V[1]<2.5&&(this.im>.3||i.run)&&!(i.crouch)){const f=this.im>.3?[S(this.iy),C(this.iy)]:this.fwd();let b=null,bs=.95;this.ph.ledges(P[0]+f[0]*.35,P[1]+1.75,P[2]+f[1]*.35,1.0,(l,t,x,y,z,d)=>{if(l.n[0]*f[0]+l.n[1]*f[1]>-.35)return;if(d<bs&&this.room(l,x,y,z)){bs=d;b=[l,t]}});if(b){this.catch(b[0],b[1],.13,'air');this.hop.from='air';return}}
  if(V[1]<=0){const g=this.ground(.45,Math.max(.06,-V[1]*dt+.05));if(g&&(!T||T.k!=='ledge'||this.t>T.T)){this.land(g,i);return}}
  if(P[1]<-.9){this.splash()}}
 land(g,i){const P=this.pos,V=this.vel,d=this.fallY-g.y;P[1]=g.y;const f=[g.n[0],g.n[1],g.n[2]];this.gn=f;this.gk=g.k;const sp=hy(V[0],V[2]);this.air=0;if(this.tgt?.k==='perch'){V[0]*=.2;V[2]*=.2;this.sp=this.im>.3&&i.run?4:.4;this.sqv=-3.4;this.say('land',{v:.4,k:g.k});this.tgt=null;this.sp0=0;this.go('ground',12);if(g.k==='beam')this.onBeam(g);return}this.tgt=null;
  if(d>9.5){this.hp-=cl((d-9.5)/9,.15,1);this.say('hurt',d)}this.say('land',{v:cl(d/6,.25,1),k:g.k});if(d>3.1&&sp>2.4&&g.k!=='beam'&&g.k!=='ridge'){this.sp=Math.max(5.4,Math.min(7.2,sp));this.yaw=Math.atan2(V[0],V[2]);this.go('roll',18);return}
  this.sqv=-Math.min(9,2.0+d*1.25);if(d>4.6){this.sp=0;this.go('hard',18);return}this.sp=Math.min(sp,this.im>.3?7.4:sp*.45);this.go('ground',11);this.landT=.0;if(g.k==='beam'||g.k==='ridge')this.onBeam(g)}
 s_roll(dt,i){const P=this.pos,T=.66;if(this.im>.2)this.yaw=dampA(this.yaw,this.iy,4,dt);const v=this.sp*mix(1,.92,this.t/T);const f=this.fwd();P[0]+=f[0]*v*dt;P[2]+=f[1]*v*dt;this.walls(.29,.4);const g=this.ground(.6,.7);if(g){P[1]=damp(P[1],g.y,26,dt);this.gn=g.n;this.fallY=P[1]}else{this.vel=[f[0]*v,0,f[1]*v];this.go('air');return}if(this.t>T){this.sp=this.im>.3?v:v*.5;this.go('ground',12)}}
 s_hard(dt,i){const g=this.ground(.5,.6);if(g){this.pos[1]=g.y;this.gn=g.n}if(this.t>.55||this.t>.32&&this.im>.4){this.go('ground',9)}}
 s_slide(dt,i){const P=this.pos;const f=this.fwd();if(this.im>.2)this.yaw=dampA(this.yaw,this.iy,1.8,dt);const gs=f[0]*this.gn[0]+f[1]*this.gn[2];this.slv+=(gs*16-6.4)*dt;this.sp=this.slv;P[0]+=f[0]*this.slv*dt;P[2]+=f[1]*this.slv*dt;const p=[P[0],P[1]+.4,P[2]];this.ph.push(p,.26,'cloth',(x,y,z)=>{if(ab(y)>hy(x,z))return;P[0]+=x;P[2]+=z;this.slv*=.9});const g=this.ground(.55,.75);if(!g||g.y<P[1]-.6){this.vel=[f[0]*this.slv,1.5,f[1]*this.slv];this.fallY=P[1];if(i.run)this.leap(f,this.slv,4,false,true);else this.go('air');return}P[1]=damp(P[1],g.y,28,dt);this.gn=g.n;this.fallY=P[1];const head=!this.ph.clear(P[0],P[1]+.6,P[2],1.0,.2);if(this.buf>0&&!head){this.buf=0;this.jump(i);return}if((this.slv<3.4||this.t>1.15&&gs<.2||this.t>.35&&!i.crouch&&this.im>.3)&&this.t>.3){this.crouch=head||this.im<.3;this.sp=Math.min(this.slv,7);this.go('ground',12)}}
 // run along a wall
 wallrun(h,n){const P=this.pos,f=this.fwd();const c=f[0]*n[1]-f[1]*n[0];const s=c>0?1:-1;const d=[n[1]*s,-n[0]*s];const r=this.ph.ray(P[0],P[1]+2.1,P[2],-n[0],0,-n[1],1.6,'cloth thin beam');if(!r||this.sp<5)return false;this.wr={n,d,s:0,wall:[P[0]-n[0]*r.t,P[2]-n[1]*r.t]};this.wr.s=(d[0]*C(this.yaw)-d[1]*S(this.yaw));this.wr.left=(-n[0]*C(Math.atan2(d[0],d[1]))+n[1]*S(Math.atan2(d[0],d[1])))>0;this.vel=[d[0]*7.4,4.3,d[1]*7.4];this.fallY=P[1];this.go('wrun',16);this.say('leap',.6);return true}
 s_wrun(dt,i){const w=this.wr,P=this.pos,V=this.vel;V[1]-=8.6*dt;for(let k=0;k<3;k++)P[k]+=V[k]*dt;const r=this.ph.ray(P[0],P[1]+1.0,P[2],-w.n[0],0,-w.n[1],1.2,'cloth thin beam');if(r){const e=r.t-.40;P[0]-=w.n[0]*e*Math.min(1,dt*18);P[2]-=w.n[1]*e*Math.min(1,dt*18)}this.yaw=dampA(this.yaw,Math.atan2(w.d[0],w.d[1]),16,dt);this.sp=7;this.wsd=(this.wsd||0)+7.4*dt;if(this.wsd>1.9){this.wsd=0;this.say('step',{k:'wall',v:.8})}if(P[1]>this.fallY)this.fallY=P[1];
  if(this.buf>0){this.buf=0;const f=this.im>.3?[S(this.iy)+w.n[0]*.8,C(this.iy)+w.n[1]*.8]:[w.d[0]+w.n[0],w.d[1]+w.n[1]],l=hy(...f);this.leap([f[0]/l,f[1]/l],6.8,6.6,true);this.say('leap',1);return}
  if(!r||this.t>.95||!i.run){this.tgt=null;this.noGrab=.1;this.go('air',12);return}const g=this.ph.floor(P[0],P[1],P[2],.3,.12,'cloth thin');if(g&&V[1]<0){this.land(g,i)}}
 // a planned move from here to there
 move(k,to,T,edge,n){this.mv={k,a:this.pos.slice(),b:to,T,edge,n,y0:this.yaw,y1:Math.atan2(-n[0],-n[1]),v:Math.max(this.sp,k==='vault'?5:0)};this.beam=null;this.crouch=false;this.go('move',15);this.say(k)}
 s_move(dt,i){const m=this.mv,u=cl(this.t/m.T),P=this.pos;this.yaw=m.y0+wrap(m.y1-m.y0)*eo(Math.min(1,u*2));let h,v;if(m.k==='vault'){h=u;const pk=Math.max(m.edge-.42,m.a[1]+.2);v=u<.42?mix(m.a[1],pk,eo(u/.42)):mix(pk,m.b[1],ease((u-.42)/.58)**1.4)}else if(m.k==='mount'){v=mix(m.a[1],m.b[1],eo(Math.min(1,u*1.35)));h=ease(cl((u-.12)/.88))}else{const e=cl(u/.86);v=mix(m.a[1],m.b[1],ease(e));h=ease(cl((u-.38)/.62))}
  const o=P.slice();P[0]=mix(m.a[0],m.b[0],h);P[2]=mix(m.a[2],m.b[2],h);P[1]=v;this.vel=[(P[0]-o[0])/dt,(P[1]-o[1])/dt,(P[2]-o[2])/dt];this.fallY=P[1];if(i.jumpP)this.buf=.2;
  if(u>=1){const g=this.ground(.6,.7);if(g){P[1]=g.y;this.gn=g.n;this.gk=g.k}this.sp=m.k==='vault'?m.v:this.im>.3?(i.run?4.6:2.6):0;this.vel=[0,0,0];this.go('ground',m.k==='vault'?12:10);if(this.im>.3)this.sd=1}}
 s_dive(dt,i){const P=this.pos,V=this.vel,T=this.tgt;for(let k=0;k<3;k++){if(k===1){P[1]+=V[1]*dt-.5*GR*dt*dt;V[1]-=GR*dt}else P[k]+=V[k]*dt}if(this.t>=T.T||P[1]<=T.p[1]){P[0]=T.p[0];P[1]=T.p[1]-.35;P[2]=T.p[2];this.vel=[0,0,0];this.sp=0;this.hayAt=T.hay;this.say('hay');this.fallY=P[1];this.go('hay',22)}}
 s_hay(dt,i){this.hid=1;this.sp=0;if((this.im>.5&&this.t>.5)||this.buf>0&&this.t>.35){this.buf=0;const f=this.im>.3?[S(this.iy),C(this.iy)]:this.fwd();const h=this.hayAt,x=h.p[0]+f[0]*(h.r+.75),z=h.p[2]+f[1]*(h.r+.75);const g=this.ph.floor(x,h.p[1]+2,z,0,5,'cloth thin');if(g&&this.ph.clear(x,g.y+.1,z)){this.yaw=Math.atan2(f[0],f[1]);this.hid=0;this.move('vault',[x,g.y,z],.55,h.p[1]+.9,[-f[0],-f[1]]);this.mv.v=2;this.say('rustle')}}}
 splash(){this.say('splash');const P=this.pos;let b=null,bs=1e9;for(let a=0;a<TAU;a+=.3)for(const r of[2,5,9,15,24]){const x=P[0]+S(a)*r,z=P[2]+C(a)*r,g=this.ph.floor(x,8,z,0,8,'cloth thin');if(g&&g.y>.9&&r<bs&&this.ph.clear(x,g.y+.1,z)){bs=r;b=[x,g.y,z]}}if(b){this.pos=b;this.camY=b[1]}this.vel=[0,0,0];this.sp=0;this.fallY=this.pos[1];this.flow.first=true;this.go('ground')}
 // ================================================================== what it looks like
 clip(n,t,o=this.p){return A.sample(A.CL[n],t,o)}
 draw(dt,cam){const p=this.p,q=this.q,st=this.st,P=this.pos;let gq=qa(0,1,0,this.yaw),off=[0,0,0],legs=0,arms=null,look=1;const sp=this.sp;this.lean=damp(this.lean,st==='ground'?cl(this.turn*sp*.0135,-.34,.34):0,9,dt);this.acl=damp(this.acl||0,st==='ground'?cl((this.acc||0)*.011,-.18,.16):0,9,dt);
  const J=['Walk','Jog_Fwd','Sprint'],VV=[1.45,4.1,7.4];
  if(st==='ground'){const id=1-ss(.05,.9,sp);if(this.crouch){this.ph1+=dt*Math.max(.0,sp)/(1.75*2);this.clip('Crouch_Idle',performance.now()/1000,p);if(id<1){this.clip('Crouch_Fwd',this.ph1*2,q);A.blend(p,q,1-id)}}else{
     let a=0,k=0;if(sp<VV[1]){a=0;k=ss(VV[0]*1.15,VV[1]*.92,sp)}else{a=1;k=ss(VV[1]*1.12,VV[2]*.9,sp)}const c0=A.CL[J[a]],c1=A.CL[J[a+1]];const rate=mix(sp/VV[a]/c0.t,sp/VV[a+1]/c1.t,k);this.ph1+=dt*rate*(sp<VV[0]?mix(1,1,k):1);this.clip(J[a],this.ph1*c0.t,p);if(k>0){this.clip(J[a+1],this.ph1*c1.t,q);A.blend(p,q,k)}
     if(id>0){this.idleT+=dt;this.clip('Idle',this.idleT,q);A.blend(p,q,id)}
     A.rot(p,B.s2,qa(1,0,0,-.05*(1-id)*(sp<5?1:.4)))}
    if(this.beam?.k==='beam'){const w=S(performance.now()*.0031)*.10+S(performance.now()*.0053)*.06;const k=1-ss(3,6,sp)*.5;A.pre(p,B.uL,qa(0,0,1,mix(0,1.05,k)+w));A.pre(p,B.uR,qa(0,0,1,-mix(0,1.05,k)+w));A.rot(p,B.s2,qa(0,0,1,w*.6));A.rot(p,B.lL,qa(0,0,1,-.1));A.rot(p,B.lR,qa(0,0,1,.1))}
    legs=1;gq=qm(gq,qa(0,0,1,-this.lean));gq=qm(gq,qa(1,0,0,this.acl))}
  else if(st==='air'){const vy=this.vel[1],T=this.tgt;const n=(this.jt||0)&1;const s0=A.CL.NinjaJump_Start;const run=this.sp>3.6;this.clip('NinjaJump_Idle',this.t,p);if(run){ // a stride held in the air
     this.clip('Sprint',(n?.12:.62)*A.CL.Sprint.t,q);const u0=T?cl(this.t/T.T):cl(this.t/.9);A.blend(p,q,.92*(1-ss(.55,.9,u0)*.75));A.rot(p,B.s2,qa(1,0,0,.12))}
    const u=T?cl(this.t/T.T):cl(this.t/.8);const reach=T?ss(.55,1,u):0;const arm=S(cl(u)*PI);A.pre(p,B.uL,qa(0,0,1,.30*arm));A.pre(p,B.uR,qa(0,0,1,-.30*arm));if(T&&T.k!=='ledge'){A.rot(p,B.tL,qa(1,0,0,-.45*reach));A.rot(p,B.tR,qa(1,0,0,-.35*reach));A.rot(p,B.kL,qa(1,0,0,.35*reach));A.rot(p,B.kR,qa(1,0,0,.25*reach))}
    const fl=cl(-(vy+9)/14);if(fl>0){const w=performance.now()*.012;A.pre(p,B.uL,qa(0,0,1,.7*fl+S(w)*.25*fl));A.pre(p,B.uR,qa(0,0,1,-.7*fl+C(w)*.25*fl))}
    gq=qm(gq,qa(1,0,0,cl(vy*.022,-.22,.16)));if(T?.k==='ledge')arms={k:ss(.45,.95,u),l:T.l,t:T.t}}
  else if(st==='hop'||st==='hang'){const h=this.hop;const u=st==='hop'?cl(this.t/h.T):1;this.clip('Climb_Idle',performance.now()/1000,p);const l=this.led;let sw=this.climbSw*2.2;
    if(st==='hop'){const up=h.dir==='up',a=S(u*PI);if(up){this.clip('Climb_Up',(this.jc?.15:.78)+u*.45,q);A.blend(p,q,a*.7)}else if(h.dir==='side'){this.clip(((h.b[0]-h.a[0])*C(this.yaw)-(h.b[2]-h.a[2])*S(this.yaw))>0?'Climb_Left':'Climb_Right',u*.8,q);A.blend(p,q,a*.8)}if(u>=.99)this.jc=!this.jc;A.rot(p,B.s2,qa(1,0,0,-.22*a));arms={k:1,l:h.l,t:h.t,l0:h.from==='hang'||h.l0&&h.from==='hop'?h.l0:null,t0:h.t0,u,dir:h.dir,air:h.from==='air'};legs=0;this.legWall(p,h.l,u,a)}
    else{if(ab(this.shv||0)>.1){this.clip(this.shv>0?'Climb_Left':'Climb_Right',sw*.5,q);A.blend(p,q,.75)}arms={k:1,l,t:this.lt,u:1,sh:sw}}
    off=[0,this.sq*.5,0];gq=qm(gq,qa(0,0,1,this.wx*.22*(st==='hang'?C(this.t*9)*Math.exp(-this.t*4):1)));look=.6}
  else if(st==='move'){const m=this.mv,u=cl(this.t/m.T);if(m.k==='vault'){this.clip('SafetyVault',u*A.CL.SafetyVault.t,p);off=[0,-cl(1-ab(u-.45)*2.4,0,1)*.42,0]}else if(m.k==='mount'){this.clip('ClimbUp_1m',mix(.12,.62,u),p);off=[0,-.12*S(u*PI),0]}else{this.clip('ClimbUp_2m',mix(m.k==='mantle'?.36:.22,1.24,u),p);const hk=1-ss(.45,.72,u);const y=m.edge;const f=[-m.n[0],-m.n[1]],r=[f[1],-f[0]];const wx=m.k==='mantle'?m.a[0]+f[0]*OUT:null;const cx=wx??mix(m.a[0],m.b[0],.5),cz=wx!=null?m.a[2]+f[1]*OUT:mix(m.a[2],m.b[2],.5);arms={k:hk,pts:[[cx+r[0]*.24+f[0]*.06,y+.03,cz+r[1]*.24+f[1]*.06],[cx-r[0]*.24+f[0]*.06,y+.03,cz-r[1]*.24+f[1]*.06]]}}look=.3}
  else if(st==='roll'){this.clip('Roll',mix(.10,1.05,this.t/.66),p)}
  else if(st==='hard'){this.clip('NinjaJump_Land',this.t*1.05,p);legs=.6}
  else if(st==='slide'){const a=this.t<.28;a?this.clip('Slide_Start',.30+this.t*1.6,p):this.clip('Slide',this.t,p);const s=this.gn;gq=qm(A.arc([0,1,0],s),gq)}
  else if(st==='swing'){const w=this.sw;this.ph1+=dt*w.v/7.4/A.CL.Sprint.t;this.clip('Sprint',this.ph1*A.CL.Sprint.t,p);const s=w.s;gq=qm(gq,qa(0,0,1,-s*.42));const y=P[1]+1.42;const h=[w.c[0]+S(w.a)*.08,y,w.c[1]+C(w.a)*.08];const o=[P[0]-S(w.a)*.2,y-.1,P[2]-C(w.a)*.2];arms={k:ss(0,.12,this.t),pts:s>0?[h,null]:[null,h]}}
  else if(st==='wrun'){this.clip(this.wr.left?'WallRun_L':'WallRun_R',this.t*.95,p);gq=qm(gq,qa(0,0,1,(this.wr.left?1:-1)*.10));off=[0,-.05,0]}
  else if(st==='dive'){const u=cl(this.t/this.tgt.T);this.clip('NinjaJump_Idle',0,p);A.sample(A.CL.Idle,0,q);A.blend(p,q,.75);const o=ss(0,.22,u)*(1-ss(.78,.95,u));A.pre(p,B.uL,qa(0,0,1,1.45*o));A.pre(p,B.uR,qa(0,0,1,-1.45*o));A.rot(p,B.s2,qa(1,0,0,-.35*o));A.rot(p,B.s3,qa(1,0,0,-.25*o));A.rot(p,B.tL,qa(1,0,0,.20*o));A.rot(p,B.tR,qa(1,0,0,.28*o));const an=mix(0,2.05,ease(cl(u*1.25)))+ss(.72,1,u)*2.55;const c=[0,.95,0],r=qa(1,0,0,an),v=qv(r,0,-.95,0);off=[0,.95+v[1],v[2]];gq=qm(gq,r);look=0}
  else if(st==='hay'){this.clip('Crouch_Idle',performance.now()/1000,p);off=[0,-.35,0];look=0}
  // landing and springing: the hips dip and recover
  if(st==='ground'||st==='hard')off[1]+=cl(this.sq,-.42,.08);
  this.flow.run(p,dt);const o=qv(qa(0,1,0,this.yaw),off[0],off[1],off[2]);const sk=this.sk;sk.fk(p,[P[0]+o[0],P[1]+o[1],P[2]+o[2]],gq);
  this.legK=damp(this.legK??0,legs,14,dt);this.feetIK(dt,sk,this.legK);if(this.wlk>0){this.wallFeet(sk,dt)}this.wlk=st==='hang'||st==='hop'?1:0;
  this.armIK(sk,arms,dt);
  // eyes and head go where the camera looks
  if(cam&&look){let y=cl(wrap(cam.yaw-this.yaw),-1.15,1.15);if(ab(wrap(cam.yaw-this.yaw))>2.3)y=0;const x=cl(cam.pitch*.7,-.5,.6);this.lk[0]=damp(this.lk[0],y*look,7,dt);this.lk[1]=damp(this.lk[1],x*look,7,dt)}else{this.lk[0]=damp(this.lk[0],0,8,dt);this.lk[1]=damp(this.lk[1],0,8,dt)}
  {const k=sp>5&&st==='ground'?.55:1,y=this.lk[0]*k,x=this.lk[1]*k;const yq=qa(0,1,0,this.yaw),r=qv(yq,1,0,0);for(const[j,w]of[[B.s3,.22],[B.neck,.30],[B.head,.42]])sk.turn(j,qm(qa(0,1,0,y*w),qa(r[0],r[1],r[2],x*w)))}
  return sk}
 // feet meet the ground they are really over: steps, slopes, tiles
 feetIK(dt,sk,k){const P=this.pos;let low=0;const F=[[B.tL,B.kL,B.fL,B.bL],[B.tR,B.kR,B.fR,B.bR]];const yr=[];for(let s=0;s<2;s++){const f=sk.P[F[s][2]],b=sk.P[F[s][3]];const mx=(f[0]+b[0])/2,mz=(f[2]+b[2])/2;let g=k>.02?this.ph.floor(mx,P[1],mz,.55,.6,'cloth thin'):null;let d=g?cl(g.y-P[1],-.42,.5):0;if(this.beam?.k==='beam')d=0;const lift=cl((Math.min(f[1]-.104,b[1]-.015)-P[1])/.35);const o=this.feet[s];o.y=damp(o.y,d,20,dt);o.n=g?g.n:[0,1,0];yr.push(lift);low=Math.min(low,o.y)}
  this.pd=damp(this.pd,low*k,16,dt);if(ab(this.pd)>.001){for(let j=0;j<A.NB;j++)sk.P[j][1]+=this.pd}if(k<.02)return;const fw=this.fwd();for(let s=0;s<2;s++){const[a,b,c,e]=F[s],o=this.feet[s],f=sk.P[c],q=sk.Q[c].slice();const t=[f[0],f[1]+(o.y*k-this.pd),f[2]];if(this.beam?.k==='beam'){const sd=(f[0]-P[0])*fw[1]-(f[2]-P[2])*fw[0];t[0]-=fw[1]*sd*.85*k;t[2]+=fw[0]*sd*.85*k}
    sk.ik(a,b,c,t,1,[fw[0],.15,fw[1]].map((v,i)=>v+(sk.P[b][i]-(sk.P[a][i]+sk.P[c][i])/2)*3));const w=(1-yr[s])*k;let n=o.n;if(w>.02){const r=A.arc([0,1,0],[n[0]*w,1-(1-n[1])*w,n[2]*w]);sk.set(c,qm(r,q))}else sk.set(c,q)}}
 legWall(p,l,u,a){this.lgA=a}
 // on a wall the feet find their own places, one after the other
 wallFeet(sk,dt){const l=this.led;if(!l)return;const n=l.n,h=this.st==='hop'?this.hop:null,u=h?cl(this.t/h.T):1;const e=h?.l0&&h.from==='hang'?h:null;const rx=C(this.yaw),rz=-S(this.yaw);const base=(L,t,s)=>{const p=this.lp(L,t);const sw=S(this.climbSw*4.4+s*PI)*.10*(ab(this.shv||0)>.1?1:0);const x=p[0]+rx*(s?-.17:.17)+rx*sw,z=p[2]+rz*(s?-.17:.17)+rz*sw,y=p[1]-1.42-(s?.24:0);let r=this.ph.ray(x+L.n[0]*.55,y,z+L.n[1]*.55,-L.n[0],0,-L.n[1],1.3,'cloth thin beam');const d=r?.55-r.t+.13:-.02;return[x+L.n[0]*d,y,z+L.n[1]*d,!!r]};
  for(let s=0;s<2;s++){const T=base(l,this.lt,s);let t=T,k=1;if(h){const w=cl((u-(s===(this.jc?1:0)?.30:.52))/.46);if(e){const F0=base(e.l0,e.t0,s);const v=ease(w);t=[mix(F0[0],T[0],v)+n[0]*.16*S(w*PI),mix(F0[1],T[1],v),mix(F0[2],T[2],v)+n[1]*.16*S(w*PI)]}else k=ease(w)}if(!T[3])k*=.25;const[a,b,c]=s?[B.tR,B.kR,B.fR]:[B.tL,B.kL,B.fL];const out=s?-1:1;sk.ik(a,b,c,t,k,[n[0]*.35+rx*out*.8,.45,n[1]*.35+rz*out*.8]);const fq=qm(qa(0,1,0,this.yaw+out*.35),qa(1,0,0,-.35));sk.set(c,fq,k*.8)}}
 armIK(sk,a,dt){const T=this.ah||(this.ah=[{k:0,p:[0,0,0]},{k:0,p:[0,0,0]}]);const rx=C(this.yaw),rz=-S(this.yaw),f=this.fwd();for(let s=0;s<2;s++){let k=0,p=null;const o=s?-1:1;if(a){if(a.pts){p=a.pts[s];k=p?a.k:0}else{const L=a.l,tp=(l,t,w)=>{const c=this.lp(l,t);const v=[rx*o*w,rz*o*w];const d=[(l.b[0]-l.a[0])/l.len,(l.b[1]-l.a[1])/l.len,(l.b[2]-l.a[2])/l.len],m=v[0]*d[0]+v[1]*d[2];const q=cl(t*l.len+m,.04,Math.max(.05,l.len-.04));return[l.a[0]+d[0]*q-l.n[0]*.03,l.a[1]+d[1]*q+.035,l.a[2]+d[2]*q-l.n[1]*.03]};let w=.25;if(a.sh!==undefined){w+=S(a.sh*3+s*PI)*.10*(ab(this.shv||0)>.1?1:0)}const B1=tp(L,a.t,w);p=B1;k=a.k;if(a.u<1){const lead=a.dir==='side'?((this.hop.b[0]-this.hop.a[0])*rx+(this.hop.b[2]-this.hop.a[2])*rz>0?0:1):this.jc?1:0;const d=a.air?0:s===lead?.0:.16;const w2=cl((a.u-.10-d)/(.52));const e=ease(w2);if(a.l0){const A0=tp(a.l0,a.t0,.25);p=[0,1,2].map(i=>mix(A0[i],B1[i],e));const out=S(w2*PI)*.13;p[0]+=L.n[0]*out;p[2]+=L.n[1]*out;p[1]+=S(w2*PI)*.06}else k=a.air?ss(0,.5,a.u):e}}}
   const t=T[s];t.k=damp(t.k,k,k>t.k?40:16,dt);if(p)t.p=p;if(t.k>.01){const[u,l,h]=s?[B.uR,B.lR,B.hR]:[B.uL,B.lL,B.hL];const gx=[t.p[0]-f[0]*.05,t.p[1]-.02,t.p[2]-f[1]*.05];sk.ik(u,l,h,gx,t.k,[rx*o*.75-f[0]*.15,-.75,rz*o*.75-f[1]*.15]);const hq=qm(qa(0,1,0,this.yaw),qm(qa(1,0,0,-.25),qa(0,1,0,s?PI/2:-PI/2)));sk.set(h,hq,t.k*.9)}}}
}
const ab=Math.abs;
