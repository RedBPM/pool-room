// Fruits v Zombies on the TV: who is playing, what they press, what the others are sent, and what is kept.
import * as V from './fvz.js';
import {LX,LY,CW,CH} from './fvzview.js';
export class FvZ{
 // o: me() -> {pid,name}, here(pid), send(m,quick), ev(what,event), prog() -> {l,e,cl}, keep(prog)
 constructor(o){this.o=o;this.st=null;this.t0=0;this.sel=null;this.hv=null}
 get mine(){return!!this.st&&this.st.pid===this.o.me().pid}
 get live(){return!!this.st}
 get playing(){return this.mine&&!!this.st.g&&this.st.g.ph==='play'&&!this.st.card}
 open(t){const m=this.o.me();this.st={at:Date.now(),pid:m.pid,name:m.name,g:null,card:null};this.sel=null;this.seen=this.t0=t;this.tell();this.o.ev('open',{})}
 close(share=true){if(share&&this.mine)this.o.send({k:'fx',at:this.st.at});this.st=null;this.sel=null}
 tell(quick){const s=this.st;if(!s||!this.mine)return;this.o.send({k:'fz',at:s.at,nm:s.name,c:s.card||0,g:s.g?V.pack(s.g):0},quick)}
 begin(n,t){const s=this.st;if(!this.mine)return;const p=this.o.prog();if(n>p.l&&n>=0||n<0&&p.l<5)return;s.at=Date.now();s.g=V.fresh(n);s.n=n;s.nb=false;s.card=n>=0?V.LEVELS[n].nw:null;this.sel=null;this.t0=this.seen=t;this.en=0;this.tell();this.o.ev('begin',{})}
 // the buttons. true if it was one of ours
 press(k,t){const s=this.st;if(!this.mine||!/^f/.test(k))return false;this.seen=t;if(k==='fgo'){s.card=null;this.t0=t;this.tell()}else if(k==='fpause')this.pause(t);else if(k==='fplay'){if(s.g?.ph==='pause'){s.g.ph='play';this.t0=t;this.tell()}}else if(k==='fagain')this.begin(s.n,t);else if(k==='fnext')this.begin(Math.min(4,s.n+1),t);else if(k==='fle')this.begin(-1,t);else if(k==='fhome'){s.g=null;s.card=null;this.sel=null;this.tell()}else if(/^fl\d$/.test(k))this.begin(+k[2],t);return true}
 pause(t){if(!this.playing)return;this.st.g.ph='pause';this.sel=null;this.t0=this.seen=t;this.tell();this.o.ev('pause',{})}
 choose(k){const g=this.st.g;if(this.sel===k){this.sel=null;return}if(k!=='dig'){const w=V.cant(g,k);if(w){this.o.ev('no',{w});return}}this.sel=k;this.o.ev('pick',{})}
 key(n){if(!this.playing)return false;const f=V.level(this.st.g.lv).f;if(n===0){this.choose('dig');return true}if(f[n-1]){this.choose(f[n-1]);return true}return false}
 collect(u,v,r){const g=this.st.g;let n=0;for(const s of g.su.slice())if(Math.hypot(LX+s.x*CW-u,LY+s.y*CH-v)<r&&V.sunshine(g,s.i))n++;return n}
 move(u,v,drag){this.hv=[u,v];if(this.playing)this.collect(u,v,drag?52:44)}
 tap(u,v,hot,t){if(!this.playing)return;this.seen=t;this.hv=[u,v];const h=hot?.find(([,x,y,w,q])=>u>=x-2&&u<=x+w+2&&v>=0&&v<=y+q+4);if(h){this.choose(h[0]);return}if(this.collect(u,v,50))return;const g=this.st.g,c=Math.floor((u-LX)/CW),r=Math.floor((v-LY)/CH);if(c<0||c>8||r<0||r>4){this.sel=null;return}if(!this.sel)return;if(this.sel==='dig'){if(V.dig(g,r,c))this.sel=null;return}const w=V.cant(g,this.sel,r,c);if(w){this.o.ev('no',{w});if(w==='wait')this.sel=null;return}V.plant(g,this.sel,r,c);this.sel=null}
 msg(m,pid,t){if(m.k==='fx'){if(this.st&&!this.mine&&this.st.pid===pid)this.st=null;return}if(!Number.isFinite(m.at)||this.mine&&this.st.at<=m.at)return;if(this.mine)this.st=null;const g=m.g?V.unpack(m.g):null;if(m.g&&!g)return;const s=this.st;if(s&&s.at===m.at&&s.g&&g&&g.t<s.g.t-.6&&g.ph===s.g.ph)return;
  // things already on the screen keep their place and slide to where they should be
  if(s?.g&&g&&s.at===m.at){const Z=new Map(s.g.zo.map(z=>[z.i,z]));for(const z of g.zo){const o=Z.get(z.i);if(o){const d=o.x-z.x;if(Math.abs(d)<.5&&!z.back)z.x+=d*.6;if(o.hp+o.hat>z.hp+z.hat)z.hit=g.t}}const F=new Map(s.g.fr.map(f=>[f.i,f]));for(const f of g.fr){const o=F.get(f.i);f.b=o?o.b:g.t;if(o&&o.hp>f.hp)f.hit=g.t}}
  const ph=s?.g?.ph;this.st={at:m.at,pid,name:String(m.nm||'Somebody').slice(0,20),g,card:V.FRUIT[m.c]?m.c:null};if(!s||s.at!==m.at||g?.ph!==ph)this.t0=t;this.seen=this.lt=t}
 // away: the player has stepped back from the TV
 step(t,away){const s=this.st;if(!s)return;const g=s.g;if(this.mine){if(away){if(this.playing)this.pause(t);if(t-this.seen>150)this.close();return}
   if(this.playing){let k=0;this.cl??=t;let d=Math.min(.25,t-this.cl);this.acc=(this.acc||0)+Math.max(0,d);const was=g.ph;while(this.acc>=V.DT&&k++<9){this.acc-=V.DT;V.step(g);if(g.ph!=='play')break}for(const e of g.ev)if(e.i>this.en){this.en=e.i;this.o.ev(e.k,e)}
    if(g.ph!==was){this.t0=this.seen=t;this.sel=null;this.done(g);this.tell()}else if(t-(this.sent||0)>.24){this.sent=t;this.tell(true)}this.seen=t}else if(t-(this.sent||0)>4){this.sent=t;this.tell(true)}this.cl=t}
  else{if(g&&g.ph==='play'&&!s.card){V.glide(g,Math.min(.1,Math.max(0,t-(this.lt??t))))}this.lt=t;if(t-this.seen>(this.o.here(s.pid)?14:3))this.st=null}}
 done(g){const s=this.st,p={...this.o.prog()};const was=JSON.stringify(p);if(g.ph==='won'){p.l=Math.max(p.l,g.lv+1);if(!g.used)p.cl|=1<<g.lv}else if(g.lv<0&&g.w+1>p.e){p.e=g.w+1;s.nb=true}if(JSON.stringify(p)!==was)this.o.keep(p,g);this.o.ev(g.ph==='won'?'win':'lose',{})}
 view(t,touch){const s=this.st;return s&&{g:s.g,at:s.at,name:s.name,mine:this.mine,card:s.card,sel:this.sel,hv:touch?null:this.hv,u:t-this.t0,prog:this.mine?this.o.prog():null,nb:s.nb,touch}}
}
