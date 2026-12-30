// The four people, drawn from code: दादा, बिरजू, काकी, मुनिया. Origin at the feet, y down, facing right (face:-1 mirrors).
import {clamp,lerp,hash,TAU} from './engine/lib.js';
import {INK,push,pop,translate,rotate,scale,shape,fillOnly,stroke,ell,arc,spline,rr,rect,noodle,quad,dot,tx,zoom} from './engine/toon.js';
const C={mouth:'#5a1626',tongue:'#e8606f',white:'#fffdf6'};
export const SK={dada:['#c07c4a','#9d5f36'],birju:['#a9683c','#87502c'],kaki:['#cf9260','#ad7246'],muniya:['#c98652','#a66a3d']};
// ---- face parts
function eye(cx,cy,rx,ry,{lid=0,look=[0,0],pupil=8,skin,shut=0,lash=0,star=0}={}){
 if(shut>0){stroke(arc(cx,cy-ry*.1,rx*.85,ry*.5,shut==2?Math.PI*1.1:Math.PI*.1,shut==2?Math.PI*1.9:Math.PI*.9,14),8);return;}
 shape(ell(cx,cy,rx,ry,36),{fill:C.white,lw:6.5,shade:()=>{const px=cx+look[0]*rx*.5,py=cy+look[1]*ry*.5;dot(px,py,pupil,INK);dot(px-pupil*.35,py-pupil*.4,pupil*.36,'#fff');
  if(star)dot(px+pupil*.4,py+pupil*.35,pupil*.22,'#fff');
  if(lid>0){const y=cy-ry+lid*2*ry;fillOnly([[cx-rx*1.4,cy-ry*1.5],[cx+rx*1.4,cy-ry*1.5],[cx+rx*1.4,y],[cx-rx*1.4,y+ry*.1]],skin,{boil:.5});stroke([[cx-rx*1.3,y+ry*.1],[cx+rx*1.3,y]],6);}}});
 if(lash)for(const k of[0,1])stroke([[cx+rx*(.72+.2*k),cy-ry*(.72-.34*k)],[cx+rx*(1.05+.24*k),cy-ry*(1.02-.3*k)]],5.5);}
export function mouth(cx,cy,mw,{o=0,w=1,sm=0,skew=0}={}){const hw=mw*w/2,k=mw*.24,l=[cx-hw,cy-sm*k+skew*k],r=[cx+hw,cy-sm*k-skew*k];
 if(o<.08){stroke(quad(l,[cx,cy+sm*k*1.3],r,12),7);return;}
 const h=o*mw*.72,P=[...quad(l,[cx,cy-h*.22+sm*k*.3],r,12),...quad(r,[cx,cy+h*1.25+sm*k*.6],l,14)];
 shape(P,{fill:C.mouth,lw:6.5,shade:()=>{fillOnly(ell(cx+hw*.1,cy+h*.86,hw*.62,h*.42,20),C.tongue,{boil:.3});if(o>.2)fillOnly(rect(cx-hw*1.2,cy-h*.9,hw*2.4,h*.95),C.white,{boil:.3});}});}
const brow=(x0,y0,x1,y1,w,col)=>shape(noodle([x0,y0],[x1,y1],(x1>x0?-1:1)*w*.35,w,w*.7),{fill:col,lw:5});
export function hand(x,y,a,r,col,fist){push();translate(x,y);rotate(a);shape(spline(fist?[[-r*.7,-r*.8],[r*.7,-r*.95],[r*1.1,0],[r*.7,r*.95],[-r*.6,r*.85],[-r,0]]:[[-r*.6,-r*.8],[r*.2,-r*.9],[r*.9,-r*1.35],[r*1.15,-r*.95],[r*.85,-r*.5],[r*1.6,-r*.45],[r*1.65,0],[r*1.5,r*.45],[r*.9,r*.9],[-r*.5,r*.85],[-r,0]]),{fill:col,lw:6.5});
 if(!fist)stroke([[r*.8,r*.02],[r*1.45,r*.04]],4);else for(const k of[-.35,.15])stroke([[r*.55,r*k],[r*.98,r*k]],4);pop();}
const sweat=(x,y,s)=>shape(spline([[x,y-17*s],[x+10*s,y+4*s],[x,y+13*s],[x-10*s,y+4*s]]),{fill:'#bfe9ff',lw:5});
// ---- things they hold
export function ladle(x,y,a,{drip=0,goo='#b9a24a',t=0,full=1,L=250}={}){push();translate(x,y);rotate(a);shape(rr(-9,-L*.45,18,L*1.25,8),{fill:'#9a6238',lw:6.5});
 shape([...arc(0,L*.80,52,46,0,Math.PI,18)],{fill:'#59616c',lw:7,shade:()=>fillOnly(rect(8,L*.7,60,100),'#3f4650',{boil:.3})});if(full)shape(ell(0,L*.80,52,13,26),{fill:goo,lw:6});pop();
 if(drip){const px=x-Math.sin(a)*L*.98,py=y+Math.cos(a)*L*.98;for(let k=0;k<3;k++){const u=(t*1.1+k/3)%1,X=px+(k-1)*22;shape(spline([[X-8,py-12],[X+8,py-12],[X+6,py+18+u*34],[X,py+30+u*46],[X-6,py+18+u*34]]),{fill:goo,lw:5});dot(X,py+40+u*170,7*(1-u*.4),goo);}}}
export function okra(x,y,a,s=1){push();translate(x,y);rotate(a);scale(s);shape(spline([[-13,-34],[13,-34],[16,-8],[9,28],[0,52],[-9,28],[-16,-8]]),{fill:'#6fb43f',lw:6,shade:()=>{fillOnly(rect(3,-50,30,120),'#4b8c2c',{boil:.3});stroke([[-5,-30],[-3,34]],3.5,{line:'#9bd35f'});}});shape(spline([[-16,-34],[-6,-46],[-5,-60],[6,-60],[6,-46],[16,-34],[0,-28]]),{fill:'#3f7a2c',lw:5.5});pop();}
export function basket(x,y,n=5,tilt=0){push();translate(x,y);rotate(tilt);for(let i=0;i<n;i++)okra(-52+i*26,-46-8*(i%2),-.5+i*.24,.9);shape([[-88,-34],[88,-34],[62,52],[-62,52]],{fill:'#d9a24e',lw:7,shade:()=>{fillOnly(rect(20,-40,90,110),'#b57f36',{boil:.3});for(let k=0;k<3;k++)stroke([[-90,-14+k*22],[90,-14+k*22]],4,{line:'#8a5a26'});for(let k=0;k<7;k++)stroke([[-78+k*26,-34],[-56+k*19,52]],4,{line:'#8a5a26'});}});shape(noodle([-94,-36],[94,-36],0,18),{fill:'#e8b860',lw:6.5});pop();}
export function gur(x,y,s=1,{a=0,bite=0,shine=0}={}){push();translate(x,y);rotate(a);scale(s);
 let B=[[-90,34],[-100,-12],[-84,-58],[-40,-90],[16,-96],[66,-72],[96,-24],[92,30],[62,62],[8,74],[-52,66]];if(bite)B=[[-90,34],[-100,-12],[-84,-58],[-40,-90],[2,-94],[20,-62],[48,-58],[56,-30],[88,-20],[92,30],[62,62],[8,74],[-52,66]];
 shape(spline(B),{fill:'#dd8f22',lw:7.5,shade:()=>{fillOnly(spline([[-120,26],[-60,44],[-6,30],[40,36],[70,-10],[130,-40],[130,110],[-120,110]]),'#b0621a',{boil:.4});fillOnly([[-76,-26],[-52,-66],[-6,-82],[14,-60],[-20,-44],[-44,-12]],'#ffc659',{boil:.4});fillOnly([[-30,8],[6,-16],[34,4],[10,24]],'#f0a838',{boil:.4});fillOnly([[34,-50],[62,-34],[50,-14],[26,-28]],'#f0a838',{boil:.4});for(let i=0;i<11;i++)dot(-66+hash(i)*136,-40+hash(i*3)*90,3+3*hash(i*7),i%2?'#ffcf73':'#8f4b12');if(shine)fillOnly([[-140+shine*300,-120],[-100+shine*300,-120],[-150+shine*300,100],[-190+shine*300,100]],'rgba(255,255,255,.55)',{boil:0});}});pop();}
export function bowl(x,y,s=1,{fill=0,col='#a8601c',front=1}={}){push();translate(x,y);scale(s);shape(ell(0,-30,112,30,40),{fill:'#8a4a2c',lw:7,shade:()=>{if(fill>0)fillOnly(ell(0,-30+26*(1-fill),108*(.74+.26*fill),27*(.74+.26*fill),40),col,{boil:.4});}});if(front)shape([...arc(0,-30,112,30,Math.PI,0,20),[94,30],[70,52],[40,64],[-40,64],[-70,52],[-94,30]],{fill:'#c8693c',lw:7,shade:()=>{fillOnly(spline([[30,-20],[130,-40],[110,80],[0,90],[60,40]]),'#9d4a28',{boil:.3});for(let k=0;k<7;k++)dot(-84+k*28,22-8*Math.abs(k-3)*.3,5,'#fbf1dc');}});pop();}
// ---- body helpers
function arm(sh,A,{w0=44,w1=34,sleeve,skin,cut=.5,r=22,bangle,over}){const hp=[sh[0]+A.h[0],sh[1]+A.h[1]],n=noodle(sh,hp,A.bend??0,w0,w1),an=Math.atan2(hp[1]-sh[1],hp[0]-sh[0])+(A.wr||0);
 if(over)over(hp);shape(n,{fill:skin,lw:7});if(cut>0){const m=[sh[0]+A.h[0]*cut+(-A.h[1]/Math.hypot(...A.h))*(A.bend??0)*cut*(1-cut)*2,sh[1]+A.h[1]*cut+(A.h[0]/Math.hypot(...A.h))*(A.bend??0)*cut*(1-cut)*2];shape(noodle(sh,m,(A.bend??0)*cut*.5,w0+12,w1+16),{fill:sleeve,lw:7});}
 if(bangle)for(const k of[.80,.87]){const p=[sh[0]+A.h[0]*k,sh[1]+A.h[1]*k];shape(ell(p[0],p[1],8,w1*.62,16,0).map(([x,y])=>{const c=Math.cos(an),s=Math.sin(an),u=x-p[0],v=y-p[1];return[p[0]+u*c-v*s,p[1]+u*s+v*c];}),{fill:k<.85?'#f4c430':'#e23b52',lw:4.5});}
 hand(hp[0],hp[1],an,r,skin,A.fist);return hp;}
const feet=(x,y,col)=>shape(spline([[x-28,y+2],[x-24,y-22],[x+8,y-26],[x+44,y-12],[x+44,y+2]]),{fill:col,lw:6.5});
const REST={h:[14,170],bend:16};
function begin(P){push();translate(P.x,P.y+(P.bob||0));scale((P.s??1)*(P.face??1)*(2-(P.sq??1)),(P.s??1)*(P.sq??1));rotate(P.lean??0);}
const headAt=(P,x,y,f)=>{push();translate(x+(P.hx||0),y+(P.hy||0));rotate(P.tilt??0);f();pop();};
const eyes=(P,a,b,skin,o={})=>{const k=clamp(P.lid??0),w=P.wide??1;eye(a[0],a[1],a[2]*w,a[3]*w,{lid:k,look:P.look||[.3,0],shut:P.shut||(P.blink?1:0),skin,pupil:(o.pupil||8.5)*(w>1.1?.72:1),...o});eye(b[0],b[1],b[2]*w,b[3]*w,{lid:k,look:P.look||[.3,0],shut:P.shut||(P.blink?1:0),skin,pupil:(o.pupil||8.5)*(w>1.1?.72:1)*.95,...o});};
// ---- दादा
function dada(P){const[K,D]=SK.dada;begin(P);for(const s of[-1,1]){shape(noodle([s*44,-120],[s*46,-14],0,40,32),{fill:K,lw:7});feet(s*46,0,'#7a3f22');}
 const dh=spline([[-104,-226],[104,-226],[112,-120],[78,-46],[26,-60],[0,-92],[-26,-58],[-80,-44],[-112,-120]]);shape(dh,{fill:'#fdf6e4',lw:7,shade:()=>{fillOnly(spline([[40,-240],[140,-230],[130,-30],[60,-40],[30,-130]]),'#d9cdb2',{boil:.3});for(const x of[-60,-24,16,58])stroke(quad([x,-220],[x*.5,-150],[x*.7,-70],8),4,{line:'#b9ab8c'});}});
 const A=P.armL||{h:[-40,160],bend:-22},B=P.armR||REST;arm([-92,-372],A,{sleeve:'#f7e7c4',skin:K,w0:48,w1:38,r:26});
 shape(spline([[-50,-424],[50,-424],[106,-384],[132,-290],[118,-214],[0,-196],[-118,-214],[-132,-290],[-106,-384]]),{fill:'#f7e7c4',lw:7.5,shade:()=>{fillOnly(spline([[60,-430],[150,-400],[160,-200],[70,-190],[104,-300]]),'#dcc594',{boil:.4});
  for(const s of[-1,1])fillOnly(s<0?[[-150,-430],[-34,-430],[-52,-190],[-150,-190]]:[[62,-430],[150,-430],[150,-190],[84,-190]],s<0?'#a63f30':'#87302a',{boil:.4});}});
 stroke([[-34,-424],[-54,-206]],6);stroke([[62,-422],[86,-210]],6);for(let k=0;k<3;k++)dot(14,-370+k*44,6,'#8a5a26');
 headAt(P,14,-508,()=>{shape(ell(-86,8,18,26,18),{fill:K,lw:6.5});stroke(arc(-84,8,8,13,1.8,4.6,8),4);
  shape(spline([[-60,-86],[20,-98],[76,-72],[92,-6],[86,54],[44,96],[-16,98],[-66,64],[-86,0]]),{fill:K,lw:7.5,shade:()=>{fillOnly(spline([[-100,-20],[-60,30],[-30,110],[-120,110]]),D,{boil:.4});}});
  eyes(P,[2,-14,29,32],[56,-16,24,29],K);const b=P.brow??0;brow(-30,-56-b*13+b*0,24,-60-b*4+(P.mad?16:0),19,'#fffdf6');brow(40,-60-b*4+(P.mad?16:0),86,-56-b*13,18,'#fffdf6');
  const m=P.mouth||{};mouth(34,74,74,m);
  shape(spline([[34,-8],[58,8],[72,28],[60,46],[34,44],[24,26]]),{fill:K,lw:6.5,shade:()=>fillOnly(ell(58,42,20,10,12),D,{boil:.3})});
  const u=(m.o||0)*10;shape(spline([[42,38],[10,34],[-32,46],[-72,28-u],[-56,62-u*.5],[-12,66],[42,54],[72,63],[106,54-u*.5],[120,22-u],[88,40],[64,35]]),{fill:'#fffdf6',lw:6.5,shade:()=>fillOnly(spline([[-70,64],[0,66],[110,60],[110,90],[-70,90]]),'#d8d2c6',{boil:.3})});
  const T=P.turban||0;push();translate(0,-T-14);shape(spline([[-94,-46],[-104,-92],[-62,-146],[10,-160],[78,-138],[104,-84],[92,-44],[0,-66]]),{fill:'#f08a24',lw:7.5,shade:()=>{fillOnly(spline([[30,-170],[130,-150],[120,-30],[70,-40],[80,-110]]),'#c9631a',{boil:.3});for(const[a,c,b]of[[[-100,-60],[-20,-120],[90,-120]],[[-96,-92],[-10,-146],[60,-146]],[[-60,-52],[40,-84],[104,-84]]])stroke(quad(a,c,b,12),5);}});shape(ell(16,-104,15,18,18),{fill:'#f7d24a',lw:5.5});shape(spline([[-92,-60],[-124,-40],[-132,14],[-112,20],[-100,-20]]),{fill:'#f08a24',lw:6.5});pop();});
 const hp=arm([92,-376],B,{sleeve:'#f7e7c4',skin:K,w0:48,w1:38,r:26,over:P.behindHand});if(P.sweat)sweat(130,-590+(P.sweat%1)*50,1.4);if(P.hold)P.hold(hp);pop();}
// ---- बिरजू
function birju(P){const[K,D]=SK.birju;begin(P);for(const s of[-1,1]){shape(noodle([s*30,-160],[s*34,-14],0,32,28),{fill:K,lw:7});feet(s*34,0,'#5b3a2a');}
 shape(spline([[-72,-300],[72,-300],[84,-90],[0,-78],[-84,-90]]),{fill:'#5f7fc0',lw:7,shade:()=>{fillOnly(rect(24,-320,90,260),'#46619c',{boil:.3});for(let k=0;k<5;k++)stroke([[-90,-270+k*40],[90,-270+k*40]],4.5,{line:'#c9d6f2'});for(let k=0;k<5;k++)stroke([[-64+k*32,-310],[-70+k*35,-70]],4.5,{line:'#c9d6f2'});}});
 const A=P.armL||{h:[-26,190],bend:-18},B=P.armR||{h:[18,190],bend:18};arm([-68,-462],A,{sleeve:'#2fa39a',skin:K,w0:36,w1:28,r:22,cut:.42});
 shape(noodle([4,-480],[12,-540],0,42,40),{fill:K,lw:7});
 shape(spline([[-40,-500],[42,-500],[82,-462],[84,-360],[80,-280],[0,-268],[-80,-280],[-84,-360],[-82,-462]]),{fill:'#2fa39a',lw:7.5,shade:()=>{fillOnly(spline([[40,-510],[110,-480],[110,-260],[50,-260],[66,-380]]),'#1f7a78',{boil:.4});fillOnly([[-14,-510],[30,-510],[12,-440]],K,{boil:.3});}});stroke([[-14,-498],[12,-440],[32,-498]],5);
 shape(spline([[-62,-512],[0,-486],[64,-510],[72,-484],[6,-458],[-66,-482]]),{fill:'#d8433c',lw:6.5,shade:()=>{for(let k=0;k<7;k++)stroke([[-70+k*24,-520],[-60+k*24,-450]],4,{line:'#fbe9d8'});}});shape(noodle([52,-490],[60,-380],-8,34,30),{fill:'#d8433c',lw:6.5,shade:()=>{for(let k=0;k<5;k++)stroke([[30,-470+k*22],[90,-466+k*22]],4,{line:'#fbe9d8'});}});
 headAt(P,14,-620,()=>{shape(ell(-66,8,16,24,18),{fill:K,lw:6.5});shape(spline([[-40,-100],[26,-104],[64,-66],[72,0],[62,66],[28,106],[-14,104],[-52,64],[-68,-10]]),{fill:K,lw:7.5,shade:()=>fillOnly(spline([[-80,-10],[-44,36],[-14,120],[-90,120]]),D,{boil:.4})});
  eyes({...P,lid:P.lid??.34},[2,-10,26,30],[48,-12,21,27],K);const b=P.brow??0;brow(-22,-52-b*12,20,-54-b*6,13,'#241a1c');brow(36,-54-b*6,70,-52-b*12,12,'#241a1c');
  shape(spline([[32,-6],[48,14],[64,30],[54,42],[34,38],[26,24]]),{fill:K,lw:6.5});mouth(28,72,50,P.mouth);const u=((P.mouth||{}).o||0)*4;shape(spline([[40,48-u],[24,42-u],[6,46-u],[-6,40-u],[4,57-u],[24,58-u],[40,54-u],[52,58-u],[66,56-u],[74,40-u],[62,46-u],[52,42-u]]),{fill:'#241a1c',lw:4});
  shape(spline([[-64,-14],[-84,-70],[-66,-120],[-30,-128],[-24,-158],[4,-130],[34,-156],[40,-126],[76,-124],[72,-84],[84,-60],[44,-78],[20,-66],[-6,-82],[-32,-60],[-44,-24]]),{fill:'#2c2028',lw:7,shade:()=>fillOnly(spline([[-50,-90],[-20,-116],[20,-112],[-10,-100]]),'#5a4452',{boil:.3})});});
 const hp=arm([70,-464],B,{sleeve:'#2fa39a',skin:K,w0:36,w1:28,r:22,cut:.42,over:P.behindHand});if(P.sweat)sweat(100,-700+(P.sweat%1)*50,1.3);if(P.hold)P.hold(hp);pop();}
// ---- काकी
function kaki(P){const[K,D]=SK.kaki,SA='#d2336f',SB='#a11f55',G='#f6c033';begin(P);for(const s of[-1,1])feet(s*36,0,K);
 const A=P.armL||{h:[-30,150],bend:-20},B=P.armR||REST;
 shape(spline([[-76,-262],[76,-262],[126,-130],[132,-22],[0,-8],[-132,-22],[-126,-130]]),{fill:SA,lw:7.5,shade:()=>{fillOnly(spline([[50,-280],[150,-260],[160,0],[60,0],[84,-120]]),SB,{boil:.4});fillOnly(rect(-160,-44,320,26),G,{boil:.4});for(const x of[-60,-20,24,64])stroke(quad([x*.6,-250],[x*.8,-140],[x*1.3,-46],8),4,{line:SB});}});
 arm([-78,-366],A,{sleeve:'#f3b53a',skin:K,w0:42,w1:32,r:23,cut:.34,bangle:1});
 shape(spline([[-46,-410],[46,-410],[92,-370],[104,-300],[86,-240],[0,-228],[-86,-240],[-104,-300],[-92,-370]]),{fill:'#f3b53a',lw:7.5,shade:()=>{fillOnly(spline([[-120,-430],[-10,-430],[120,-250],[90,-200],[-120,-200]]),SA,{boil:.4});}});stroke(quad([-20,-412],[40,-350],[98,-268],10),13,{line:G});stroke(quad([-20,-412],[40,-350],[98,-268],10),3);
 headAt(P,10,-488,()=>{shape(spline([[-30,-122],[44,-116],[92,-66],[100,10],[84,84],[30,112],[-50,112],[-104,84],[-122,10],[-98,-76]]),{fill:SA,lw:7.5,shade:()=>fillOnly(spline([[-130,-40],[-90,20],[-60,130],[-140,130]]),SB,{boil:.4})});
  shape(spline([[-30,-82],[40,-84],[78,-48],[86,10],[72,64],[30,92],[-18,88],[-56,56],[-70,0],[-62,-50]]),{fill:K,lw:7,shade:()=>{fillOnly(spline([[-90,0],[-50,40],[-20,110],[-100,110]]),D,{boil:.4});fillOnly(ell(-26,36,17,11,16),'#e88a72',{boil:.3});fillOnly(ell(74,34,13,10,16),'#e88a72',{boil:.3});}});
  shape(spline([[-70,-20],[-60,-66],[-20,-88],[24,-84],[14,-66],[-30,-50],[-52,-14]]),{fill:'#2c2028',lw:6});shape(spline([[24,-84],[60,-72],[84,-34],[62,-52],[34,-64]]),{fill:'#2c2028',lw:6});stroke(quad([-100,-70],[-20,-140],[86,-76],14),11,{line:G});
  eyes(P,[2,-8,27,30],[54,-10,22,27],K,{lash:1});const b=P.brow??0;stroke(quad([-26,-42-b*10],[0,-54-b*12],[24,-44-b*4+(P.mad?10:0)],8),8);stroke(quad([42,-44-b*4+(P.mad?10:0)],[60,-54-b*12],[80,-42-b*10],8),8);dot(33,-52,8,'#d81f3a');
  shape(spline([[32,-2],[46,12],[60,26],[50,38],[32,35],[24,22]]),{fill:K,lw:6.5});stroke(ell(56,40,9,10,14),4.5,{line:'#e0a11c'});mouth(30,60,48,P.mouth);});
 const hp=arm([80,-368],B,{sleeve:'#f3b53a',skin:K,w0:42,w1:32,r:23,cut:.34,bangle:1,over:P.behindHand});if(P.sweat)sweat(130,-560+(P.sweat%1)*50,1.3);if(P.hold)P.hold(hp);pop();}
// ---- मुनिया
function muniya(P){const[K,D]=SK.muniya;begin(P);for(const s of[-1,1]){shape(noodle([s*24,-90],[s*26,-12],0,24,22),{fill:K,lw:6.5});feet(s*26,0,'#d8433c');}
 const A=P.armL||{h:[-20,96],bend:-12},B=P.armR||{h:[16,98],bend:12};arm([-48,-196],A,{sleeve:'#ffd23f',skin:K,w0:26,w1:22,r:18,cut:.36});
 shape(spline([[-34,-222],[34,-222],[62,-160],[92,-62],[0,-46],[-92,-62],[-62,-160]]),{fill:'#ffd23f',lw:7,shade:()=>{fillOnly(spline([[24,-230],[110,-200],[120,-40],[40,-40],[52,-120]]),'#e0a51e',{boil:.4});fillOnly(rect(-120,-86,240,18),'#e2404a',{boil:.4});for(let i=0;i<8;i++)dot(-52+hash(i)*100,-190+hash(i*3)*90,5,'#e2404a');}});
 headAt(P,6,-296,()=>{const sw=(P.sway||0);for(const s of[-1,1]){push();translate(s*84,-12);rotate(s*(.2+sw*.25));shape(spline([[-12*s,-14],[34*s,-6],[52*s,40],[34*s,92],[14*s,60],[4*s,20]]),{fill:'#2c2028',lw:7,shade:()=>fillOnly(ell(30*s,30,7,26,10),'#5a4452',{boil:.3})});for(const q of[-1,1])shape(spline([[0,0],[q*22,-20],[q*28,4],[q*18,18]]),{fill:'#e2404a',lw:5.5});dot(0,0,7,'#a81f2c');pop();}
  shape(spline([[0,-100],[70,-78],[98,-14],[84,50],[34,88],[-34,88],[-84,50],[-98,-14],[-70,-78]]),{fill:K,lw:7.5,shade:()=>{fillOnly(spline([[-110,0],[-66,46],[-30,110],[-120,110]]),D,{boil:.4});fillOnly(ell(-48,40,18,11,16),'#ec8b72',{boil:.3});fillOnly(ell(74,40,16,11,16),'#ec8b72',{boil:.3});}});
  shape(spline([[-96,-6],[-100,-60],[-56,-104],[0,-114],[56,-104],[100,-60],[96,-10],[66,-52],[14,-68],[-10,-54],[-60,-46]]),{fill:'#2c2028',lw:7,shade:()=>fillOnly(spline([[-60,-76],[-10,-98],[36,-94],[-10,-84]]),'#5a4452',{boil:.3})});
  eyes(P,[-14,2,30,34],[48,1,26,32],K,{pupil:11.5,star:1});const b=P.brow??0;stroke(quad([-42,-40-b*8],[-16,-52-b*10],[8,-42-b*4],8),7);stroke(quad([32,-42-b*4],[52,-52-b*10],[74,-40-b*8],8),7);stroke(quad([18,26],[28,34],[34,26],6),6);mouth(20,56,46,P.mouth);});
 const hp=arm([50,-196],B,{sleeve:'#ffd23f',skin:K,w0:26,w1:22,r:18,cut:.36,over:P.behindHand});if(P.hold)P.hold(hp);pop();}
export const CAST={dada,birju,kaki,muniya};
