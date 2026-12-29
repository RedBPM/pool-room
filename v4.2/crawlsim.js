// Pub Crawl: the rules. A run is one plain object (R), so it can be saved, and sent to anybody who's watching.
import {CARDS,REAL,DECK,HERO,CHARMS,FOES,AREAS,HAPPEN,PACKS,PUBS,eff,cost,one} from './crawlcards.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export const open=px=>PACKS.filter(p=>px>=p[0]);
export class Crawl{
 constructor(R){this.R=R;this.E=[]}
 r(){const R=this.R;R.rs=(R.rs*16807)%2147483647;return R.rs/2147483647}
 ri(a,b){return a+Math.floor(this.r()*(b-a+1))}
 pick(l){return l[Math.floor(this.r()*l.length)]}
 shuf(l){for(let i=l.length-1;i>0;i--){const j=Math.floor(this.r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
 ev(...a){this.E.push(a)}
 take(){const e=this.E;this.E=[];return e}
 static fresh(h,lv,px,seed){const mx=Math.round(HERO[h].hp*(lv>=3?.88:1)),R={v:1,h,lv,px,rs:1+seed%2147483000,hp:mx,mx,gold:60,deck:DECK[h].map(id=>({id})),ch:[HERO[h].ch],act:0,row:-1,col:0,path:[],pubs:0,ph:'map',cut:60,seen:[],n:{fights:0,dealt:0,best:0}};if(lv>=5)R.deck.push({id:'sore'});const c=new Crawl(R);c.map();return c}
 has(k){return this.R.ch.includes(k)}
 locked(){const n=open(this.R.px).length,s=new Set;PACKS.slice(n).forEach(p=>{p[1].forEach(i=>s.add(i));s.add('*'+p[2])});return s}
 // ---------- the map: five rows of pubs, then the boss
 map(){const W=[4,5,4,5,4],M=[];for(let j=0;j<5;j++){const l=[];for(let i=0;i<W[j];i++){const u=this.r();l.push({t:j===0?'f':j===1?(u<.5?'f':u<.85?'?':'£'):j===2?(u<.32?'e':u<.48?'c':u<.66?'?':'f'):j===3?(u<.24?'r':u<.45?'£':u<.65?'?':u<.78?'e':'f'):(u<.55?'r':u<.72?'e':'f'),x:this.r(),y:this.r(),to:[]})}M.push(l)}
  {const i=this.ri(0,3);M[2][i].t='c';if(!M[2].some(n=>n.t==='e'))M[2][i?i-1:1].t='e'}if(!M[4].some(n=>n.t==='r'))M[4][this.ri(0,3)].t='r';if(!M[3].some(n=>n.t==='£'))M[3][this.ri(1,3)].t='£';
  for(let j=0;j<4;j++){const a=M[j],b=M[j+1],g=b.length>a.length;a.forEach((n,i)=>{const L=g?[i,i+1]:[i-1,i].filter(k=>k>=0&&k<b.length);n.to=L.filter((k,q)=>L.length<2||this.r()<.74||q===(i%2))});b.forEach((n,k)=>{if(!a.some(q=>q.to.includes(k))){const i=cl(g?k-1:k,0,a.length-1);a[i].to.push(k);a[i].to.sort()}});a.forEach((n,i)=>{if(!n.to.length)n.to.push(cl(i,0,b.length-1))})}this.R.map=M;this.R.row=-1;this.R.path=[]}
 next(){const R=this.R;if(R.ph!=='map')return[];if(R.row<0)return R.map[0].map((_,i)=>i);if(R.row===4)return[0];return R.map[R.row][R.col].to}
 where(){const R=this.R;return PUBS[(R.act*6+Math.max(0,R.row)+R.col*5)%PUBS.length]}
 go(i){const R=this.R;if(!this.next().includes(i))return false;R.row++;R.col=i;R.path.push(i);R.pubs++;let t=R.row===5?'b':R.map[R.row][i].t;if(t==='?'){const u=this.r();t=u<.70?'?':u<.85?'f':u<.93?'£':'c'}const A=AREAS[R.act];if(t==='f')this.fight(this.pick(R.row<1||R.row<2&&R.act===0?A.easy:this.r()<.25?A.easy:A.hard),'f');else if(t==='e')this.fight(this.pick(A.tough),'e');else if(t==='b')this.fight([A.boss],'b');else if(t==='r')R.ph='rest';else if(t==='£')this.shop();else if(t==='c'){R.ph='chest';R.got=this.charm()}else{let L=HAPPEN.filter(h=>!R.seen.includes(h.id));if(!L.length){R.seen=[];L=HAPPEN}const h=this.pick(L);R.seen.push(h.id);R.ph='odd';R.odd=h.id}return true}
 // ---------- picking cards and charms to offer
 pool(w){const L=this.locked();return REAL.filter(i=>(CARDS[i].w===w||w==='*'&&'n'+this.R.h.length&&(CARDS[i].w==='n'||CARDS[i].w===this.R.h))&&CARDS[i].r>0&&!L.has(i))}
 offer(n,lo=0){const P=this.pool('*'),o=[];for(let k=0;k<n*30&&o.length<n;k++){const u=this.r()+lo,r=u>.94?3:u>.62?2:1,i=this.pick(P.filter(q=>CARDS[q].r===r));if(i&&!o.some(c=>c.id===i))o.push({id:i,...(this.r()<.06+.12*this.R.act?{u:1}:{})})}return o}
 charm(boss){const L=this.locked(),P=Object.keys(CHARMS).filter(k=>!this.has(k)&&CHARMS[k][2]===(boss&&this.r()<.34?2:1)&&!L.has('*'+k));return P.length?this.pick(P):Object.keys(CHARMS).find(k=>!this.has(k)&&CHARMS[k][2]===1&&!L.has('*'+k))||null}
 getCharm(k){const R=this.R;if(!k)return;R.ch.push(k);if(k==='ham'){R.mx+=12;R.hp+=12}if(k==='wallet')R.gold+=90;this.ev('charm',k)}
 // ---------- fighting
 hard(d){const R=this.R,k=this.F?.kind;return Math.round(d*(1+(R.lv>=4?.12:0)+(R.lv>=2&&k!=='f'?.12:0)))}
 get F(){return this.R.F}
 fight(list,kind){const R=this.R;R.ph='fight';R.F={kind,t:0,e:0,en:list.map(k=>{const D=FOES[k],m=Math.round(this.ri(...D.hp)*(R.lv>=1?1.1:1));return{k,hp:m,mx:m,b:0,st:0,wk:0,rt:0,hg:0,tab:0,m:-1,q:0}}),b:0,st:0,sd:0,ch:0,tp:0,wk:0,rt:0,hg:0,tw:0,pw:{},draw:this.shuf(R.deck.map(c=>({...c}))),hand:[],disc:[],out:[]};const F=R.F;F.en.forEach((e,i)=>{e.m=FOES[e.k].boss?0:(i+this.ri(0,2))%FOES[e.k].mv.length});F.draw.sort((a,b)=>(CARDS[a.id].i?1:0)-(CARDS[b.id].i?1:0));
  if(this.has('cube'))F.ch+=6;if(this.has('eight'))F.st++;if(this.has('folded'))F.sd++;for(const e of F.en){if(this.has('umb'))e.rt++;if(this.has('snack'))e.wk++;if(this.has('pickle'))e.hg+=4;if(this.has('slate'))e.tab+=7}this.ev('fight');if(FOES[list[0]].boss)this.ev('say',0,FOES[list[0]].say);this.turn();if(this.has('towelc'))this.block(8,true)}
 alive(){return this.F.en.filter(e=>e.hp>0)}
 turn(){const F=this.F;F.t++;const k=F.pw;if(F.t>1){if(!k.keep&&!F.kb)F.b=this.has('paper')?Math.min(8,F.b):0;F.kb=0}if(F.hg>0){this.hurt(F.hg,'hg');F.hg--;if(this.R.ph!=='fight')return}F.e=3+(k.e||0)+(this.has('crown')?1:0)+(F.t===1&&this.has('brass')?1:0)+(F.t%3===0&&this.has('clock')?1:0);F.cp=0;F.at=0;if(k.ch)F.ch+=k.ch;if(k.st)F.st+=k.st;if(k.b)this.block(k.b,true);for(const e of this.alive()){if(k.taba)e.tab+=k.taba;if(k.hga)e.hg+=k.hga}this.ev('turn',F.t);this.draw(5+(k.dw||0)+(F.t===1&&this.has('key')?2:0))}
 draw(n){const F=this.F;for(let i=0;i<n;i++){if(F.hand.length>=9)return;if(!F.draw.length){if(!F.disc.length)return;F.draw=this.shuf(F.disc);F.disc=[];this.ev('shuffle')}F.hand.push(F.draw.pop());this.ev('draw')}}
 block(n,plain){const F=this.F;if(!plain)n=this.bk(n);F.b+=n;this.ev('blk',-1,n)}
 bk(n){const F=this.F;return Math.max(0,Math.floor((n+F.sd)*(F.tp>0?.75:1)))}
 // how much one hit of mine does to e. first: the hit that uses the chalk
 dmg(n,e,first=true){const F=this.F;let v=n+F.st+(first?F.ch:0)+(first&&!F.at&&this.has('boot')?4:0);v*=F.tp>0?1.25:1;if(F.wk>0)v*=.75;if(e?.rt>0)v*=1.5;return Math.max(0,Math.floor(v))}
 hitE(e,v,how=''){const F=this.F;if(e.hp<=0)return;const i=F.en.indexOf(e);let b=0;if(how!=='tab'&&how!=='hg'){b=Math.min(e.b,v);e.b-=b;v-=b}v=Math.min(v,e.hp);e.hp-=v;this.R.n.dealt+=v;this.dealt=(this.dealt||0)+v+b;this.ev('hit',i,v,b,how);if(e.hp<=0){this.ev('down',i);return}const H=FOES[e.k].half;if(H&&!e.half&&e.hp<=e.mx/2){e.half=1;this.ev('angry',i);this.foe(e,H)}}
 hurt(v,how=''){const F=this.F,R=this.R;let b=0;if(!how){b=Math.min(F.b,v);F.b-=b;v-=b}R.hp-=v;this.ev('ouch',v,b,how);if(R.hp<=0){if(this.has('shoe')&&!R.shoe){R.shoe=1;R.hp=Math.round(R.mx/3);this.ev('saved')}else{R.hp=0;R.ph='over';R.won=0;R.by=F.en.find(e=>e.hp>0)?.k||'';this.ev('lost')}}}
 can(i){const F=this.F,c=F?.hand[i];return!!c&&this.R.ph==='fight'&&CARDS[c.id].ty!=='j'&&cost(c)<=F.e}
 play(i,t=0){const R=this.R,F=this.F;if(!this.can(i))return false;const c=F.hand[i],D=CARDS[c.id];let e=F.en[t];if(one(c)&&!(e?.hp>0))return false;F.hand.splice(i,1);F.e-=cost(c);F.cp++;this.dealt=0;this.ev('play',{...c},one(c)?t:-1,i);const at=D.ty==='a';let times=1;if(at){if(F.tw>0){F.tw--;times++}if(F.pw.tw&&!F.at)times++}const had=F.ch;
  for(let k=0;k<times;k++){let first=true;const hit=(q,v)=>{if(!q||q.hp<=0)return;this.hitE(q,this.dmg(v,q,first));};
   for(const[a,n,m=1]of eff(c)){if(R.ph!=='fight')break;const L=this.alive();if(!(e?.hp>0)&&one(c)&&L.length&&k)e=L[0];
    if(a==='d')for(let j=0;j<m;j++){hit(e,n);first=false}else if(a==='da')for(let j=0;j<m;j++){for(const q of this.alive())hit(q,n);first=false}else if(a==='dr')for(let j=0;j<m;j++){const q=this.pick(this.alive().length?this.alive():[null]);hit(q,n);first=false}else if(a==='db'){hit(e,F.b*n)}else if(a==='dc'){for(let j=0;j<F.cp;j++){hit(e,n);first=false}}
    else if(a==='b')for(let j=0;j<m;j++)this.block(n);else if(a==='dw')this.draw(n);else if(a==='e'){F.e+=n;this.ev('pint',n)}else if(a==='st'||a==='sd'||a==='ch'||a==='tp'||a==='tw'){F[a]+=n;this.ev('up',-1,a,n)}else if(a==='kb')F.kb=1;else if(a==='hl')this.heal(n);else if(a==='self')this.hurt(n,'self');else if(a==='gold'){R.gold+=n;this.ev('gold',n)}
    else if(/^(wk|rt|hg|tab)$/.test(a)){if(e?.hp>0){e[a]+=n;this.ev('bad',t,a,n)}}else if(/^(wka|rta|hga)$/.test(a))for(const q of L){q[a.slice(0,2)]+=n;this.ev('bad',F.en.indexOf(q),a.slice(0,2),n)}else if(a==='tab2'){if(e?.hp>0&&e.tab){e.tab*=2;this.ev('bad',t,'tab',e.tab/2)}}else if(a==='hg2'){if(e?.hp>0&&e.hg){e.hg*=2;this.ev('bad',t,'hg',e.hg/2)}}
    else if(a==='cash'){if(e?.hp>0&&e.tab){const v=e.tab;e.tab=0;this.hitE(e,v,'tab')}}else if(a==='casha'){for(const q of L)if(q.hp>0&&q.tab){const v=q.tab;q.tab=0;this.hitE(q,v,'tab')}}else if(a==='feast'){if(e&&e.hp<=0){R.mx+=n;R.hp+=n;this.ev('up',-1,'mx',n)}}else if(a==='pw'){F.pw[n]=(F.pw[n]||0)+m;this.ev('power',n)}}if(at&&k<times-1)F.at++}
  if(at){F.at++;if(had&&this.dealt>=0)F.ch=Math.max(0,F.ch-had);if(F.pw.ab)this.block(F.pw.ab,true);if(this.has('flight')&&F.at%3===0)for(const q of this.alive())this.hitE(q,6,'x')}
  if(D.ty==='p'){if(this.has('token'))this.draw(1)}else if(D.x)F.out.push(c);else F.disc.push(c);R.n.best=Math.max(R.n.best,this.dealt||0);this.check();return true}
 heal(n){const R=this.R,v=Math.min(n,R.mx-R.hp);R.hp+=v;this.ev('heal',-1,v)}
 check(){if(this.R.ph==='fight'&&!this.alive().length)this.win()}
 end(){const R=this.R,F=this.F;if(R.ph!=='fight')return;for(const c of F.hand)if(c.id==='sore'){this.hurt(2,'self');if(R.ph!=='fight')return}if(!F.b&&this.has('slip'))this.block(6,true);F.disc.push(...F.hand);F.hand=[];for(const k of['tp','wk','rt'])if(F[k]>0)F[k]--;this.ev('theirs');
  for(const e of F.en){if(e.hp<=0)continue;e.b=0;if(e.hg>0){const v=e.hg;e.hg--;this.hitE(e,v,'hg');if(e.hp<=0)continue}const D=FOES[e.k];this.foe(e,D.mv[e.m]);if(R.ph!=='fight')return;if(e.wk>0)e.wk--;if(e.rt>0)e.rt--;e.m=D.rnd?(e.m+this.ri(1,D.mv.length-1))%D.mv.length:(e.m+1)%D.mv.length}this.check();if(R.ph==='fight')this.turn()}
 foeDmg(e,n){let v=this.hard(n)+e.st;if(e.wk>0)v*=.75;if(this.F.rt>0)v*=1.5;return Math.max(0,Math.floor(v))}
 foe(e,L){const F=this.F,R=this.R,i=F.en.indexOf(e);for(const[a,n,m=1]of L){if(R.ph!=='fight')return;if(a==='d'){for(let j=0;j<m;j++){this.ev('lunge',i);this.hurt(this.foeDmg(e,n));if(R.ph!=='fight')return}}else if(a==='b'){e.b+=n;this.ev('blk',i,n)}else if(a==='st'){e.st+=n;this.ev('up',i,'st',n)}else if(a==='heal'){const v=Math.min(n,e.mx-e.hp);e.hp+=v;this.ev('heal',i,v)}else if(a==='steal'){const v=Math.min(n,R.gold);R.gold-=v;if(v)this.ev('gold',-v)}else if(a==='j'){for(let j=0;j<m;j++)F.disc.push({id:n});this.ev('junk',n,m)}else{F[a]+=n+(a==='hg'?0:1);this.ev('bad',-1,a,n)}}}
 // ---------- winning, and what you get for it
 win(){const R=this.R,k=R.F.kind;R.n.fights++;this.ev('won');if(this.has('half'))this.heal(5);R.F=null;const g=(k==='b'?this.ri(70,85):k==='e'?this.ri(28,36):this.ri(13,20))+(this.has('jar')?12:0);R.gold+=g;if(k==='b'&&R.act===2){R.ph='over';R.won=1;this.ev('champion');return}R.ph='loot';R.loot={g,k,cards:this.offer(this.has('clover')?4:3,k==='b'?.62:k==='e'?.14:0),charms:k==='b'?[this.charm(1)]:k==='e'?[this.charm()]:[]};if(k==='b'){for(let j=0;j<12&&R.loot.charms.length<3;j++){const c=this.charm();if(c&&!R.loot.charms.includes(c))R.loot.charms.push(c)}R.loot.one=1}R.loot.charms=R.loot.charms.filter(Boolean)}
 lootCard(i){const R=this.R,L=R.loot;if(R.ph!=='loot'||!L.cards)return;if(i>=0&&L.cards[i]){R.deck.push(L.cards[i]);this.ev('card',L.cards[i])}L.cards=null}
 lootCharm(i){const R=this.R,L=R.loot;if(R.ph!=='loot'||!L.charms[i])return;this.getCharm(L.charms[i]);L.charms=L.one?[]:L.charms.filter((_,k)=>k!==i)}
 leave(){const R=this.R;if(R.ph==='loot'){const b=R.loot.k==='b';R.loot=null;if(b){R.act++;R.hp=Math.min(R.mx,R.hp+Math.round((R.mx-R.hp)*.75));this.map();this.ev('area')}}R.shop=null;R.odd=null;R.got=null;R.ask=null;R.ph='map'}
 // ---------- resting, the shop and odd happenings
 rest(){const R=this.R;if(R.ph!=='rest')return;this.heal(Math.round(R.mx*.3)+(this.has('spoon')?15:0));this.leave()}
 // R.ask: waiting for a card to be picked from the deck. up: improve it, cut: get rid of it
 askFor(k){this.R.ask=k}
 choose(i){const R=this.R,c=R.deck[i],k=R.ask;if(!k||!c)return false;if(k==='up'){if(c.u||CARDS[c.id].ty==='j')return false;c.u=1;this.ev('better',{...c})}else{if(R.deck.length<6)return false;R.deck.splice(i,1);this.ev('gone',{...c});if(R.ph==='shop'){R.gold-=this.price(R.cut);R.cut+=20;R.shop.cut=1}}R.ask=null;if(R.ph!=='shop')this.leave();return true}
 price(p){return Math.round(p*(this.has('tenner')?.75:1))}
 shop(){const R=this.R,P=[48,75,135];R.ph='shop';R.shop={cards:this.offer(5,.12).map(c=>({...c,p:P[CARDS[c.id].r-1]+this.ri(-6,8)})),charms:[],cut:0};for(let j=0;j<20&&R.shop.charms.length<3;j++){const k=this.charm();if(k&&!R.shop.charms.some(q=>q.k===k))R.shop.charms.push({k,p:this.ri(120,155)})}}
 buy(t,i){const R=this.R,q=R.shop?.[t][i];if(!q||q.sold)return false;const p=this.price(q.p);if(p>R.gold)return false;R.gold-=p;q.sold=1;this.ev('gold',-p);if(t==='cards'){R.deck.push({id:q.id,...(q.u?{u:1}:{})});this.ev('card',q)}else this.getCharm(q.k);return true}
 odd(i){const R=this.R,h=HAPPEN.find(q=>q.id===R.odd),o=h?.o[i];if(R.ph!=='odd'||!o||o[2]&&!o[2](R)||R.ask||R.loot)return false;let stay=false;for(const[a,n,m]of o[1]){if(a==='gold')R.gold=Math.max(0,R.gold+n);else if(a==='hp'){if(n>0)this.heal(n);else R.hp=Math.max(1,R.hp+n)}else if(a==='mx'){R.mx+=n;R.hp+=n}else if(a==='charm')this.getCharm(this.charm());else if(a==='add'){R.deck.push({id:n});this.ev('card',{id:n})}else if(a==='rare'||a==='good'){R.ph='loot';R.loot={g:0,k:'o',cards:this.offer(3,a==='rare'?1:.55),charms:[]};stay=true}else if(a==='bet'){const w=this.r()<.5;if(w)R.gold+=n;else R.hp=Math.max(1,R.hp-m);this.ev('bet',w,w?n:m)}else if(a==='up'||a==='cut'){R.ask=a;stay=true}}if(!stay)this.leave();return true}
 // what a baddie is about to do, for the sign over its head
 plan(e){const L=FOES[e.k].mv[e.m],d=L.find(q=>q[0]==='d');return{d:d?this.foeDmg(e,d[1]):0,t:d?.[2]||1,b:L.some(q=>q[0]==='b'),up:L.some(q=>/^(st|heal)$/.test(q[0])),bad:L.some(q=>/^(wk|rt|hg|j|steal)$/.test(q[0]))}}
}
