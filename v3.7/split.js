// Split the G: two pints on the window sill. One drink each, and the bottom of the head has to stop on the bar of the G.
// The pints, how fast they go down and what counts are in here. No buttons or messages.
import * as THREE from 'three';
import {R} from './room.js';
export const SY=.924,PX=.075,GAP=.075,SZ=-R.Z+.054,GZ=-R.Z+.19,HT=.152,GB=.080,L0=.118,LOW=.012,PERFECT=1;
export const out=L=>Math.round((L-GB)*1e4)/10; // how far out, in millimetres to one place. Plus means too much left, minus means drank too much
// every pint is a little different: how deep the head is, and how fast it comes
export const pour=()=>({h:.0125+Math.random()*.006,f:.88+Math.random()*.26});
export const fresh=p=>({p,pt:[pour(),pour()],res:[null,null],at:Date.now()});
// metres a second, u seconds into the drink
const flow=(u,f)=>(.0040+.0046*u)*f;
const rOut=y=>{const u=Math.max(0,Math.min(1,y/HT));return .0305+.0085*u+.0062*Math.exp(-((u-.74)**2)/.022)-.0012*Math.exp(-(u**2)/.004)+.0005*(u>.97?1:0)};
const prof=(d,a,b,n)=>[...Array(n+1).keys()].map(i=>{const y=a+(b-a)*i/n;return new THREE.Vector2(rOut(y)-d,y)});
function letter(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),W=512,m=W/2;
 // a plain capital G, drawn here so that its bar sits exactly on the middle of the picture
 const g=(e,s)=>{x.fillStyle=s;x.strokeStyle=s;x.lineJoin='round';x.lineWidth=e;x.beginPath();x.ellipse(m-8,m,166+e*.5,196+e*.5,0,-.80,.60,true);x.lineTo(m+128+e*.4,m+110);x.ellipse(m-2,m,98-e*.5,160-e*.5,0,.72,-.95,false);x.closePath();x.fill();
  // the top serif, the stem and the bar
  x.fillRect(m+92-e*.5,m-186-e*.5,34+e,96+e);x.fillRect(m+66-e*.5,m-4,72+e,176+e*.5);x.fillRect(m+10-e*.5,m-15-e*.5,176+e,30+e)};
 x.shadowColor='#000a';x.shadowBlur=10;g(26,'#1a0d04');x.shadowBlur=0;g(0,'#e3a02e');x.globalCompositeOperation='source-atop';const q=x.createLinearGradient(0,60,0,450);q.addColorStop(0,'#ffe39acc');q.addColorStop(.45,'#ffffff00');q.addColorStop(1,'#8a560eaa');x.fillStyle=q;x.fillRect(0,0,W,W);x.globalCompositeOperation='source-over';const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
let GEO=null;
class Pint{
 constructor(sc){GEO??={gl:new THREE.LatheGeometry([new THREE.Vector2(0,.0005),new THREE.Vector2(.028,0),...prof(0,.002,HT,26),new THREE.Vector2(rOut(HT)-.0022,HT+.0006),new THREE.Vector2(rOut(HT)-.0024,HT-.003)],44),li:new THREE.LatheGeometry([new THREE.Vector2(0,.008),...prof(.0026,.008,HT-.002,40)],44),le:(()=>{const a=.0500/.0405,g=new THREE.CylinderGeometry(1,1,.058,20,10,true,-a/2,a),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+GB,r=rOut(y)+.0004;P.setX(i,P.getX(i)*r);P.setZ(i,P.getZ(i)*r);P.setY(i,y)}g.computeVertexNormals();return g})(),t:letter()};
  const g=this.g=new THREE.Group();sc.add(g);this.u={uS:{value:0},uH:{value:.015},uB:{value:0},uT:{value:0},uK:{value:0},uC:{value:new THREE.Vector3()},uM:{value:.133},uE:{value:0}};
  const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.42,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);s.vertexShader='varying vec3 vW,vO;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvO=position;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='varying vec3 vW,vO;uniform float uS,uH,uB,uT,uK,uM,uE;uniform vec3 uC;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float wy=vW.y+uK*(vW.x-uC.x),an=atan(vO.x,vO.z),dp=uS-wy;vec2 q=vec2(an*9.,vO.y*170.);vec3 cream=vec3(.86,.72,.50)*(.93+.12*n2(q*3.));
   if(dp<0.){float lc=n2(q*vec2(1.1,.8))*.65+n2(q*3.1)*.35;if(vO.y>uM||lc<.60+.9*max(0.,-dp-.004)*8.)discard;diffuseColor.rgb=cream*.80;}
   else if(!gl_FrontFacing)diffuseColor.rgb=vec3(.93,.81,.60)*(.95+.08*n2(vW.xz*900.));
   else{float b=dp-uH,ed=(n2(vec2(an*5.,uT*1.2))-.5)*.004*uB;float k=smoothstep(-.0007-.006*uB,.0007+.006*uB,b+ed);
    vec3 st=vec3(.012,.006,.004);float fall=n2(vec2(an*16.,vO.y*130.+uT*7.))*.6+n2(vec2(an*34.,vO.y*260.+uT*11.))*.4;st=mix(st,vec3(.34,.20,.10),uB*exp(-max(b,0.)*24.)*(.25+.95*smoothstep(.38,.75,fall)));st+=vec3(.05,.008,.002)*smoothstep(.03,.0,vO.y);diffuseColor.rgb=mix(cream,st,k);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uE*(.72+.28*cos(atan(vO.x,vO.z)));')};m.customProgramCacheKey=()=>'stout';
  this.li=new THREE.Mesh(GEO.li,m);this.li.castShadow=true;const gm=new THREE.MeshStandardMaterial({color:'#dfe8ec',roughness:.06,metalness:.1,transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide});this.gl=new THREE.Mesh(GEO.gl,gm);this.gl.renderOrder=3;const lm=new THREE.MeshStandardMaterial({map:GEO.t,transparent:true,alphaTest:.02,roughness:.45,depthWrite:false,emissive:'#fff',emissiveMap:GEO.t,emissiveIntensity:.22});this.le=new THREE.Mesh(GEO.le,lm);this.le.renderOrder=2;g.add(this.li,this.gl,this.le);this.set(L0,.015)}
 // L: where the bottom of the head is, up the middle of the glass. a: how far it is tipped. k: slosh
 set(L,h,a=0,k=0,blur=0){this.L=L;this.h=h;this.a=a;this.k=k;this.b=blur}
 place(x,y,z,t){const g=this.g;g.position.set(x,y,z);g.rotation.set(0,0,this.a);g.updateMatrixWorld();const s=this.u,ca=Math.cos(this.a),sa=Math.sin(this.a);s.uC.value.set(x-sa*this.L,y+ca*this.L,z);s.uS.value=y+ca*this.L+this.h;s.uH.value=this.h;s.uB.value=this.b;s.uK.value=this.k;s.uT.value=t%600}
}
export class Split{
 constructor(sc){this.st=null;this.pt=[new Pint(sc),new Pint(sc)];this.x=[PX-GAP,PX+GAP];this.home=[{h:.015},{h:.0145}];this.me=[];this.pull=0;const l=this.line=new THREE.Mesh(new THREE.BoxGeometry(.30,.0009,.0009),new THREE.MeshBasicMaterial({color:'#ffd34a',depthTest:false,transparent:true}));l.renderOrder=9;l.visible=false;sc.add(l);this.rest(0)}
 // a bit of light of their own while you play, whatever the room lights are doing
 glow(e){for(const p of this.pt){p.u.uE.value=e*.62;p.le.material.emissiveIntensity=.22+e*.55;p.gl.material.emissive.setRGB(.10*e,.12*e,.13*e)}}
 rest(t){this.glow(0);this.pt.forEach((p,i)=>{p.set(L0,this.home[i].h);p.u.uM.value=.133;p.place(this.x[i],SY,SZ,t);p.g.visible=true});this.line.visible=false}
 // solo: practice, with one pint
 begin(st,t,solo=false){this.st=st;this.solo=solo;this.t0=t;this.go=t+3.7;this.pl=[0,1].map(i=>({s:solo&&i?'none':'wait',L:L0,a:0,v:0,u:0,k:0,b:0}));this.doneAt=0;this.pull=0;this.cn=9}
 finish(){this.st=null;this.pull=0;this.line.visible=false;this.pt.forEach(p=>p.g.visible=true)}
 press(i,t){const p=this.pl?.[i];if(!this.st||!p||p.s!=='wait'||t<this.go)return false;p.s='drink';p.u=0;return true}
 release(i){const p=this.pl?.[i];if(!this.st||!p||p.s!=='drink')return false;p.s='tail';p.tl=0;return true}
 // somebody else's pint, from what their game says
 other(i,m){const p=this.pl?.[i];if(!p||p.s==='down')return;p.far={L:m.L,a:m.a};if(p.s==='wait')p.s='far'}
 down(i,L){const p=this.pl?.[i];if(!p||p.s==='down')return;p.L=L;p.s='down';p.dt=0;p.a0=p.a;this.st.res[i]=out(L)}
 get over(){return!!this.st&&this.pl.every(p=>p.s==='down'||p.s==='none')}
 // hide: which pints not to draw. ev(what,i) for sounds. mine: the pints this computer is in charge of
 step(d,t,{hide=[],mine=[],ev=()=>{}}={}){if(!this.st){let moving=false;if(this.pull>0){this.pull=0;moving=true}this.rest(t);return moving}
  this.pull=Math.min(1,this.pull+d*1.6);const e=this.pull*this.pull*(3-2*this.pull);this.glow(e);const c=Math.ceil(this.go-t);if(c!==this.cn&&c<=3&&c>=0){this.cn=c;ev(c?'count':'go',c)}
  this.pl.forEach((p,i)=>{const q=this.st.pt[i],P=this.pt[i];if(p.s==='none'){P.g.visible=false;return}const sd=i?-1:1;let ta=0;
   if(p.s==='drink'||p.s==='tail'){if(p.s==='drink'){p.u+=d;p.v+=(flow(p.u,q.f)-p.v)*Math.min(1,d*12)}else{p.tl+=d;p.v*=Math.exp(-d*9)}p.L=Math.max(LOW,p.L-p.v*d);ta=Math.atan2(HT-(p.L+q.h)-.002,rOut(HT)-.003);if(p.s==='tail')ta*=Math.max(0,1-p.tl/.30);p.b=Math.min(1,p.b+d*1.5);
    if((p.s==='tail'&&p.tl>.42||p.L<=LOW)&&mine.includes(i)){this.down(i,p.L);ev('down',i)}}
   else if(p.s==='far'&&p.far){p.L+=(p.far.L-p.L)*Math.min(1,d*9);ta=p.far.a;p.b=Math.min(1,p.b+d*1.5)}
   else if(p.s==='down'){p.dt+=d;p.b=Math.max(0,Math.min(p.b,1.15-p.dt/2.3));if(p.dt>1.1&&!p.ck){p.ck=1}}
   p.a+=(ta-p.a)*Math.min(1,d*(p.s==='down'?9:7));const dr=p.s==='drink'||p.s==='tail'||p.s==='far';p.w=(p.w||0)+((dr?1:p.s==='down'?Math.max(0,1-p.dt*1.4):0)-(p.w||0))*Math.min(1,d*6);p.k=p.w*(.085*Math.sin(t*7.3+i)+.05*Math.sin(t*11.9+i*2));
   const lift=dr?1:0;p.y=(p.y||0)+(lift-(p.y||0))*Math.min(1,d*7);P.u.uM.value=p.L<L0-.002?.118+q.h:.2;P.set(p.L,q.h*(1+.35*p.b),sd*p.a,p.k,p.b);P.place(this.x[i],SY+e*.018+p.y*.045,SZ+(GZ-SZ)*e,t);P.g.visible=!hide.includes(i)});
  if(this.over&&!this.doneAt){this.doneAt=t+2.6;ev('settle')}const r=!!this.doneAt&&t>this.doneAt;if(r){const w=Math.min(1,(t-this.doneAt)/.45);this.line.visible=true;this.line.position.set(this.solo?this.x[0]:PX,SY+.018+GB,GZ+.047);this.line.scale.x=w*(this.solo?.5:1);if(!this.told){this.told=1;ev('reveal')}}else this.told=0;return true}
 // who won: 0, 1, or -1 for a draw
 get winner(){const a=Math.abs(this.st.res[0]),b=Math.abs(this.st.res[1]);return Math.abs(a-b)<.05?-1:a<b?0:1}
}
