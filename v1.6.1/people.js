// The people in the room: what they can look like (the creator's choices) and how they stand, walk, sit and get down on a shot.
import * as THREE from 'three';
import {cueMesh} from './cues.js';
import {slopeY} from './room.js';
import {Q,dress} from './quality.js';
import {assemble,scrap} from './body.js';
// ---- choices. The order matters: a saved person stores positions in these lists, so only ever add to the end.
export const SKINS=[['c',null,0,0,'#f0c3a2'],['c','#ffece6',0,0,'#efb9a0'],['c','#f0dcc6',0,0,'#dcae88'],['s',null,0,.6,'#e0b48c'],['c','#d9b893',0,0,'#c4966c'],['s','#c39a76',.2,.3,'#a87750'],['c','#a8795a',.4,0,'#8a5a3c'],['f',null,.8,0,'#5e3c28']];
export const HAIRC=['#241d1a','#33211a','#54361f','#7a5230','#a87b45','#cfa668','#e6cf9c','#8f3f1d','#b85a26','#5c5a58','#9b9894','#e4e1da','#27406f','#8a2457'];
export const EYES=['brown','brownlight','blue','lightblue','deepblue','green','bluegreen','grey'];
export const EYEC=['#4a2a18','#7a5028','#3f6f9c','#7fa9c4','#2c4a86','#4f7a45','#4f8580','#7c8790'];
export const HAIRS=[['Bald',null],['Shaved',null],['Short','short1'],['Side fringe','short2'],['Neat','short3'],['Cropped','short4'],['Thick','crop'],['Choppy','quiff'],['Messy','messy'],['Afro','afro'],['Side bob','bob'],['Long','long'],['Ponytail','pony'],['Bun','bun'],['Straight bob','blunt']];
export const BEARDS=[['Clean shaven'],['Stubble',['s_stub','grain','fuzz']],['Boxed beard',['beardfull','beardfull','hair']],['Long beard',['beardbig','beardbig','hair'],['tache','tache','hair']],['Scruffy beard',['scruffy','scruffy','hair']],['Moustache',['tache','tache','hair']],['Long wavy beard',['wavy','wavy','hair']],['Handlebar moustache',['handle','handle','hair']]];
export const GLASSES=[['None'],['Black frames','gblack'],['Metal','gmetal'],['Round','ground'],['Small','gsmall']];
export const HATS=[['None'],['Baseball cap','cap'],['Flat cap','flatcap'],['Trilby','fedora'],['Santa hat','santa']];
// name, part, sleeves, colours can be changed, picture to use when a colour is picked
export const TOPS=[['T-shirt','tee','short',1],['Fitted tee','teef','short',1],['Polo shirt','polo','short',1],['Long sleeves','longtee','long',1],['Jumper','sweater','long',1],['Striped shirt','stripe','long',0],['Denim shirt','denim','long',0],['Jacket','jacket','long',2,'jacketg'],['Suit and tie','suit','long',0],['Dinner jacket','dinner','long',0]];
export const LEGS=[['Jeans','jeans',2,'jeansg'],['Chinos','chinos',1],['Smart trousers','smart',1],['Shorts','shorts',2,'jeansg','jeans']];
export const SHOES=[['Brown leather','brogue'],['Black leather','black'],['White trainers','white'],['Blue trainers','blue'],['Ankle boots','boots']];
export const CLOTHC=['#f2efe8','#b9b7b2','#6d6d70','#2c2c30','#7d1f1f','#c4392f','#d9772b','#e0b73c','#2f6b3b','#5f7a4a','#1f7f86','#6fa7d6','#2c55a0','#1f2a4d','#5b3a86','#c56a92','#6b4a30','#c2a578'];
export const FACE=[['Face','Narrow','Round'],['Nose size','Small','Big'],['Nose length','Short','Long'],['Jaw','Narrow','Wide'],['Chin','Soft','Strong'],['Eyes','Small','Big'],['Mouth','Small','Full'],['Ears','Small','Big'],['Brow','Light','Heavy']];
const L={skin:SKINS.length,eye:EYES.length,hair:HAIRS.length,hc:HAIRC.length,beard:BEARDS.length,gl:GLASSES.length,hat:HATS.length,hatc:CLOTHC.length,top:TOPS.length,tc:CLOTHC.length+1,leg:LEGS.length,lc:CLOTHC.length+1,shoe:SHOES.length};
export const defLook=()=>({v:3,bv:3,fem:0,skin:0,eye:2,hair:2,hc:2,beard:0,gl:0,hat:0,hatc:3,top:0,tc:13,leg:0,lc:0,shoe:2,build:0,mus:0,tall:0,age:2,f:[0,0,0,0,0,0,0,0,0]});
const mk=o=>({...defLook(),...o});
export const PRESETS=[['Easy-going',mk({hair:3,beard:1})],['The sharp one',mk({hair:4,hc:0,top:5,leg:2,lc:4,shoe:1,build:-1,f:[-2,0,1,1,2,0,0,0,1],eye:0})],['Big lad',mk({hair:5,hc:3,beard:2,build:4,mus:2,top:2,tc:9,f:[4,2,0,3,0,-1,0,1,2],age:4})],['The old hand',mk({hair:2,hc:10,age:9,gl:2,build:2,top:4,tc:9,leg:1,lc:18,shoe:0,beard:0,f:[1,3,2,0,0,-1,0,3,1]})],['Silver fox',mk({hair:3,hc:11,age:7,beard:2,top:6,leg:0,lc:4,shoe:4,f:[-1,1,0,2,2,0,0,0,1]})],['Skinny',mk({hair:8,hc:7,build:-4,tall:3,top:3,tc:5,f:[-4,1,2,-2,0,1,0,2,0],eye:5})],['Shaved head',mk({hair:1,hc:2,beard:3,age:5,build:2,mus:2,top:0,tc:4,leg:0,lc:4,shoe:4,f:[2,1,0,2,1,0,0,0,2]})],['The landlady',mk({fem:1,hair:14,hc:3,age:5,tall:-2,top:4,tc:16,leg:1,lc:4,shoe:4,eye:2})],['The young one',mk({fem:1,hair:12,hc:5,age:1,tall:-1,top:1,tc:12,leg:0,shoe:2,eye:3})]];
export function cleanLook(l){const d=defLook();if(!l||typeof l!=='object')return d;const n=(v,m,q=0)=>Number.isInteger(v)&&v>=0&&v<m?v:q,r=(v,a,b)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):0;
 if(l.v!==3){ // somebody made before v0.3
  return mk({skin:[0,2,4,6,7][n(l.skin,5)],hc:[0,2,3,4,7,10,11][n(l.hair,7)],hair:[2,3,8,11,1][n(l.style,5)],beard:[0,1,2][n(l.beard,3)],gl:l.glasses?1:0,tc:[9,6,13,4,1,7,15,11][n(l.shirt,8)]})}
 const o={v:3,bv:3,fem:l.fem?1:0};if(l.bv===2)l={...l,beard:[0,1,2,3,4,2,5][l.beard]??0};else if(l.bv!==3)l={...l,beard:[0,1,1,2,2,5,5,2,4,3][l.beard]??0};for(const k in L)o[k]=n(l[k],L[k],d[k]);o.build=r(l.build,-5,5);o.mus=r(l.mus,0,5);o.tall=r(l.tall,-5,5);o.age=n(l.age,11,2);o.f=d.f.map((_,i)=>r(Array.isArray(l.f)?l.f[i]:0,-5,5));return o}
// turn the choices into a list of parts, colours and shape weights
export function recipe(l){const M=Array(17).fill(0),sk=SKINS[l.skin],age=l.age/10;M[l.build>0?0:1]=Math.abs(l.build)/5*(l.build>0?.95:.9);M[2]=l.mus/5*.9;M[3]=Math.max(0,(l.age-3)/7)*.95;M[4]=l.fem?1:0;M[5]=sk[2]*.8;M[6]=sk[3];l.f.forEach((v,i)=>M[7+i]=v/5*[.9,.9,.9,.95,.9,.8,.8,.8,.9][i]);M[16]=.9;
 const hc=HAIRC[l.hc],parts=[],T=TOPS[l.top],G=LEGS[l.leg],hair=HAIRS[l.hair],hat=HATS[l.hat][1],grey=l.age>7&&l.hc<9?new THREE.Color(hc).lerp(new THREE.Color('#8f8a84'),.25).getStyle():hc,paint=[];
 const a=l.age<4?'y':l.age<7?'m':'o';
 if(l.hair>0)paint.push({id:'m_scalp',c:hc,a:l.hair===1?.55:.9});const B=l.beard;
 const bC=new THREE.Color(grey),bl=bC.r*.3+bC.g*.6+bC.b*.1;
 if(hair[1]){const top={cap:[8.62],flatcap:[8.78],fedora:[8.62],santa:[8.55]}[hat];parts.push({id:hair[1],tex:hair[1],color:grey,kind:'hair',clip:top&&((x,y,z)=>y*10>top[0])})}
 const br=l.fem?'brow6':l.f[8]>1?'brow10':'brow1';parts.push({id:br,tex:br,color:grey,kind:'brow'});if(l.fem&&Q.level!=='low')parts.push({id:'lash',tex:'lash',color:'#fff',kind:'brow'});
 for(const q of BEARDS[B].slice(1))parts.push({id:q[0],tex:q[1],color:q[2]==='fuzz'?bC.clone().lerp(new THREE.Color(sk[4]),.25).getStyle():grey,kind:q[2]});if(l.gl)parts.push({id:GLASSES[l.gl][1],tex:GLASSES[l.gl][1],kind:'lens',rough:.3});if(hat)parts.push({id:hat,tex:hat,color:l.hat<3?CLOTHC[l.hatc]:'#fff',kind:'cloth'});
 const cl=(I,ci,ch,alt)=>ch===1?{tex:I,color:CLOTHC[Math.max(0,ci-1)]}:ch===2&&ci>0?{tex:alt,color:CLOTHC[ci-1]}:{tex:I,color:'#fff'};
 const g=cl(G[4]||G[1],l.lc,G[2],G[3]);if(G[2]===1&&l.lc===0)g.color='#8d8a80';parts.push({id:G[1],...g,kind:'cloth',off:2,tuck:1});const t=cl(T[1],l.tc,T[3],T[4]);if(T[3]===1&&l.tc===0)t.color='#f2efe8';parts.push({id:T[1],...t,kind:'cloth',top:1});parts.push({id:SHOES[l.shoe][1],tex:SHOES[l.shoe][1],kind:'cloth',rough:.55});
 return{w:M,s:(l.fem?1.0:1.02)*(1+l.tall*.016),skin:`skin_${l.fem?'f':'m'}${sk[0]}${a}`,tone:sk[1],paint,regs:[0,3,5,...(T[2]==='short'?[1,2]:[]),...(l.leg===3?[4]:[])],eye:'eye_'+EYES[l.eye],hat:!!hat,parts}}
// ---- posing
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QN=()=>new THREE.Quaternion(),UP=V(0,1,0),X1=V(1,0,0),_m=new THREE.Matrix4(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);
const rot=(ax,a)=>QN().setFromAxisAngle(ax,a),eul=(x,y,z=0)=>rot(X1,x).multiply(rot(UP,y)).multiply(rot(V(0,0,1),z));
function frame(d,p){const x=V().copy(d).normalize(),y=V().copy(p).addScaledVector(x,-p.dot(x));if(y.lengthSq()<1e-8)y.set(x.y,-x.x,.01);y.normalize();const z=V().crossVectors(x,y);return QN().setFromRotationMatrix(_m.makeBasis(x,y,z))}
function joint(a,b,l1,l2,pole){const d=V().copy(b).sub(a);let l=d.length()||.001;const mx=(l1+l2)*.9985;if(l>mx){d.multiplyScalar(mx/l);b.copy(a).add(d);l=mx}const x=(l1*l1-l2*l2+l*l)/(2*l),h=Math.sqrt(Math.max(0,l1*l1-x*x));d.normalize();const p=V().copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return V().copy(a).addScaledVector(d,x).addScaledVector(p,h)}
const REST={l:{},r:{}};
export const EMOTES=[{k:'wave',n:'Wave',i:'👋',d:2.4},{k:'thumbs',n:'Good shot',i:'👍',d:2.2},{k:'clap',n:'Clap',i:'👏',d:2.8},{k:'cheers',n:'Cheers',i:'🍺',d:3.6},{k:'dance',n:'Dance',i:'🕺',d:5},{k:'pump',n:'Get in!',i:'✊',d:2.4},{k:'shrug',n:'Shrug',i:'🤷',d:2.4},{k:'facepalm',n:'Facepalm',i:'🤦',d:2.8}];
function pint(dark){const g=new THREE.Group(),m=(o)=>new THREE.MeshPhongMaterial({shininess:120,specular:'#999',...o}),c=(a,b,h,y,mt)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,20),mt);q.position.y=y;g.add(q)};c(.040,.031,.112,.0,m(dark?{color:'#140a06',emissive:'#0a0402'}:{color:'#e08a08',emissive:'#6a3400'}));c(.0425,.040,.022,.066,m({color:'#fff6e2'}));c(.0435,.0325,.150,.008,m({color:'#ffffff',transparent:true,opacity:.22,depthWrite:false}));return g}
// ---- the cue they carry. Everybody with the same cue shares one mesh
const CUEM=new Map(),TWO=new Set(['clap','pump','shrug','dance']),XA=new THREE.Vector3(1,0,0);
export function carryCue(id){let b=CUEM.get(id);if(!b){b=cueMesh(id,14);CUEM.set(id,b)}const m=new THREE.Mesh(b.geometry,b.material);if(b.userData.ani)m.userData.ani=b.userData.ani;m.castShadow=true;dress(m,Q.level==='low');return m}
export function cube(){const m=new THREE.Mesh(new THREE.BoxGeometry(.022,.022,.022),[0,0,0,0,0,0].map((_,i)=>new THREE.MeshLambertMaterial({color:i===1?'#7fc0f2':'#1d5fa8',emissive:'#123f74'})));m.castShadow=true;return m}
export const CHALK=2.1;
// the shooting stance: how far the body is angled across the cue (ob), hip and chest turn, how far the neck sits left of the cue, chest clearance over a raised cue
const SHOT={ob:-.5,yh:-.35,yc:-.25,nx:.08,cl:.06,px:.3,pz:.6,gm:1.34};
export class Person{
 constructor(look,name){this.g=new THREE.Group();this.look=null;this.name=null;this.pos=V();this.yaw=0;this.tpos=V();this.tyaw=0;this.pitch=0;this.pose='stand';this.seat=null;this.throwing=null;this.ph=0;this.spd=0;this.first=true;this.cue=null;this.ver=0;this.A=null;this.hold=false;this.onready=null;this.seed=Math.random()*9;this.blink=2;
  this.setLook(look);this.setName(name)}
 setLook(l){l=cleanLook(l);const k=JSON.stringify(l)+Q.level;if(k===this.key)return;this.key=k;this.look=l;const v=++this.ver;this.ready=assemble(recipe(l)).then(b=>{if(v!==this.ver||this.gone){scrap(b);return}scrap(this.b);this.b=b;this.g.add(b);this.rig(b.userData);this.moving=true;this.fresh=true;this.poseNow(0);this.onready?.()}).catch(e=>{console.warn('person',e);if(v===this.ver)this.key=null})}
 rig(u){const B=this.B={},R=this.R={};u.bones.forEach((b,i)=>{B[b.name]=b;R[b.name]=u.J[i]});const n=u.bones.length;for(let i=0;i<5;i++){R['tL'+(i+1)]=u.J[n+i];R['tR'+(i+1)]=u.J[n+5+i]}
  const len=(a,b)=>R[a].distanceTo(R[b]),I=q=>q.clone().invert();this.D={};for(const s of['L','R']){const sg=s==='L'?-1:1,d=this.D[s]={ua:len('ua'+s,'fa'+s),fa:len('fa'+s,'hand'+s),th:len('th'+s,'sh'+s),sh:len('sh'+s,'ft'+s)};const back=V(0,0,1),fwd=V(0,0,-1),sub=(a,b)=>V().copy(R[b]).sub(R[a]);
   d.qua=I(frame(sub('ua'+s,'fa'+s),back));d.qfa=I(frame(sub('fa'+s,'hand'+s),back));d.qth=I(frame(sub('th'+s,'sh'+s),fwd));d.qsh=I(frame(sub('sh'+s,'ft'+s),fwd));
   d.fd=sub('hand'+s,'f31'+s).normalize();const ac=sub('f21'+s,'f51'+s);d.pn=V().crossVectors(d.fd,ac).normalize().multiplyScalar(s==='L'?1:-1);const mid=sub('f31'+s,'f33'+s),tip=sub('f31'+s,'t'+s+'3');const bend=tip.addScaledVector(mid,-tip.dot(mid)/mid.lengthSq());if(bend.dot(d.pn)<0)d.pn.multiplyScalar(-1);d.qh=I(frame(d.fd,d.pn));d.ax=[];for(let f=1;f<=5;f++){const dir=sub('f'+f+'1'+s,'f'+f+'2'+s).normalize();d.ax.push(V().crossVectors(dir,f===1?V().copy(ac).multiplyScalar(1).normalize():d.pn).normalize())}}
  this.hipY=R.thL.y;this.sc=this.hipY/.93}
 setCue(id){if(id===this.cid)return;this.cid=id;this.stick?.removeFromParent();this.stick=id?carryCue(id):null;if(this.stick)this.g.add(this.stick)}
 chalk(){if(this.pose==='sit'||this.throwing!=null||!this.stick)return false;this.chk={t:0};if(!this.cb){this.cb=cube();this.g.add(this.cb)}return true}
 free(){this.gone=true;this.g.removeFromParent();scrap(this.b);if(this.tag){this.tag.material.map.dispose();this.tag.material.dispose()}}
 setName(n){if(n===this.name)return;this.name=n;if(this.tag){this.g.remove(this.tag);this.tag.material.map.dispose()}const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.font='600 58px Oswald';const w=Math.min(490,x.measureText(n).width+60);x.fillStyle='rgba(20,9,4,.8)';x.beginPath();x.roundRect(256-w/2,10,w,90,20);x.fill();x.fillStyle='#f8ebcf';x.textAlign='center';x.textBaseline='middle';x.fillText(n,256,58,450);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=this.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.scale.set(.46,.1,1);this.g.add(s)}
 update(dt){const kp=this.first?1:1-Math.exp(-dt*11);const ox=this.pos.x,oz=this.pos.z;this.pos.lerp(this.tpos,kp);let dy=this.tyaw-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*kp;const sp=dt>0?Math.min(2.4,Math.hypot(this.pos.x-ox,this.pos.z-oz)/dt):0;this.spd+=(sp-this.spd)*(1-Math.exp(-dt*10));this.g.position.set(this.pos.x,0,this.pos.z);this.g.rotation.y=this.yaw;
  // which way along its own front is it moving (backwards steps look like backwards steps)
  if(sp>.05){const mx=this.pos.x-ox,mz=this.pos.z-oz,f=-(mx*Math.sin(this.yaw)+mz*Math.cos(this.yaw));this.dir=f<-.0001&&Math.abs(f)>.5*Math.hypot(mx,mz)?-1:1}
  this.drift=this.pos.distanceTo(this.tpos)+Math.abs(dy)*.3;if(this.B)this.poseNow(dt);else{this.moving=true;this.tag.position.set(0,1.95,0)}this.first=false}
 poseNow(dt){if(this.chk&&(this.chk.t+=dt)>CHALK)this.chk=null;const R=this.R,B=this.B,D=this.D,s=this.sc,P=this.chk&&this.pose==='shot'?'stand':this.pose,T={};let carry=0;this.g.updateMatrixWorld();const now=performance.now()/1000+this.seed;const k=this.fresh||this.first?1:1-Math.exp(-dt*(P==='shot'?8:this.throwing!=null?17:9));this.fresh=false;const live=Q.level!=='low';
  const br=live?Math.sin(now*1.5)*.0035:0,sway=live?Math.sin(now*.43)*.012+Math.sin(now*.29+2)*.009:0;const w=P==='stand'?clamp(this.spd/.35,0,1):0;
  const low=Math.min(0,slopeY(this.pos.x)-1.93*s); // duck under the slope of the roof
  const hY=this.hipY;T.poleL=V(-.35,-.35,1);T.poleR=V(.35,-.35,1);T.kL=V(-.14,.1,-1);T.kR=V(.14,.1,-1);T.gl=.28;T.gr=.28;T.tl=.2;T.tr=.2;T.sq=0;T.fyl=.16;T.fyr=-.16;T.fpl=0;T.fpr=0;T.yh=0;T.yc=0;T.ob=0;T.lean=0;T.hx=clamp(this.pitch*.55,-.5,.5);T.hy=0;let snapF=false;
  if(P==='sit'&&this.seat){const f=this.seat.f||0,h=this.seat.h;T.hip=V(0,h+.085*s,.03);T.lean=-.10+(f?.14:0);T.fl=V(-.13*s,f,f?-.27*s:-.47*s);T.fr=V(.14*s,f,f?-.25*s:-.43*s);T.hl=V(-.12*s,h+.20*s,-.30*s);T.hr=V(.13*s,h+.20*s,-.27*s);T.fdl=V(.15,-.28,-1);T.fdr=V(-.15,-.28,-1);T.pnl=V(.12,-1,.2);T.pnr=V(-.12,-1,.2);T.poleL=V(-.8,-.2,.7);T.poleR=V(.8,-.2,.7);T.gl=T.gr=.35;T.kL=V(-.22,.8,-1);T.kR=V(.24,.8,-1);T.yc=sway*2}
  else if(P==='shot'&&this.cue){const toL=v=>this.g.worldToLocal(V().copy(v)),tip=toL(this.cue.tip),dir=V().copy(this.cue.dir).applyAxisAngle(UP,-this.yaw),at=q=>V().copy(tip).addScaledVector(dir,q);
   if(!this.brq)this.brq=.24;const sp=window.__sp||SHOT,YC=sp.yc,YH=sp.yh,qo=rot(UP,sp.ob);let best=null;const chain=(l)=>{const qh=qo.clone().multiply(this.qhip(l*.72,YH)),qc=qo.clone().multiply(eul(-l,YC));return this.spine(qh,qc,V())};
   // get the chest down over the cue: neck above the line, hips behind the rail
   const n=at(.24+.47*s);let ny=n.y+.215*s;const fit=()=>{best=null;for(let l=.3;l<1.5;l+=.05){const o=chain(l),e=Math.abs(ny-o.neck.y-(hY-.035*s+low*.4));if(!best||e<best.e)best={e,l,o}}};fit();
   // a raised cue slopes up towards the player: stand taller until the chest is clear above it
   for(let k=0;k<5;k++){const hy=clamp(ny-best.o.neck.y,hY*.80,hY*.985),c=best.o.chest,t=(c.z+Math.max(-.02,n.z-best.o.neck.z)-tip.z)/(dir.z||1),need=tip.y+dir.y*t+sp.cl*s-(hy+c.y);if(need<.004)break;ny+=need;fit()}
   let hz=n.z-best.o.neck.z;const hmin=-.02;if(hz<hmin)hz=hmin;T.lean=best.l;T.yh=YH;T.yc=YC;T.ob=sp.ob;T.hip=V(n.x-sp.nx*s-best.o.neck.x,ny-best.o.neck.y,hz);T.hip.y=clamp(T.hip.y,hY*.80,hY*.985);
   const qc=eul(-this.lean||-best.l,YC),shl=V().copy(best.o.chest).add(T.hip).add(V().copy(R.uaL).sub(R.chest).applyQuaternion(qo.clone().multiply(eul(-best.l,YC)))),shr=V().copy(best.o.chest).add(T.hip).add(V().copy(R.uaR).sub(R.chest).applyQuaternion(qo.clone().multiply(eul(-best.l,YC))));
   let q=.22;const rl=(D.L.ua+D.L.fa)*.985;const wr=q=>{const b=at(q);return V(b.x-.040,b.y+.004,b.z+.095*s)};for(;q<1;q+=.02)if(wr(q).distanceTo(shl)<rl)break;T.hl=wr(q);T.fdl=V(.30,-.10,-1);T.pnl=V(.05,-1,.08);T.gl=.16;T.tl=-.35;T.sq=1;T.poleL=V(-1,-.35,.2);
   const el=shr.z+D.R.ua*.92,gd=clamp((el-tip.z)/(dir.z||1),.7,sp.gm||1.22);if(this.gd==null||Math.abs(this.gd-gd)>.25)this.gd=gd;const gp=at(this.gd);T.hr=V(gp.x+.012,gp.y+.085*s,gp.z);T.fdr=V(.02,-1,-.08);T.pnr=V(-1,0,.05);T.gr=1.25;T.tr=.7;T.poleR=V(sp.px,.9,sp.pz);
   T.fl=V(T.hip.x-.10*s,0,T.hip.z-.10*s);T.fr=V(T.hip.x+.10*s,0,T.hip.z+.36*s);T.fyl=-.12;T.fyr=-.95;T.kL=V(-.05,.1,-1);T.kR=V(.55,.1,-1);T.hx=-.02+Math.atan2(dir.y,Math.hypot(dir.x,dir.z))*-.6;T.shot=true}
  else{this.gd=null;const v=this.spd,A=clamp(.16+v*.14,.16,.36)*s*w,dirn=this.dir||1;if(w>.02)this.ph+=dt*Math.min(1.7,(.6*Math.max(v,.25))/(2*Math.max(A,.10)))*dirn;const foot=u=>{u=((u%1)+1)%1;if(u<.6){const t=u/.6;const z=-A+2*A*t;const p=t<.18?(1-t/.18)*.32:t>.62?-sm((t-.62)/.38)*.62:0;return[z,p<0?-p*.105:p*.03,p]}const t=(u-.6)/.4;return[A-2*A*sm(t),.045+Math.sin(t*Math.PI)*.075,-.62*(1-sm(Math.min(1,t*1.5)))+.32*sm(clamp(t*2-1,0,1))]};
   const a=foot(this.ph),b=foot(this.ph+.5),c=Math.cos((this.ph+.08)*Math.PI*4),sw=Math.sin((this.ph-.05)*Math.PI*2);T.hip=V(sway*(1-w)+Math.sin((this.ph+.05)*Math.PI*2)*-.014*w,hY-.012*s-Math.abs(c<0?c:0)*.02*w-.012*w+low*.75,.012);const lx=(.088-.022*w)*s;T.fl=V(-lx-.012*(1-w),a[1]*w,a[0]*w-.035*(1-w));T.fr=V(lx+.012*(1-w),b[1]*w,b[0]*w+.02*(1-w));T.fpl=a[2]*w;T.fpr=b[2]*w;T.fyl=.2-.12*w;T.fyr=-.26+.16*w;
   T.lean=.02+.045*w-low*.5;T.yh=sway*.8*(1-w)+Math.cos((this.ph+.0)*Math.PI*2)*-.09*w;T.yc=-T.yh*1.15;T.hy=0;const ay=hY-.045*s+low*.75+br;const f=Math.cos(this.ph*Math.PI*2)*.20*w*s;
   // arms hang a little forward, and swing against the legs
   const wide=Math.max(.225*s,R.handR.x*0+(.215+Math.max(0,this.look.build)*.012)*s);T.hl=V(-wide,ay+Math.abs(f)*.10,-.045+f);T.hr=V(wide,ay+Math.abs(f)*.10,-.045-f);T.fdl=V(.10,-1,-.18+f*1.2);T.fdr=V(-.10,-1,-.18-f*1.2);T.pnl=V(1,.06,.35);T.pnr=V(-1,.06,.35);snapF=w>.1;
   if(this.hold){T.hr=V(.27*s,1.06*s,-.26*s);T.fdr=V(-.55,.25,-1);T.pnr=V(-1,0,.55);T.gr=1.15;T.tr=.7;T.poleR=V(.5,-1,.5)}}
  if(this.stick&&P==='stand'&&this.throwing==null&&!(this.emo&&TWO.has(this.emo.k))&&!this.noCue){
   const f=Math.cos(this.ph*Math.PI*2)*w,L=!!this.emo,g=L?-1:1,put=(h,fd,pn,gr,th,pole)=>{const n=L?'l':'r';T['h'+n]=h;T['fd'+n]=fd;T['pn'+n]=pn;T['g'+n]=gr;T['t'+n]=th;T['pole'+(L?'L':'R')]=pole};carry=g;
   if(this.chk&&!L){const u=this.chk.t,e=sm(clamp(Math.min(u/.35,(CHALK-u)/.35),0,1)),a=u*9;put(V((.27-.13*e)*s,(1.02+.02*e)*s,(-.24-.06*e)*s),V(-.3,.1,-1),V(-1,0,.3),1.25,.7,V(.6,-1,.5));T.cd=V(-.02-.34*e,1,-.06-.06*e);
    if(e>.2&&this.tipL){const q=this.tipL;T.hl=V(q.x-.075*s+Math.cos(a)*.006,q.y+.045*s,q.z+.075*s+Math.sin(a)*.006);T.fdl=V(.75+.2*Math.sin(a),-.18,-.62);T.pnl=V(.1,-1,-.2);T.gl=.75;T.tl=.5;T.poleL=V(-1,-.5,.4)}T.hx-=.22*e}
   else{put(V(.27*s*g,(1.02+.012*Math.abs(f))*s,(-.22-f*.055)*s),V(-.28*g,.04,-1),V(-1*g,0,.28),1.25,.7,V(.6*g,-1,.5));T.cd=V((-.02)*g,1,-.07-.05*w-f*.05)}T.lf=.012+.06*w}
  if(this.throwing!=null&&P==='stand'&&w<.3)this.throwNow(T,s);
  if(this.emo){if(P==='shot')this.emoteOff();else this.emoteNow(T,s,dt)}
  // ease towards the target
  const S=this.S??={};let mv=this.drift||0;for(const q in T){const v=T[q];if(v===undefined||typeof v==='boolean')continue;if(v.isVector3){if(!S[q]||k===1)S[q]=v.clone();else{const kk=snapF&&(q==='fl'||q==='fr'||q==='hl'||q==='hr')?1-Math.exp(-dt*26):P==='shot'&&q==='hr'&&S.set?1-Math.exp(-dt*30):k;mv+=S[q].distanceTo(v)*(q[0]==='p'||q[0]==='k'?0:1);S[q].lerp(v,kk)}}else{if(S[q]===undefined||k===1)S[q]=v;else{const kk=snapF&&q[1]==='p'?1-Math.exp(-dt*26):k;mv+=Math.abs(S[q]-v)*.4;S[q]+=(v-S[q])*kk}}}
  S.set=P==='shot'&&(S.set||mv<.12);if(P!=='shot')S.set=false;this.lean=S.lean;
  // trunk
  const set=(n,p,q)=>{B[n].position.copy(p);B[n].quaternion.copy(q)},from=(pn,cn)=>V().copy(R[cn]).sub(R[pn]).applyQuaternion(B[pn].quaternion).add(B[pn].position);
  const hipRest=V().addVectors(R.thL,R.thR).multiplyScalar(.5),qob=rot(UP,S.ob||0),qh=qob.clone().multiply(this.qhip(S.lean*(P==='shot'?.72:P==='sit'?1.6:.6),S.yh)),qc=qob.multiply(eul(-S.lean,S.yc));const hp=V().copy(R.hips).sub(hipRest).applyQuaternion(qh).add(S.hip);set('hips',hp,qh);set('sp1',from('hips','sp1'),qh.clone().slerp(qc,.38));set('sp2',from('sp1','sp2'),qh.clone().slerp(qc,.72));set('chest',from('sp2','chest'),qc);
  const qhead=P==='shot'?eul(S.hx,-.05,.06):rot(UP,S.hy).multiply(rot(X1,S.hx+(live?Math.sin(now*.7)*.012:0)));set('neck',from('chest','neck'),qc.clone().slerp(qhead,.42));set('head',from('neck','head'),qhead);
  // eyes and lids
  if(live){if(now>this.blink)this.blink=now+1.6+Math.random()*4;const t=this.blink-now,bl=t<.14?Math.sin(t/.14*Math.PI):0;const ex=Math.sin(Math.floor(now*.7)*12.9)*.08*(P==='shot'?0:1);for(const s2 of['L','R']){set('eye'+s2,from('head','eye'+s2),qhead.clone().multiply(eul(P==='shot'?.03:0,ex)));set('lid'+s2,from('head','lid'+s2),qhead.clone().multiply(rot(X1,-bl*.62)))}}else for(const s2 of['L','R']){set('eye'+s2,from('head','eye'+s2),qhead);set('lid'+s2,from('head','lid'+s2),qhead)}
  for(const s2 of['L','R']){const d=D[s2],q=s2==='L'?'l':'r',sg=s2==='L'?-1:1;
   // shoulder girdle follows the hand a little
   let sh0=from('chest','ua'+s2);const toH=V().copy(S['h'+q]).sub(sh0).normalize();const qcl=qc.clone();const rest=V().copy(R['fa'+s2]).sub(R['ua'+s2]).applyQuaternion(qc).normalize();const sw=QN().setFromUnitVectors(rest,toH);qcl.premultiply(QN().slerp(sw,P==='shot'?.24:.13));set('clav'+s2,from('chest','clav'+s2),qcl);const sh=from('clav'+s2,'ua'+s2);
   const hh=S['h'+q].clone(),pole=S['pole'+s2].clone(),el=joint(sh,hh,d.ua,d.fa,pole);const pe=V().copy(el).sub(sh.clone().add(hh).multiplyScalar(.5));if(pe.lengthSq()<1e-5)pe.copy(pole);
   const qu=frame(V().copy(el).sub(sh),pe).multiply(d.qua),qf=frame(V().copy(hh).sub(el),pe).multiply(d.qfa);const qhd=frame(S['fd'+q],S['pn'+q]).multiply(d.qh);
   // share the turn of the wrist along the forearm so the skin does not wring
   const ax=V().copy(hh).sub(el).normalize(),rel=qhd.clone().multiply(qf.clone().invert());const tw=2*Math.atan2(V(rel.x,rel.y,rel.z).dot(ax),rel.w),t2=Math.atan2(Math.sin(tw),Math.cos(tw));
   const bodyrel=qu.clone();set('ua'+s2,sh,qu);set('fa'+s2,from('ua'+s2,'fa'+s2),rot(ax,t2*.30).multiply(qf));B['fa'+s2].position.copy(el);const qw=rot(ax,t2*.72).multiply(qf);set('fw'+s2,V().copy(R['fw'+s2]).sub(R['fa'+s2]).applyQuaternion(qf).add(el),qw);set('hand'+s2,hh,qhd);
   for(let f=1;f<=5;f++){let pq=qhd,pn='hand'+s2;const g=S['g'+q],th=S['t'+q];for(let j=1;j<=3;j++){const n='f'+f+j+s2;let a=f===1?th*(j===1?.35:.7):g*(j===1?.75:j===2?1.05:.7)*(1+(f-3)*.07);let qj=pq.clone().multiply(rot(d.ax[f-1],a));if(f>1&&j===1&&q==='l'&&S.sq>.01)qj=qj.multiply(rot(d.pn,(f-3)*.10*S.sq*sg));if(f===1&&j===1&&P!=='shot')qj=qj.multiply(rot(d.fd,sg*.35));set(n,from(pn,n),qj);pq=qj;pn=n}}
   // legs
   const hipj=from('hips','th'+s2),yw=S['fy'+q],pt=S['fp'+q];const an=R['ft'+s2],toe=R['toe'+s2];const F=S['f'+q],fl=rot(UP,yw).multiply(rot(X1,pt));const ank=V(F.x,F.y+an.y,F.z);ank.add(V(0,0,0));if(pt<0){const tz=(toe.z-an.z);ank.y+=0}const kn=joint(hipj,ank,d.th,d.sh,V().copy(S['k'+s2]).applyAxisAngle(UP,S.yh*.4));const pk=V().copy(kn).sub(hipj.clone().add(ank).multiplyScalar(.5));if(pk.lengthSq()<1e-5)pk.copy(S['k'+s2]);const pkk=pk.clone().lerp(S['k'+s2],pk.length()<.03?.7:0);
   set('th'+s2,hipj,frame(V().copy(kn).sub(hipj),pkk).multiply(d.qth));set('sh'+s2,kn,frame(V().copy(ank).sub(kn),pkk).multiply(d.qsh));set('ft'+s2,ank,fl);set('toe'+s2,from('ft'+s2,'toe'+s2),rot(UP,yw).multiply(rot(X1,pt<0?pt*.25:pt)))}
  // the cue goes where the hand has got to, with its butt just off the floor
  if(this.stick){this.stick.visible=!!carry;if(carry){const L=carry<0,h=(L?B.handL:B.handR).position,fd=V().copy(L?S.fdl:S.fdr).normalize(),pn=V().copy(L?S.pnl:S.pnr).normalize(),c=V().copy(S.cd).normalize(),gr=V().copy(h).addScaledVector(fd,.082*s).addScaledVector(pn,.024*s),lf=S.lf;const t=this.tipL??=V();t.copy(gr).addScaledVector(c,1.45-(gr.y-lf)/c.y);this.stick.position.copy(t);this.stick.quaternion.setFromUnitVectors(XA,c);if(this.stick.userData.ani)this.ani=true}}
  if(this.cb){const on=this.cb.visible=!!(this.chk&&carry>0&&this.chk.t>.3&&this.chk.t<CHALK-.25);if(on){this.cb.position.copy(this.tipL).add(V(0,.009,0));this.cb.rotation.set(.12*Math.sin(this.chk.t*9),Math.sin(this.chk.t*9)*.9,.1)}}
  this.moving=!!this.chk||mv>.004||live&&Q.level==='high'&&P!=='shot';const hd=B.head.position;this.tag.position.set(hd.x,hd.y+.36*s,hd.z);this.eye=hd}
 // ---- emotes: each one takes over the arms, head and trunk for a few seconds, standing or sitting
 emote(k,dark=false){const e=EMOTES.find(q=>q.k===k);if(!e||this.pose==='shot')return false;this.emo={k,t:0,d:e.d};if(k!=='cheers'&&this.pint){this.pint.removeFromParent();this.pint=null}if(k==='cheers'&&!this.pint){this.pint=pint(dark);this.g.add(this.pint)}return true}
 // at the darts line: side on, weight on the front foot, elbow up and still. c: 0 aiming, 1 cocked back by the cheek, 2 let go
 throwNow(T,s){const c=this.throwing,b=Math.min(1,c),f=Math.max(0,c-1),m=(a,b,t)=>a+(b-a)*t,y=-.75;T.ob=-y;T.lean=.13;T.yc=.10;T.yh=0;T.hy=-.42;T.hx+=.02;T.hip=V(-.02,T.hip.y-.02*s,.05*s);T.fr=V(.02*s,0,-.10*s);T.fl=V(-.10*s,0,.36*s);T.fyr=.62;T.fyl=1.0;T.kR=V(.2,.1,-1);T.kL=V(-.2,.1,-1);
  const sh=T.hip.y+.52*s,a=[.155,.165,-.33],k=[.150,.150,-.17],r=[.09,.13,-.62],p=[0,1,2].map(i=>m(m(a[i],k[i],b),r[i],f));T.hr=V(p[0]*s,sh+p[1]*s,p[2]*s);T.fdr=V(-.12,m(.95,-.35,f),m(m(-.45,.1,b),-1,f));T.pnr=V(-.75,m(.1,-.8,f),-.45);T.gr=m(.78,.2,f);T.tr=m(.55,.1,f);T.poleR=V(.25,-.55,-1);T.hl=V(-.19*s,T.hip.y+.02*s,-.10*s);T.fdl=V(.2,-1,-.3);T.pnl=V(1,0,.3);T.poleL=V(-.8,-.4,.6)}
 emoteOff(){this.emo=null;if(this.pint){this.pint.removeFromParent();this.pint=null}}
 emoteNow(T,s,dt){const e=this.emo,t=e.t+=dt;if(t>e.d){this.emoteOff();return}
  const sit=this.pose==='sit',sh=T.hip.y+.50*s,W=Math.sin,z0=T.hip.z,R1=(x,y,z,fd,pn,g=.25,th=.1,pole=[.7,-1,.3])=>{T.hr=V(x*s,sh+y*s,z0+z*s);T.fdr=V(...fd);T.pnr=V(...pn);T.gr=g;T.tr=th;T.poleR=V(...pole)},L1=(x,y,z,fd,pn,g=.25,th=.1,pole=[-.7,-1,.3])=>{T.hl=V(x*s,sh+y*s,z0+z*s);T.fdl=V(...fd);T.pnl=V(...pn);T.gl=g;T.tl=th;T.poleL=V(...pole)};
  switch(e.k){
   case'wave':{const w=W(t*11);R1(.36+w*.07,.27,-.16,[.10+w*.42,1,-.05],[0,.05,-1],.06,.05,[1,-.6,.2]);T.hy=-.12;T.lean+=.02;break}
   case'thumbs':{const b=Math.max(0,W(Math.min(1,t/.35)*Math.PI))*.05;R1(.17,-.10+b,-.44,[-.25,.05,-1],[-1,0,.2],1.5,-.55,[.6,-1,.4]);T.hx-=.06*Math.max(0,W(t*7));break}
   case'clap':{const c=.035+.085*Math.abs(W(t*9.5));R1(c,-.13,-.34,[-.35,.75,-.75],[-1,0,.25],.10,.05,[1,-.7,.3]);L1(-c,-.15,-.34,[.35,.75,-.75],[1,0,.25],.10,.05,[-1,-.7,.3]);T.hx-=.04;break}
   case'cheers':{const u=t<1.3?0:Math.min(1,(t-1.3)/.45),d=t>3?Math.min(1,(t-3)/.4):0,q=u*(1-d);R1(.22-.11*q,.06-.005*q,-.44+.155*q,[-.45,.0+.30*q,-1],[-1,.05,.45],.95,.55,[1,-.6,.3]);T.hx+=.24*q;break}
   case'facepalm':{const n=W(t*3.4)*.10;T.hx-=.34;T.hy=n;T.lean+=.10;R1(.075,.075,-.235,[-.45,1,.10],[-.15,-.1,1],.18,.1,[.9,-1,-.2]);break}
   case'pump':{const p=Math.abs(W(t*6.2));R1(.24,-.16+.30*p,-.24,[-.1,1,.1],[-.6,0,.8],1.55,1.1,[.8,-1,.35]);L1(-.24,-.22+.05*p,-.22,[.1,1,-.1],[.6,0,.8],1.55,1.1,[-.8,-1,.35]);T.hx+=.10*p;if(!sit)T.hip.y-=.035*(1-p)*s;break}
   case'shrug':{const u=W(Math.min(1,t/.4)*Math.PI/2)*(t>1.9?Math.max(0,1-(t-1.9)/.4):1);R1(.40,-.30+.08*u,-.24,[.75,.05,-.7],[-.1,1,.1],.12,.0,[.5,-1,.6]);L1(-.40,-.30+.08*u,-.24,[-.75,.05,-.7],[.1,1,.1],.12,.0,[-.5,-1,.6]);T.hy=W(t*5)*.22;T.hx-=.05;break}
   case'dance':{const b=t*2*Math.PI*1.0,up=W(b)>0,k=W(b);const o=(k+1)/2;R1(.12+.30*o,-.42+.86*o,-.30+.12*o,[.4*o-.5*(1-o),o>.5?1:-1,-.2],[-.4,0,-1],1.4,.7,[.9,-.5,.3]);T.pnr=V(-.3,.1,-1);L1(-.25,-.44,-.10,[.55,-.55,-.4],[.8,0,.5],.6,.3,[-1,-.1,.5]);T.hx+=.16*o;T.hy=-.28*k;T.yc=-.20*k;if(!sit){T.yh=.22*k;T.hip.x+=.055*k*s;T.hip.y-=.03*Math.abs(Math.cos(b))*s}break}}
  if(this.pint){const h=this.B.handR;if(h){this.pint.visible=t>.12;const f=V(...[0,0,0]).copy(this.S?.fdr||T.fdr).normalize(),p=V().copy(this.S?.pnr||T.pnr).normalize();const q=e.k==='cheers'?(t<1.3?0:Math.min(1,(t-1.3)/.45))*(t>3?1-Math.min(1,(t-3)/.4):1):0;this.pint.position.copy(h.position).addScaledVector(f,.085*s).addScaledVector(p,.045*s);this.pint.rotation.set(0,0,0);this.pint.rotateX(.95*q)}}}
 qhip(l,y){return eul(-l,y)}
 // where chest and neck end up, measured from the middle of the hip joints
 spine(qh,qc,o){const R=this.R,hipRest=V().addVectors(R.thL,R.thR).multiplyScalar(.5),st=(a,b,q,p)=>V().copy(R[b]).sub(R[a]).applyQuaternion(q).add(p);let p=V().copy(R.hips).sub(hipRest).applyQuaternion(qh);p=st('hips','sp1',qh,p);p=st('sp1','sp2',qh.clone().slerp(qc,.38),p);p=st('sp2','chest',qh.clone().slerp(qc,.72),p);return{chest:p,neck:st('chest','neck',qc,p)}}
}
// where to stand to play a shot: just outside the rail, behind the white
export function stance(w,aim,T,P){const c=Math.cos(aim),s=Math.sin(aim);let t=.62;const lx=T.L/2+.21,ly=T.W/2+.21;for(;t<2.4;t+=.02){const x=w.x-c*t,y=w.y-s*t;if(Math.abs(x)>lx||Math.abs(y)>ly)break}return{x:T.x+w.x-c*t-s*.13,z:T.z-(w.y-s*t+c*.13),yaw:aim-Math.PI/2}}
