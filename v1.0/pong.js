// Beer pong on the pool table: the cover, the cups, how the ball flies and bounces, and the rules. No buttons or messages in here.
import * as THREE from 'three';
import {T,R} from './room.js';
export const TOP=.876,CUP={H:.118,rt:.0465,rb:.030,p:.0955},BR=.02,GOOD=.65,GO=3;
export const END=T.L/2,side=i=>i?1:-1;
// six cups each, in a triangle pointing at the other end
export const RACK=[0,1].map(i=>{const s=side(i),o=[];for(let r=0;r<3;r++)for(let k=0;k<3-r;k++)o.push([T.x+s*(END-.085-r*CUP.p*.866),T.z+(k-(2-r)/2)*CUP.p*s]);return o});
export const fresh=(p,turn)=>({p,turn,cups:[[1,1,1,1,1,1],[1,1,1,1,1,1]],left:GO,go:1,over:-1});
const G=9.81,DRAG=.126;
// flies the ball and works out what it does. Only + - * / and square roots, so every browser gets the same answer
export function fly(m,cups,keep=true){const p=m.p.slice(),v=m.v.slice(),h=1/600,path=[p.slice()],ev=[];let n=0,t=0,cup=-1,dead=false,tl=0;const rim=TOP+CUP.H;
 for(let i=0;i<2400;i++){t+=h;const sp=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]),k=1-DRAG*sp*h;v[0]*=k;v[1]=v[1]*k-G*h;v[2]*=k;p[0]+=v[0]*h;p[1]+=v[1]*h;p[2]+=v[2]*h;
  if(cup<0)for(const c of cups){const dx=p[0]-c.x,dz=p[2]-c.z,d2=dx*dx+dz*dz;if(d2>.0064||p[1]>rim+BR||p[1]<TOP)continue;const d=Math.sqrt(d2)||1e-6,nx=dx/d,nz=dz/d;
    if(d<CUP.rt-.004&&p[1]<rim-.004&&!dead){cup=c.i;ev.push({t,k:'cup',x:c.x,z:c.z});break}
    if(p[1]>rim-.012){ // the rim: a ring the ball can catch on
      const rx=d-CUP.rt,ry=p[1]-rim,q=Math.sqrt(rx*rx+ry*ry)||1e-6;if(q<BR){const a=rx/q,b=ry/q,un=v[0]*nx*a+v[2]*nz*a+v[1]*b;if(un<0){const j=-(1+.52)*un;v[0]+=j*nx*a;v[2]+=j*nz*a;v[1]+=j*b;v[0]*=.94;v[2]*=.94;p[0]+=nx*a*(BR-q);p[2]+=nz*a*(BR-q);p[1]+=b*(BR-q);if(-un>.15)ev.push({t,k:'rim',s:-un,x:c.x,z:c.z,i:c.i})}}}
    else{const w=CUP.rb+(CUP.rt-CUP.rb)*(p[1]-TOP)/CUP.H+BR;if(d<w&&d>w-.03){const un=v[0]*nx+v[2]*nz;if(un<0){v[0]-=1.42*un*nx;v[2]-=1.42*un*nz;ev.push({t,k:'side',s:-un,x:c.x,z:c.z,i:c.i})}p[0]=c.x+nx*w;p[2]=c.z+nz*w}}}
  if(cup>=0){break}
  const on=p[0]>T.x-END-.015&&p[0]<T.x+END+.015&&p[2]>T.z-T.W/2-.015&&p[2]<T.z+T.W/2+.015;
  if(on&&p[1]<TOP+BR&&p[1]>TOP-.06&&v[1]<0){p[1]=TOP+BR;const s=-v[1];v[1]=s>.35?s*.79:0;v[0]*=.90;v[2]*=.90;if(s>.35){n++;ev.push({t,k:'table',s,x:p[0],z:p[2]});if(n>=2&&!dead){dead=true;ev.push({t,k:'dead'})}}else if(!dead){dead=true;ev.push({t,k:'dead'})}}
  if(p[1]<BR){p[1]=BR;const s=-v[1];if(s>0){v[1]=s*.72;v[0]*=.85;v[2]*=.85;if(!dead){dead=true;ev.push({t,k:'dead'})}if(s>.3)ev.push({t,k:'floor',s,x:p[0],z:p[2]})}}
  if(p[2]>R.Z-.03||p[2]<-R.Z+.03)v[2]*=-.6;if(p[0]>R.X-.05||p[0]<-R.X+.05)v[0]*=-.6;
  if(keep&&i%5===4)path.push(p.slice());if(dead&&!tl)tl=t+1.15;if(tl&&t>tl)break}
 path.push(p.slice());return{path,ev,cup,n,t}}
// from an aim point on the tops of the cups and a pull. The pull marked on the bar is the one that lands where you aim
export function throwOf(i,ax,az,pow){const s=side(i),p=[T.x+s*(END+.06),1.40,T.z+.10*s*-1],tx=T.x-s*END*.80+ax,tz=T.z+az,ty=TOP+CUP.H;const F=.64;let vx=(tx-p[0])/F,vz=(tz-p[2])/F,vy=(ty-p[1])/F+.5*G*F;
 for(let k=0;k<5;k++){const q=p.slice(),v=[vx,vy,vz],h=1/600;for(let j=0;j<F*600;j++){const sp=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]),d=1-DRAG*sp*h;v[0]*=d;v[1]=v[1]*d-G*h;v[2]*=d;q[0]+=v[0]*h;q[1]+=v[1]*h;q[2]+=v[2]*h}vx+=(tx-q[0])/F;vy+=(ty-q[1])/F;vz+=(tz-q[2])/F}
 const f=1+.24*(pow-GOOD);return{p,v:[vx*f,vy*f,vz*f]}}
export const standing=(st,i)=>RACK[i].map(([x,z],k)=>({x,z,i:k})).filter(c=>st.cups[i][c.i]);
// what a throw does to the game. Two balls in one cup gives the go back
export function after(st,res){const s=structuredClone(st),me=s.turn,o=1-me,C=s.cups[o];let same=false,hit=res.cup>=0;s.left--;if(hit){if(C[res.cup]>=2){same=true;s.left++;C[res.cup]++}else C[res.cup]=2}
 if(!C.some(c=>c===1))s.over=me;else if(s.left<=0){s.cups[o]=C.map(c=>c===1?1:0);s.turn=o;s.left=GO;s.go++}return{st:s,same,hit}}
const cupGeo=(n)=>{const P=[],Hh=CUP.H,r=y=>CUP.rb+(CUP.rt-CUP.rb)*y/Hh;P.push([0,.004],[CUP.rb-.002,.003],[CUP.rb,0]);for(const y of[.022,.024,.050,.052,.078,.080,Hh-.012,Hh-.004])P.push([r(y)+(y===.024||y===.052||y===.080?.0011:0),y]);P.push([CUP.rt+.0016,Hh-.003],[CUP.rt+.0018,Hh],[CUP.rt-.0006,Hh+.0008]);return new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),n)},inGeo=n=>new THREE.LatheGeometry([[0,.006],[CUP.rb-.002,.006],[CUP.rt-.0014,CUP.H]].map(p=>new THREE.Vector2(...p)),n);
let CG=null;export function cup(beer=true){CG??={o:cupGeo(26),i:inGeo(26),l:new THREE.CircleGeometry(.0375,24),m:new THREE.MeshStandardMaterial({color:'#c4161c',roughness:.38}),w:new THREE.MeshStandardMaterial({color:'#f4f1ea',roughness:.5,side:THREE.DoubleSide}),b:new THREE.MeshStandardMaterial({color:'#d9921e',roughness:.15,emissive:'#5a3000',emissiveIntensity:.5}),f:new THREE.RingGeometry(.029,.0378,24),fm:new THREE.MeshStandardMaterial({color:'#fff3da',roughness:.9})};const g=new THREE.Group(),o=new THREE.Mesh(CG.o,CG.m),i=new THREE.Mesh(CG.i,CG.w);o.castShadow=true;o.receiveShadow=i.receiveShadow=true;g.add(o,i);if(beer){for(const[a,b,y]of[[CG.l,CG.b,.058],[CG.f,CG.fm,.0584]]){const l=new THREE.Mesh(a,b);l.rotation.x=-Math.PI/2;l.position.y=y;g.add(l)}}return g}
let BM=null;export const ball=()=>{BM??=[new THREE.SphereGeometry(BR,18,12),new THREE.MeshStandardMaterial({color:'#fbfaf5',roughness:.45,emissive:'#fff6e4',emissiveIntensity:.10})];const m=new THREE.Mesh(...BM);m.castShadow=true;return m};
export class Pong{
 constructor(sc){const g=this.g=new THREE.Group();g.visible=false;sc.add(g);this.k=0;this.st=null;this.fly=null;
  // the black cover: a flat top and four hanging sides with a few soft folds
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#141416';x.fillRect(0,0,1024,512);for(let i=0;i<9000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.12)';x.fillRect(Math.random()*1024,Math.random()*512,3,1)}x.strokeStyle='#b98a3c';x.lineWidth=3;x.strokeRect(26,26,972,460);x.setLineDash([12,10]);x.beginPath();x.moveTo(512,40);x.lineTo(512,472);x.stroke();x.setLineDash([]);x.textAlign='center';x.textBaseline='middle';for(const s of[0,1]){x.save();x.translate(s?628:396,256);x.rotate(s?-Math.PI/2:Math.PI/2);x.fillStyle='#c99a48';x.font='54px Rye, serif';x.fillText('The Tenner Bar',0,0);x.restore()}const t=this.tex=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const W=T.L+.03,D=T.W+.03,cv=this.cv=new THREE.Group();cv.position.set(T.x-W/2,0,T.z);g.add(cv);const m=new THREE.MeshStandardMaterial({map:t,roughness:.85}),dk=new THREE.MeshStandardMaterial({color:'#121214',roughness:.9,side:THREE.DoubleSide});const top=new THREE.Mesh(new THREE.PlaneGeometry(W,D),m);top.rotation.x=-Math.PI/2;top.position.set(W/2,TOP,0);top.receiveShadow=true;cv.add(top);
  const skirt=(L,px,pz,ry)=>{const q=new THREE.PlaneGeometry(L,.21,Math.round(L*22),3),P=q.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i),d=(.105-P.getY(i))/.21;P.setZ(i,Math.sin(u*31)*.009*d+Math.sin(u*13+1)*.012*d+.006*d);P.setY(i,P.getY(i)+Math.sin(u*9)*.006*d)}q.computeVertexNormals();const s=new THREE.Mesh(q,dk);s.position.set(px,TOP-.105,pz);s.rotation.y=ry;s.castShadow=true;cv.add(s)};skirt(W,W/2,D/2,0);skirt(W,W/2,-D/2,Math.PI);skirt(D,W,0,Math.PI/2);skirt(D,0,0,-Math.PI/2);
  this.cups=[0,1].map(i=>RACK[i].map(([a,b],k)=>{const q=cup();q.position.set(a,TOP,b);g.add(q);const f=ball();f.position.set(.006,.070,.004);f.visible=false;q.add(f);q.userData.b=f;const f2=ball();f2.position.set(-.010,.073,-.012);f2.visible=false;q.add(f2);q.userData.b2=f2;return q}));
  this.live=ball();this.live.visible=false;g.add(this.live);this.wait=[0,1].map(()=>{const b=ball();b.visible=false;g.add(b);return b})}
 begin(st){this.st=st;this.fly=null;this.live.visible=false;this.g.visible=true;this.show()}
 finish(){this.st=null;this.fly=null;this.live.visible=false}
 show(){const s=this.st;this.cups.forEach((L,i)=>L.forEach((c,k)=>{const v=s?s.cups[i][k]:0;c.userData.on=!!v;c.userData.b.visible=v>=2;c.userData.b2.visible=v>=3}));const e=s?side(s.turn):1;this.wait.forEach((b,i)=>{b.visible=!!s&&s.over<0&&s.left-(this.fly?1:0)>i+1;b.position.set(T.x+e*(END-.06),TOP+BR,T.z+(T.W/2-.10-i*.055)*e)})}
 launch(m,st,t){const s=this.st;this.wait.forEach((b,i)=>{if(s.left<=i+2)b.visible=false});const res=fly(m,standing(s,1-s.turn));this.fly={m,st,res,t0:t,i:0,to:1-s.turn};this.live.visible=true;return res}
 // returns true while anything moves. cb(event) for the sounds, done(result) when the ball has finished
 step(dt,t,cb,done){let busy=false;const go=this.st?1:0;if(this.k!==go){const d=go-this.k;this.k=Math.abs(d)<.004?go:this.k+Math.sign(d)*Math.min(Math.abs(d),dt*1.25);busy=true}const a=Math.min(1,this.k/.62),e=a*a*(3-2*a);this.g.visible=this.k>0;if(!this.g.visible)return busy;this.cv.scale.x=Math.max(.001,e);
  this.cups.forEach((L,i)=>L.forEach((c,k)=>{const w=c.userData.on&&this.k>.6?1:0,s=c.userData.s??0;if(s!==w){const n=s+Math.sign(w-s)*Math.min(Math.abs(w-s),dt*(w?3.2:2.6));c.userData.s=n;busy=true;const u=w?Math.max(0,n*1.5-k*.08):n;c.visible=u>.01;c.scale.setScalar(Math.max(.01,Math.min(1,u)));c.position.y=TOP+(1-Math.min(1,u))*(w?.16:.05)}}));
  const f=this.fly;if(f){busy=true;const u=t-f.t0,P=f.res.path,q=Math.min(P.length-1.001,Math.max(0,u*120)),i=q|0,k=q-i,A=P[i],B=P[Math.min(P.length-1,i+1)];this.live.position.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k);while(f.i<f.res.ev.length&&u>=f.res.ev[f.i].t)cb(f.res.ev[f.i++]);if(u>f.res.t+(f.res.cup>=0?.10:.05)){this.fly=null;this.live.visible=false;this.st=f.st;this.show();done(f)}}return busy}
}
