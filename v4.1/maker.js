// The character creator: one step at a time, a picture for everything, and the person standing in the room changing as you click.
import * as THREE from 'three';
import {PAL,SKINS,BEERS,HAIRC,EYEC,PATS,TOPS,JACKS,BOTS,SHOES,HATS,HELMS,HAIRS,FROTH,TEETH,FACES,PINTF,SPECS,NECKS,GLOVES,WRIST,HEADS,BODIES,LEGS,SHAPES,NOSES,PRESETS,cleanLook,anyLook,pick} from './wardrobe.js';
const HK=new Set(HELMS.map(h=>h[0]));
// step, title, where the camera looks, what is on the page
const PG=[['Start','Pick someone to start with','all'],['Head','What sort of head?','head'],['Head','Teeth','head'],['Body','Size and height','all'],['Hair','Hair','head'],['Hair','Beard or moustache','head'],['Clothes','Top','chest'],['Clothes','Jacket','chest'],['Clothes','Bottoms','legs'],['Shoes','Shoes','feet'],['Extras','Hats','head'],['Extras','Helmets','head'],['Extras','Glasses','head'],['Extras','Round the neck','chest'],['Extras','Hands and wrists','legs'],['Name','What are they called?','all']],STEPS=[...new Set(PG.map(p=>p[0]))];
const SHORT=['Start','Head','Teeth','Body','Hair','Beard','Top','Jacket','Bottoms','Shoes','Hats','Helmets','Glasses','Neck','Hands','Name'];
export class Maker{
 constructor(o){this.o=o;this.open=false;this.i=0;this.yaw=0;this.zoom=1;this.old=[];const b=this.box=o.$('#mk'),el=o.el,B=(t,f,c='')=>{const q=el('button',c,t);q.type='button';q.onclick=f;return q};
  const side=el('div','side');side.setAttribute('role','dialog');side.setAttribute('aria-label','Make your character');
  const hd=el('div','hd');this.tb=el('div','tb');const tl=el('div','tl');this.un=B('Undo',()=>this.undo());tl.append(B('Surprise me',()=>this.set(()=>this.l=anyLook())),this.un,B('Done',()=>this.save(),'dn'));hd.append(this.tb,tl);
  this.bd=el('div','bd');const ft=el('div','ft');this.bk=B('Back',()=>this.i?this.go(this.i-1):this.close());this.nx=B('Next',()=>this.i<PG.length-1?this.go(this.i+1):this.save(),'go');ft.append(this.bk,this.nx);side.append(hd,this.bd,ft);
  this.nm=el('input');this.nm.maxLength=14;this.nm.autocomplete='off';this.nm.setAttribute('aria-label','Name');this.nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();this.save()}};this.er=el('div','err');this.er.setAttribute('role','alert');
  const t=this.turn=el('div','turn');t.append(el('div','tip','Drag to turn them round'));this.mb=B('Talk through them',()=>o.mic(),'mc');this.mb.onpointerdown=e=>e.stopPropagation();let id=null,x=0;t.onpointerdown=e=>{id=e.pointerId;x=e.clientX;t.setPointerCapture(id)};t.onpointermove=e=>{if(e.pointerId!==id)return;this.yaw+=(e.clientX-x)*.011;x=e.clientX;this.face()};t.onpointerup=t.onpointercancel=()=>id=null;t.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.6,Math.min(1.5,this.zoom*(1+e.deltaY*.0009)));this.o.redraw()},{passive:false});b.append(t,this.mb,side)}
 // your own microphone moves their mouth, so you can see them talk
 mic(k,l){const q=this.mb;if(q.dataset.v!==k){q.dataset.v=k;q.textContent={off:'Talk through them',wait:'Asking...',on:'Mic on. Say something',mu:'Muted'}[k]}q.style.setProperty('--lv',Math.min(1,l).toFixed(2));if(k==='on')this.o.redraw()}
 pics(){return this.pq??=fetch(new URL('./folk/pics.json',import.meta.url)).then(r=>r.json()).then(j=>{this.P=j;this.src=`url("${new URL('./folk/pics.webp',import.meta.url)}")`;if(this.open)this.draw()}).catch(()=>{this.pq=null})}
 // one small picture on the front of a button
 async pic(q,k){const s=this.o.el('i');q.prepend(s);if(!this.P)await this.pics();const P=this.P,n=P?.i[k];if(n!=null){s.style.backgroundImage=this.src;s.style.backgroundSize=`${P.c*100}% ${P.r*100}%`;s.style.backgroundPosition=`${n%P.c/(P.c-1)*100}% ${(n/P.c|0)/(P.r-1)*100}%`}}
 // at: standing at the mirror in the room, not in the menu
 start(c,at=null){this.at=at;this.c=c;this.l=cleanLook(c&&c.look?.v===4?structuredClone(c.look):PRESETS[0][1]);this.nm.value=c?.name||'';this.er.textContent='';this.old=[];this.open=true;this.i=at?6:c&&c.look?.v===4?1:0;this.yaw=0;this.zoom=1;this.cv=null;this.box.hidden=false;this.o.opened();this.pics();this.face();this.apply();this.draw()}
 close(){this.open=false;this.grinning=false;clearTimeout(this.gt);this.box.hidden=true;clearTimeout(this.q);this.q=0;const d=this.o.demo;d.talk=0;d.gaze=null;this.o.closed()}
 save(){const n=this.nm.value.trim();if(!n){this.go(PG.length-1);this.er.textContent='They just need a name, then you’re done.';this.nm.focus();return}const c={id:this.c?.id||(this.at?null:this.o.rid()),name:this.o.okName(n),look:cleanLook(this.l)};this.o.done(c);this.close()}
 go(i){this.i=i;this.zoom=1;if(i===2)this.grin();this.draw();this.bd.scrollTop=0;this.tb.querySelector('[aria-current=step]')?.scrollIntoView({block:'nearest',inline:'center'});if(i===PG.length-1&&matchMedia('(pointer:fine)').matches)this.nm.focus();this.o.redraw()}
 undo(){const l=this.old.pop();if(l){this.l=l;this.apply();this.draw()}}
 set(f){const w=JSON.stringify(this.l);f();this.l=cleanLook(this.l);if(JSON.stringify(this.l)!==w){this.old.push(JSON.parse(w));if(this.old.length>60)this.old.shift()}this.apply();this.draw()}
 // open wide, so you can see the teeth
 grin(){const d=this.o.demo;this.grinning=true;d.talk=.95;clearTimeout(this.gt);this.gt=setTimeout(()=>{this.grinning=false;d.talk=0;this.o.redraw()},2600)}
 face(){this.o.demo.tyaw=(this.at?this.at.yaw:-Math.PI/2-.30)+this.yaw;this.o.redraw()}
 apply(){if(!this.q){this.q=setTimeout(()=>{this.q=0;if(this.open){const d=this.o.demo;d.setLook(this.l);this.o.live?.(this.l);d.ready?.then(()=>this.o.redraw())}},20)}this.o.redraw()}
 // camera: the whole person, or the part being changed, centred in the bit of the screen the choices do not cover
 goal(p,t,asp,W,H,who){const d=this.o.demo,wide=asp>=1,ey=d.eye?.y??1.3,hat=(d.look?.hat||'none')!=='none',top=ey+(hat?.72:.60),nk=ey-.41,V={all:[top/2,top/2+.09],head:[ey+(hat?.09:.01),hat?.55:.47],chest:[nk-.17,.44],legs:[.38,.46],feet:[.17,.30]}[who?'all':PG[this.i][2]],c=this.cv??=[...V];for(let j=0;j<2;j++){c[j]+=(V[j]-c[j])*.13;if(Math.abs(V[j]-c[j])>.002)this.o.redraw()}
  const free=wide?.94:who?.36:.38,half=c[1]*(who?1:this.zoom)*(!wide&&(who||PG[this.i][2]==='all')?1.17:1),fx=wide?(who?.62:Math.min(.62,460/W)):0,need=Math.max(half/free,Math.min(.62,half*.85)/(asp*(1-fx))),dist=Math.min(2.95,need/Math.tan((wide?30:36)/114.6)),tn=need/dist,fov=Math.atan(tn)*114.6;
  const D=this.at&&!who?this.at.d.clone():new THREE.Vector3(.95,0,.312),R=new THREE.Vector3(D.z,0,-D.x);t.copy(d.tpos);t.y=c[0];t.addScaledVector(R,-fx*need*asp);if(!wide)t.y-=(who?.54:.55)*need;p.copy(t).addScaledVector(D,dist);p.y=c[0]+.10+(wide?0:-.3*need);if(!wide)p.y=Math.max(.5,p.y);(d.gaze??=new THREE.Vector3()).copy(d.tpos).addScaledVector(D,dist).setY(c[0]+.1);if(this.at&&!who)this.near=Math.max(.05,dist-this.at.near);return fov}
 draw(){const{el}=this.o,L=this.l,b=this.bd,[step,title]=PG[this.i],P=this.P;this.un.disabled=!this.old.length;
  this.tb.replaceChildren(...STEPS.map((s,n)=>{const q=el('button','',s);q.type='button';if(s===step)q.setAttribute('aria-current','step');q.onclick=()=>this.go(PG.findIndex(p=>p[0]===s));return q}));
  this.bk.textContent=this.i?'Back':'Cancel';this.nx.textContent=this.i<PG.length-1?'Next: '+SHORT[this.i+1]:'Done';
  const top=b.scrollTop;b.replaceChildren(el('h2','',title));const h=t=>b.append(el('h3','',t)),same=PG.filter(p=>p[0]===step);
  if(same.length>1){const w=el('div','sb');for(const p of same){const n=PG.indexOf(p),q=el('button','',SHORT[n]);q.type='button';q.setAttribute('aria-pressed',n===this.i);q.onclick=()=>this.go(n);w.append(q)}b.append(w)}
  const pic=(q,k)=>this.pic(q,k);
  // picture buttons
  const grid=(arr,key,on,f,small)=>{const w=el('div','pc_'+(small?' sm':''));for(const[a,n]of arr){const q=el('button','',small?'':n);q.type='button';q.title=n;if(small)q.setAttribute('aria-label',n);q.setAttribute('aria-pressed',on(a));q.onclick=()=>this.set(()=>f(a));pic(q,key+':'+a);w.append(q)}b.append(w)};
  const list=(k,arr)=>grid(arr,k,a=>L[k]===a,a=>pick(this.l,k,a));
  const sw=(k,arr,n)=>{const w=el('div','sw');arr.forEach((c,i)=>{const q=el('button');q.type='button';q.style.background=c;q.setAttribute('aria-label',`${n} ${i+1}`);q.setAttribute('aria-pressed',L[k]===i);q.onclick=()=>this.set(()=>this.l[k]=i);w.append(q)});b.append(w)};
  // the colours and pattern of whatever is picked, only the ones that change something
  const cols=(k,n)=>{const u=P?.u[k+':'+L[k]];if(!u)return;h(n+' colour');sw(k+'c',PAL,n+' colour');if(u.includes('p')){h('Pattern');grid(k==='bot'?[...PATS,['side','Side stripe']]:PATS,'pat',a=>L[k+'p']===a,a=>this.l[k+'p']=a,true)}if(u.includes('d')||u.includes('p')&&L[k+'p']!=='plain'){h('Second colour');sw(k+'d',PAL,'Second colour')}};
  const pint=L.head==='pint',helm=HK.has(L.hat);
  switch(this.i){
   case 0:b.append(el('p','','You can change anything about them after this.'));grid(PRESETS.map((p,i)=>[i,p[0]]),'pre',i=>JSON.stringify(PRESETS[i][1])===JSON.stringify(L),i=>this.l=structuredClone(PRESETS[i][1]));break;
   case 1:grid(HEADS,'head',a=>L.head===a,a=>{this.l.head=a;if(a==='pint'){if(!FROTH.some(q=>q[0]===this.l.hair))this.l.hair='quiff';if(!PINTF.has(this.l.face))this.l.face='none'}else if(!HAIRS.some(q=>q[0]===this.l.hair))this.l.hair='quiff'});if(pint){h('What’s in the glass');sw('beer',BEERS.map(q=>q[0]),'Drink')}else{h('Skin');sw('skin',SKINS,'Skin');h('Face shape');list('shape',SHAPES)}h('Nose');list('nose',NOSES);h('Eyes');sw('eye',EYEC,'Eyes');break;
   case 2:{grid(TEETH,'teeth',a=>L.teeth===a,a=>{this.l.teeth=a;this.grin()});break}
   case 3:h('Size');list('body',BODIES);h('Legs');list('leg',LEGS);break;
   case 4:if(helm){const q=el('button','','Their helmet is covering this. Take it off');q.type='button';q.onclick=()=>this.set(()=>pick(this.l,'hat','none'));b.append(q)}grid(pint?FROTH:HAIRS,pint?'froth':'hair',a=>L.hair===a,a=>this.l.hair=a);h(pint?'Eyebrow colour':'Hair colour');sw('hairc',HAIRC,'Hair colour');break;
   case 5:list('face',pint?FACES.filter(q=>PINTF.has(q[0])):FACES);h('Colour');sw('hairc',HAIRC,'Hair colour');break;
   case 6:list('top',TOPS);cols('top','Top');break;
   case 7:list('jack',JACKS);cols('jack','Jacket');break;
   case 8:list('bot',BOTS);cols('bot','Bottoms');break;
   case 9:list('shoe',SHOES);cols('shoe','Shoe');break;
   case 10:list('hat',HATS);if(!helm)cols('hat','Hat');break;
   case 11:list('hat',[['none','No helmet'],...HELMS]);if(helm)cols('hat','Helmet');break;
   case 12:list('specs',SPECS);cols('specs','Glasses');break;
   case 13:list('neck',NECKS);cols('neck','Main');break;
   case 14:h('Hands');list('glove',GLOVES);cols('glove','Glove');h('Wrist');list('wrist',WRIST);cols('wrist','Wrist');break;
   case 15:b.append(this.nm,this.er,el('p','','You can come back and change any of this whenever you like.'))}
  b.scrollTop=top}
}
