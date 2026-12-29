// Crazy Pool Golf: how the ball rolls, bounces, climbs, flies and drops in the cup. No drawing in here.
import {COURSES} from './golfholes.js';
export const R=.17,CUP=.27,VMAX=12.5,OUT=8,G=11,TAU=6.2831853;const cl=(v,a,b)=>v<a?a:v>b?b:v;
export const fh=(f,x,z)=>(f[4]||0)+(f[5]||0)*(f[2]-z)/(f[2]-f[3]);
const inF=(f,x,z,r=0)=>x>=f[0]-r&&x<=f[1]+r&&z<=f[2]+r&&z>=f[3]-r;
// cushions round the outside, wherever there isn't more floor next door or a gap left on purpose
export function rails(h){const out=[],opened=(x0,z0,x1,z1)=>(h.o||[]).some(o=>{const a=(x0+x1)/2,b=(z0+z1)/2;return a>=Math.min(o[0],o[1])-.02&&a<=Math.max(o[0],o[1])+.02&&b<=Math.max(o[2],o[3])+.02&&b>=Math.min(o[2],o[3])-.02});for(const f of h.f)for(const s of[0,1,2,3]){const v=s<2,a=v?f[3]:f[0],b=v?f[2]:f[1],c=v?f[s]:f[s],n=Math.max(1,Math.round((b-a)/.1));let run=null;const P=u=>v?[c,u]:[u,c];for(let i=0;i<=n;i++){let on=false;if(i<n){const u=a+(b-a)*(i+.5)/n,[x,z]=P(u),y=fh(f,x,z),e=.03,nx=x+(v?(s?e:-e):0),nz=z+(v?0:(s===2?e:-e));on=!h.f.some(g=>g!==f&&inF(g,nx,nz)&&fh(g,nx,nz)<y+.05&&fh(g,nx,nz)>y-.35)&&!opened(...P(a+(b-a)*i/n),...P(a+(b-a)*(i+1)/n))}if(on&&run==null)run=a+(b-a)*i/n;if(!on&&run!=null){const u=a+(b-a)*i/n,[x0,z0]=P(run),[x1,z1]=P(u);out.push([x0,z0,x1,z1,fh(f,x0,z0),fh(f,x1,z1)]);run=null}}}return out}
export class Hole{
 constructor(c,i){this.c=c;this.i=i;const h=this.h=COURSES[c].h[i];this.par=h.par;this.r=rails(h);this.cup={x:h.c[0],z:h.c[1],y:this.floor(h.c[0],h.c[1],99).y}}
 floor(x,z,top){let b=null;for(const f of this.h.f){if(!inF(f,x,z))continue;const y=fh(f,x,z);if(y<=top&&(!b||y>b.y))b={y,f}}return b}
 // where a sliding ball, a spinning cue, a gate and the sails are, t seconds in
 mb(m,t){const o=m[5]*Math.sin(TAU*(t/m[6]+m[7])),w=m[5]*TAU/m[6]*Math.cos(TAU*(t/m[6]+m[7]));return m[4]==='x'?{x:m[0]+o,z:m[1],vx:w,vz:0}:{x:m[0],z:m[1]+o,vx:0,vz:w}}
 sp(s,t){return TAU*t/s[3]}
 gate(g,t){return cl(.5+1.6*Math.sin(TAU*(t/g[3]+g[4])),0,1)}
 sail(w,t){const a=((t/w[2]*4)%1+1)%1;return a<.36}
 start(){const f=this.floor(0,0,99);return{x:0,y:f.y+R,z:0,vx:0,vy:0,vz:0,air:0}}
 // one step. gives back 'in', 'out', 'stop' or nothing. ev(name, how hard) for the sounds
 step(b,t,h,ev=()=>{}){const H=this.h;b.x+=b.vx*h;b.z+=b.vz*h;const px=b.x-b.vx*h,pz=b.z-b.vz*h;
  if(b.air){b.vy-=G*h;b.y+=b.vy*h}const f=this.floor(b.x,b.z,b.y-R+.16);
  if(b.air){if(f&&b.y<=f.y+R){const hit=-b.vy;b.y=f.y+R;if(hit>1.6){b.vy=hit*.36;ev('land',hit)}else{b.vy=0;b.air=0;ev('land',hit)}}if(b.y<-7)return'out'}
  else if(!f||f.y+R<b.y-.07-Math.hypot(b.vx,b.vz)*h*.9){const g=this.was;const s=g?(g[5]||0)/(g[2]-g[3]):0;b.air=1;b.vy=cl(-s*b.vz,-6,6)}
  else{b.y=f.y+R;this.was=f.f;const s=(f.f[5]||0)/(f.f[2]-f.f[3]);const az=s*G*.72;b.vz+=az*h;let mu=2.05;for(const p of H.pu||[])if((b.x-p[0])**2+(b.z-p[1])**2<p[2]*p[2])mu=7;for(const q of H.bo||[])if(b.x>=q[0]&&b.x<=q[1]&&b.z<=q[2]&&b.z>=q[3]){b.vx+=q[4]*17*h;b.vz+=q[5]*17*h;if(!b.bo)ev('boost');b.bo=.4}if(b.bo>0)b.bo-=h;const v=Math.hypot(b.vx,b.vz);if(v>0){const k=Math.max(0,v-mu*h)/v;b.vx*=k;b.vz*=k}const w=Math.hypot(b.vx,b.vz);if(w>16){b.vx*=16/w;b.vz*=16/w}
   // the cup
   const cx=b.x-this.cup.x,cz=b.z-this.cup.z,d=Math.hypot(cx,cz);if(d<CUP&&Math.abs(b.y-R-this.cup.y)<.1){if(w<4.6||w<7&&d<.12)return'in';b.vx-=cx/d*w*.9*h*9;b.vz-=cz/d*w*.9*h*9;if(!b.lip){b.lip=.3;ev('lip')}}if(b.lip>0)b.lip-=h;if(d<CUP+.22&&d>CUP-.05&&w<.9){b.vx-=cx/d*2.6*h;b.vz-=cz/d*2.6*h}
   for(const p of H.pi||[])if((b.x-p[0])**2+(b.z-p[1])**2<.11){const v=Math.max(3.4,Math.min(7,w));b.x=p[2]+p[4]*.45;b.z=p[3]+p[5]*.45;b.vx=p[4]*v;b.vz=p[5]*v;b.y=(this.floor(b.x,b.z,99)?.y||0)+R;ev('pipe');return}
   if(w<.07&&Math.abs(az)<mu){const mv=(H.mb||[]).some(m=>{const p=this.mb(m,t);return Math.hypot(b.x-p.x,b.z-p.z)<m[3]+R+.1})||(H.sp||[]).some(s=>Math.hypot(b.x-s[0],b.z-s[1])<s[2]/2+R+.1);if(!mv){b.vx=b.vz=0;return'stop'}}}
  // things to bounce off
  const circ=(x,z,r,e,wx=0,wz=0,y0=-9,y1=9)=>{const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz),q=r+R;if(d>=q||d<1e-6||b.y-R>y1||b.y+R<y0)return 0;const nx=dx/d,nz=dz/d,u=(b.vx-wx)*nx+(b.vz-wz)*nz;b.x+=nx*(q-d);b.z+=nz*(q-d);if(u<0){b.vx-=nx*u*(1+e);b.vz-=nz*u*(1+e);return-u||.01}return 0},seg=(x0,z0,x1,z1,r,e,wx=0,wz=0)=>{const dx=x1-x0,dz=z1-z0,l=dx*dx+dz*dz,k=l?cl(((b.x-x0)*dx+(b.z-z0)*dz)/l,0,1):0;return circ(x0+dx*k,z0+dz*k,r,e,wx,wz)};
  for(const q of this.r){const dx=q[2]-q[0],dz=q[3]-q[1],l=Math.hypot(dx,dz),k=cl(((b.x-q[0])*dx+(b.z-q[1])*dz)/(l*l),0,1),y=q[4]+(q[5]-q[4])*k;if(b.y-R>y+.30||b.y+R<y-.25)continue;const u=seg(q[0],q[1],q[2],q[3],.04,.74);if(u>.25)ev('rail',u)}
  for(const c of H.ch||[]){const y=this.floor(c[0],c[1],99)?.y||0;if(b.y-R>y+c[2])continue;const ca=Math.cos(c[3]),sa=Math.sin(c[3]),dx=b.x-c[0],dz=b.z-c[1],lx=dx*ca-dz*sa,lz=dx*sa+dz*ca,k=c[2]/2,qx=cl(lx,-k,k),qz=cl(lz,-k,k);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=R)continue;if(d<1e-6){ex=Math.abs(lx)>Math.abs(lz)?Math.sign(lx):0;ez=ex?0:Math.sign(lz)||1;d=-(k-Math.max(Math.abs(lx),Math.abs(lz)))}else{ex/=d;ez/=d}const nx=ex*ca+ez*sa,nz=-ex*sa+ez*ca,p=R-d;b.x+=nx*p;b.z+=nz*p;const u=b.vx*nx+b.vz*nz;if(u<0){b.vx-=nx*u*1.6;b.vz-=nz*u*1.6;if(-u>.25)ev('chalk',-u)}}
  for(const p of H.pb||[]){const u=circ(p[0],p[1],Math.sqrt(Math.max(0,p[3]**2-(p[3]-R)**2))*1.0,.8);if(u>.2)ev('ball',u)}
  for(const m of H.mb||[]){const p=this.mb(m,t),u=circ(p.x,p.z,Math.sqrt(Math.max(0,m[3]**2-(m[3]-R)**2)),.8,p.vx,p.vz);if(u>.2)ev('ball',u)}
  for(const p of H.bp||[]){const u=circ(p[0],p[1],p[2],.6);if(u){const dx=b.x-p[0],dz=b.z-p[1],d=Math.hypot(dx,dz),v=b.vx*dx/d+b.vz*dz/d;if(v<4.2){b.vx+=dx/d*(4.2-v);b.vz+=dz/d*(4.2-v)}ev('bump',p)}}
  for(const k of H.rk||[]){const ca=Math.cos(k[3]),sa=Math.sin(k[3]);for(const s of[-1,1]){const u=circ(k[0]+s*1.22*k[2]*ca,k[1]-s*1.22*k[2]*sa,.13*k[2]+.03,.6);if(u>.2)ev('rail',u)}}
  for(const s of H.sp||[]){const a=this.sp(s,t),w=TAU/s[3],dx=b.x-s[0],dz=b.z-s[1],c=Math.cos(a),n=Math.sin(a),k=s[2]/2,u=seg(s[0]-c*k,s[1]-n*k,s[0]+c*k,s[1]+n*k,.09,.5,-dz*w,dx*w);if(u>.3)ev('cue',u);const v=circ(s[0],s[1],.16,.5);if(v>.2)ev('rail',v)}
  for(const g of H.ga||[])if(this.gate(g,t)<.45){const u=seg(g[0],g[2],g[1],g[2],.10,.6);if(u>.2)ev('chalk',u)}
  for(const w of H.wm||[]){const dx=b.x-w[0],dz=b.z-w[1];for(const s of[-1,1]){const u=seg(w[0]+s*.66,w[1]-.75,w[0]+s*.66,w[1]+.75,.12,.6);if(u>.2)ev('glass',u);const v=seg(w[0]+s*.66,w[1]+.75,w[0]+s*1.02,w[1]+.35,.12,.6)||seg(w[0]+s*.66,w[1]-.75,w[0]+s*1.02,w[1]-.35,.12,.6);if(v>.2)ev('glass',v)}if(this.sail(w,t)&&Math.abs(dx)<.75&&dz>.7&&dz<1.45){const u=seg(w[0]-.6,w[1]+1.05,w[0]+.6,w[1]+1.05,.09,.6);if(u>.2)ev('cue',u)}}
  return''}
 // how far it is to the cup by the floor, for the computer to judge a shot by
 map(){if(this.d)return this.d;const s=.25,k=(i,j)=>i+','+j,D=new Map(),Q=[[Math.round(this.cup.x/s),Math.round(this.cup.z/s)]];D.set(k(...Q[0]),0);const ok=(x,z)=>!!this.floor(x,z,99)&&!(this.h.ch||[]).some(c=>Math.hypot(x-c[0],z-c[1])<c[2]*.6+R);const far=[];for(let q=0;q<Q.length;q++){const[i,j]=Q[q],d=D.get(k(i,j));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=k(i+a,j+b);if(D.has(n)||!ok((i+a)*s,(j+b)*s))continue;D.set(n,d+s*Math.hypot(a,b));Q.push([i+a,j+b])}if(q===Q.length-1&&far.length<3){let best=null,bd=9;for(let x=-7;x<=9;x+=.25)for(let z=-21;z<=2;z+=.25){const K=k(Math.round(x/s),Math.round(z/s));if(D.has(K)||!ok(x,z))continue;for(const[c,v]of D){const[a,b]=c.split(',');const e=Math.hypot(a*s-x,b*s-z);if(e<bd){bd=e;best=[x,z,v+e]}}}if(this.h.pi)for(const p of this.h.pi)if(D.has(k(Math.round(p[2]/s),Math.round(p[3]/s)))&&!D.has(k(Math.round(p[0]/s),Math.round(p[1]/s))))best=[p[0],p[1],D.get(k(Math.round(p[2]/s),Math.round(p[3]/s)))+.5];if(best){far.push(1);D.set(k(Math.round(best[0]/s),Math.round(best[1]/s)),best[2]);Q.push([Math.round(best[0]/s),Math.round(best[1]/s)])}}}this.d=x=>D.get(k(Math.round(x.x/s),Math.round(x.z/s)))??40;return this.d}
}
