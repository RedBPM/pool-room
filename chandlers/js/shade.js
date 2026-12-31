// The look: every surface is made of small blocks, lit by one warm sun, the sky, and the city's lamps.
export const HEAD=`precision highp float;precision highp int;precision highp sampler2DShadow;`;
export const COMMON=`
uniform vec3 sunD,sunC,skyC,skyH,gndC,fogC,fogS;uniform float night,time,shOn,lampK,fogD;uniform vec3 eye;
uniform sampler2DShadow sh0,sh1;uniform mat4 sm0,sm1;uniform vec4 shI;uniform sampler2D gmap,lmap;uniform float wsz;
uniform vec4 pl[8];uniform vec3 plc[8];uniform float mistK,homes,fires,under;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n12(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float shad(vec3 P,vec3 N){if(shOn<.5)return 1.;float nl=clamp(dot(N,sunD),0.,1.),o=1.-nl;
 vec4 a=sm0*vec4(P+N*shI.x*(1.+2.*o),1.);vec3 q=a.xyz*.5+.5;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);float r1=1.,r0=1.;
 float an=h12(gl_FragCoord.xy)*6.283;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));
 if(m<.49){float s=0.;for(int i=0;i<SHN;i++){float t=(float(i)+.5)/float(SHN),g=float(i)*2.39996;vec2 d=R*vec2(cos(g),sin(g))*sqrt(t)*shI.y;s+=texture(sh0,vec3(q.xy+d,q.z-.0006));}r0=s/float(SHN);}
 if(m>.40){vec4 b=sm1*vec4(P+N*shI.z*(1.+2.*o),1.);vec3 w=b.xyz*.5+.5;vec2 f=abs(w.xy-.5);if(max(f.x,f.y)<.495){float s=0.;for(int i=0;i<4;i++){float g=float(i)*1.5708+.6;s+=texture(sh1,vec3(w.xy+R*vec2(cos(g),sin(g))*shI.w,w.z-.0012));}r1=s*.25;}}
 return mix(r0,r1,smoothstep(.40,.48,m));}
vec3 light(vec3 P,vec3 N,vec3 c,float emi,float thr){
 vec2 g=(P.xz+N.xz*.9)/wsz+.5;vec4 G=texture(gmap,g);float gh=G.r,ht=max(P.y-gh,0.);
 float rel=clamp(ht/max(G.b,3.),0.,1.);float vis=mix(.16+.84*G.g,1.,rel*rel*.85+.15*rel);
 float ug=(P.y<gh-1.1&&P.y<-1.9||P.y<-2.4)&&P.z<150.?1.:0.,ind=smoothstep(1.2,2.2,G.a)*step(ht,G.a-.2);vis=mix(vis,min(vis,.30),ind);
 float near=mix(.62+.38*smoothstep(0.,.9,ht),1.,step(.5,N.y));vis*=near;
 float nl=dot(N,sunD);float sh=nl>-.3&&ug<.5?shad(P,N):0.;
 float d=max(nl,0.)*sh;float tr=thr*max(-nl*.5+.3,0.)*sh;
 vec3 am=mix(gndC,mix(skyH,skyC,clamp(N.y*.5+.5,0.,1.)),clamp(N.y*.6+.55,0.,1.))*vis;
 // sun bouncing off the street and the wall across the way
 am+=sunC*gndC*.55*vis*(1.-abs(N.y)*.6)*max(sunD.y,.0)*.5;
 vec3 L=am+sunC*(d+tr);L+=(1.-ug)*ind*vec3(.040,.030,.020);if(ug>.5)L=vec3(.050,.064,.056)*(.7+.3*N.y);
 vec4 lm=texture(lmap,g);float lh=ht-2.4;vec3 lq=lm.rgb*lm.rgb*lampK*exp(-lh*lh/14.);lq/=1.+max(lq.r,lq.g)*.85;L+=(1.-ug)*(1.-ind)*1.25*lq*(.45+.55*max(0.,1.-abs(N.y)*.3));
 for(int i=0;i<8;i++){vec3 D=pl[i].xyz-P;float q=dot(D,D),r=pl[i].w;if(r>0.&&q<r*r&&(ug>.5||ind>.3||G.a<.1&&false)){float l=sqrt(q);float a=1.-q/(r*r);L+=plc[i]*a*a/(1.+q*.6)*(.25+.75*max(dot(N,D/l),0.));}}
 return c*L+c*emi;}
vec3 fog(vec3 c,vec3 P){vec3 v=P-eye;float d=length(v);v/=d;if(under>.5)return mix(c,vec3(.006,.010,.009),1.-exp(-d*.035));
 if(mistK>.01){vec2 g=P.xz/wsz+.5;float gh=texture(gmap,g).r,mh=max(P.y-gh,0.);float n=n12(P.xz*.07+vec2(time*.05,time*.03))*.65+n12(P.xz*.21-time*.04)*.35;float mi=mistK*exp(-mh*(.42+.5*n))*(1.-exp(-max(d-5.,0.)*.030))*smoothstep(.12,.75,n);vec3 lm=texture(lmap,g).rgb;c=mix(c,skyH*1.5+sunC*.10+lm*lm*lampK*.30,clamp(mi,0.,.85));}
 float hk=exp(-max(P.y-4.,0.)*.018);float f=1.-exp(-pow(d*fogD,1.35)*mix(.6,1.,hk));float s=pow(max(dot(v,sunD),0.),6.);return mix(c,mix(fogC,fogS,s*.75),clamp(f,0.,.97));}
`;
// what each kind of surface looks like up close. p = where on the thing, n = which way it faces, both in its own space
export const PAT=`
const float VS=.125;
vec3 pat(vec3 p,vec3 n,float m,vec3 c,float sd,inout vec3 bn,out float emi,out float gl){
 emi=0.;gl=0.;vec3 a=abs(n);vec2 u=a.y>.6?p.xz:(a.x>.6?p.zy:p.xy);vec2 fw=fwidth(u)+1e-5;float px=max(fw.x,fw.y);
 float near=1.-smoothstep(.05,.17,px),mid=1.-smoothstep(.15,.6,px);
 vec2 v=floor(u/VS+.001),f=u/VS-v;float h=h12(v+sd*37.),h2=h12(v*1.7+sd*91.+5.);
 if(m<.5){ // plaster
  float big=n12(u*.9+sd*50.),g2=n12(u*3.1+sd*9.);float q=h12(floor(v*.5)+sd*3.);c*=mix(1.,.82+.22*h+.14*q,near*.85+.15);c*=.86+.26*big;c=mix(c,c*vec3(.80,.72,.62),smoothstep(.55,.62,g2+h*.12)*.6*mid);c=mix(c,c*1.18,smoothstep(.36,.30,g2+h*.1)*.5*mid);
  float e=(h>.80?1.:0.);vec2 up=v+vec2(0,1),dn=v-vec2(0,1);float hu=h12(up+sd*37.)>.80?1.:0.,hd=h12(dn+sd*37.)>.80?1.:0.;float ln=smoothstep(.16,.0,1.-f.y)*max(e-hu,0.)*.30-smoothstep(.16,.0,f.y)*max(e-hd,0.)*.38-smoothstep(.14,0.,1.-f.y)*max(hu-e,0.)*.22;c*=1.+ln*near;
 }else if(m<1.5){ // timber
  bool vert=false;float w=h12(vec2(floor(u.x/.1),floor(u.y/.5+h12(vec2(floor(u.x/.1),3.))*7.))+sd*13.);float w2=h12(vec2(floor(u.x/.5+h12(vec2(floor(u.y/.1),8.))*5.),floor(u.y/.1))+sd*7.);c*=mix(1.,.80+.24*w+.16*w2,.35+.65*near);
 }else if(m<2.5){ // roof tile
  float t=h12(floor(p.xz*2.)+sd*61.);c*=.80+.34*h12(vec2(sd*911.,sd*37.));c*=mix(1.,.84+.3*h,near);
 }else if(m<3.5){ // cut stone
  vec2 b=u/vec2(.6,.3);b.x+=mod(floor(b.y),2.)*.5+floor(b.y)*.13;vec2 bi=floor(b),bf=fract(b);float r=h12(bi+sd*17.);c*=mix(1.,.80+.36*r,mid);vec2 ed=min(bf,1.-bf)*vec2(.6,.3);float gr=smoothstep(.0,.035+px,min(ed.x,ed.y));c*=mix(1.,mix(.58,1.,gr),near);c*=mix(1.,.92+.16*h,near);c*=1.+(smoothstep(.10,.03,(1.-bf.y)*.3)*.13)*near*gr;
 }else if(m<4.5){ // cobbles, on steps and quays
  vec2 b=u/vec2(.36,.24);b.x+=h12(vec2(floor(b.y),1.))*3.;vec2 bi=floor(b),bf=fract(b);float r=h12(bi);c*=mix(1.,.78+.36*r,mid);vec2 ed=min(bf,1.-bf)*vec2(.36,.24);float gr=smoothstep(.0,.04+px,min(ed.x,ed.y));c*=mix(1.,mix(.6,1.,gr),near);
 }else if(m<5.5){ // cloth: stripes come from sd
  if(sd>.5){float s=step(.5,fract(u.x/.5));c=mix(c,vec3(.80,.74,.62),s);}c*=mix(1.,.92+.13*h,near);
 }else if(m<6.5){c*=.84+.30*h12(vec2(sd*77.,sd*13.));c*=mix(1.,.86+.24*h,near); // leaf
 }else if(m<7.5){ // window glass, warm at night when somebody is home
  float on=step(1.-homes,fract(sd*7.31));vec2 q=abs(fract(u/.3)-.5);vec3 sk=mix(vec3(.10,.13,.17),vec3(.23,.30,.36),h);c=sk;gl=1.;float fl=.85+.15*sin(time*1.3+sd*90.);emi=night*on*.85*fl;c=mix(c,vec3(1.,.50,.17)*(.60+.30*h),min(1.,night*on*1.2));
 }else if(m<8.5){c*=mix(1.,.86+.22*h,near);gl=.35; // iron
 }else if(m<9.5){float s=h12(vec2(floor(u.x/.1),floor(u.y/.3+h12(vec2(floor(u.x/.1),2.))*4.))+sd*3.);c*=mix(1.,.70+.45*s,.3+.7*near); // straw
 }else if(m<10.5){emi=mix(1.1,2.6,night)*(.86+.14*sin(time*9.+sd*80.)*sin(time*5.3+sd*31.)); // flame
 }else if(m<11.5){c*=mix(1.,.86+.22*h,near);c*=.92+.16*n12(u*2.+sd*30.); // rock, voxel-rough
 }else if(m>11.5){gl=0.;
 }
 float tl=near*(m<.5?.05:m>9.5&&m<10.5?0.:.07);vec3 t1=a.y>.6?vec3(1,0,0):vec3(0,1,0),t2=normalize(cross(n,t1));bn=normalize(n+(t1*(h-.5)+t2*(h2-.5))*2.*tl);
 return c;}
`;
export const BOX_VS=`${HEAD}
in vec3 position;in float axis;in vec3 iP;in vec4 iH;in vec4 iQ;in vec4 iC;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 eyeV;uniform float ortho;uniform float time,windK,fires;
#ifdef SPIN
uniform mat4 spm;uniform vec3 eyeL;
#endif
out vec3 vP,vL,vN,vC;flat out float vM,vS;
#ifndef DEPTH
flat out vec4 vQ;
#endif
vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 h=iH.xyz*32.;float m=floor(iH.w*65535./16.+.01);vec4 q=m>12.5?vec4(0.,sin(iC.a*40.),0.,cos(iC.a*40.)):normalize(iQ);vec4 qi=vec4(-q.xyz,q.w);
 
#ifdef SPIN
 vec3 e=ortho>.5?qr(qi,inverse(mat3(spm))*eyeV):qr(qi,(inverse(spm)*vec4(eyeV,1.)).xyz-iP);
#else
 vec3 e=ortho>.5?qr(qi,eyeV):qr(qi,eyeV-iP);
#endif
vec3 s=vec3(e.x<0.?-1.:1.,e.y<0.?-1.:1.,e.z<0.?-1.:1.);

 vec3 n=axis<.5?vec3(1,0,0):axis<1.5?vec3(0,1,0):vec3(0,0,1);vec3 iB=iP;
 if(m>12.5){vec4 k=iQ;float v=.028+.075*k.x,a=fract(time*v+iC.a),e=time-a/v,gu=.55+.45*sin(time*.21+iP.x*.013)*sin(time*.47+iP.z*.02);float ri=m>13.5?a*(.8+3.*k.y):a*(2.4+10.5*k.y),dr=a*(.4+a)*(.5+5.*k.z)*gu*(m>13.5?.3:1.);iB+=vec3(dr+sin(a*8.+iP.x+time*.3)*.28*a,ri,dr*.55+cos(a*6.+iP.z)*.25*a);
  float pf=mix(1.,smoothstep(-.1,.5,sin(e*(.7+k.x*1.6)+iP.x*3.)),k.w);h*=(m>13.5?1.:.74)*(.42+a*(1.+k.y))*smoothstep(0.,.06,a)*smoothstep(1.,.55,a)*pf*(m>13.5?1.:step(fract(iP.x*.317+iP.z*.171),fires));float w=iC.a*40.;q=vec4(0.,sin(w),0.,cos(w));}
 else if(m>11.5)iB.x=mod(iP.x+time*1.1+900.,1800.)-900.;
 vec3 l=(position*mix(vec3(1.),s,n))*h;
 vec3 w=iB+qr(q,l);
 if(m>5.5&&m<6.5){float k=windK*(.02+.012*sin(iP.y));w.x+=sin(time*1.7+iP.x*.35+iP.z*.21)*k*1.6;w.z+=cos(time*1.3+iP.z*.4)*k;w.y+=sin(time*2.3+iP.x+iP.z)*k*.4;}
 if(m>4.5&&m<5.5&&h.y<.031&&h.x>.2){float k=windK*.05;w.y+=sin(time*2.2+w.x*1.7+w.z*1.3)*k;}
 vP=w;vN=n*s;vL=l+qr(qi,iP);vC=iC.rgb*iC.rgb;vM=m;vS=iC.a;
 #ifdef SPIN
 w=(spm*vec4(w,1.)).xyz;vP=w;
 #endif
 // turn the normal back to the world in the fragment stage's frame
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
#ifndef DEPTH
 vQ=q;
#endif
}`;
export const BOX_FS=`${HEAD}
in vec3 vP,vL,vN,vC;flat in float vM,vS;flat in vec4 vQ;
#ifdef SPIN
uniform mat4 spm;
#endif
layout(location=0) out vec4 o;
${COMMON}${PAT}
vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 bn;float emi,gl;vec3 c=pat(vL,normalize(vN),vM,vC,vS,bn,emi,gl);vec3 N=normalize(qr(vQ,bn)),G=normalize(qr(vQ,normalize(vN)));
#ifdef SPIN
 N=mat3(spm)*N;G=mat3(spm)*G;
#endif

 float leaf=vM>5.5&&vM<6.5?1.:0.;
 if(vM>11.5){float up=G.y*.5+.5;float sd=max(dot(G,sunD),0.);vec3 L=vM>12.5?c*(mix(skyH,skyC,.4)*mix(.62,.34,night)+sunC*mix(.8,.45,night)*(.09+.17*sd))*(vM>13.5?.55:1.):mix(skyH*.75+fogC*.35,skyC*.35+sunC*.20,up)*c+sunC*sd*.20*c;o=vec4(fog(L,vM>12.5?vP:mix(eye,vP,.72)),1.);return;}
 if(vM>6.5&&vM<7.5&&vP.y<-2.4)c*=vec3(.22,.30,.24);
 vec3 L=light(vP,normalize(mix(N,G,.0)),c,emi,leaf*.9);
 if(gl>0.&&vP.y<-2.4&&vP.z<150.){vec3 v=normalize(vP-eye),wn=normalize(N+vec3(sin(vP.x*9.+time*1.3)*.035,0.,cos(vP.z*8.-time)*.035)*step(.8,N.y)),r=reflect(v,wn);for(int i=0;i<8;i++)if(pl[i].w>0.){vec3 D=pl[i].xyz-vP;float q=dot(D,D);L+=plc[i]*pow(max(dot(r,D/sqrt(q)),0.),42.)*gl*.55/(1.+q*.05);}}else if(gl>0.){vec3 v=normalize(vP-eye),r=reflect(v,N);float fr=pow(1.-max(dot(-v,N),0.),4.);L+=mix(skyH,skyC,clamp(r.y,0.,1.))*gl*(.10+.6*fr)*.6+sunC*pow(max(dot(r,sunD),0.),60.)*gl*shad(vP,G);}
 o=vec4(fog(L,vP),1.);}`;
export const DEPTH_FS=`${HEAD}
void main(){}`;
export const GROUND_VS=`${HEAD}
in vec3 position;in vec3 normal;uniform mat4 projectionMatrix,viewMatrix;out vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const GROUND_FS=`${HEAD}
in vec3 vP,vN;layout(location=0) out vec4 o;uniform sampler2D tmap;uniform vec4 hol[24];
${COMMON}
float ty(vec2 p){return floor(texture(tmap,p/wsz+.5).r*255./20.+.5);}
void main(){for(int i=0;i<24;i++)if(hol[i].z>0.&&abs(vP.x-hol[i].x)<hol[i].z&&abs(vP.z-hol[i].y)<hol[i].z)discard;
 vec2 u=vP.xz;vec2 fw=fwidth(u)+1e-5;float px=max(fw.x,fw.y),near=1.-smoothstep(.022,.075,px),mid=1.-smoothstep(.12,.4,px);
 vec2 v=floor(u/.1),f=u/.1-v;float h=h12(v),h2=h12(v*1.3+7.);vec2 w=(v+.5)*.1;
 vec2 j=vec2(n12(w*1.7)-.5,n12(w*1.7+40.)-.5)*1.3+(vec2(h,h2)-.5)*.35;float t=ty(w+j);
 vec3 N=normalize(vN),c;float big=n12(u*.13),md=n12(u*.7+9.);float up=0.;vec2 tl=vec2(h,h2)-.5;
 if(t<.5){ // grass
  c=mix(vec3(.115,.175,.040),vec3(.215,.235,.062),big*.6+md*.5);c*=mix(1.,.72+.55*h,.35+.65*near);c=mix(c,vec3(.24,.18,.09),smoothstep(.72,.9,md)*.5);tl*=.30;
 }else if(t<1.5||t>3.5&&t<4.5){ // cobbles and flagstones
  bool fl=t>3.5;vec2 sz=fl?vec2(1.,.7):vec2(.38,.25);vec2 b=u;float an=fl?0.:.35*sin(u.x*.03)+.2*sin(u.y*.05);b=mat2(cos(an),-sin(an),sin(an),cos(an))*b/sz;b.x+=h12(vec2(floor(b.y),1.))*5.;vec2 bi=floor(b),bf=fract(b);float r=h12(bi),r2=h12(bi+19.);
  c=mix(vec3(.24,.19,.145),vec3(.40,.325,.24),r*.8+big*.3);if(fl)c=mix(vec3(.33,.27,.20),vec3(.46,.39,.29),r)*(.88+.24*big);c=mix(c,vec3(.30,.27,.26),step(.86,r2)*.6);c=mix(vec3(.31,.25,.185)*(.9+.2*big),c,mid);
  vec2 ed=min(bf,1.-bf)*sz;float e=min(ed.x,ed.y),gr=smoothstep(.0,.05+px,e);c*=mix(1.,mix(.48,1.,gr),near);c*=mix(1.,.86+.26*h,near);
  vec2 dr=(bf-.5);tl=(vec2(r,r2)-.5)*.22+dr*smoothstep(.09,.02,e)*.9;c*=1.-.25*smoothstep(.55,.85,md)*.6;
  float gs=smoothstep(.70,.9,n12(u*.5+70.))*step(.5,h)*near*(1.-gr*.8);c=mix(c,vec3(.13,.18,.05),gs*.8);
 }else if(t<2.5){c=mix(vec3(.30,.205,.12),vec3(.41,.30,.185),big*.6+md*.5);c*=mix(1.,.80+.38*h,.4+.6*near);tl*=.22; // dirt
 }else if(t<3.5){c=mix(vec3(.56,.46,.31),vec3(.66,.56,.40),md);c*=mix(1.,.88+.22*h,near);tl*=.12; // sand
 }else{c=mix(vec3(.17,.125,.08),vec3(.27,.205,.135),big*.5+md*.6);c*=mix(1.,.74+.42*h,.4+.6*near);float w=smoothstep(.60,.75,n12(u*.45+30.));c=mix(c,vec3(.10,.085,.065),w*.8);tl*=mix(.3,.03,w);vec2 b2=u/vec2(.42,.30);float st=step(.80,h12(floor(b2)))*(1.-w);c=mix(c,vec3(.30,.265,.22),st*.8*near);}
 // blocks standing a little proud of their neighbours
 if(t<.5||t>1.5&&t<3.5){float a=h>.7?1.:0.,b=h12(v+vec2(0,-1))>.7?1.:0.;c*=1.+near*(smoothstep(.2,0.,f.y)*(a-b)*.22);}
 N=normalize(N+vec3(tl.x,0.,tl.y)*near*1.);
 vec3 L=light(vP+vec3(0,.02,0),N,c,0.,0.);
 if(t>.5&&t<1.5){vec3 vv=normalize(vP-eye);float s=pow(max(dot(reflect(vv,N),sunD),0.),18.);L+=sunC*s*.10*shad(vP,N);}
 o=vec4(fog(L,vP),1.);}`;
export const WATER_FS=`${HEAD}
in vec3 vP,vN;layout(location=0) out vec4 o;
${COMMON}
void main(){vec2 u=vP.xz;float px=max(fwidth(u.x),fwidth(u.y)),near=1.-smoothstep(.1,.5,px);vec2 v=floor(u/.25);vec2 q=v*.25;
 float a=n12(q*.55+vec2(time*.35,time*.2)),b=n12(q*1.3-vec2(time*.5,-time*.3));vec3 N=normalize(vec3((a-.5)*.35+(b-.5)*.22*near,1.,(b-.5)*.30+(a-.5)*.2));
 vec3 e=normalize(vP-eye),r=reflect(e,N);r.y=abs(r.y);float fr=.04+.96*pow(1.-max(dot(-e,N),0.),5.);
 vec3 dp=mix(vec3(.020,.075,.095),vec3(.05,.15,.16),smoothstep(26.,-6.,vP.z-150.));vec3 am=mix(skyH,skyC,.6);vec3 c=dp*(am*1.6+sunC*.35*max(sunD.y,0.));float sh=shad(vP,vec3(0,1,0));
 vec3 rf=mix(mix(fogC,fogS,pow(max(dot(r,sunD),0.),4.)*.7),skyC*1.1,smoothstep(0.,.5,r.y));c=mix(c,rf,fr);c+=sunC*pow(max(dot(r,sunD),0.),220.)*5.*sh+sunC*step(.86,a*b*1.9)*.06*sh;
 vec4 lm=texture(lmap,u/wsz+.5);c+=lm.rgb*lm.rgb*lampK*.25*(.5+a);
 float fo=smoothstep(.72,.78,n12(q*.8+time*.12)+b*.18);c+=vec3(.5)*fo*.05*(am+sunC*sh);
 o=vec4(fog(c,vP),1.);}`;
export const SKY_VS=`${HEAD}
in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`;
export const SKY_FS=`${HEAD}
in vec3 vD;layout(location=0) out vec4 o;${COMMON}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,sunD),0.);vec3 c=mix(fogC,skyC*vec3(.62,.80,1.05),1.-exp(-y*5.5));c*=mix(1.,.26,night);c=mix(c,fogS*mix(1.,.45,night),pow(s,6.)*.7*exp(-y*2.));c+=(1.-night)*sunC*(smoothstep(.9994,.9998,s)*10.+pow(s,400.)*.8+pow(s,40.)*.06);
 if(night>.05){vec3 q=d*430.;vec3 i=floor(q);float h=h13(i);float st=step(.99935,h)*smoothstep(.03,.35,d.y)*(.65+.35*sin(time*1.7+h*9000.));c+=vec3(.75,.84,1.)*st*night*(.10+.5*fract(h*7919.));vec3 md=sunD;float m=dot(d,md);vec3 mu=normalize(cross(md,vec3(0,1,0))),mv=cross(mu,md);vec2 mp=floor(vec2(dot(d,mu),dot(d,mv))*260.)/8.5;float disc=smoothstep(1.02,.98,length(mp));float cr=n12(mp*2.3+4.);c+=night*(vec3(.92,.90,.80)*disc*step(0.,m)*(.75+.5*cr)*1.05+vec3(.16,.20,.36)*pow(max(m,0.),90.)*.22);}
 o=vec4(c,1.);}`;
const Q=`${HEAD}
in vec2 uv;layout(location=0) out vec4 o;`;
export const QUAD_VS=`${HEAD}
in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN_FS=Q+`uniform sampler2D t;uniform vec2 tx;uniform float thr;void main(){vec3 c=texture(t,uv).rgb*4.;c+=texture(t,uv+tx*vec2(1,1)).rgb+texture(t,uv+tx*vec2(-1,1)).rgb+texture(t,uv+tx*vec2(1,-1)).rgb+texture(t,uv+tx*vec2(-1,-1)).rgb;c/=8.;c=min(c,vec3(30.));if(thr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(thr*.6,thr*1.6,l);}o=vec4(c,1.);}`;
export const UP_FS=Q+`uniform sampler2D t,b;uniform vec2 tx;uniform float k;void main(){vec3 c=texture(t,uv+tx*vec2(-1,-1)).rgb+texture(t,uv+tx*vec2(1,-1)).rgb+texture(t,uv+tx*vec2(-1,1)).rgb+texture(t,uv+tx*vec2(1,1)).rgb+2.*(texture(t,uv+tx*vec2(1,0)).rgb+texture(t,uv+tx*vec2(-1,0)).rgb+texture(t,uv+tx*vec2(0,1)).rgb+texture(t,uv+tx*vec2(0,-1)).rgb)+4.*texture(t,uv).rgb;o=vec4(texture(b,uv).rgb+c/16.*k,1.);}`;
export const AO_FS=Q+`uniform sampler2D dt;uniform vec4 pj;uniform vec2 nf,tx;
float lz(vec2 u){float d=texture(dt,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*pj.xy*z,-z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 P=vp(uv);if(-P.z>110.){o=vec4(1.);return;}vec3 a=vp(uv+vec2(tx.x,0))-P,b=P-vp(uv-vec2(tx.x,0)),c=vp(uv+vec2(0,tx.y))-P,d=P-vp(uv-vec2(0,tx.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy));
 float R=.9,rs=R/(-P.z*pj.y)*.5;rs=clamp(rs,tx.y*3.,.12);float an=h12(gl_FragCoord.xy)*6.283,oc=0.;const int K=12;
 for(int i=0;i<K;i++){float r=(float(i)+.5)/float(K),g=an+float(i)*2.39996;vec2 u=uv+vec2(cos(g)*pj.y/pj.x,sin(g))*r*rs;vec3 v=vp(u)-P;float l2=dot(v,v);float k=max(dot(v,N)-.015-.0012*-P.z,0.)/sqrt(l2+.0004);oc+=k*max(1.-l2/(R*R),0.);}
 float ao=clamp(1.-oc/float(K)*2.6,0.,1.);o=vec4(mix(ao,1.,smoothstep(70.,110.,-P.z)),-P.z/200.,0,1);}`;
export const AOB_FS=Q+`uniform sampler2D t;uniform vec2 dr;void main(){vec2 c=texture(t,uv).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture(t,uv+dr*float(i)).rg;float k=exp(-abs(q.g-c.g)*200./(.12+c.g*4.))*(1.-abs(float(i))*.2);s+=q.r*k;w+=k;}o=vec4(s/w,c.g,0,1);}`;
export const RAY_FS=Q+`uniform sampler2D dt;uniform vec3 sp;uniform float k;float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){if(sp.z<.01){o=vec4(0);return;}vec2 d=(sp.xy-uv)/22.;vec2 u=uv+d*h12(gl_FragCoord.xy);float s=0.,w=1.;for(int i=0;i<22;i++){float z=texture(dt,clamp(u,0.,1.)).r;s+=step(.99999,z)*w;w*=.95;u+=d;}float r=length((sp.xy-uv)*vec2(1.7,1.));o=vec4(vec3(s/22.*sp.z*exp(-r*1.7)*k),1.);}`;
export const FINAL_FS=Q+`uniform sampler2D t,bl,sf,ao,ry,dt;uniform vec2 px,nf;uniform float bk,aoK,dof,focus,time,vig,expo,hurt,desat,night,fade,sharp;uniform vec3 rayC;uniform vec3 lift,gain;
float lz(vec2 u){float d=texture(dt,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 tm(vec3 x){x*=.8;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture(t,uv).rgb;
#ifdef FX
 vec3 a=texture(t,uv+px*vec2(-.5,-.5)).rgb,b=texture(t,uv+px*vec2(.5,-.5)).rgb,d=texture(t,uv+px*vec2(-.5,.5)).rgb,e=texture(t,uv+px*vec2(.5,.5)).rgb;const vec3 L=vec3(.3,.6,.1);float la=dot(a/(1.+a),L),lb=dot(b/(1.+b),L),ld=dot(d/(1.+d),L),le=dot(e/(1.+e),L);vec2 g=vec2(-(la+lb-ld-le),la+ld-lb-le);float mn=min(min(la,lb),min(ld,le)),mx=max(max(la,lb),max(ld,le));if(mx-mn>.04){float rd=max((la+lb+ld+le)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+rd),-6.,6.)*px;vec3 r1=.5*(texture(t,uv+g*-.1667).rgb+texture(t,uv+g*.1667).rgb);c=mix(r1,.5*(texture(t,uv+g*-.5).rgb+texture(t,uv+g*.5).rgb),.4);}
#endif
 float z=lz(uv);float A=mix(1.,texture(ao,uv).r,aoK);vec3 s=texture(sf,uv).rgb;float cf=clamp((z-70.)/260.,0.,1.)*dof;c=mix(c*mix(vec3(1.),vec3(A)*mix(vec3(1.08,.98,.90),vec3(1.),A),1.),s*mix(A,1.,.5),cf*.85);
 c+=texture(bl,uv).rgb*bk;c+=texture(ry,uv).r*rayC;c*=expo;
 c=tm(c);c=pow(c,vec3(1./2.2));c=mix(lift,gain,c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06-desat);c=mix(c,c*c*(3.-2.*c),.42);
 vec2 q=uv-.5;float v=dot(q,q);c*=1.-v*vig;c=mix(c,vec3(.45,.02,.0),hurt*smoothstep(.08,.5,v));c+=(h12(gl_FragCoord.xy+fract(time)*91.)-.5)/200.;c*=fade;o=vec4(c,1.);}`;

export const GLOW_VS=`${HEAD}
in vec3 position;in vec4 gP;in vec3 gC;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 eye;uniform float time;out vec2 u;out vec3 c;out float dist;void main(){u=position.xy;vec4 v=viewMatrix*vec4(gP.xyz,1.);dist=-v.z;float fl=.90+.10*sin(time*7.+gP.x*5.)*sin(time*4.3+gP.z*3.);v.xy+=position.xy*gP.w*fl;v.z+=.35;c=gC*fl;gl_Position=projectionMatrix*v;}`;
export const GLOW_FS=`${HEAD}
in vec2 u;in vec3 c;in float dist;layout(location=0) out vec4 o;uniform float night;void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,2.6)*.30+pow(1.-r,9.)*.5;o=vec4(c*a*night*smoothstep(170.,60.,dist),1.);}`;
