// The guns: what each one does, how it looks, and how it sits, swings, kicks and reloads in your hands.
import * as THREE from 'three';
import {shapes,NOISE,BUMP3,lowQ} from './zombody.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,S=Math.sin,C=Math.cos,PI=Math.PI,hump=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x));
// key frames: [time,value,...]
const key=(x,k)=>{if(x<=k[0])return k[1];for(let i=2;i<k.length;i+=2)if(x<k[i])return mix(k[i-1],k[i+1],ss(k[i-2],k[i],x));return k[k.length-1]};
// dmg a hit, n pellets, sp spread in degrees (hip, aimed), rpm, mag, max spare. kick: back, up, camera up, camera side, shake
export const GUNS={
 pistol:{n:'Bar Tab',dmg:42,head:2.6,pel:1,sp:[1.1,.12],cone:.5,rpm:390,mag:9,max:81,auto:false,rel:1.55,relE:1.85,range:60,fall:28,kick:[.052,.20,.95,.30,.42],hold:[.070,-.070,-.330],ads:[0,-.0217,-.330],fov:62,force:1.4,wr:.040,stop:.020,move:1,cost:0,ammo:250},
 shotgun:{n:'Last Call',dmg:42,head:1.5,pel:9,sp:[3.7,2.7],cone:1.2,rpm:72,mag:6,max:48,auto:false,rel:.62,shell:1,range:26,fall:9,kick:[.105,.26,3.4,.7,1.0],hold:[.082,-.092,-.300],ads:[0,-.0375,-.255],fov:64,force:2.2,wr:.044,stop:.050,move:.95,cost:500,ammo:250},
 smg:{n:'Happy Hour',dmg:30,head:2.0,pel:1,sp:[2.3,.55],cone:.35,rpm:720,mag:32,max:224,auto:true,rel:1.9,relE:2.35,range:45,fall:18,kick:[.026,.035,.42,.36,.26],hold:[.078,-.080,-.310],ads:[0,-.0345,-.285],fov:62,force:1.0,wr:.034,stop:.012,move:.98,cost:1250,ammo:500},
 rifle:{n:'Old Timer',dmg:190,head:2.8,pel:1,sp:[1.6,.03],cone:1.0,rpm:66,mag:8,max:56,auto:false,rel:.55,shell:1,range:90,fall:60,pierce:3,kick:[.080,.20,2.6,.5,.75],hold:[.080,-.086,-.300],ads:[0,-.0362,-.265],fov:52,force:3.4,wr:.075,stop:.045,move:.95,cost:1000,ammo:400}};
export const GK=Object.keys(GUNS);
const HANDS={pistol:{r:[0,-.020,.052,.30],l:['cup',0,-.020,.052,.30]},shotgun:{r:[0,-.044,.112,.50],l:['fore',0,-.0135,-.270,0]},smg:{r:[0,-.044,.092,.22],l:['fore',0,-.004,-.175,0]},rifle:{r:[0,-.036,.124,.62],l:['fore',0,-.008,-.215,0]}};
export function metal(o={}){const lo=lowQ.v,u={cC:{value:new THREE.Color(o.cloth||'#3d4436')},cG:{value:new THREE.Color(o.glove||'#23211e')},cK:{value:new THREE.Color(o.skin||'#c08a68')},wet:{value:0},camo:{value:o.camo??1}};const m=lo?new THREE.MeshLambertMaterial({color:'#fff'}):new THREE.MeshStandardMaterial({color:'#fff'});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 aC;varying vec3 vB;varying vec4 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vC=aC;');s.fragmentShader='varying vec3 vB;varying vec4 vC;uniform vec3 cC,cG,cK;uniform float wet,camo;float gR=.5,gM=0.,gH=0.;\n'+NOISE+BUMP3+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float m=floor(vC.z*31.875+.5),ao=vC.x,ed=vC.y;vec3 p=vB*4.,c;float n1=fb3(p*14.),n2=vn3(p*60.),n3=vn3(p*190.),sc=vn3(vec3(p.x*220.,p.y*220.,p.z*14.)),wr=smoothstep(.56,.80,ed+.20*(n2-.5)+.10*(n1-.5));
if(m<.5){c=mix(vec3(.030,.034,.042),vec3(.062,.066,.076),n1);c=mix(c,vec3(.60,.58,.54),wr*.85);gR=mix(.30+.16*n2,.26,wr);gM=.92;gH=sc*.00004;}
else if(m<1.5){c=mix(vec3(.105,.106,.104),vec3(.18,.178,.170),n1);c=mix(c,vec3(.72,.69,.63),wr*.8);c=mix(c,vec3(.17,.085,.04),smoothstep(.66,.85,fb3(p*22.+5.))*.45*(1.-ao*.5));gR=mix(.46+.18*n2,.30,wr);gM=.88;gH=n3*.00006;}
else if(m<2.5){vec3 q=vec3(p.x*30.,p.y*30.,p.z*3.6);float g=fb3(q+fb3(p*6.)*3.),l=vn3(vec3(p.x*150.,p.y*150.,p.z*9.));c=mix(vec3(.125,.048,.018),vec3(.40,.19,.075),smoothstep(.25,.80,g))*(.68+.5*l);c=mix(c,vec3(.50,.30,.15),wr*.40);gR=.36+.22*l;gH=(g*.5+l*.5)*.00012;}
else if(m<3.5){c=vec3(.030,.030,.032)*(.8+.7*n1);c=mix(c,vec3(.12),wr*.5);gR=.62;gH=n3*.00010;}
else if(m<4.5){c=mix(vec3(.62,.40,.14),vec3(.92,.70,.32),n1);c=mix(c,vec3(.22,.13,.05),smoothstep(.55,.8,fb3(p*17.+3.))*.6*(1.2-ed));gR=.24+.2*n2;gM=.95;gH=n3*.00004;}
else if(m<5.5){float k=fb3(vB*21.);c=cC*(k>.56?.62:k>.42?1.:1.42);c=mix(cC,c,camo);c*=.80+.38*step(.5,fract(vB.x*620.))*step(.5,fract((vB.y+vB.z)*620.))+.2*n2;c=mix(c,vec3(.10,.07,.05),smoothstep(.55,.8,n1)*.4);gR=.94;gH=n3*.00020+n2*.00030;}
else if(m<6.5){c=cG*(.7+.7*n1);c=mix(c,cG*2.6+.03,wr*.55);gR=.58+.2*n2;gH=vn3(vB*620.)*.00022+n3*.0001;}
else if(m<7.5){c=cK*(.86+.24*n1);c=mix(c,c*vec3(1.06,.72,.64),smoothstep(.40,.75,ed)*.5);c=mix(c,vec3(.16,.09,.06),smoothstep(.52,.80,fb3(p*20.+7.))*.55);gR=.52;gH=vn3(vB*900.)*.00010;}
else if(m<8.5){c=vec3(.50,.035,.025)*(.8+.4*n1);gR=.34;}
else{c=vec3(.92,.96,.86);gR=.5;}
c=mix(c,vec3(.13,.006,.006)*(.6+.8*n2),smoothstep(1.-wet*.75,1.08-wet*.75,fb3(p*9.+11.))*step(.01,wet)*.92);
diffuseColor.rgb=c*mix(1.,ao,.82);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=gR;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=gM;').replace('#include <normal_fragment_maps>',lo?'':'#include <normal_fragment_maps>\n{float f=1.-smoothstep(.0002,.0011,length(fwidth(vB)));if(f>.01)normal=mix(normal,bumpN(normal,-vViewPosition,gH*2.),f);}').replace('#include <opaque_fragment>',`outgoingLight*=mix(.35,1.,vC.x);{float m=floor(vC.z*31.875+.5);if(m>8.5)outgoingLight+=vec3(.55,.75,.40);}
{vec3 N=normalize(normal),V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(N,V),0.,1.),3.5);outgoingLight+=vec3(.18,.24,.30)*fr*vC.x*(gl_FrontFacing?.45:0.);if(!gl_FrontFacing)outgoingLight*=.12;}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'zg'+(lo?1:0);return m}
const GM=new Map();
// a gun as a set of parts that can move: also used for the ones on the wall and in other people's hands
export async function gunModel(k,mat){const J=await shapes('g_'+k),g=new THREE.Group();g.p={};for(const n in J.g){if(n==='shell')continue;const m=new THREE.Mesh(J.g[n],mat);m.castShadow=!lowQ.v;m.receiveShadow=!lowQ.v;g.add(m);g.p[n]=m}return g}
class Sp{constructor(k,c){this.x=0;this.v=0;this.k=k;this.c=c}go(d){const n=Math.max(1,Math.ceil(d/.008));for(let i=0;i<n;i++){const h=d/n;this.v+=(-this.k*this.x-this.c*this.v)*h;this.x+=this.v*h}return this.x}}
export class Arms{
 constructor(scene,look){this.sc=scene;this.g=new THREE.Group();scene.add(this.g);this.mat=metal(look);this.G={};this.H={};this.k=null;this.t=0;this.s={z:new Sp(210,20),x:new Sp(170,15),y:new Sp(150,14),r:new Sp(130,13),sx:new Sp(90,13),sy:new Sp(90,13),land:new Sp(110,11),px:new Sp(120,12)};this.ads=0;this.run=0;this.up=0;this.cyc=9;this.act=null;this.bob=0;this.boltBack=0;this.wall=0;this.mel=9}
 async load(k=GK){await Promise.all([...k,'cue'].map(async q=>{const g=await gunModel(q,this.mat);g.visible=false;this.g.add(g);this.G[q]=g;const J=await shapes('g_'+q);if(J.g.shell){const m=new THREE.Mesh(J.g.shell,this.mat);m.visible=false;g.shell=m;this.g.add(m)}}));await Promise.all(['grip','cup','fore','pinch'].map(async h=>{const J=await shapes('g_h_'+h),m=new THREE.Mesh(J.g.hand,this.mat);m.visible=false;const g=new THREE.Group();g.add(m);g.m=m;this.g.add(g);this.H[h]=g}));this.ready=true;return this}
 set(k){if(this.k===k)return;for(const q in this.G){this.G[q].visible=false;if(this.G[q].shell)this.G[q].shell.visible=false}this.k=k;this.G[k].visible=true;this.up=0;this.act=null;this.cyc=9;this.boltBack=0}
 fire(ads){const K=GUNS[this.k].kick,s=this.s,j=()=>Math.random()-.5,q=mix(1,.62,ads);s.z.v+=K[0]*24*q;s.x.v+=K[1]*20*q;s.y.v+=j()*K[1]*7*q;s.r.v+=(j()*1.4+.35)*K[1]*16*q;s.px.v+=j()*.10*q;this.cyc=0}
 // where the muzzle is, in the camera's own space
 muzzle(v){const k=this.k,z={pistol:-.125,shotgun:-.595,smg:-.268,rifle:-.61}[k]||-.2,y={pistol:0,shotgun:.013,smg:0,rifle:.0115}[k]||0;return this.G[k].localToWorld(v.set(0,y,z))}
 eject(v){const k=this.k,p={pistol:[.014,.012,-.030],shotgun:[.022,.008,-.012],smg:[.022,.008,-.030],rifle:[.0,.036,.012]}[k]||[0,0,0];return this.G[k].localToWorld(v.set(...p))}
 // o: ads, run, move (0..1), lookX/Y change in view this frame, air, act:{k:'reload',u,empty,n}, dry, low
 step(d,o){if(!this.k)return;const k=this.k,D=GUNS[k],g=this.G[k],s=this.s,H=HANDS[k];this.t+=d;this.cyc+=d;this.mel+=d;const T=this.t;this.ads=o.ads;this.run+=((o.run?1:0)-this.run)*(1-Math.exp(-d*9));this.up=Math.min(1,this.up+d/.34);this.wall+=((o.wall||0)-this.wall)*(1-Math.exp(-d*12));const A=ss(0,1,this.ads),R=this.run*(1-A),mv=o.move||0;this.bob+=d*(o.run?10.6:7.4)*mv;const b=this.bob;
  s.sx.v-=cl(o.lx||0,-.12,.12)*2.6;s.sy.v+=cl(o.ly||0,-.12,.12)*2.2;for(const q in s)s[q].go(Math.min(d,.05));
  const am=mix(1,.12,A)*mv*(1+R*.9);let x=mix(D.hold[0],D.ads[0],A),y=mix(D.hold[1],D.ads[1],A),z=mix(D.hold[2],D.ads[2],A),rx=0,ry=mix(.035,0,A),rz=mix(-.02,0,A);
  // breathing, then the walk: a figure of eight, heavier on the step
  x+=S(T*.9)*.0012*(1-A*.8)+S(b)*.0085*am+s.sx.x*.055*mix(1,.4,A);y+=S(T*1.35)*.0016*(1-A*.75)-Math.abs(C(b))*.0095*am+.004*am+s.sy.x*.055*mix(1,.4,A)-s.land.x*.05;rx+=S(T*1.35+.6)*.003*(1-A)-s.sy.x*.42*mix(1,.35,A)+S(b*2)*.010*am;ry+=s.sx.x*.62*mix(1,.30,A)+S(b)*.012*am;rz+=s.sx.x*.75*mix(1,.3,A)+S(b)*.022*am;
  // running: gun up across the body
  x+=R*(-.030+S(b)*.022);y+=R*(-.012-Math.abs(C(b))*.020);z+=R*.045;ry+=R*(.62+S(b)*.07);rx+=R*(-.22+S(b*2)*.05);rz+=R*(.30+S(b)*.10);
  // too close to a wall, coming up, and the kick
  z+=this.wall*.10;y-=this.wall*.02;rx+=this.wall*.55;const u=1-ss(0,1,this.up);y-=u*.22;rx-=u*.75;rz+=u*.25;z+=Math.max(-.02,s.z.x);rx+=s.x.x;ry+=s.y.x;rz+=s.r.x;x+=s.px.x*.1;y+=s.x.x*mix(.020,-.004,A);
  let L={h:H.l[0],p:V(H.l[1],H.l[2],H.l[3]),r:V(H.l[4],0,0),v:1},Rr={p:V(H.r[0],H.r[1],H.r[2]),r:V(H.r[3],0,0)};const P=g.p;if(g.shell)g.shell.visible=false;
  // ---- the parts that move by themselves
  const c=this.cyc;if(k==='pistol'){const e=this.boltBack?1:0;const a=c<.16?key(c,[0,0,.022,1,.055,1,.13,0]):0;P.slide.position.z=Math.max(a,e)*.044;P.ham.rotation.x=-(1-a)*.0+a*.5;P.mag.position.set(0,0,0);P.mag.rotation.set(0,0,0);P.mag.visible=true}
  if(k==='smg'){const e=this.boltBack?1:0,a=c<.09?key(c,[0,0,.018,1,.075,0]):0;P.bolt.position.z=Math.max(a,e)*.052;P.mag.position.set(0,0,0);P.mag.rotation.set(0,0,0);P.mag.visible=true}
  if(k==='shotgun'){const a=hump(.20,.34,.44,.62,c);P.pump.position.z=-.270+a*.105;L.p.z=P.pump.position.z;if(c<.75){rx+=a*.075-hump(.44,.60,.62,.75,c)*.03;rz-=a*.09;y-=a*.010;z+=a*.012}}
  if(k==='rifle'){const a=hump(.16,.36,.46,.68,c);P.lever.position.set(0,0,0);P.lever.rotation.x=0;pivot(P.lever,0,-.030,.030,a*1.05);P.ham.rotation.x=0;pivot(P.ham,0,.012,.108,c<.16?.05:.05+.95*ss(.20,.36,c));Rr.p.y-=a*.030;Rr.p.z-=a*.012;Rr.r.x+=a*.55;if(c<.8){rx+=a*.10;rz+=a*.16;y-=a*.012}}
  // ---- reloading
  const q=o.act;if(q){const e=q.u*(q.empty?D.relE||D.rel:D.rel),n=D.rel;if(k==='pistol'||k==='smg'){const t=q.u*(q.empty?1.0:1.0),tilt=hump(0,.14,.78,.96,t);rz+=tilt*-.42;rx+=tilt*.20;y+=tilt*.030;x-=tilt*.018;ry+=tilt*.12;const out=ss(.10,.20,t),back=ss(.36,.52,t),slap=hump(.50,.545,.56,.62,t);const sm=k==='smg',mz=sm?-.045:.085;
     // the empty one drops, a full one comes up from below
     if(t<.34){P.mag.position.y=-out*out*.42;P.mag.position.z=out*out*(sm?0:.12);P.mag.rotation.x=out*.5;P.mag.visible=t<.27}else{const w=1-back;P.mag.position.set(-.03*w,-.20*w,(sm?.02:.09)*w);P.mag.rotation.set(-.35*w,0,.3*w);P.mag.visible=true}
     y+=slap*.012;rx+=slap*.05;
     const mp=sm?V(-.004,-.150,-.060):V(0,-.118,.082),grab=ss(.02,.12,t),off=ss(.10,.26,t),br=ss(.30,.36,t);const hp=V().copy(L.p);if(t<.62){const w=1-back;hp.lerp(mp,Math.max(grab*(1-off),br));if(t>.12&&t<.36)hp.y-=.30*hump(.12,.24,.30,.38,t);if(t>=.34){hp.set(mp.x-.03*w,mp.y-.20*w,mp.z+(sm?.02:.09)*w)}L.h=t>.08&&t<.60?'pinch':L.h;L.p=hp;L.r=V(sm?-.25:-.1,0,.55)}
     if(q.empty){const a=hump(.70,.80,.84,.92,t);if(sm){P.bolt.position.z=t<.82?.052:.052*(1-ss(.82,.86,t));if(t>.64&&t<.95){const w=hump(.64,.76,.86,.95,t);L.h='fore';L.p.lerp(V(-.020,-.004,-.02),w);if(t>.80&&!q.sl){q.sl=1;s.y.v-=1.1;s.r.v+=1.2}}rz+=a*.10}else{P.slide.position.z=.044*(1-ss(.80,.83,t));if(t>.66&&t<.95){L.p.lerp(V(0,.022,.052),hump(.66,.76,.84,.94,t))}s.x.v-=(t>.80&&!q.sl)?(q.sl=1,1.2):0}}}
    else{// one shell at a time, pushed in with the thumb
     const t=q.u,first=q.i===0,tilt=q.tilt=(q.tilt||0)+((q.end?0:1)-(q.tilt||0))*(1-Math.exp(-d*10));rz+=tilt*(k==='rifle'?-.42:.50);rx+=tilt*.20;y+=tilt*.034;x-=tilt*.022;z+=tilt*.02;if(!q.end){const to=k==='rifle'?V(.018,-.004,-.035):V(.0,-.040,-.022),w=hump(.20,.52,.66,.92,t),far=V(.02,-.24,.06);const p=far.clone().lerp(to,ss(.12,.50,t)).lerp(far,ss(.72,1,t));L.h='pinch';L.p=p.clone().add(V(-.004,-.006,.012));L.r=V(.9,.2,.2);g.shell.visible=t>.08&&t<.66;g.shell.position.copy(p).applyMatrix4(g.matrix);const psh=ss(.50,.66,t);g.shell.position.add(V(0,.006,-.030*psh).applyQuaternion(g.quaternion));g.shell.quaternion.copy(g.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.35*(1-psh),0,0)));y+=hump(.52,.60,.62,.72,t)*.006;rx+=hump(.52,.60,.62,.72,t)*.02}}}
  // the broken cue, for when they are too close
  const m=this.mel,cu=this.G.cue;cu.visible=m<.52;if(m<.52){const w=hump(0,.10,.30,.52,m);x+=w*.05;y-=w*.11;rx-=w*.35;ry-=w*.5;const t=key(m,[0,0,.09,-.25,.20,1,.34,.8,.52,0]);cu.position.set(mix(-.30,-.02,cl(t+.25)),mix(-.24,-.12,cl(t+.25)),mix(-.10,-.52,cl(t)));cu.rotation.set(.25,mix(.9,-.35,cl(t)),.4);L.free=[cu.position.clone().add(V(-.02,-.02,.20).applyEuler(cu.rotation)),V(.2,mix(.9,-.35,cl(t)),.5)];L.h='fore'}
  g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');g.updateMatrix();for(const h in this.H)this.H[h].m.visible=false;const put=(h,p,r)=>{const e=this.H[h];e.m.visible=true;e.position.copy(p).applyMatrix4(g.matrix);e.quaternion.copy(g.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r.x,r.y,r.z,'YXZ')))};put('grip',Rr.p,Rr.r);if(L.free){const e=this.H[L.h];e.m.visible=true;e.position.copy(L.free[0]);e.quaternion.setFromEuler(new THREE.Euler(L.free[1].x,L.free[1].y,L.free[1].z))}else put(L.h,L.p,L.r)}
}
// turn a part about a point that is not its own middle
function pivot(m,x,y,z,a){m.rotation.x=a;const c=C(a),s=S(a);m.position.set(0,y-(y*c-z*s),z-(y*s+z*c))}
