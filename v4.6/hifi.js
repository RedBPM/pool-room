// The hi-fi in the corner. Everyone hears the same tune at the same point; each person sets their own volume.
// All the music is free to share under Creative Commons licences, credited below and in the hi-fi window. Volume-levelled and re-encoded for this game.
import * as THREE from 'three';
import {ctx} from './audio.js';
export const STYLES=["80s songs", "Rock and indie", "Soul, blues and funk", "Dance and party", "80s instrumentals"];
// t name, f file, l seconds, a who made it, g style, c and cu the licence, u where it came from
export const TRACKS=[
 {"t": "Hurricane", "f": "hurricane", "l": 229.4, "a": "Hans Atom", "g": 0, "c": "CC BY 3.0", "cu": "https://creativecommons.org/licenses/by/3.0/", "u": "https://ccmixter.org/files/hansatom/54501"},
 {"t": "Imagination Blurs the Lines", "f": "imagination", "l": 290.4, "a": "ScOmBer", "g": 0, "c": "CC BY-NC 4.0", "cu": "https://creativecommons.org/licenses/by-nc/4.0/", "u": "https://ccmixter.org/files/scomber/69833"},
 {"t": "Black Lullaby", "f": "black-lullaby", "l": 272.1, "a": "Keytronic", "g": 0, "c": "CC BY-NC 3.0", "cu": "https://creativecommons.org/licenses/by-nc/3.0/", "u": "https://ccmixter.org/files/Keytronic/48827"},
 {"t": "Tears of Technology", "f": "tears-of-technology", "l": 249.6, "a": "Coruscate", "g": 0, "c": "CC BY 3.0", "cu": "https://creativecommons.org/licenses/by/3.0/", "u": "https://ccmixter.org/files/coruscate/33502"},
 {"t": "Echoplex", "f": "echoplex", "l": 285.3, "a": "Nine Inch Nails", "g": 1, "c": "CC BY-NC-SA 3.0 US", "cu": "https://creativecommons.org/licenses/by-nc-sa/3.0/us/", "u": "https://archive.org/details/nine_inch_nails_the_slip"},
 {"t": "Making Me Nervous", "f": "making-me-nervous", "l": 156.9, "a": "Brad Sucks", "g": 1, "c": "CC BY-NC 4.0", "cu": "https://creativecommons.org/licenses/by-nc/4.0/", "u": "https://archive.org/details/bs-i-dont-know-what-im-doing-remastered"},
 {"t": "Sick as a Dog", "f": "sick-as-a-dog", "l": 194.7, "a": "Brad Sucks", "g": 1, "c": "CC BY-NC 4.0", "cu": "https://creativecommons.org/licenses/by-nc/4.0/", "u": "https://archive.org/details/bs-i-dont-know-what-im-doing-remastered"},
 {"t": "Go", "f": "go", "l": 226.4, "a": "Josh Woodward", "g": 1, "c": "CC BY 3.0", "cu": "https://creativecommons.org/licenses/by/3.0/", "u": "https://archive.org/details/JoshWoodwardSelection"},
 {"t": "Let It In", "f": "let-it-in", "l": 241.4, "a": "Josh Woodward", "g": 1, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://archive.org/details/JoshWoodward-Ashes"},
 {"t": "A Girl Like You", "f": "a-girl-like-you", "l": 233.9, "a": "Admiral Bob", "g": 2, "c": "CC BY-NC 3.0", "cu": "https://creativecommons.org/licenses/by-nc/3.0/", "u": "https://ccmixter.org/files/admiralbob77/35195"},
 {"t": "Everything", "f": "everything", "l": 198.2, "a": "Doghouse Riley", "g": 2, "c": "CC BY-NC 3.0", "cu": "https://creativecommons.org/licenses/by-nc/3.0/", "u": "https://ccmixter.org/files/Doghouse/15044"},
 {"t": "Soul Walking", "f": "soul-walking", "l": 202.2, "a": "Juanitos", "g": 2, "c": "CC BY-SA 2.0 FR", "cu": "https://creativecommons.org/licenses/by-sa/2.0/fr/", "u": "https://archive.org/details/Soul_Africa-6615"},
 {"t": "Open Up Your Eyes", "f": "open-up-your-eyes", "l": 279.6, "a": "ScOmBer", "g": 2, "c": "CC BY-NC 3.0", "cu": "https://creativecommons.org/licenses/by-nc/3.0/", "u": "https://ccmixter.org/files/scomber/24536"},
 {"t": "Welcome in the House of F.U.N.", "f": "house-of-fun", "l": 161.6, "a": "Juanitos", "g": 3, "c": "CC BY-SA 2.0 FR", "cu": "https://creativecommons.org/licenses/by-sa/2.0/fr/", "u": "https://archive.org/details/Welcome_in_the_House_of_FUN-8917"},
 {"t": "Hey", "f": "hey", "l": 141.2, "a": "Juanitos", "g": 3, "c": "CC BY-SA 2.0 FR", "cu": "https://creativecommons.org/licenses/by-sa/2.0/fr/", "u": "https://archive.org/details/Welcome_in_the_House_of_FUN-8917"},
 {"t": "What the Hell?", "f": "what-the-hell", "l": 179.4, "a": "texasradiofish", "g": 3, "c": "CC BY-NC 3.0", "cu": "https://creativecommons.org/licenses/by-nc/3.0/", "u": "https://ccmixter.org/files/texasradiofish/56758"},
 {"t": "World Below the Brine", "f": "world-below-the-brine", "l": 306.0, "a": "Mana Junkie", "g": 3, "c": "CC BY 3.0", "cu": "https://creativecommons.org/licenses/by/3.0/", "u": "https://ccmixter.org/files/mana_junkie/64408"},
 {"t": "Newer Wave", "f": "newer-wave", "l": 174.7, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"},
 {"t": "Eighties Action", "f": "eighties-action", "l": 171, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"},
 {"t": "Voltaic", "f": "voltaic", "l": 196.1, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"},
 {"t": "Who Likes to Party", "f": "who-likes-to-party", "l": 257.5, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"},
 {"t": "Miami Nights", "f": "miami-nights-extended-theme", "l": 201.2, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"},
 {"t": "Neon Laser Horizon", "f": "neon-laser-horizon", "l": 178.6, "a": "Kevin MacLeod", "g": 4, "c": "CC BY 4.0", "cu": "https://creativecommons.org/licenses/by/4.0/", "u": "https://incompetech.com"}];
const BASE=new URL('./music/',import.meta.url).href,GAP=1.2;
export class Hifi{
 constructor(scene){this.on=false;this.i=0;this.t0=0;this.vol=.5;this.el=null;this.err=false;this.acc=0;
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
   const d=cam.position.distanceTo(this.pos),far=.42+.58/(1+(d/2)**2);const ac=ctx();this.g.gain.setTargetAtTime(this.vol*this.vol*.55*far*(this.duck??1)*(this.hush?0:1),ac.currentTime,(this.duck??1)<1||this.hush?.12:.4);if(this.pan){const v=this.pos.clone().sub(cam.position).normalize(),r=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion);this.pan.pan.setTargetAtTime(v.dot(r)*.45,ac.currentTime,.1)}}
  if(this.acc>1)this.acc=0;this.dr=(this.dr||0)+dt;if(this.dr>.11){this.dr=0;this.draw(1);return true}return false}
 draw(on){const x=this.x;x.fillStyle='#050a08';x.fillRect(0,0,256,64);this.lit=!!on;if(!on){x.fillStyle='#1c3a30';x.font='600 26px Oswald';x.textAlign='center';x.textBaseline='middle';x.fillText('STANDBY',128,34)}else{if(this.an)this.an.getByteFrequencyData(this.bins);for(let i=0;i<12;i++){const v=this.an?this.bins[2+Math.floor(i*i*.55)]/255:0;this.lev[i]=Math.max(v,this.lev[i]*.8);const n=Math.round(this.lev[i]*7);for(let k=0;k<7;k++){x.fillStyle=k<n?(k>5?'#ff5a3a':k>3?'#ffc23a':'#46e0b0'):'#0f1f1a';x.fillRect(8+i*20,54-k*8,16,6)}}}this.t.needsUpdate=true}
 hit(ray){const h=this.hitbox;h.visible=true;h.updateMatrixWorld();const q=ray.intersectObject(h)[0];h.visible=false;return q&&q.distance<4.6?q.distance:0}
}
