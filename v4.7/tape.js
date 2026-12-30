// Watching somebody else play, without the stutter. Whoever is playing keeps a short recording of what happens and sends it in bundles.
// Everybody watching plays the recording back a moment later, at the speed it really happened. People with a direct link get a bundle about
// twelve times a second. Without one the bundles go the long way round, about one a second, so the playback runs a little further behind.
const NEAR=.08,FAR=1.12,clamp=(v,a,b)=>v<a?a:v>b?b:v,R3=v=>Math.round(v*1000)/1000;
export const clock=()=>performance.now()/1000;
export class Rec{
 // out(bundle,'near'|'far') sends one. links() gives [how many have a direct link, how many don't]
 constructor(out,links){this.out=out;this.links=links;this.s=1+Math.floor(clock()*1000);this.near=[];this.far=[];this.tn=this.tf=-9}
 // t: when it happened, by the clock of whoever is playing
 put(t,d){const q=[this.s++,R3(t),d];this.near.push(q);this.far.push(q);this.flush()}
 flush(soon){const n=clock(),[a,b]=this.links();if(!a)this.near.length=0;else if(this.near.length&&(soon||n-this.tn>=NEAR)){this.tn=n;this.out({w:NEAR,l:this.near},'near');this.near=[]}
  if(!b){if(this.far.length>40)this.far.splice(0,this.far.length-40)}else if(this.far.length&&n-this.tf>=FAR){this.tf=n;this.out({w:FAR,l:this.far},'far');this.far=[]}}
}
export class Tape{
 constructor(){this.q=[];this.sq=new Map();this.lag=[];this.p=null;this.at=0}
 // a bundle has come in from somebody. Gives back what was new in it
 add(m,pid=''){if(!Array.isArray(m?.l)||m.l.length>600)return[];const n=clock(),seen=this.sq.get(pid)||0,o=[];let top=seen;for(const e of m.l){if(!Array.isArray(e)||!Number.isFinite(e[0])||!Number.isFinite(e[1])||e[0]<=seen)continue;top=Math.max(top,e[0]);o.push({t:e[1],d:e[2],pid})}if(!o.length)return o;this.sq.set(pid,top);this.heard(n,Math.max(n-o[0].t,n-o[o.length-1].t+clamp(+m.w||0,0,2)));for(const e of o)this.ins(e);return o}
 // one thing that was sent on its own but belongs in the recording
 put(t,d,pid=''){const n=clock();if(!this.lag.length)this.heard(n,n-t+.25);this.ins({t:t+.0005,d,pid,n})}
 ins(e){const q=this.q;let i=q.length;while(i&&q[i-1].t>e.t)i--;q.splice(i,0,e)}
 heard(n,l){this.lag.push([n,l]);while(this.lag.length>1&&n-this.lag[0][0]>14)this.lag.shift()}
 // how far behind to run: enough that the next bundle is always here before it's needed
 get behind(){let m=-1e9;for(const q of this.lag)if(q[1]>m)m=q[1];return m+.05}
 get on(){return this.lag.length>0}
 // move the playback on (0: only see what's due). It goes by the real clock, so a slow computer still keeps up. Gives back everything that is due
 step(d){if(!this.lag.length)return[];const n=clock();if(d){d=clamp(n-(this.ln??n-d),0,.5);this.ln=n}const g=clock()-this.behind;if(this.p==null)this.p=this.q.length?Math.max(g-2.5,Math.min(g,this.q[0].t-.001)):g;else{const f=g-this.p-d;if(f>7)this.p=g;else this.p+=d*(1+(f<-1.2?-1:clamp(f*1.2,-.6,f>1.5?.45:.22)))}const o=[];while(this.q.length&&this.q[0].t<=this.p)o.push(this.q.shift());return o}
 // the next one still to come that fits, for gliding towards it
 next(f){return this.q.find(e=>f(e.d,e))}
 // something has been waiting far longer than it should: a bundle has gone missing
 get stuck(){const n=clock();return this.q.some(e=>e.n&&n-e.n>9)}
}
