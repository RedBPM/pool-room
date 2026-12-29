// What is between somebody's eyes and the TV while a video is on. Nothing may ever be drawn over YouTube's player, so a small
// overlap makes whatever is in the way fade out, and a big one hides the video until there is a clear view again.
import * as THREE from 'three';
import {T} from './room.js';
import {TV} from './tv.js';
const NX=13,NY=8,HIDE=.46,SHOW=.38,WAIT=.35;
const P=new THREE.Vector3(),Q=new THREE.Vector3();
// the hanging lights: three shades, the bar they hang from, and its chains
const RY=1.86;
function lights(a,b){const dz=b.z-a.z;if(Math.abs(dz)<1e-4)return false;const t0=(T.z-.21-a.z)/dz,t1=(T.z+.21-a.z)/dz,lo=Math.max(0,Math.min(t0,t1)),hi=Math.min(1,Math.max(t0,t1));if(lo>=hi)return false;
 const m=(T.z-a.z)/dz;if(m>0&&m<1){const x=a.x+(b.x-a.x)*m-T.x,y=a.y+(b.y-a.y)*m;if(Math.abs(y-RY-.008)<.05&&Math.abs(x)<.80)return true;if(y>RY&&y<2.35&&Math.abs(Math.abs(x)-(.5+.08*(y-RY-.03)/.41))<.018)return true;if(y>1.73&&y<RY)for(const s of[-.5,0,.5])if(Math.abs(x-s)<.045)return true}
 for(let i=0;i<=14;i++){const t=lo+(hi-lo)*i/14,y=a.y+(b.y-a.y)*t;if(y<1.555||y>1.75)continue;const u=(y-1.56)/.185,r=.195*(.2+.8*Math.pow(Math.max(0,1-u),.82))+.006,z=a.z+dz*t-T.z,x=a.x+(b.x-a.x)*t-T.x;for(const s of[-.5,0,.5])if((x-s)*(x-s)+z*z<r*r)return true}return false}
// a person: a body with a head on top. h is how high the head goes
function person(a,b,p,h){const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz;if(L<1e-6)return false;const t=((p.x-a.x)*dx+(p.z-a.z)*dz)/L;if(t<=.02||t>=1)return false;const x=a.x+dx*t-p.x,z=a.z+dz*t-p.z,y=a.y+(b.y-a.y)*t,d=x*x+z*z;return y<h-.26?d<.1:y<h?d<.026:false}
export class Clear{
 constructor(){this.hid=false;this.want=false;this.at=0;this.t=0;this.f=new Map();this.cov=0}
 // folk: [{o: thing to fade, p: where they stand, h: how tall}], bar: the lights. on: there is a picture to keep clear
 look(t,cam,on,bar,folk){if(!on){this.hid=this.want=false;for(const f of this.f.values())f.w=0;return}if(t-this.t<.09)return;this.t=t;const L=[{o:bar,k:0},...folk.map(f=>({...f,k:1}))].map(o=>({...o,n:0}));let c=0;
  for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){Q.set(TV.x+(i/(NX-1)-.5)*TV.w*1.02,TV.y+(j/(NY-1)-.5)*TV.h*1.02,TV.z);let any=false;for(const o of L)if(o.k?person(cam.position,Q,o.p,o.h):lights(cam.position,Q)){o.n++;any=true}if(any)c++}
  c/=NX*NY;this.cov=c;const w=c>(this.hid?SHOW:HIDE);if(w!==this.want){this.want=w;this.at=t}if(w!==this.hid&&t-this.at>WAIT)this.hid=w;
  for(const o of L){let f=this.f.get(o.o);if(o.n&&!this.hid){if(!f)this.f.set(o.o,f={a:1,w:0,seen:t});f.seen=t;f.w=1}else if(f&&(this.hid||t-f.seen>.4))f.w=0}
  for(const[o,f]of this.f)if(!L.some(l=>l.o===o))f.w=0}
 // fading, one thing at a time. True while anything changes
 step(d){let ch=false;for(const[o,f]of this.f){const g=f.w?0:1;if(f.a===g){if(g===1){this.f.delete(o);this.back(o,f);ch=true}continue}f.a=g?Math.min(1,f.a+d*4.5):Math.max(0,f.a-d*4.5);ch=true;if(!f.m){f.m=new Map();o.traverse(q=>{if(!q.material||Array.isArray(q.material))return;const m=q.material.clone();m.onBeforeCompile=q.material.onBeforeCompile;m.customProgramCacheKey=q.material.customProgramCacheKey;m.transparent=true;f.m.set(q,[q.material,m,q.material.opacity])})}for(const[q,[k,m,op]]of f.m){if(q.material===k)q.material=m;m.opacity=op*f.a}o.userData.gone=f.a<=0}return ch}
 back(o,f){if(f.m)for(const[q,[k,m]]of f.m){if(q.material===m)q.material=k;m.dispose()}o.userData.gone=false}
 // called just before drawing, and undone straight after, so nothing else that sets who is visible gets confused
 veil(){this.v=[];for(const o of this.f.keys())if(o.userData.gone&&o.visible){o.visible=false;this.v.push(o)}}
 unveil(){for(const o of this.v||[])o.visible=true;this.v=[]}
}
