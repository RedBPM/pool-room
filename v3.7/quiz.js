// The quiz: who is in, which question, who has answered, points and tie-breaks. Whoever started it runs it; if they go, the next player takes over.
export const N=10,EXTRA=5,LIMIT=30;
const mix=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return(n^n>>>16)>>>0};
// the four answers are shuffled the same way for everybody
export const order=(at,i)=>{const o=[0,1,2,3];let h=mix((at%2147483647)+i*7919);for(let k=3;k>0;k--){h=mix(h+k);const j=h%(k+1);[o[k],o[j]]=[o[j],o[k]]}return o};
const YES=['Well done','Lovely stuff','Look at you','Purr-fect','Brains and beauty'],NO=['Nobody? Not one of you?','Dear oh dear.','I despair.','The cat next door knew that one.','Shall I make them easier?'];
export class Quiz{
 // o: me() -> {pid,name}, here(pid), send(m), ev(what,detail), ids(n) -> question numbers, bank() -> questions
 constructor(o){this.o=o;this.st=null;this.t0=0;this.gone=0;this.done='';this.noted=''}
 get my(){return this.o.me().pid}
 get mine(){return!!this.st?.p.some(p=>p.pid===this.my)}
 get runs(){return this.st?.run===this.my}
 // a player who still has something to answer
 get can(){const s=this.st;return!!s&&s.ph==='ask'&&this.mine&&(!s.tb||s.tb.includes(this.my))&&s.ans[this.my]==null}
 put(s,t,share=true){const n=!this.st||this.st.at!==s.at||this.st.ph!==s.ph||this.st.i!==s.i;this.st=s;if(n)this.t0=t;if(share)this.o.send({k:'st',st:s});if(n)this.enter(t)}
 bump(){this.st.rev++;this.o.send({k:'st',st:this.st})}
 open(t){const m=this.o.me();this.put({at:Date.now(),rev:1,ph:'join',run:m.pid,p:[{pid:m.pid,name:m.name,s:0}],i:-1,ids:[],ans:{},tb:null},t)}
 join(){const m=this.o.me();if(!this.st||this.st.ph!=='join'||this.mine||this.st.p.length>=8)return;this.st.p.push({pid:m.pid,name:m.name,s:0});this.o.send({k:'in',at:this.st.at,pid:m.pid,name:m.name});this.o.ev('in')}
 leave(pid=this.my,share=true,t=this.t0){const s=this.st;if(!s)return;if(share)this.o.send({k:'out',at:s.at,pid});s.p=s.p.filter(p=>p.pid!==pid);if(s.tb)s.tb=s.tb.filter(p=>p!==pid);if(!s.p.length){this.st=null;return}if(s.run===pid){s.run=s.p[0].pid;s.rev++;if(this.runs)this.bump()}}
 start(t){const s=this.st;if(!s||s.ph!=='join'||!this.mine)return;this.put({...s,rev:s.rev+1,run:this.my,ph:'ask',i:0,ids:this.o.ids(N+EXTRA),ans:{},tb:null},t)}
 answer(a){if(!this.can)return;const s=this.st;s.ans[this.my]=a;this.o.send({k:'ans',at:s.at,i:s.i,a});this.o.ev('lock')}
 again(t){const s=this.st;if(!s||s.ph!=='end')return;const m=this.o.me();this.put({at:Date.now(),rev:1,ph:'join',run:m.pid,p:[{pid:m.pid,name:m.name,s:0}],i:-1,ids:[],ans:{},tb:null},t)}
 close(share=true){if(share&&this.st)this.o.send({k:'end',at:this.st.at});this.st=null}
 right(){const s=this.st;return order(s.at,s.i).indexOf(0)}
 // run by whoever is in charge
 reveal(t){const s=this.st,r=this.right(),ok=q=>s.ans[q]===r;let{p,tb}=s;if(!tb)p=p.map(q=>({...q,s:q.s+(ok(q.pid)?1:0)}));else{const l=tb.filter(ok);if(l.length)tb=l}this.put({...s,rev:s.rev+1,ph:'show',p,tb},t)}
 next(t){const s=this.st;let tb=s.tb;const best=Math.max(...s.p.map(p=>p.s));if(s.i===N-1)tb=s.p.filter(p=>p.s===best).map(p=>p.pid);if(s.i>=N-1&&(tb.length<2||s.i>=N+EXTRA-1||s.p.length<2)){this.put({...s,rev:s.rev+1,ph:'end',win:tb},t);return}this.put({...s,rev:s.rev+1,ph:'ask',i:s.i+1,ans:{},tb:s.i>=N-1?tb:null},t)}
 enter(t){const s=this.st,o=this.o;if(s.ph==='show'){const k=s.at+':'+s.i;if(this.noted!==k){this.noted=k;const was=s.ans[this.my],ok=was===this.right();o.ev('show',{ok,mine:this.mine&&(!s.tb||was!=null),any:s.p.some(p=>s.ans[p.pid]===this.right())})}}
  else if(s.ph==='end'){if(this.done!==s.at){this.done=s.at;const m=s.p.find(p=>p.pid===this.my);o.ev('end',m&&{s:m.s,won:s.win.includes(this.my)&&s.p.length>1,n:N})}}else o.ev(s.ph==='ask'?'ask':'join')}
 msg(m,pid,t){const s=this.st;if(!m)return;
  if(m.k==='st'){const q=m.st;if(!q||!Array.isArray(q.p)||!q.p.length||q.p.length>8||!Number.isFinite(q.at)||!q.ans||!Array.isArray(q.ids)||!q.ids.every(i=>this.o.bank()[i]||!this.o.bank().length))return;
   if(s&&q.at!==s.at){if(s.ph==='join'&&q.ph==='join'){if(q.at>s.at)return;const w=this.mine;this.put(q,t,false);if(w)this.join();return}if(q.at<s.at||s.ph==='ask'||s.ph==='show')return}
   if(s&&q.at===s.at&&q.rev<=s.rev)return;const mineA=s&&s.at===q.at&&s.i===q.i&&q.ph==='ask'?s.ans[this.my]:null;const nw=structuredClone(q);if(mineA!=null)nw.ans[this.my]=mineA;this.put(nw,t,false);return}
  if(!s||m.at!==s.at)return;if(m.k==='in'&&s.ph==='join'&&s.p.length<8&&!s.p.some(p=>p.pid===m.pid)){s.p.push({pid:m.pid,name:m.name,s:0});this.o.ev('in');if(this.runs)this.bump()}
  if(m.k==='out')this.leave(m.pid,false,t);if(m.k==='end')this.st=null;if(m.k==='ans'&&s.ph==='ask'&&m.i===s.i&&s.ans[pid]==null&&[0,1,2,3].includes(m.a)&&s.p.some(p=>p.pid===pid)){s.ans[pid]=m.a;this.o.ev('other')}}
 step(t){const s=this.st,o=this.o;if(!s)return;const u=t-this.t0,here=s.p.filter(p=>p.pid===this.my||o.here(p.pid));
  if(!here.length){this.gone||=t;if(t-this.gone>5){this.st=null;this.gone=0}return}
  if(s.run!==this.my&&!o.here(s.run)){this.gone||=t;if(t-this.gone>3&&here[0].pid===this.my){s.run=this.my;this.gone=0;this.bump()}}else this.gone=0;
  if(!this.runs)return;if(s.ph==='join'){if(here.length<s.p.length){this.away||=t;if(t-this.away>4){s.p=here;this.away=0;this.bump()}}else this.away=0}
  if(s.ph==='ask'){const w=(s.tb||s.p.map(p=>p.pid)).filter(q=>here.some(p=>p.pid===q));if(u>LIMIT+.4||u>1.2&&w.every(q=>s.ans[q]!=null))this.reveal(t)}
  else if(s.ph==='show'&&u>6.4)this.next(t);else if(s.ph==='end'&&u>45)this.close()}
 // what the screen needs to know
 view(){const s=this.st;if(!s)return null;const b=this.o.bank(),t0=this.t0,u=this.now-t0,v={ph:s.ph,p:s.p,n:N,t0,u,i:s.i,ans:s.ans,mine:this.mine,tb:s.tb,win:s.p.filter(p=>s.win?.includes(p.pid)),me:s.ans[this.my],can:this.can,right:[]};if(s.i>=0&&s.ph!=='end'){const q=b[s.ids[s.i]];if(!q)return{...v,q:'...',a:['','','',''],r:0,ord:[0,1,2,3],say:''};const o=order(s.at,s.i);v.q=q.q;v.a=o.map(k=>q.a[k]);v.r=o.indexOf(0);v.ord=v.a.map((_,i)=>i>v.r?i-1:i);v.right=s.ph==='show'?s.p.filter(p=>s.ans[p.pid]===v.r).map(p=>p.pid):[];v.pl=Object.keys(s.ans).length>s.p.length?0:(s.i>=N?-1:s.p.length);const k=mix(s.at%99991+s.i*13);v.say=`${v.right.length?YES[k%YES.length]+'!':NO[k%NO.length]} It's ${q.a[0]}${/[.!?]$/.test(q.a[0])?'':'.'}`}return v}
}
