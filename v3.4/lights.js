// Lighting settings and the fades between them. Everything is a share of the "Bright" level.
import * as THREE from 'three';
import {Q,syncCheap} from './quality.js';import {setGlow} from './people.js';
export const MODES=['night','bright','lamps','party'];
export const LABEL={night:'Pool Night',bright:'Bright',lamps:'Lamps Only',party:'Party'};
const SET={ //      spots lamps shade flush fills hemi neon bar purple strings env exp day
 bright:{spots:1,lamps:1,shade:1,flush:1,fills:1,hemi:1,neon:1,bar:1,purple:1,str:1,env:.26,exp:1.02,day:1},
 night:{spots:.74,lamps:.42,shade:.95,flush:0,fills:0,hemi:.3,neon:.95,bar:1.35,purple:1.15,str:.8,env:.06,exp:1.06,day:.03},
 lamps:{spots:.74,lamps:.36,shade:.95,flush:0,fills:0,hemi:.17,neon:0,bar:0,purple:0,str:0,env:.035,exp:1.06,day:.012},
 party:{spots:.52,lamps:.22,shade:.8,flush:0,fills:0,hemi:.16,neon:1.25,bar:.8,purple:2.6,str:1.1,env:.05,exp:1.08,day:.03}};
export class Lights{
 constructor(fx,scene,renderer){this.fx=fx;this.sc=scene;this.r=renderer;this.mode='night';this.cur={...SET.night};this.t=0;this.sinceNeon=9;const b=this.b={};this.ghost=[fx.shade,fx.small,fx.flushMat].flat();const i=l=>l.intensity;b.spots=fx.spots.map(i);b.lamps=fx.lamps.map(i);b.fills=fx.fills.map(i);b.purple=fx.purple.map(i);b.flush=i(fx.flush);b.hemi=i(fx.hemi);b.neon=i(fx.neon);b.bar=i(fx.bar);b.shade=fx.shade.map(m=>m.emissiveIntensity);b.small=fx.small.emissiveIntensity;b.day=fx.day.color.clone();b.ring=fx.neonMat.color.clone();b.nc=fx.neon.color.clone();b.pc=fx.purple.map(l=>l.color.clone());b.bulb=fx.bulb.color.clone();this.apply()}
 set(m){if(!SET[m])return;if(SET[m].neon&&this.cur.neon<.3)this.sinceNeon=0;this.mode=m}
 update(dt){this.t+=dt;this.sinceNeon+=dt;const a=SET[this.mode],c=this.cur,k=1-Math.exp(-dt*4.2);let moving=this.mode==='party'||this.sinceNeon<1.6;for(const q in a){const d=a[q]-c[q];if(Math.abs(d)>.002){c[q]+=d*k;moving=true}else c[q]=a[q]}if(moving)this.apply();return moving}
 apply(){const f=this.fx,b=this.b,c=this.cur,party=this.mode==='party';
  f.spots.forEach((l,i)=>l.intensity=b.spots[i]*c.spots);f.lamps.forEach((l,i)=>l.intensity=b.lamps[i]*c.lamps);f.fills.forEach((l,i)=>l.intensity=b.fills[i]*c.fills);f.flush.intensity=b.flush*c.flush;f.flushMat.emissiveIntensity=.03+1.17*c.flush;f.hemi.intensity=b.hemi*c.hemi;f.shade.forEach((m,i)=>m.emissiveIntensity=b.shade[i]*c.shade);f.bulb.color.copy(b.bulb).multiplyScalar(Math.max(.05,c.spots));f.bar.intensity=b.bar*c.bar;f.small.emissiveIntensity=.03+b.small*Math.min(1.1,c.bar)*1.05;f.day.color.copy(b.day).multiplyScalar(c.day);
  let n=c.neon;const s=this.sinceNeon;if(s<1.5){const q=[.0,.08,.2,.27,.5,.56,.62,.95,1.02,1.5];let on=false;for(let i=0;i<q.length;i++)if(s>=q[i])on=i%2===1;n*=on?1:.06}
  const H=this.t*.07;const hue=(o)=>new THREE.Color().setHSL((H+o)%1,1,.55);
  if(party){const h=hue(.6);f.neon.color.copy(h);f.neonMat.color.copy(h).multiplyScalar(3.2*Math.max(.03,n));f.purple.forEach((l,i)=>l.color.copy(hue(.1+i*.33)));f.strings.forEach((q,i)=>q.m.color.copy(hue(i*.19)).multiplyScalar(4*c.str*(.55+.45*Math.sin(this.t*2.2+i*1.9))))}
  else{f.neon.color.copy(b.nc);f.neonMat.color.copy(b.ring).multiplyScalar(Math.max(.03,n));f.purple.forEach((l,i)=>l.color.copy(b.pc[i]));f.strings.forEach(q=>q.m.color.copy(q.c).multiplyScalar(Math.max(.025,c.str)))}
  f.signs.forEach(q=>q.m.color.copy(q.c).multiplyScalar(Math.max(.03,Math.min(1.1,n))));f.neon.intensity=b.neon*n;f.purple.forEach((l,i)=>l.intensity=b.purple[i]*c.purple);{const low=Q.level==='low',md=Q.level==='medium',tg=SET[this.mode];const on=(l,k,keep=true)=>{l.visible=keep&&(c[k]>.004||tg[k]>0)};f.spots.forEach((l,i)=>on(l,'spots',!low||i===1));if(low){f.spots[1].intensity*=1.9;f.spots[1].angle=1.3;f.spots[1].penumbra=.9;f.hemi.intensity=f.hemi.intensity*3.2+c.fills*.35+c.flush*.25}else{f.spots[1].angle=1.12;f.spots[1].penumbra=.6}f.lamps.forEach((l,i)=>on(l,'lamps',i===1||!(low||md)));if(low||md)f.lamps[1].intensity*=2.4;f.fills.forEach((l,i)=>on(l,'fills',!low&&(!md||i===0)));if(md)f.fills[0].intensity*=1.35;on(f.flush,'flush',!low);on(f.neon,'neon');on(f.bar,'bar',!low);if(low)f.neon.intensity*=1.25;f.purple.forEach((l,i)=>on(l,'purple',!low||i===0));if(low)syncCheap(this.ghost)}
  setGlow(c,party);this.sc.environmentIntensity=c.env;this.r.toneMappingExposure=c.exp}}
