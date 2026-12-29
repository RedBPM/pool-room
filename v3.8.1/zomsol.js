// The other players, as the four soldiers: who they are, how they hold a gun, go down and get back up.
import * as THREE from 'three';
import {Body,shapes,lowQ} from './zombody.js';import {metal,gunModel,GK,GUNS} from './zomgun.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),a1=V(),a2=V(),a3=V(),a4=V(),q1=Qn(),q2=Qn(),E=new THREE.Euler(0,0,0,'YXZ');
export const WHO=[{n:'Sarge',cloth:'#4a5238',glove:'#2b2620',c:'#9fc46a'},{n:'Doc',cloth:'#4b4f55',glove:'#5a1c1c',c:'#e0786a'},{n:'Digger',cloth:'#5c4c34',glove:'#26241f',c:'#e2b45c'},{n:'Sparks',cloth:'#34424f',glove:'#1e2226',c:'#6fb4e6'}];
export class Soldier extends Body{
 constructor(J,w=0){super('punter',J,{bare:1});this.w=w;this.g.scale.setScalar(this.h=1.04);const W=WHO[w%4];this.mat=metal({cloth:W.cloth,glove:W.glove});this.mat.side=THREE.DoubleSide;this.g.updateMatrixWorld(true);this.sk=new THREE.Skeleton(this.bones);this.ms=[J.g[lowQ.v?'bl':'b'],J.g['h'+w%4]].map(g=>{const m=new THREE.SkinnedMesh(g,this.mat);m.bind(this.sk,this.g.matrixWorld);m.frustumCulled=false;m.castShadow=m.receiveShadow=!lowQ.v;this.g.add(m);return m});this.guns={};this.gk=null;this.rc=0;this.down=0;this.pit=0}
 gun(k){if(this.gk===k)return;this.gk=k;for(const q in this.guns)this.guns[q].visible=q===k;if(!this.guns[k]){this.guns[k]=new THREE.Group();this.g.add(this.guns[k]);gunModel(k,this.mat).then(g=>this.guns[k].add(g))}}
 dispose(){this.g.removeFromParent();this.sk.dispose();this.mat.dispose()}
 shot(){this.rc=1}
 arm(i,to,s,out){const{B,P,Q}=this,l1=B[i].len,l2=B[i+1].len,h=P[i],d=a2.copy(to).sub(h),L=cl(d.length(),.08,(l1+l2)*.995);d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-a*a)),p=a3.set(s*out,-1,-.1);p.addScaledVector(d,-p.dot(d)).normalize();const el=V().copy(h).addScaledVector(d,a).addScaledVector(p,hh),wr=V().copy(h).addScaledVector(d,L);const f=(j,from,t)=>{a1.copy(B[j].t).sub(B[j].h).normalize();a4.copy(t).sub(from).normalize();Q[j].setFromUnitVectors(a1,a4)};f(i,h,el);P[i+1].copy(el);f(i+1,el,wr);P[i+2].copy(wr);Q[i+2].copy(Q[i+1])}
 // o: v speed, pit where they look up or down, run, down, reload 0..1
 step(d,o){this.down+=((o.down?1:0)-this.down)*(1-Math.exp(-d*5));this.rc=Math.max(0,this.rc-d*7);this.pit+=((o.pit||0)-this.pit)*(1-Math.exp(-d*16));const dn=this.down,pit=this.pit;this.pose(d,{v:o.v,crawl:dn>.5,reach:0,look:-pit*.6+(dn>.5?-.5:0)});const{P,Q}=this;
  const R=this.run*(1-dn),k1=this.gk||'pistol',k=GUNS[k1].like||{revolver:'pistol',double:'shotgun'}[k1]||k1,sm=k==='pistol',G=this.guns[k1];const c=P[2],sh=a1.copy(P[9]).lerp(P[6],sm?.5:.18);const gp=V(sh.x,sh.y+(sm?.05:.03)-R*.10,sh.z+(sm?.42:.30)-R*.10-this.rc*.045);const re=o.reload?Math.sin(cl(o.reload)*Math.PI):0;gp.y-=re*.10;
  E.set(pit*-1*(1-R)+R*-.35-this.rc*.10+re*.35,Math.PI+(R*.75),R*.35-re*.35);const gq=Qn().setFromEuler(E);gp.y+=Math.sin(pit)*.22*(1-R);gp.z-=Math.abs(Math.sin(pit))*.08;if(dn>.2){gp.set(P[2].x-.10,P[2].y+.12,P[2].z+.45)}
  const off=(x,y,z)=>V(x,y,z).applyQuaternion(gq).add(gp);const gr={pistol:[0,-.07,.09],shotgun:[0,-.07,.17],smg:[0,-.09,.13],rifle:[0,-.06,.17]}[k],fo={pistol:[-.01,-.09,.085],shotgun:[0,-.05,-.22],smg:[0,-.05,-.12],rifle:[0,-.05,-.17]}[k];const fl=off(...fo);if(re>0)fl.y-=re*.14*Math.abs(Math.sin(o.reload*9));this.arm(9,off(...gr),-1,.55);if(dn<.5||o.v<.1)this.arm(6,fl,1,.55);
  if(G){G.position.copy(gp);G.quaternion.copy(gq)}this.put()}
}
export const solShapes=()=>shapes('sol').catch(()=>null);
