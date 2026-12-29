// Reference pictures for the painter: every set is a small lit 3D scene in a shader. It gives a colour picture and an id picture
// (which object each pixel belongs to); plate.js then lays knife strokes over them, never across two objects.
const VS=`#version 300 es
layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uR;uniform int uId;uniform float uP;uniform vec4 uA,uB;out vec4 o;
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*sat(dot(q,c)/dot(c,c)))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,c=b-a;float h=sat(dot(q,c)/dot(c,c));return length(q-c*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec4 idc(int k){return vec4(float(k)/255.,0,0,1);}
mat3 look(vec3 ro,vec3 ta){vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0)));return mat3(r,cross(r,f),f);}
`;
// ------------------------------------------------------------------ mountains round a lake. uA.x: 0 frozen dawn, 1 shore 1942, 2 storm, 3 night, 4 thawed gold
const LAND=HEAD+`
int SC;vec3 SUN;
float ridge(vec2 p,int oc){float a=.55,s=0.,w=1.;for(int i=0;i<oc;i++){float n=1.-abs(2.*n2(p)-1.);n*=n;n*=w;w=sat(n*1.9);s+=a*n;p=rot(.7)*p*2.07+7.3;a*=.48;}return s;}
float shore(vec2 p){float a=atan(p.y,p.x);return length(p*vec2(1.,1.12))-(1.+.10*sin(a*2.+.6)+.07*sin(a*5.+2.)+.04*sin(a*9.));}
float pk(vec2 p,vec2 c,float h,float w){vec2 q=(p-c)*vec2(1.,.8);float a=atan(q.y,q.x);float d=length(q)/w*(1.+.16*sin(a*3.+c.x*2.)+.09*sin(a*7.+c.y));return h*exp(-d);}
float H(vec2 p,int oc){float s=shore(p);float up=smoothstep(.0,2.6,s);
 float r=ridge(p*.33+vec2(3.7,1.2),oc);
 float hgt=s*.16*smoothstep(-.1,.5,s)+up*(r*1.35+.1);
 float big=pk(p,vec2(-1.7,-11.5),8.6,3.3)+pk(p,vec2(3.6,-13.5),7.4,3.0)+pk(p,vec2(9.5,-12.),5.2,2.8)+pk(p,vec2(-8.5,-13.),6.6,3.);
 hgt+=big*(.80+.24*ridge(p*.42+1.3,oc))*smoothstep(1.,5.,-p.y);
 hgt*=mix(.30,1.,smoothstep(-3.5,1.0,-p.y));                 // low on our side
 hgt+=(fbm(p*2.6)-.5)*.10*smoothstep(0.,.3,s);
 return s<0.?max(s*.3,-.05):hgt;}
float march(vec3 ro,vec3 rd,float mx,int st,out bool hit){float t=.02;hit=false;for(int i=0;i<st;i++){vec3 p=ro+rd*t;float d=p.y-H(p.xz,5);if(d<.0009*t){hit=true;break;}t+=max(d*.38,.0015*t);if(t>mx||p.y>16.)break;}return t;}
float shad(vec3 p){float t=.06,r=1.;for(int i=0;i<60;i++){vec3 q=p+SUN*t;float d=q.y-H(q.xz,4);r=min(r,10.*d/t);if(r<.01||q.y>14.)break;t+=clamp(d*.5,.03,.6);}return sat(r);}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c;float s=sat(dot(d,SUN));vec2 q=d.xz/(d.y+.16);float cl=fbm(q*vec2(1.1,2.1)+2.);
 if(SC==0){c=mix(vec3(.98,.74,.60),vec3(.55,.60,.78),smoothstep(.06,.34,y));c=mix(c,vec3(.17,.27,.52),smoothstep(.3,.75,y));c=mix(c,vec3(.99,.80,.68),smoothstep(.50,.72,cl)*.75*smoothstep(.95,.2,y));}
 else if(SC==1){c=mix(vec3(.80,.86,.90),vec3(.38,.56,.74),smoothstep(.05,.7,y));c=mix(c,vec3(.95,.95,.93),smoothstep(.46,.66,cl)*.85);}
 else if(SC==2){float w=fbm(q*1.2+vec2(fbm(q*2.),fbm(q*2.+5.))*1.6);c=mix(vec3(.10,.10,.17),vec3(.40,.38,.50),smoothstep(.3,.72,w));c=mix(c,vec3(.34,.42,.40),smoothstep(.0,.16,.18-y));c*=.55+.75*w;}
 else if(SC==3){c=mix(vec3(.20,.34,.46),vec3(.055,.085,.20),smoothstep(.03,.55,y));float mw=exp(-pow((d.x*.75+d.y*.62-.42)*3.2,2.));c+=vec3(.30,.28,.42)*mw*(.25+1.0*fbm(q*3.))*.8;}
 else{c=mix(vec3(1.,.80,.48),vec3(.96,.62,.46),smoothstep(.04,.25,y));c=mix(c,vec3(.36,.46,.68),smoothstep(.2,.75,y));c=mix(c,vec3(1.,.88,.62),smoothstep(.48,.70,cl)*.8);c+=vec3(.5,.34,.1)*pow(s,24.);}
 return c;}
vec3 shade(vec3 p,vec3 rd,float t,bool refl){vec2 e=vec2(.0022*max(t,.6),0);int oc=refl?6:9;
 float h=H(p.xz,oc);vec3 n=normalize(vec3(H(p.xz-e.xy,oc)-H(p.xz+e.xy,oc),2.*e.x,H(p.xz-e.yx,oc)-H(p.xz+e.yx,oc)));
 vec2 E=vec2(.09,0);vec3 N=normalize(vec3(H(p.xz-E.xy,5)-H(p.xz+E.xy,5),2.*E.x,H(p.xz-E.yx,5)-H(p.xz+E.yx,5)));
 float sh=refl?1.:shad(p+n*.02);float df=sat(dot(n,SUN))*sh;
 float sn=smoothstep(.46,.60,n.y+.16*(n2(p.xz*5.)-.5)+.12*smoothstep(1.,5.,p.y));
 float sm=(SC==0||SC==2)?1.:(SC==3?.8:.0);                     // snow on the low ground, or bare scree
 sn*=mix(smoothstep(.45,1.3,p.y+.7*(n2(p.xz*1.8)-.5)),1.,sm);
 vec3 rock=mix(vec3(.20,.17,.18),vec3(.44,.36,.31),fbm(vec2(p.y*2.6+n2(p.xz*2.)*1.5,p.x*.6)));
 if(SC==1||SC==4){vec3 sc=mix(vec3(.42,.38,.33),vec3(.60,.52,.42),n2(p.xz*9.));sc=mix(sc,vec3(.40,.42,.24),smoothstep(.45,.7,fbm(p.xz*2.2))*.7);rock=mix(rock,sc,smoothstep(1.6,.4,p.y)*smoothstep(.45,.7,n.y));}
 vec3 snow=vec3(.93,.95,.99);vec3 a=mix(rock,snow,sn);
 vec3 sc,sk;if(SC==0){sc=vec3(1.45,.86,.58);sk=vec3(.27,.37,.62);}else if(SC==1){sc=vec3(1.18,1.05,.88);sk=vec3(.32,.41,.56);}else if(SC==2){sc=vec3(.44,.46,.60);sk=vec3(.17,.18,.29);}else if(SC==3){sc=vec3(.40,.52,.74);sk=vec3(.10,.15,.28);}else{sc=vec3(1.65,1.0,.50);sk=vec3(.34,.35,.56);}
 float ao=.55+.45*sat(.5+.5*N.y+(h-H(p.xz+n.xz*.12,5))*1.2);
 vec3 c=a*(sc*df+sk*(.45+.55*N.y)*ao+sc*.10*sat(-n.x*.6+.2));
 float f=1.-exp(-t*(SC==2?.085:.030));vec3 fc=SC==0?vec3(.66,.62,.76):SC==1?vec3(.66,.76,.84):SC==2?vec3(.27,.28,.36):SC==3?vec3(.10,.17,.28):vec3(.98,.70,.52);
 return mix(c,fc,f*.75);}
void main(){vec2 u=(gl_FragCoord.xy*2.-uR)/uR.x;SC=int(uA.x+.5);
 SUN=normalize(SC==0?vec3(-.75,.34,.10):SC==1?vec3(.6,.75,.25):SC==2?vec3(-.3,.8,.4):SC==3?vec3(-.45,.55,.35):vec3(-.80,.30,-.12));
 vec3 ro,ta;float z;
 if(SC==0||SC==4){ro=vec3(.22,1.55,3.9);ta=vec3(.05,1.30,-3.);z=2.05;}
 else if(SC==1){ro=vec3(.5,.62,2.35);ta=vec3(-.1,.12,-3.);z=1.45;}
 else if(SC==2){ro=vec3(-1.6,.95,2.6);ta=vec3(-1.3,2.7,-6.);z=1.75;}
 else{ro=vec3(-.2,.80,3.1);ta=vec3(.05,1.35,-3.);z=1.65;}
 ro.y=max(ro.y,H(ro.xz,5)+.25);
 vec3 rd=look(ro,ta)*normalize(vec3(u,z));bool hit;float t=march(ro,rd,40.,420,hit);
 float tl=rd.y<0.?(-.0-ro.y)/rd.y:1e9;vec3 lp=ro+rd*tl;bool lake=tl>0.&&tl<(hit?t+.3:1e9)&&shore(lp.xz)<0.;
 int id=1;vec3 c=sky(rd);
 if(lake){id=5;vec3 r=reflect(rd,vec3(0,1,0));float w=(n2(lp.xz*vec2(6.,30.))-.5)*.035;r=normalize(r+vec3(w,0,w));bool h;float tt=march(lp+vec3(0,.02,0),r,40.,160,h);vec3 rc=h?shade(lp+r*tt,r,tt,true):sky(r);
  float sd=-shore(lp.xz);
  if(SC==0||SC==2){float cr=smoothstep(.030,.0,abs(fbm(lp.xz*2.6)-.47))*.6+smoothstep(.022,.0,abs(fbm(lp.xz*5.2+4.)-.5))*.35;vec3 ic=mix(vec3(.72,.82,.92),vec3(.90,.94,.98),smoothstep(.35,.65,fbm(lp.xz*3.)));if(SC==0)ic=mix(ic,vec3(1.,.80,.70),.22);else ic*=.45;c=mix(ic,rc,.16);c=mix(c,vec3(.25,.47,.62)*(SC==2?.5:1.),cr);}
  else{vec3 dp=SC==1?vec3(.07,.30,.36):SC==3?vec3(.04,.17,.28):vec3(.06,.28,.34);vec3 sh=SC==1?vec3(.32,.56,.52):SC==3?vec3(.14,.32,.42):vec3(.42,.50,.42);float fr=.25+.75*pow(1.-sat(-rd.y),2.);c=mix(mix(sh,dp,smoothstep(0.,.35,sd)),rc,sat(fr));}
  c=mix(c,vec3(.95),smoothstep(.03,.0,sd)*(SC==3?.15:.5));}
 else if(hit){vec3 p=ro+rd*t;c=shade(p,rd,t,false);id=t>9.5?2:(t>5.2?3:4);}
 o=uId==1?idc(id):vec4(sat(c),1);}`;
// ------------------------------------------------------------------ skulls and bones
const BONE=HEAD+`
float skull(vec3 p,bool jaw){vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,.25,-.18),vec3(.70,.68,.93));
 d=smin(d,ell(p-vec3(0,.16,.38),vec3(.60,.50,.44)),.22);
 d=smin(d,ell(q-vec3(.29,.075,.70),vec3(.27,.075,.13)),.13);                       // brow
 d=smin(d,ell(p-vec3(0,-.48,.52),vec3(.31,.33,.31)),.18);                          // upper jaw
 d=smin(d,ell(q-vec3(.47,-.30,.52),vec3(.19,.12,.20)),.13);                        // cheek
 d=smin(d,cap(q,vec3(.55,-.29,.46),vec3(.60,-.14,-.10),.046),.08);
 d=smax(d,-ell(q-vec3(.88,-.02,.34),vec3(.20,.34,.34)),.18);                       // temple
 d=smax(d,-ell(q-vec3(.285,-.115,.86),vec3(.205,.180,.40)),.06);                   // eye socket
 d=smax(d,-min(ell(q-vec3(.065,-.42,.90),vec3(.085,.12,.24)),ell(p-vec3(0,-.29,.90),vec3(.070,.15,.22))),.03);  // nose
 float a=atan(p.x,p.z-.42),st=.215,k=clamp(floor(a/st+.5),-5.,5.);float ca=k*st;vec3 tc=vec3(sin(ca)*.285,0,.42+cos(ca)*.36);vec3 t=p-tc;t.xz=rot(-ca)*t.xz;
 float tt=box(t-vec3(0,-.785,0),vec3(.0405,.068,.045),.014);
 d=smin(d,ell(p-vec3(0,-.70,.46),vec3(.30,.10,.36)),.08);d=smin(d,tt,.025);
 if(jaw){float j=length(vec2(length((p.xz-vec2(0,.36))*vec2(1.12,.92))-.40,(p.y+1.10)*.8))-.085;j=smax(j,-(p.z-.12),.08);j=smin(j,ell(p-vec3(0,-1.14,.76),vec3(.20,.13,.10)),.12);
  j=smin(j,cap(q,vec3(.37,-1.05,.25),vec3(.60,-.40,.04),.085),.10);j=smin(j,box(t-vec3(0,-.985,-.03),vec3(.036,.075,.032),.026),.03);d=min(d,j);}
 return d;}
float femur(vec3 p,float L){float d=cap(p,vec3(-L,0,0),vec3(L,0,0),.075+.03*pow(min(abs(p.x)/L,1.),3.));d=smin(d,length(p-vec3(-L,.0,.09))-.13,.1);d=smin(d,length(p-vec3(-L,.0,-.08))-.12,.1);d=smin(d,length(p-vec3(L,0,.13))-.13,.12);return smin(d,length(p-vec3(L+.04,0,-.05))-.10,.1);}
float ribs(vec3 p){float d=1e9;for(int i=0;i<5;i++){vec3 q=p-vec3(float(i)*.24-.5,0,0);q.xy=rot(.12*float(i-2))*q.xy;float r=.62-.04*abs(float(i)-2.);float e=length(vec2(length(q.zy*vec2(1.,1.25))-r,q.x))-.042;e=max(e,-(q.y+.05));d=min(d,e);}return d;}
int ID;float bed(vec2 p){return .16*fbm(p*.7)+.05*n2(p*3.);}
float peb(vec3 p){vec2 i=floor(p.xz*2.6),f=fract(p.xz*2.6);float d=1e9;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);float h=h2(i+g);if(h<.30)continue;vec2 c=g+.5+.35*(vec2(h2(i+g+9.),h2(i+g+17.))-.5)-f;float r=.13+.32*h*h;vec3 q=vec3(c.x,(p.y-bed(p.xz)-.02)*2.6,c.y);d=min(d,ell(q,vec3(r,r*.6,r*(.7+.5*h1(h*7.))))/2.6);}return d;}
vec3 pose(vec3 p,vec3 c,float s,float ry,float rx,float rz){p-=c;p.xz=rot(ry)*p.xz;p.yz=rot(rx)*p.yz;p.xy=rot(rz)*p.xy;return p/s;}
float D(vec3 p){float d=p.y-bed(p.xz);ID=1;float e=peb(p);if(e<d){d=e;ID=2;}
#define A(k,x) e=x;if(e<d){d=e;ID=k;}
 A(3,skull(pose(p,vec3(-.10,.55,-.25),.92,-.35,1.05,.10),false)*.92)
 A(4,skull(pose(p,vec3(1.75,.40,-2.55),.74,.5,.95,-.5),false)*.74)
 A(5,skull(pose(p,vec3(-1.65,.40,2.35),.78,-.9,.95,.4),false)*.78)
 A(6,skull(pose(p,vec3(-1.75,.34,-3.2),.62,.7,1.1,.2),false)*.62)
 A(13,skull(pose(p,vec3(1.45,.32,3.9),.62,.3,1.0,.7),false)*.62)
 A(7,femur(pose(p,vec3(1.35,.24,.55),1.,1.15,0.,0.),.95))
 A(8,femur(pose(p,vec3(-1.55,.24,.55),1.,-.75,0.,0.),.80))
 A(9,femur(pose(p,vec3(.35,.26,2.15),1.,.25,0.,0.),.85))
 A(10,ribs(pose(p,vec3(.35,.02,-2.25),.95,.5,0.,0.))*.95)
 A(11,femur(pose(p,vec3(-.6,.22,-1.95),.8,-1.3,0.,0.),.8)*.8)
 A(12,ribs(pose(p,vec3(-.9,.0,4.1),.9,-.6,0.,0.))*.9)
 return d;}
float Dc(vec3 p){float d=p.y+.86-.10*fbm(p.xz*1.3)-.03*n2(p.xz*7.);ID=1;vec3 q=p;q.y+=1.02;float e;
 for(int i=0;i<9;i++){float f=float(i);vec3 c=vec3(-2.3+4.6*h1(f+3.),-.78,.9+1.4*h1(f*3.1)*sign(h1(f)-.35));A(2,ell(p-c,vec3(.16+.20*h1(f*7.),.13,.16+.15*h1(f*9.)))*.8)}
 A(3,skull(pose(p,vec3(0,.10,0),1.,.45,-.06,.06),false)*.9)
 return d;}
float Dh(vec3 p){float d=1e9,e;ID=1;
 A(3,skull(pose(p,vec3(-1.15,.52,.2),.80,.55,.10,.12),false)*.8)
 A(4,skull(pose(p,vec3(1.25,.42,-.7),.62,-.6,.0,-.35),false)*.62)
 A(7,femur(pose(p,vec3(.25,.10,.55),1.,.25,0.,0.),.75))
 A(8,femur(pose(p,vec3(1.2,.10,.75),1.,-.55,0.,0.),.6))
 A(5,skull(pose(p,vec3(.20,.20,-1.1),.55,.1,.05,.25),false)*.55)
 A(9,femur(pose(p,vec3(-.35,.10,1.15),1.,-.18,0.,0.),.62))
 return d;}
float M(vec3 p){return uA.x<.5?D(p):(uA.x>1.5?Dh(p):Dc(p));}
vec3 nrm(vec3 p,float e){vec2 h=vec2(e,0);return normalize(vec3(M(p+h.xyy)-M(p-h.xyy),M(p+h.yxy)-M(p-h.yxy),M(p+h.yyx)-M(p-h.yyx)));}
void main(){vec2 u=(gl_FragCoord.xy*2.-uR)/uR.x;bool hp=uA.x>1.5,cl=uA.x>.5;vec3 ro=hp?vec3(0,1.7,6.):cl?vec3(0,.42,5.4):vec3(0,9.6,1.5),ta=hp?vec3(0,.35,0):cl?vec3(.02,.30,0):vec3(0,0,.1);
 vec3 rd=look(ro,ta)*normalize(vec3(u,hp?2.7:cl?3.7:3.5));float t=cl?2.:7.;bool hit=false;for(int i=0;i<200;i++){float d=M(ro+rd*t);if(d<.0012){hit=true;break;}t+=d*.75;if(t>16.)break;}
 vec3 c;int id=20;
 if(!hit){float g=length(u-vec2(-.35,.5));c=mix(vec3(.30,.36,.52),vec3(.07,.08,.15),sat(g*.62))+.05*(fbm(u*3.)-.5);}
 else{vec3 p=ro+rd*t;M(p);id=ID;vec3 n=nrm(p,.004);vec3 L=normalize(cl?vec3(-.85,.62,.42):vec3(-.70,.62,-.45));
  float sh=1.,s=.04;for(int i=0;i<50;i++){float d=M(p+n*.01+L*s);sh=min(sh,9.*d/s);if(sh<.01||s>5.)break;s+=clamp(d,.03,.25);}sh=sat(sh);
  float ao=0.,w=1.;for(int i=1;i<6;i++){float h=.07*float(i);ao+=(h-M(p+n*h))*w;w*=.75;}ao=sat(1.-1.5*ao);M(p);
  float df=sat(dot(n,L))*sh;bool bn=id>=3;vec3 a;
  if(bn){float g=fbm3(p*4.);a=mix(vec3(.93,.85,.68),vec3(.72,.58,.40),smoothstep(.40,.72,g)*.8);if(!cl)a=mix(a,vec3(.50,.58,.42),smoothstep(.52,.75,fbm3(p*2.3+7.))*.45);}
  else if(id==2){float g=h2(floor(p.xz*2.6));a=mix(vec3(.32,.36,.38),vec3(.52,.50,.44),n2(p.xz*1.7));}
  else a=mix(vec3(.26,.28,.28),vec3(.42,.38,.31),fbm(p.xz*2.));
  vec3 sc=cl?vec3(1.72,1.42,1.05):vec3(1.40,1.42,1.18),sk=cl?vec3(.16,.21,.36):vec3(.20,.34,.40);
  c=a*(sc*df+sk*ao*(.6+.4*n.y)+sc*.10*ao);c+=vec3(.36,.47,.72)*pow(sat(1.+dot(n,rd)),3.)*(cl?.8:.0)*ao*step(0.,n.x+.2);
  if(!cl){float dep=sat((.95-p.y)*.62);c=mix(c,vec3(.055,.26,.31),dep*.55);}                              // seen through water
  else if(!bn)c=mix(c*.72,vec3(.07,.08,.15),smoothstep(1.5,-3.,p.z)*.8);}
 o=uId==1?idc(id):vec4(sat(c),1);if(uA.x>1.5&&!hit)o=vec4(0);}`;
// ------------------------------------------------------------------ lake ice from above
const ICE=HEAD+`
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=g+vec2(h2(i+g),h2(i+g+7.7))-f;float d=dot(c,c);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
void main(){vec2 u=(gl_FragCoord.xy*2.-uR)/uR.x;vec2 q=u+.12*(vec2(fbm(u*3.),fbm(u*3.+9.))-.5);vec2 v=vor(q*1.5+3.),w=vor(q*4.2+1.);float e=v.y-v.x,g=w.y-w.x;float s=smoothstep(.42,.66,fbm(u*1.6+5.));
 vec3 c=mix(vec3(.50,.72,.84),vec3(.76,.88,.94),fbm(u*2.2));c=mix(c,vec3(.95,.97,1.),s);c=mix(c,vec3(.93,.98,1.),smoothstep(.10,.03,g)*.6*(1.-s));c=mix(c,vec3(.14,.42,.56),smoothstep(.055,.018,e)*(1.-s*.7));c*=.90+.18*fbm(u*7.);c+=vec3(.12,.05,-.02)*smoothstep(.6,-1.4,u.x+u.y*.4);
 o=uId==1?idc(1):vec4(sat(c),1);}`;
// ------------------------------------------------------------------ people, one pose at a time. uA.x: 0 ranger, 1 pilgrim, 2 pilgrim with shawl, 3 traveller. uP: step 0..1
const FOLK=HEAD+`
int ID;int K;
float M(vec3 p){float d=1e9,e;ID=0;float ph=uP*6.28318,s=sin(ph),bob=.022*cos(2.*ph);p.y-=bob;p.yz=rot(K==0?.10:(K==3?.0:.20))*(p.yz-vec2(.9,0))+vec2(.9,0);
#define A(k,x) e=x;if(e<d){d=e;ID=k;}
 float st=(K==3||uA.z>.5)?0.:1.;
 for(int i=0;i<2;i++){float g=i==0?1.:-1.,q=ph+(i==0?0.:3.14159);vec3 hp=vec3(.085*g,.90,0);float sw=sin(q)*.46*st,kn=max(0.,cos(q))*.80*st;
  vec3 k=hp+.43*vec3(0,-cos(sw),sin(sw));vec3 f=k+.42*vec3(0,-cos(sw-kn),sin(sw-kn));
  float w=K==0?1.:.86;A(1,cone(p,hp,k,.105*w,.075*w))A(1,cone(p,k,f,.072*w,.052*w))A(2,ell(p-f-vec3(0,-.03,.06),vec3(.055,.045,.125)))
  if(K==0){A(2,cone(p,k+(f-k)*.45,f,.068,.060))}
  vec3 sh=vec3(.20*g,1.40,0);float as=-sin(q)*.42*st;bool stick=i==0;vec3 el=stick?sh+vec3(.06,-.22,.14+.05*s*st):sh+.28*vec3(.12*g,-cos(as),sin(as));vec3 ha=stick?el+vec3(.03,.06,.22):el+.25*vec3(-.02*g,-cos(as+.5),sin(as+.5));
  A(3,cone(p,sh,el,.068,.055))A(3,cone(p,el,ha,.055,.042))A(4,length(p-ha)-.048)
  if(stick){A(5,cap(p,ha+vec3(0,.42,.02),vec3(ha.x+.02,.14-bob,ha.z+.10-.12*s*st),.016))}}
 float body=smin(cone(p,vec3(0,1.38,0),vec3(0,.98,0),.165,.165),cap(p,vec3(-.13,1.40,0),vec3(.13,1.40,0),.085),.12);
 if(K==0){body=smin(body,cone(p,vec3(0,1.0,0),vec3(0,.74,-.03*s),.17,.225),.08);body=max(body,.72-p.y);A(3,body)
  A(6,box(p-vec3(0,1.24,-.25),vec3(.17,.23,.10),.06))A(7,cap(p,vec3(-.21,1.52,-.24),vec3(.21,1.52,-.24),.075))A(6,box(p-vec3(0,1.12,-.36),vec3(.11,.10,.04),.03))
  A(4,ell(p-vec3(0,1.66,.02),vec3(.092,.12,.105)))A(8,ell(p-vec3(0,1.735,.01),vec3(.215,.022,.225)))A(8,max(ell(p-vec3(0,1.74,0),vec3(.115,.125,.125)),1.73-p.y))
  A(9,cap(p,vec3(-.10,1.49,.02),vec3(.10,1.49,.02),.058))}
 else if(K==3){float r=length(p.xz*vec2(1.,1.1));float cl=cone(p,vec3(0,1.40,0),vec3(0,.10,-.05),.15,.36)+.012*sin(atan(p.x,p.z)*9.);cl=max(cl,.08-p.y);A(3,smin(cl,cap(p,vec3(-.14,1.40,0),vec3(.14,1.40,0),.09),.12))
  A(4,ell(p-vec3(0,1.66,.02),vec3(.09,.12,.10)))A(8,ell(p-vec3(0,1.73,0),vec3(.26,.022,.26)))A(8,max(ell(p-vec3(0,1.73,0),vec3(.11,.17,.11)),1.73-p.y))A(9,cone(p,vec3(-.10,1.50,.0),vec3(.10,1.50,.0),.07,.07))}
 else{body=smin(body,cone(p,vec3(0,1.0,0),vec3(0,.55,-.02*s),.16,.235),.08);body=max(body,.50-p.y);A(3,body)
  A(4,ell(p-vec3(0,1.66,.02),vec3(.09,.12,.10)))
  if(K==1){A(8,ell(p-vec3(0,1.75,-.01),vec3(.135,.095,.14)))A(6,cone(p,vec3(0,1.10,-.26),vec3(0,1.46,-.28),.12,.19))}
  else{A(8,smin(ell(p-vec3(0,1.70,-.02),vec3(.115,.13,.13)),cone(p,vec3(0,1.60,-.05),vec3(0,1.05,-.12),.12,.20),.08))}}
 return d;}
vec3 nrm(vec3 p){vec2 h=vec2(.003,0);return normalize(vec3(M(p+h.xyy)-M(p-h.xyy),M(p+h.yxy)-M(p-h.yxy),M(p+h.yyx)-M(p-h.yyx)));}
void main(){K=int(uA.x+.5);vec2 u=(gl_FragCoord.xy-.5*uR)/uR.y;float yaw=uA.y;vec3 f=vec3(sin(yaw),-.06,cos(yaw));vec3 ta=vec3(0,.93,0),ro=ta-normalize(f)*8.;
 vec3 rd=look(ro,ta)*normalize(vec3(u,3.75));float t=6.;bool hit=false;for(int i=0;i<110;i++){float d=M(ro+rd*t);if(d<.0015){hit=true;break;}t+=d*.85;if(t>10.)break;}
 if(!hit){o=vec4(0);return;}vec3 p=ro+rd*t;M(p);int id=ID;vec3 n=nrm(p);vec3 L=normalize(ro-ta)*.35+look(ro,ta)*vec3(uB.x,uB.y,0.);L=normalize(L);
 vec3 a=vec3(.5);
 if(K==0)a=id==1?vec3(.42,.34,.22):id==2?vec3(.24,.14,.09):id==3?vec3(.66,.53,.31):id==4?vec3(.56,.36,.25):id==5?vec3(.50,.32,.17):id==6?vec3(.40,.42,.25):id==7?vec3(.74,.68,.52):id==8?vec3(.62,.49,.28):vec3(.78,.16,.11);
 else if(K==1)a=id==1?vec3(.80,.74,.62):id==2?vec3(.26,.16,.11):id==3?vec3(.86,.80,.68):id==4?vec3(.50,.32,.22):id==5?vec3(.40,.26,.15):id==6?vec3(.66,.44,.20):vec3(.86,.34,.10);
 else if(K==2)a=id==1?vec3(.60,.22,.16):id==2?vec3(.26,.16,.11):id==3?vec3(.72,.24,.16):id==4?vec3(.52,.34,.24):id==5?vec3(.40,.26,.15):vec3(.90,.60,.16);
 else a=id==3?vec3(.28,.34,.50):id==4?vec3(.56,.38,.28):id==5?vec3(.40,.26,.15):id==8?vec3(.22,.17,.17):id==9?vec3(.70,.18,.14):vec3(.2,.16,.14);
 float sh=1.,s=.03;for(int i=0;i<24;i++){float d=M(p+n*.01+L*s);sh=min(sh,10.*d/s);if(sh<.02)break;s+=clamp(d,.02,.12);}sh=sat(sh);float df=sat(dot(n,L))*sh;
 vec3 c=a*(vec3(uB.z)*vec3(1.25,1.08,.86)*df+uB.w*vec3(.52,.62,.86)*(.62+.38*n.y));c+=uB.z*.28*vec3(1.,.8,.55)*pow(sat(1.+dot(n,rd)),2.5)*sat(dot(n,L)+.5);
 o=uId==1?idc(id):vec4(sat(c),1);}`;
export const SETS={
 lake0:{fs:LAND,A:[0]},lake1:{fs:LAND,A:[1]},storm:{fs:LAND,A:[2]},night:{fs:LAND,A:[3]},lake4:{fs:LAND,A:[4]},
 bed:{fs:BONE,A:[0]},bones:{fs:BONE,A:[2]},ice:{fs:ICE},skull:{fs:BONE,A:[1]},folk:{fs:FOLK}};
let gl,cv;const pr={};
export function shot(name,w,h,{A,B=[0,0,0,0],p=0,id=0}={}){if(!gl){cv=document.createElement('canvas');gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:true});}
 cv.width=w;cv.height=h;const S=SETS[name];
 if(!pr[S.fs]){const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(name+' '+gl.getShaderInfoLog(x));return x;};const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,S.fs));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));pr[S.fs]=P;}
 const P=pr[S.fs],U=n=>gl.getUniformLocation(P,n);gl.useProgram(P);if(!gl.q){gl.q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gl.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U('uR'),w,h);gl.uniform1i(U('uId'),id);gl.uniform1f(U('uP'),p);gl.uniform4fv(U('uA'),[...(A||S.A||[0]),0,0,0,0].slice(0,4));gl.uniform4fv(U('uB'),B);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return cv;}
