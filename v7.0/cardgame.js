// The Card Table: zones, turns, mana, combat and who has won. No pictures, buttons or messages in here.
// Everybody runs the same moves in the same order. A player's hand and library never leave their own device: the shared state (S) only
// knows how many cards are there, and "priv" holds the real ones. D is what each card says, by id.
export const COL=['W','U','B','R','G','C'],other=p=>1-p;
const cap=s=>s[0].toUpperCase()+s.slice(1);
export const PHASES=[['upkeep','Upkeep'],['main1','Main 1'],['attack','Attack'],['block','Block'],['main2','Main 2'],['end','End']];
// ---- reading a card
export const face=(D,c)=>{const d=D[c.c];return d?d.f[Math.min(c.f||0,d.f.length-1)]:{n:'Card',ty:'',tx:''}};
export const isT=(f,t)=>new RegExp('\\b'+t+'\\b').test(f?.ty||'');
export const isPerm=f=>/Artifact|Battle|Creature|Enchantment|Land|Planeswalker/.test(f.ty);
const KW=['flying','reach','trample','first strike','double strike','deathtouch','lifelink','vigilance','menace','indestructible','haste','defender','hexproof','shroud','flash','infect','fear','intimidate','horsemanship','shadow','skulk','prowess','changeling','convoke','toxic','ward','protection','unblockable'];
export const WORDS=['Flying','Reach','Trample','First strike','Double strike','Deathtouch','Lifelink','Vigilance','Menace','Indestructible','Haste','Hexproof','Unblockable'];
const kwCache=new Map();
// the keywords a card has itself: a line that is nothing but keywords, or "This creature can't be blocked."
export function ownKw(f){const k=f.n+'|'+f.tx;if(kwCache.has(k))return kwCache.get(k);const o=[];for(const l of(f.tx||'').split('\n')){const t=l.replace(/\([^)]*\)/g,'').trim().toLowerCase().replace(/\.$/,'');if(!t)continue;if(/^(this creature|.{2,40}) can't be blocked$/.test(t))o.push('unblockable');const p=t.split(/[,;] ?/).map(x=>x.trim());if(p.length&&p.every(x=>KW.some(w=>x===w||(w==='ward'||w==='toxic'||w==='protection')&&x.startsWith(w))))for(const x of p)o.push(KW.find(w=>x===w)||x.split(' ')[0])}kwCache.set(k,o);return o}
const num=v=>v!=null&&/^-?\d+$/.test(String(v))?+v:null;
// what other things on the table add to a creature: whatever it is wearing, and "creatures you control get +1/+1"
const sing=w=>w.replace(/ies$/,'y').replace(/(ves)$/,'f').replace(/s$/,'');
export function boosts(S,D,c){let p=0,t=0;const kw=[];const f=face(D,c);if(!isT(f,'Creature'))return{p,t,kw};
 const add=(m,k)=>{p+=+m[0];t+=+m[1];if(k)for(const w of k.toLowerCase().replace(/ and /g,', ').split(/, ?/))if(KW.includes(w.trim()))kw.push(w.trim())};
 for(const q of[0,1])for(const i of S.bf[q]){const e=S.cards[i];if(!e||e.fd)continue;const g=face(D,e);if(!g.tx)continue;
  if(e.at===c.i)for(const l of g.tx.split('\n')){let m=l.match(/^(?:Equipped|Enchanted) creature gets ([+-]\d+)\/([+-]\d+)(?: and has ([a-z ,]+))?\.?$/i);if(m)add([m[1],m[2]],m[3]);else if(m=l.match(/^(?:Equipped|Enchanted) creature has ([a-z ,]+)\.?$/i))add([0,0],m[1])}
  if(e.k===c.k)for(const l of g.tx.split('\n')){const m=l.match(/^(Other )?([A-Za-z]+)(?: creatures)? you control (?:get ([+-]\d+)\/([+-]\d+)(?: and have ([a-z ,]+))?|have ([a-z ,]+))\.?$/);if(!m||m[1]&&e.i===c.i)continue;const w=m[2].toLowerCase();if(w!=='creatures'&&!new RegExp('\\b'+sing(m[2])+'\\b','i').test(f.ty)&&!ownKw(f).includes('changeling'))continue;add([m[3]||0,m[4]||0],m[5]||m[6])}}
 return{p,t,kw}}
export function stats(S,D,c){const f=face(D,c);if(c.fd)return{p:2+cnt(c),t:2+cnt(c),star:false,cr:true};if(!isT(f,'Creature')&&!c.b)return null;const b=c.b||[num(f.p),num(f.t)],star=b[0]==null||b[1]==null,x=boosts(S,D,c),n=cnt(c);return{p:(b[0]||0)+n+x.p+(c.pt?.[0]||0),t:(b[1]||0)+n+x.t+(c.pt?.[1]||0),star,cr:true}}
const cnt=c=>(c.n?.['+1/+1']||0)-(c.n?.['-1/-1']||0);
export const has=(S,D,c,w)=>!c.fd&&(ownKw(face(D,c)).includes(w)||(c.kw||[]).includes(w)||(c.kp||[]).includes(w)||boosts(S,D,c).kw.includes(w));
// ---- mana
export function parseCost(s,x=0){const r={col:[],g:0};for(const m of(s||'').matchAll(/\{([^}]+)\}/g)){const k=m[1];if(/^\d+$/.test(k))r.g+=+k;else if(k==='X')r.g+=x;else if(COL.includes(k))r.col.push([k]);else if(k==='S')r.g++;else{const a=k.split('/').filter(q=>COL.includes(q));if(a.length)r.col.push(a);else r.g++}}return r}
const syms=s=>[...s.matchAll(/\{([WUBRGC])\}/g)].map(m=>m[1]);
// the ways a card taps for mana: {o:[['G'],['U']], sac, plain}. plain means nothing else has to be paid
export function manaWays(D,c){const f=face(D,c),W=[];if(c.fd)return W;const lines=(f.tx||'').replace(/[()]/g,'').split('\n');for(const l of lines){const m=l.match(/^(.*?\{T\}[^:]*): Add (.*)$/);if(!m)continue;const cost=m[1].trim(),rest=m[2].split('. ')[0];let o=[];if(/any (one )?color|any type|commander's color identity|any combination/i.test(rest)){const n=/two mana/i.test(rest)?2:/three mana/i.test(rest)?3:1;const d=/commander's color/i.test(rest)&&c.id?.length?c.id:['W','U','B','R','G'];o=d.map(k=>Array(n).fill(k))}else o=rest.split(/,? or |, /).map(syms).filter(q=>q.length);if(o.length)W.push({o,plain:cost==='{T}',sac:/Sacrifice/i.test(cost),only:/Spend this mana only/i.test(l),cost})}
 if(!W.length){const b={Plains:'W',Island:'U',Swamp:'B',Mountain:'R',Forest:'G'};const o=Object.keys(b).filter(k=>isT(f,k)&&isT(f,'Land')).map(k=>[b[k]]);if(o.length)W.push({o,plain:true})}return W}
export const canTap=(S,D,c)=>!c.t&&!(isT(face(D,c),'Creature')&&c.s&&!has(S,D,c,'haste'));
// which lands to tap for a cost, or null if it can't be done
export function autoPay(S,D,p,cost){const pool={...S.pool[p]},src=[];for(const i of S.bf[p]){const c=S.cards[i];if(!canTap(S,D,c))continue;const w=manaWays(D,c).find(w=>w.plain&&!w.only);if(w)src.push({i,o:w.o,land:isT(face(D,c),'Land'),fl:new Set(w.o.flat()).size})}
 src.sort((a,b)=>(b.land-a.land)||a.fl-b.fl);const reqs=[...cost.col].sort((a,b)=>a.length-b.length);let n=0;
 const go=(k,pool,used)=>{if(++n>6000)return null;if(k===reqs.length){let left=COL.reduce((a,c)=>a+(pool[c]||0),0);const P={...pool},U=[...used];const w=s=>(s.o[0].length>cost.g-left?100:0)+(s.fl===1&&s.o[0][0]==='C'?0:s.fl*4+(s.land?0:2)),rest=src.filter(s=>!U.some(u=>u[0]===s.i)).sort((a,b)=>w(a)-w(b));for(const s of rest){if(left>=cost.g)break;U.push([s.i,s.o[0]]);for(const c of s.o[0])P[c]=(P[c]||0)+1;left+=s.o[0].length}if(left<cost.g)return null;let g=cost.g;for(const c of['C',...COL.slice(0,5).sort((a,b)=>(P[b]||0)-(P[a]||0))])while(g>0&&P[c]>0){P[c]--;g--}return{taps:U,pool:P}}
  for(const c of reqs[k])if(pool[c]>0){const r=go(k+1,{...pool,[c]:pool[c]-1},used);if(r)return r}
  for(const s of src){if(used.some(u=>u[0]===s.i))continue;for(const o of s.o){const c=reqs[k].find(c=>o.includes(c));if(!c)continue;const P={...pool};for(const q of o)P[q]=(P[q]||0)+1;P[c]--;const r=go(k+1,P,[...used,[s.i,o]]);if(r)return r}}return null};return go(0,pool,[])}
// ---- making a game
export const newGame=({at,fmt,p,first})=>({v:1,at,seq:0,fmt,p,life:fmt==='cmd'?[40,40]:[20,20],poison:[0,0],cd:[{},{}],lib:[0,0],hand:[[],[]],bf:[[],[]],gy:[[],[]],ex:[[],[]],cz:[[],[]],cards:{},stack:[],turn:0,who:first,first,ph:'mull',land:0,pool:[{},{}],mull:[0,0],kept:[false,false],wait:null,atk:{},blk:{},ask:[],rem:[],log:[],over:null,id:1});
export const freshPriv=ids=>({lib:shuffled(ids),hand:{}});
export function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const r=new Uint32Array(1);crypto.getRandomValues(r);const j=r[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const Z=['bf','gy','ex','cz'];
export const zoneOf=(S,i)=>{for(const z of Z)for(const q of[0,1])if(S[z][q].includes(i))return[z,q];const k=S.stack.findIndex(s=>s.i===i);if(k>=0)return['stack',k];for(const q of[0,1])if(S.hand[q].includes(i))return['hand',q];return null};
// sorcery-speed things need your own main phase with nothing else going on. Returns why not, or ''
export function whenNot(S,D,p,f,c){if(S.over)return'The game is over';if(isT(f,'Instant')||ownKw(f).includes('flash')||c&&(c.kp||[]).includes('flash'))return'';if(S.who!==p)return'It isn\'t your turn';if(S.ph!=='main1'&&S.ph!=='main2')return'Wait for a main phase';if(S.stack.length)return'Something is still waiting to happen';return''}
export function attackNot(S,D,c){const s=stats(S,D,c);if(!s)return'Not a creature';if(c.t)return'It\'s tapped';if(c.s&&!has(S,D,c,'haste'))return'It only arrived this turn';if(has(S,D,c,'defender'))return'Defenders can\'t attack';return''}
export function blockNot(S,D,b,a){const s=stats(S,D,b);if(!s)return'Not a creature';if(b.t)return'It\'s tapped';if(has(S,D,a,'unblockable'))return'It can\'t be blocked';if(has(S,D,a,'flying')&&!has(S,D,b,'flying')&&!has(S,D,b,'reach'))return'It\'s flying';if(has(S,D,a,'shadow')!==has(S,D,b,'shadow'))return'Shadow';if(has(S,D,a,'horsemanship')&&!has(S,D,b,'horsemanship'))return'Horsemanship';return''}
export function blocksNot(S,D,map){const n={};for(const b in map)n[map[b]]=(n[map[b]]||0)+1;for(const a in n)if(n[a]===1&&has(S,D,S.cards[a],'menace'))return`${face(D,S.cards[a]).n} has menace, so it takes two or more blockers`;return''}
// ---- the moves
const noMax=(S,D,p)=>S.bf[p].some(i=>/You have no maximum hand size/i.test(face(D,S.cards[i]).tx||''));
const REM={upkeep:/^(?:[^—\n]{2,30} — )?At the beginning of (your|each|the)[^,]* upkeep/i,combat:/^(?:[^—\n]{2,30} — )?At the beginning of (combat on your turn|each combat)/i,end:/^(?:[^—\n]{2,30} — )?At the beginning of (your|each|the)[^,]* end step/i};
const lines=(D,c)=>(face(D,c).tx||'').replace(/\([^)]*\)/g,'').split('\n').map(l=>l.trim());
function remind(S,D,ev){const o=[];for(const q of[0,1])for(const i of S.bf[q]){const c=S.cards[i];if(c.fd)continue;for(const l of lines(D,c)){const m=l.match(REM[ev]);if(m&&(q===S.who||!/^your|your turn/i.test(m[1])))o.push({i,p:q,l,id:S.id++})}}return o}
const COPY=/enters? (?:the battlefield )?as a copy|as a copy of/i;
export function apply(S,op,D,priv,me){const a=op.a,ev=[],nm=q=>S.p[q].name,F=c=>face(D,c),say=(t,q=a)=>{S.log.push([q??-1,t]);if(S.log.length>70)S.log.shift()},E=(k,x)=>ev.push([k,x]);
 if(op.def)for(const d of[].concat(op.def))D[d.id]=d;
 const mk=(c,o,x={})=>{const i=x.i||'k'+S.id++;return S.cards[i]={i,c,o,k:o,...x}},hid=()=>'h'+S.id++;
 const lose=(q,why)=>{if(!S.over){S.over={w:other(q),why};S.wait=null;say(`${nm(other(q))} wins. ${why}`,-1);E('over')}};
 const clean=c=>{const r={i:c.i,c:c.c,o:c.o,k:c.o};if(c.cm){r.cm=1;r.tax=c.tax||0}if(c.id)r.id=c.id;if(c.tk)r.tk=1;return r};
 const drawN=(q,n)=>{let k=0;for(;k<n;k++){if(S.lib[q]<=0){lose(q,`${nm(q)} had no cards left to draw`);break}S.lib[q]--;const h=hid();S.hand[q].push(h);if(q===me&&priv)priv.hand[h]=priv.lib.shift()}return k};
 const pull=i=>{const z=zoneOf(S,i);if(!z)return null;if(z[0]==='stack')S.stack.splice(z[1],1);else S[z[0]][z[1]]=S[z[0]][z[1]].filter(x=>x!==i);return z};
 // to: bf gy ex cz hand top bot. A card in a hidden place gets a new number, so it can't be followed
 const put=(c,to,x={})=>{if(c.oc){c.c=c.oc;delete c.oc;delete c.f}const was=S.cards[c.i],left=was&&zoneOf(S,c.i)?.[0]==='bf';if(left)for(const q of[0,1])for(const j of[...S.bf[q]]){const e=S.cards[j];if(e.at===c.i){delete e.at;if(isT(F(e),'Aura'))put(e,'gy')}}
  pull(c.i);delete S.atk[c.i];delete S.blk[c.i];if(to!=='bf'){if(c.tk){delete S.cards[c.i];return null}if(c.cm&&(to==='hand'||to==='top'||to==='bot')){to='cz';say(`${F(c).n} goes to the command zone`,c.o)}}
  if(to==='hand'||to==='top'||to==='bot'){delete S.cards[c.i];if(to==='hand'){const h=hid();S.hand[c.o].push(h);if(c.o===me&&priv)priv.hand[h]=c.c}else{S.lib[c.o]++;if(c.o===me&&priv)to==='top'?priv.lib.unshift(c.c):priv.lib.push(c.c)}return null}
  if(to==='bf'){const f=D[c.c].f[x.f||0]||D[c.c].f[0],q=x.k??c.o,n=S.cards[c.i]={...clean(c),k:q,s:1};if(x.f&&D[c.c].two)n.f=x.f;if(x.fd)n.fd=1;if(x.t||/^(This land|This artifact|This creature|.{2,40}) enters( the battlefield)? tapped\.?$/im.test((f.tx||'').replace(/ and .*$/gm,'')))n.t=1;const l=num(f.l);if(l&&!x.fd)n.n={loyalty:l};if(x.x)n.x=x.x;if(x.at)n.at=x.at;S.bf[q].push(c.i);if(!x.fd)enters(n);E('enter',c.i);return n}
  S.cards[c.i]=clean(c);S[to][c.o].push(c.i);if(c.cm&&(to==='gy'||to==='ex'))S.ask.push({p:c.o,i:c.i});return S.cards[c.i]};
 const enters=c=>{const f=F(c);for(const l of lines(D,c))if(/^(?:[^—]{2,30} — )?When(ever)? (this|[A-Z][^,]*?)( creature| land| artifact| enchantment| aura| equipment| vehicle)?[^.]*? enters\b/i.test(l)&&!/another|a land you control/i.test(l.split('enters')[0]))S.rem.push({i:c.i,p:c.k,l,id:S.id++});else if(/^As [^,]* enters,/i.test(l)||/enters( the battlefield)? (with|tapped unless|tapped\. )/i.test(l))S.rem.push({i:c.i,p:c.k,l,id:S.id++});
  for(const j of S.bf[c.k]){if(j===c.i)continue;const e=S.cards[j];if(e.fd)continue;for(const l of lines(D,e)){if(isT(f,'Land')&&/^(Landfall — )?Whenever a land you control enters/i.test(l)||isT(f,'Creature')&&/Whenever (another|a|one or more( other)?) (nontoken )?creatures? you control enters?/i.test(l)||isT(f,'Artifact')&&/Whenever (another|an) artifact you control enters/i.test(l))S.rem.push({i:j,p:c.k,l,id:S.id++})}}};
 const sba=()=>{for(let k=0;k<20;k++){let any=false;for(const q of[0,1])for(const i of[...S.bf[q]]){const c=S.cards[i];if(!c)continue;if(c.n?.['+1/+1']&&c.n?.['-1/-1']){const m=Math.min(c.n['+1/+1'],c.n['-1/-1']);c.n['+1/+1']-=m;c.n['-1/-1']-=m}const s=stats(S,D,c);if(s){const dead=!s.star&&s.t<=0&&!(COPY.test(F(c).tx||'')&&!c.oc)||!has(S,D,c,'indestructible')&&(!s.star&&c.d>=s.t&&c.d>0||c.dt);if(dead){say(`${F(c).n} dies`,c.k);E('die',i);put(c,'gy');any=true}}else if(isT(F(c),'Planeswalker')&&c.n&&'loyalty'in c.n&&c.n.loyalty<=0){say(`${F(c).n} has no loyalty left`,c.k);put(c,'gy');any=true}}if(!any)break}
  for(const q of[0,1]){if(S.life[q]<=0)lose(q,`${nm(q)} is on ${S.life[q]} life`);if(S.poison[q]>=10)lose(q,`${nm(q)} has ${S.poison[q]} poison counters`);for(const i in S.cd[q])if(S.cd[q][i]>=21)lose(q,`${S.cd[q][i]} combat damage from one commander`)}};
 const hurt=(q,n,c)=>{if(n<=0)return;if(has(S,D,c,'infect'))S.poison[q]+=n;else S.life[q]-=n;if(c.cm)S.cd[q][c.i]=(S.cd[q][c.i]||0)+n;const tx=(F(c).tx||'').match(/^Toxic (\d+)/im);if(tx)S.poison[q]+=+tx[1];if(has(S,D,c,'lifelink'))S.life[c.k]+=n};
 const wound=(t,n,c)=>{if(n<=0)return;const f=F(t);if(isT(f,'Planeswalker')&&!isT(f,'Creature'))t.n={...t.n,loyalty:(t.n?.loyalty||0)-n};else if(has(S,D,c,'infect'))t.n={...t.n,'-1/-1':(t.n?.['-1/-1']||0)+n};else{t.d=(t.d||0)+n;if(has(S,D,c,'deathtouch'))t.dt=1}if(has(S,D,c,'lifelink'))S.life[c.k]+=n};
 const strike=first=>{const hits=[],fs=c=>has(S,D,c,'first strike'),ds=c=>has(S,D,c,'double strike'),now=c=>first?fs(c)||ds(c):!fs(c)||ds(c);
  for(const i in S.atk){const c=S.cards[i];if(!c)continue;const df=other(S.who),bl=(S.bl0[i]||[]).filter(b=>S.cards[b]&&S.blk[b]===i),tg=S.atk[i],to=tg!=='p'&&S.cards[tg]&&S.bf[df].includes(tg)?S.cards[tg]:null;const P=Math.max(0,stats(S,D,c)?.p||0);
   if(now(c)&&P>0){if(!S.bl0[i]?.length){if(to)hits.push(()=>wound(to,P,c));else if(tg==='p')hits.push(()=>hurt(df,P,c))}else{let n=P;const tr=has(S,D,c,'trample');bl.forEach((b,k)=>{const x=S.cards[b],s=stats(S,D,x),need=has(S,D,c,'deathtouch')?1:Math.max(0,(s?.t||0)-(x.d||0)),g=k===bl.length-1&&!tr?n:Math.min(n,need);n-=g;hits.push(()=>wound(x,g,c))});if(tr&&n>0)hits.push(()=>to?wound(to,n,c):hurt(df,n,c))}}
   for(const b of bl){const x=S.cards[b];if(now(x)){const p=Math.max(0,stats(S,D,x)?.p||0);hits.push(()=>wound(c,p,x))}}}
  hits.forEach(h=>h());return hits.length};
 const newTurn=()=>{S.back=null;for(const i in S.cards){const c=S.cards[i];delete c.d;delete c.dt;delete c.pt;delete c.kw}S.turn++;if(S.turn>1){if(S.extra?.length)S.who=S.extra.pop();else S.who=other(S.who)}S.land=0;S.pool=[{},{}];S.atk={};S.blk={};S.bl0={};S.rem=S.rem.filter(r=>0);for(const i of S.bf[S.who]){const c=S.cards[i];if(!c.nu)c.t=0;c.s=0}S.wait=null;S.ph='upkeep';say(`Turn ${S.turn}: ${nm(S.who)}`,-1);E('turn');const r=remind(S,D,'upkeep');if(r.length)S.rem.push(...r);else drawStep()};
 const drawStep=()=>{if(S.turn>1||S.p.length>2){drawN(S.who,1);E('draw')}else say(`${nm(S.who)} goes first, so there's no draw this turn`,-1);S.ph='main1';S.pool=[{},{}]};
 const top=()=>S.stack[S.stack.length-1],carry=()=>{if(S.stack.length)S.wait={p:other(top().a),why:'stack'};else{S.wait=S.back||null;S.back=null}},hold=()=>{if(S.wait&&!/stack|do/.test(S.wait.why)&&!S.back)S.back=S.wait};
 const finish=it=>{ // a spell or ability has done its thing
  if(it.i&&S.stack.some(s=>s.i===it.i)){const c=S.cards[it.i],f=D[c.c].f[it.f||0];if(D[c.c].lay==='adventure'&&it.f){const n=put(c,'ex');if(n)n.adv=1}else put(c,it.exile||/^Exile this spell\.?|[.] Exile (this spell|it instead of)/im.test(f.tx||'')||(f.tx||'').includes('Exile '+f.n)?'ex':'gy')}else{S.stack=S.stack.filter(s=>s.id!==it.id);if(it.at&&S.cards[it.src]&&S.cards[it.at]&&zoneOf(S,it.src)?.[0]==='bf'&&zoneOf(S,it.at)?.[0]==='bf'){S.cards[it.src].at=it.at;say(`${it.n} goes on ${F(S.cards[it.at]).n}`,it.a)}}carry()};
 const resolve=()=>{const it=top();if(!it)return;if(it.i){const c=S.cards[it.i],f=D[c.c].f[it.f||0];if(isPerm(f)&&!isT(f,'Instant')&&!isT(f,'Sorcery')){S.stack.pop();const x={k:it.a,f:it.f,x:it.x};if(it.fd)x.fd=1;const n=put(c,'bf',x);say(`${it.fd?'A face-down card':f.n} arrives`,it.a);if(n&&COPY.test(f.tx||''))S.rem.push({i:n.i,p:it.a,l:f.tx.split('\n').find(l=>COPY.test(l)),id:S.id++,cp:1});if(n&&isT(f,'Aura')&&it.at&&S.cards[it.at])n.at=it.at;carry();return}}S.wait={p:it.a,why:'do',id:it.id};E('do')};
 const nextPh=()=>{if(S.ph==='upkeep'){S.rem=S.rem.filter(r=>0);drawStep();return}S.pool=[{},{}];
  if(S.ph==='main1'){S.ph='attack';S.atk={};S.blk={};S.bl0={};S.rem=remind(S,D,'combat');return}
  if(S.ph==='attack'){S.ph='main2';S.rem=[];return}
  if(S.ph==='block'){damage();return}
  if(S.ph==='main2'){S.ph='end';S.rem=remind(S,D,'end');S.wait={p:other(S.who),why:'end'};E('end');return}
  if(S.ph==='end'){cleanup()}};
 const cleanup=()=>{if(S.hand[S.who].length>7&&!noMax(S,D,S.who)){S.ph='discard';S.wait={p:S.who,why:'discard',n:S.hand[S.who].length-7};return}newTurn()};
 const damage=()=>{const A=Object.keys(S.atk).filter(i=>S.cards[i]);const life=[...S.life];let fs=false;for(const i of[...A,...Object.keys(S.blk)])if(S.cards[i]&&(has(S,D,S.cards[i],'first strike')||has(S,D,S.cards[i],'double strike')))fs=true;if(fs){strike(true);sba()}if(!S.over)strike(false);const df=other(S.who),l=life[df]-S.life[df];say(l>0?`${nm(df)} takes ${l}, now on ${S.life[df]}`:'No damage gets through',-1);if(S.life[S.who]!==life[S.who])say(`${nm(S.who)} is now on ${S.life[S.who]}`,-1);E('hit',l);sba();S.atk={};S.blk={};S.bl0={};S.ph='main2';S.wait=null;S.rem=[]};
 const c=op.i&&S.cards[op.i],k=op.k;
 switch(k){
 case'setup':{ // both decks are ready: how many cards, and the commanders
  op.n.forEach((n,q)=>{S.lib[q]=n;(op.cm[q]||[]).forEach((x,j)=>{const m=mk(x.id,q,{i:`c${q}-${j}`,cm:1,tax:0});S.cz[q].push(m.i)})});for(const q of[0,1])drawN(q,7);say(`${nm(S.first)} goes first`,-1);E('shuffle');break}
 case'keep':if(S.ph!=='mull'||S.kept[a])break;S.kept[a]=true;say(S.mull[a]?`keeps ${7-S.mull[a]} cards`:'keeps their hand');(op.bot||[]).forEach(h=>{S.hand[a]=S.hand[a].filter(x=>x!==h);S.lib[a]++;if(a===me&&priv){priv.lib.push(priv.hand[h]);delete priv.hand[h]}});if(S.kept[0]&&S.kept[1])newTurn();break;
 case'mull':if(S.ph!=='mull'||S.kept[a]||S.mull[a]>=7)break;S.mull[a]++;if(a===me&&priv){priv.lib=shuffled([...priv.lib,...S.hand[a].map(h=>priv.hand[h])]);priv.hand={}}S.lib[a]+=S.hand[a].length;S.hand[a]=[];drawN(a,7);say(`takes a mulligan (${S.mull[a]})`);E('shuffle');break;
 case'next':if(a!==S.who||S.wait||S.stack.length||S.over)break;nextPh();break;
 case'toend':if(a!==S.who||S.wait||S.stack.length||S.over||!/main|attack/.test(S.ph))break;S.pool=[{},{}];S.ph='end';S.atk={};S.rem=remind(S,D,'end');S.wait={p:other(S.who),why:'end'};E('end');break;
 case'ok':{const w=S.wait;if(!w||w.p!==a||S.over)break;if(w.why==='stack')resolve();else if(w.why==='end'||w.why==='act'){S.wait=null;if(S.ph!=='end'||S.rem.some(r=>r.p===S.who))break;cleanup()}else if(w.why==='dmg'){S.wait=null;damage()}else if(w.why==='do'){const it=S.stack.find(s=>s.id===w.id);if(it){say(`${it.n} is done`);finish(it)}else carry()}break}
 case'hold':if(S.wait?.p===a&&S.wait.why==='end'){S.wait={p:a,why:'act'};say('wants to do something first')}break;
 case'cast':{const from=op.from,d=D[op.c],f=d.f[op.f||0];let m;if(from==='hand'){S.hand[a]=S.hand[a].filter(x=>x!==op.i);if(a===me&&priv)delete priv.hand[op.i];m=mk(op.c,a)}else if(from==='top'){S.lib[a]--;if(a===me&&priv)priv.lib.shift();m=mk(op.c,a)}else{m=c;pull(op.i);if(from==='cz'&&m.cm)m.tax=(m.tax||0)+1}
  pay(S,a,op);const it={id:S.id++,i:m.i,a,f:op.f||0,n:op.fd?'A face-down card':f.n,x:op.x,at:op.at,fd:op.fd,exile:op.exile};S.stack.push(it);hold();S.wait={p:other(a),why:'stack'};say(`casts ${it.n}${op.x!=null?` for X = ${op.x}`:''}${op.free?' without paying':''}`);E('cast',m.i);for(const j of S.bf[a])for(const l of lines(D,S.cards[j]))if(/^(?:[^—]{2,30} — )?Whenever you cast (a|an|your)/i.test(l)){const t=l.toLowerCase();if(/noncreature/.test(t)&&isT(f,'Creature')||/instant or sorcery/.test(t)&&!isT(f,'Instant')&&!isT(f,'Sorcery')||/a creature spell/.test(t)&&!isT(f,'Creature')||/an artifact spell/.test(t)&&!isT(f,'Artifact')||/an enchantment spell/.test(t)&&!isT(f,'Enchantment'))continue;S.rem.push({i:j,p:a,l,id:S.id++})}break}
 case'abil':{pay(S,a,op);if(c){if(op.tap)c.t=1;if(op.loy!=null)c.n={...c.n,loyalty:Math.max(0,(c.n?.loyalty||0)+op.loy)};if(op.sac){say(`sacrifices ${F(c).n}`)}}const it={id:S.id++,src:op.i,sc:c?.c,a,n:c?F(c).n:op.n,l:op.l,at:op.at};S.rem=S.rem.filter(r=>r.id!==op.rem);S.stack.push(it);hold();S.wait={p:other(a),why:'stack'};say(`${it.n}: ${op.l}`);if(c&&op.sac)put(c,'gy');E('cast');break}
 case'counter':{const it=S.stack.find(s=>s.id===op.id);if(!it)break;say(`counters ${it.n}`);if(it.i)put(S.cards[it.i],op.to||'gy');else S.stack=S.stack.filter(s=>s!==it);S.wait=null;carry();E('die');break}
 case'land':{let m;const d=D[op.c],f=d.f[op.f||0];if(op.from==='hand'){S.hand[a]=S.hand[a].filter(x=>x!==op.i);if(a===me&&priv)delete priv.hand[op.i];m=mk(op.c,a)}else if(op.from==='top'){S.lib[a]--;if(a===me&&priv)priv.lib.shift();m=mk(op.c,a)}else m=c;S.land++;put(m,'bf',{k:a,f:op.f});say(`plays ${f.n}`);E('land');break}
 case'mana':{if(c){const n=op.sac?null:c;if(op.sac){say(`sacrifices ${F(c).n} for mana`);put(c,'gy')}else c.t=1}for(const m of op.add)S.pool[a][m]=(S.pool[a][m]||0)+1;E('tap');break}
 case'pool':S.pool[a][op.m]=Math.max(0,(S.pool[a][op.m]||0)+op.v);break;
 case'tap':for(const i of op.l)if(S.cards[i])S.cards[i].t=op.v?1:0;E('tap');break;
 case'draw':{const n=drawN(a,op.n);say(`draws ${n===1?'a card':n+' cards'}`);E('draw');break}
 case'move':{ // from anywhere that can be seen, or out of your own hand
  let m=c;if(op.from==='hand'){if(op.to==='top'||op.to==='bot'){S.hand[a]=S.hand[a].filter(x=>x!==op.i);S.lib[a]++;if(a===me&&priv){const id=priv.hand[op.i];delete priv.hand[op.i];op.to==='top'?priv.lib.unshift(id):priv.lib.push(id)}say(`puts a card on the ${op.to==='top'?'top':'bottom'} of their library`);break}S.hand[a]=S.hand[a].filter(x=>x!==op.i);if(a===me&&priv)delete priv.hand[op.i];m=mk(op.c,a);say(op.to==='gy'?`discards ${F(m).n}`:`puts ${op.fd?'a card face down':F(m).n} ${WHERE[op.to]}`)}else if(m)say(op.note||`${m.fd?'The face-down card':F(m).n} goes ${WHERE[op.to]}`);if(!m)break;put(m,op.to,{k:op.to==='bf'?op.p??a:undefined,fd:op.fd,f:op.f,t:op.t});E(op.to==='gy'||op.to==='ex'?'die':'move');
  if(S.wait?.why==='discard'&&S.wait.p===a){S.wait.n=S.hand[a].length-7;if(S.wait.n<=0){S.wait=null;newTurn()}}break}
 case'lib':{ // cards out of your own library, by place. ids and def only come along when everybody gets to see them
  const P=[...op.take].sort((x,y)=>y-x),ids=op.ids||[];S.lib[a]-=P.length;const my=a===me&&priv?op.take.map(x=>priv.lib[x]):[];if(a===me&&priv)for(const x of P)priv.lib.splice(x,1);
  op.take.forEach((_,j)=>{if(op.to==='hand'){const h=hid();S.hand[a].push(h);if(a===me&&priv)priv.hand[h]=my[j]}else if(op.to==='bot'){S.lib[a]++;if(a===me&&priv)priv.lib.push(my[j])}else if(op.to==='top'){S.lib[a]++;if(a===me&&priv)priv.lib.splice(j,0,my[j])}else put(mk(ids[j],a),op.to,{k:a,t:op.t})});const w=ids.length?ids.map(x=>D[x].f[0].n).join(', '):op.take.length===1?'a card':op.take.length+' cards';say(op.note?op.note.replace('#',w):`${op.to==='gy'?'mills':'puts'} ${w}${op.to==='gy'?'':' '+WHERE[op.to]}`);if(op.shuf){if(a===me&&priv)priv.lib=shuffled(priv.lib);say('shuffles');E('shuffle')}E('move');break}
 case'order':{if(a===me&&priv){const t=priv.lib.splice(0,op.n);priv.lib.unshift(...op.top.map(x=>t[x]));priv.lib.push(...op.bot.map(x=>t[x]))}say(`looks at the top ${op.n===1?'card':op.n+' cards'}${op.bot.length?` and puts ${op.bot.length} on the bottom`:''}`);break}
 case'shuf':if(a===me&&priv)priv.lib=shuffled(priv.lib);say('shuffles');E('shuffle');break;
 case'wheel':if(a===me&&priv){if(op.lib){priv.lib=shuffled([...priv.lib,...S.hand[a].map(h=>priv.hand[h])])}priv.hand={}}if(op.lib)S.lib[a]+=S.hand[a].length;S.hand[a]=[];if(!op.lib)for(const x of op.ids)put(mk(x,a),'gy');say(op.lib?'shuffles their hand into their library':'discards their hand');break;
 case'life':S.life[op.p]+=op.v;say(`${op.p===a?'':nm(op.p)+': '}${op.v>0?'+':''}${op.v} life, now ${S.life[op.p]}`);E('life',op.v);break;
 case'poison':S.poison[op.p]=Math.max(0,S.poison[op.p]+op.v);say(`${nm(op.p)} has ${S.poison[op.p]} poison`);break;
 case'cd':S.cd[op.p][op.i]=Math.max(0,(S.cd[op.p][op.i]||0)+op.v);if(op.life)S.life[op.p]-=op.v;break;
 case'cnt':if(c){c.n={...c.n};c.n[op.n]=Math.max(0,(c.n[op.n]||0)+op.v);if(!c.n[op.n]&&op.n!=='loyalty')delete c.n[op.n];say(`${F(c).n}: ${op.v>0?'+':''}${op.v} ${op.n} counter${Math.abs(op.v)===1?'':'s'}`)}break;
 case'dmg':if(c){c.d=Math.max(0,(c.d||0)+op.v);if(op.v>0)say(`${op.v} damage to ${F(c).n}`)}break;
 case'pt':if(c){c.pt=[(c.pt?.[0]||0)+op.p,(c.pt?.[1]||0)+op.t];say(`${F(c).n} gets ${op.p>=0?'+':''}${op.p}/${op.t>=0?'+':''}${op.t} this turn`)}break;
 case'base':if(c){c.b=op.b;say(`${F(c).n} is now ${op.b.join('/')}`)}break;
 case'kw':if(c){const w=op.w.toLowerCase(),l=op.keep?'kp':'kw';c[l]=(c[l]||[]).includes(w)?c[l].filter(x=>x!==w):[...(c[l]||[]),w];say(`${F(c).n} ${c[l].includes(w)?'has':'loses'} ${w}${op.keep?'':' this turn'}`)}break;
 case'token':for(let q=0;q<op.n;q++){const m=mk(op.c,a,{tk:1});put(m,'bf',{k:a,t:op.t});if(op.nn)S.cards[m.i].n={...op.nn}}say(`makes ${op.n===1?'a':op.n} ${D[op.c].f[0].n} token${op.n===1?'':'s'}`);E('enter');break;
 case'attach':if(c){if(op.to)c.at=op.to;else delete c.at;say(op.to?`${F(c).n} goes on ${F(S.cards[op.to]).n}`:`${F(c).n} comes off`)}break;
 case'ctrl':if(c){const q=other(c.k);S.bf[c.k]=S.bf[c.k].filter(x=>x!==c.i);S.bf[q].push(c.i);c.k=q;c.s=1;say(`${nm(q)} now controls ${F(c).n}`)}break;
 case'flip':if(c){if(c.fd){delete c.fd;say(`${F(c).n} turns face up`)}else if(D[c.c].two){c.f=c.f?0:1;const l=num(F(c).l);if(l&&!(c.n?.loyalty))c.n={...c.n,loyalty:l};say(`turns over to ${F(c).n}`)}else c.fl=c.fl?0:1;E('move')}break;
 case'copy':{const o=S.cards[op.of];S.rem=S.rem.filter(r=>r.id!==op.rem&&!(r.cp&&r.i===op.i));if(c&&o){const n=F(c).n;c.oc??=c.c;c.c=o.c;c.f=o.f;say(`${n} becomes a copy of ${F(c).n}`,-1);const l=num(F(c).l);if(l&&isT(F(c),'Planeswalker'))c.n={...c.n,loyalty:l};E('enter')}break}
 case'facedown':if(c){c.fd=1;say('turns a card face down')}break;
 case'nu':if(c)c.nu=c.nu?0:1;break;
 case'atk':{if(S.ph!=='attack'||a!==S.who||S.wait)break;const L=Object.entries(op.l).filter(([i])=>S.cards[i]);if(!L.length){S.ph='main2';S.rem=[];break}S.atk=Object.fromEntries(L);for(const[i]of L){const x=S.cards[i];if(!has(S,D,x,'vigilance'))x.t=1;for(const l of lines(D,x))if(/^(?:[^—]{2,30} — )?When(ever)? [^.]*? attacks?\b/i.test(l))S.rem.push({i,p:a,l,id:S.id++})}say(`attacks with ${L.map(([i])=>F(S.cards[i]).n).join(', ')}`);S.wait={p:other(a),why:'block'};E('attack');break}
 case'blk':{if(S.wait?.why!=='block'||S.wait.p!==a)break;S.blk={};S.bl0={};for(const[b,x]of Object.entries(op.b))if(S.cards[b]&&S.atk[x]){S.blk[b]=x;(S.bl0[x]=S.bl0[x]||[]).push(b)}const n=Object.keys(S.blk);say(n.length?`blocks with ${n.map(i=>F(S.cards[i]).n).join(', ')}`:'doesn\'t block');S.ph='block';S.wait=null;E('block');break}
 case'hit':if(S.ph==='block'&&a===S.who&&!S.wait&&!S.stack.length)S.wait={p:other(a),why:'dmg'};break;
 case'rem':S.rem=S.rem.filter(r=>op.id?r.id!==op.id:r.p!==a);if(S.ph==='end'&&!S.wait&&!S.stack.length&&!S.rem.some(r=>r.p===S.who))cleanup();break;
 case'zone':S.ask=S.ask.filter(q=>q.i!==op.i);if(op.y&&c){pull(op.i);S.cards[op.i]=clean(c);S.cz[c.o].push(op.i);say(`${F(c).n} goes back to the command zone`)}break;
 case'show':say(`shows ${op.ids.map(x=>D[x].f[0].n).join(', ')}`);E('show',{p:a,ids:op.ids,t:op.t});break;
 case'extra':(S.extra=S.extra||[]).push(a);say('gets an extra turn');break;
 case'roll':say(op.t);E('dice');break;
 case'chat':say('"'+String(op.t).slice(0,160)+'"');E('chat');break;
 case'quit':lose(a,`${nm(a)} gave up the game`);break}
 if(!S.over&&S.ph!=='mull')sba();return ev}
const WHERE={bf:'onto the table',gy:'to the graveyard',ex:'to exile',cz:'to the command zone',hand:'to their hand',top:'on top of their library',bot:'on the bottom of their library'};
function pay(S,a,op){if(op.pay){for(const[i]of op.pay.taps)if(S.cards[i])S.cards[i].t=1;S.pool[a]=op.pay.pool}if(op.life)S.life[a]-=op.life}
// ---- buttons on a card: its own abilities, read from its text
export function abilities(D,c){const f=face(D,c),o=[];if(c.fd)return o;for(const l of lines(D,c)){if(/^[+−-]?\d+:|^[+−-]X:/.test(l)){const m=l.match(/^([+−-]?)(\d+|X): (.*)$/);if(m)o.push({l,loy:m[2]==='X'?null:(m[1]==='−'||m[1]==='-'?-1:1)*+m[2]});continue}
 const e=l.match(/^Equip(?: [^{\d—]*)?[ —]*((?:\{[^}]+\})+)/);if(e){o.push({l,mana:e[1],equip:1});continue}const m=l.match(/^([^:"]{1,90}): (.+)$/);if(m&&/\{|Sacrifice|Discard|Pay|Remove|Tap|Exile/.test(m[1])&&!/^Add /.test(m[2]))o.push({l,mana:(m[1].match(/\{[^}T]+\}/g)||[]).filter(x=>x!=='{Q}').join(''),tap:/\{T\}/.test(m[1]),sac:/^Sacrifice (this|~|[A-Z])|, Sacrifice (this|[A-Z][a-z']+)/.test(m[1])&&!/Sacrifice (a|an|another|two|X) /.test(m[1])});else if(/^(?:[^—]{2,30} — )?(When|Whenever|At) /.test(l))o.push({l,trig:1})}return o}
