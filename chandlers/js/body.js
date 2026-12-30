// People, carved out of small blocks one limb at a time, so every joint bends cleanly.
import * as T from 'three';import {REST,NB,B} from './anim.js';import {hex,rng,mix,cl,hy} from './util.js';import {HEAD,COMMON} from './shade.js';
const Vx=.03;
// one carved piece: shape, where, how big, colour, slot (which dye it takes) ; later pieces paint over earlier ones
const E=(b,x,y,z,a,c,d,col,o={})=>({b,k:'e',x,y,z,a,c,d,col,...o}),X=(b,x,y,z,a,c,d,col,o={})=>({b,k:'b',x,y,z,a,c,d,col,...o}),Cp=(b,p,q,r1,r2,col,o={})=>({b,k:'c',p,q,r1,r2,col,x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:(p[2]+q[2])/2,...o});
const mir=L=>[...L,...L.map(s=>{const m={...s,b:MB[s.b]??s.b,x:-s.x};if(s.p){m.p=[-s.p[0],s.p[1],s.p[2]];m.q=[-s.q[0],s.q[1],s.q[2]]}if(s.f){const f=s.f;m.f=(x,y,z)=>f(-x,y,z)}return m})];
const MB={};for(const k in B)if(/L$/.test(k)){MB[B[k]]=B[k.replace(/L$/,'R')]}
const inside=(s,x,y,z)=>{if(s.f&&!s.f(x,y,z))return false;if(s.k==='e'){const u=(x-s.x)/s.a,v=(y-s.y)/s.c,w=(z-s.z)/s.d;return u*u+v*v+w*w<=1}if(s.k==='b')return Math.abs(x-s.x)<=s.a&&Math.abs(y-s.y)<=s.c&&Math.abs(z-s.z)<=s.d;const p=s.p,q=s.q,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],t=cl(((x-p[0])*dx+(y-p[1])*dy+(z-p[2])*dz)/(dx*dx+dy*dy+dz*dz));const e=s.e??[1,1,1];return Math.hypot((x-p[0]-dx*t)/e[0],(y-p[1]-dy*t)/e[1],(z-p[2]-dz*t)/e[2])<=mix(s.r1,s.r2,t)};
const S0=s=>s.sm?.07:.17;
const FINE={[B.head]:.0125,[B.neck]:.02,[B.s3]:.024,[B.hL]:.018,[B.hR]:.018};
export function carve(list,vx0=Vx,fine=FINE){const pos=[],nor=[],col=[],bone=[],idx=[];const by={};for(const s of list)(by[s.b]||=[]).push(s);const r=rng(5);
 for(const b in by){const L=by[b],vx=fine?.[b]??vx0;let lo=[9,9,9],hi=[-9,-9,-9];for(const s of L){const e=s.k==='c'?null:[s.a,s.c,s.d];for(let i=0;i<3;i++){const c=[s.x,s.y,s.z][i];const a=e?c-e[i]:Math.min(s.p[i],s.q[i])-Math.max(s.r1,s.r2)*1.4,d=e?c+e[i]:Math.max(s.p[i],s.q[i])+Math.max(s.r1,s.r2)*1.4;lo[i]=Math.min(lo[i],a);hi[i]=Math.max(hi[i],d)}}
  const o=lo.map(v=>Math.floor(v/vx)-1),n=hi.map((v,i)=>Math.ceil(v/vx)+1-o[i]);const g=new Int16Array(n[0]*n[1]*n[2]).fill(-1),at=(i,j,k)=>i<0||j<0||k<0||i>=n[0]||j>=n[1]||k>=n[2]?-1:g[(k*n[1]+j)*n[0]+i];
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const x=(i+o[0]+.5)*vx,y=(j+o[1]+.5)*vx,z=(k+o[2]+.5)*vx;for(let s=L.length-1;s>=0;s--)if(inside(L[s],x,y,z)){g[(k*n[1]+j)*n[0]+i]=L[s].cut?-1:s;break}}
  const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const s=at(i,j,k);if(s<0)continue;const S=L[s];const vv=S0(L[s]);let vr=1-vv/2+vv*r();const c=S.pat?S.pat((i+o[0]+.5)*vx,(j+o[1]+.5)*vx,(k+o[2]+.5)*vx,r)||S.col:S.col;
   for(let f=0;f<6;f++){const d=D[f];if(at(i+d[0],j+d[1],k+d[2])>=0)continue;const a=f>>1,u=(a+1)%3,v=(a+2)%3,base=pos.length/3;const p0=[i+o[0],j+o[1],k+o[2]];
    // darker in the corners where blocks meet
    for(const[su,sv]of[[0,0],[1,0],[1,1],[0,1]]){const p=p0.slice();p[a]+=d[a]>0?1:0;p[u]+=su;p[v]+=sv;pos.push(p[0]*vx,p[1]*vx,p[2]*vx);nor.push(...d);let oc=0;const q=[i+d[0],j+d[1],k+d[2]];const e1=q.slice();e1[u]+=su?1:-1;const e2=q.slice();e2[v]+=sv?1:-1;const e3=e1.slice();e3[v]+=sv?1:-1;if(at(...e1)>=0)oc++;if(at(...e2)>=0)oc++;if(at(...e3)>=0)oc++;const ao=(1-oc*.17)*vr*(S.b===B.head&&S.dk?.5:1);col.push(cl(c[0]*ao),cl(c[1]*ao),cl(c[2]*ao),(S.slot||0)/8+(S.gl?.5:0));bone.push(+b)}
    idx.push(...(d[a]>0?[base,base+1,base+2,base,base+2,base+3]:[base,base+2,base+1,base,base+3,base+2]))}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Int8BufferAttribute(nor,3));G.setAttribute('col',new T.BufferAttribute(new Uint8Array(col.map(v=>Math.round(v*255))),4,true));G.setAttribute('bone',new T.Float32BufferAttribute(bone,1));G.setIndex(idx);return G}
export const VS=`${HEAD}
in vec3 position,normal;in vec4 col;in float bone;
#ifdef CROWD
in float row;in vec3 d1,d2,d3,d4;
#else
const float row=0.;
#endif
uniform sampler2D bt;uniform mat4 projectionMatrix,viewMatrix;out vec3 vP,vN,vC;out vec2 vG;out vec3 vL;
void main(){int b=int(bone+.5)*3,r=int(row+.5);vec4 a=texelFetch(bt,ivec2(b,r),0),c=texelFetch(bt,ivec2(b+1,r),0),d=texelFetch(bt,ivec2(b+2,r),0);vec4 p=vec4(position,1.);vP=vec3(dot(a,p),dot(c,p),dot(d,p));vN=normalize(vec3(dot(a.xyz,normal),dot(c.xyz,normal),dot(d.xyz,normal)));vec3 k=col.rgb*col.rgb;float s=col.a*255./255.;float gl=step(.49,s);s=floor((s-gl*.5)*8.+.5);
#ifdef CROWD
 if(s>.5){vec3 t=s<1.5?d1:s<2.5?d2:s<3.5?d3:d4;k*=t*t;}
#endif
 vC=k;vG=vec2(gl,0.);vL=position;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const FS=`${HEAD}
in vec3 vP,vN,vC,vL;in vec2 vG;layout(location=0) out vec4 o;uniform float hidden;${COMMON}
void main(){if(hidden>.01&&h12(floor(gl_FragCoord.xy/2.))<hidden)discard;vec3 N=normalize(vN);vec3 L=light(vP+vec3(0,.1,0),N,vC,0.,.12);
 // a little light round the edge so people read against the walls
 vec3 v=normalize(eye-vP);float rim=pow(1.-max(dot(v,N),0.),3.);L+=(skyC*.5+sunC*.10)*vC*rim*1.4+rim*skyC*.02;
 if(vG.x>.5){vec3 r=reflect(-v,N);L+=sunC*pow(max(dot(r,sunD),0.),24.)*.3*shad(vP,N)+mix(skyH,skyC,clamp(r.y,0.,1.))*vC*.5;}
 o=vec4(fog(L,vP),1.);}`;
// ---------------------------------------------------------------- Corin
const c=hex;
export const LOOK={cloak:{main:c('#2f4450'),dark:c('#233540'),line:c('#4c2c28'),trim:c('#96713f')},coat:c('#3b3a40'),coat2:c('#2c2b31'),trou:c('#4a3f33'),lea:c('#5a3b24'),lea2:c('#3c2717'),brass:c('#957844'),steel:c('#7d848c'),skin:c('#d8a47c'),hair:c('#4a2c1a'),sash:c('#b8742a'),shirt:c('#cdbd9c')};
export function corin(K=LOOK,hood=true){const L=K.lea,D=K.lea2,W=K.coat,W2=K.coat2,M=K.cloak;const stitch=(a,b,n=.12)=>(x,y,z,r)=>r()<n?b:a;
 const core=[E(B.pel,0,.93,-.012,.158,.115,.118,K.trou),X(B.pel,0,1.00,-.012,.165,.035,.122,L),X(B.pel,0,1.00,.105,.032,.034,.02,K.brass,{gl:1}),
  // skirts of the coat
  Cp(B.pel,[0,.98,-.012],[0,.80,-.012],.150,.185,W,{e:[1.02,1,.80],f:(x,y,z)=>y<.985&&y>.765&&!(Math.abs(x)<.03&&z>0),pat:(x,y,z,r)=>y<.79&&hy(x/1.02,(z+.012)/.8)>.145?K.cloak.trim:r()<.12?W2:W}),X(B.pel,-.165,.95,-.03,.035,.05,.05,L),X(B.pel,-.165,.985,-.03,.038,.015,.053,D),X(B.pel,.10,.95,-.13,.05,.045,.03,L),X(B.pel,.15,.96,.05,.022,.05,.022,K.brass,{gl:1}),X(B.pel,.15,.895,.05,.03,.02,.03,K.brass,{gl:1}),
  E(B.s1,0,1.075,-.012,.150,.10,.108,W,{pat:stitch(W,W2)}),X(B.s1,0,1.045,-.012,.158,.045,.114,K.sash,{pat:(x,y,z,r)=>((y*33|0)&1)?K.sash.map(v=>v*.82):K.sash}),X(B.s1,-.12,1.02,.09,.03,.09,.02,K.sash),
  E(B.s2,0,1.21,-.012,.160,.115,.112,W,{pat:stitch(W,W2)}),X(B.s2,0,1.21,.10,.016,.12,.016,W2),
  E(B.s3,0,1.365,-.018,.190,.135,.124,W,{pat:stitch(W,W2)}),E(B.s3,0,1.45,-.03,.215,.065,.105,W),X(B.s3,0,1.36,.095,.035,.13,.022,K.shirt,{f:(x,y,z)=>Math.abs(x)<(y-1.26)*.35}),
  // strap across the chest
  Cp(B.s3,[-.17,1.46,.07],[.13,1.26,.10],.026,.026,L),Cp(B.s2,[.13,1.27,.095],[.165,1.12,.06],.026,.026,L),X(B.s3,-.02,1.36,.118,.022,.022,.012,K.brass,{gl:1}),Cp(B.s3,[-.17,1.46,-.12],[.15,1.26,-.13],.026,.026,L),
  // short mantle over the shoulders
  E(B.s3,0,1.445,-.025,.268,.105,.158,M.main,{sm:1,f:(x,y,z)=>y>1.415-.10*Math.min(1,Math.abs(x)*4)+(z>0?.02:0)&&!(Math.abs(x)<.045+(1.50-y)*.45&&z>.04),pat:(x,y,z,r)=>y<1.437-.10*Math.min(1,Math.abs(x)*4)+(z>0?.02:0)?M.trim:M.main}),X(B.s3,-.075,1.475,.115,.028,.028,.018,K.brass,{gl:1}),X(B.s3,.075,1.475,.115,.028,.028,.018,K.brass,{gl:1}),X(B.s3,0,1.465,.125,.055,.009,.01,K.brass,{gl:1}),
  // sword on the left, knife at the back
  Cp(B.pel,[.185,1.02,.05],[.27,.40,-.33],.026,.018,D),Cp(B.pel,[.185,1.03,.055],[.178,1.09,.085],.032,.03,K.steel,{gl:1}),X(B.pel,.180,1.065,.075,.018,.018,.075,K.steel,{gl:1}),Cp(B.pel,[.178,1.08,.08],[.165,1.18,.125],.017,.017,L),E(B.pel,.163,1.19,.13,.026,.026,.026,K.brass,{gl:1}),Cp(B.pel,[.265,.43,-.31],[.272,.38,-.345],.026,.02,K.brass,{gl:1}),
  Cp(B.pel,[-.14,1.03,-.14],[.09,.985,-.155],.022,.018,D),Cp(B.pel,[-.15,1.035,-.14],[-.22,1.05,-.13],.018,.018,L)];
 const limb=mir([Cp(B.tL,[.092,.90,0],[.092,.55,0],.098,.072,K.trou),Cp(B.tL,[.10,.94,0],[.115,.70,.0],.108,.122,W,{e:[.95,1,1.02],f:(x,y,z)=>y>.705,pat:(x,y,z,r)=>y<.735&&hy(x-.11,z)>.085?M.trim:r()<.12?W2:W}),Cp(B.kL,[.09,.54,0],[.089,.12,-.03],.074,.052,D),Cp(B.kL,[.09,.44,-.005],[.089,.14,-.03],.078,.056,L,{pat:(x,y,z,r)=>y>.40?D:r()<.15?D:L}),X(B.kL,.09,.525,.045,.045,.05,.03,D),X(B.kL,.089,.30,-.02,.080,.014,.080,D),X(B.kL,.165,.30,.0,.012,.02,.02,K.brass,{gl:1}),
  X(B.fL,.089,.055,.028,.050,.055,.098,L),X(B.fL,.089,.016,.028,.054,.018,.105,D),E(B.fL,.089,.10,-.03,.056,.06,.06,L),E(B.bL,.089,.045,.128,.052,.045,.075,L),X(B.bL,.089,.016,.135,.053,.018,.062,D),
  E(B.cL,.165,1.445,-.035,.075,.066,.075,W),Cp(B.uL,[.185,1.441,-.062],[.46,1.441,-.068],.074,.058,W,{pat:stitch(W,W2)}),Cp(B.lL,[.455,1.441,-.07],[.73,1.441,-.066],.059,.044,W),Cp(B.lL,[.53,1.441,-.07],[.71,1.441,-.066],.062,.052,L,{pat:(x,y,z,r)=>((Math.abs(x)*33|0)%4==0)?D:L}),X(B.lL,.62,1.488,-.068,.07,.012,.026,K.steel,{gl:1}),
  X(B.hL,.785,1.440,-.062,.052,.026,.044,D),X(B.hL,.845,1.424,-.062,.030,.030,.042,D),X(B.hL,.842,1.402,-.062,.026,.014,.040,K.skin),X(B.hL,.775,1.432,-.010,.030,.020,.018,D)]);
 const sk=K.skin,sh=(k,g=1,b=1)=>[sk[0]*k,sk[1]*k*g,sk[2]*k*b],eye=c('#35525c'),H=K.hair;const hr={pat:(x,y,z,r)=>H.map(v=>v*(.78+.5*r()))};
 const face=[Cp(B.neck,[0,1.46,-.02],[0,1.60,.005],.052,.050,sk),
  E(B.head,0,1.672,.006,.080,.108,.096,sk,{sm:1}),E(B.head,0,1.612,.038,.058,.052,.062,sk,{sm:1,pat:(x,y,z,r)=>y<1.626&&r()<.55?sk.map((v,i)=>mix(v,H[i],.42)):sk}),X(B.head,.050,1.652,.072,.012,.018,.014,sh(1.03,.95,.92),{sm:1}),X(B.head,-.050,1.652,.072,.012,.018,.014,sh(1.03,.95,.92),{sm:1}),
  X(B.head,0,1.668,.106,.008,.022,.010,sk,{sm:1}),X(B.head,0,1.650,.112,.013,.010,.012,sh(1.02,.95,.92),{sm:1}),
  ...[1,-1].flatMap(m=>[X(B.head,m*.034,1.684,.094,.020,.013,.010,sh(.72,.88,.84)),X(B.head,m*.034,1.683,.098,.0155,.0085,.008,[.90,.88,.84],{sm:1}),X(B.head,m*.031,1.683,.101,.0070,.0090,.008,eye),X(B.head,m*.031,1.683,.105,.0035,.0045,.006,[.05,.06,.08]),X(B.head,m*.034,1.6955,.101,.0185,.0040,.010,H.map(v=>v*.6)),X(B.head,m*.036,1.713,.100,.0215,.0065,.010,H.map(v=>v*.85)),X(B.head,m*.080,1.668,.0,.008,.024,.018,sh(.95))]),
  X(B.head,0,1.618,.097,.024,.0045,.008,sh(.52,.72,.72)),X(B.head,0,1.608,.097,.018,.0055,.007,sh(.90,.80,.78)),
  E(B.head,0,1.712,-.012,.092,.090,.104,H,{...hr,f:(x,y,z)=>y>1.742||z<-.01||Math.abs(x)>.074&&y>1.655&&z<.05}),...[[-.050,1.742,.028,.020],[-.018,1.748,.024,.016],[.018,1.735,.018,.026],[.050,1.744,.022,.020],[-.068,1.715,.010,.034],[.070,1.712,.010,.036]].map(q=>X(B.head,q[0],q[1],Math.abs(q[0])>.06?.066:.094,q[2]*.7,q[3],.012,H,hr))];
 const open_=(x,y,z,k=1)=>{const u=x/(.082*k),v=(y-1.672)/(y>1.672?.120*k:.125*k);return u*u+v*v<1};
 const hd=hood?[E(B.head,0,1.690,-.004,.128,.158,.172,M.main,{sm:1,f:(x,y,z)=>z<.118-Math.max(0,1.66-y)*.35+Math.max(0,y-1.78)*.4&&!(z>.045&&open_(x,y,z)),pat:(x,y,z,r)=>z>.098-Math.max(0,1.66-y)*.35?L:M.main}),E(B.head,0,1.682,.0,.106,.132,.150,M.dark,{cut:1,f:(x,y,z)=>z>-.02}),
   Cp(B.head,[0,1.775,-.10],[0,1.665,-.215],.078,.026,M.main,{sm:1}),Cp(B.neck,[0,1.50,-.03],[0,1.565,-.02],.140,.118,M.main,{sm:1,e:[1,1,.92],f:(x,y,z)=>!(z>.045&&Math.abs(x)<.062)}),Cp(B.s3,[-.10,1.505,-.06],[.10,1.505,-.06],.062,.062,M.main,{sm:1})]:[Cp(B.neck,[-.09,1.50,-.09],[.09,1.50,-.09],.07,.07,M.main,{sm:1}),E(B.head,0,1.72,-.03,.096,.095,.105,H,{...hr,f:(x,y,z)=>y>1.72||z<-.02})];
 const inner=hood?face.map(s=>s):face;return[...core,...limb,...(hood?[...hd.slice(0,2),...inner,...hd.slice(2)]:[...inner,...hd])]}
export function sword(K=LOOK){return[]}
export class Folk{ // one person (Corin) drawn from the bones
 constructor(gfx,geo){this.tex=new Float32Array(NB*3*4);this.dt=new T.DataTexture(this.tex,NB*3,1,T.RGBAFormat,T.FloatType);const u={bt:{value:this.dt},hidden:{value:0}};this.u=u;const m=gfx.raw(VS,FS);Object.assign(m.uniforms,u);m.side=T.FrontSide;const d=gfx.dep(VS);Object.assign(d.uniforms,u);(gfx.extra||=[]).push(m);this.a=new T.Mesh(geo,m);this.b=new T.Mesh(geo,d);this.a.frustumCulled=this.b.frustumCulled=false;gfx.scene.add(this.a);gfx.shad.add(this.b)}
 update(sk){sk.write(this.tex,0);this.dt.needsUpdate=true}
}
