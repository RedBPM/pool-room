// YouTube on the TV: YouTube's own player, fitted onto the screen in the room, with everybody kept at about the same point.
// KEEP THIS SETUP: as of v1.6.1 videos have been playing without adverts. Don't change host, playerVars, or the way the game
// starts each video (rather than a click on YouTube's own play button) without asking first. Never add anything that blocks or
// skips adverts. Full note: the design doc, "YouTube setup: keep it this way".
// Nothing is ever drawn over the player. The state everybody shares is the list, which one is on, and how far through it is.
const $=q=>document.querySelector(q),now=()=>performance.now()/1000;
// the ways people copy a link. gives {v, s: seconds in} or null
export function link(x){x=String(x||'').trim();if(/^[\w-]{11}$/.test(x))return{v:x,s:0};const m=x.match(/https?:\/\/\S+|(?:www\.|m\.|music\.)?youtu\S+/i);if(!m)return null;let u;try{u=new URL(/^http/i.test(m[0])?m[0]:'https://'+m[0])}catch{return null}const h=u.hostname.replace(/^(www|m|music)\./,'').toLowerCase(),p=u.pathname.split('/').filter(Boolean);let v='';if(h==='youtu.be')v=p[0];else if(h==='youtube.com'||h==='youtube-nocookie.com')v=u.searchParams.get('v')||(/^(shorts|live|embed|v)$/.test(p[0])?p[1]:'');if(!/^[\w-]{11}$/.test(v||''))return null;
 const q=u.searchParams.get('t')||u.searchParams.get('start')||'',n=q.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);return{v,s:n?Math.min(86400,(+n[1]||0)*3600+(+n[2]||0)*60+(+n[3]||0)):0}}
// its title, and whether it is allowed on other sites. null when it can't be shown
export async function lookUp(v){try{const c=new AbortController(),k=setTimeout(()=>c.abort(),6000),r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+v),{signal:c.signal});clearTimeout(k);if(r.ok)return String((await r.json()).title||'').slice(0,90)||'A video';if([400,401,403,404].includes(r.status))return null;return'A video'}catch{return'A video'}}
export const mins=s=>{s=Math.max(0,Math.floor(s||0));const h=s/3600|0,m=(s%3600)/60|0;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
let api=null;const getApi=()=>api??=new Promise((ok,no)=>{if(window.YT?.Player)return ok();const old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{old?.();ok()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;no(new Error('YouTube couldn\'t be reached'))};document.head.append(s)});
export class YTube{
 // o: me() {pid,name}, here(pid), folk() [pid], send(m), toast(a,b,k), near() you are at the TV, level() 0..1 how loud here, vol() {v,m}, changed()
 constructor(o){this.o=o;this.st=null;this.page=false;this.p=null;this.box=null;this.rev=0;this.cur='';this.need='';this.err=null;this.cmd=0;this.fix=0;this.bad=0;this.tap=-9;addEventListener('blur',()=>setTimeout(()=>{if(this.box&&this.box.contains(document.activeElement)){this.tap=now();window.focus()}},60))}
 get item(){return this.st?.l[this.st.i]}
 get playing(){return!!this.st&&!!this.st.on&&!this.err}
 get lead(){const s=this.st;if(!s)return false;const m=this.o.me().pid;if(s.by===m)return true;if(this.o.here(s.by))return false;return this.o.folk().sort()[0]===m}
 at(t=now()){const s=this.st;return s?s.p+(s.on&&!s.w?t-s.t0:0):0}
 pack(){const s=this.st;return{k:'yt',rev:s.rev,by:s.by,nm:s.nm,l:s.l,i:s.i,on:s.on,w:s.w,p:Math.round(this.at()*100)/100}}
 // every press goes through here: change it, number it, tell everybody
 change(f){const s=this.st?{...this.st,l:[...this.st.l],p:this.at()}:{l:[],i:0,on:1,w:1,p:0};f(s);if(!s.l[s.i]){this.stop();return}const m=this.o.me();this.rev=s.rev=Math.max(Date.now(),this.rev+1);s.by=m.pid;s.nm=m.name;s.t0=now();this.st=s;this.o.send(this.pack());this.apply();this.o.changed()}
 async add(x,play){const q=link(x);if(!q){this.o.toast(/list=/.test(x||'')?'That\'s a playlist':'That isn\'t a YouTube link',/list=/.test(x||'')?'Paste one video at a time':'Copy the link from YouTube and paste it here','info');return false}const t=await lookUp(q.v);if(t===null){this.o.toast('That video can\'t be shown here','It\'s private, gone, or not allowed on other sites','info');return false}const e={v:q.v,t,s:q.s,k:Math.random().toString(36).slice(2,8)};
  if(this.st&&!play){if(this.st.l.length>40){this.o.toast('That\'s plenty','Watch some of these first','info');return false}this.change(s=>s.l.push(e));this.o.toast('Added',t,'info')}else this.change(s=>{const n=s.l.length?s.i+1:0;s.l.splice(n,0,e);this.go(s,n)});return true}
 go(s,i){s.l=s.l.slice(Math.max(0,i));s.i=0;s.p=s.l[0]?.s||0;s.on=1;s.w=1}
 next(){if(!this.st)return;if(this.st.l.length>this.st.i+1)this.change(s=>this.go(s,s.i+1));else this.stop()}
 drop(k){this.change(s=>{s.l=s.l.filter((e,i)=>i<=s.i||e.k!==k)})}
 toggle(){this.change(s=>{s.on=s.on?0:1})}
 skip(d){this.change(s=>{s.p=Math.max(0,Math.min((this.len||1e6)-1,s.p+d))})}
 // straight to a point in the video, for everybody
 jump(p){this.change(s=>{s.p=Math.max(0,Math.min((this.len||1e6)-1,p))})}
 // a live stream has no set length
 get live(){try{return!!this.p?.getVideoData?.()?.isLive}catch{return false}}
 stop(share=true){if(!this.st)return;this.rev=Math.max(Date.now(),this.rev+1);if(share)this.o.send({k:'ys',rev:this.rev});this.off()}
 off(){this.st=null;this.cur='';this.err=null;this.need='';this.len=0;try{this.p?.destroy?.()}catch{}this.p=null;this.box?.remove();this.box=null;this.o.changed()}
 msg(m,rtt=0){const t=now(),lag=Math.min(1,rtt/2000);if(!Number.isFinite(m.rev))return;if(m.k==='ys'){if(m.rev>this.rev){this.rev=m.rev;this.off()}return}
  if(m.k==='yt'){if(m.rev<=this.rev&&this.st||m.rev<this.rev||!Array.isArray(m.l)||!m.l.length||!Number.isFinite(m.p))return;const l=m.l.slice(0,60).filter(e=>e&&/^[\w-]{11}$/.test(e.v)).map(e=>({v:e.v,t:String(e.t||'A video').slice(0,90),s:Math.max(0,+e.s||0),k:String(e.k||'').slice(0,8)}));const i=Math.max(0,m.i|0);if(!l[i])return;this.rev=m.rev;this.st={rev:m.rev,by:String(m.by),nm:String(m.nm||'Somebody').slice(0,20),l,i,on:m.on?1:0,w:m.w?1:0,p:Math.max(0,m.p)+(m.on&&!m.w?lag:0),t0:t};this.apply();this.o.changed();return}
  const s=this.st;if(!s||m.rev!==s.rev||!Number.isFinite(m.p))return;if(m.k==='yg'&&s.w||m.k==='yb'&&s.on){s.w=0;s.p=m.p+lag;s.t0=t}}
 // ---- the player itself
 async make(){if(this.box)return;const b=this.box=document.createElement('div');b.id='ytb';b.append(document.createElement('div'));$('#hud').before(b);this.fitK='';try{await getApi()}catch(e){if(this.box===b){this.err={t:now(),m:e.message}}return}if(this.box!==b||!this.st)return;const e=this.item;this.cur=e.k;this.cmd=now();
  const p=new YT.Player(b.firstChild,{width:640,height:360,host:'https://www.youtube-nocookie.com',videoId:e.v,playerVars:{autoplay:this.st.on?1:0,playsinline:1,rel:0,controls:0,disablekb:1,fs:0,start:Math.floor(this.at()),origin:location.origin},events:{onReady:()=>{if(this.box!==b)return;this.p=p;this.vl=null;this.apply()},onStateChange:q=>{if(q.data===1&&!this.need)this.ok=now()},onAutoplayBlocked:()=>this.blocked(),onError:q=>{ // 5 is a hiccup: try twice more before giving up on it
    if(q.data===5&&(this.tries||0)<2){this.tries=(this.tries||0)+1;setTimeout(()=>{if(this.p===p&&this.st){this.cur='';this.apply()}},1500);return}this.err={t:now(),c:q.data};this.o.changed()}}})}
 blocked(){if(!this.p||this.need==='sound')return;this.need='sound';this.p.mute();this.p.playVideo();this.cmd=now();this.o.changed()}
 wake(){this.need='';this.vl=null;this.cmd=now();if(this.p){this.p.unMute();this.p.playVideo()}this.o.changed()}
 apply(){const s=this.st,e=this.item;if(!e)return;if(this.err&&this.cur!==e.k)this.err=null;if(!this.box){this.make();return}const p=this.p;if(!p)return;if(this.cur!==e.k){if(this.tk!==e.k){this.tk=e.k;this.tries=0;this.len=0}this.cur=e.k;this.err=null;this.bad=0;const a={videoId:e.v,startSeconds:this.at()};s.on?p.loadVideoById(a):p.cueVideoById(a);this.cmd=now();return}
  if(Math.abs((p.getCurrentTime?.()||0)-this.at())>1.2){p.seekTo(this.at(),true);this.fix=now()}const q=p.getPlayerState?.();if(s.on&&q!==1)p.playVideo();else if(!s.on&&q===1)p.pauseVideo();this.cmd=now()}
 step(t){const s=this.st;if(!s)return;const p=this.p;if(this.err){if(t-this.err.t>3.5&&(this.lead||t-this.err.t>9)){this.err.t=1e12;if(this.lead)this.next()}return}if(!p||t-(this.pt||0)<.25)return;this.pt=t;
  const q=p.getPlayerState?.(),c=p.getCurrentTime?.()||0,d=p.getDuration?.()||0;if(d)this.len=d;this.q=q;const V=this.o.vol(),v=Math.round(Math.max(0,Math.min(100,V.v*100*this.o.level())));if(this.vl!==V.m+'|'+v&&(this.vl==null||!this.vl.startsWith(V.m+'|')||Math.abs(+this.vl.split('|')[1]-v)>=2||v===0)){this.vl=V.m+'|'+v;p.setVolume(v);if(this.need!=='sound')V.m?p.mute():p.unMute()}
  if(q===1&&c>.05&&s.on&&s.w&&(c>=(this.item.s||0)-2)){s.w=0;s.p=c;s.t0=t;this.o.send({k:'yg',rev:s.rev,p:c})}
  if(q===0&&t-this.cmd>1.5){this.end??=t;if(this.lead||t-this.end>5){this.end=null;this.next()}return}this.end=null;
  const mine=this.o.near()&&t-this.tap<2.5,near=d&&c>d-1.6;if(mine&&t-this.cmd>.5&&!near&&(q===2&&s.on||q===1&&!s.on)){this.tap=-9;this.change(z=>{z.on=q===1?1:0;z.p=c;z.w=0});return}
  if(t-this.cmd>2.2){if(s.on&&(q===2||q===5||q===-1&&t-this.cmd>5)&&!near){p.playVideo();this.cmd=t}else if(!s.on&&q===1){p.pauseVideo();this.cmd=t}}
  // too far out: jump to where the others are. If that keeps not helping (an advert), leave it a while
  if(q===1&&s.on&&!s.w){const o=this.at(t)-c;if(this.lead){if(Math.abs(o)>.6&&t-this.fix>3){if(o>8&&this.bad<4){p.seekTo(this.at(t)+.4,true);this.fix=t;this.bad++}else{s.p=c;s.t0=t}}if(t-(this.hb||0)>4){this.hb=t;this.o.send({k:'yb',rev:s.rev,p:Math.round(this.at(t)*100)/100});this.keep()}}else if(Math.abs(o)>1&&t-this.fix>(this.bad>3?14:3.5)&&this.at(t)<(d||1e9)-1){p.seekTo(this.at(t)+.35,true);this.fix=t;this.bad++}else if(Math.abs(o)<.8)this.bad=0;this.off1=o}}
 keep(){try{sessionStorage.setItem('tenner.yt',JSON.stringify({t:Date.now(),r:this.o.room?.(),m:this.pack()}))}catch{}}
 // refreshed the page with nobody else here to ask
 restore(){if(this.st)return;try{const q=JSON.parse(sessionStorage.getItem('tenner.yt'));if(q&&q.r===this.o.room?.()&&Date.now()-q.t<9e4&&q.m.rev>=this.rev){q.m.by=this.o.me().pid;this.msg(q.m)}}catch{}}
 // Q: the corners of the TV on the page (top left, then clockwise), or null when it can't be seen
 fit(Q,use){const b=this.box;if(!b)return;const on=!!Q&&!this.err,k=on?Q.flat().map(n=>n.toFixed(1)).join()+use:'';if(k===this.fitK)return;this.fitK=k;b.style.visibility=on?'visible':'hidden';b.style.pointerEvents=use?'auto':'none';if(!on)return;const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=Q,W=640,H=360,a=x1-x2,c=x3-x2,e=x0-x1+x2-x3,f=y1-y2,h=y3-y2,i=y0-y1+y2-y3,D=a*h-c*f,g=(e*h-c*i)/D,j=(a*i-e*f)/D;b.style.transform=`matrix3d(${[(x1-x0+g*x1)/W,(y1-y0+g*y1)/W,0,g/W,(x3-x0+j*x3)/H,(y3-y0+j*y3)/H,0,j/H,0,0,1,0,x0,y0,0,1].join()})`}
}
