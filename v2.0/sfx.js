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
 win:[1.6,.55,(d,sr,h)=>{[523,659,784,1047].forEach((f,k)=>h.tone(d,sr,k*.13,f,.55,k===3?.4:.14));h.tone(d,sr,.39,659,.35,.4);h.tone(d,sr,.39,784,.3,.4)}],
 // Tiny Racers
 beep:[.5,.55,(d,sr,h)=>{h.tone(d,sr,0,440,.8,.16)}],
 beepgo:[.9,.6,(d,sr,h)=>{h.tone(d,sr,0,880,.8,.3);h.tone(d,sr,0,1320,.3,.25)}],
 bump:[.3,.55,(d,sr,h)=>{h.push(d,sr,.001,.0024,1);h.ring(d,sr,.001,.6,[[h.J(520),1,.018],[h.J(1240),.5,.01],[h.J(190),.8,.03]])}],
 clack:[.35,.7,(d,sr,h)=>{h.push(d,sr,.001,.0007,1);h.ring(d,sr,.001,.8,[[h.J(2700,.06),1,.010],[h.J(4400,.06),.5,.006]]);h.ring(d,sr,.002,.4,[[300,1,.02]])}],
 rpad:[.7,.5,(d,sr,h)=>{h.slide(d,sr,0,.55,220,1250,.5,1.2);h.hiss(d,sr,.02,.5,.11,5200)}],
 pop:[.45,.5,(d,sr,h)=>{h.slide(d,sr,0,.3,420,980,.45,1.2);h.hiss(d,sr,0,.4,.05,4200)}],
 rfall:[.9,.5,(d,sr,h)=>{h.slide(d,sr,0,.75,900,130,.6)}],
 rback:[.5,.4,(d,sr,h)=>{h.tone(d,sr,0,392,.5,.08);h.tone(d,sr,.09,587,.5,.12)}],
 land:[.3,.5,(d,sr,h)=>{h.push(d,sr,.001,.004,1);h.ring(d,sr,.001,.6,[[150,1,.03],[330,.5,.02]])}],
 rbox:[.8,.45,(d,sr,h)=>{for(let k=0;k<6;k++)h.tone(d,sr,k*.055,[784,988,1175,1319,1568,1976][k],.4,.05)}],
 rget:[.5,.5,(d,sr,h)=>{h.tone(d,sr,0,1047,.5,.07);h.tone(d,sr,.07,1568,.5,.16)}],
 rslip:[.8,.5,(d,sr,h)=>{h.hiss(d,sr,0,.9,.10,1700);let p=0;const n=.6*sr|0;for(let i=0;i<n;i++){const u=i/n;p+=6.283*(620+160*Math.sin(u*46))/sr;d[i]+=Math.sin(p)*.35*(1-u)}}],
 rspill:[.8,.55,(d,sr,h)=>{for(let k=0;k<7;k++)h.ring(d,sr,.02+k*.05+h.R()*.03,.5,[[h.J(560-k*40,.15),1,.02]]);h.hiss(d,sr,0,.7,.14,1500)}],
 rroll:[1.0,.5,(d,sr,h)=>{h.push(d,sr,.001,.001,1);h.ring(d,sr,.001,.6,[[2600,1,.01]]);let y=0;const n=d.length;for(let i=0;i<n;i++){const u=i/n;y+=.02*((h.R()*2-1)-y);d[i]+=y*3.2*Math.sin(Math.PI*u)*(1+.5*Math.sin(i/sr*6.283*17))}}],
 rlap:[.7,.5,(d,sr,h)=>{h.tone(d,sr,0,784,.5,.1);h.tone(d,sr,.1,1175,.5,.22)}],
 rlast:[1.0,.55,(d,sr,h)=>{for(let k=0;k<3;k++){h.tone(d,sr,k*.16,1175,.5,.1);h.tone(d,sr,k*.16,1568,.3,.1)}h.tone(d,sr,.48,1568,.5,.25)}],
 rwin:[2.4,.6,(d,sr,h)=>{[[0,523],[.14,659],[.28,784],[.42,1047],[.70,784],[.84,1047]].forEach(([t,f],k)=>{h.tone(d,sr,t,f,.5,k===5?.6:.13);h.tone(d,sr,t,f/2,.25,k===5?.6:.13)});h.tone(d,sr,.84,1319,.35,.6)}],
 rfart:[1.1,.6,(d,sr,h)=>{let p=0,q=0,y=0;const n=.95*sr|0,b=70+h.R()*30;for(let i=0;i<n;i++){const u=i/n,f=b*(1+.35*Math.sin(u*9+1)*(1-u))*(1-.35*u);p+=f/sr;q+=(19+9*Math.sin(u*14))/sr;const s=(p%1)*2-1,g=.55+.45*Math.sin(q*6.283);y+=.16*((s+(h.R()-.5)*.5)*g-y);d[i]+=y*Math.min(1,i/400)*Math.pow(1-u,.6)}}]
};
