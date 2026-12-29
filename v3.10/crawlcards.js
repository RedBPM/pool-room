// Pub Crawl: every card, charm, baddie and odd happening. The words on the cards are made from these numbers, so they always match what happens.
// [id, name, who (h Hustler, b Barman, n both), a attack / s skill / p power, cost, rarity (0 you start with it, 1 to 3), what it does, what it does once improved, extras: x one use a fight, i always in your first hand, c2 cost once improved]
const C=[
['break','Break','h','a',1,0,[['d',8]],[['d',11]]],
['cushion','Cushion','h','s',1,0,[['b',7]],[['b',10]]],
['chalk','Chalk Up','h','s',0,0,[['ch',5]],[['ch',8]]],
['pot','Clean Pot','h','a',1,1,[['d',11]],[['d',15]]],
['double','The Double','h','a',1,1,[['d',6,2]],[['d',8,2]]],
['safety','Safety Shot','h','s',1,1,[['b',8],['dw',1]],[['b',11],['dw',1]]],
['snook','Snookered','h','s',1,1,[['wk',2],['b',6]],[['wk',3],['b',8]]],
['screw','Screw Back','h','a',1,1,[['d',8],['dw',1]],[['d',11],['dw',1]]],
['plant','The Plant','h','a',1,1,[['d',7],['rt',2]],[['d',9],['rt',3]]],
['jaws','Rattle the Jaws','h','a',0,1,[['d',4],['rt',1]],[['d',6],['rt',2]]],
['trick','Trick Shot','h','a',2,1,[['da',12]],[['da',16]]],
['line','Line It Up','h','s',1,1,[['ch',6],['dw',2]],[['ch',9],['dw',2]]],
['stun','Stun Shot','h','a',2,1,[['d',15],['wk',2]],[['d',20],['wk',2]]],
['follow','Follow Through','h','a',1,1,[['d',7],['b',6]],[['d',9],['b',8]]],
['spin','Side Spin','h','a',1,2,[['d',3,4]],[['d',4,4]]],
['clear','Clearance','h','a',2,2,[['da',7,2]],[['da',9,2]]],
['steady','Steady Hand','h','p',1,2,[['sd',2]],[['sd',3]]],
['nerve','Nerves of Steel','h','p',1,2,[['st',2]],[['st',3]]],
['hustle','The Hustle','h','s',0,2,[['e',2],['self',3]],[['e',2],['self',1]]],
['box','Box of Chalk','h','p',1,2,[['pw','ch',4]],[['pw','ch',6]]],
['swerve','Swerve','h','a',1,2,[['dc',4]],[['dc',6]]],
['treble','The Treble','h','a',2,2,[['d',8,3]],[['d',10,3]]],
['bank','Bank Shot','h','s',2,2,[['b',14],['ch',6]],[['b',18],['ch',9]]],
['black','Potting the Black','h','a',3,3,[['d',36]],[['d',46]],{x:1}],
['max','One-Four-Seven','h','a',2,3,[['d',14],['dw',4]],[['d',19],['dw',4]],{x:1}],
['shark','Table Shark','h','p',2,3,[['pw','tw',1]],[['pw','tw',1]],{c2:1}],
['two','Two Shots','h','s',1,3,[['tw',1]],[['tw',1]],{c2:0}],
['crowd','Crowd Pleaser','h','p',1,3,[['pw','ab',2]],[['pw','ab',3]]],
['white','Whitewash','h','a',2,3,[['da',22]],[['da',30]],{x:1}],
['golden','Golden Break','h','a',0,3,[['d',10],['dw',2]],[['d',14],['dw',2]],{x:1,i:1}],
['towel','Flick the Towel','b','a',1,0,[['d',8]],[['d',11]]],
['bartop','Bar Top','b','s',1,0,[['b',7]],[['b',10]]],
['ontab','On the Tab','b','s',1,0,[['tab',10]],[['tab',14]]],
['settle','Settle Up','b','a',1,0,[['d',5],['cash',1]],[['d',9],['cash',1]]],
['roll','Roll a Keg','b','a',2,1,[['d',18]],[['d',24]]],
['crates','Barricade of Crates','b','s',2,1,[['b',17]],[['b',23]]],
['lock','Lock-In','b','s',1,1,[['b',8],['kb',1]],[['b',11],['kb',1]]],
['drip','Drip Tray','b','s',1,1,[['hg',5]],[['hg',7]]],
['dodgy','Dodgy Pint','b','s',1,1,[['hg',3],['wk',2]],[['hg',5],['wk',2]]],
['mop','Mop Up','b','a',1,1,[['da',7]],[['da',10]]],
['again','Same Again','b','s',1,1,[['tab',8],['dw',1]],[['tab',11],['dw',1]]],
['tray','Tray of Glasses','b','a',1,1,[['d',4,2],['tab',5]],[['d',5,2],['tab',8]]],
['order','Order at the Bar','b','s',1,1,[['wka',1],['b',6]],[['wka',2],['b',8]]],
['barge','Shoulder Barge','b','a',1,1,[['db',1]],[['db',1]],{c2:0}],
['open','Open Tab','b','p',1,2,[['pw','taba',4]],[['pw','taba',6]]],
['ale','Strong Ale','b','p',1,2,[['st',2],['tp',2]],[['st',3],['tp',2]]],
['time','Time, Please!','b','a',1,2,[['da',4],['casha',1]],[['da',8],['casha',1]]],
['batch','Bad Batch','b','s',2,2,[['hga',6]],[['hga',9]]],
['stone','Stone Floor','b','p',1,2,[['sd',2]],[['sd',3]]],
['opener','Bottle Opener','b','a',1,2,[['d',8],['rt',2]],[['d',12],['rt',2]]],
['cellar','Down the Cellar','b','s',1,2,[['b',6],['dw',2]],[['b',9],['dw',2]]],
['interest','Interest','b','s',1,2,[['tab2',1]],[['tab2',1]],{c2:0}],
['apron','Thick Apron','b','p',1,2,[['pw','b',4]],[['pw','b',6]]],
['bolt','Bolt the Doors','b','p',2,3,[['pw','keep',1]],[['pw','keep',1]],{c2:1}],
['pipe','Burst Pipe','b','s',2,3,[['hga',12]],[['hga',17]],{x:1}],
['chuck','Chuck Them Out','b','a',3,3,[['d',34],['wk',2]],[['d',44],['wk',2]]],
['worse','Hair of the Dog','b','s',1,3,[['hg2',1]],[['hg2',1]],{x:1,c2:0}],
['dray','Dray Horse','b','a',2,3,[['db',2]],[['db',3]]],
['happy','Happy Hour','b','p',2,3,[['pw','e',1]],[['pw','e',1]],{c2:1}],
['tap','Golden Tap','b','p',2,3,[['pw','hga',3]],[['pw','hga',4]]],
['nuts','Dry Roasted','n','a',1,1,[['dr',5,3]],[['dr',6,3]]],
['crisps','Bag of Crisps','n','s',0,1,[['b',4]],[['b',7]]],
['dart','Dart','n','a',0,1,[['d',6]],[['d',9]]],
['pie','Pork Pie','n','s',1,1,[['hl',5]],[['hl',8]],{x:1}],
['mat','Beer Mats','n','s',1,1,[['b',4,2]],[['b',6,2]]],
['stool','Bar Stool','n','a',2,1,[['da',8],['b',8]],[['da',11],['b',11]]],
['wink','Cheeky Wink','n','s',0,1,[['rt',2]],[['rta',2]]],
['change','Loose Change','n','a',1,1,[['d',9],['gold',5]],[['d',13],['gold',8]],{x:1}],
['round','Round on the House','n','s',1,2,[['dw',3]],[['dw',4]]],
['stout','Pint of Stout','n','s',1,2,[['hl',6],['tp',2]],[['hl',9],['tp',2]],{x:1}],
['egg','Pickled Egg','n','s',1,2,[['hga',3],['wka',1]],[['hga',4],['wka',2]]],
['cat','Release the Cat','n','a',2,2,[['dr',6,5]],[['dr',8,5]]],
['coffee','Black Coffee','n','s',0,2,[['e',2]],[['e',3]],{x:1}],
['wrestle','Arm Wrestle','n','a',1,2,[['d',7],['st',1]],[['d',9],['st',2]],{x:1}],
['juke','Tune on the Jukebox','n','p',1,2,[['pw','dw',1]],[['pw','dw',1]],{c2:0}],
['sing','Sing-Song','n','p',2,3,[['pw','st',1]],[['pw','st',2]]],
['english','Full English','n','s',2,3,[['hl',10],['b',12]],[['hl',14],['b',16]],{x:1}],
['lucky','Winner Stays On','n','a',1,3,[['d',12],['feast',3]],[['d',16],['feast',4]],{x:1}],
['bell','Ring the Bell','n','s',2,3,[['wka',3],['rta',3]],[['wka',3],['rta',3]],{x:1,c2:1}],
['photo','Photo on the Wall','n','s',0,3,[['dw',2],['e',1]],[['dw',3],['e',1]],{x:1}],
// these two get into your deck when you'd rather they didn't
['empty','Empty Glass','j','j',9,9,[],[]],
['sore','Sore Head','j','j',9,9,[['end',2]],[['end',2]]]];
export const CARDS=Object.fromEntries(C.map(([id,n,w,ty,c,r,e,u,o={}])=>[id,{id,n,w,ty,c,r,e,u,...o}]));
export const REAL=C.filter(q=>q[2]!=='j').map(q=>q[0]);
export const eff=c=>c.u?CARDS[c.id].u:CARDS[c.id].e;
export const cost=c=>c.u&&CARDS[c.id].c2!=null?CARDS[c.id].c2:CARDS[c.id].c;
export const name=c=>CARDS[c.id].n+(c.u?'+':'');
const PW={ch:n=>`Every turn, get ${n} Chalk.`,tw:()=>'Your first attack each turn happens twice.',ab:n=>`When you play an attack, gain ${n} Block.`,taba:n=>`Every turn, add ${n} to everyone's Tab.`,b:n=>`Every turn, gain ${n} Block.`,keep:()=>'Your Block stays from turn to turn.',e:n=>`Every turn, ${n} more pint.`,hga:n=>`Every turn, everyone gets ${n} Hangover.`,dw:n=>`Every turn, draw ${n} more card.`,st:n=>`Every turn, gain ${n} Strength.`};
const x2=t=>t>1?` ${t===2?'twice':t+' times'}`:'';
// f: a number changed by what's going on in the fight (Strength, Chalk and so on)
export function text(c,f=(k,n)=>n){const D=CARDS[c.id],o=[];if(c.id==='empty')return'Can\'t be played. Just in the way.';if(c.id==='sore')return'Can\'t be played. Lose 2 health if it\'s in your hand when your turn ends.';for(const[k,n,t=1]of eff(c)){const a=f('d',n,k==='dc'?2:t),b=f('b',n);o.push(({d:()=>`Deal ${a} damage${x2(t)}.`,da:()=>`Deal ${a} damage to everyone${x2(t)}.`,dr:()=>`Deal ${a} damage to somebody at random, ${t} times.`,b:()=>`Gain ${b} Block${x2(t)}.`,dw:()=>`Draw ${n} card${n>1?'s':''}.`,e:()=>`Get ${n} pint${n>1?'s':''}.`,st:()=>`Gain ${n} Strength.`,sd:()=>`Gain ${n} Steady.`,ch:()=>`Get ${n} Chalk.`,tp:()=>`Get Tipsy for ${n} turns.`,hl:()=>`Heal ${n}.`,wk:()=>`Give them ${n} Wobbly.`,wka:()=>`Everyone gets ${n} Wobbly.`,rt:()=>`Give them ${n} Rattled.`,rta:()=>`Everyone gets ${n} Rattled.`,hg:()=>`Give them ${n} Hangover.`,hga:()=>`Everyone gets ${n} Hangover.`,tab:()=>`Put ${n} on their Tab.`,tab2:()=>'Double their Tab.',hg2:()=>'Double their Hangover.',cash:()=>'They pay their whole Tab.',casha:()=>'Everyone pays their whole Tab.',self:()=>`Lose ${n} health.`,kb:()=>'Your Block stays for next turn.',db:()=>`Deal damage equal to ${n===1?'':n===2?'double ':'three times '}your Block.`,dc:()=>`Deal ${a} damage for every card played this turn, this one included.`,tw:()=>'Your next attack happens twice.',gold:()=>`Get £${n}.`,feast:()=>`If this finishes them, your most health goes up ${n}.`,pw:()=>PW[n](t),end:()=>''})[k]())}if(D.i)o.push('Always in your first hand.');if(D.x)o.push('One use a fight.');return o.join(' ')}
// words that need explaining
export const WORDS={Block:'Block stops damage. It goes at the start of your next turn.',Strength:'Every hit does that much more damage.',Steady:'Every time you gain Block, gain that much more.',Chalk:'Your next attack does that much more damage, then it\'s used up.',Tipsy:'Your attacks do a quarter more damage, but you gain a quarter less Block.',Wobbly:'Does a quarter less damage. Wears off by 1 a turn.',Rattled:'Takes half as much damage again. Wears off by 1 a turn.',Hangover:'Loses that much health every turn, then it goes down by 1.',Tab:'What they owe. Nothing happens until they have to pay it.'};
export const one=c=>eff(c).some(([k])=>/^(d|wk|rt|hg|tab|tab2|hg2|cash|db|dc|feast)$/.test(k));
export const DECK={h:['break','break','break','break','cushion','cushion','cushion','cushion','chalk','screw'],b:['towel','towel','towel','towel','bartop','bartop','bartop','bartop','ontab','settle']};
export const HERO={h:{n:'The Hustler',hp:72,ch:'cube',d:'Chalk up, then hit hard and often.'},b:{n:'The Barman',hp:80,ch:'towelc',d:'Tough. Runs up their Tab, then calls it in.'}};
// ---------- charms: name, what it does, rarity (0 start, 1 usual, 2 boss)
export const CHARMS={cube:['Lucky Cube','Start each fight with 6 Chalk.',0],towelc:['Old Bar Towel','Start each fight with 8 Block.',0],eight:['Eight Ball','Start each fight with 1 Strength.',1],clover:['Four-Leaf Clover','Pick from 4 cards after a fight, not 3.',1],half:['Half Pint','Heal 5 after every fight.',1],brass:['Brass Bell','1 more pint on your first turn.',1],folded:['Folded Mat','Start each fight with 1 Steady.',1],jar:['Tip Jar','£12 more after every fight.',1],flight:['Golden Flight','Every third attack in a turn does 6 damage to everyone.',1],boot:['Steel Toe Cap','Your first attack each turn does 4 more damage.',1],slip:['Slippers','End your turn with no Block, and gain 6.',1],key:['Cellar Key','Draw 2 more cards on your first turn.',1],clock:['Stopped Clock','Every third turn, 1 more pint.',1],ham:['Ham Sandwich','Your most health goes up 12.',1],umb:['Cocktail Umbrella','Everyone starts with 1 Rattled.',1],snack:['Bowl of Nuts','Everyone starts with 1 Wobbly.',1],wallet:['Fat Wallet','Get £90 now.',1],tenner:['Lucky Tenner','Shops are a quarter cheaper.',1],pickle:['Pickle Jar','Everyone starts with 4 Hangover.',1],slate:['The Slate','Everyone starts with 7 on their Tab.',1],paper:['Paperweight','Up to 8 Block stays for next turn.',1],shoe:['Horseshoe','Once, instead of losing, get back a third of your health.',1],spoon:['Greasy Spoon','Resting heals 15 more.',1],token:['Jukebox Token','Playing a power draws a card.',1],crown:['Crown Cap','1 more pint every turn.',2]};
// ---------- the baddies. mv: each move is a list of things, in the order they come up; s: how big they're drawn
export const FOES={
rat:{n:'Bar Rat',hp:[13,17],s:.62,mv:[[['d',3,2]],[['d',6]],[['d',4],['rt',1]]]},
slop:{n:'The Slops',hp:[25,29],s:.80,mv:[[['d',7]],[['wk',1]],[['d',5],['j','empty',1]]]},
mimic:{n:'Barrel Biter',hp:[42,48],s:1.0,mv:[[['d',11]],[['b',8],['st',2]],[['d',5,2]]]},
board:{n:'Bullseye',hp:[68,74],s:1.05,tough:1,mv:[[['d',4,3]],[['st',1],['b',9]],[['d',14]],[['rt',1],['d',6]]]},
bouncer:{n:'The Bouncer',hp:[128,128],s:1.6,boss:1,say:'Not tonight, lads.',mv:[[['b',11],['st',1]],[['d',15]],[['rt',1],['wk',1]],[['d',7,2]]],half:[['st',1],['b',12]]},
gull:{n:'Chip Thief',hp:[26,30],s:.80,mv:[[['d',7],['steal',8]],[['d',3,3]],[['b',8],['st',1]]]},
crab:{n:'Nipper',hp:[34,39],s:.85,mv:[[['b',9],['d',6]],[['d',12]],[['d',7],['wk',1]]]},
pasty:{n:'Angry Pie',hp:[46,52],s:.95,mv:[[['d',8],['hg',2]],[['st',2]],[['d',13]]]},
fruit:{n:'One-Armed Bandit',hp:[104,112],s:1.25,tough:1,rnd:1,mv:[[['d',5,3]],[['d',18]],[['b',15],['st',1]],[['j','empty',1],['d',10]]]},
land:{n:'The Landlord',hp:[174,174],s:1.6,boss:1,say:'You\'re barred.',mv:[[['j','sore',1],['d',12]],[['d',6,3]],[['b',16],['st',2]],[['d',21]],[['rt',1],['wk',1]]],half:[['heal',15],['st',1]]},
ghost:{n:'Ghost Pint',hp:[42,48],s:.95,mv:[[['d',11],['wk',1]],[['b',11],['rt',1]],[['d',15]]]},
bat:{n:'Cellar Bat',hp:[29,34],s:.72,mv:[[['d',5,2],['heal',5]],[['d',10]],[['d',4,3]]]},
spider:{n:'Webster',hp:[56,63],s:1.0,mv:[[['wk',1],['j','sore',1]],[['d',7,2]],[['d',17]],[['b',10],['st',1]]]},
juke:{n:'The Jukebox',hp:[142,150],s:1.25,tough:1,mv:[[['st',2]],[['d',6,3]],[['b',16],['wk',1]],[['d',23]]]},
last:{n:'Last Orders',hp:[255,255],s:1.6,boss:1,say:'Drink up now, please.',mv:[[['d',8,2]],[['b',18],['st',2]],[['d',20]],[['rt',1],['hg',3]],[['d',32]]],half:[['st',2],['b',20]]}};
export const AREAS=[{n:'The Town',boss:'bouncer',tough:[['board']],easy:[['rat','rat'],['slop'],['mimic']],hard:[['mimic','rat'],['slop','slop'],['rat','rat','rat'],['slop','rat','rat']]},{n:'The Backstreets',boss:'land',tough:[['fruit']],easy:[['gull','gull'],['crab','rat'],['pasty']],hard:[['crab','gull'],['pasty','crab'],['gull','gull','gull'],['pasty','slop','rat']]},{n:'The Old Cellars',boss:'last',tough:[['juke']],easy:[['ghost','bat'],['bat','bat'],['spider']],hard:[['spider','bat'],['ghost','ghost'],['bat','bat','bat'],['spider','ghost']]}];
export const PUBS=['The Dog and Duck','The Crooked Cue','The Black Ball','The Tipsy Goose','The Red Triangle','The Foggy Cat','The Lazy Badger','The Nine Bells','The Corner Pocket','The Old Crate','The Stuffed Fox','The Wobbly Stool','The Pickled Egg','The Rusty Tap','The Chalk and Cheese','The Slippery Step','The Blue Lamp','The Last Bus'];
// ---------- odd happenings
export const HAPPEN=[
{id:'well',n:'The Wishing Well',t:'Somebody has turned the old well in the beer garden into a wishing well. It smells of lager.',o:[['Throw in £35. Get a charm',[['gold',-35],['charm']],r=>r.gold>=35],['Fish out what\'s there. Get £25, lose 5 health',[['gold',25],['hp',-5]]],['Leave it be',[]]]},
{id:'deal',n:'A Dodgy Dealer',t:'"Fell off the back of a lorry," says a man in a long coat. He won\'t say which lorry.',o:[['Take a rare card. Lose 9 health',[['hp',-9],['rare']]],['Buy a mystery box for £40',[['gold',-40],['charm']],r=>r.gold>=40],['Walk on by',[]]]},
{id:'arm',n:'Arm Wrestling',t:'A very large arm is waiting at the corner table. There seems to be a person on the end of it.',o:[['Give it a go. Half a chance of £70, or lose 10 health',[['bet',70,10]]],['Buy it a drink for £15. Heal 14',[['gold',-15],['hp',14]],r=>r.gold>=15],['Back away slowly',[]]]},
{id:'old',n:'The Old Regular',t:'He has sat on the same stool since 1974, and he has opinions about your game.',o:[['Listen. Improve a card',[['up']]],['Ask him to be honest. Get rid of a card',[['cut']]]]},
{id:'mic',n:'Open Mic Night',t:'The microphone is free. So is the tambourine.',o:[['Take the mic. Most health up 7',[['mx',7]]],['Take the tambourine. Heal 22',[['hp',22]]]]},
{id:'kebab',n:'The Kebab Van',t:'The van is still open. Nobody can remember it ever being shut.',o:[['Something sensible for £25. Heal 28',[['gold',-25],['hp',28]],r=>r.gold>=25],['The special. Most health up 10, but you get a Sore Head',[['mx',10],['add','sore']]],['Not tonight',[]]]},
{id:'lockin',n:'A Lock-In',t:'The curtains are drawn, the door is bolted, and somebody has found the good glasses.',o:[['Stay. Get £60 and an Empty Glass',[['gold',60],['add','empty']]],['Help wash up. Heal 12',[['hp',12]]]]},
{id:'quiz',n:'Quiz Night',t:'You know the last answer. It\'s "Belgium". It is always "Belgium".',o:[['Take the prize. Pick a good card',[['good']]],['Take the cash. Get £45',[['gold',45]]]]}];
// ---------- new things turn up the more pubs you've been to, over all your crawls
export const PACKS=[[8,['spin','interest','cat'],'flight'],[18,['treble','time','wrestle'],'slate'],[30,['two','worse','english'],'paper'],[45,['crowd','dray','lucky'],'token'],[62,['golden','tap','bell'],'shoe'],[82,['shark','bolt','photo'],'crown']];
export const LEVELS=[['Half','The usual'],['Pint','Baddies have a tenth more health'],['Strong Pint','Tough ones and bosses hit harder too'],['Double','You start with less health too'],['Treble','Everybody hits harder too'],['Top Shelf','All of that, and a Sore Head in your deck']];
