// Block Breaker on the TV. Whoever is playing works it out; everybody else is sent what it looks like.
export const FW=880,FH=590,COLS=22,BW=40,BH=24,TOP=38,PY=548,BR=9.5,LIVES=3,PW=150,KINDS=['pint','more','chalk','slow','shot'],LAST={pint:18,chalk:14,slow:10,shot:5};
const R=Math.random,ROWS=13;
// a wall is drawn as a picture: f(x, y) gives a colour for each block, or nothing. x runs -11 to 11, y 0 to 13. A capital takes two hits; # can't be broken
const wall=(name,cloth,f)=>{const g=[];for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++)g.push(f(i-COLS/2+.5,j,i)||'.');return{name,cloth,g:g.join('')}},art=(name,cloth,L)=>{const w=L[0].length,o=(COLS-w)/2;return wall(name,cloth,(x,j,i)=>{const q=L[j]?.[i-o];return q===' '?'':q})};
const ring=(x,j,r,c=6)=>Math.hypot(x*BW/BH,j-c)/r;
export const WALLS=[
 wall('The Rack','#1f7a45',(x,j)=>{if(j>9)return'';const n=5-(j>>1),k=Math.floor(x/2+n/2);if(k<0||k>=n)return'';return n===3&&k===1?'K':(k+n)%2?'r':'y'}),
 wall('Pint of Stout','#7a2230',(x,j)=>{const w=5.6-j*.15-(j>8?.5:0),a=Math.abs(x);if(a>w)return'';if(j<3)return j===0?'C':'c';return a>w-.9?'n':'k'}),
 wall('Dartboard','#24467e',(x,j)=>{const d=ring(x,j,6.45),a=Math.floor((Math.atan2(j-6,x*BW/BH)/Math.PI+1)*8+.5)%2;if(d>1)return Math.abs(x)>9.6&&(j===3||j===9)?'#':'';return d<.17?'R':d<.33?'g':d<.56?a?'c':'k':d<.70?a?'g':'r':d<.87?a?'c':'k':a?'g':'r'}),
 wall('Takeaway','#5a2f7a',(x,j)=>{const w=8.2-j*.68,a=Math.abs(x);if(j<2)return a<8.6?(j?'n':'N'):'';if(a>w)return'';for(const[p,q]of[[-4,3.5],[1.5,3.5],[4.6,5],[-1.5,6.5],[2,8],[0,10.5]])if(Math.hypot((x-p)*1.5,j-q)<1.6)return'r';return(j*7+Math.round(x+11)*5)%17===0?'g':'y'}),
 wall('The Tenner','#1d6a6e',(x,j,i)=>{if(j>10||Math.abs(x)>10)return'';const D=['.#...###','##...#.#','.#...#.#','.#...#.#','###..###'],k=D[j-3]?.[i-7];if(j===0||j===10||Math.abs(x)>9)return(i+j)%2?'o':'n';return k==='#'?'O':(i===3||i===18)&&j>3&&j<7?'c':''}),
 art('Foggy','#7a4a1c',['ee          ee','epe        epe','eppe      eppe','eeeeeeeeeeeeee','eyyyeeeeeeyyye','eykyeeeeeeykye','eyyyeeeeeeyyye','eeeeeeppeeeeee','cceecccccceecc',' eeeckkkkceee ','cceeecccceeecc','  eeeeeeeeee  ']),
 wall('Eight Ball','#14606e',(x,j,i)=>{const d=ring(x,j,6.5);if(d>1)return Math.abs(x)>9.6&&(j===2||j===10)?'#':'';if(d<.62){const D=['###','#.#','###','#.#','###'],q=D[j-4]?.[Math.floor((x+2.0)/1.34)];return Math.abs(x)<2&&q==='#'?'K':'w'}return'k'}),
 wall('Last Orders','#6e1c2c',(x,j)=>{const a=Math.abs(x);if(j===0)return a<1.2?'N':'';if(j<11){const w=1.6+j*.42+(j>7?(j-7)*.75:0);if(a>w)return a>9.4&&(j===2||j===3)?'#':'';return j===10?'O':(x<-w*.35&&x>-w*.7)?'w':j===6?'O':'y'}return a<1.7&&j<13?'K':''})];
const hp=q=>q==='.'?'0':q==='#'?'9':q>='A'&&q<='Z'?'2':'1';
export const wallOf=w=>WALLS[w%8],pace=g=>Math.min(740,(470+Math.min(7,g.w%8)*10+Math.floor(g.w/8)*70+Math.min(110,g.hits*2.2)))*(g.fx.slow>0?.62:1),cueW=g=>g.fx.pint>0?PW*1.6:PW;
export const fresh=()=>load({w:0,sc:0,lv:LIVES,n:0,got:[],done:0,run:0,bag:[]},0);
function load(g,w){g.w=w;g.h=[...wallOf(w).g].map(hp);g.left=g.h.filter(q=>q==='1'||q==='2').length;g.x=g.tx??FW/2;g.tx=g.x;g.kd=0;g.drops=[];g.fx={pint:0,chalk:0,slow:0,shot:0};serve(g);return g}
function serve(g){g.b=[{x:g.x+18,y:PY-BR-7,vx:0,vy:0,s:18}];g.hits=0;g.idle=0;g.tri=false;g.ph='ready'}
export function launch(g){let k=0;for(const b of g.b)if(b.s!=null){aim(g,b,(b.x-g.x)/(cueW(g)/2));b.s=null;k=1}if(g.ph==='ready')g.ph='play';return k}
// where it lands on the cue decides which way it goes. When there are only a couple left and it's dragging on, it bends a little towards one
function aim(g,b,u){let a=Math.max(-1,Math.min(1,u))*1.08;if(g.left<=8&&g.idle>5||g.idle>9){let m=g.idle>12?1.2:.55;a+=(R()-.5)*.08;for(let i=0;i<g.h.length;i++)if(g.h[i]==='1'||g.h[i]==='2'){const q=Math.atan2((i%COLS+.5)*BW-b.x,b.y-(TOP+((i/COLS|0)+.5)*BH));if(Math.abs(q)<1.15&&Math.abs(q-a)<m){m=Math.abs(q-a);b.go=q}}if(b.go!=null){a=b.go;b.go=null}}const v=pace(g);b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v}
function breakAt(g,i,b,ev){const h=g.h[i];if(h==='9'){ev.push('steel');return true}const big=g.fx.shot>0;g.idle=0;g.hits++;if(h==='2'&&!big){g.h[i]='1';ev.push('crack');return true}g.h[i]='0';g.left--;g.run++;g.sc+=(10+Math.min(40,(g.run-1)*2))*(1+Math.floor(g.w/8));ev.push('brick');
 if(R()<.2&&g.drops.length<2){if(!g.bag.length)g.bag=[...KINDS].sort(()=>R()-.5);let k=g.bag.pop();g.drops.push({x:(i%COLS+.5)*BW,y:TOP+((i/COLS|0)+.5)*BH,k})}return!big}
function move(g,b,dt,ev){const v=pace(g),m=Math.hypot(b.vx,b.vy)||1;b.vx*=v/m;b.vy*=v/m;if(Math.abs(b.vy)<v*.2){b.vy=(b.vy<0?-1:1)*v*.2;b.vx=Math.sign(b.vx||1)*v*.98}
 for(const ax of['x','y']){b[ax]+=b['v'+ax]*dt;const c0=Math.max(0,Math.floor((b.x-BR)/BW)),c1=Math.min(COLS-1,Math.floor((b.x+BR)/BW)),r0=Math.max(0,Math.floor((b.y-BR-TOP)/BH)),r1=Math.min(ROWS-1,Math.floor((b.y+BR-TOP)/BH));let best=-1,bd=1e9;for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const i=r*COLS+c;if(g.h[i]==='0')continue;const dx=b.x-Math.max(c*BW,Math.min(b.x,(c+1)*BW)),dy=b.y-Math.max(TOP+r*BH,Math.min(b.y,TOP+(r+1)*BH)),d=Math.hypot(dx,dy);if(d<BR&&d<bd){bd=d;best=i}}
  if(best>=0){const solid=breakAt(g,best,b,ev);if(solid){b[ax]-=b['v'+ax]*dt;b['v'+ax]*=-1}}}
 if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx);ev.push('rail')}if(b.x>FW-BR){b.x=FW-BR;b.vx=-Math.abs(b.vx);ev.push('rail')}if(b.y<BR){b.y=BR;b.vy=Math.abs(b.vy);ev.push('rail')}
 const w=cueW(g)/2;if(b.vy>0&&b.y>PY-BR-7&&b.y<PY+8&&Math.abs(b.x-g.x)<w+BR*.7){b.y=PY-BR-7;g.run=0;b.free=0;if(g.fx.chalk>0){b.s=Math.max(-w,Math.min(w,b.x-g.x));b.vx=b.vy=0;b.t=0;ev.push('stick')}else{aim(g,b,(b.x-g.x)/w);ev.push('cue')}}
 // going round and round off things that can't be broken: knock it off course
 b.free=(b.free||0)+dt;if(b.free>9){b.free=5;const q=(R()-.5)*.7,c=Math.cos(q),s=Math.sin(q);[b.vx,b.vy]=[b.vx*c-b.vy*s,b.vx*s+b.vy*c]}}
export function catchIt(g,k){if(!g.got.includes(k))g.got.push(k);if(k==='more'){const b=g.b.find(q=>q.s==null)||g.b[0];for(const s of[-.42,.42]){if(g.b.length>=3)break;const a=b.s!=null?s:Math.atan2(b.vx,-b.vy)+s,v=pace(g);g.b.push({x:b.x,y:b.y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,s:null})}if(b.s!=null)launch(g);g.tri=g.b.length===3}else g.fx[k]=LAST[k]}
// one tick. gives a list of what happened
export function step(g,dt){const ev=[];g.n++;const w=cueW(g)/2;if(g.kd){g.tx=g.x+g.kd*2000}g.tx=Math.max(w,Math.min(FW-w,g.tx));const q=(g.kd?820:3600)*dt;g.x+=Math.max(-q,Math.min(q,g.tx-g.x));g.x=Math.max(w,Math.min(FW-w,g.x));if(g.kd)g.tx=g.x;
 for(const b of g.b)if(b.s!=null){b.s=Math.max(-w,Math.min(w,b.s));b.x=Math.max(BR,Math.min(FW-BR,g.x+b.s));b.y=PY-BR-7}if(g.ph!=='play')return ev;
 g.idle+=dt;for(const k in g.fx)if(g.fx[k]>0){g.fx[k]=Math.max(0,g.fx[k]-dt);if(!g.fx[k]){ev.push('fade');if(k==='chalk')launch(g)}}
 for(const b of g.b){if(b.s!=null){if((b.t+=dt)>4)launch(g);continue}move(g,b,dt,ev)}
 for(const d of g.drops){d.y+=150*dt;if(d.y>PY-24&&d.y<PY+18&&Math.abs(d.x-g.x)<w+18){d.y=1e4;catchIt(g,d.k);ev.push('get:'+d.k)}}g.drops=g.drops.filter(d=>d.y<FH+20);
 const n=g.b.length;g.b=g.b.filter(b=>b.y<FH+20);if(g.b.length<n){g.tri=false;ev.push('lost')}
 if(g.left<=0){g.sc+=100*(1+Math.floor(g.w/8));g.done++;g.ph='clear';g.ct=2;g.wreck=g.tri&&g.b.length===3;ev.push('clear')}
 else if(!g.b.length){g.lv--;g.run=0;g.drops=[];g.fx={pint:0,chalk:0,slow:0,shot:0};if(g.lv<=0){g.ph='over';ev.push('over')}else{serve(g);ev.push('life')}}return ev}
export const nextWall=g=>load(g,g.w+1);
const r1=v=>Math.round(v*10)/10;
export const pack=g=>({n:g.n,ph:g.ph,w:g.w,h:g.h.join(''),x:r1(g.x),b:g.b.map(b=>[r1(b.x),r1(b.y),Math.round(b.vx),Math.round(b.vy)]),d:g.drops.map(d=>[r1(d.x),r1(d.y),KINDS.indexOf(d.k)]),fx:KINDS.map(k=>r1(g.fx[k]||0)),sc:g.sc,lv:g.lv});
export function unpack(m){const f=Number.isFinite;if(!m||!f(m.n)||!/^(ready|play|pause|clear|over)$/.test(m.ph)||!Number.isInteger(m.w)||m.w<0||m.w>999||typeof m.h!=='string'||m.h.length!==COLS*ROWS||!/^[0129]*$/.test(m.h)||!f(m.x)||!f(m.sc)||!Array.isArray(m.b)||!Array.isArray(m.d)||!Array.isArray(m.fx))return null;const fx={};KINDS.forEach((k,i)=>{if(k!=='more')fx[k]=Math.max(0,Math.min(30,+m.fx[i]||0))});return{n:m.n,ph:m.ph,w:m.w,h:[...m.h],x:Math.max(0,Math.min(FW,m.x)),b:m.b.slice(0,3).filter(b=>Array.isArray(b)&&b.every(f)).map(b=>({x:b[0],y:b[1],vx:b[2],vy:b[3],s:b[2]||b[3]?null:0})),drops:m.d.slice(0,4).filter(d=>Array.isArray(d)&&d.every(f)&&KINDS[d[2]]).map(d=>({x:d[0],y:d[1],k:KINDS[d[2]]})),fx,sc:Math.max(0,Math.min(9999999,m.sc|0)),lv:Math.max(0,Math.min(9,m.lv|0)),got:[],hits:0}}
const DT=1/120;
export class Bricks{
 // o: me() -> {pid,name}, here(pid), send(m,quick), ev(what,g)
 constructor(o){this.o=o;this.st=null;this.t0=0}
 get mine(){return!!this.st&&this.st.pid===this.o.me().pid}
 get live(){return!!this.st&&this.st.g.ph!=='over'}
 tell(quick){const s=this.st;this.sent=this.now;this.o.send({k:'bk',at:s.at,nm:s.name,...pack(s.g)},quick)}
 start(t){const m=this.o.me();this.now=t;this.st={at:Date.now(),pid:m.pid,name:m.name,g:fresh()};this.t0=this.seen=this.sim=t;this.tell();this.o.ev('start',this.st.g)}
 // press: a click, a tap or the space bar
 press(t){if(!this.mine)return;const g=this.st.g;this.seen=t;if(g.ph==='pause'){g.ph=g.was;this.sim=t;this.tell();this.o.ev('go',g)}else if((g.ph==='ready'||g.ph==='play')&&launch(g)){this.tell();this.o.ev('cue',g)}}
 to(x,t){if(this.mine){this.st.g.tx=x;this.st.g.kd=0;this.seen=t}}
 by(d,t){if(this.mine){const g=this.st.g;g.tx=Math.max(0,Math.min(FW,g.tx+d));g.kd=0;this.seen=t}}
 hold(d,t){if(this.mine){this.st.g.kd=d;this.seen=t}}
 pause(t){const g=this.st?.g;if(this.mine&&/ready|play/.test(g.ph)){g.was=g.ph;g.ph='pause';g.kd=0;this.seen=t;this.tell();this.o.ev('pause',g)}}
 end(t){if(!this.mine||!this.live)return;this.st.g.ph='over';this.t0=t;this.tell();this.o.ev('over',this.st.g)}
 close(share=true){if(share&&this.st)this.o.send({k:'bx',at:this.st.at});this.st=null}
 msg(m,pid,t){if(m.k==='bx'){if(this.st?.at===m.at)this.st=null;return}const g=unpack(m);if(!g||!Number.isFinite(m.at))return;const s=this.st;if(s&&s.at!==m.at&&(s.at>m.at&&this.live||this.mine&&this.live&&s.at<m.at))return;if(s&&s.at===m.at&&(s.pid!==pid||g.n<s.g.n))return;const nw=!s||s.at!==m.at,o=nw?null:s.g;this.st={at:m.at,pid,name:String(m.nm||'Somebody').slice(0,20),g};this.now=this.sim=this.seen=t;if(nw||g.ph!==o.ph)this.t0=t;
  if(nw)this.o.ev('start',g);else{const c=q=>q.h.filter(z=>z==='1'||z==='2').length;if(g.w===o.w&&c(g)<c(o))this.o.ev('brick',g);if(g.ph!==o.ph&&(g.ph==='over'||g.ph==='clear'))this.o.ev(g.ph,g)}}
 // away: the player has stepped back from the TV
 step(t,away){const s=this.st;this.now=t;if(!s)return;const g=s.g;
  if(this.mine){if(away)this.pause(t);if(g.ph==='over'){if(t-this.t0>40)this.close();return}if(g.ph==='pause'||g.ph==='ready'){if(t-this.seen>(away?30:75)){if(g.sc)this.end(t);else this.close();return}}
   if(g.ph==='clear'){if((g.ct-=Math.min(.1,t-this.sim))<=0){nextWall(g);this.seen=t;this.tell();this.o.ev('wall',g)}this.sim=t;return}
   if(g.ph==='pause'){this.sim=t;return}let k=0;const was=g.ph;while(t-this.sim>=DT){if(++k>12){this.sim=t;break}this.sim+=DT;const E=step(g,DT);for(const e of E){if(e==='over'||e==='clear')this.t0=t;this.o.ev(e,g)}if(E.some(e=>/^(get|clear|over|life|lost|brick|crack)/.test(e)))this.told=true;if(g.ph!==was)break}
   if(this.told||t-this.sent>.085){const f=g.ph!==was;if(f||t-this.sent>.045){this.tell(!f);this.told=false}}}
  else if(g.ph!=='over'?t-this.seen>(this.o.here(s.pid)?95:3):t-this.t0>45)this.st=null;
  else if(g.ph==='play'&&t-this.seen<.4){const d=Math.min(.05,t-this.sim);this.sim=t;for(const b of g.b){b.x+=b.vx*d;b.y+=b.vy*d;if(b.x<BR||b.x>FW-BR){b.x=Math.max(BR,Math.min(FW-BR,b.x));b.vx*=-1}if(b.y<BR){b.y=BR;b.vy*=-1}if(b.vy>0&&b.y>PY-BR-7&&b.y<PY&&Math.abs(b.x-g.x)<cueW(g)/2+8){b.y=PY-BR-7;b.vy*=-1}}for(const q of g.drops)q.y+=150*d}else this.sim=t}
}
