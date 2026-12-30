// Graphics levels, and measuring how fast this computer is running the game.
import * as THREE from 'three';
export const LEVELS=['low','medium','high'];
export const Q={level:'high',det:1};
export function setQ(l){Q.level=l;Q.det={low:.42,medium:.65,high:1}[l]}
const n=(v,min)=>Math.max(min,Math.round(v*Q.det));
// round shapes with fewer sides on lower levels
export const SG=(r,w=32,h=16,...a)=>new THREE.SphereGeometry(r,n(w,6),n(h,4),...a);
export const CG=(a,b,h,s=32,...x)=>new THREE.CylinderGeometry(a,b,h,n(s,6),...x);
export const LG=(p,s=12,...x)=>new THREE.LatheGeometry(p,n(s,8),...x);
export const TG=(r,t,a=12,b=48,...x)=>new THREE.TorusGeometry(r,t,n(a,4),n(b,8),...x);
export const KG=(r,l,c=4,s=8)=>new THREE.CapsuleGeometry(r,l,n(c,2),n(s,6));
export const round=v=>Math.max(1,Math.round(v*Q.det));
// cheaper materials for Low: lit per corner, no reflections
const cheap=new Map();
export function lowOf(m){let c=cheap.get(m);if(!c){c=new THREE.MeshLambertMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,alphaTest:m.alphaTest,vertexColors:m.vertexColors});if(m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile){c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey}if(m.metalness>.6)c.color=m.color.clone().multiplyScalar(.85);cheap.set(m,c)}return c}
export function syncCheap(ms){for(const m of ms){const c=cheap.get(m);if(c)c.emissiveIntensity=m.emissiveIntensity}}
export function dress(root,low){root.traverse(o=>{if(!o.isMesh||o.userData.ball)return;const m=o.userData.hi||o.material;if(!m.isMeshStandardMaterial)return;if(low){o.userData.hi=m;o.material=lowOf(m)}else if(o.userData.hi){o.material=o.userData.hi;o.userData.hi=null}})}
export function gpuInfo(gl){let s='';try{const e=gl.getExtension('WEBGL_debug_renderer_info');s=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')}catch{}const soft=/swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(s);const m=s.match(/ANGLE \([^,]*,\s*(.+?)(?:\s+\(0x[0-9a-f]+\))?(?:\s+Direct3D.*|,.*)?\)$/i);return{name:(m?m[1]:s).replace(/\s+/g,' ').trim().slice(0,60)||'Unknown',soft}}
export function guess(gpu,touch){if(gpu.soft)return'low';if(/intel|uhd|iris|hd graphics|vega|radeon\(tm\) graphics|radeon graphics|mali|adreno|powervr/i.test(gpu.name))return touch?'low':'medium';return touch?'medium':'high'}
// times of the last frames that were drawn back to back
export class Meter{constructor(){this.d=[];this.last=0}
 tick(t,drew){if(!drew){this.last=0;return}if(this.last){const x=t-this.last;if(x<1500){this.d.push(x);if(this.d.length>150)this.d.shift()}}this.last=t}
 get(){const a=this.d;if(a.length<8)return null;const m=a.reduce((p,q)=>p+q,0)/a.length,s=[...a].sort((p,q)=>q-p);return{fps:Math.round(1000/m),worst:Math.round(s[Math.floor(a.length*.03)])}}}
