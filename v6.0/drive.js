// How a car drives. Nothing in here knows about tracks, pictures or this game, so any future game can use it.
//
// It is a real car model with the edges filed off: two tyres (front and back) that push harder the more they slip, up to a point, and then
// let go gently; weight that takes a moment to move forwards, backwards and sideways; an engine that pulls through four gears; and a
// handbrake. On top is a quiet helping hand that turns the front wheels into a slide, so anybody can hold one for as long as they like.
//
//   const c = car(def)                      a new car. Read c.x c.z c.a (which way it points) c.v ...; set them to place it
//   (steer into the slide to tighten it, out to open it up; hold it out and the car swings over into a slide the other way)
//   drive(c, {st,th,br,hb}, seconds, road)  one small step (1/120 s is good). st: -1 left to 1 right, th and br: 0 to 1, hb: handbrake
//   road = {grip, drag, top, pull, ev}      all optional. ev(name, how much): 'up' 'down' gear changes, 'lift' off the throttle at high revs
//
// Sizes: `size` is how far apart the axles FEEL. Everything scales from it and from `top`, so toy cars and full-size cars both work.
export const BASE={size:.047,top:.350,grip:.94,pull:.64,brake:1.12,heavy:.42,steer:.70,loose:.46,turn:1,gears:[.37,.59,.81,1.04],shift:.16,roll:1};
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,S=Math.sin,C=Math.cos,at=Math.atan2,AB=Math.abs,PI=Math.PI;
export const angle=d=>{d%=2*PI;return d>PI?d-2*PI:d<-PI?d+2*PI:d};
// sideways push for a slip angle: climbs quickly, peaks at about 12 degrees, then fades to 84%
export const tyre=s=>S(1.38*Math.atan(10.5*s));
// how hard the engine pulls at these revs (0 to 1.1): weak at the bottom, fat in the middle, falling away at the red line
export const torque=r=>r<.18?.62+r*1.1:r<.62?.82+.18*S((r-.18)/.44*PI/2):r<1?1-.34*((r-.62)/.38)**2:Math.max(0,.66-(r-1)*7);
export function car(def={}){return{def:{...BASE,...def},x:0,z:0,a:0,vx:0,vz:0,w:0,v:0,vl:0,st:0,wheel:0,slip:0,slide:0,gear:0,rev:.12,cut:0,th:0,px:0,pv:0,rl:0,rv:0,ax:0,ay:0,spinT:0,roll:0,held:0}}
export function drive(c,q,h,road={}){const D=c.def,gr=(road.grip??1)*D.grip,top=D.top*(road.top??1),G=D.gears,ev=road.ev;
 // ---- hands and feet. A key is on or off; a wheel is not
 const want=cl(q.st||0,-1,1),back=want===0||want*c.st<0;c.st+=cl(want-c.st,-1,1)*(1-Math.exp(-h*(q.quick?18:back?13:8.5)));if(AB(c.st)<.002)c.st=0;const th=cl(q.th||0,0,1);c.th+=(th-c.th)*(1-Math.exp(-h*14));
 const fx=C(c.a),fz=-S(c.a);let u=c.vx*fx+c.vz*fz,y=c.vx*fz-c.vz*fx; // u forwards, y to the left
 const v=Math.hypot(u,y),L=D.size*.5,go=AB(u)+top*.045,be=v>top*.05?at(y,AB(u)+top*.02):0;
 // ---- the handbrake lets the back go; it comes back to you over about a third of a second
 const hb=!!q.hb&&v>top*.20;if(hb&&c.slide<.12&&(AB(c.st)>.12||AB(be)>.06))c.dir=c.st>0||c.st===0&&be>0?1:-1;const k0=hb&&(c.dir||0)!==0?1:0,pow=c.th>.6&&AB(be)>.16&&c.slide>.05?.0:1;c.slide=cl(c.slide+(k0?h/.13:-h/(pow?.30:.62)),0,1);if(c.slide<=0)c.dir=0;
 // change of direction in one slide into the next: swing the other way and the slide follows
 if(c.slide>.2&&c.dir&&be*c.dir<-.10)c.dir=-c.dir;const s=c.slide*c.slide*(3-2*c.slide),into=s>0?cl(c.st*(c.dir||0),-1,1):0;
 // ---- engine and gearbox
 const ug=Math.max(0,u)/D.top;let r=ug/G[c.gear];if(c.cut>0){c.cut-=h}else if(r>.955&&c.gear<G.length-1&&c.th>.2){c.gear++;c.cut=D.shift;ev?.('up',c.rev);r=ug/G[c.gear]}else if(c.gear>0&&ug/G[c.gear-1]<(c.th>.5?.74:.60)){c.gear--;c.cut=D.shift*.6;ev?.('down',c.rev);r=ug/G[c.gear]}
 const wspin=s*.16*c.th+(v<top*.16?c.th*.34*(1-v/(top*.16)):0),rt=cl(Math.max(.12,r+wspin)+(c.cut>0&&c.up===false?.12:0),.10,1.06);c.rev+=(rt-c.rev)*(1-Math.exp(-h*(c.cut>0?11:20)));if(c.lth>.6&&th<.2&&c.rev>.62)ev?.('lift',c.rev);c.lth=th;
 const g1=G[0]/G[c.gear],eng=c.cut>0?0:c.th*D.pull*torque(cl(r,0,1.05))*(.30+.70*Math.sqrt(g1))*(road.pull??1)*(1-.62*AB(c.st)**2*cl((v/top-.62)/.25,0,1)*(1-c.slide)); // hard over, it eases off for you
 // ---- weight. It arrives late, which is what makes a car feel heavy
 c.ax+=((c.fl||0)-c.ax)*(1-Math.exp(-h*8));c.ay+=((c.ff||0)-c.ay)*(1-Math.exp(-h*9));const sh=cl(c.ax/D.pull*.115,-.17,.13),Nf=.5-sh,Nr=.5+sh;
 // ---- which way the front wheels point: your hands, plus the helping hand
 const lock=D.steer*D.turn*mix(1,.80,cl(v/top,0,1)),help=mix(.30*cl((AB(be)-.05)*8,0,1),1,s);let dl=-c.st*lock*mix(1,.80,s)+help*cl(be+c.w*L/go*s,-.85,.85);dl=cl(dl,-.80,.80);c.wheel+=(dl-c.wheel)*(1-Math.exp(-h*22));
 // ---- tyres
 const br=q.br&&u>0?D.brake*cl(q.br===true?1:q.br,0,1):0,mr=gr*Nr,mf=gr*Nf,use=cl((eng+br*.35)/(mr*1.55),0,.86),sf=at(y+c.w*L,go)-c.wheel,sr=at(y-c.w*L,go);const Ff=-mf*1.04*tyre(sf)*(br?.86:1),Fr=-mr*1.10*tyre(sr)*Math.sqrt(1-use*use)*mix(1,D.loose,s);
 // ---- everything that speeds you up or slows you down
 const drag=(road.drag||0)*u+.055*D.pull*Math.sign(u)*cl(AB(u)*40,0,1)+.36*D.pull*(u/top)*AB(u/top),over=u>top?(u-top)*3.2:0;let al=eng-drag-over-(hb?.20*(1-s)*D.grip*Math.sign(u)*cl(AB(u)*30,0,1):0)-Ff*S(c.wheel)*.55;if(!th&&!q.br)al-=.16*D.pull*Math.sign(u)*cl(AB(u)*30,0,1);if(br)al-=br*gr*.92;else if(q.br&&u<=.01)al-=u>-top*.34?D.pull*.55:0;
 let ay=Ff*C(c.wheel)+Fr;c.fl=al;c.ff=ay;
 // in a slide the tyres are past caring about angles. What is left is a pull towards the inside of the corner, which you make stronger or
 // weaker with the wheel, and a speed that settles a bit under flat out for as long as your foot is down
 if(s>0&&v>top*.12){const cb=C(be),sb=S(be),dn=-c.dir,b=cl(AB(be)/.34,.25,1),n=mix(-al*sb+ay*cb,dn*gr*b*(.60+(into>0?.36:.66)*into),s),hold=top*mix(.84,.74,cl(into,0,1)),tn=mix(al*cb+ay*sb,(c.th*(hold-v)*(v<hold?1.5:1.1)-(1-c.th)*.42*gr)-br*gr*.7,s);al=tn*cb-n*sb;ay=tn*sb+n*cb;c.ff=n;c.fl=mix(c.fl,tn,s)}
 // ---- turning. In a slide the nose is eased towards the angle you ask for, while the whole car goes round with the corner
 const I=D.heavy*D.size*D.size;let W=(Ff*C(c.wheel)*L-Fr*L)/I;W-=c.w*(1.2+.3*(1-s));if(s>0&&v>top*.12){const round=(ay*C(be)-al*S(be))/Math.max(v,top*.25),tb=c.dir*(.52+(into>0?.28:.66)*into)*cl(v/(top*.55),.45,1),ww=round-(tb-be)*5.2;W=mix(W,(ww-c.w)*11,s*.92)}else{const lim=.30;if(AB(be)>lim)W+=(be-Math.sign(be)*lim)*60*cl(v/top,0,1)}
 c.w=cl(c.w+W*h,-9,9);if(v<top*.10){const roll=u*Math.tan(c.wheel)/D.size;c.w+=(roll-c.w)*(1-Math.exp(-h*18))}
 // ---- move
 u+=al*h;y+=ay*h;if(v<top*.10)y*=Math.exp(-h*14);if(!c.th&&!q.br&&AB(u)<top*.012)u*=Math.exp(-h*12);c.vx=fx*u+fz*y;c.vz=fz*u-fx*y;c.a+=c.w*h;c.x+=c.vx*h;c.z+=c.vz*h;c.v=u;c.vl=-y;c.slip=be;c.held=s>.5&&AB(be)>.20?c.held+h:s<.1?0:c.held;
 // ---- the body on its springs, for drawing: nose up and down, leaning out of corners
 const K=150,Z=13;c.pv+=(-K*c.px-Z*c.pv+c.ax/D.pull*8.6*D.roll)*h;c.px+=c.pv*h;c.rv+=(-K*c.rl-Z*c.rv+c.ay/D.grip*12.5*D.roll)*h;c.rl+=c.rv*h;c.roll+=u*h;return c}
