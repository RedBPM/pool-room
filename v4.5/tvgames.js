// The bigger games on the TV. Each one is its own file, and is only fetched when somebody opens it.
// This part looks after who is playing, showing it to everybody else, and passing on keys, presses and sounds.
import {Rec,Tape,clock} from './tape.js';
export const TVG={foggy:{n:'Foggy\'s Nine Lives',f:'./foggy.js',s:'Run, jump and spin'},golf:{n:'Crazy Pool Golf',f:'./golf.js'},wars:{n:'Bar Wars',f:'./wars.js'},crawl:{n:'Pub Crawl',f:'./crawl.js'}};
export class TvGames{
 // o: me(), here(pid), send(m,quick,pid), changed(), and the helpers each game can use (snd, arc, arcSet, arcAdd, earn, toast, ask, roster, clean, ph)
 constructor(o){this.o=o;this.st=null;this.g=null;this.t=0;this.lib={}}
 get live(){return!!this.st&&!this.g?.over}
 get mine(){return!!this.st&&this.st.pid===this.o.me().pid}
 // in: this device has a part in the game, not just watching
 get in(){return this.mine||!!this.g?.has?.(this.o.me().pid)}
 get title(){return this.st?TVG[this.st.id].n:''}
 async load(st,full){this.close(false);this.rec=null;this.st=st;this.g=null;this.o.changed('open');const at=st.at;try{const m=this.lib[st.id]??=await import(TVG[st.id].f);if(this.st?.at!==at)return;const h={...this.o,st,mine:()=>this.mine,send:(d,q)=>this.o.send({k:'tgd',at,d},q),quit:()=>this.close(),tape:d=>{if(!this.o.online())return;(this.rec??=new Rec((b,l)=>this.o.send({k:'tgd',at,d:{k:'tp',...b}},false,null,l),this.o.links)).put(clock(),d)},flush:()=>this.rec?.flush(true),clock,newTape:()=>new Tape(),again:()=>{},now:()=>this.t};this.g=new m.default(h);if(full)this.g.full(full);else if(this.mine)this.g.begin?.();for(const q of this.pend||[])this.g.net(q[0],q[1]);this.pend=null}catch(e){console.error(e);if(this.st?.at===at){this.st=null;this.o.toast('That didn\'t load','Try again in a moment','info')}}this.o.changed('open')}
 start(id,o={}){const me=this.o.me(),st={id,at:Date.now(),pid:me.pid,name:me.name,...o};this.o.send({k:'tg',st});this.load(st)}
 close(tell=true){if(!this.st)return;if(tell&&this.mine)this.o.send({k:'tgx',at:this.st.at});const g=this.g;this.st=null;this.g=null;this.pend=null;g?.free?.();this.o.changed('close')}
 tell(pid){if(this.mine&&this.g)this.o.send({k:'tg',st:this.st,full:this.g.pack?.()},false,pid)}
 msg(m,pid){if(m.k==='tg'){const s=m.st;if(!s||!TVG[s.id]||!Number.isFinite(s.at)||s.pid!==pid)return;if(this.st&&(this.st.at===s.at||this.st.at>s.at&&this.live))return;s.name=this.o.clean(s.name);this.load(s,m.full);return}if(!this.st||m.at!==this.st.at)return;if(m.k==='tgx'){if(pid===this.st.pid)this.close(false)}else if(m.k==='tgd'){if(this.g)this.g.net(m.d,pid);else(this.pend??=[]).length<60&&this.pend.push([m.d,pid])}}
 step(t,d,see){this.t=t;if(!this.st)return;this.rec?.flush();if(this.g)this.g.step(d,t,see);if(!this.o.here(this.st.pid)&&this.g?.heir){const h=this.g.heir();if(h&&h!==this.st.pid){this.st.pid=h;this.st.name=this.o.roster().find(p=>p.pid===h)?.name||this.st.name;this.o.changed('open')}}if(!this.mine&&!this.o.here(this.st.pid)){const n=performance.now();this.away??=n;if(n-this.away>8000&&!this.g?.carry?.()){this.away=null;this.close(false)}}else this.away=null}
 draw(s,t,d){if(!this.g){s.back('#2a1a40','#150c24','#050308');s.text(this.title,640,340,58,'Rye, serif','#ffe2a0','center',400,1100);s.text('One moment',640,400,30,undefined,'#ffffffc0','center');return}this.g.draw(s,t,d)}
 press(k){if(!k.startsWith('g:')||!this.g)return false;this.g.press(k.slice(2));return true}
}
