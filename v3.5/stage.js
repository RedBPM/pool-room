// Shows a 3D scene on the TV: it's drawn to one side first, then put on the screen with the writing over the top.
import * as THREE from 'three';
export class Stage{
 constructor(tvMesh,canvas){this.mesh=tvMesh;this.flat=tvMesh.material;this.rt=null;this.hud=new THREE.CanvasTexture(canvas);this.hud.generateMipmaps=false;this.hud.minFilter=THREE.LinearFilter;this.mat=new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:this.hud},p:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D a,b;uniform float p;varying vec2 u;void main(){vec4 h=texture2D(b,u);vec3 c=mix(texture2D(a,u).rgb,h.rgb,h.a);gl_FragColor=vec4(c,1.);}',toneMapped:false})}
 size(w,h,s){if(this.rt&&this.rt.width===w&&this.rt.samples===s)return;this.rt?.dispose();const t=this.rt=new THREE.WebGLRenderTarget(w,h,{samples:s});t.texture.colorSpace=THREE.SRGBColorSpace;t.texture.generateMipmaps=false;t.isXRRenderTarget=true;this.mat.uniforms.a.value=t.texture} // drawn with the same colours as the room
 on(v){const m=v?this.mat:this.flat;if(this.mesh.material!==m)this.mesh.material=m}
 render(r,scene,cam,exp=1.15){const e=r.toneMappingExposure,a=r.shadowMap.enabled,n=r.shadowMap.needsUpdate;r.toneMappingExposure=exp;r.shadowMap.needsUpdate=false;r.setRenderTarget(this.rt);r.render(scene,cam);r.setRenderTarget(null);r.toneMappingExposure=e;r.shadowMap.needsUpdate=n;this.hud.needsUpdate=true}
 off(){this.on(false);this.rt?.dispose();this.rt=null}
}
