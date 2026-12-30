// The little mirror by the drinks trolley. The glass shows the room, and a click on it lets you change how you look without leaving.
import * as THREE from 'three';
import {R} from './room.js';
import {Q} from './quality.js';
export const MIR={x:2.02,y:1.235,z:R.Z-.035,w:.125,h:.185,sx:1.62,sz:1.50};
export class Mirror{
 constructor(sc){const g=this.g=new THREE.Group();g.position.set(MIR.x,MIR.y,MIR.z);g.rotation.y=Math.PI;this.sc=sc;const el=(w,h,n=56)=>{const s=new THREE.Shape();s.absellipse(0,0,w,h,0,Math.PI*2);return s};
  const wood=new THREE.MeshStandardMaterial({color:'#6b3a1c',roughness:.42}),gold=new THREE.MeshStandardMaterial({color:'#d9a441',roughness:.25,metalness:1});
  const ring=(a,b,d,bv,m,z)=>{const s=el(MIR.w+a,MIR.h+a);s.holes.push(el(MIR.w+b,MIR.h+b));const q=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:4,curveSegments:40}),m);q.position.z=z;q.castShadow=true;g.add(q)};ring(.034,.004,.010,.007,wood,-.006);ring(.003,-.003,.010,.003,gold,.004);
  this.m=new THREE.MeshStandardMaterial({color:'#e8eef2',roughness:.03,metalness:1,envMapIntensity:1});const f=this.f=new THREE.Mesh(new THREE.ShapeGeometry(el(MIR.w,MIR.h),40),this.m);f.position.z=.006;g.add(f);
  const pin=new THREE.Mesh(new THREE.SphereGeometry(.010,12,8),gold);pin.position.set(0,MIR.h+.085,.008);g.add(pin);for(const s of[-1,1]){const a=new THREE.Vector3(s*.055,MIR.h+.024,.004),b=pin.position,c=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,a.distanceTo(b),6),gold);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());g.add(c)}sc.add(g);this.key=''}
 // one look round the room for the glass, taken again only when the lights change
 snap(r,key){if(Q.level==='low'){this.m.envMap=null;return}if(key===this.key)return;this.key=key;this.rt??=new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});this.cc??=new THREE.CubeCamera(.05,12,this.rt);this.cc.position.set(MIR.x,MIR.y,MIR.z-.10);this.g.visible=false;const e=r.toneMapping;r.toneMapping=THREE.NoToneMapping;const o=this.m.envMap;this.sc.add(this.cc);this.cc.update(r,this.sc);this.sc.remove(this.cc);r.toneMapping=e;this.g.visible=true;this.m.envMap=this.rt.texture;this.m.needsUpdate=true}
 hit(ray){const p=ray.ray.distanceToPoint(this.g.position);return p<.17&&ray.ray.origin.distanceTo(this.g.position)<4.4}}
