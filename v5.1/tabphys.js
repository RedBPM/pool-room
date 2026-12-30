// The Tab: weight. Everything you can take is a real solid thing. You don't carry it: you hang on to one spot on it with a stretchy cord,
// and pull that spot towards where you're looking, as hard as your arm allows. Heavy things lag, sag and swing all by themselves.
// Whoever got hold of something first works out where it goes on their own computer, so it always feels right to them; anybody else who
// grabs on sends where they're pulling it to, and that pull is added on.
import {LOOT} from './tabstuff.js';import {CART,VAN,PAD} from './tabart.js';
let R=null;export async function wake(url){if(R)return R;const m=await import(url);await m.init();return R=m}
export const GRAV=9.81,ARM=6.6*GRAV,STEP=1/60; // how hard one ordinary arm can pull
const GR={fix:0x0001,man:0x0002,it:0x0004,held:0x0008,cart:0x0010,stop:0x0020},ALL=0xffff,grp=(m,f)=>(m<<16|f)>>>0;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export const qm=(a,b)=>({x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z}),qi=q=>({x:-q.x,y:-q.y,z:-q.z,w:q.w}),qr=(q,v)=>{const x=2*(q.y*v.z-q.z*v.y),y=2*(q.z*v.x-q.x*v.z),z=2*(q.x*v.y-q.y*v.x);return{x:v.x+q.w*x+q.y*z-q.z*y,y:v.y+q.w*y+q.z*x-q.x*z,z:v.z+q.w*z+q.x*y-q.y*x}},qy=a=>({x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)});
export class Phys{
 constructor(){this.w=new R.World({x:0,y:-GRAV,z:0});this.w.timestep=STEP;this.by=new Map();this.items=new Map();this.acc=0;this.hits=[];
  const b=this.w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,1,0));this.man=b;this.tall=.60;this.body=this.w.createCollider(R.ColliderDesc.capsule(.48,.27).setCollisionGroups(grp(GR.man,GR.fix|GR.it|GR.cart)),b);
  const c=this.cc=this.w.createCharacterController(.02);c.enableAutostep(.30,.12,false);c.enableSnapToGround(.25);c.setMaxSlopeClimbAngle(.9);c.setApplyImpulsesToDynamicBodies(true);c.setCharacterMass(26);
  this.slab=[this.wall(0,-5,-40,90,5,90)]}
 // the ground, with holes in it where a floor is sunk
 holes(H){if(!H.length)return;let L=[[-90,-130,90,50]];for(const h of H)L=L.flatMap(q=>{if(h[0]>=q[2]||h[2]<=q[0]||h[1]>=q[3]||h[3]<=q[1])return[q];const o=[];if(h[1]>q[1])o.push([q[0],q[1],q[2],h[1]]);if(h[3]<q[3])o.push([q[0],h[3],q[2],q[3]]);const a=Math.max(q[1],h[1]),b=Math.min(q[3],h[3]);if(h[0]>q[0])o.push([q[0],a,h[0],b]);if(h[2]<q[2])o.push([h[2],a,q[2],b]);return o});for(const c of this.slab)this.w.removeCollider(c,true);this.slab=L.map(q=>this.wall((q[0]+q[2])/2,-5,(q[1]+q[3])/2,(q[2]-q[0])/2,5,(q[3]-q[1])/2))}
 // only the cart minds these
 stop(x,z,a,c){this.w.createCollider(R.ColliderDesc.cuboid(a,.6,c).setTranslation(x,.6,z).setFriction(.1).setCollisionGroups(grp(GR.stop,GR.cart)))}
 wall(x,y,z,a,b,c){return this.w.createCollider(R.ColliderDesc.cuboid(Math.max(a,.01),Math.max(b,.01),Math.max(c,.01)).setTranslation(x,y,z).setFriction(.6).setCollisionGroups(grp(GR.fix,ALL)))}
 fix(p,b){const c=Math.cos(p.ry),s=Math.sin(p.ry),k=p.sc||1;return this.w.createCollider(R.ColliderDesc.cuboid(b[3]/2*k,b[4]/2*k,b[5]/2*k).setTranslation(p.x+(b[0]*c+b[2]*s)*k,(p.y||0)+b[1]*k,p.z+(-b[0]*s+b[2]*c)*k).setRotation(qy(p.ry)).setFriction(.55).setCollisionGroups(grp(GR.fix,ALL)))}
 van(t){const{w,l,h}=VAN;this.wall(t.x-w/2,h/2,t.z,.06,h/2,l/2);this.wall(t.x+w/2,h/2,t.z,.06,h/2,l/2);this.wall(t.x,h/2,t.z+l/2,w/2,h/2,.06);this.wall(t.x,h+.1,t.z,w/2,.1,l/2);/* the back doors, where they've been folded back to */for(const s of[-1,1]){const L=VAN.door,a=VAN.ang-Math.PI/2,dx=Math.sin(a)*s,dz=-Math.cos(a);this.fix({x:t.x+s*w/2+dx*L/2,z:t.z-l/2+dz*L/2,ry:Math.atan2(-dz,dx)},[0,1.25,0,L,2.5,.10])}}
 posts(x,z,h){for(const a of[-1,1])for(const b of[-1,1])this.wall(x+a*(PAD+.14),h/2,z+b*(PAD+.14),.08,h/2,.08);this.wall(x+PAD+.14,.55,z+PAD+.42,.11,.55,.11)}
 parts(D){return D.b||(D.ball?null:[[0,D.s[1]/2,0,...D.s]])}
 // it: {i,k,p,q}. sleeping until somebody touches it
 add(it,moving=true){const D=LOOT[it.k],b=this.w.createRigidBody((moving?R.RigidBodyDesc.dynamic():R.RigidBodyDesc.kinematicPositionBased()).setTranslation(it.p.x,it.p.y,it.p.z).setRotation(it.q).setLinearDamping(.25).setAngularDamping(.9).setCcdEnabled(true).setSoftCcdPrediction(.25).setSleeping(true));it.b=b;it.cs=[];const P=this.parts(D),V=P?P.reduce((a,p)=>a+p[3]*p[4]*p[5],0):1;const big=D.c==='huge'||D.c==='heavy',mk=d=>{if(big)d.setFrictionCombineRule(R.CoefficientCombineRule.Min);const c=this.w.createCollider(d.setFriction(D.c==='huge'?.26:D.c==='heavy'?.34:.55).setRestitution(D.ball?.45:.08).setCollisionGroups(grp(GR.it,ALL)),b);it.cs.push(c);this.by.set(c.handle,it)};
  if(P)for(const p of P){const r=Math.min(.02,p[3]*.2,p[4]*.2,p[5]*.2);mk(R.ColliderDesc.roundCuboid(p[3]/2-r,p[4]/2-r,p[5]/2-r,r).setTranslation(p[0],p[1],p[2]).setMass(D.m*p[3]*p[4]*p[5]/V))}else mk(R.ColliderDesc.ball(D.s[0]/2).setTranslation(0,D.s[1]/2,0).setMass(D.m));this.items.set(it.i,it);it.dyn=moving;return it}
 cartAdd(it){const b=this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(it.p.x,it.p.y,it.p.z).setRotation(it.q).setLinearDamping(3).setAngularDamping(6).enabledRotations(false,true,false).setSleeping(true));it.b=b;it.cs=[];const{w,l,y,top}=CART,mk=(x,Y,z,a,h,c,m,f=.5)=>{const q=this.w.createCollider(R.ColliderDesc.roundCuboid(a/2-.018,h/2-.018,c/2-.018,.018).setTranslation(x,Y,z).setMass(m).setFriction(f).setFrictionCombineRule(f<.1?R.CoefficientCombineRule.Min:R.CoefficientCombineRule.Average).setCollisionGroups(grp(GR.cart,GR.fix|GR.it|GR.man|GR.cart|GR.stop)),b);it.cs.push(q);this.by.set(q.handle,it);return q};mk(0,.30,0,w,.08,l,16);for(const s of[-1,1]){mk(s*(w/2+.02),(y+top)/2,0,.05,top-y+.1,l+.08,2,.02);mk(0,(y+top)/2,s*(l/2+.02),w,top-y+.1,.05,2,.02)}for(const a of[-1,1])for(const c of[-1,1]){const q=this.w.createCollider(R.ColliderDesc.ball(.115).setTranslation(a*(w/2-.10),.125,c*(l/2-.16)).setMass(2).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min).setCollisionGroups(grp(GR.cart,GR.fix|GR.it)),b);it.cs.push(q);this.by.set(q.handle,it)}this.items.set(it.i,it);it.dyn=true;it.cart=true;return it}
 drop(it){for(const c of it.cs||[])this.by.delete(c.handle);if(it.b)this.w.removeRigidBody(it.b);it.b=null;it.cs=[];this.items.delete(it.i)}
 // mine to work out, or somebody else's to be told about
 mine(it,on){if(!it.b||it.dyn===on)return;it.dyn=on;it.b.setBodyType(on?R.RigidBodyType.Dynamic:R.RigidBodyType.KinematicPositionBased,true)}
 held(it,on){if(it.hg===on||!it.b||it.cart)return;it.hg=on;for(const c of it.cs)c.setCollisionGroups(on?grp(GR.held,ALL&~GR.man):grp(GR.it,ALL))}
 // something settled in the cart becomes part of the cart, so it rides along and other things can be stacked on it
 weld(it,cart,rel){const D=LOOT[it.k];for(const c of it.cs)this.by.delete(c.handle);if(it.b)this.w.removeRigidBody(it.b);it.b=null;it.cs=[];it.rel=rel;it.st=1;for(const p of this.parts(D)||[[0,D.s[1]/2,0,...D.s]]){const v=qr(rel.q,{x:p[0],y:p[1],z:p[2]}),c=this.w.createCollider(R.ColliderDesc.cuboid(p[3]/2,p[4]/2,p[5]/2).setTranslation(rel.p.x+v.x,rel.p.y+v.y,rel.p.z+v.z).setRotation(rel.q).setMass(.01).setFriction(.6).setCollisionGroups(grp(GR.it,ALL)),cart.b);it.cs.push(c);this.by.set(c.handle,it)}}
 unweld(it,cart,moving){for(const c of it.cs){this.by.delete(c.handle);this.w.removeCollider(c,true)}const w=this.world(it.rel,cart);it.p=w.p;it.q=w.q;it.st=0;it.rel=null;it.cs=[];this.items.delete(it.i);this.add(it,moving);if(moving)it.b.wakeUp();it.hg=undefined}
 world(rel,cart){const p=cart.b.translation(),q=cart.b.rotation(),v=qr(q,rel.p);return{p:{x:p.x+v.x,y:p.y+v.y,z:p.z+v.z},q:qm(q,rel.q)}}
 local(it,cart){const p=cart.b.translation(),q=qi(cart.b.rotation()),a=it.b.translation();return{p:qr(q,{x:a.x-p.x,y:a.y-p.y,z:a.z-p.z}),q:qm(q,it.b.rotation())}}
 // what is under the cross in the middle
 look(o,d,far,no){const h=this.w.castRayAndGetNormal(new R.Ray(o,d),far,true,undefined,undefined,this.body,undefined,no?c=>!no.has(this.by.get(c.handle)):undefined);if(!h)return null;return{t:h.timeOfImpact,n:h.normal,it:this.by.get(h.collider.handle)||null}}
 // is anything solid in the way (walls and furniture only)
 clear(ax,ay,az,bx,by,bz){const x=bx-ax,y=by-ay,z=bz-az,l=Math.hypot(x,y,z);if(l<.05)return true;return!this.w.castRay(new R.Ray({x:ax,y:ay,z:az},{x:x/l,y:y/l,z:z/l}),l-.04,true,undefined,grp(ALL,GR.fix))}
 // is there something solid just over your head
 cover(x,y,z){return!!this.w.castRay(new R.Ray({x,y:y+.22,z},{x:0,y:1,z:0}),1.12,true,undefined,grp(ALL,GR.fix))}
 // ---- you
 crouch(on){if(this.low===on)return true;if(!on){const p=this.man.translation(),h=this.w.castShape(p,{x:0,y:0,z:0,w:1},{x:0,y:1,z:0},new R.Ball(.22),0,.90,true,undefined,grp(ALL,GR.fix|GR.it));if(h)return false}this.low=on;const f=this.feet();this.body.setShape(on?new R.Capsule(.06,.27):new R.Capsule(.48,.27));this.put(f.x,f.y,f.z);return true}
 get half(){return this.low?.33:.75}
 feet(){const p=this.man.translation();return{x:p.x,y:p.y-this.half-.02,z:p.z}}
 put(x,y,z){const t={x,y:y+this.half+.02,z};this.man.setTranslation(t,true);this.man.setNextKinematicTranslation(t)}
 walk(dx,dy,dz,no){this.cc.computeColliderMovement(this.body,{x:dx,y:dy,z:dz},undefined,grp(ALL,GR.fix|GR.it|GR.cart),no?c=>!no.has(this.by.get(c.handle)):undefined);const m=this.cc.computedMovement(),p=this.man.translation(),t={x:p.x+m.x,y:p.y+m.y,z:p.z+m.z};this.man.setTranslation(t,true);this.on=this.cc.computedGrounded();this.bump=null;for(let i=0;i<this.cc.numComputedCollisions();i++){const c=this.cc.computedCollision(i),it=c?.collider&&this.by.get(c.collider.handle);if(it)this.bump=it}return m}
 // one pull on one spot of something. T: where the spot should be. s: how strong. all: how many are pulling
 pull(it,a,T,s,all,want){const b=it.b,m=it.lite??LOOT[it.k].m,p=b.translation(),q=b.rotation(),r=qr(q,a),x={x:p.x+r.x,y:p.y+r.y,z:p.z+r.z},v=b.linvel(),w=b.angvel(),c=b.worldCom(),d={x:x.x-c.x,y:x.y-c.y,z:x.z-c.z},vx=v.x+.25*(w.y*d.z-w.z*d.y),vy=v.y+.25*(w.z*d.x-w.x*d.z),vz=v.z+.25*(w.x*d.y-w.y*d.x),hv=cl((m-2)/9,0,1),k=(74-34*hv)*m/all,cd=(14.5-3.5*hv)*m/all;let fx=(T.x-x.x)*k-vx*cd,fy=(T.y-x.y)*k-vy*cd+m*GRAV/all*cl((T.y-x.y)*6+1,0,1.0),fz=(T.z-x.z)*k-vz*cd;const M=ARM*s,l=Math.hypot(fx,fy,fz);if(l>M){const g=M/l;fx*=g;fy*=g;fz*=g}b.applyImpulseAtPoint({x:fx*STEP,y:fy*STEP,z:fz*STEP},x,true);
  // your wrist: tries to keep it the way up you're holding it, but only as hard as it can
  {const u=b.angvel(),D=LOOT[it.k].s;let ax=0,ay=0,az=0,f=1-Math.exp(-3.5*STEP);if(want){const e=qm(want,qi(q)),n=e.w<0?-1:1,ang=2*Math.acos(cl(e.w*n,-1,1)),sn=Math.sqrt(Math.max(1e-6,1-e.w*e.w)),g=Math.min(8,ang*9)*n/sn;ax=e.x*g;ay=e.y*g;az=e.z*g;f=.30}let dx=(ax-u.x)*f,dy=(ay-u.y)*f,dz=(az-u.z)*f;const g=Math.hypot(dx,dy,dz);if(g>1e-5){const o=qr(qi(q),{x:dx/g,y:dy/g,z:dz/g}),I=m/12*((D[1]**2+D[2]**2)*o.x*o.x+(D[0]**2+D[2]**2)*o.y*o.y+(D[0]**2+D[1]**2)*o.z*o.z)+.003,L=ARM*s*.16/all*STEP/I,c=want&&g>L?L/g:1;b.setAngvel({x:u.x+dx*c,y:u.y+dy*c,z:u.z+dz*c},true)}}
  return Math.min(1,l/M)}
 // the cart is steered rather than hung on to
 steer(it,T,yaw,s,all,kg=0){const b=it.b,p=b.translation(),v=b.linvel(),dx=T.x-p.x,dz=T.z-p.z,l=Math.hypot(dx,dz),ld=1+kg/38/Math.max(1,s),sp=Math.min(5.2,l*7.5)/Math.max(l,.001),k=1-Math.pow(1-.17/ld,1/all);b.setLinvel({x:v.x+(dx*sp-v.x)*k,y:v.y,z:v.z+(dz*sp-v.z)*k},true);const q=b.rotation();let a=yaw-Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x));a=Math.atan2(Math.sin(a),Math.cos(a));const w=b.angvel();b.setAngvel({x:0,y:w.y+(cl(a*7.5,-4.2,4.2)-w.y)*(1-Math.pow(1-.19/ld,1/all)),z:0},true)}
 // each step: before() lets the game add its pulls, then what was knocked is worked out
 step(dt,before){this.acc=Math.min(.12,this.acc+dt);let n=0;while(this.acc>=STEP&&n<6){this.acc-=STEP;n++;before?.(STEP);const L=[];for(const it of this.items.values())if(it.dyn&&it.b&&!it.cart&&!it.b.isSleeping())L.push([it,it.b.linvel(),it.b.angvel()]);this.w.step();for(const[it,v,o]of L){const u=it.b.linvel(),w=it.b.angvel(),D=LOOT[it.k].s,dv=Math.hypot(u.x-v.x,u.y-v.y+GRAV*STEP,u.z-v.z)+.22*Math.max(...D)*Math.hypot(w.x-o.x,w.y-o.y,w.z-o.z);if(dv>.9)it.hit=Math.max(it.hit||0,dv)}}return n}
 lite(it,on){if(!it.b)return;const D=LOOT[it.k];it.lite=on?D.m*.30:undefined;it.b.setGravityScale(on?.30:1,true)}
 fling(it,v,w){it.b.wakeUp();it.b.setLinvel(v,true);if(w)it.b.setAngvel(w,true)}
 bin(){this.w.free();this.w=null}
}
