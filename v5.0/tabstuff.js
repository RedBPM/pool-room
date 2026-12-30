// The Tab: what everything is. w, d, h: how big. s: places on top where something can be put [x,y,z,how much room]. b: the solid parts
// [x,y,z,width,height,depth], left out if it is just one box.
export const PROPS={
 side:{w:.7,d:.42,h:.74,s:[[0,.74,0,.28]],b:[[0,.72,0,.7,.05,.42],[-.31,.35,0,.05,.7,.36],[.31,.35,0,.05,.7,.36]]},
 sideb:{w:1.6,d:.5,h:.92,s:[[-.5,.92,0,.32],[.05,.92,0,.32],[.55,.92,0,.32]]},
 cabinet:{w:1.1,d:.46,h:1.9,s:[[-.25,.92,.04,.2],[.25,.92,.04,.2]],b:[[0,.45,0,1.1,.9,.46],[0,1.42,-.19,1.1,1.0,.06],[-.53,1.42,0,.05,1.0,.42],[.53,1.42,0,.05,1.0,.42],[0,1.88,0,1.1,.06,.46]]},
 book:{w:1.3,d:.36,h:2.2},shelf:{w:1.3,d:.44,h:1.8,s:[[-.35,.62,0,.24],[.3,.62,0,.24],[-.1,1.22,0,.26]],b:[[-.63,.9,0,.05,1.8,.44],[.63,.9,0,.05,1.8,.44],[0,.10,0,1.25,.05,.44],[0,.60,0,1.25,.04,.44],[0,1.20,0,1.25,.04,.44],[0,1.78,0,1.25,.04,.44]]},
 fire:{w:1.7,d:.42,h:1.24,s:[[-.55,1.24,0,.17],[.55,1.24,0,.17],[0,1.24,0,.17]]},plant:{w:.5,d:.5,h:1.5,b:[[0,.25,0,.42,.5,.42]]},stand:{w:.5,d:.5,h:1.9,b:[[0,.9,0,.12,1.8,.12],[0,.04,0,.46,.08,.46]]},
 plinth:{w:.52,d:.52,h:1.02,s:[[0,1.02,0,.24]]},desk:{w:1.5,d:.72,h:.80,s:[[-.45,.80,0,.32],[.42,.80,-.05,.32]],b:[[0,.775,0,1.5,.05,.72],[-.55,.38,0,.38,.75,.64],[.55,.38,0,.38,.75,.64]]},
 tableL:{w:2.9,d:1.1,h:.82,s:[[-1.0,.82,0,.45],[0,.82,0,.5],[1.0,.82,0,.45]],b:[[0,.795,0,2.9,.05,1.1],[-1.3,.38,-.42,.1,.77,.1],[1.3,.38,-.42,.1,.77,.1],[-1.3,.38,.42,.1,.77,.1],[1.3,.38,.42,.1,.77,.1]]},
 tableS:{w:1.4,d:1.0,h:.82,s:[[-.3,.82,0,.4],[.35,.82,.1,.3]],b:[[0,.795,0,1.4,.05,1.0],[-.6,.38,-.4,.09,.77,.09],[.6,.38,-.4,.09,.77,.09],[-.6,.38,.4,.09,.77,.09],[.6,.38,.4,.09,.77,.09]]},
 low:{w:1.1,d:.6,h:.42,s:[[0,.42,0,.3]]},sofa:{w:2.0,d:.86,h:.86,b:[[0,.22,.03,2.0,.44,.8],[0,.6,-.34,2.0,.52,.18],[-.92,.34,.03,.16,.62,.8],[.92,.34,.03,.16,.62,.8]]},arm:{w:.9,d:.84,h:.92,b:[[0,.22,.03,.9,.44,.78],[0,.62,-.33,.9,.6,.18],[-.38,.34,.03,.14,.62,.78],[.38,.34,.03,.14,.62,.78]]},
 chair:{w:.44,d:.44,h:.96,b:[[0,.44,0,.44,.06,.44],[0,.72,-.20,.42,.5,.04],[-.19,.21,-.19,.04,.42,.04],[.19,.21,-.19,.04,.42,.04],[-.19,.21,.19,.04,.42,.04],[.19,.21,.19,.04,.42,.04]]},
 bench:{w:1.5,d:.42,h:.46,s:[[0,.46,0,.22]],b:[[0,.43,0,1.5,.06,.42],[-.6,.2,0,.08,.4,.36],[.6,.2,0,.08,.4,.36]]},bed:{w:1.7,d:2.15,h:1.2,b:[[0,.42,.04,1.6,.28,2.0],[0,.6,-1.02,1.7,1.2,.08],[0,.36,1.03,1.7,.72,.07]]},ward:{w:1.3,d:.6,h:2.1},
 counter:{w:1.6,d:.62,h:.92,s:[[-.4,.92,0,.3],[.4,.92,0,.3]]},stove:{w:.9,d:.66,h:.94,s:[[0,.94,0,.3]]},sink:{w:.9,d:.56,h:.90},island:{w:2.0,d:.95,h:.94,s:[[-.6,.94,0,.42],[.1,.94,0,.42],[.7,.94,0,.3]]},tub:{w:1.75,d:.8,h:.62},
 crates:{w:1.0,d:.8,h:1.1,s:[[-.2,.62,0,.26]],b:[[-.18,.31,0,.62,.62,.62],[.32,.21,.12,.40,.42,.40]]},barrel:{w:.7,d:.7,h:.95,s:[[0,.95,0,.3]]},sheet:{w:1.0,d:.9,h:1.15},pillar:{w:.62,d:.62,h:5}};
// n: name, c: small, mid, heavy or huge, v: worth between, m: how heavy, s: size, f: how easily it breaks (1 is a vase), b: solid parts
// measured from the middle of the bottom. fl: stands on the floor (2: only there)
export const LOOT={
 vase:{n:'Vase',c:'small',v:[850,2300],m:1.1,s:[.26,.42,.26],f:1},teapot:{n:'Silver teapot',c:'small',v:[700,1850],m:1.2,s:[.30,.22,.20],f:.25},candle:{n:'Candlestick',c:'small',v:[500,1300],m:1.3,s:[.16,.40,.16],f:.15},
 watch:{n:'Carriage clock',c:'small',v:[1000,2450],m:1.3,s:[.18,.26,.14],f:.6},music:{n:'Music box',c:'small',v:[1300,3000],m:1.2,s:[.26,.18,.20],f:.55},whisky:{n:'Old whiskey',c:'small',v:[650,1850],m:1.1,s:[.11,.32,.11],f:.95},
 skull:{n:'Crystal skull',c:'small',v:[1850,3750],m:1.6,s:[.20,.24,.26],f:.8},duckie:{n:'Pickled something',c:'small',v:[450,1100],m:1.0,s:[.18,.28,.18],f:.9},trophy:{n:'Trophy',c:'small',v:[800,2100],m:1.6,s:[.28,.38,.18],f:.2},
 lampT:{n:'Stained glass lamp',c:'mid',v:[2300,4900],m:2.4,s:[.42,.56,.42],f:.9},type:{n:'Typewriter',c:'mid',v:[1600,3450],m:3.6,s:[.42,.26,.36],f:.25},gram:{n:'Gramophone',c:'mid',v:[3000,5900],m:4.0,s:[.46,.74,.52],f:.55,b:[[0,.12,0,.42,.24,.42],[0,.50,-.02,.40,.44,.40]]},
 bust:{n:'Marble bust',c:'mid',v:[3450,6600],m:6.0,s:[.40,.62,.30],f:.5},crate:{n:'Crate of whiskey',c:'mid',v:[3600,6500],m:6.0,s:[.54,.38,.40],f:.8,fl:1},paint:{n:'Old master',c:'mid',v:[3000,7050],m:2.8,s:[1.05,.85,.09],f:.45,fl:2},
 globe:{n:'Globe',c:'mid',v:[2600,5200],m:3.4,s:[.58,1.0,.58],f:.45,fl:2,b:[[0,.10,0,.44,.20,.44],[0,.66,0,.50,.56,.50]]},fox:{n:'Stuffed badger',c:'mid',v:[1750,4050],m:3.2,s:[.34,.46,.72],f:.1,fl:1},till:{n:'Brass till',c:'mid',v:[2750,5350],m:5.8,s:[.46,.46,.42],f:.2,fl:1},
 clock:{n:'Grandfather clock',c:'heavy',v:[9350,16150],m:10.5,s:[.56,2.05,.38],f:.55,fl:2},harp:{n:'Harp',c:'heavy',v:[11050,17850],m:9.0,s:[.80,1.70,.36],f:.65,fl:2,b:[[0,.09,0,.62,.18,.36],[-.30,.86,0,.12,1.5,.16],[.10,1.55,0,.72,.16,.14],[.26,.80,0,.14,1.3,.24]]},chest:{n:'Treasure chest',c:'heavy',v:[7650,12750],m:11.5,s:[1.0,.62,.60],f:.1,fl:2},
 bear:{n:'Stuffed bear',c:'heavy',v:[8500,14450],m:10.0,s:[.86,1.9,.70],f:.08,fl:2},armour:{n:'Suit of armour',c:'heavy',v:[8500,14000],m:10.5,s:[.72,1.85,.50],f:.2,fl:2},
 piano:{n:'Piano',c:'huge',v:[20400,32300],m:17.5,s:[1.50,1.24,.68],f:.4,fl:2},pool:{n:'Pool table',c:'huge',v:[25500,39100],m:18.5,s:[2.20,.86,1.24],f:.22,fl:2,b:[[0,.72,0,2.2,.28,1.24],[-.9,.29,-.42,.18,.58,.18],[.9,.29,-.42,.18,.58,.18],[-.9,.29,.42,.18,.58,.18],[.9,.29,.42,.18,.58,.18]]},
 soul:{n:'Bottled spirit',c:'small',v:[2900,6500],m:1.0,s:[.22,.34,.22],f:.35,no:1},head:{n:'Head',c:'small',v:[0,0],m:2.2,s:[.34,.36,.34],f:0,no:1},gear:{n:'',c:'small',v:[0,0],m:1.4,s:[.34,.16,.22],f:0,no:1},
 nade:{n:'Grenade',c:'small',v:[0,0],m:.8,s:[.12,.12,.12],f:0,no:1,ball:1}};
// the shop. k: up is a permanent improvement for whoever buys it, the rest go in your pockets
export const UPS={hp:{n:'Hardy',d:'20 more health',c:6500,i:'heart'},stam:{n:'Second wind',d:'More puff for running',c:2500,i:'lungs'},speed:{n:'Quick feet',d:'Run faster',c:6500,i:'boot'},str:{n:'Strong arm',d:'Lift heavier things',c:7000,i:'arm'},reach:{n:'Long reach',d:'Grab from further away',c:6000,i:'hand'},jump:{n:'Spring heels',d:'One more jump in the air',c:9500,i:'spring'}};
export const GEAR={
 cue:{n:'Snapped cue',d:'Quick, light hits',c:4500,k:'melee',dmg:26,t:.50,r:2.0,hold:.12},pan:{n:'Frying pan',d:'A good solid dunt',c:9000,k:'melee',dmg:48,t:.72,r:1.8,stun:.8,hold:.16},hammer:{n:'Sledgehammer',d:'Slow. Worth waiting for',c:18000,k:'melee',dmg:115,t:1.25,r:2.1,stun:1.8,hold:.42},
 pistol:{n:'Pistol',d:'Eight shots',c:21000,k:'gun',dmg:42,mag:8,t:.24,sp:.9,pel:1,snd:'pistol'},shotgun:{n:'Shotgun',d:'Five shells',c:39000,k:'gun',dmg:26,mag:5,t:.85,sp:4.2,pel:9,snd:'shotgun'},tranq:{n:'Sleepy darts',d:'Six darts. Knocks them out for a while',c:15000,k:'gun',dmg:6,mag:6,t:.8,sp:.2,pel:1,sleep:13,snd:'tranq'},
 ammo:{n:'Box of ammo',d:'Fills every gun you’re carrying',c:4500,k:'use'},
 nade:{n:'Grenade',d:'Hurts everything near it, loot too',c:3000,k:'throw',n_:3},stun:{n:'Flash bang',d:'Stuns whatever’s near it',c:3000,k:'throw',n_:3},shock:{n:'Shockwave',d:'Throws everything back',c:2500,k:'throw',n_:3},mine:{n:'Mine',d:'Goes off when something treads on it',c:3500,k:'mine',n_:2},
 balloon:{n:'Balloons',d:'Tie them to loot to make it light',c:14000,k:'charm',n_:4},wrap:{n:'Bubble wrap',d:'Loot can’t be broken for a while',c:16000,k:'charm',n_:4},
 medS:{n:'Plasters',d:'25 health',c:3000,k:'med',hp:25},medM:{n:'First aid kit',d:'50 health',c:6000,k:'med',hp:50},medL:{n:'Hot whiskey',d:'All of your health',c:10500,k:'med',hp:200}};
export const money=n=>'£'+Math.round(n).toLocaleString('en-GB');
