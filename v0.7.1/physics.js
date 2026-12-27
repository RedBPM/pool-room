// Pool physics. SI units. Table plane: x along the length, y across, z up. No three.js in here, so it can be tested on its own.
export const G=9.81;
export const P={R:.0254,Rc:.0238,m:.120,a:.915,b:.4575,nose:.0325,
 // muR: rolling drag of a slower, napped pub cloth (measured on a snooker table: .0127). air: extra drag that grows with speed squared,
 // so a fast ball loses speed quicker than a slow one. eCush, eV: cushions fitted to measured rebounds, which get deader on harder hits
 muS:.20,muR:.0148,air:.012,spinDecay:11,eBall:.96,eCush:1.08,eV:.065,muCush:.2,
 // UK pub table: 3.5 inch corners (89 mm) and 4 inch middles (102 mm) between the cushion ends, for a 2 inch ball
 cr:.04,cc:.0794,  // corner jaws: curve radius, distance of curve centre from the corner
 mr:.028,mm:.0788, // middle jaws
 cpo:.028,cpr:.055,mpo:.062,mpr:.056}; // pocket drop: centre offset and radius
export const baulkX=()=>-P.a+2*P.a/5;
export const spotX=()=>P.a/2;
export const radius=i=>i===0?P.Rc:P.R;
export const mass=i=>i===0?P.m*(P.Rc/P.R)*(P.Rc/P.R)*(P.Rc/P.R):P.m;
export function pockets(){const{a,b,cpo:o,cpr,mpo,mpr}=P;return[[a+o,b+o,cpr],[a+o,-b-o,cpr],[-a-o,b+o,cpr],[-a-o,-b-o,cpr],[0,b+mpo,mpr],[0,-b-mpo,mpr]]}
export function jaws(){const{a,b,cr,cc,mr,mm}=P,o=[];for(const sx of[-1,1])for(const sy of[-1,1]){o.push([sx*(a-cc),sy*(b+cr),cr]);o.push([sx*(a+cr),sy*(b-cc),cr]);o.push([sx*mm,sy*(b+mr),mr])}return o}
// Math.hypot, exp, pow and sin can differ in the last digit between browsers, which would grow into a different break.
// These versions use only + - * / and sqrt, which are identical everywhere.
const hyp=(x,y)=>Math.sqrt(x*x+y*y);
const ex=x=>{const y=x/64;let t=1,r=1;for(let k=1;k<12;k++){t*=y/k;r+=t}for(let k=0;k<6;k++)r*=r;return r};
const contactDist=(i,j)=>2*Math.sqrt(radius(i)*radius(j)); // centres sit at different heights when the white is smaller
export const touchDist=contactDist;
const cushR=i=>{const r=radius(i),h=P.nose-r;return Math.sqrt(r*r-h*h)};
export function rack(rng=Math.random){
 const R=P.R,pat=['R','YR','RBY','YRYR','RYYRY'],balls=[{x:baulkX()-.05,y:0,c:'W'}];
 const g=()=>.00002+rng()*.00007;
 for(let r=0;r<5;r++)for(let k=0;k<=r;k++)balls.push({x:spotX()+(r-2)*(R*Math.sqrt(3)+.00006)+g()*.5,y:(k-r/2)*(2*R+.00009)+(g()-.00005)*.4,c:pat[r][k]});
 return balls.map(b=>({...b,on:true,vx:0,vy:0,wx:0,wy:0,wz:0}))}
// cue strike. power = centre-ball speed (m/s), side/top = tip offset as a fraction of the ball radius
// lie = how far the cue is off level just to clear the rail, up = how far the player has raised it on purpose (radians)
// A cue that points down gives side spin a tilted axis, which is what makes the white swerve; raised further, it squeezes the white off the slate and it jumps.
export const MISCUE=.5;
export function strike(ball,ang,speed,side,top,lie=0,up=0){
 const k=.19,R=P.Rc,v=speed*(1+k)/(1+k+2.5*(side*side+top*top)),el=Math.min(1.25,lie+up),c=Math.cos(el),q=Math.sin(el);
 const th=ang+side*.045,dx=Math.cos(th),dy=Math.sin(th),s=2.5*v/R;
 ball.vx=v*c*dx;ball.vy=v*c*dy;ball.wx=-dy*s*top+dx*s*side*q;ball.wy=dx*s*top+dy*s*side*q;ball.wz=s*side*c;
 const vz=.52*v*Math.sin(up);if(up>.1&&vz>.2){ball.vz=vz;ball.z=1e-6}}
// tip slips off the ball: a weak, wayward hit
export function miscue(ball,ang,speed,side,top){const l=Math.sqrt(side*side+top*top)||1;strike(ball,ang+side/l*.16,speed*.32,side*.25,top*.12);}
const SLATE=.5,RAIL=.016; // bounce off the slate; how high the underside must be to clear a cushion
const inAir=b=>b.z>0;
// one ball (or both) off the cloth: a plain 3D bounce
function airHit(A,B,i,j){const Ri=radius(i),Rj=radius(j);let nx=B.x-A.x,ny=B.y-A.y,nz=(B.z||0)+Rj-(A.z||0)-Ri;const d=Math.sqrt(nx*nx+ny*ny+nz*nz);nx/=d;ny/=d;nz/=d;
 const un=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny+((A.vz||0)-(B.vz||0))*nz;if(un<=0)return 0;const mi=mass(i),mj=mass(j),J=(1+P.eBall)*un/(1/mi+1/mj);
 A.vx-=J/mi*nx;A.vy-=J/mi*ny;A.vz=(A.vz||0)-J/mi*nz;B.vx+=J/mj*nx;B.vy+=J/mj*ny;B.vz=(B.vz||0)+J/mj*nz;
 for(const q of[A,B]){if(!(q.z>0)){if(q.vz<0)q.vz*=-SLATE;if(q.vz>.12)q.z=1e-6;else q.vz=0}}return un}
// horizontal distance at which two balls touch, allowing for one being higher
const reach=(A,B,i,j)=>{const D=radius(i)+radius(j),h=(A.z||0)+radius(i)-(B.z||0)-radius(j),q=D*D-h*h;return q>0?Math.sqrt(q):0};
function ballBall(A,B,i,j){
 let nx=B.x-A.x,ny=B.y-A.y;const d=hyp(nx,ny);nx/=d;ny/=d;
 const un=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny;if(un<=0)return 0;
 const mi=mass(i),mj=mass(j),Ri=radius(i),Rj=radius(j),im=1/mi+1/mj;
 const e=un<.05?.8:P.eBall,J=(1+e)*un/im;
 // surface slip at the contact: (Ri wi + Rj wj) x n, plus tangential speed
 const wx=Ri*A.wx+Rj*B.wx,wy=Ri*A.wy+Rj*B.wy,wz=Ri*A.wz+Rj*B.wz,tx=-ny,ty=nx;
 const st=(A.vx-B.vx)*tx+(A.vy-B.vy)*ty+wz,sz=wx*ny-wy*nx,s=hyp(st,sz);
 A.vx-=J/mi*nx;A.vy-=J/mi*ny;B.vx+=J/mj*nx;B.vy+=J/mj*ny;
 if(s>1e-9){const mu=.00995+.108*ex(-1.088*s),F=Math.min(mu*J,s/(3.5*im)),ft=-F*st/s,fz=-F*sz/s;
  A.vx+=ft*tx/mi;A.vy+=ft*ty/mi;B.vx-=ft*tx/mj;B.vy-=ft*ty/mj;
  // torque impulse n x F, the same sign for both balls
  const qx=ny*fz,qy=-nx*fz,qz=ft,Ii=.4*mi*Ri,Ij=.4*mj*Rj;
  A.wx+=qx/Ii;A.wy+=qy/Ii;A.wz+=qz/Ii;B.wx+=qx/Ij;B.wy+=qy/Ij;B.wz+=qz/Ij}
 return un}
// Cushion hit, integrated in small impulses (after Mathavan, Jackson & Parkin 2010). n points from the ball into the cushion.
function cushion(b,i,nx,ny){
 const R=radius(i),m=mass(i),sn=(P.nose-R)/R,cs=Math.sqrt(1-sn*sn),tx=-ny,ty=nx;
 let vn=b.vx*nx+b.vy*ny,vt=b.vx*tx+b.vy*ty;if(vn<=0)return 0;const v0=vn;
 let wn=b.wx*nx+b.wy*ny,wt=b.wx*tx+b.wy*ty,wz=b.wz;
 const e=Math.max(.55,Math.min(.98,P.eCush-P.eV*v0)),dP=m*v0/90,I=.4*m*R*R;let W=0,Wr=0,ph=0;
 for(let k=0;k<900;k++){
  // contact point r=(cs n + sn z)R; local frame (n,t,z)
  // w x r with w=(wn,wt,wz), r=R(cs,0,sn)
  const cx=vn+R*(wt*sn),cy=vt+R*(wz*cs-wn*sn),cz=-R*wt*cs;
  const c1=cy,c2=-sn*cx+cs*cz,cl=hyp(c1,c2);
  let f1=0,f2=0;if(cl>1e-7){const q=Math.min(P.muCush*dP,cl*m/3.5);f1=-q*c1/cl;f2=-q*c2/cl}
  const Fz=-sn*dP+cs*f2,Nc=Math.max(0,-Fz); // table pushes back
  const un=vn-R*wt,ut=vt+R*wn,ul=hyp(un,ut);let g1=0,g2=0;if(ul>1e-7&&Nc>0){const q=Math.min(P.muS*Nc,ul*m/3.5);g1=-q*un/ul;g2=-q*ut/ul}
  const Fn=-cs*dP-sn*f2,Ft=f1,old=vn;
  vn+=(Fn+g1)/m;vt+=(Ft+g2)/m;
  // torque: r x F at the cushion (friction only, the normal goes through the centre), and -Rz x table friction
  const Fx=-sn*f2,Fzz=cs*f2;
  wn+=(R*(-sn*Ft)+R*g2)/I;wt+=(R*(sn*Fx-cs*Fzz)-R*g1)/I;wz+=(R*cs*Ft)/I;
  const dW=dP*cs*Math.abs(old+vn)/2;if(vn>0)W+=dW;else{Wr+=dW;if(Wr>=e*e*W)break}}
 b.vx=vn*nx+vt*tx;b.vy=vn*ny+vt*ty;b.wx=wn*nx+wt*tx;b.wy=wn*ny+wt*ty;b.wz=wz;return v0}
export {ballBall as _bb,cushion as _cu};
function roll(b,i,dt){ // friction with the cloth over dt; returns average velocity
 if(b.z>0){const ox=b.vx,oy=b.vy;b.z+=b.vz*dt-.5*G*dt*dt;b.vz-=G*dt;if(b.z<=0&&b.over){b.z=-1e-3}else if(b.z<=0){ // landing: the cloth grabs it for a moment, then it skips on
   const R=radius(i),v=-b.vz,ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=hyp(ux,uy);if(u>1e-6){const f=Math.min(P.muS*(1+SLATE)*v,u/3.5)/u;b.vx-=f*ux;b.vy-=f*uy;const q=2.5*f/R;b.wx-=q*uy;b.wy+=q*ux}
   b.vz=SLATE*v;if(b.vz>.1)b.z=1e-6;else{b.z=0;b.vz=0}}return[(ox+b.vx)/2,(oy+b.vy)/2]}
 const R=radius(i),ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=hyp(ux,uy),ox=b.vx,oy=b.vy;
 let left=dt;
 if(u>1e-6){const ts=u/(3.5*P.muS*G),t=Math.min(ts,dt),f=P.muS*G*t/u;b.vx-=f*ux;b.vy-=f*uy;const q=2.5*f/R;b.wx-=q*uy;b.wy+=q*ux;left=dt-t;if(ts<=dt){b.wy=b.vx/R;b.wx=-b.vy/R}}
 if(left>0){const v=hyp(b.vx,b.vy),d=(P.muR*G+P.air*v*v)*left;if(v<=d){b.vx=b.vy=b.wx=b.wy=0}else{const k=1-d/v;b.vx*=k;b.vy*=k;b.wy=b.vx/R;b.wx=-b.vy/R}}
 const sd=P.spinDecay*dt;b.wz=Math.abs(b.wz)<=sd?0:b.wz-Math.sign(b.wz)*sd;
 return[(ox+b.vx)/2,(oy+b.vy)/2]}
// When balls are packed together, contacts overlap in time and share the energy (this is what makes a pack burst open).
// Those hits are solved as stiff springs in 4 microsecond steps instead of one pair at a time.
function pack(B,i0,j0,ev,at){
 const set=[i0,j0],near=.0012;for(let q=0;q<set.length;q++)for(let j=0;j<B.length;j++)if(B[j].on&&!set.includes(j)&&hyp(B[j].x-B[set[q]].x,B[j].y-B[set[q]].y)<contactDist(set[q],j)+near)set.push(j);
 if(set.length<3)return false;
 const pr=[];for(let a=0;a<set.length;a++)for(let c=a+1;c<set.length;c++){const i=Math.min(set[a],set[c]),j=Math.max(set[a],set[c]);if(hyp(B[i].x-B[j].x,B[i].y-B[j].y)<2*P.R+.012){const mu=1/(1/mass(i)+1/mass(j)),k=mu*171347312.88,z=.012992925;pr.push({i,j,D:contactDist(i,j),k,c:2*z*Math.sqrt(k*mu),im:1/mu,hit:false})}}
 const h=4e-6;let quiet=0;
 for(let n=0;n<1500;n++){let any=false;
  for(const q of pr){const A=B[q.i],C=B[q.j];let nx=C.x-A.x,ny=C.y-A.y;const d=hyp(nx,ny),dl=q.D-d;if(dl<=0)continue;nx/=d;ny/=d;
   const un=(A.vx-C.vx)*nx+(A.vy-C.vy)*ny,J=Math.max(0,q.k*dl+q.c*un)*h;if(J<=0)continue;any=true;
   if(!q.hit){q.hit=true;if(un>.15&&!(q.i===Math.min(i0,j0)&&q.j===Math.max(i0,j0)))ev.push({t:at+n*h,k:'ball',i:q.i,j:q.j,s:un,x:A.x,pk:true})}
   const mi=mass(q.i),mj=mass(q.j),Ri=radius(q.i),Rj=radius(q.j),tx=-ny,ty=nx;
   const wx=Ri*A.wx+Rj*C.wx,wy=Ri*A.wy+Rj*C.wy,wz=Ri*A.wz+Rj*C.wz,st=(A.vx-C.vx)*tx+(A.vy-C.vy)*ty+wz,sz=wx*ny-wy*nx,s=hyp(st,sz);
   A.vx-=J/mi*nx;A.vy-=J/mi*ny;C.vx+=J/mj*nx;C.vy+=J/mj*ny;
   if(s>1e-7){const F=Math.min((.00995+.108*ex(-1.088*s))*J,s/(3.5*q.im)),ft=-F*st/s,fz=-F*sz/s;A.vx+=ft*tx/mi;A.vy+=ft*ty/mi;C.vx-=ft*tx/mj;C.vy-=ft*ty/mj;const qx=ny*fz,qy=-nx*fz,Ii=.4*mi*Ri,Ij=.4*mj*Rj;A.wx+=qx/Ii;A.wy+=qy/Ii;A.wz+=ft/Ii;C.wx+=qx/Ij;C.wy+=qy/Ij;C.wz+=ft/Ij}}
  for(const i of set){B[i].x+=B[i].vx*h;B[i].y+=B[i].vy*h}
  if(any)quiet=0;else if(++quiet>25)break}
 return set}
const moving=b=>b.vx||b.vy||b.wx||b.wy||b.z>0;
export const HZ=120;
// Runs the whole shot. Returns frames for playback, events for sound and rules, and the final balls.
export function simulate(start,maxT=40,stop=null){
 const B=start.map(b=>({...b,z:b.z||0,vz:b.vz||0})),n=B.length,ev=[],frames=[],pk=pockets(),jw=jaws(),{a,b:hb,cc,mm}=P;
 let t=0,nf=0,touched=false;const jumped=new Set();const crossed=new Set();
 const snap=()=>{const f=new Float32Array(n*6);for(let i=0;i<n;i++){const q=B[i];f.set([q.x,q.y,q.z,q.wx,q.wy,q.wz],i*6)}frames.push(f)};snap();
 const V=new Float64Array(n*2),R0=[];for(let i=0;i<n;i++)R0.push(cushR(i));
 while(t<maxT){if(stop&&stop(t,B,ev))break;
  let act=false,mx=0;for(const b of B)if(b.on&&moving(b)){act=true;mx=Math.max(mx,hyp(b.vx,b.vy))}if(!act)break;
  const dt=mx>2.5?.0005:.001;
  for(let i=0;i<n;i++){const b=B[i];if(b.on&&moving(b)){const r=roll(b,i,dt);V[2*i]=r[0];V[2*i+1]=r[1]}else{V[2*i]=V[2*i+1]=0;if(b.wz)roll(b,i,dt)}}
  let left=dt,guard=0;
  while(left>1e-12&&guard++<600){
   let best=left,hit=null;
   for(let i=0;i<n;i++){const A=B[i];if(!A.on)continue;const vx=V[2*i],vy=V[2*i+1],mv=vx||vy;
    for(let j=i+1;j<n;j++){const C=B[j];if(!C.on)continue;const up=A.z>0||C.z>0;const wx=V[2*j]-vx,wy=V[2*j+1]-vy;if(!wx&&!wy&&!up)continue;const dx=C.x-A.x,dy=C.y-A.y,D=up?reach(A,C,i,j):contactDist(i,j);if(up&&!D)continue;const dd=dx*dx+dy*dy;if(dd>.02)continue;const q=dx*wx+dy*wy;const c=dd-D*D;if(up&&c<=0){const hz=(C.z||0)+radius(j)-(A.z||0)-radius(i);if(dx*(C.vx-A.vx)+dy*(C.vy-A.vy)+hz*(C.vz-A.vz)<-1e-9&&(best>0||!hit)){best=0;hit=[0,i,j]}continue}if(q>=0)continue;if(c<=0){if(best>0||!hit){best=0;hit=[0,i,j]}continue}const w2=wx*wx+wy*wy,h=q*q-w2*c;if(h<0)continue;const s=c/(-q+Math.sqrt(h));if(s<best){best=s;hit=[0,i,j]}}
    if(!mv||A.z>RAIL||A.over)continue;const rr=R0[i],ax=Math.abs(A.x),ay=Math.abs(A.y);
    if(ax>a-rr-.012||ay>hb-rr-.012){
     const sy=vy>0?1:-1,sx=vx>0?1:-1;
     if(vy){const s=(hb-rr-sy*A.y)/Math.abs(vy);if(s<best&&s>-.004/Math.abs(vy)){const X=Math.abs(A.x+vx*Math.max(0,s));if(X>=mm&&X<=a-cc){best=Math.max(0,s);hit=[1,i,0,sy]}}}
     if(vx){const s=(a-rr-sx*A.x)/Math.abs(vx);if(s<best&&s>-.004/Math.abs(vx)){const Y=Math.abs(A.y+vy*Math.max(0,s));if(Y<=hb-cc){best=Math.max(0,s);hit=[1,i,sx,0]}}}
     for(const[jx,jy,jr]of jw){const dx=jx-A.x,dy=jy-A.y,D=jr+rr,dd=dx*dx+dy*dy;if(dd>.012)continue;const q=-(dx*vx+dy*vy);if(q>=0)continue;const c=dd-D*D;let s;if(c<=0)s=0;else{const w2=vx*vx+vy*vy,h=q*q-w2*c;if(h<0)continue;s=c/(-q+Math.sqrt(h))}if(s<best||(s===0&&!hit)){best=s;hit=[2,i,jx,jy]}}
    }}
   for(let i=0;i<n;i++)if(V[2*i]||V[2*i+1]){B[i].x+=V[2*i]*best;B[i].y+=V[2*i+1]*best}
   left-=best;const at=t+dt-left;
   if(!hit)break;
   if(hit[0]===0&&(B[hit[1]].z>0||B[hit[2]].z>0)){const[,i,j]=hit,s=airHit(B[i],B[j],i,j);ev.push({t:at,k:'ball',i,j,s,x:B[i].x});V[2*i]=B[i].vx;V[2*i+1]=B[i].vy;V[2*j]=B[j].vx;V[2*j+1]=B[j].vy}
   else if(hit[0]===0){const[,i,j]=hit,ex=B[j].x-B[i].x,ey=B[j].y-B[i].y,s=((B[i].vx-B[j].vx)*ex+(B[i].vy-B[j].vy)*ey)/hyp(ex,ey);ev.push({t:at,k:'ball',i,j,s,x:B[i].x});const cl=s>.05&&!stop?.np&&pack(B,i,j,ev,at);if(cl){for(const q of cl){V[2*q]=B[q].vx;V[2*q+1]=B[q].vy}continue}ballBall(B[i],B[j],i,j);V[2*i]=B[i].vx;V[2*i+1]=B[i].vy;V[2*j]=B[j].vx;V[2*j+1]=B[j].vy}
   else{const i=hit[1],A=B[i];let nx=hit[2],ny=hit[3];if(hit[0]===2){nx-=A.x;ny-=A.y;const d=hyp(nx,ny);nx/=d;ny/=d}const s=cushion(A,i,nx,ny);ev.push({t:at,k:'cush',i,s,jaw:hit[0]===2,x:A.x});V[2*i]=A.vx;V[2*i+1]=A.vy}
  }
  t+=dt;
  if(B[0].on&&B[0].z>0&&!touched){for(const e of ev)if(e.k==='ball'&&(e.i===0||e.j===0))touched=true;if(!touched)for(let j=1;j<n;j++)if(B[j].on&&!jumped.has(j)&&hyp(B[j].x-B[0].x,B[j].y-B[0].y)<contactDist(0,j)-.002){jumped.add(j);ev.push({t,k:'over',i:j})}}
  for(let i=0;i<n;i++){const A=B[i];if(!A.on)continue;if(i&&A.x<-P.R&&!crossed.has(i)&&start[i].x>P.R)crossed.add(i);
   if(Math.abs(A.x)<a-.05&&Math.abs(A.y)<hb-.004)continue;
   if(A.z>RAIL&&!A.over&&(Math.abs(A.x)>a-.01||Math.abs(A.y)>hb-.01))A.over=true;
   if(A.over){if(A.z<=0||Math.abs(A.x)>a+.35||Math.abs(A.y)>hb+.35){ev.push({t,k:'off',i,s:hyp(A.vx,A.vy),vx:A.vx,vy:A.vy,vz:A.vz,x:A.x,y:A.y,z:Math.max(0,A.z)});A.on=false;A.vx=A.vy=A.wx=A.wy=A.wz=A.z=A.vz=0}continue}
   let p=-1;for(let k=0;k<6;k++)if(hyp(A.x-pk[k][0],A.y-pk[k][1])<pk[k][2])p=k;
   if(p<0&&(Math.abs(A.x)>a+.03||Math.abs(A.y)>hb+.03)){let bd=9;for(let k=0;k<6;k++){const d=hyp(A.x-pk[k][0],A.y-pk[k][1]);if(d<bd){bd=d;p=k}}}
   if(p>=0){ev.push({t,k:'pot',i,p,s:hyp(A.vx,A.vy),vx:A.vx,vy:A.vy,x:A.x,y:A.y});A.on=false;A.vx=A.vy=A.wx=A.wy=A.wz=A.z=A.vz=0}}
  while(nf<t*HZ-1){nf++;snap()}
 }
 for(const b of B){b.vx=b.vy=b.wx=b.wy=b.wz=b.z=b.vz=0;delete b.over}snap();
 return{balls:B,ev,frames,t,crossed:[...crossed]}}
export function free(balls,x,y,i,pad=.0004){for(let j=0;j<balls.length;j++)if(j!==i&&balls[j].on&&hyp(balls[j].x-x,balls[j].y-y)<contactDist(i,j)+pad)return false;return Math.abs(x)<=P.a-radius(i)&&Math.abs(y)<=P.b-radius(i)}
export function respot(balls,i){let x=spotX();const b=balls[i],top=P.a-P.R;while(x<=top&&!free(balls,x,0,i))x+=.0005;if(x>top){x=spotX();while(x>-top&&!free(balls,x,0,i))x-=.0005}Object.assign(b,{x,y:0,on:true,vx:0,vy:0,wx:0,wy:0,wz:0})}

// What the aim guide draws: play the real shot, but only as far as the first ball or cushion and a little beyond.
export function preview(balls,ang,speed,side,top,lie,up,brk=false){
 const st=balls.map(b=>({x:b.x,y:b.y,c:b.c,on:b.on,vx:0,vy:0,wx:0,wy:0,wz:0,z:0,vz:0}));strike(st[0],ang,speed,side,top,lie,up);
 let t0=-1,o=0,wall=false,n=0;const w=[[st[0].x,st[0].y]],a=[],b=[];let wd=false,bd=false,g=null,seen=0;
 const watch=(t,B,ev)=>{
  for(;seen<ev.length;seen++){const e=ev[seen];if(t0<0){if(e.k==='ball'&&e.i===0){t0=e.t;o=e.j}else if(e.i===0&&(e.k==='cush'||e.k==='pot'||e.k==='off')){t0=e.t;wall=true}if(t0>=0){g=[B[0].x,B[0].y,B[0].z];if(o){b.push([B[o].x,B[o].y])}a.push([B[0].x,B[0].y])}}else{if(e.i===0||e.j===0)wd=true;if(o&&(e.i===o||e.j===o))bd=true}}
  if(t0<0){if(n++%16===0)w.push([B[0].x,B[0].y]);return false}
  if(wall||brk)return true;if(n++%6===0){if(!wd&&B[0].on)a.push([B[0].x,B[0].y]);if(!bd&&B[o].on)b.push([B[o].x,B[o].y])}
  // carry on until each line is long enough to draw, the ball has stopped, or it has hit something
  const far=(q,i,L)=>!B[i].on||!(B[i].vx||B[i].vy)||hyp(B[i].x-q[0][0],B[i].y-q[0][1])>L;
  return t>t0+5||(wd||far(a,0,.34))&&(bd||far(b,o,.5))};watch.np=brk;simulate(st,6,watch);
 if(g)w.push([g[0],g[1]]);return{w,a,b,o,g,wall,wd,bd}}
