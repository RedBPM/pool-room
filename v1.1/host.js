// Professor Foggy, the quiz master: drawn with plain shapes on the TV picture, so he can move.
const P=new Map(),path=d=>{let p=P.get(d);if(!p)P.set(d,p=new Path2D(d));return p};
const sm=(a,b,k)=>a+(b-a)*k;
export class Host{
 constructor(){this.k={hop:0,joy:0,sad:0,think:0,talk:0,point:0};this.mood='idle';this.t0=0;this.mt=0}
 // mood: idle, ask, think, joy, sad. talking: true while his words are coming up
 set(mood,t){if(this.mood!==mood){this.mood=mood;this.mt=t}}
 step(d,t,talking){const K=this.k,g=(n,v,r=6)=>K[n]=sm(K[n],v,Math.min(1,d*r)),m=this.mood;g('joy',m==='joy'?1:0,8);g('sad',m==='sad'?1:0,5);g('think',m==='think'?1:0,4);g('point',m==='ask'?1:0,6);g('talk',talking?.25+.75*Math.abs(Math.sin(t*11.3)*Math.cos(t*4.1)):0,16)}
 draw(c,x,y,s,t){const K=this.k,f=(d,q)=>{c.fillStyle=q;c.fill(path(d))},st=(d,q,w)=>{c.strokeStyle=q;c.lineWidth=w;c.stroke(path(d))},el=(a,b,rx,ry,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(a,b,rx,ry,0,0,7);c.fill()},at=(a,b,r,w)=>{c.save();c.translate(a,b);c.rotate(r);w();c.restore()};
  const lg=(x0,y0,x1,y1,...S)=>{const q=c.createLinearGradient(x0,y0,x1,y1);S.forEach((k,i)=>q.addColorStop(i/(S.length-1),k));return q},rg=(a,b,r0,r1,...S)=>{const q=c.createRadialGradient(a,b,r0,a,b,r1);S.forEach((k,i)=>q.addColorStop(i/(S.length-1),k));return q};
  const hop=K.joy*Math.abs(Math.sin(t*7))*34,br=Math.sin(t*2.1)*2;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
  el(0,248,175-hop*.8,17,'#0006');c.translate(0,-hop+K.sad*8);const gold=lg(-120,70,120,250,'#ffd76a','#b9741a');
  // tail
  {const w=Math.sin(t*(1.6+K.joy*7))*(16+K.joy*18);c.strokeStyle='#4d5666';c.lineWidth=25;c.beginPath();c.moveTo(100,226);c.bezierCurveTo(176,234,212+w*.4,190,186+w,142+K.sad*56);c.stroke();el(186+w,142+K.sad*56,12.5,12.5,'#8c97a8')}
  // the arm he waves about
  const wave=K.joy*(Math.sin(t*13)*.35)+K.point*Math.sin(t*2.4)*.08+Math.sin(t*1.3)*.04,up=1-K.sad*.95-K.think*.35;
  at(100,122,wave+(1-up)*1.5,()=>{c.strokeStyle=gold;c.lineWidth=44;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(58,8,76,-26,68,-80);c.stroke();c.strokeStyle='#fbf7ee';c.lineWidth=13;c.beginPath();c.moveTo(58,-62);c.lineTo(81,-64);c.stroke();el(70,-106,28,28,'#5a6474');el(70,-102,11.5,10,'#d99aa4');for(const[a,b]of[[57,-117],[70,-122],[83,-117]])el(a,b,6.2,6.2,'#d99aa4')});
  // jacket
  const B='M-128 240C-134 150-112 96-60 76H60C112 96 134 150 128 240Z';f(B,gold);c.save();c.clip(path(B));c.fillStyle='#fff';for(let i=0;i<70;i++){const a=((i*.618034)%1)*256-128,b=78+((i*.754878)%1)*160;c.globalAlpha=.18+.6*Math.max(0,Math.sin(t*3+i*1.9))**6;c.beginPath();c.arc(a,b,1.9,0,7);c.fill()}c.globalAlpha=1;c.restore();
  f('M-40 76L0 236L40 76Z','#fbf7ee');el(0,150,5,5,'#222');el(0,184,5,5,'#222');f('M-62 76L-90 128L-62 136L0 240L-34 76ZM62 76L90 128L62 136L0 240L34 76Z','#4a2508');
  // the arm with the microphone
  c.strokeStyle=gold;c.lineWidth=42;const mu=K.talk*6;c.beginPath();c.moveTo(-104,124);c.bezierCurveTo(-152,160,-142,196-mu,-84,176-mu);c.stroke();
  at(-60,150-mu,.24,()=>{c.fillStyle='#1b1b22';c.beginPath();c.roundRect(-8,0,16,78,7);c.fill();c.fillStyle='#e2a83a';c.fillRect(-9,8,18,7);el(0,-14,20,23,'#8b8f9c');st('M-19-18H19M-20-10H20M-10-34V7M0-37V9M10-34V7','#4d505c',2)});el(-64,184-mu,24,22,'#5a6474');
  // bow tie
  at(0,100,Math.sin(t*2.1)*.02,()=>{c.scale(.85,.85);f('M0 0C-18-26-58-34-64-22C-70-6-70 8-64 22C-58 34-18 26 0 0C18-26 58-34 64-22C70-6 70 8 64 22C58 34 18 26 0 0Z','#d23c4a');c.fillStyle='#8f1f2b';c.beginPath();c.roundRect(-13,-14,26,28,8);c.fill()});
  // head
  at(0,-26+br+K.sad*14,.07+Math.sin(t*1.1)*.035+K.joy*Math.sin(t*7)*.09+K.think*.14-K.talk*.03,()=>{const ed=K.sad*.42,tw=Math.sin(t*.9)>.97?Math.sin(t*40)*.06:0;
   for(const q of[-1,1])at(q*62,-74,q*(ed+tw),()=>{c.scale(q,1);f('M34 54L50-74L-38-20Z',q<0?'#4d5666':'#454d5c');f('M26 28L36-50L-20-14Z',q<0?'#c98b96':'#b87a86')});
   f('M0-104C74-104 116-58 112-2C108 56 52 100 0 100C-52 100-108 56-112-2C-116-58-74-104 0-104Z',rg(-25,-52,10,200,'#7b8698','#4d5666','#2f3542'));
   el(0,54,46,33,'#8c97a8');f('M-14 32H14L0 48Z','#d98a96');
   const mo=K.talk*17+K.joy*20;if(mo>1.5){c.fillStyle='#5c1220';c.beginPath();c.ellipse(0,66+mo*.4,13+K.joy*9,mo*.75,0,0,7);c.fill();c.save();c.clip();el(0,72+mo*1.0,12,mo*.55,'#d9536b');c.restore()}
   st(K.sad>.5?'M0 48V56M0 56Q-14 58-30 74M0 56Q14 58 30 74':'M0 48V58M0 58Q-18 76-34 60M0 58Q18 76 34 60','#262b36',5);
   st('M-52 44L-128 30M-52 56L-126 62M52 44L128 30M52 56L126 62','#e8edf5aa',2.5);
   const bl=(t%3.7)<.13||(t%7.9)<.12?1:0,lid=Math.max(bl,K.sad*.42,K.joy*.0),lx=K.point*13+K.think*Math.sin(t*1.7)*14,ly=-K.think*13+K.sad*10;
   for(const q of[-46,46]){c.save();c.beginPath();c.ellipse(q,-10,33,30,0,0,7);c.clip();el(q,-10,33,30,rg(q,-10,3,33,'#f4f58a','#a9c63c'));const w=10+K.joy*9;el(q+4+lx,-10+ly,w,23,'#11141a');el(q+9+lx,-20+ly,6,6,'#fff');if(lid>.02){c.fillStyle='#4d5666';c.fillRect(q-36,-44,72,66*lid)}c.restore()}
   c.strokeStyle='#1a1010';c.lineWidth=8;for(const q of[-46,46]){c.beginPath();c.arc(q,-8,42,0,7);c.stroke()}st('M-6-14Q0-20 6-14','#1a1010',8);st('M-68-38L-52-26M24-38L40-26','#ffffff55',5);
   at(8,-108-K.joy*Math.abs(Math.sin(t*7+.6))*22,.14+K.sad*.12,()=>{c.fillStyle='#141018';c.beginPath();c.roundRect(-62,-6,124,13,6);c.fill();f('M-42-6L-40-74H40L42-6Z','#1d1826');c.fillStyle='#d23c4a';c.fillRect(-42,-24,84,16)})});
  c.restore()}
}
