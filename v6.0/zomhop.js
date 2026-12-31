// Two things the castle needs. The passage through the tower wall, which is one place on the outside and another on the inside, and the guns you can fire.
import * as THREE from 'three';
import {ZomGame} from './zomgame.js';import {M} from './zomworld.js';import {GUNS} from './zomgun.js';import {lowQ} from './zombody.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=Math.random,rr=(a,b)=>a+(b-a)*R(),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),COOL=75;
// 1 outside copy, 2 inside copy, 0 neither
const zone=(x,z)=>{const H=M.hop,a=H.a;if(x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3])return 1;const X=x-H.dx,Z=z-H.dz;return X>=a[0]&&X<=a[2]&&Z>=a[1]&&Z<=a[3]?2:0},
 cross=(x,z)=>{const H=M.hop,q=zone(x,z);if(!q)return 0;const X=q===1?x:x-H.dx,Z=q===1?z:z-H.dz,leg=Z>H.z0-.1&&Z<H.z1+.1;if(!leg)return 0;return q===1&&X>H.sx+.12?1:q===2&&X<H.sx-.12?-1:0};
Object.assign(ZomGame.prototype,{
 hopMe(){const P=this.P,s=cross(P.p.x,P.p.z);if(!s)return;P.p.x+=s*M.hop.dx;P.p.z+=s*M.hop.dz;this.okP?.copy(P.p);this.w3.seenK=''},
 hopZ(z){const s=cross(z.x,z.z);if(!s)return;z.x+=s*M.hop.dx;z.z+=s*M.hop.dz;z.lx=z.x;z.lz=z.z},
 // where something is as seen from where you are: whoever is just round the corner of the seam is drawn on your side of it
 shown(x,z,vx=this.P.p.x,vz=this.P.p.z){const H=M.hop,me=H.ins(vx,vz),it=H.ins(x,z);if(me===it)return[x,z];const q=zone(x,z);return q===1&&me?[x+H.dx,z+H.dz]:q===2&&!me?[x-H.dx,z-H.dz]:[x,z]},
 relTo(z,t){const q=this.shown(t.x,t.z,z.x,z.z);return q[0]===t.x?t:{s:t.s,x:q[0],z:q[1],rx:t.x,rz:t.z}},
 // ---- the guns: loaded with whatever was lying about, pointed down into the ward. They want the mains (it is an electric match) and time to cool
 canNear(s,add){const t=(this.canT||[])[s.i]||0,left=Math.ceil(t-this.t);add(s.x,s.z,2.1,!this.w3.power?{k:'wait',t:'A loaded cannon',s:'It’s wired to the mains. Turn the power on',no:' '}:left>0?{k:'wait',t:'The barrel is still hot',s:`Ready in ${left}`,no:' '}:{k:'cannon',i:s.i,cost:s.cost,t:'Fire the cannon',s:`Straight down into ${s.n}`})},
 canGo(i){this.canFire(i,true);this.send('cn',{i})},
 canFire(i,own){const c=M.cannons?.[i];if(!c)return;this.canT??=[];this.canT[i]=this.t+COOL;const G=this.w3.guns?.[i];if(G)G.k=1;const dir=V(Math.sin(c.dir),0,Math.cos(c.dir)),p=V(c.x,c.y+1.05,c.z).addScaledVector(dir,1.5),f=this.fx,n=lowQ.v?14:34;this.S?.play('cannon',{p,v:1.8,ref:14,roll:.6,far:160,must:1});f.flash(p,9);
  for(let k=0;k<n;k++){const q=rr(2,11);f.put({k:1,p:p.clone().addScaledVector(dir,rr(0,.5)),v:V(dir.x*q+rr(-1.6,1.6),rr(-.3,1.8),dir.z*q+rr(-1.6,1.6)),s:rr(.25,.5),gr:rr(.5,1.1),t:0,l:rr(.9,2.6),g:-.12,dr:2.6,c:k%4?[.13,.125,.12]:[2.0,.8,.18],a:k%4?.55:.7,r:R()})}for(let k=0;k<n;k++)f.put({k:2,p:p.clone(),v:V(dir.x*rr(8,26)+rr(-3,3),rr(-1,3),dir.z*rr(8,26)+rr(-3,3)),s:rr(.005,.012),t:0,l:rr(.3,.9),g:9,c:[8,4,1.2],a:1});
  const d=Math.hypot(this.P.p.x-c.x,this.P.p.z-c.z);this.sh=(this.sh||0)+cl(2.2-d*.05,0,2);(this.canL??=[]).push({t:0,c,own,i})},
 canStep(d){const L=this.canL;if(!L)return;for(let q=L.length-1;q>=0;q--){const s=L[q];s.t+=d;if(s.t<.16)continue;L.splice(q,1);const c=s.c,[ax,az]=c.aim,y=this.w3.floor(ax,az),f=this.fx,P0=V(ax,y+.3,az);this.S?.play('boom',{p:P0,v:1.6,ref:10,roll:.7,far:110,must:1});f.flash(P0,8);
   const n=lowQ.v?26:70;for(let k=0;k<n;k++){const a=rr(0,6.283),r=Math.sqrt(R())*8,X=ax+Math.cos(a)*r,Z=az+Math.sin(a)*r,Y=this.w3.floor(X,Z);if(Math.abs(Y-y)>1.6)continue;f.put({k:1,p:V(X,Y+.2,Z),v:V(rr(-1.5,1.5),rr(1.5,6),rr(-1.5,1.5)),s:rr(.2,.45),gr:rr(.35,.9),t:0,l:rr(.6,1.9),g:2,dr:2.4,c:k%5?[.12,.105,.085]:[1.8,.7,.15],a:.5,r:R()})}for(let k=0;k<(lowQ.v?5:12);k++){const a=rr(0,6.283),r=rr(1,7),X=ax+Math.cos(a)*r,Z=az+Math.sin(a)*r;f.mark(V(X,this.w3.floor(X,Z),Z),V(0,1,0),rr(.6,1.5),4)}
   const l=Math.hypot(this.P.p.x-ax,this.P.p.z-az);this.sh=(this.sh||0)+cl(1.8-l*.08,0,1.6);if(!s.own)continue;
   // every one of them in the open below it. The big ones lose a third
   for(const z of[...this.zs.values()]){const zy=this.w3.floor(z.x,z.z),D=Math.hypot(z.x-ax,z.z-az);if(D>9.5||Math.abs(zy-y)>1.7)continue;const o=V(c.x,c.y+1.2,c.z),to=V(z.x-c.x,zy+1.0-o.y,z.z-c.z),dl=to.length();const dir=to.clone().normalize();dir.y=.4;dir.normalize();z.b.g.updateMatrixWorld(true);const h=this.midHit(z,dir),dmg=z.big?z.max*.36:z.max*3;this.land({z,d:dmg,n:9,hd:0,bs:[h.bind],by:{[h.i]:dmg,13:dmg,16:dmg,7:dmg},dir,dist:3,h},{...GUNS.double,force:4.4,wr:.09,pel:12,stop:.02,nl:1},{k:'double',top:false})}}}
});
