// The three opponents you can play in single player. This file only decides what shot to play: no graphics in here.
// They work it out the way a player does: find the pots that are on, try each one in their head with the same physics
// as the real table, and pick what leaves the best chance. How often they miss comes from an unsteady hand, never from bent balls.
// It runs in the background (a worker), so the picture stays smooth while they think.
import {P,G,pockets,baulkX,strike,simulate,free,touchDist} from './physics.js';
import {applyShot,onBalls,left,touching} from './rules.js';
export const speedOf=p=>.2+2.4*p+.9*p**3+5.54*p**8;
// the scale the opponents were tuned on, and how far you would have to pull to get the same shot
const effort=p=>.14+1.5*p+1.25*p**3+6.15*p**7;
export const pullOf=p=>{const v=effort(p);let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;if(speedOf(m)<v)a=m;else b=m}return(a+b)/2};
// how far off level the cue has to be to clear the cushion behind it
export function lie(x,y,an,off){const c=Math.cos(an),s=Math.sin(an),rx=c?((c>0?1:-1)*P.a+x)/c:9,ry=s?((s>0?1:-1)*P.b+y)/s:9,rd=Math.max(.02,Math.min(Math.abs(rx),Math.abs(ry))),hz=P.Rc*(1+off);return Math.min(.6,Math.max(.05,Math.atan2(.066+.012-hz,rd)))}
// aim: how unsteady the hand is, in degrees. pw: how far out the power can be. The rest is how much they think about
export const LV=[
 {aim:.52,pw:.12,tip:.05,pots:3,pows:[.42,.58],spins:[0],mc:0,saf:14,brk:[.9,.95]},
 {aim:.27,pw:.07,tip:.03,pots:5,pows:[.34,.48,.64],spins:[0],mc:5,saf:50,brk:[.92,.97]},
 {aim:.10,pw:.035,tip:.015,pots:8,pows:[.3,.42,.55,.7],spins:[0,.3,-.36],mc:10,saf:130,brk:[.95,.98]}];
const hyp=Math.hypot,rad=Math.PI/180,rnd=Math.random;
const gs=()=>{let s=0;for(let i=0;i<6;i++)s+=rnd();return(s-3)/.7071};
const still=b=>({x:b.x,y:b.y,c:b.c,on:b.on,vx:0,vy:0,wx:0,wy:0,wz:0,z:0,vz:0});
const clone=S=>({...S,balls:S.balls.map(b=>({...b})),frames:S.frames.slice(),sub:S.sub.slice(),grp:S.grp.slice()});
const erf=x=>{const t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return y};
// where to send a ball for each pocket: just inside the opening. n points in to the pocket, w is how much room there is each side
const HO=[];for(const x of[-1,1])for(const y of[-1,1])HO.push({x:x*(P.a+.004),y:y*(P.b+.004),nx:x*.7071,ny:y*.7071,w:.021,min:.55});for(const y of[-1,1])HO.push({x:0,y:y*(P.b+.022),nx:0,ny:y,w:.026,min:.5});
function clear(B,x0,y0,x1,y1,gap,skip){const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1e-9;for(let i=1;i<B.length;i++){const b=B[i];if(!b.on||skip===i)continue;const k=Math.max(0,Math.min(1,((b.x-x0)*dx+(b.y-y0)*dy)/l2));if(hyp(b.x-x0-k*dx,b.y-y0-k*dy)<gap)return false}return true}
// every straight pot that is on, with the chance of getting it for a hand this steady
export function potsOn(B,on,sd,wx=B[0].x,wy=B[0].y){const o=[],D=touchDist(0,1);
 for(let i=1;i<B.length;i++){const b=B[i];if(!b.on||!on.includes(b.c))continue;for(const h of HO){const dx=h.x-b.x,dy=h.y-b.y,d=hyp(dx,dy)||1e-6,ux=dx/d,uy=dy/d,face=ux*h.nx+uy*h.ny;if(face<h.min&&d>.06)continue;if(!clear(B,b.x,b.y,h.x-ux*.03,h.y-uy*.03,2*P.R-.001,i))continue;
  const gx=b.x-ux*D,gy=b.y-uy*D;if(Math.abs(gx)>P.a-P.Rc+.002||Math.abs(gy)>P.b-P.Rc+.002)continue;const q=hyp(gx-wx,gy-wy),ax=(gx-wx)/(q||1),ay=(gy-wy)/(q||1),cut=ax*ux+ay*uy;if(cut<.17&&q>.002)continue;if(!clear(B,wx,wy,gx,gy,D-.0008,i))continue;
  const tol=h.w*(.45+.55*face)/Math.max(.03,d),err=sd*(.35+(q+.04)/(D*Math.max(.17,cut)))+.0035;o.push({i,h,q,d,cut,ux,uy,gx,gy,a:Math.atan2(gy-wy,gx-wx),p:erf(tol/err/1.4142)*(.86+.14*Math.min(1,cut*1.4))})}}
 return o.sort((a,b)=>b.p-a.p)}
export function put(S,sh){const st=S.balls.map(still);if(sh.wx!=null){st[0].x=sh.wx;st[0].y=sh.wy}strike(st[0],sh.aim,effort(sh.pow),0,sh.top||0,Math.min(.14,lie(st[0].x,st[0].y,sh.aim,sh.top||0)),0);return st}
export const wobble=(sh,L)=>({...sh,aim:sh.aim+gs()*L.aim*rad*(1+.7*sh.pow**4),pow:Math.max(.08,Math.min(1,sh.pow*(1+gs()*L.pw*(sh.pow>.88?.2:1)))),top:sh.top?Math.max(-.45,Math.min(.45,sh.top+gs()*L.tip)):0});
function outcome(S,sh){const c=clone(S),st=put(S,sh);c.balls[0].x=st[0].x;c.balls[0].y=st[0].y;const res=simulate(st,16);applyShot(c,res,sh.aim);return c}
// how good a table is for me: 1 is a won frame, -1 a lost one
function worth(c,me,sd){if(c.phase==='over')return c.winner===me?1:-1;const at=c.turn,n=s=>c.grp[s]?left(c,c.grp[s]):7,go=c.bih?.97:(potsOn(c.balls,onBalls(c),sd)[0]?.p||0);
 const near=(8-n(at))/8,v=.10+(c.bih?.12:0)+go*(.34+.34*near);return(at===me?v:-v)+.045*(n(1-me)-n(me))}
// find the exact line: play the start of the shot, see which way the ball leaves, and correct
function sight(S,sh,t){const want=Math.atan2(t.uy,t.ux),run=a=>{const st=put(S,{...sh,aim:a});let t0=-1,v=null;simulate(st,6,(tt,B,ev)=>{if(t0<0){for(const e of ev)if(e.k==='ball'&&e.i===0){if(e.j!==t.i)return true;t0=tt}else if(e.i===0)return true}if(t0>=0&&tt>t0+.02){v=Math.atan2(B[t.i].vy,B[t.i].vx);return true}return false});return v===null?null:Math.atan2(Math.sin(v-want),Math.cos(v-want))};
 let a0=t.a,e0=run(a0);if(e0===null)return null;const g=-Math.max(.4,t.q/(.05*Math.max(.2,t.cut)));let a1=a0-e0/g,e1;for(let k=0;k<4;k++){e1=run(a1);if(e1===null)return Math.abs(e0)<.02?a0:null;if(Math.abs(e1)<.0012)break;const s=(e1-e0)/(a1-a0||1e-9);a0=a1;e0=e1;a1=a1-e1/(Math.abs(s)>.2?s:g)}return Math.abs(e1)<.03?a1:null}
const mean=(S,sh,L,sd,n)=>{let v=0;for(let i=0;i<n;i++)v+=worth(outcome(S,wobble(sh,L)),S.turn,sd);return v/n};
function spots(S,on,sd){ // white in hand: good places to put it
 const o=[],D=touchDist(0,1),B=S.balls,mx=S.bih==='baulk'?baulkX():9;for(let i=1;i<16;i++){const b=B[i];if(!b.on||!on.includes(b.c))continue;for(const h of HO){const d=hyp(h.x-b.x,h.y-b.y)||1e-6,ux=(h.x-b.x)/d,uy=(h.y-b.y)/d,base=Math.atan2(-uy,-ux);for(const t of[0,.25,-.25,.55,-.55])for(const r of S.bih==='baulk'?[.4,.7,1,1.3]:[.17,.27,.42]){const x=b.x-ux*D+Math.cos(base+t)*r,y=b.y-uy*D+Math.sin(base+t)*r;if(x>mx||!free(B,x,y,0,.006)||Math.abs(x)>P.a-.05||Math.abs(y)>P.b-.05)continue;const p=potsOn(B,b.c,sd,x,y).find(q=>q.i===i&&q.h===h);if(p)o.push({x,y,p:p.p-(t?0:.02)})}}}
 if(o.length)return o.sort((a,b)=>b.p-a.p);for(let k=0;k<60&&o.length<4;k++){const x=S.bih==='baulk'?-P.a+.05+rnd()*(baulkX()+P.a-.06):(rnd()*2-1)*(P.a-.1),y=(rnd()*2-1)*(P.b-.1);if(free(B,x,y,0,.006))o.push({x,y,p:0})}return o}
// Returns what the player means to do: {x,y} for the white if it is in hand, aim, pow, top
export function think(S,lv){const L=LV[lv],sd=L.aim*rad,on=onBalls(S),me=S.turn,t0=Date.now(),late=()=>Date.now()-t0>5000;
 if(S.phase==='break'){const y=(lv===2?.12:.05)*(rnd()<.5?1:-1)*(.6+rnd()*.8),x=baulkX()-.02,f=S.balls[1];return{wx:x,wy:y,aim:Math.atan2(f.y-y,f.x-x),pow:L.brk[0]+rnd()*(L.brk[1]-L.brk[0]),top:0}}
 let places=[null];if(S.bih){const s=spots(S,on,sd);places=[];for(const q of s){if(places.every(r=>hyp(r.x-q.x,r.y-q.y)>.09))places.push(q);if(places.length>=(lv===2?4:lv===1?2:1))break}}
 const L0=[];let best=null;
 for(const pl of places){const s2=pl?{...S,balls:S.balls.map((b,i)=>i?b:{...b,x:pl.x,y:pl.y})}:S,pos=pl?{wx:pl.x,wy:pl.y}:{};let list=potsOn(s2.balls,on,sd).filter(t=>t.p>.03);
  if(lv===0&&!pl){list=list.filter(t=>t.p>.12);for(const t of list)t.k=t.p*(.5+rnd());list.sort((a,b)=>b.k-a.k)}
  let n=0;for(const t of list){if(n>=(pl&&lv?3:L.pots)||late())break;n++;for(const pw of L.pows){const need=.25+.22*t.d+.12*t.q;if(pw<need&&pw!==L.pows.at(-1))continue;for(const top of L.spins){const sh={...pos,aim:t.a,pow:pw,top},a=sight(s2,sh,t);if(a===null)continue;sh.aim=a;sh.t=t;
     if(!lv){const c=outcome(S,sh);sh.v=t.k??t.p;if(c.bih||c.phase==='over'&&c.winner!==me)sh.v-=.4+rnd()*.3;L0.push(sh);continue}
     const v=worth(outcome(S,sh),me,sd);sh.v=t.p*v-(1-t.p)*.3;L0.push(sh)}}}}
 L0.sort((a,b)=>b.v-a.v);
 if(!lv){if(L0.length)return L0[0]}
 else{const seen=[];for(const sh of L0){if(seen.length>=(lv===2?7:3)||late())break;sh.e=mean(S,sh,L,sd,L.mc);seen.push(sh);if(!best||sh.e>best.e)best=sh}}
 // nothing good on: hit one of your own and leave as little as you can. If snookered, find a way round
 if(!best||best.e<(lv===2?.12:-.12)){const pl=places[0],pos=pl?{wx:pl.x,wy:pl.y}:{},w=pl||S.balls[0],C=[],own=S.balls.map((b,i)=>i&&b.on&&on.includes(b.c)?i:0).filter(Boolean),tch=touching(S).length&&!S.bih;
  const tryIt=(a,pw,top)=>{const sh={...pos,aim:a,pow:pw,top};C.push({...sh,v:worth(outcome(S,sh),me,sd)})};
  for(let k=0;k<L.saf&&!late();k++){const b=S.balls[own[rnd()*own.length|0]],d=hyp(b.x-w.x,b.y-w.y);let a;if(k%3===2||tch&&k%2){const m=rnd()*4|0,X=m===0?2*(P.a-P.Rc)-b.x:m===1?-2*(P.a-P.Rc)-b.x:b.x,Y=m===2?2*(P.b-P.Rc)-b.y:m===3?-2*(P.b-P.Rc)-b.y:b.y;a=Math.atan2(Y-w.y,X-w.x)+(rnd()-.5)*.06}else a=Math.atan2(b.y-w.y,b.x-w.x)+(rnd()*2-1)*Math.asin(Math.min(.99,.047/Math.max(.048,d)));tryIt(a,.2+rnd()*.5,lv===2?[0,0,.3,-.3][rnd()*4|0]:0)}
  // still nothing legal: look all the way round
  if(!C.some(c=>c.v>-.5)&&lv)for(let k=0;k<(lv===2?240:90)&&!late();k++)tryIt(k/(lv===2?240:90)*6.2832+rnd()*.02,.45+rnd()*.25,0);
  C.sort((a,b)=>b.v-a.v);if(!lv)return C[rnd()*Math.min(3,C.length)|0]||{...pos,aim:rnd()*6.28,pow:.5,top:0};
  for(const c of C.slice(0,lv===2?8:4)){if(late()&&best)break;c.e=mean(S,c,L,sd,L.mc);if(!best||c.e>best.e)best=c}}
 return best||L0[0]||{aim:rnd()*6.28,pow:.5,top:0}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)onmessage=e=>{const{id,S,lv,muR}=e.data;P.muR=muR;let sh;try{sh=think(S,lv)}catch(x){sh=null;console.error(x)}postMessage({id,sh:sh&&{wx:sh.wx,wy:sh.wy,aim:sh.aim,pow:sh.pow,top:sh.top||0}})};
