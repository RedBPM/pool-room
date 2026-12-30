// The camera: close behind the shoulder, easing back as he picks up speed, never inside a wall.
import {cl,mix,damp,ss,S,C,PI,hy} from './util.js';
export class Cam{constructor(ph){this.ph=ph;this.yaw=PI;this.pitch=.12;this.d=4;this.p=[0,0,0];this.fov=60;this.sh=0;this.first=true;this.side=.42;this.roll=0;this.y=0;this.lag=[0,0]}
 look(dx,dy){this.yaw-=dx;this.pitch=cl(this.pitch+dy,-1.15,1.35)}
 update(dt,pl,c,o={}){const P=pl.pos,sp=hy(pl.vel[0],pl.vel[2]),st=pl.st,cr=pl.crouch||st==='slide',cb=st==='hang'||st==='hop';if(this.first){this.first=false;this.y=P[1];this.h=1.5;this.v=[0,0]}
  const air=st==='air'||st==='dive';this.y=damp(this.y,P[1],air||cb||st==='move'?(ab(P[1]-this.y)>1.2?16:11):14,dt);if(this.y-P[1]>2.2)this.y=P[1]+2.2;this.h=damp(this.h,cr?1.05:cb?1.35:1.52,7,dt);this.v[0]=damp(this.v[0],pl.vel[0],5,dt);this.v[1]=damp(this.v[1],pl.vel[2],5,dt);
  const want=(cr?3.1:cb?4.3:mix(3.5,4.5,ss(3,8,sp)))+(st==='dive'?2.2:air?.5:0)+cl(-pl.vel[1]*.05,0,1.2)+(o.far||0);this.want=damp(this.want??want,want,4,dt);
  // steer gently behind him if the mouse is left alone
  const cp=C(this.pitch),f=[-S(this.yaw)*cp,S(this.pitch),-C(this.yaw)*cp];const rx=-C(this.yaw),rz=S(this.yaw);const lg=.045;const sd=this.side*(cb?.4:1);const hg=cb&&pl.led?1:0;this.hg=damp(this.hg||0,hg,8,dt);if(hg)this.ln=pl.led.n;const px=P[0]-this.v[0]*lg+(this.ln?this.ln[0]*this.hg*.35:0),pz=P[2]-this.v[1]*lg+(this.ln?this.ln[1]*this.hg*.35:0),py=this.y+this.h;
  let sx=px+rx*sd,sz=pz+rz*sd;const w=this.ph.ray(px,py,pz,rx*Math.sign(sd),0,rz*Math.sign(sd),ab(sd)+.2,'cloth thin beam low prop');if(w){const k=Math.max(0,w.t-.2);sx=px+rx*Math.sign(sd)*k;sz=pz+rz*Math.sign(sd)*k}
  let d=this.want;let near=9;for(const[a,b]of[[0,0],[.18,0],[-.18,0],[0,.16],[0,-.16]]){const h=this.ph.ray(sx+rx*a,py+b,sz+rz*a,f[0],f[1],f[2],this.want+.25,'cloth thin beam');if(h)near=Math.min(near,h.t)}if(near<9)d=Math.min(d,Math.max(.55,near-.25));this.d=d<this.d?damp(this.d,d,30,dt):damp(this.d,d,4.5,dt);
  c.position.set(sx+f[0]*this.d,py+f[1]*this.d,sz+f[2]*this.d);
  // a ridge or a wall top between you and his legs: rise until you can see over it
  {const q=c.position,hx=P[0]-q.x,hz=P[2]-q.z,hy_=P[1]+.55-(q.y),L=Math.hypot(hx,hy_,hz);const b=L>1.2&&!cb&&this.ph.ray(q.x,q.y,q.z,hx/L,hy_/L,hz/L,L-.35,'cloth thin beam prop low step');this.up=damp(this.up||0,b?1.5:0,b?6:1.8,dt);if(this.up>.01){const u=this.ph.ray(q.x,q.y,q.z,0,1,0,this.up+.3,'cloth thin beam');q.y+=u?Math.max(0,u.t-.3):this.up}}{const q=[c.position.x,c.position.y,c.position.z];for(let k=0;k<2;k++)this.ph.push(q,.16,'cloth thin beam');c.position.set(q[0],q[1],q[2])}const g=o.floor?.(c.position.x,c.position.z);if(g!==undefined&&c.position.y<g+.2)c.position.y=g+.2;
  this.sh=damp(this.sh,0,7,dt);const t=performance.now()/1000,k=this.sh*(o.shake??1);c.position.x+=S(t*43)*k*.06;c.position.y+=S(t*37+1)*k*.07;c.lookAt(sx,py+(this.up||0)*.35,sz);this.roll=damp(this.roll,(pl.lean||0)*.10+(st==='wrun'?(pl.wr.left?.07:-.07):0),6,dt);c.rotateZ(this.roll*(o.shake??1));
  const fv=(o.fov||62)+ss(4.5,8.5,sp)*7+cl(-pl.vel[1]*.35,0,9);this.fov=damp(this.fov,fv,4,dt);if(ab(c.fov-this.fov)>.02){c.fov=this.fov;c.updateProjectionMatrix()}}}
const ab=Math.abs;
