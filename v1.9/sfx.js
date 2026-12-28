// Sounds for the newer games, each made from scratch when it is needed. h has the building blocks from audio.js
// name: [length in seconds, loudness, (d,sr,h)=>{}]
const slide=(d,sr,at,len,f0,f1,a,sh=0)=>{let p=0;const s=at*sr|0,n=len*sr|0;for(let i=0;i<n&&s+i<d.length;i++){const u=i/n;p+=6.283*(f0*Math.pow(f1/f0,u))/sr;const w=sh?Math.max(-1,Math.min(1,Math.sin(p)*sh)):Math.sin(p);d[s+i]+=w*a*Math.min(1,i/60)*Math.pow(1-u,1.4)}};
export const helper={slide};
export const SFX={
 // Sunk!
 tick:[.12,.30,(d,sr,h)=>{h.push(d,sr,.001,.0012,.7);h.ring(d,sr,.001,.3,[[h.J(1900,.05),1,.010]])}],
 no:[.25,.35,(d,sr,h)=>{h.ring(d,sr,.001,.8,[[190,1,.05],[285,.5,.04]])}],
 put:[.25,.5,(d,sr,h)=>{h.push(d,sr,.001,.003,.8);h.ring(d,sr,.001,.5,[[h.J(320),1,.02],[h.J(760),.4,.012]])}],
 roll:[.9,.5,(d,sr,h)=>{for(let k=0;k<7;k++){const t=k*.07+h.R()*.05;h.push(d,sr,t,.0009,.6);h.ring(d,sr,t,.5,[[h.J(2600,.1),1,.007],[h.J(4300,.1),.4,.004]])}h.hiss(d,sr,0,.25,.16,900)}],
 throw:[.9,.42,(d,sr,h)=>{h.push(d,sr,.002,.0012,1);h.ring(d,sr,.002,.7,[[2700,1,.008]]);let y=0,z=0;const n=d.length;for(let i=0;i<n;i++){const u=i/n,e=Math.sin(Math.PI*Math.min(1,u*1.15))**2*.5,c=.03+.14*Math.sin(Math.PI*u);y+=c*((h.R()*2-1)-y);z+=c*(y-z);d[i]+=(y-z)*e*2.4}}],
 hit:[.9,.9,(d,sr,h)=>{h.push(d,sr,.001,.0009,1.1);h.ring(d,sr,.001,.8,[[2500,1,.012],[4100,.5,.006]]);h.push(d,sr,.05,.009,1);h.ring(d,sr,.05,1,[[86,1,.12],[143,.6,.07],[240,.35,.04]]);h.hiss(d,sr,.05,.7,.07,1800)}],
 miss:[.7,.55,(d,sr,h)=>{h.push(d,sr,.001,.006,.7);h.hiss(d,sr,.004,1,.07,2400);h.hiss(d,sr,.03,.5,.14,900)}],
 eight:[1.3,.8,(d,sr,h)=>{h.push(d,sr,.001,.001,1);h.ring(d,sr,.001,.8,[[2300,1,.01]]);slide(d,sr,.12,.9,330,70,.8,1.6);slide(d,sr,.12,.9,247,52,.5,1.6)}],
 sunk:[1.5,.8,(d,sr,h)=>{for(let k=0;k<5;k++){h.push(d,sr,k*.11,.0014,.8);h.ring(d,sr,k*.11,.7,[[h.J(1700-k*170,.03),1,.014],[120,.7,.05]])}h.ring(d,sr,.55,.9,[[62,1,.25],[93,.6,.18]]);h.hiss(d,sr,.55,.6,.18,700)}],
 dust:[.8,.6,(d,sr,h)=>{for(let k=0;k<3;k++)h.hiss(d,sr,k*.13,.8,.035,4800);h.tone(d,sr,.42,988,.35,.12);h.tone(d,sr,.42,1319,.25,.14)}],
 win:[1.6,.55,(d,sr,h)=>{[523,659,784,1047].forEach((f,k)=>h.tone(d,sr,k*.13,f,.55,k===3?.4:.14));h.tone(d,sr,.39,659,.35,.4);h.tone(d,sr,.39,784,.3,.4)}]
};
