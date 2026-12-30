// International Eightball Pool Rules (v2c), plus Killer and practice. No graphics in here.
import {rack,respot,touchDist,free,P,spotX} from './physics.js';
export const NAME={R:'reds',Y:'yellows',B:'black'};
const strip=b=>({x:b.x,y:b.y,c:b.c,on:b.on,vx:0,vy:0,wx:0,wy:0,wz:0});
export function newMatch(o){
 const k=o.mode==='killer',S={v:1,mode:o.mode,names:o.names.slice(),clock:!!o.clock,frames:[0,0],sub:[0,1],breaker:0,turn:0,lives:k?o.names.map(()=>3):null,frameNo:1};
 startFrame(S,0);return S}
export function startFrame(S,who){S.balls=rack();S.breaker=S.turn=who;S.open=true;S.grp=[null,null];S.phase='break';S.bih='baulk';S.winner=null;S.ext=[1,1];if(S.mode==='practice')S.phase='play';if(S.mode==='splat'){S.phase='play';S.bih=null}if(S.mode==='six'){S.phase='play';S.clk=null;S.time=null;S.balls.forEach((b,i)=>{if(i){b.on=i<7;b.c=i<7?'R':b.c==='R'?'Y':b.c}})}}
export const sideName=(S,s)=>S.mode==='doubles'?`${S.names[s]} & ${S.names[s+2]}`:S.names[s];
export const shooter=S=>S.mode==='doubles'?S.names[S.turn+2*S.sub[S.turn]]:S.names[S.turn];
export const left=(S,c,b=S.balls)=>b.filter(q=>q.on&&q.c===c).length;
export function onBalls(S){ // colours the player may hit first
 if(S.mode==='killer'||S.mode==='practice'||S.mode==='six'||S.mode==='splat')return'RYB';
 if(S.phase==='break')return'RYB';if(S.open)return'RY';const g=S.grp[S.turn];return left(S,g)?g:'B'}
export function touching(S){const w=S.balls[0];return S.balls.map((b,i)=>i&&b.on&&w.on&&Math.hypot(b.x-w.x,b.y-w.y)<touchDist(0,i)+.00025?i:0).filter(Boolean)}
export function read(res){let fc=0,t0=0,cush=false,white=false,wOff=false,over=[];const pots=[],off=[];for(const e of res.ev){if(e.k==='over')over.push(e.i);if(e.k==='off'){if(e.i)off.push(e.i);else wOff=true}if(!fc&&e.k==='ball'&&(e.i===0||e.j===0)){fc=e.i||e.j;t0=e.t}else if(fc&&e.k==='cush'&&e.t>=t0)cush=true;if(e.k==='pot'){if(e.i)pots.push(e.i);else white=true}}return{fc,cush,white,pots,off,wOff,jump:over.some(i=>i!==fc)}}
function nextTurn(S){S.turn=1-S.turn;if(S.mode==='doubles')S.sub[S.turn]=1-S.sub[S.turn]}
function nextKiller(S){do{S.turn=(S.turn+1)%S.names.length}while(S.lives[S.turn]<=0)}
function win(S,side,why){S.phase='over';S.winner=side;S.frames[side]++;return{msg:`${sideName(S,side)} ${S.mode==='doubles'?'win':'wins'} the frame`,sub:why,kind:'win'}}
const cap=s=>s[0].toUpperCase()+s.slice(1);
// aim = shot angle, needed for touching balls. Returns {msg,sub,kind,ask}
export function applyShot(S,res,aim){
 const pre=S.balls,r=read(res),me=S.turn,on=onBalls(S);const tch=S.phase==='break'?[]:touching(S);
 let bad=null;
 for(const i of tch){const d=(pre[i].x-pre[0].x)*Math.cos(aim)+(pre[i].y-pre[0].y)*Math.sin(aim);if(d>1e-6)bad='didn\'t play away from a touching ball'}
 let fcC=r.fc?pre[r.fc].c:null;const tOn=tch.find(i=>on.includes(pre[i].c));if(tOn&&!bad)fcC=pre[tOn].c;
 const cush=r.cush||(tOn&&res.ev.some(e=>e.k==='cush'));
 S.balls=res.balls.map(strip);S.bih=null;
 for(const c of'BRY')for(const i of r.off)if(pre[i].c===c)respot(S.balls,i);const gone=r.wOff?'the white left the table':r.off.length?`${r.off.length>1?'balls':`a ${NAME[pre[r.off[0]].c].replace(/s$/,'')}`} left the table`:r.jump?'jumped the white over a ball':null;const pc=r.pots.map(i=>pre[i].c);
 const setWhite=()=>{const w=S.balls[0];if(!w.on){w.on=true;w.x=-.6;w.y=0;let k=0;while(!free(S.balls,w.x,w.y,0)&&k++<400){w.x=-.6-(k%12)*.024;w.y=((k*7)%31-15)*.025}}};
 if(S.mode==='practice'){if(r.white||r.wOff){setWhite();S.bih='any'}if(!S.balls.some((b,i)=>i&&b.on)){startFrame(S,0);return{msg:'Table cleared',sub:'Racked again',kind:'good'}}return{msg:pc.length?`Potted ${pc.length}`:'',kind:'info'}}
 // Splat: clear the lot, in any order. Whether anybody is still standing is worked out elsewhere (splat.js)
 if(S.mode==='splat'){const n=S.balls.filter((b,i)=>i&&b.on).length,w=r.white||r.wOff;if(w){setWhite();S.bih=n?'any':null}if(!n)S.sp.clr=1;return{msg:!n?'Table cleared!':w?'White\'s down':pc.length>1?`${pc.length} potted`:'',sub:n&&(pc.length||w)?w?'Put it anywhere, quick!':`${n} to go`:'',kind:w&&n?'foul':'good'}}
 // six red shootout: just clear them. Losing the white only costs the time it takes to put it back
 if(S.mode==='six'){const n=S.balls.filter((b,i)=>i&&b.on).length,w=r.white||r.wOff;if(!n){S.phase='over';S.winner=0;S.bih=null;setWhite();return{msg:'All six!',sub:'',kind:'win'}}if(w){setWhite();S.bih='any'}return{msg:w?'White\'s down':pc.length?`${n} to go`:'',sub:w?'Put it anywhere, quick!':'',kind:w?'foul':'good'}}
 if(S.mode==='killer'){
  const who=S.names[me];let f=null;if(r.white)f='in-off';else if(gone)f=gone;else if(!r.fc&&!tOn)f='hit nothing';else if(bad)f=bad;
  const brk=S.phase==='break';S.phase='play';let out;
  if(f||(!pc.length&&!brk)){S.lives[me]--;out={msg:f?`Foul: ${f}`:`${who} missed`,sub:S.lives[me]>0?`${who} has ${S.lives[me]} ${S.lives[me]===1?'life':'lives'} left`:`${who} is out`,kind:'foul'}}
  else out={msg:pc.length?`${who} is safe`:'Break done',sub:pc.length?'':'No life lost on the break',kind:'good'};
  const alive=S.lives.map((l,i)=>l>0?i:-1).filter(i=>i>=0);
  if(alive.length===1){S.phase='over';S.winner=alive[0];return{msg:`${S.names[alive[0]]} wins Killer`,sub:'Last one standing',kind:'win'}}
  nextKiller(S);if(!S.balls.some((b,i)=>i&&b.on)){const w=S.turn;S.balls=rack();S.phase='break';S.bih='baulk';S.turn=w;out.sub='Table cleared, racked again'}
  else{setWhite();if(f)S.bih='any'}return out}
 if(S.phase==='break'){
  const pts=new Set([...res.crossed,...r.pots]).size;const black=pc.includes('B');
  if(pts<3){const op=1-me;nextTurn(S);S.phase='break';S.bih='baulk';S.balls=rack();return{msg:'Illegal break',sub:`Only ${pts} of the 3 points needed`,kind:'foul',ask:'break',from:me,to:op}}
  S.phase='play';if(gone&&!r.white){setWhite();if(black)respot(S.balls,pre.findIndex(b=>b.c==='B'));nextTurn(S);S.bih='any';return{msg:`Foul: ${gone}`,sub:`${shooter(S)} can put the white anywhere`,kind:'foul'}}if(black)respot(S.balls,pre.findIndex(b=>b.c==='B'));
  if(r.white){setWhite();nextTurn(S);S.bih='baulk';return{msg:'In-off from the break',sub:`${shooter(S)} plays from behind the line`,kind:'foul'}}
  const cols=pc.filter(c=>c!=='B').length;
  if(cols)return{msg:'Good break',sub:`Table is open, ${shooter(S)} carries on${black?'. Black back on its spot':''}`,kind:'good'};
  nextTurn(S);return{msg:black?'Black potted on the break':'Legal break',sub:`${black?'It goes back on its spot. ':''}${shooter(S)} to play, table is open`,kind:'info'}}
 let foul=null;
 if(r.white)foul='in-off';else if(gone)foul=gone;else if(bad)foul=bad;else if(!fcC)foul='hit nothing';else if(!on.includes(fcC))foul=`hit ${fcC==='B'?'the black':'a '+(fcC==='R'?'red':'yellow')} first`;
 else if(!pc.length&&!cush)foul='no ball reached a cushion';
 if(pc.includes('B')){
  if(foul)return win(S,1-me,`Black potted on a foul: ${foul}`);
  if(on!=='B')return win(S,1-me,'Black potted too early');
  return win(S,me,'Black potted')}
 if(foul){setWhite();nextTurn(S);S.bih='any';return{msg:`Foul: ${foul}`,sub:`${shooter(S)} can put the white anywhere`,kind:'foul'}}
 if(S.open){
  if(pc.includes(fcC)){S.open=false;S.grp[me]=fcC;S.grp[1-me]=fcC==='R'?'Y':'R';return{msg:`${sideName(S,me)} ${S.mode==='doubles'?'are':'is'} on ${NAME[fcC]}`,sub:`${shooter(S)} carries on`,kind:'good'}}
  nextTurn(S);return pc.length?{msg:'Loss of turn',sub:`Hit a ${fcC==='R'?'red':'yellow'} but potted the other colour. Table still open`,kind:'info'}:{msg:'',sub:`${shooter(S)} to play`,kind:'info'}}
 if(pc.includes(S.grp[me]))return{msg:left(S,S.grp[me])?'Good pot':'On the black',sub:'',kind:'good'};
 nextTurn(S);return pc.length?{msg:'Loss of turn',sub:`Only the other colour went in. ${shooter(S)} plays from where the white lies`,kind:'info'}:{msg:'',sub:`${shooter(S)} to play`,kind:'info'}}
export function timeFoul(S){if(S.mode==='killer'){S.lives[S.turn]--;const w=S.names[S.turn];const al=S.lives.filter(l=>l>0).length;if(al===1){S.phase='over';S.winner=S.lives.findIndex(l=>l>0);return{msg:`${S.names[S.winner]} wins Killer`,sub:'Last one standing',kind:'win'}}nextKiller(S);S.bih=S.phase==='break'?'baulk':'any';return{msg:'Out of time',sub:`${w} loses a life`,kind:'foul'}}
 nextTurn(S);S.bih=S.phase==='break'?'baulk':'any';return{msg:'Foul: out of time',sub:S.phase==='break'?`${shooter(S)} to break`:`${shooter(S)} can put the white anywhere`,kind:'foul'}}
export function giveBreakBack(S){nextTurn(S)}
export function nextFrame(S){if(S.mode==='six'){startFrame(S,0)}else if(S.mode==='killer'){S.lives=S.names.map(()=>3);startFrame(S,(S.breaker+1)%S.names.length)}else{startFrame(S,1-S.breaker)}S.frameNo++}
