// Loads the baked character parts and puts one person together: shape the body, fit the clothes to it, colour everything.
// Models: the MakeHuman community's public-domain (CC0) people, hair and clothes, prepared for this game.
import * as THREE from 'three';
import {Q} from './quality.js';
const HERE=new URL('./people/',import.meta.url).href;
const files=new Map(),pics=new Map();
async function inflate(r){const b=await r.arrayBuffer(),u=new Uint8Array(b);if(u[0]!==31||u[1]!==139)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const TY={i2:Int16Array,u2:Uint16Array,u1:Uint8Array,i1:Int8Array};
const tryFetch=async u=>{for(let i=0;;i++){try{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,400*(i+1)))}}};
export function part(id){if(!files.has(id))files.set(id,tryFetch(HERE+id+'.bin').then(inflate).then(b=>{const jl=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,jl)));j.d={};for(const k in j.a){const[t,o,n]=j.a[k];j.d[k]=new TY[t](b,4+jl+o,n)}return j}).catch(e=>{files.delete(id);throw e}));return files.get(id)}
let skelP;export const skeleton=()=>skelP??=tryFetch(HERE+'skel.json').then(r=>r.json()).catch(e=>{skelP=null;throw e});
export function pic(id){if(!pics.has(id))pics.set(id,new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{pics.delete(id);no(Error('picture '+id))};i.src=HERE+id+'.webp'}));return pics.get(id)}
const texs=new Map();async function tex(id){const k=id+Q.level;if(!texs.has(k)){const i=await pic(id);let src=i;const mx={high:1024,medium:512,low:256}[Q.level]||1024;if(i.width>mx){src=document.createElement('canvas');src.width=mx;src.height=mx*i.height/i.width;src.getContext('2d').drawImage(i,0,0,src.width,src.height)}const t=src===i?new THREE.Texture(i):new THREE.CanvasTexture(src);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Q.level==='low'?1:4;t.needsUpdate=true;texs.set(k,t)}return texs.get(k)}
const css=c=>'#'+new THREE.Color(c).getHexString();
// skin: the photo texture, toned, with hair roots and any shadow or short beard painted on
const skins=new Map();
function skinTex(l){const k=JSON.stringify([l.skin,l.tone,l.paint,Q.level]);let p=skins.get(k);if(p)skins.delete(k);else{p=paintSkin(l);p.catch(()=>skins.delete(k))}skins.set(k,p);if(skins.size>10){const[o,q]=skins.entries().next().value;skins.delete(o);q.then(t=>t.dispose()).catch(()=>{})}return p}
async function paintSkin(l){const S={high:2048,medium:1024,low:512}[Q.level]||1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const im=await Promise.all([pic(l.skin),...l.paint.map(p=>pic(p.id))]);x.drawImage(im[0],0,0,S,S);
 if(l.tone){x.globalCompositeOperation='multiply';x.fillStyle=l.tone;x.fillRect(0,0,S,S);x.globalCompositeOperation='source-over'}
 const m=document.createElement('canvas');m.width=m.height=S;const y=m.getContext('2d');l.paint.forEach((p,i)=>{y.globalCompositeOperation='source-over';y.clearRect(0,0,m.width,m.width);y.drawImage(im[i+1],0,0,m.width,m.width);y.globalCompositeOperation='source-in';y.fillStyle=css(p.c);y.fillRect(0,0,m.width,m.width);x.globalAlpha=p.a;x.drawImage(m,0,0,S,S)});x.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Q.level==='low'?1:4;return t}
// shape: {w:[weight per morph], s: overall size}
export function shapeJoints(sk,w,s){const n=sk.j.length,o=[];for(let i=0;i<n;i++){const v=new THREE.Vector3(...sk.j[i]);for(let k=0;k<w.length;k++)if(w[k]){const d=sk.jm[k][i];v.x+=d[0]*w[k];v.y+=d[1]*w[k];v.z+=d[2]*w[k]}o.push(v)}return o}
function geom(j,w,s,dy,drop,clip,tuckin){const n=j.n,d=j.d,P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=d.pos[i]/16000;for(const k in j.ms){if(!w[k])continue;const m=d['m'+k],f=j.ms[k]*w[k];for(let i=0;i<n*3;i++)P[i]+=m[i]*f}
 for(let i=0;i<n;i++){P[i*3]*=s;P[i*3+1]=(P[i*3+1]+dy)*s;P[i*3+2]*=s}
 let ix=Q.level==='low'?d.l1:d.l0;const N=new Float32Array(n*3),W=d.weld;{let m=0;for(let i=0;i<n;i++)if(W[i]>m)m=W[i];const A=new Float32Array((m+1)*3);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const q of[ix[t],ix[t+1],ix[t+2]]){const g=W[q]*3;A[g]+=nx;A[g+1]+=ny;A[g+2]+=nz}}for(let i=0;i<n;i++){const g=W[i]*3,l=Math.hypot(A[g],A[g+1],A[g+2])||1;N[i*3]=A[g]/l;N[i*3+1]=A[g+1]/l;N[i*3+2]=A[g+2]/l}}
 if(tuckin)for(let i=0;i<n;i++){const k=tuckin(P,i);if(k){P[i*3]-=N[i*3]*k;P[i*3+1]-=N[i*3+1]*k;P[i*3+2]-=N[i*3+2]*k}}
 if(drop||clip){const o=[];for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(drop&&drop(a)&&drop(b)&&drop(c))continue;if(clip&&(clip(P,a)||clip(P,b)||clip(P,c)))continue;o.push(a,b,c)}ix=new Uint16Array(o)}else ix=ix.slice();
 const g=new THREE.BufferGeometry(),U=new Float32Array(n*2);for(let i=0;i<n;i++){U[i*2]=j.uv[0]+d.uv[i*2]/65535*j.uv[2];U[i*2+1]=j.uv[1]+d.uv[i*2+1]/65535*j.uv[3]}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(d.si.slice(),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(d.sw.slice(),4,true));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
// a touch of their own light, so nobody turns into a black shape when the room is dim
const glow=o=>({...o,emissive:o.emissive??o.color??'#ffffff',emissiveMap:o.emissiveMap??o.map??null,emissiveIntensity:o.emissiveIntensity??(Q.level==='low'?.085:.045)});
const mat=(a,r,o=glow(a))=>Q.level==='low'?new THREE.MeshLambertMaterial(o):new THREE.MeshStandardMaterial({roughness:r,...o});
// r: a recipe from people.js {w,s,skin,tone,paint,regs,eye,parts:[{id,tex,color,kind}]}
export async function assemble(r){const sk=await skeleton();const ids=['body','eyes',...r.parts.map(p=>p.id)];const[js,ts,st,et]=await Promise.all([Promise.all(ids.map(part)),Promise.all(r.parts.map(p=>p.tex?tex(p.tex):null)),skinTex(r),tex(r.eye)]);
 let dy=-sk.ground[0];r.w.forEach((k,i)=>dy-=sk.ground[i+1]*k);dy+=.012;const J=shapeJoints(sk,r.w,r.s).map(v=>{v.y+=dy;return v.multiplyScalar(r.s)});
 const bones=sk.bones.map((n,i)=>{const b=new THREE.Bone();b.name=n;b.position.copy(J[i]);return b}),S=new THREE.Skeleton(bones,J.slice(0,bones.length).map(v=>new THREE.Matrix4().makeTranslation(-v.x,-v.y,-v.z)));
 const g=new THREE.Group();for(const b of bones)g.add(b);const I=new THREE.Matrix4();const add=(geo,m,o={})=>{const q=new THREE.SkinnedMesh(geo,m);q.bind(S,I);q.bindMode='attached';q.frustumCulled=false;q.castShadow=Q.level==='high'&&!o.noShadow;q.receiveShadow=false;g.add(q);return q};
 const hem=js[2+r.parts.findIndex(p=>p.top)]?.hem??9;const b=js[0],reg=b.d.reg,hid=new Uint8Array(b.n);r.parts.forEach((p,i)=>{const h=js[i+2].d.hide;if(h)for(let k=0;k<b.n;k++)if(h[k>>3]>>(k&7)&1&&!(reg[k]===1&&r.regs.includes(1)))hid[k]=1});if(r.hat)for(let k=0;k<b.n;k++)if(b.d.pos[k*3+1]>14150)hid[k]=1;for(let k=0;k<b.n;k++)if(!r.regs.includes(reg[k])&&reg[k])hid[k]=1;
 add(geom(b,r.w,r.s,dy,a=>hid[a],null,(P,i)=>reg[i]===5?.010:reg[i]===1?.007*(r.regs.includes(1)?1:.4):0),mat({map:st},.58));const em=mat({map:et,color:'#e6e2de',emissive:'#ffffff',emissiveMap:et,emissiveIntensity:.10},.2);add(geom(js[1],r.w,r.s,dy),em,{noShadow:true,eye:true});
 r.parts.forEach((p,i)=>{const hair=p.kind==='hair',o={color:p.color||'#ffffff'};if(ts[i])o.map=ts[i];if(hair){o.side=THREE.DoubleSide;o.alphaTest=Q.level==='high'?.3:.42;if(Q.level==='high')o.alphaToCoverage=true}if(p.kind==='brow'){o.side=THREE.DoubleSide;o.transparent=true;o.alphaTest=.03;o.depthWrite=false}if(p.kind==='lens'){o.side=THREE.DoubleSide;o.transparent=true;o.alphaTest=.02}if(p.kind==='cloth')o.side=THREE.DoubleSide;
  const gg=geom(js[i+2],r.w,r.s,dy,null,(p.clip||p.tuck)?(P,a)=>p.tuck?P[a*3+1]/r.s*10-dy*10>hem+.14:p.clip(P[a*3]/r.s,P[a*3+1]/r.s-dy,P[a*3+2]/r.s,J,dy,r.s):null,p.tuck?(P,i)=>{const y=P[i*3+1]/r.s*10-dy*10;return (Q.level==='low'?.03:.016)*Math.max(0,Math.min(1,(y-hem+.5)/.3))}:null);const q=add(gg,mat(o,p.rough??(hair?.62:.85)),{noShadow:p.kind==='brow'||p.kind==='lens'});if(p.off){q.material.polygonOffset=true;q.material.polygonOffsetFactor=p.off;q.material.polygonOffsetUnits=p.off}});
 g.userData={bones,J,S,tex:st};return g}
export function scrap(g){if(!g)return;g.traverse(o=>{if(o.isSkinnedMesh){o.geometry.dispose();o.material.dispose()}});g.userData.S?.dispose();g.removeFromParent()}
