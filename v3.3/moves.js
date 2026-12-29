// Everything a body does when it isn't playing a shot: how it rests, how it fidgets, how it carries a cue, and the emotes.
// A move is f(c,u,d): c is the body it is happening to, u is how many seconds in, d how long it lasts. It asks for things and the body blends them in.
//  c.b  body:  x y z lean roll yaw(chest) turn(hips) hop        c.n  head: nod(+down) tilt turn
//  c.f  face:  br(both brows) bl bR (one each) bi(cross) op(mouth) jaw(tilt of the lid) ex(look in the eyes) lx lz(where the eyes go)
//  c.ft feet:  [left,right] of x y z rx rz                      c.sh how far each shoulder is lifted
//  c.H(hand, 'palm'|'tip'|'wrist', point, fingers point, palm faces, shape, extra)   sideways is always "outwards", so a move works on either side
const S=Math.sin,C=Math.cos,PI=Math.PI,ab=Math.abs,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hump=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x));
// keys: [time, value, time, value...] eased between
const key=(x,...k)=>{if(x<=k[0])return k[1];for(let i=2;i<k.length;i+=2)if(x<k[i])return mix(k[i-1],k[i+1],ss(k[i-2],k[i],x));return k[k.length-1]};

// ---------- how the arms rest when nothing is happening. Held for a while, then changed for another
export const REST={
 loose:{w:3,f(c){}},
 hip:{w:2,f(c){const j=c.m;c.H(j,'wrist',c.at(j,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'flat',{p:[1,.35,-.05]});c.b.roll=c.sd(j)*.03}},
 hips:{w:1.4,both:1,f(c){for(const j of[0,1])c.H(j,'wrist',c.at(j,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'flat',{p:[1,.35,-.05]})}},
 pocket:{w:2.4,f(c){const j=c.m;c.H(j,'wrist',c.R(j,.085,-.055,.045),[-.16,-.16,-1],[-1,.2,0],'pocket',{p:[.75,.75,0]})}},
 pockets:{w:2.4,both:1,f(c){for(const j of[0,1])c.H(j,'wrist',c.R(j,.085,-.055,.045),[-.16,-.16,-1],[-1,.2,0],'pocket',{p:[.75,.75,0]});c.sh[0]=c.sh[1]=.018}},
 fold:{w:2.2,both:1,f(c){c.H(0,'wrist',c.at(0,.20,-.56,.745),[-1,.10,.16],[-.1,1,0],'flat',{p:[.75,.0,-.7]});c.H(1,'wrist',c.at(1,.16,-.60,.690),[-1,.24,.10],[0,1,.1],'flat',{p:[.75,.0,-.7]});c.b.lean=-.03}},
 behind:{w:1.5,both:1,f(c){for(const j of[0,1])c.H(j,'wrist',c.at(j,.36,.66,.56+j*.03),[-1,.1,-.25],[0,1,0],'rest',{p:[1,.4,.1]});c.b.lean=-.02}},
 clasp:{w:1.6,both:1,f(c){for(const j of[0,1])c.H(j,'wrist',c.at(j,.30,-.60,.52),[-.72,-.45,-.55],[-.35,.9,0],'cup',{p:[1,.35,-.3]})}},
};
// sitting on a bench or a stool, and lying back in the recliner
export const RSIT={
 laps:{w:3,f(c){}},
 clasped:{w:2,f(c){for(const j of[0,1])c.H(j,'wrist',c.at(j,.30,-.74,.60),[-.75,-.6,-.15],[-.3,.3,-.8],'cup',{p:[1,.3,-.4]})}},
 forward:{w:1.7,f(c){c.b.lean=.26;for(const j of[0,1])c.H(j,'wrist',c.R(j,.13,-.62,.17),[-.62,-.75,-.1],[-.5,.1,-.7],'cup',{p:[1,.2,-.6]});c.n.x=-.16}},
 fold:{w:1.6,f(c){REST.fold.f(c);c.b.lean=-.05}},
 chin:{w:1.4,f(c){c.b.lean=.20;const j=c.m;c.H(j,'tip',c.hat(j,.12,-.30,1.13),[-.35,.10,1],[-.35,1,.2],'fist',{p:[.35,-.5,-1]});c.b.roll=-c.sd(j)*.05;c.n.y=c.sd(j)*.08}},
};
export const RREC={
 laps:{w:2,f(c){}},
 belly:{w:2,f(c){for(const j of[0,1])c.H(j,'palm',c.at(j,.22,-.66,.66),[-1,-.1,.1],[0,1,0],'flat',{p:[1,0,-.5]})}},
 head:{w:1.6,f(c){for(const j of[0,1])c.H(j,'palm',c.hat(j,.16,.36,1.48),[-1,.15,.25],[0,-1,0],'rest',{p:[1,.1,.5]});c.n.x=.06}},
};
// ---------- how the cue is held while waiting. g where the hand is, ax which way the tip points, b how high the butt is off the floor, or q how far down the cue the hand is
const cueH=(c,g,ax,o={})=>{c.cue={g,ax:c.D(...ax).normalize(),b:o.b??.012,q:o.q??null}};
export const RCUE={
 side:{w:3,f(c){}},
 // both hands on it, in front
 front:{w:2.4,f(c){const j=c.cu,x=c.sd(j);cueH(c,c.at(j,.10,-.66,.80),[-x*.02,-.02,1]);c.cueD=[-.75,-.65,0];c.H(c.m,'cue',c.at(j,.10,-.66,.97),[-.75,-.65,0],[-.85,-.55,0],'cue',{ax:c.cue.ax,p:[.9,.1,-.7]})}},
 // all the weight on it, one hip out
 lean:{w:1.8,f(c){const j=c.cu,x=c.sd(j);cueH(c,c.at(j,1.35,-.34,.80),[-x*.22,.02,1]);c.b.x=x*.06;c.b.roll=x*.07;c.n.y=-x*.05;const m=c.m;c.H(m,'wrist',c.at(m,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'flat',{p:[1,.35,-.05]});c.ft[m].x=.03;c.ft[m].rz=.15}},
 // over the shoulder
 shoulder:{w:1.5,tall:1,walk:1,f(c){const j=c.cu;cueH(c,c.at(j,.86,-.52,.73),[c.sd(j)*.06,.80,.62],{q:1.16});c.cueD=[-.35,-.62,.7]}},
 // chin on the top of both hands
 top:{w:1.2,f(c){const j=c.cu,x=c.sd(j);c.b.lean=.10;cueH(c,c.at(j,.04,-.78,.93),[-x*.01,.02,1]);c.cueD=[-.75,-.65,0];c.H(c.m,'cue',c.at(j,.04,-.78,1.09),[-.75,-.65,0],[-.85,-.55,0],'cue',{ax:c.cue.ax,p:[.9,.1,-.7]});c.n.x=.02}},
};

// ---------- fidgets. on: stand, sit or both. free: needs both hands. d: seconds. w: how often
const FID=(on,d,w,f,o={})=>({on,d,w,f,...o});
const scr=(u,a=.022,q=21)=>S(u*q)*a*ss(.35,.6,u);
export const FIDGET={
 leg:FID('stand',2.9,1.2,(c,u,d)=>{const j=c.m,e=hump(.0,.5,d-.7,d-.1,u);c.b.lean=.40*e;c.b.roll=c.sd(j)*.16*e;c.b.z=-.05*e;c.n.x=.20*e;c.n.z=c.sd(j)*.35*e;c.H(j,'tip',c.R(j,.23,-.02,-.40+scr(u,.035)),[-.32,-.05,-1],[-1,.05,0],'claw',{p:[.8,.6,0]});c.f.br=-.012}),
 head:FID('both',2.8,1.2,(c,u,d)=>{const j=c.m;c.H(j,'tip',c.hat(j,.27,.02+scr(u,.03),1.98),[-.72,.10,.45],[-.62,0,-.8],'claw',{p:[1,.1,-.2]});c.n.y=-c.sd(j)*.13;c.n.x=.05;c.f.bl=.05;c.f.bR=-.02;c.f.lx=-c.sd(j)*.5;c.f.lz=.35}),
 nose:FID('both',2.0,1,(c,u)=>{const j=c.m;c.H(j,'tip',c.hat(j,.02,-.50+.01*S(u*17),1.46),[-.45,.70,.52],[-.55,-.1,-.8],'point',{p:[.55,-.2,-1]});c.f.br=-.02;c.f.lid=-.14;c.n.x=.05;c.n.z=S(u*17)*.025}),
 chin:FID('both',3.6,1.2,(c,u)=>{const j=c.m,a=S(u*3.6)*.03;c.H(j,'tip',c.hat(j,.05,-.40+a*.4,1.135-ab(a)*.6),[-.30,.45,.85],[-.25,.9,-.35],'pinch',{p:[.4,-.4,-1]});c.f.bl=.055;c.f.bR=-.025;c.f.lx=-c.sd(j)*.45;c.f.lz=.35;c.n.y=c.sd(j)*.09;c.n.x=-.05}),
 ear:FID('both',2.3,.7,(c,u)=>{const j=c.m;c.H(j,'tip',c.hat(j,.375,-.02,1.545),[-1,.10,.12+.12*S(u*24)],[-.1,.2,-1],'point',{p:[1,-.2,-.5]});c.n.y=-c.sd(j)*.15;c.f[j?'bR':'bl']=-.03;c.f.lid=-.2;c.f.jaw=c.sd(j)*.05}),
 neck:FID('both',2.6,.9,(c,u)=>{c.n.y=key(u,.1,0,.7,.36,1.1,.38,1.6,-.36,2.0,-.38,2.5,0);c.f.lid=-.22*hump(.3,.6,2,2.4,u);c.f.br=-.02;c.sh[0]=c.sh[1]=.02*hump(.2,.6,2,2.4,u)}),
 rubneck:FID('both',2.9,.8,(c,u)=>{const j=c.m;c.H(j,'palm',c.hat(j,.12,.40+.02*S(u*7),1.22),[-1,.12,.10],[0,-1,.1],'cup',{p:[1,-.2,.55]});c.n.x=.17;c.n.y=S(u*2.4)*.12;c.f.lid=-.25}),
 shoulders:FID('both',2.4,.9,(c,u)=>{c.sh[0]=c.sh[1]=.035+.045*S(u*5.2-1);c.b.lean=-.03*C(u*5.2);c.n.x=-.05;c.f.lid=-.1}),
 sigh:FID('both',2.7,1,(c,u)=>{const a=key(u,0,0,.9,1,1.2,1,1.9,-.5,2.6,0);c.sh[0]=c.sh[1]=.05*a;c.b.lean=-.045*a;c.n.x=-.10*a;c.f.op=.14*hump(1.15,1.4,1.8,2.3,u);c.f.br=.02*a}),
 yawn:FID('both',3.6,.8,(c,u)=>{const j=c.m,a=hump(.2,1.0,2.3,3.1,u);c.f.op=.88*a;c.f.lid=-.45*a;c.f.low=.3*a;c.f.br=.05*a;c.n.x=-.20*a;c.b.lean=-.06*a;c.sh[0]=c.sh[1]=.04*a;if(u>.7)c.H(j,'palm',c.hat(j,.05,-.64,1.40),[-.42,-.05,.9],[-.05,1,-.15],'flat',{p:[.7,-.2,-1],q:hump(.7,1.2,2.2,2.8,u)})}),
 stretch:FID('both',3.4,.7,(c,u)=>{const a=hump(.1,.9,2.2,3.1,u);for(const j of[0,1])c.H(j,'wrist',c.at(j,1.25,.10,1.52),[.30,.15,1],[-.6,-.7,0],'fist',{p:[1,.4,0],q:a});c.b.lean=-.12*a;c.n.x=-.16*a;c.f.lid=-.42*a;c.f.op=.30*a;c.b.z=.02*a},{tall:1,free:1}),
 watch:FID('both',2.5,.9,(c,u)=>{const j=c.m;c.H(j,'wrist',c.at(j,.02,-.66,.84),[-1,-.05,.10],[-.05,.35,-1],'fist',{p:[.9,-.1,-.5]});c.n.x=.24;c.n.z=c.sd(j)*-.05;c.f.lz=-.8;c.f.bl=.04*ss(.9,1.2,u);c.f.bR=.04*ss(.9,1.2,u)}),
 nails:FID('both',3.2,.8,(c,u)=>{const j=c.m;c.H(j,'wrist',c.at(j,.42,-.72,.78),[-.45,-.12,.9],[-.1,1,.1],'loosefist',{p:[.8,.2,-.8]});c.n.x=.17;c.n.z=c.sd(j)*.18;c.f.lz=-.7;c.f.lx=c.sd(j)*.2;c.f.bl=.03}),
 brush:FID('both',2.4,.8,(c,u)=>{const j=c.m,a=ab(S(u*8.5));c.H(j,'tip',c.at(j,-.78,-.16-.10*a,1.03+.05*a),[-1,.30,.25],[-.2,.35,-1],'flat',{p:[.4,-.7,-.5]});c.n.z=-c.sd(j)*.55;c.n.x=.16;c.f.lz=-.6;c.f.br=-.015}),
 hitch:FID('stand',1.9,.9,(c,u)=>{const a=ab(S(cl(u-.4,0,1.2)*5.3));for(const j of[0,1])c.H(j,'wrist',c.at(j,.86,-.28,.55+.05*a),[-.25,-.3,-1],[-1,0,0],'loosefist',{p:[1,.4,0]});c.b.hop=.03*a;c.b.roll=.05*S(u*5.3);c.n.x=.14}),
 bum:FID('stand',2.3,.35,(c,u)=>{const j=c.m;c.H(j,'tip',c.R(j,.01,.20,-.10+scr(u,.04)),[-.35,-.15,-1],[0,-1,0],'claw',{p:[1,.5,.3]});c.b.lean=.06;c.b.roll=-c.sd(j)*.05;c.f.lx=-c.sd(j)*.9;c.f.br=.03}),
 heels:FID('stand',3.0,1,(c,u,d)=>{const a=S(u*2*PI/1.5)*hump(0,.3,d-.4,d,u);c.b.y=-a*.05;c.b.z=ab(a)*.02;for(const f of c.ft){f.rx=a*.26;f.z=a>0?0:.0}c.b.lean=a*.03;c.f.lz=.3}),
 tapfoot:FID('stand',3.6,1.1,(c,u)=>{const f=c.ft[c.m];f.y=-.05;f.rx=-.30*ab(S(u*7.2));c.b.x=-c.sd(c.m)*.04;c.n.x=.03*S(u*7.2)},{beat:1}),
 scuff:FID('stand',2.8,.8,(c,u)=>{const f=c.ft[c.m],a=S(u*4.5);f.y=-.10-.11*a;f.x=.02;f.rx=.25;f.z=.035;c.b.x=-c.sd(c.m)*.06;c.n.x=.26;c.f.lz=-.8}),
 round:FID('both',3.6,1.3,(c,u)=>{const x=c.sd(c.m);c.n.z=x*key(u,.1,0,.7,.75,1.5,.75,2.2,-.5,2.9,-.5,3.5,0);c.n.x=-.06*hump(.4,.9,2.6,3.3,u);c.b.yaw=c.n.z*.16;c.f.lx=c.n.z*.5;c.f.br=.02*hump(.5,.8,1.4,1.8,u)}),
 up:FID('both',2.8,.8,(c,u)=>{const a=hump(.1,.7,2,2.7,u);c.n.x=-.34*a;c.n.z=.22*S(u*1.8)*a;c.f.lz=.8*a;c.f.op=.09*a;c.f.br=.045*a}),
 fly:FID('both',3.6,.45,(c,u)=>{const x=S(u*4.1)+.5*S(u*7.3),z=S(u*3.3+1);c.f.lx=x*.7;c.f.lz=z*.5;c.n.z=x*.16;c.n.x=-z*.10;c.f.bl=.04;c.f.bR=.04*S(u*3);if(u>1.9){const j=c.m,a=S((u-1.9)*13);c.H(j,'wrist',c.hat(j,.30+.22*a,-.72,1.62),[-.35+.5*a,-.2,.9],[-.8,-.1,0],'flat',{p:[1,.2,-.5],q:hump(1.9,2.2,3.0,3.5,u)})}}),
 rub:FID('both',2.2,.8,(c,u)=>{const a=S(u*13)*.05;c.H(0,'palm',c.at(0,-.02,-.70+a,.80),[-.12,-.75,.62],[-1,0,0],'flat',{p:[1,.1,-.5]});c.H(1,'palm',c.at(1,-.02,-.70-a,.80),[-.12,-.75,.62],[-1,0,0],'flat',{p:[1,.1,-.5]});c.f.br=.03;c.b.lean=.05},{free:1}),
 knuckles:FID('both',2.3,.6,(c,u)=>{const a=hump(.6,.9,1.4,1.7,u);for(const j of[0,1])c.H(j,'wrist',c.at(j,.40,-.74-.10*a,.80),[-1,-.10,.15],[-.1,-1,.1],'cup',{p:[1,.1,-.3]});c.sh[0]=c.sh[1]=.03*a;c.n.y=.08*a;c.f.lid=-.2*a},{free:1}),
 collar:FID('both',2.1,.8,(c,u)=>{const j=c.m,a=S(u*9)*.02;c.H(j,'tip',c.at(j,.16,-.36,1.02+a),[-.55,.75,.35],[-.4,.8,-.4],'pinch',{p:[.8,-.1,-.7]});c.n.x=-.12;c.n.y=c.sd(j)*.1*S(u*4.5);c.f.op=.05}),
 smirk:FID('both',2.2,1.4,(c,u)=>{const x=c.sd(c.m),a=hump(.05,.3,1.6,2.1,u);c.f.jaw=x*.10*a;c.f.op=.07*a;c.f[x>0?'bR':'bl']=.075*a;c.f[x>0?'bl':'bR']=-.02*a;c.n.y=x*.07*a}),
 frown:FID('both',2.0,1,(c,u)=>{const a=hump(.05,.3,1.5,1.9,u);c.f.br=-.045*a;c.f.bi=-.16*a;c.f.lid=-.14*a;c.n.x=.05*a}),
 brows:FID('both',1.3,1.3,(c,u)=>{const a=hump(.02,.12,.28,.4,u)+hump(.5,.6,.78,.95,u);c.f.br=.085*a;c.f.lid=.12*a;c.n.x=-.04*a}),
 wrists:FID('both',2.2,.6,(c,u)=>{const j=c.m;c.H(j,'wrist',c.at(j,1.12,-.40,.70),[.3*S(u*11),-.8,.35*C(u*11)],[-.6,0,-.8],'open',{p:[.8,.6,-.3]});c.n.x=.08}),
 // with a cue in the hand
 sight:FID('cue',3.2,1.2,(c,u,d)=>{const j=c.cu,x=c.sd(j),a=hump(0,.6,d-.8,d-.1,u),p=c.hat(j,.12,-.62,1.60);c.cue={g:c.at(j,.62,-.70,1.16).lerp(p,.35),ax:c.D(-x*.10,-1,.10).normalize(),b:0,q:1.02,k:a};c.cueD=[-1,0,.1];c.f[j?'bl':'bR']=-.05;c.f[j?'lid1':'lid2']=-.45*a;c.n.x=.03;c.n.y=x*.12*a},{tall:1}),
 tapcue:FID('cue',1.9,1.1,(c,u)=>{c.cueB=.055*Math.max(0,S(u*10))*hump(.1,.2,1.3,1.4,u);c.n.x=.05*S(u*10)}),
 polish:FID('cue',3.4,1,(c,u)=>{const j=c.m,a=S(u*5.5);c.polish=.12+.15*a;c.n.x=.10;c.n.z=c.sd(c.cu)*.30;c.f.lz=-.3}),
 roll:FID('cue',2.8,.9,(c,u)=>{c.cueSpin=S(u*6)*.7;c.n.z=c.sd(c.cu)*.22;c.n.x=.10}),
 tipck:FID('cue',2.8,1.1,(c,u,d)=>{const j=c.cu,x=c.sd(j),a=hump(0,.55,d-.8,d-.1,u);c.cue={g:c.at(j,.55,-.74,.86),ax:c.D(-x*.25,-.42,.85).normalize(),b:0,q:.62,k:a};c.cueD=[-.85,-.35,.05];c.n.x=-.02;c.n.z=c.sd(j)*.12;c.f.lz=.25;c.f.bl=.03;c.f.bR=-.02}),
 // sitting down
 knee:FID('sit',3.4,1.6,(c,u)=>{const j=c.m,o=c.shape('lap');for(let k=0;k<4;k++)o[k*4]+=.42*Math.max(0,S(u*13-k*.9));c.H(j,'palm',c.R(j,.17,-.44,.15),[-.12,-1,-.12],[0,-.05,-1],o,{p:[1,.3,.1]});c.f.lx=.3*S(u*.8)}),
 slap:FID('sit',2.6,.9,(c,u)=>{for(const j of[0,1])c.H(j,'palm',c.R(j,.17,-.42,.16+.07*ab(S(u*8+j*PI/2))),[-.1,-1,-.12],[0,-.05,-1],'flat',{p:[1,.3,.1]});c.n.x=.05*S(u*8)},{beat:1}),
 bounce:FID('sit',4.2,1.3,(c,u,d)=>{const f=c.ft[c.m],a=ab(S(u*11))*hump(0,.3,d-.4,d,u);f.rx=.26*a;f.z=.035*a}),
 sknee:FID('sit',2.5,1,(c,u)=>{const j=c.m;c.H(j,'tip',c.R(j,.16,-.50,.10+scr(u,.03)),[-.25,-.7,-.7],[-.2,.4,-.9],'claw',{p:[1,.3,.1]});c.n.x=.24;c.n.z=c.sd(j)*.2;c.f.lz=-.7}),
 swing:FID('sit',3.8,.9,(c,u,d)=>{const a=hump(0,.4,d-.5,d,u);c.ft[0].y=-.10*S(u*4)*a;c.ft[1].y=.10*S(u*4)*a;c.ft[0].z=c.ft[1].z=.04*a},{stool:1}),
 ankles:FID('sit',6,1,(c,u,d)=>{const a=hump(0,.6,d-.8,d,u);c.ft[0].x=-.17*a;c.ft[1].x=-.17*a;c.ft[0].y=-.10*a;c.ft[0].z=.07*a;c.ft[0].rz=.35*a;c.b.lean=-.05*a}),
 slump:FID('sit',5,.8,(c,u,d)=>{const a=hump(0,.8,d-1,d,u);c.b.lean=-.13*a;c.b.y=-.06*a;c.n.x=.10*a;c.f.lid=-.12*a}),
};

// ---------- emotes. The first eight have been there from the start and keep their names
const both=[0,1];
const wag=(c,u)=>{};
export const EMOTES=[
 // hello
 {k:'wave',n:'Wave',i:'👋',c:0,d:2.8,f(c,u){const j=c.m,a=S(u*8.2)*.42+.34;c.H(j,'wrist',c.at(j,1.16+.36*S(a),-.18,.84+.27*C(a)),[S(a*1.2),-.05,C(a*1.2)],[0,-1,.05],'flat',{p:[.8,.1,-.75]});c.b.roll=-c.sd(j)*.05;c.f.br=.05*hump(.05,.2,.6,1,u);c.f.op=.22+.08*S(u*8);c.n.y=-c.sd(j)*.08;c.f.ex='happy'}},
 {k:'five',n:'High five',i:'🙌',c:0,d:7,pair:1,f(c,u,d){five(c,u,d,0)}},
 {k:'bump',n:'Fist bump',i:'🤜',c:0,d:7,pair:1,f(c,u,d){five(c,u,d,1)}},
 {k:'cheers',n:'Cheers',i:'🍺',c:0,d:3.6,f(c,u){const j=c.m,m=ss(1.2,1.65,u)*(1-ss(3.0,3.35,u));c.drink(j,m);c.f.op=.34*m;c.n.x=-.10*m;c.f.ex='happy'}},
 {k:'bow',n:'Take a bow',i:'🎩',c:0,d:3.2,f(c,u){const a=key(u,.1,0,.9,1,1.8,1,2.7,0),j=c.m;c.b.lean=.72*a;c.b.y=.10*a;c.n.x=.22*a;c.H(j,'palm',c.at(j,-.10,-.56,.74),[-1,.1,.05],[0,1,0],'flat',{p:[1,-.1,-.6],q:ss(0,.5,u)*(1-ss(2.4,3,u))});c.H(1-j,'wrist',c.at(1-j,1.35,.55,.72),[.6,.75,.1],[0,-.2,1],'open',{p:[.6,.4,-.3],q:a});c.ft[j].y=.13*a;c.f.lid=-.25*a}},
 {k:'salute',n:'Salute',i:'🫡',c:0,d:2.8,f(c,u){const j=c.m,a=key(u,0,0,.32,1,2.0,1,2.25,0);c.H(j,'tip',c.hat(j,.27,-.27,1.86),[-.86,-.05,.42],[-.25,-.55,-.8],'salute',{p:[1,-.15,.1],q:a});c.b.lean=-.05*a;c.sh[0]=c.sh[1]=.02;c.n.x=-.05;c.ft[0].x=c.ft[1].x=-.05*a;c.f.br=.03}},
 {k:'point',n:'You!',i:'🫵',c:0,d:2.4,f(c,u){const j=c.m,a=key(u,0,-.25,.25,1.15,.4,1);c.H(j,'wrist',c.at(j,.42,-.52-.42*a,.92),[-.12,-1,.06],[-.9,0,-.45],'point',{p:[.8,.3,-.7]});c.b.lean=.10*a;c.n.y=c.sd(j)*.10;c.f[j?'bR':'bl']=.07;c.f.op=.16;c.f.jaw=c.sd(j)*.07}},
 {k:'come',n:'Come here',i:'🤗',c:0,d:3,f(c,u){const j=c.m,a=.5+.5*S(u*8);c.H(j,'wrist',c.at(j,.85,-.78+.12*a,.86+.05*a),[-.1,-1+.9*a,.35+.75*a],[0,.3,1-.9*a],mixS(c,'flat','cup',a),{p:[.8,.3,-.8]});c.n.x=-.10*a;c.f.br=.05*a;c.b.lean=-.05*a;c.f.op=.14*a}},
 {k:'call',n:'Call me',i:'🤙',c:0,d:2.8,f(c,u){const j=c.m;c.H(j,'wrist',c.hat(j,.55,-.20,1.36),[-.25,-.62,-.55],[-1,.1,.1],'phone',{p:[.8,-.1,-.8]});c.n.y=c.sd(j)*.12;c.f.op=.10*ab(S(u*9));c.f.bl=.05;c.f.lx=c.sd(j)*.3}},
 // well done
 {k:'thumbs',n:'Good shot',i:'👍',c:1,d:2.4,f(c,u){const j=c.m,a=key(u,0,0,.3,1.12,.45,1);c.H(j,'wrist',c.at(j,.70,-.42-.30*a,.90+.025*ab(S(u*7))),[-.45,-.90,.05],[-.88,.45,0],'thumb',{p:[.8,.2,-.7]});c.n.x=.10*S(u*7)*(u<1.4);c.f.br=.03;c.f.jaw=c.sd(j)*.06;c.f.op=.10;c.f.ex='happy'}},
 {k:'clap',n:'Clap',i:'👏',c:1,d:2.8,f(c,u){clap(c,ab(S(u*9.5)));c.f.op=.18;c.f.ex='happy';c.n.x=.03*S(u*19)}},
 {k:'slow',n:'Slow clap',i:'😒',c:1,d:4.2,f(c,u){const a=Math.pow(ab(S(u*PI/1.05)),.7);clap(c,a);c.f.ex='half';c.f.bl=.05;c.f.jaw=.06;c.n.x=.06;c.n.y=.08}},
 {k:'pump',n:'Get in!',i:'✊',c:1,d:2.4,f(c,u){const a=ab(S(u*6.2));c.H(c.m,'wrist',c.at(c.m,1.08,-.34,.94+.40*a),[-.1,-.1,1],[-.2,1,0],'fist',{p:[1,.2,-.8]});c.H(1-c.m,'wrist',c.at(1-c.m,.96,-.42,.74),[-.3,-.8,.5],[-1,0,0],'fist',{p:[1,.3,-.6]});c.b.hop=ab(S(u*6.2))*.05;c.f.op=.45+.35*a;c.f.br=.03;c.n.x=-.08*a}},
 {k:'jump',n:'Jump for joy',i:'🤩',c:1,d:2.6,tall:1,f(c,u){const p=(u%1.05)/1.05,a=p<.28?0:S((p-.28)/.72*PI),q=p<.28?S(p/.28*PI):0;c.b.hop=.24*a;c.b.z=-.12*q;c.b.lean=.10*q-.05*a;for(const j of both)c.H(j,'wrist',c.at(j,1.10+.30*a,-.15,.70+.72*a),[.25,-.1,1],[0,-1,0],a>.3?'spread':'fist',{p:[1,.2,-.6]});for(const f of c.ft){f.z=.0;f.rx=.55*a;f.y=.10*a}c.f.op=.4+.5*a;c.f.ex='wide';c.f.br=.05*a}},
 {k:'flex',n:'Muscles',i:'💪',c:1,d:3.2,f(c,u){const j=c.m,a=ss(.2,.7,u),p=.5+.5*S(u*6.5);c.H(j,'wrist',c.at(j,1.36,-.16,1.24),[-.55,-.05,.75+.25*p],[-1,0,-.4],'fist',{p:[1,.05,-.75]});c.H(1-j,'wrist',c.at(1-j,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'fist',{p:[1,.35,-.05]});c.n.z=c.sd(j)*.55*a;c.f.lx=c.sd(j)*.4;c.b.roll=-c.sd(j)*.05;c.f.bl=c.f.bR=.055*p;c.f.jaw=c.sd(j)*.06;c.sh[j]=.04*p}},
 {k:'chef',n:'Chef\'s kiss',i:'🤌',c:1,d:2.5,f(c,u){const j=c.m,a=key(u,0,0,.4,0,1.0,0,1.25,1,2.1,1);if(a<.03)c.H(j,'tip',c.hat(j,.0,-.49,1.35),[-.5,.72,.48],[-.2,.6,-.7],'pinch',{p:[.6,-.1,-1]});else c.H(j,'wrist',c.hat(j,.12,-.78,1.36).lerp(c.at(j,1.0,-.90,1.02),a),[.12,-.5,.75],[-.3,.55,.6],a>.35?'spread':'pinch',{p:[.8,.1,-.9]});c.f.lid=-.42*(1-a);c.n.x=.10*(1-a)-.12*a;c.f.op=.10*a;c.f.br=.05*a}},
 {k:'ok',n:'Perfect',i:'👌',c:1,d:2.3,f(c,u){const j=c.m;c.H(j,'wrist',c.at(j,.72,-.66,.98+.02*S(u*8)),[.05,-.15,1],[-.12,-1,0],'ok',{p:[.8,.2,-.8]});c.f[j?'lid2':'lid1']=-.62*hump(.7,.8,1.15,1.3,u);c.f[j?'bR':'bl']=-.05*hump(.7,.8,1.15,1.3,u);c.f.br=.03;c.f.jaw=c.sd(j)*.07;c.f.op=.09}},
 {k:'horns',n:'Rock on',i:'🤘',c:1,d:2.8,f(c,u){const j=c.m,a=ab(S(u*7));c.H(j,'wrist',c.at(j,1.08,-.38,1.08+.10*a),[.05,-.18,1],[-.1,-1,0],'horns',{p:[1,.2,-.7]});c.n.x=.16*S(u*14);c.f.op=.42;c.f.bi=-.12;c.b.lean=.05*a}},
 {k:'peace',n:'Peace',i:'✌️',c:1,d:2.4,f(c,u){const j=c.m;c.H(j,'wrist',c.at(j,.78,-.62,1.02),[.18,-.10,1],[0,-1,0],'peace',{p:[.8,.2,-.8]});c.n.y=-c.sd(j)*.15;c.f.op=.13;c.f.ex='happy';c.b.roll=-c.sd(j)*.05}},
 // daft
 {k:'laugh',n:'Belly laugh',i:'🤣',c:2,d:3.6,f(c,u,d){const e=hump(0,.3,d-.6,d,u),h=S(u*17);c.b.lean=(.16+.20*S(u*2.4)+.035*h)*e;c.b.z=.012*h*e;c.f.op=(.62+.22*h)*e;c.f.lid=-.40*e;c.f.low=.35*e;c.n.x=-.16*S(u*2.4)*e;c.sh[0]=c.sh[1]=.03*h*e;c.H(c.m,'palm',c.at(c.m,.18,-.62,.68+.012*h),[-1,-.05,.1],[0,1,0],'flat',{p:[1,.1,-.5]});if(u>1.9)c.H(1-c.m,'palm',c.R(1-c.m,.12,-.20,-.24+.10*ab(S(u*6))),[-.1,-.2,-1],[-.3,1,0],'flat',{p:[1,.2,-.3],q:hump(1.9,2.2,3,3.5,u)})}},
 {k:'dance',n:'Dance',i:'🕺',c:2,d:5,f(c,u){const k=S(u*2*PI);c.b.yaw=k*.22;c.b.x=k*.07;c.b.roll=k*.08;c.b.hop=ab(k)*.07;c.n.y=-k*.12;for(const j of both){const o=(k*c.sd(j)*-1+1)/2;c.H(j,'wrist',c.at(j,1.08+.36*o,-.34,.72+.55*o),[.2,-.3,.4+.8*o],[-.3,-.9,0],j===c.m&&o>.5?'point':'fist',{p:[1,.2,-.7]})}c.f.op=.12+.14*ab(S(u*6));c.f.ex='happy'}},
 {k:'twist',n:'The twist',i:'🌀',c:2,d:5,f(c,u){const k=S(u*2.2*PI);c.b.turn=k*.38;c.b.yaw=-k*.62;c.b.z=-.07-.05*S(u*1.1*PI);c.b.x=k*.05;for(const j of both){c.H(j,'wrist',c.at(j,.90,-.60-.16*k*c.sd(j),.76),[-.2,-1,.25],[-1,0,0],'fist',{p:[1,.4,-.5]});c.ft[j].rz=-k*.55;c.ft[j].rx=.16}c.n.z=-k*.10;c.f.op=.12;c.f.ex='happy'}},
 {k:'robot',n:'The robot',i:'🤖',c:2,d:5.6,f(c,u){const q=Math.floor(u/.7),f=cl((u%.7)/.16),e=f*f*(3-2*f),P=[[1,0],[0,1],[1,1],[0,0],[1,0],[0,1],[1,1],[0,0]],g=(i,j)=>mix(P[(i+7)%8][j],P[i%8][j],e);for(const j of both){const a=g(q,j);c.H(j,'wrist',c.at(j,1.12,-.62+.06*a,.52+.52*a),[0,-1+a,-.0+2*a-1+.001],[-1,0,0],'flat',{p:[.6,.9,-.4]})}const z=[.6,-.6,0,.5,-.5,0,.4,0];c.n.z=mix(z[(q+7)%8],z[q%8],e);c.b.turn=c.n.z*-.25;c.b.lean=.05*(1-e);c.f.ex='wide';c.stiff=1}},
 {k:'disco',n:'Disco',i:'🪩',c:2,d:5,tall:1,f(c,u){const p=(u*1.05)%2,a=p<1?ss(.05,.35,p):1-ss(.05,.35,p-1),j=c.m;c.H(j,'wrist',c.at(j,-.55,-.62,.55).lerp(c.at(j,1.42,-.34,1.40),a),[mix(-.6,.55,a),-.3,mix(-.8,1,a)],[-.2,-1,.1],'point',{p:[1,.3,-.4]});c.H(1-j,'wrist',c.at(1-j,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'flat',{p:[1,.35,-.05]});c.b.x=c.sd(j)*.10*(a-.5)*2;c.b.roll=c.sd(j)*.10*(a-.5)*2;c.n.z=c.sd(j)*mix(-.25,.45,a);c.n.x=mix(.12,-.18,a);c.f.jaw=.05;c.f.ex='half'}},
 {k:'chicken',n:'Chicken',i:'🐔',c:2,d:4.4,f(c,u){const a=ab(S(u*10)),h=S(u*10);for(const j of both)c.H(j,'wrist',c.at(j,.98,-.16,.86),[-.75,-.3,-.35],[0,.3,-1],'fist',{p:[1,.12,.25+1.1*a]});c.n.y=0;c.f.lz=0;c.nk=.10*h;c.n.x=.10*h;c.b.lean=.16;c.b.z=-.06-.03*a;c.b.turn=.25*S(u*2.5);c.ft[0].z=.10*Math.max(0,S(u*5));c.ft[1].z=.10*Math.max(0,-S(u*5));c.f.op=.32*Math.max(0,h);c.f.ex='wide'}},
 {k:'head',n:'Headbang',i:'🎸',c:2,d:3.6,f(c,u){const a=S(u*13);c.n.x=.18+.36*a;c.b.lean=.22+.08*a;c.b.z=-.05;const j=c.m;c.H(j,'wrist',c.at(j,1.10,-.55,.98),[0,-.25,1],[-.1,-1,0],'horns',{p:[1,.2,-.7]});c.f.op=.35;c.f.lid=-.35;c.ft[0].x=c.ft[1].x=.05}},
 {k:'guitar',n:'Air guitar',i:'🎶',c:2,d:5,f(c,u){const j=c.m,o=1-j,a=S(u*15),b=ab(S(u*3.4));c.H(j,'palm',c.at(j,.16,-.66,.60+.10*a),[-.75,-.35,-.35-.3*a],[0,.9,-.2],'pinch',{p:[1,.4,.2]});c.H(o,'wrist',c.at(o,1.15,-.66,.86+.05*S(u*4.2)),[-.35,-.3,.85],[-.2,1,.1],'cup',{p:[.7,.6,-.8]});c.b.lean=-.12-.10*S(u*1.7);c.b.roll=c.sd(o)*.10;c.n.x=.10*S(u*15)-.05;c.b.z=-.05*b;c.ft[o].x=.07;c.f.lid=-.40;c.f.op=.35+.25*S(u*3.1);c.f.bi=-.12;if(c.cu!=null){c.cue={g:c.at(c.cu,.95,-.66,.82),ax:c.D(c.sd(c.cu),-.18,.42).normalize(),b:0,q:.60,k:1};c.cueD=[-.1,-.35,.9]}}},
 {k:'drums',n:'Ba-dum tss',i:'🥁',c:2,d:2.7,f(c,u){const hit=(t)=>Math.exp(-Math.pow((u-t)/.07,2)),a=[hit(.55)+hit(1.05)*1,hit(.80)+hit(1.32)];for(const j of both){const up=1-a[j===c.m?1:0],last=j===c.m&&u>1.12;c.H(j,'wrist',c.at(j,last?1.05:.45,-.76,last?.86+.16*up:.66+.18*up),[last?.2:-.3,-1,-.55+.8*up],[-.3,0,-1],'fist',{p:[1,.4,-.3]})}c.n.x=.10*(a[0]+a[1]);c.f.br=.07*ss(1.4,1.55,u);c.f.op=.22*ss(1.4,1.55,u);c.n.y=.12*ss(1.4,1.6,u);c.f.jaw=.06*ss(1.4,1.55,u)}},
 {k:'violin',n:'Tiny violin',i:'🎻',c:2,d:4,f(c,u){const j=c.m,a=S(u*4.6);c.H(1-j,'wrist',c.at(1-j,.50,-.66,.98),[-.5,-.5,.75],[-.4,.5,.75],'pinch',{p:[.8,.2,-.9]});c.H(j,'wrist',c.at(j,.30+.20*a,-.74,1.02+.03*a),[-.55,-.3,.55],[-.5,.4,-.75],'pinch',{p:[.9,.2,-.6]});c.n.y=c.sd(1-j)*.26;c.n.x=.10;c.f.br=.05;c.f.bi=.26;c.f.lid=-.30;c.b.roll=.04*a}},
 {k:'nah',n:'Na na na',i:'😝',c:2,d:3,f(c,u){for(const j of both){const o=c.shape('spread');for(let k=0;k<4;k++)o[k*4]+=.5*Math.max(0,S(u*12-k*.8));c.H(j,'wrist',c.hat(j,.55,-.10,1.40),[.40,-.08,.9],[0,-1,0],o,{p:[1,.1,-.5]})}c.n.y=.16*S(u*6);c.f.op=.42;c.f.ex='cross';c.b.lean=.10}},
 // oh dear
 {k:'shrug',n:'Shrug',i:'🤷',c:3,d:2.4,f(c,u){const a=hump(0,.35,1.7,2.2,u);for(const j of both){c.H(j,'wrist',c.at(j,1.22,-.44,.66+.15*a),[.80,-.60,.12],[.1,-.25,1],'open',{p:[.3,.6,-.8]});c.sh[j]=.075*a}c.n.y=.16*a;c.f.br=.08*a;c.f.op=.06;c.f.lid=-.05;c.n.z=S(u*5)*.10}},
 {k:'facepalm',n:'Facepalm',i:'🤦',c:3,d:2.8,f(c,u){const j=c.m;c.H(j,'palm',c.hat(j,-.02,-.47,1.66),[-.50,.10,.85],[-.12,1,-.1],'flat',{p:[.8,-.3,-1]});c.b.lean=.14;c.n.x=.24;c.n.z=S(u*3.4)*.12*ss(.6,.9,u);c.f.lid=-.45;c.f.bi=.2}},
 {k:'hands',n:'Head in hands',i:'😱',c:3,d:3,f(c,u){for(const j of both)c.H(j,'palm',c.hat(j,.36,-.10,1.70),[-.30,.15,1],[-1,0,0],'open',{p:[1,-.35,-.4]});c.f.op=.30*ss(.15,.4,u);c.f.ex='stress';c.b.lean=-.05+.22*ss(1.2,1.8,u);c.n.x=.18*ss(1.2,1.8,u);c.b.z=-.06*ss(1.2,1.8,u);c.n.z=.10*S(u*4)*ss(1.4,1.8,u)}},
 {k:'cry',n:'Boo hoo',i:'😭',c:3,d:3.6,f(c,u){const h=S(u*15);for(const j of both)c.H(j,'palm',c.hat(j,.18,-.50,1.66),[-.55,.3,.55+.2*S(u*7)],[-.1,1,.0],'fist',{p:[1,-.3,-.7]});c.b.lean=.14+.02*h;c.sh[0]=c.sh[1]=.03+.03*h;c.n.x=.18+.04*h;c.f.op=.28+.14*h;c.f.bi=.34;c.f.br=.04;c.f.lid=-.45;c.f.tears=1}},
 {k:'sulk',n:'Huff',i:'😤',c:3,d:3.6,f(c,u){REST.fold.f(c);if(c.cu!=null)c.H(c.m,'wrist',c.at(c.m,1.04,-.02,.60),[-.55,-.78,-.30],[-.75,.3,-.1],'fist',{p:[1,.35,-.05]});const a=ss(.5,.8,u);c.b.turn=.55*a;c.n.z=.55*a;c.n.x=-.16*a;c.f.lid=-.4*a;c.f.bi=-.3;c.f.br=-.03;c.sh[0]=c.sh[1]=.04;const s=hump(0,.12,.2,.32,u-1.3)+hump(0,.12,.2,.32,u-1.8);c.ft[c.m].z=.09*s;c.ft[c.m].rx=-.1*s}},
 {k:'think',n:'Hmm...',i:'🤔',c:3,d:3.6,f(c,u){FIDGET.chin.f(c,u);if(c.cu==null)c.H(1-c.m,'palm',c.at(1-c.m,-.42,-.56,.70),[-1,.1,.1],[0,1,.2],'flat',{p:[1,0,-.5]})}},
 {k:'watch',n:'Hurry up',i:'⌚',c:3,d:3,f(c,u){const j=c.m;c.H(j,'wrist',c.at(j,.02,-.66,.84),[-1,-.05,.10],[-.05,.35,-1],'fist',{p:[.9,-.1,-.5]});c.H(1-j,'tip',c.at(j,.06,-.68,.90+.05*ab(S(u*9))),[-.5,-.2,-.8],[0,.6,-.6],'point',{p:[1,.2,-.2]});c.n.x=.24*(1-ss(1.4,1.7,u));c.f.lz=-.8*(1-ss(1.4,1.7,u));c.f.bl=.06*ss(1.5,1.8,u);c.f.jaw=.05;c.f.ex='half';c.ft[j].rx=-.3*ab(S(u*8));c.ft[j].y=-.05}},
 {k:'shh',n:'Shh',i:'🤫',c:3,d:2.5,f(c,u){const j=c.m;c.H(j,'tip',c.hat(j,0,-.53,1.44),[-.12,.12,1],[-.8,.4,0],'point',{p:[.7,-.1,-1]});c.b.lean=.12;c.n.x=.03;c.f.br=.05;c.f.ex='wide';c.f.op=.03}},
 {k:'hand',n:'Talk to the hand',i:'✋',c:3,d:2.6,f(c,u){const j=c.m,a=key(u,0,0,.25,1.1,.4,1);c.H(j,'wrist',c.at(j,.62,-.40-.55*a,.98),[0,-.05,1],[0,-1,0],'spread',{p:[.8,.3,-.8]});c.n.z=-c.sd(j)*.75*a;c.n.x=-.12;c.f.lid=-.38;c.f.br=.05;c.b.turn=-c.sd(j)*.25*a}},
 {k:'no',n:'No no no',i:'☝️',c:3,d:2.5,f(c,u){const j=c.m,a=S(u*9);c.H(j,'wrist',c.at(j,.72+.06*a,-.66,1.0),[.40*a,-.10,1],[0,-1,0],'point',{p:[.8,.2,-.8]});c.n.z=-.16*S(u*9);c.f.lid=-.22;c.f.br=.02;c.f.op=.05}},
 {k:'phew',n:'Phew',i:'😮‍💨',c:3,d:2.8,f(c,u){const j=c.m,x=key(u,.2,-.24,1.0,.34,1.2,.42);if(u<1.35)c.H(j,'palm',c.hat(j,x,-.42,1.93),[-1,.1,.1],[0,1,-.1],'flat',{p:[1,-.3,-.4]});else c.H(j,'wrist',c.at(j,1.35,-.5,.72),[.3,-.5,-.9],[-.3,.2,-.9],'open',{p:[1,.3,-.3]});c.sh[0]=c.sh[1]=.05*key(u,0,0,.8,1,1.5,1,2.0,-.5);c.f.op=.20*hump(1.3,1.5,2.0,2.5,u);c.f.lid=-.22;c.f.br=.04;c.b.lean=-.03}},
 {k:'cross',n:'Fingers crossed',i:'🤞',c:3,d:2.8,f(c,u){for(const j of both)c.H(j,'wrist',c.at(j,.74,-.60,1.0+.02*S(u*9)),[0,-.1,1],[0,-1,0],'crossed',{p:[.8,.2,-.8]});c.f.lid=-.42;c.f.low=.2;c.f.bi=.22;c.sh[0]=c.sh[1]=.05;c.n.x=-.06}},
 {k:'pray',n:'Please!',i:'🙏',c:3,d:3,f(c,u){const a=.02*S(u*10);for(const j of both)c.H(j,'palm',c.at(j,-.03,-.76,.93+a),[-.10,-.25,1],[-1,0,0],'prayer',{p:[1,.1,-.6]});c.b.lean=.10;c.b.z=-.06;c.f.bi=.34;c.f.br=.06;c.f.ex='sad';c.n.x=-.06;c.n.y=.08*S(u*5)}},
 {k:'nails',n:'Nervous',i:'😬',c:3,d:3.2,f(c,u){for(const j of both)c.H(j,'tip',c.hat(j,.10,-.50,1.33+.012*S(u*24+j)),[-.40,.70,.45],[-.1,.5,-.85],'loosefist',{p:[.7,-.1,-1]});c.f.ex='stress';c.f.op=.10+.05*S(u*24);c.n.x=.06;c.f.lx=.7*S(u*4.5);c.sh[0]=c.sh[1]=.05;c.b.z=-.03;c.f.bi=.26}},
];
export const CATS=['Hello','Well done','Daft','Oh dear'];
const clap=(c,a)=>{if(c.cu!=null){c.cueB=.07*a;c.H(c.m,'palm',c.R(c.m,.13,-.10,-.26-.05*(1-a)),[-.1,-.3,-1],[-1,.2,0],'flat',{p:[1,.4,-.1]});return}for(const j of both)c.H(j,'palm',c.at(j,.0+.30*a,-.76,.90),[-.12,-.72,.70],[-1,0,0],'flat',{p:[1,.1,-.6],k:40})};
const mixS=(c,a,b,k)=>{const A=c.shape(a),B=c.shape(b);return A.map((v,i)=>v+(B[i]-v)*k)};
// two people with a hand up near each other meet in the middle; nobody comes, and it droops
function five(c,u,d,fist){const j=c.m,m=c.mate();if(m){const t=m.t,w=key(t,0,0,.30,-.35,.52,1,.95,1,1.3,0),p=c.world(m.at);c.b.turn=m.turn*ss(0,.3,t)*(1-ss(1.2,1.6,t));c.b.y=0;c.b.lean=.06+m.reach*.25*w;c.reach=m.reach;
  const s=c.at(j,.95,-.55,fist?.92:1.16),g=s.clone().lerp(p,cl(w,0,1));if(w<0)g.add(c.D(0,.22*-w,.08*-w));c.H(j,fist?'fist':'palm',g,fist?m.dir:[0,0,1],fist?[0,0,-1]:m.dir,fist?'fist':'flat',{p:[.8,.2,-.8],raw:1,k:45});c.n.x=-.05;c.f.op=.3*ss(.45,.6,t);c.f.ex='happy';if(t>.52&&!c.e.hit){c.e.hit=1;c.hit(m.at,fist)}if(t>1.7)c.e.end=1;return}
 const a=1-ss(4.6,5.6,u),b=ss(4.4,5,u);c.H(j,'wrist',fist?c.at(j,.72,-.92,mix(.72,.92,a)):c.at(j,.95,mix(-.6,-.5,a),mix(.74,1.14,a)),fist?[-.1,-1,.05-.5*(1-a)]:[0,mix(-1,-.12,a),mix(.1,1,a)],fist?[0,0,-1]:[0,mix(.2,-1,a),mix(1,0,a)],fist?'fist':'flat',{p:[.8,.2,-.8]});c.f.br=.05*(1-b);c.f.op=.12*(1-b);c.n.x=.22*b;c.n.z=c.sd(j)*.2*b;c.f.lz=-.7*b;c.f.bi=.3*b;c.f.ex=b>.5?'sad':'happy';c.b.roll=-c.sd(j)*.04}
