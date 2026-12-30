// The other players, as the four soldiers: who they are, how they hold a gun, go down and get back up.
import * as THREE from 'three';
import {Body,shapes,lowQ} from './zombody.js';import {metal,gunModel,dressGun,GK,GUNS,bowPose,BOW} from './zomgun.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),a1=V(),a2=V(),a3=V(),a4=V(),q1=Qn(),q2=Qn(),E=new THREE.Euler(0,0,0,'YXZ');
export const WHO=[{n:'Sarge',cloth:'#4a5238',glove:'#2b2620',c:'#9fc46a'},{n:'Doc',cloth:'#4b4f55',glove:'#5a1c1c',c:'#e0786a'},{n:'Digger',cloth:'#5c4c34',glove:'#26241f',c:'#e2b45c'},{n:'Sparks',cloth:'#34424f',glove:'#1e2226',c:'#6fb4e6'}];
export class Soldier extends Body{
 constructor(J,w=0){swapHands(J);super('punter',J,{bare:1});this.w=w;this.g.scale.setScalar(this.h=1.04);const W=WHO[w%4];this.mat=metal({cloth:W.cloth,glove:W.glove});this.mat.side=THREE.DoubleSide;this.g.updateMatrixWorld(true);this.sk=new THREE.Skeleton(this.bones);this.ms=[J.g[lowQ.v?'bl':'b'],J.g['h'+w%4]].map(g=>{const m=new THREE.SkinnedMesh(g,this.mat);m.bind(this.sk,this.g.matrixWorld);m.frustumCulled=false;m.castShadow=m.receiveShadow=!lowQ.v;this.g.add(m);return m});this.guns={};this.gk=null;this.rc=0;this.down=0;this.pit=0}
 gun(k,top){if(top&&this.guns[k]?.children[0]&&!this.guns[k].dr){const q=this.guns[k];q.dr=1;dressGun(q.children[0],k,this.mat)}const at=this.guns[k]?.children[0]?.att;if(at)at.visible=!!top;if(this.gk===k)return;this.gk=k;for(const q in this.guns)this.guns[q].visible=q===k;if(!this.guns[k]){this.guns[k]=new THREE.Group();this.g.add(this.guns[k]);gunModel(k,this.mat).then(g=>this.guns[k].add(g))}}
 dispose(){this.g.removeFromParent();this.sk.dispose();this.mat.dispose()}
 shot(){this.rc=1;this.hot=.9}
 // the hand's own frame when the arm hangs: which way the knuckles point, which way the palm faces, which side the thumb is
 rest(i){const c=this.rs??={};if(c[i])return c[i];const B=this.B[i+2],D=V().copy(B.t).sub(B.h).normalize(),P=V(0,0,1).addScaledVector(D,-D.z).normalize(),T=V().crossVectors(D,P),m=new THREE.Matrix4().makeBasis(D,P,T);return c[i]={D,P,T,m:m.clone().transpose()}}
 // put a hand round something. at: the middle of what it holds; kn: where the knuckles point; pa: where the palm faces; pole: where the elbow goes
 arm(i,at,kn,pa,pole){const{B,P,Q}=this,l1=B[i].len,l2=B[i+1].len,h=P[i],R=this.rest(i),D=V().copy(kn).normalize(),N=V().copy(pa).addScaledVector(D,-D.dot(pa)).normalize(),T=V().crossVectors(D,N);
  const wr=V().copy(at).addScaledVector(D,-.096).addScaledVector(N,-.032),d=a2.copy(wr).sub(h),L=cl(d.length(),.10,(l1+l2)*.995);d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),pp=a3.copy(pole).addScaledVector(d,-pole.dot(d)).normalize(),el=V().copy(h).addScaledVector(d,a).addScaledVector(pp,hh);wr.copy(h).addScaledVector(d,L);
  const aim=(j,from,to)=>{a1.copy(B[j].t).sub(B[j].h).normalize();a4.copy(to).sub(from).normalize();Q[j].setFromUnitVectors(a1,a4)};aim(i,h,el);P[i+1].copy(el);aim(i+1,el,wr);P[i+2].copy(wr);
  Q[i+2].setFromRotationMatrix(m4.makeBasis(D,N,T).multiply(R.m));
  // the forearm turns with the hand, half way, the way the two bones in it do
  const ax=V().copy(wr).sub(el).normalize(),u=V().copy(R.P).applyQuaternion(Q[i+1]),w=V().copy(R.P).applyQuaternion(Q[i+2]);u.addScaledVector(ax,-u.dot(ax)).normalize();w.addScaledVector(ax,-w.dot(ax)).normalize();const tw=Math.atan2(V().crossVectors(u,w).dot(ax),u.dot(w));Q[i+1].premultiply(q1.setFromAxisAngle(ax,cl(tw,-2.4,2.4)*.55));Q[i].premultiply(q2.setFromAxisAngle(a4.copy(el).sub(h).normalize(),cl(tw,-1.6,1.6)*.12))}
 // turn everything above the belt: y round, x forward and back
 bend(y,x,z=0){const{P,Q}=this,c=V().copy(P[1]),q=Qn().setFromEuler(E.set(x,y,z));for(const i of[1,2,3,4,5,6,9]){P[i].sub(c).applyQuaternion(q).add(c);Q[i].premultiply(q)}}
 // turn the head on its own
 nod(y,x,z=0){const{P,Q}=this,c=V().copy(P[4]),q=Qn().setFromEuler(E.set(x,y,z));for(const i of[4,5]){P[i].sub(c).applyQuaternion(q).add(c);Q[i].premultiply(q)}}
 // o: v speed, dir which way they are going against the way they face, pit up or down, ads, cr crouch, air, down, reload 0..1, draw
 step(d,o){const ez=(k,to,r)=>this[k]=(this[k]??to)+(to-(this[k]??to))*(1-Math.exp(-d*r));ez('down',o.down?1:0,5);this.rc=Math.max(0,this.rc-d*7);this.hot=Math.max(0,(this.hot||0)-d);ez('pit',o.pit||0,16);const dn=this.down,k1=this.gk||'pistol',D=GUNS[k1],k=D.hold3||D.like||k1,H=HOLD[k]||HOLD.smg,sm=!!H.sm,bow=k==='bow',G=this.guns[k1],v=o.v||0;
  const cr=ez('cr_',(o.cr||0)*(dn>.5?0:1),9),air=ez('air_',o.air?1:0,14),dw=bow?cl(o.draw||0):0,R=this.run*(1-dn)*(1-cr);const Dx=ez('dx',v>.25?(o.dir?.[0]??0):0,9),Dz=ez('dz',v>.25?(o.dir?.[1]??1):1,9);
  // going sideways the hips half follow; running, the whole of them leans the way it is speeding up
  const vx=Dx*v,vz=Dz*v,ax=ez('ax',(vx-(this.ox??vx))/Math.max(d,.004),7),az=ez('az',(vz-(this.oz??vz))/Math.max(d,.004),7);this.ox=vx;this.oz=vz;const tu=ez('tu',cl((o.turn||0)*v*.05,-.25,.25),7);const hip=Math.atan2(Dx,Math.abs(Dz)+.35)*.55*(Dz<-.2?-1:1)*cl(v/1.2);
  this.gait.hunch=.07+.05*cl(v/3)+.14*cr;this.gait.st=.74*(1-.25*cr);this.pose(d,{v:v*(dn>.5?1:1),dir:[Dx,Dz],hip:hip*(1-dn),crawl:dn>.5,reach:0,look:dn>.5?-.5:0,yaw:0,cr,air,sta:1-dn});const{P}=this;
  const aim=ez('aim',o.ads||this.hot>0||dw>.05?1:0,o.ads||this.hot>0||dw>.05?14:4)*(1-R),re=o.reload?Math.sin(cl(o.reload)*Math.PI):0,pit=this.pit,up=1-dn;
  if(up>.02){const st=mix(H.yaw,H.yawA??H.yaw,bow?dw:aim)*(1-R*.75);this.bend((st+hip*.35)*up,(-pit*.42*(1-R)+cl(az*.012,-.10,.14)+.10*R)*up,(cl(-ax*.012,-.12,.12)-tu)*up);this.nod(-(st+hip*.35)*.92*up,(-pit*.45+(sm?0:.10*aim))*up,(H.tilt||0)*aim*up+tu*.6)}
  // where the gun is: carried low and easy, brought up to the eye, or slung across the body at a run
  const sh=V().copy(P[9]).lerp(P[6],.5),bob=S(this.ph*2)*.008*cl(v/2),sw=S(this.ph)*.014*cl(v/2);const A=H.aim,L=H.low,N=H.run,gp=V(mix(mix(L[0],A[0],aim),N[0],R),mix(mix(L[1],A[1],aim),N[1],R),mix(mix(L[2],A[2],aim),N[2],R));
  const rx=mix(mix(L[3],0,aim),N[3],R),ry=mix(mix(L[4],0,aim),N[4],R),rz=mix(mix(L[5]||0,H.cant||0,aim),N[5]||0,R);gp.x+=sw+(R>.02?S(this.ph)*.05*R:0);gp.y+=bob+(R>.02?Math.abs(C(this.ph))*.03*R:0)-re*.09;gp.z-=this.rc*(sm?.035:.05)+re*(sm?.12:.05);
  const px=Qn().setFromEuler(E.set(-pit*(1-R),0,0));gp.applyQuaternion(px);const base=V(sh.x*.35,sh.y,sh.z*.5);gp.add(base);
  const gq=Qn().setFromEuler(E.set(-pit*(1-R)+rx+this.rc*(sm?-.20:-.08)+re*(sm?-.5:-.30),ry,0)).multiply(FLIP).multiply(q1.setFromAxisAngle(Z1,rz+re*(sm?.35:.55)));
  if(dn>.02){gp.lerp(a1.set(P[2].x-.10,P[2].y+.12,P[2].z+.45),dn);gq.slerp(q1.setFromEuler(E.set(-pit,0,0)).multiply(FLIP),dn)}
  const pull=BOW.z+.02+.36*dw,off=a=>V(...a).applyQuaternion(gq).add(gp),dir=a=>V(...a).applyQuaternion(gq);
  // right hand on the grip, or on the string
  if(bow)this.arm(9,off([.006,BOW.y,pull+.012]),dir([-.10,.04,-1]),dir([-.95,-.25,-.1]),V(-1,mix(-.6,-.12,dw),-.6));else this.arm(9,off(H.r),dir(H.rk),dir(H.rp),V(...H.re));
  // left hand under the front of it; it goes to the belt and back when they reload
  if(dn<.5||v<.1){const fl=off(H.l),kn=dir(H.lk),pa=dir(H.lp);if(re>0&&!bow){const u=S(cl((o.reload-.12)/.55)*Math.PI);fl.lerp(a1.set(P[0].x+.13,P[0].y+.16,P[0].z+.19),u*.9);kn.lerp(a4.set(-.35,-.85,.35),u*.8);pa.lerp(a4.set(-.7,.1,-.5),u*.8)}this.arm(6,fl,kn,pa,V(...H.le))}
  if(G){G.position.copy(gp);G.quaternion.copy(gq);const m=bow&&G.children[0];if(m?.p?.str)bowPose(m,pull,0,dw,!(re>0)&&this.rc<.2,G)}this.put()}
}
const m4=new THREE.Matrix4(),Z1=V(0,0,1),S=Math.sin,C=Math.cos,FLIP=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
// how each sort of gun is held, seen from outside. aim, low, run: where it is from the middle of the shoulders (left, up, out) and how it is tipped (down, round, over).
// r and l: what each palm closes on, in the gun's own space, then where the knuckles point, the palm faces and the elbow goes. yaw: how far side-on they stand
const HOLD={
 pistol:{sm:1,yaw:-.10,yawA:-.04,aim:[0,.200,.615],low:[-.015,.010,.500,.34,-.05],run:[-.02,-.07,.30,.85,.35],r:[.0,-.048,.040],rk:[0,-.26,-1],rp:[-1,0,-.18],re:[-.62,-1.2,-.1],l:[-.004,-.060,.014],lk:[.30,-.42,-1],lp:[1,.05,.12],le:[.62,-1.2,-.1]},
 shotgun:{yaw:-.42,yawA:-.58,tilt:.10,cant:0,aim:[-.085,.170,.345],low:[-.075,-.005,.300,.34,.30,.12],run:[-.02,-.10,.26,-.42,.95,.2],r:[.0,-.040,.128],rk:[0,-.50,-1],rp:[-1,.0,-.1],re:[-1,-.75,-.25],l:[0,-.036,-.215],lk:[.62,.30,-.85],lp:[-.35,1,.10],le:[.45,-1,.1]},
 smg:{yaw:-.36,yawA:-.50,tilt:.08,aim:[-.075,.165,.320],low:[-.065,-.010,.290,.36,.28,.12],run:[-.02,-.10,.25,-.38,.95,.2],r:[.0,-.070,.092],rk:[0,-.22,-1],rp:[-1,0,-.1],re:[-1,-.85,-.25],l:[0,-.036,-.160],lk:[.62,.30,-.85],lp:[-.35,1,.10],le:[.45,-1,.1]},
 rifle:{yaw:-.44,yawA:-.60,tilt:.12,aim:[-.085,.165,.340],low:[-.075,-.005,.300,.34,.30,.12],run:[-.02,-.10,.26,-.42,.95,.2],r:[.0,-.040,.128],rk:[0,-.50,-1],rp:[-1,0,-.1],re:[-1,-.75,-.25],l:[0,-.034,-.200],lk:[.62,.30,-.85],lp:[-.35,1,.10],le:[.45,-1,.1]},
 // side on, the bow arm out straight with the palm to whatever is in front, the other hand back to the jaw
 bow:{yaw:-.55,yawA:-1.05,tilt:.04,cant:-.16,aim:[.030,.165,.665],low:[.12,-.10,.44,.20,.32,.35],run:[.06,-.12,.30,.35,.75,.5],r:[0,0,0],rk:[0,0,-1],rp:[-1,0,0],re:[-1,0,-.4],l:[0,0,0],lk:[.34,.12,-1],lp:[.86,.12,-.35],le:[.7,-.85,.1]}};


// the hands came out of the workshop on the wrong wrists, thumbs in when the palm faces front: turn each one over, thumb to little finger
function swapHands(J){if(J.swapped)return;J.swapped=1;const H=J.b.map(b=>[V(b[2],b[3],b[4]),V(b[5],b[6],b[7])]);for(const n of['b','bl']){const g=J.g[n];if(!g)continue;const P=g.attributes.position,N=g.attributes.normal,A=g.attributes.aC,I=g.index.array,f=new Uint8Array(P.count);for(const i of[8,11]){const[h,t]=H[i],D=t.clone().sub(h).normalize(),a=V().crossVectors(D,V(0,0,1)).normalize(),p=V(),q=V();for(let k=0;k<P.count;k++){if(Math.floor(A.getZ(k)*255/8+.5)!==6)continue;p.fromBufferAttribute(P,k).sub(h);const l=p.dot(D);if(l<-.075||l>.24||q.copy(p).addScaledVector(D,-l).length()>.11)continue;const s=-2*p.dot(a);P.setXYZ(k,P.getX(k)+a.x*s,P.getY(k)+a.y*s,P.getZ(k)+a.z*s);q.fromBufferAttribute(N,k);q.addScaledVector(a,-2*q.dot(a));N.setXYZ(k,q.x,q.y,q.z);f[k]=1}}for(let k=0;k<I.length;k+=3)if(f[I[k]]&&f[I[k+1]]&&f[I[k+2]]){const q=I[k+1];I[k+1]=I[k+2];I[k+2]=q}}}
