// Snake on the TV. Whoever is playing works it out; everybody else is sent what it looks like after each step.
export const GW=28,GH=16,D=[[0,-1],[1,0],[0,1],[-1,0]],GOLD=48;
const R=Math.random,on=(l,x,y)=>l.some(p=>p[0]===x&&p[1]===y);
export const fresh=()=>({s:[[8,8],[7,8],[6,8],[5,8]],tl:[4,8],d:1,q:[],f:[18,8,1],g:null,sc:0,gd:0,n:0,eat:0,to:7,ph:'ready'});
export const pace=g=>Math.max(.070,.150-.0016*(g.s.length-4));
const spot=g=>{for(let k=0;k<400;k++){const x=R()*GW|0,y=R()*GH|0;if(!on(g.s,x,y)&&!(g.f&&g.f[0]===x&&g.f[1]===y)&&!(g.g&&g.g[0]===x&&g.g[1]===y)&&Math.abs(x-g.s[0][0])+Math.abs(y-g.s[0][1])>2)return[x,y]}return null};
// two turns can be lined up, so a quick left-left isn't lost. Turning straight back on yourself is ignored
export function turn(g,d){const l=g.q.length?g.q[g.q.length-1]:g.d;if(d===l||(d+2)%4===l||g.q.length>1)return false;g.q.push(d);return true}
export function step(g){if(g.q.length)g.d=g.q.shift();const h=[g.s[0][0]+D[g.d][0],g.s[0][1]+D[g.d][1]];g.n++;g.eat=0;let ev='';const f=g.f&&h[0]===g.f[0]&&h[1]===g.f[1],o=g.g&&h[0]===g.g[0]&&h[1]===g.g[1],grow=f||o;
 if(h[0]<0||h[1]<0||h[0]>=GW||h[1]>=GH||on(grow?g.s:g.s.slice(0,-1),h[0],h[1])){g.ph='over';return'over'}
 g.tl=g.s[g.s.length-1];g.s.unshift(h);if(!grow)g.s.pop();if(f){g.sc++;g.eat=1;ev='eat';const p=spot(g);g.f=p&&[...p,1+(R()*7|0)];if(--g.to<=0&&!g.g){const q=spot(g);if(q)g.g=[...q,GOLD];g.to=6+(R()*4|0)}}
 if(o){g.sc+=5;g.gd++;g.eat=2;g.g=null;ev='gold'}else if(g.g&&--g.g[2]<=0)g.g=null;if(!g.f){g.ph='over';return'over'}return ev}
// the body as a start and a string of directions, to keep what is sent small
export function pack(g){let b='';for(let i=1;i<g.s.length;i++){const a=g.s[i-1],c=g.s[i];b+=D.findIndex(d=>a[0]+d[0]===c[0]&&a[1]+d[1]===c[1])}return{h:g.s[0],b,tl:g.tl,d:g.d,f:g.f,g:g.g||0,sc:g.sc,gd:g.gd,n:g.n,eat:g.eat,ph:g.ph}}
export function unpack(m){const ok=p=>Array.isArray(p)&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=-1&&p[1]>=-1&&p[0]<=GW&&p[1]<=GH;if(!m||!ok(m.h)||!ok(m.tl)||typeof m.b!=='string'||m.b.length>GW*GH||!/^[0-3]*$/.test(m.b)||!/^(ready|play|pause|over)$/.test(m.ph)||![0,1,2,3].includes(m.d)||!Number.isFinite(m.sc)||!Number.isFinite(m.n))return null;const s=[m.h];for(const c of m.b){const a=s[s.length-1],d=D[+c];s.push([a[0]+d[0],a[1]+d[1]])}return{s,tl:m.tl,d:m.d,q:[],f:ok(m.f)?[m.f[0],m.f[1],Math.max(1,Math.min(7,m.f[2]|0))]:null,g:ok(m.g)?[m.g[0],m.g[1],+m.g[2]||0]:null,sc:Math.max(0,Math.min(9999,m.sc|0)),gd:m.gd|0,n:m.n,eat:m.eat|0,ph:m.ph,to:9}}
export class Snake{
 // o: me() -> {pid,name}, here(pid), send(m,quick), ev(what,g)
 constructor(o){this.o=o;this.st=null;this.t0=0}
 get mine(){return!!this.st&&this.st.pid===this.o.me().pid}
 get live(){return!!this.st&&this.st.g.ph!=='over'}
 tell(quick){const s=this.st;this.o.send({k:'sk',at:s.at,nm:s.name,...pack(s.g)},quick)}
 start(t){const m=this.o.me();this.st={at:Date.now(),pid:m.pid,name:m.name,g:fresh()};this.t0=this.seen=t;this.tell();this.o.ev('start',this.st.g)}
 press(d,t){const s=this.st;if(!this.mine)return;const g=s.g;if(g.ph==='ready'||g.ph==='pause'){if(g.ph==='ready'&&d===3)return;g.ph='play';turn(g,d);this.t0=t;this.tell();this.o.ev('go',g)}else if(g.ph==='play')turn(g,d)}
 pause(t){if(this.mine&&this.st.g.ph==='play'){this.st.g.ph='pause';this.st.g.q=[];this.seen=t;this.tell();this.o.ev('pause',this.st.g)}}
 end(t){if(!this.mine||!this.live)return;this.st.g.ph='over';this.t0=t;this.tell();this.o.ev('over',this.st.g)}
 close(share=true){if(share&&this.st)this.o.send({k:'sx',at:this.st.at});this.st=null}
 msg(m,pid,t){if(m.k==='sx'){if(this.st?.at===m.at)this.st=null;return}const g=unpack(m);if(!g||!Number.isFinite(m.at))return;const s=this.st;if(s&&s.at!==m.at&&(s.at>m.at&&this.live||this.mine&&this.live&&s.at<m.at))return;if(s&&s.at===m.at&&(s.pid!==pid||g.n<s.g.n))return;const nw=!s||s.at!==m.at,was=nw?'':s.g.ph;this.st={at:m.at,pid,name:String(m.nm||'Somebody').slice(0,20),g};this.t0=this.seen=t;
  if(nw)this.o.ev('start',g);if(g.ph==='over'&&was!=='over')this.o.ev('over',g);else if(g.eat&&g.ph==='play')this.o.ev(g.eat>1?'gold':'eat',g)}
 // away: the player has stepped back from the TV
 step(t,away){const s=this.st;if(!s)return;const g=s.g;if(this.mine){if(away&&g.ph==='play')this.pause(t);if(g.ph==='play'){let k=0;while(t-this.t0>=pace(g)&&g.ph==='play'){if(++k>3){this.t0=t;break}this.t0+=pace(g);const e=step(g);this.tell(g.ph==='play'&&!g.eat);if(e)this.o.ev(e,g);if(e==='over')this.t0=t}this.seen=t}else if(g.ph!=='over'&&t-this.seen>(away?30:60)){if(g.sc)this.end(t);else this.close()}else if(g.ph==='over'&&t-this.t0>40)this.close()}
  else if(g.ph!=='over'?t-this.seen>(this.o.here(s.pid)?95:3):t-this.t0>45)this.st=null}
}
