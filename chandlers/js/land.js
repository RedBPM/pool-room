// The lie of the land. Vellamar is built on flat steps of ground: the harbour, the lower town, two terraces under the cathedral and the castle rock.
import {vn,fbm,ss,cl,mix,hy,S,C,PI} from './util.js';
export const SZ=640,HALF=320,QZ=152,G=1,N=SZ/G+1;
export const MID=9.4,TOP=13.8,ROCK=27,CW=4.6;
const ch=(x0,z0,x1,z1,c)=>[[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]];
export const midP=ch(38,-140,174,-10,9),topP=ch(62,-113,150,-37,7);
export const rockP=[[-196,-176],[-184,-194],[-150,-199],[-114,-194],[-104,-172],[-103,-130],[-112,-110],[-140,-106],[-176,-108],[-194,-124]];
export const CANAL=[[70,170],[70,101],[86,85],[150,81],[188,93],[219,93]];
export const WALL=[[-216,150],[-226,20],[-212,-100],[-204,-206],[-70,-216],[0,-222],[108,-210],[192,-150],[226,20],[216,150]];
export const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const inside=(x,z)=>inPoly(WALL,x,z);
export const sd=(px,pz,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=cl(((px-a[0])*x+(pz-a[1])*z)/(x*x+z*z));return hy(px-a[0]-x*t,pz-a[1]-z*t)};
export const lineD=(P,x,z,loop)=>{let m=1e9;for(let i=0;i<P.length-(loop?0:1);i++)m=Math.min(m,sd(x,z,P[i],P[(i+1)%P.length]));return m};
export const base=z=>1.6+cl((126-z)/345)*5.6;
function rawH(x,z){if(z>QZ-.6)return -4.5;if(z>108&&z<=QZ&&Math.abs(x-70)<CW)return -1.7;if(x>62&&x<226&&z>70&&lineD(CANAL,x,z)<CW)return -1.7;let h=base(z);if(inPoly(topP,x,z))return TOP;if(inPoly(midP,x,z))return MID;if(inPoly(rockP,x,z))return ROCK;const o=inside(x,z)?0:lineD(WALL,x,z);if(o>10){const k=ss(10,70,o);h+=(fbm(x*.016+3,z*.016)-.35)*20*k*k+ (fbm(x*.03,z*.03)-.5)*2.5*k;if(z>120)h=mix(h,1.6,ss(120,150,z))}return h}
const HT=new Float32Array(N*N);let ready=false;export const H=HT;
export function prepH(){if(ready)return;for(let j=0;j<N;j++)for(let i=0;i<N;i++)HT[j*N+i]=rawH(i*G-HALF,j*G-HALF);ready=true}
export function hgt(x,z){const u=cl((x+HALF)/G,0,N-1.001),v=cl((z+HALF)/G,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;const p=HT[k],q=HT[k+1],r=HT[k+N],s=HT[k+N+1];return a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)}
// how uneven the ground is under a footprint
export function flatness(x,z,yaw,w,d,m=0){const c=C(yaw),s=S(yaw);let lo=1e9,hi=-1e9;const nu=Math.ceil((w+2*m)/1.4),nv=Math.ceil((d+2*m)/1.4);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=(i/nu-.5)*(w+2*m),v=(j/nv-.5)*(d+2*m),y=hgt(x+c*u+s*v,z-s*u+c*v);if(y<lo)lo=y;if(y>hi)hi=y}return{lo,hi,r:hi-lo}}
// shafts down to the sewers: the ground isn't there inside these
export const DUG=[];export const dug=(x,z)=>{for(const h of DUG){const a=x-h.x,b=z-h.z;if(a*a+b*b>90)continue;if(Math.abs(a*h.c-b*h.s)<h.w&&Math.abs(a*h.s+b*h.c)<h.d)return h}return null};
export const HOLES=[];export const hole=(x,z)=>{for(const h of HOLES)if(Math.abs(x-h.x)<h.r&&Math.abs(z-h.z)<h.r)return h;return null};
