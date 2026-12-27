// The hi-fi in the corner. Everyone hears the same tune at the same point; each person sets their own volume.
// Music by Kevin MacLeod (incompetech.com), Creative Commons Attribution 4.0. Volume-levelled and re-encoded for this game.
import * as THREE from 'three';
import {ctx} from './audio.js';
export const TRACKS=[['Newer Wave','newer-wave',174.7],['Eighties Action','eighties-action',171],['I Feel You','i-feel-you',188.1],['Laser Groove','laser-groove',168.1],['Nowhere Land','nowhere-land',132.1],['Voltaic','voltaic',196.1],['Aerosol of my Love','aerosol-of-my-love',141.9],['Who Likes to Party','who-likes-to-party',257.5],['Miami Nights','miami-nights-extended-theme',201.2],['Neon Laser Horizon','neon-laser-horizon',178.6],['Laserpack','laserpack',185.7],['Mega Hyper Ultrastorm','mega-hyper-ultrastorm',193.2],['Ouroboros','ouroboros',161.6],['Disco Medusae','disco-medusae',221.3],['Miami Viceroy','miami-viceroy',267.7],['Cruising for Goblins','cruising-for-goblins',148.8]].map(([t,f,l])=>({t,f,l}));
const BASE=new URL('./music/',import.meta.url).href,GAP=1.2;
export class Hifi{
 constructor(scene){this.on=false;this.i=0;this.t0=0;this.vol=.6;this.el=null;this.err=false;this.acc=0;
  // a little level display on the front of the amp, and a box to click on
  const G=new THREE.Group();G.position.set(-2.36,0,1.93);G.rotation.y=Math.PI*.80;scene.add(G);const c=this.c=document.createElement('canvas');c.width=256;c.height=64;this.x=c.getContext('2d');const t=this.t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=this.m=new THREE.Mesh(new THREE.PlaneGeometry(.17,.044),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(.12,.949,.1335);G.add(m);
  const h=this.hitbox=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.34),new THREE.MeshBasicMaterial());h.position.set(.12,.98,0);h.visible=false;G.add(h);this.pos=new THREE.Vector3(.12,1,.1);G.updateMatrixWorld(true);G.localToWorld(this.pos);this.lev=new Array(12).fill(0);this.draw(0)}
 now(){return performance.now()/1000}
 // where the tune has got to; moves on to the next one by itself
 at(){let p=this.now()-this.t0;while(this.on&&p>TRACKS[this.i].l+GAP){p-=TRACKS[this.i].l+GAP;this.t0+=TRACKS[this.i].l+GAP;this.i=(this.i+1)%TRACKS.length;this.changed?.()}return p}
 set(on,i,p=0){this.on=!!on;this.i=((i|0)%TRACKS.length+TRACKS.length)%TRACKS.length;this.t0=this.now()-Math.max(0,p);this.err=false;this.load()}
 state(){const p=this.at();return{on:this.on?1:0,i:this.i,p:Math.round(p*100)/100}}
 load(){if(!this.on){this.el?.pause();return}const ac=ctx();if(!ac)return;if(!this.el){const e=this.el=new Audio();e.preload='auto';e.crossOrigin='anonymous';e.onerror=()=>{this.err=true;this.changed?.()};const s=ac.createMediaElementSource(e),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;const b=ac.createBiquadFilter();b.type='highpass';b.frequency.value=60;this.g=ac.createGain();this.g.gain.value=0;this.pan=ac.createStereoPanner?.();this.an=ac.createAnalyser();this.an.fftSize=256;this.bins=new Uint8Array(128);s.connect(f);f.connect(b);b.connect(this.an);b.connect(this.g);if(this.pan){this.g.connect(this.pan);this.pan.connect(ac.destination)}else this.g.connect(ac.destination)}
  const u=BASE+TRACKS[this.i].f+'.m4a';if(this.el.src!==u){this.el.src=u;this.seek=true}this.kick()}
 kick(){if(this.on&&this.el&&this.el.paused&&!this.err)this.el.play().catch(()=>{})}
 tick(dt,cam){if(!this.on){if(this.lit){this.lit=false;this.draw(0);return true}return false}this.acc+=dt;const i=this.i,p=this.at();if(i!==this.i)this.load();if(!this.el){if(ctx())this.load()}
  if(this.el&&this.g){const e=this.el,L=TRACKS[this.i].l;if(p<L-.2&&e.readyState>=1){if(e.paused&&this.acc>.9)this.kick();if((this.seek||this.acc>1)&&Math.abs(e.currentTime-p)>(this.seek?.15:.7)){try{e.currentTime=p}catch{}this.seek=false}}
   const d=cam.position.distanceTo(this.pos),far=.42+.58/(1+(d/2)**2);const ac=ctx();this.g.gain.setTargetAtTime(this.vol*this.vol*.55*far,ac.currentTime,.08);if(this.pan){const v=this.pos.clone().sub(cam.position).normalize(),r=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion);this.pan.pan.setTargetAtTime(v.dot(r)*.45,ac.currentTime,.1)}}
  if(this.acc>1)this.acc=0;this.dr=(this.dr||0)+dt;if(this.dr>.11){this.dr=0;this.draw(1);return true}return false}
 draw(on){const x=this.x;x.fillStyle='#050a08';x.fillRect(0,0,256,64);this.lit=!!on;if(!on){x.fillStyle='#1c3a30';x.font='600 26px Oswald';x.textAlign='center';x.textBaseline='middle';x.fillText('STANDBY',128,34)}else{if(this.an)this.an.getByteFrequencyData(this.bins);for(let i=0;i<12;i++){const v=this.an?this.bins[2+Math.floor(i*i*.55)]/255:0;this.lev[i]=Math.max(v,this.lev[i]*.8);const n=Math.round(this.lev[i]*7);for(let k=0;k<7;k++){x.fillStyle=k<n?(k>5?'#ff5a3a':k>3?'#ffc23a':'#46e0b0'):'#0f1f1a';x.fillRect(8+i*20,54-k*8,16,6)}}}this.t.needsUpdate=true}
 hit(ray){const h=this.hitbox;h.visible=true;h.updateMatrixWorld();const q=ray.intersectObject(h)[0];h.visible=false;return q&&q.distance<4.6?q.distance:0}
}
