// Nine painted shots. Every frame is repainted from knife strokes; only what the story moves moves.
import {Impasto,Strokes,hex,shade,mixc,KNIFE,BRUSH,DAB,LINE} from './engine/impasto.js';
import {clamp,lerp,ss,seg,eo,eio,back,hash} from './common.js';
import {geo,MAP} from './geo.js';
import {at,CUT,DUR,HIT} from './timeline.js';
import {captions} from './captions.js';
const W=1080,H=1920,PW=1240,PH=2200,PI=Math.PI,q=new URLSearchParams(location.search);
let E,P={},D=new Strokes(8192);
const c=(h,k=1)=>shade(hex(h),k);
const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
const key=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=0;i<ks.length-1;i++){const[a,v,e]=ks[i],[b,w]=ks[i+1];if(t<b)return lerp(v,w,(e||eio)((t-a)/(b-a)));}return ks[ks.length-1][1];};
const lin=x=>x;
async function load(n){if(P[n])return P[n];const m=await(await fetch(`/w/pl/${n}.json`)).json(),o={};await Promise.all(Object.keys(m).map(async k=>{const b=new Float32Array(await(await fetch(`/w/pl/${n}.${k}.bin`)).arrayBuffer());const im=new Image();im.src=`/w/pl/${n}.${k}.png`;await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);o[k]={b:E.batch(b),tex:E.texture(cv),...m[k]};}));return P[n]=o;}
function plate(p,o){const M=o.M||[1,0,0,1,0,0],T=o.appear,D0=o.span??.62;const on=T!==undefined&&o.t<T+D0;const ua=T===undefined?1:seg(o.t,T+D0*.55,T+D0);if(ua>0&&!o.noUnder)E.under(p.tex,p.w,p.h,{...o,M,alpha:(o.alpha??1)*ua});E.draw(p.b,{...o,M,appear:on?T:-1e6,appDur:.13});}
const flush=o=>{if(D.n)E.drawNow(D.data(),o);D.clear();};
// camera for one depth layer: z = push, k = how much of it this layer takes, A = the point we move toward
const layer=(A,c0,z,k,dx=0,dy=0)=>{const zz=1+(z-1)*k;return{x:A[0]-(A[0]-c0[0])/zz+dx*k,y:A[1]-(A[1]-c0[1])/zz+dy*k,zoom:zz,rot:0};};
const shake=(t,a)=>[a*(Math.sin(t*61)+Math.sin(t*97+1)),a*(Math.sin(t*71+2)+Math.sin(t*113))];
const dab=(x,y,r,col,o={})=>D.push({x,y,ang:o.ang||0,len:r*2,wid:(o.w||r*2),c:col,c2:o.c2||col,type:o.type??DAB,alpha:o.alpha??1,hgt:o.hgt??1,seed:o.seed??x*.013+y*.017,taper:o.taper||0});
const line=(pts,wid,col,o={})=>{for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[d,e]=pts[i+1],L=Math.hypot(d-a,e-b);D.push({x:(a+d)/2,y:(b+e)/2,ang:Math.atan2(e-b,d-a),len:L*(o.over??1.12),wid:typeof wid==='function'?wid(i/(pts.length-1)):wid,c:col,c2:o.c2||col,type:o.type??KNIFE,alpha:o.alpha??1,hgt:o.hgt??1,seed:(o.seed||0)+i*1.7});}};
// ---- weather
function snow(t,n,{vx=60,vy=130,r=[2,6],alpha=.8,seed=1,col='#f4f6fb'}={}){for(let i=0;i<n;i++){const h=hash(i*3.1+seed),k=.5+h,x=((hash(i+seed*7)*1400+t*vx*k+22*Math.sin(t*1.3+i))%1400+1400)%1400-160,y=((hash(i*1.7+seed)*2200+t*vy*k)%2200)-140;dab(x,y,lerp(r[0],r[1],h*h),c(col),{alpha:alpha*(.5+.5*h),seed:i});}}
function hail(t,t0,n,o={}){const a=ss(seg(t,t0,t0+.5));for(let i=0;i<n*a;i++){const h=hash(i*2.3+5),v=1500+900*h,r=lerp(5,17,h*h),x=((hash(i*5.1)*1500+t*-300*(.6+h))%1500+1500)%1500-200,y=((hash(i*1.3)*2300+t*v)%2300)-190;D.push({x:x+12,y:y-60,ang:1.77,len:90+70*h,wid:r*.7,c:c('#aeb9d6'),type:LINE,alpha:.45,seed:i,hgt:.4});dab(x,y,r,c('#f2f5fc'),{c2:c('#a9b8d8'),seed:i*1.1});}}
const bird=(x,y,s,ph,col='#2a2433')=>{const f=Math.sin(ph)*.55,C=c(col);for(const g of[-1,1]){const ex=x+g*s*.55,ey=y-s*.30*f-s*.05;line([[x,y],[ex,ey],[x+g*s*1.05,ey+s*.16+s*.12*f]],u=>s*(.20-.09*u),C,{over:1.25});}D.push({x,y:y+s*.03,ang:.1,len:s*.5,wid:s*.15,c:C,type:BRUSH,seed:3});};
// a walking or standing person: frames of one step, eleven a second
const person=(pl,x,y,h,t,o,{step=11,still=false,flip=1,frame0=0,grey}={})=>{const n=Object.keys(pl).length-1,p=still?pl.still:pl['p'+((Math.floor(t*step)+frame0)%n+n)%n],s=h/540;plate(p,{...o,grey:grey??o.grey,M:[s*flip,0,0,s,x-150*s*flip,y-541*s],appear:undefined});};
const shadow=(x,y,w,a=.5)=>{for(let i=0;i<5;i++)D.push({x:x+w*(.25+i*.16),y:y+3+i*2,ang:.06,len:w*.42,wid:w*.085,c:c('#2b2c44'),type:KNIFE,alpha:a*(1-i*.17),seed:i+x*.01});};
function land(p,t,A,z,o,{dx=0,dy=0,c0=[620,1100],between}={}){const L=k=>layer(A,c0,z,k,dx,dy);plate(p.back,{...o,t,cam:L(.35)});if(between)between(L(.35));plate(p.mid,{...o,t,cam:L(.68)});plate(p.front,{...o,t,cam:L(1)});return L(1);}
const LOOK={dawn:{expo:1.03,sat:1.10,contrast:1.06,vig:.26,spec:.24,shin:26},ice:{expo:1.0,sat:1.1,contrast:1.07,vig:.30,spec:.34,shin:24},old:{expo:1.0,sat:1.05,contrast:1.08,vig:.36,spec:.2,gain:[1.03,1,.94]},storm:{expo:1.12,sat:1.08,contrast:1.12,vig:.38,spec:.3},skull:{expo:.88,sat:.92,contrast:1.10,vig:.42,gain:[1,.99,1.10],spec:.30,light:[-.85,-.42,.38],dif:.36},dna:{expo:1.08,sat:1.15,contrast:1.08,vig:.34,spec:.35},map:{expo:1.04,sat:1.12,contrast:1.06,vig:.30,spec:.22,light:[-.6,-.6,.6]},night:{expo:1.18,sat:1.12,contrast:1.10,vig:.34,spec:.26},gold:{expo:1.20,sat:1.12,contrast:1.05,vig:.24,spec:.28,light:[-.8,-.45,.5]}};
const LK=[600,1930],C0=[620,1240];                                     // the lake in the wide picture
const G={grey:0,reveal:-1e6};
export const SHOTS=[
{id:'S1',t0:0,pl:['lake0'],look:'dawn',draw(t,tr){const z=lerp(1,1.30,eio(seg(t,-.4,CUT.ice+.5)));const cam=land(P.lake0,t,LK,z,{...G,...tr},{c0:C0});
  for(let i=0;i<3;i++)bird(330+t*95+i*74,470-t*20+i*42+(i%2)*26,38-i*6,t*9+i*1.8);flush({t,cam:layer(LK,[620,1100],z,.5),grey:0,run:0});
  snow(t,70,{vx:150,vy:46,alpha:.75});flush({t,grey:0,run:0});}},
{id:'S2',t0:CUT.ice,pl:['ice','bed'],look:'ice',draw(t,tr){const a=CUT.ice,z=key(t,[[a,1.0,lin],[at(4.1),1.10,eo],[CUT.ranger+.6,1.34]]);const cam={x:key(t,[[a,620],[at(4.1),610],[CUT.ranger,585]]),y:key(t,[[a,1100],[at(4.1),1095],[CUT.ranger+.4,1040]]),zoom:z,rot:lerp(-.05,.05,seg(t,a,CUT.ranger))};
  const tb=at(3.02),o={t,cam,...G};if(t<tb+1.5)plate(P.ice.all,{...o,...tr});
  // the ice splits, then the knife lays dark water over it
  const g=eo(seg(t,a+.35,tb+.25));if(g>0&&t<tb+1.2){for(let k=0;k<9;k++){const an=k/9*6.28+.5*hash(k),n=11,pts=[];for(let i=0;i<=n;i++){const r=i/n*900*g*(.6+.5*hash(k*3));pts.push([583+Math.cos(an+.35*(hash(k*31+i)-.5))*r+26*(hash(i*7+k)-.5),1078+Math.sin(an+.35*(hash(k*17+i)-.5))*r+26*(hash(i*5+k)-.5)]);}line(pts,u=>17*(1-u*.75),c('#0e3a4c'),{c2:c('#1d6478'),seed:k*20});}flush({...o,run:0});}
  if(t>tb)plate(P.bed.all,{...o,appear:tb,span:1.45});
  if(t>tb+.8){const k=ss(seg(t,tb+.8,tb+1.5));for(let i=0;i<34;i++){const x=80+hash(i*3)*1080,y=130+hash(i*7+1)*1940,s=Math.sin(t*1.9+i*1.7);D.push({x:x+s*24,y:y+14*Math.cos(t*1.4+i),ang:.4*s+i,len:120+60*hash(i),wid:7+5*hash(i*9),c:c('#9fe0d2'),type:BRUSH,bend:.35*s,alpha:.17*k*(.6+.4*s),hgt:.25,seed:i});}
   for(let i=0;i<9;i++){const x=hash(i*5+2)<.5?lerp(-20,110,hash(i)):lerp(1130,1260,hash(i)),y=260+i*200+18*Math.sin(t*.8+i);D.push({x:x+10*Math.sin(t*.7+i),y,ang:i+t*.06,len:230,wid:130,c:c('#dcecf5'),c2:c('#9cc4d8'),type:KNIFE,alpha:k,seed:i*3,skew:.5});}
   for(let i=0;i<16;i++){const u=((t*.35+hash(i*11))%1);dab(200+hash(i*13)*840+10*Math.sin(t*4+i),1900-u*1500,4+6*hash(i),c('#d8f4ee'),{alpha:.55*k*Math.sin(u*PI)});}flush({...o,run:.2});}}},
{id:'S3',t0:CUT.ranger,pl:['lake1','ranger','bones'],look:'old',draw(t,tr){const a=CUT.ranger,z=key(t,[[a,1.02,lin],[CUT.storm+.6,1.20]]);const o={grey:1,reveal:1e6,tint:[1.05,1,.90],...tr};const A=[620,1150];const dx=lerp(-46,34,ss(seg(t,a,CUT.storm)));const cam=land(P.lake1,t,A,z,o,{dx,c0:[620,1150]});
  const n=seg(t,a+.18,a+.5);if(n<=0)return;const oo={t,cam,grey:0,reveal:-1e6,alpha:n};
  const stop=at(9.55),k=eo(seg(t,a-.6,stop)),x=lerp(250,395,k),y=lerp(1620,1490,k),h=lerp(880,700,k);
  shadow(x-34,y-12,h*.36,.5*n);flush({...oo,grey:0});
  for(const[bx,by,s]of[[1050,1415,.24],[640,1420,.20],[850,1490,.42]]){const u=s*lerp(.9,1,back(seg(t,a+.2,a+.7)));shadow(bx-30,by+50*s/.36,420*s,.42*n);flush({...oo});plate(P.bones.all,{...oo,M:[u,0,0,u,bx-540*u,by-540*u]});}
  person(P.ranger,x,y,h,t,oo,{still:t>stop,step:12});
  for(let i=0;i<12;i++){const u=(t*.22+hash(i*3))%1;dab(-40+u*1300,1500-hash(i)*900+20*Math.sin(t*2+i),3+3*hash(i*7),c('#f3ead2'),{alpha:.5*Math.sin(u*PI)*n});}flush({t,cam,grey:0,run:0});}},
{id:'S4',t0:CUT.storm,pl:['storm','pil1','pil2'],look:'storm',draw(t,tr){const a=CUT.storm,dv=at(13.34),hl=at(14.55);const amp=(t>dv?4*Math.exp(-(t-dv)*2.5):0)+(t>hl?3.2*ss(seg(t,hl,hl+.4)):0);const[sx,sy]=shake(t,amp);const z=lerp(1.03,1.22,ss(seg(t,a,CUT.skull)));const PK=[530,800];
  const cam=land(P.storm,t,[600,980],z,{...G,...tr},{dx:sx,dy:lerp(46,-40,ss(seg(t,a,dv+.4)))+sy,between(L){const g=eo(seg(t,dv-.05,dv+.5));if(g<=0)return;const f=.80+.20*Math.sin(t*17)*Math.sin(t*7);
    for(let r=0;r<3;r++)for(let i=0;i<30;i++){const an=-PI*(.02+.96*(i+.5*r%1)/30),R=165+r*150+60*hash(i+r*40)+40*g,l=(130+170*hash(i*3+r))*g;D.push({x:PK[0]+Math.cos(an)*R,y:PK[1]+Math.sin(an)*R,ang:an,len:l,wid:(20+26*hash(i*9+r))*(1-r*.15),c:c(['#ffe49a','#f3aa3a','#c65a22'][r]),c2:c(['#ffd460','#e0761f','#7c2630'][r]),type:KNIFE,alpha:clamp(g*1.4-r*.25)*f*(r==2?.75:.95),seed:i+r*50});}flush({t,cam:L,grey:0,run:.8});}});
  // the pilgrims climb across the snow
  const n=seg(t,a+.2,a+.55);if(n>0){const slow=t<hl?t:hl+(t-hl)*.45;for(let i=6;i>=0;i--){const x=170+i*158+(slow-a)*58-150,y=1420-x*.115+10*Math.sin(i*2.1),h=268+14*Math.sin(i*4);shadow(x-20,y,110,.45*n);flush({t,cam,grey:0});person(i%3==1?P.pil2:P.pil1,x,y,h,slow+i*.21,{t,cam,...G,alpha:n},{step:9,frame0:i*3});}}
  snow(t,90,{vx:-420,vy:330,r:[2,7],alpha:.7,seed:4});hail(t,hl-.15,95);flush({t,grey:0,run:0});
  // lightning
  for(const[tt,x0,s]of[[dv,760,1],[dv+.62,300,2],[hl+.35,880,3]]){const u=t-tt;if(u<0||u>.26)continue;const pts=[];let x=x0;for(let i=0;i<=13;i++){pts.push([x,-20+i*66]);x+=(hash(i*3+s*17)-.5)*120;}const al=u<.05?1:(Math.sin(u*90)>-.2?1-u*3:.2);line(pts,u=>20*(1-u*.6),c('#fffbe6'),{c2:c('#cfd8ff'),type:KNIFE,alpha:al,over:1.2,seed:s});const b=pts.slice(5,10).map(([a,b],i)=>[a+i*i*13*(s%2?1:-1),b+i*8]);line(b,9,c('#eef0ff'),{alpha:al,over:1.2});flush({t,cam:layer([600,980],[620,1100],z,.35),grey:0,run:0});}},
 post(t){const dv=at(13.34),hl=at(14.55);let f=0;for(const x of[dv,dv+.62,hl+.35])if(t>x)f=Math.max(f,Math.exp(-(t-x)*11));return{expo:.90+f*.95,gain:[1,1,1+.06*f]};}},
{id:'S5',t0:CUT.skull,cut:true,pl:['skull'],look:'skull',draw(t,tr){const a=CUT.skull,u=t-HIT;const[sx,sy]=shake(t,u>0?16*Math.exp(-u*7):0);const z=key(t,[[a,1.02,lin],[HIT,1.16,lin],[HIT+.12,1.30,eo],[CUT.dna+.6,1.36]]);const cam={x:layer([640,960],[620,1100],z,1).x+sx,y:layer([640,960],[620,1100],z,1).y+sy,zoom:z,rot:lerp(-.015,.02,seg(t,a,CUT.dna))};const o={t,cam,...G};plate(P.skull.all,{...o,...tr});
  const I=[600,935];                                     // where the stone strikes
  if(u>-.02){const g=eo(seg(u,0,.16));const R=[[-2.9,250],[-2.15,170],[-.12,190],[.55,330],[1.45,230],[2.35,280]];const walk=(x,y,an,L,k,n=7)=>{const p=[[x,y]];for(let i=0;i<n;i++){const d=an+(i%2?1:-1)*(.30+.45*hash(i*5+k*13)),l=L/n*(.6+.8*hash(i*3+k*7))*g;x+=Math.cos(d)*l;y+=Math.sin(d)*l*.85;p.push([x,y]);}return p;};
   const crack=(p,w,k)=>{line(p.map(([x,y])=>[x+4,y+5]),v=>w*.7*(1-v*.8),c('#fff3d2'),{over:1.05,alpha:.75,seed:k+50});line(p,v=>w*(1-v*.85)+1.5,c('#3b2216'),{c2:c('#5c3720'),over:1.15,seed:k});};
   R.forEach(([an,L],k)=>{const p=walk(I[0]+Math.cos(an)*26,I[1]+Math.sin(an)*20,an,L,k);crack(p,13,k*9);const j=p[3],d=an+(k%2?.95:-.95);crack(walk(j[0],j[1],d,L*.45,k+20,4),7,k*9+5);});
   for(let i=0;i<9;i++){const an=i/9*6.28,r=(20+16*hash(i*3))*g;D.push({x:I[0]+Math.cos(an)*r,y:I[1]+Math.sin(an)*r*.8,ang:an+1.3,len:46*g,wid:30*g,c:c(i%3?'#6d4428':'#8d6540'),c2:c('#3b2216'),type:KNIFE,seed:i});}for(let i=0;i<4;i++)D.push({x:I[0]+(hash(i)-.5)*30,y:I[1]+(hash(i*5)-.5)*22,ang:i*1.1,len:40*g,wid:24*g,c:c('#2a170f'),c2:c('#45291a'),type:KNIFE,seed:i+70});flush({...o,run:0});}
  // small stones bounce, the big one falls on the word
  for(let i=0;i<26;i++){const T=a-.3+hash(i*3.7)*2.9,v=t-T;if(v<-.25||v>.9)continue;const x=70+hash(i*9.1)*1100,gy=1500+hash(i*2.2)*380,r=9+10*hash(i*6);if(v<0){const y=gy+v*2600;D.push({x,y:y-50,ang:PI/2,len:110,wid:r*.7,c:c('#93a6cf'),type:LINE,alpha:.5,seed:i,hgt:.4});dab(x,y,r,c('#eef3fc'),{c2:c('#9fb1d6')});}else{const b=Math.abs(Math.sin(Math.min(v*7,PI)))*110*Math.exp(-v*2);dab(x+v*60*(hash(i)-.5)*3,gy-b,r,c('#eef3fc'),{c2:c('#8fa3cb'),alpha:1-seg(v,.6,.9)});}}
  if(u<0&&u>-.30){const y=I[1]+u*3900;D.push({x:I[0]+14,y:y-150,ang:PI/2,len:320,wid:34,c:c('#b9c8ea'),type:LINE,alpha:.6,seed:2,hgt:.4});dab(I[0],y,44,c('#f7faff'),{c2:c('#a9bce2'),seed:7});}
  if(u>=0&&u<.8)for(let i=0;i<30;i++){const an=-PI*hash(i*3),v=500+700*hash(i*7),x=I[0]+Math.cos(an)*v*u,y=I[1]+Math.sin(an)*v*u+1500*u*u,ice=i%2;D.push({x,y,ang:u*14+i,len:ice?26:20,wid:ice?17:10,c:c(ice?'#eef4ff':'#e8d3a4'),c2:c(ice?'#9fb4dc':'#8a6a42'),type:KNIFE,alpha:1-seg(u,.5,.8),seed:i});}flush({...o,run:0});},
 post(t){const u=t-HIT;return{expo:u<0?.86:.88+.7*Math.exp(-u*14)};}},
{id:'S6',t0:CUT.dna,pl:['studio'],look:'dna',draw(t,tr){const a=CUT.dna,z=lerp(1.0,1.14,ss(seg(t,a,CUT.map+.4)));const cam={x:620,y:lerp(1190,1010,ss(seg(t,a,CUT.map))),zoom:z,rot:lerp(.16,-.02,eo(seg(t,a,CUT.map)))};const o={t,cam,...G};plate(P.studio.all,{...o,...tr});
  const g=eo(seg(t,a+.02,a+.75)),L=[],N=74,cx=620,R=232,sp=30,ph0=t*2.3;for(let i=0;i<N;i++){const v=i/(N-1);if(Math.abs(v-.5)>g*.52)continue;const y=1100+(i-N/2)*sp,ph=ph0+i*.205;for(const s of[0,PI]){const x=cx+Math.sin(ph+s)*R,zz=Math.cos(ph+s),x2=cx+Math.sin(ph+s+.205)*R;const b=.45+.55*(zz*.5+.5);L.push({z:zz,o:{x,y,ang:Math.atan2(sp,x2-x),len:62+16*zz,wid:46+20*zz,c:c(s?'#ffb03a':'#4fd0d8',b*1.08),c2:c(s?'#e4572a':'#2a78c4',b),type:KNIFE,seed:i+s*40}});}
   if(i%2==0){const C=['#f25c54','#f7d154','#7bd389','#b08cf0'],k=i/2%4;for(let j=1;j<8;j++){const f=j/8,x=cx+Math.sin(ph)*R*(1-2*f),zz=Math.cos(ph)*(1-2*f),b=.42+.5*(zz*.5+.5);L.push({z:zz-.05,o:{x,y:y+6,ang:0,len:Math.abs(Math.sin(ph))*R*2/7+16,wid:19+7*zz,c:c(C[f<.5?k:(k+2)%4],b),type:KNIFE,seed:i*3+j}});}}}
  for(let i=0;i<26;i++){const h=hash(i*7);dab(60+hash(i*3)*1120,((hash(i*5)*2300-t*60*(1+h))%2300+2300)%2300-50,5+15*h*h,c(i%3?'#5fb7cf':'#ffcf6a'),{alpha:.30+.3*h});}flush({...o,run:0});
  L.sort((p,q)=>p.z-q.z).forEach(p=>D.push(p.o));flush({...o,run:.12});}},
{id:'S7',t0:CUT.map,pl:['map'],look:'map',draw(t,tr){const cam=mapCam(t),o={t,cam,...G};plate(P.map.all,{...o,...tr});const h=mapHead(t);
  // the painted route
  if(h>0){const n=Math.ceil(110*h),A=[],s=1/cam.zoom;for(let i=0;i<=n;i++)A.push(path(Math.min(h,i/110)));line(A.map(([x,y])=>[x+4,y+9]),20*s,c('#3a1710'),{alpha:.55,over:1.3,seed:1});line(A,17*s,c('#ffb21f'),{c2:c('#ff7a1a'),over:1.35,seed:2});line(A,6*s,c('#fff0b0'),{over:1.3,seed:3});}
  for(let i=0;i<14;i++){const T=at(22.10)+i*.045,k=back(seg(t,T,T+.22));if(k<=0)continue;const lag=(i%7)*.013+.004*(i>6),f=h>0?Math.max(0,h-lag*Math.min(1,h*6)):0;const p=path(f),an=i/14*6.28+t*.9,r=(h>.985?lerp(46,30,1):lerp(52,20,seg(h,0,.12)))/cam.zoom*1.15;const x=p[0]+Math.cos(an)*r*(i%2?1.25:.7),y=p[1]+Math.sin(an)*r*(i%2?.95:.6),R=13*k/cam.zoom;dab(x,y,R*1.9,c('#ff8a1c'),{alpha:.30});dab(x,y,R,c('#fff6cc'),{c2:c('#ffc83a'),seed:i});}
  const e=t-tArr;if(e>0){for(let k=0;k<2;k++){const r=(30+260*eo(seg(e,k*.16,.7+k*.16)))/cam.zoom,al=1-seg(e,k*.16,.75+k*.16),p=path(1);for(let i=0;i<26;i++){const an=i/26*6.28;D.push({x:p[0]+Math.cos(an)*r,y:p[1]+Math.sin(an)*r,ang:an+PI/2,len:r*.27,wid:13/cam.zoom,c:c('#ffe28a'),c2:c('#ff9a2a'),type:KNIFE,alpha:al,seed:i+k*30});}}}
  flush({...o,run:.1});}},
{id:'S8',t0:CUT.night,pl:['night','trav'],look:'night',draw(t,tr){const a=CUT.night,z=lerp(1.20,1.03,ss(seg(t,a-.2,CUT.dawn+.4)));const A=[600,1200];const L0=layer(A,[620,1100],z,.2);
  const cam=land(P.night,t,A,z,{...G,...tr},{between(){const n=seg(t,a+.25,a+.8);if(n<=0)return;for(let i=0;i<120;i++){const x=hash(i*3.3)*1240,y=60+hash(i*7.1)*hash(i*2.9)*760,h=hash(i*5.7),tw=.55+.45*Math.sin(t*(2+3*h)+i);dab(x,y,1.8+4*h*h,c(h>.8?'#ffe9b8':'#dfe9ff'),{alpha:n*tw});}
    // stars gather into a question mark
    const Q=[];for(let i=0;i<=15;i++){const an=-PI*1.02+i/15*PI*1.32;Q.push([640+Math.cos(an)*125,420+Math.sin(an)*120]);}Q.push([668,560],[646,588],[640,620],[640,652],[640,740]);const m=eio(seg(t,at(26.15),at(27.05)));if(t>at(25.6))Q.forEach(([x,y],i)=>{const u=eio(clamp(m*1.5-i*.022)),X=lerp(hash(i*9)*1240,x,u),Y=lerp(80+hash(i*4)*640,y,u),r=lerp(4,i==20?17:12.5,u)*(1+.12*Math.sin(t*5+i));dab(X,Y,r*2.1,c('#ffb648'),{alpha:.26*u});dab(X,Y,r,c('#fff3c4'),{c2:c('#ffc95a'),alpha:seg(t,at(25.6),at(25.9)),seed:i});});
    const s=seg(t,at(25.35),at(25.35)+.45);if(s>0&&s<1){const x=lerp(1150,420,s),y=lerp(150,420,s);D.push({x:x+90,y:y-33,ang:PI-.35,len:240,wid:9,c:c('#ffffff'),type:LINE,alpha:Math.sin(s*PI),seed:1});}flush({t,cam:L0,grey:0,run:0});}});
  const n=seg(t,a+.2,a+.6);if(n<=0)return;const o={t,cam,...G,alpha:n},fx=430,fy=1490,h=610,lx=fx+150,ly=fy-205,f=1+.10*Math.sin(t*13)+.06*Math.sin(t*29);
  shadow(fx-120,fy+4,200,.6*n);for(let r=5;r>0;r--)dab(lx,fy+18,60*r*f,c('#ff9a3c'),{w:34*r*f,alpha:.085*n,hgt:.1,seed:r});for(let i=0;i<9;i++)D.push({x:lx+60+16*Math.sin(t*2.1+i*2),y:1335-i*17,ang:0,len:64-i*5,wid:8,c:c('#ffb257'),type:KNIFE,alpha:.5*n*(.6+.4*Math.sin(t*5+i)),seed:i});flush(o);
  person(P.trav,fx,fy,h,0,o,{still:true});
  line([[fx+118,fy-292],[lx,ly-44]],7,c('#3a2a22'),{alpha:n});for(let r=4;r>0;r--)dab(lx,ly,30*r*f,c('#ffab48'),{alpha:.13*n,hgt:.1,seed:r});D.push({x:lx,y:ly,ang:PI/2,len:62,wid:40,c:c('#ffd873'),c2:c('#ff9c2e'),type:KNIFE,alpha:n,seed:4});dab(lx,ly+4,13*f,c('#fffbe0'),{alpha:n});for(const y of[-36,34])D.push({x:lx,y:ly+y,ang:0,len:52,wid:12,c:c('#2a1d1a'),type:KNIFE,alpha:n,seed:y});for(const x of[-22,22])D.push({x:lx+x,y:ly,ang:PI/2,len:66,wid:5,c:c('#2a1d1a'),type:KNIFE,alpha:n,seed:x});flush({...o,run:0});snow(t,34,{vx:30,vy:60,alpha:.5,seed:9});flush({t,grey:0,alpha:n,run:0});}},
{id:'S9',t0:CUT.dawn,pl:['lake4'],look:'gold',draw(t,tr){const a=CUT.dawn,z=lerp(1.26,1.02,eo(seg(t,a-.1,DUR+.6)));const cam=land(P.lake4,t,LK,z,{...G,...tr},{c0:C0,between(L){const n=.55*ss(seg(t,a+.3,a+1.2));for(let i=0;i<13;i++){const an=.12+i*.085,l=1500;D.push({x:-60+Math.cos(an)*l*.55,y:560+Math.sin(an)*l*.55-300,ang:an,len:l,wid:36+24*hash(i),c:c('#ffe7a6'),type:BRUSH,alpha:n*.17*(.6+.4*Math.sin(t*.9+i*1.7)),hgt:.15,seed:i,taper:.5});}flush({t,cam:L,grey:0});}});
  const n=seg(t,a+.3,a+.8);for(let i=0;i<26;i++){const x=440+hash(i*3)*330,y=1520+hash(i*7)*110;D.push({x,y,ang:0,len:26+26*hash(i),wid:5,c:c('#fff0bf'),type:KNIFE,alpha:n*Math.max(0,Math.sin(t*3+i*2.3)),seed:i});}flush({t,cam,grey:0,run:0});
  for(let i=0;i<5;i++)bird(180+(t-a)*105+i*82,760-(t-a)*30+Math.abs(i-2)*36,36-i*2,t*8.5+i*1.4,'#4a2c34');flush({t,grey:0,alpha:n,run:0});for(let i=0;i<30;i++){const u=(t*.13+hash(i*3))%1;dab(hash(i*7)*1080+40*Math.sin(t+i),1950-u*1500,2+4*hash(i),c('#ffe3a0'),{alpha:.7*n*Math.sin(u*PI)});}flush({t,grey:0,run:0});}},
];
// ---- the map journey
const WAY=[[23.6,37.6],[30.5,38.3],[38,37],[46,35.2],[54,34.6],[62,34],[69,33.2],[75,31.8],[79.73,30.26]].map(([a,b])=>geo(a,b));
const tGo=at(23.30),tArr=at(24.62);
function path(u){const n=WAY.length-1,x=clamp(u)*n,i=Math.min(n-1,Math.floor(x)),f=x-i,p=j=>WAY[clamp(j,0,n)],[a,b,d,e]=[p(i-1),p(i),p(i+1),p(i+2)];return[0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*f+(2*a[k]-5*b[k]+4*d[k]-e[k])*f*f+(3*b[k]-a[k]-3*d[k]+e[k])*f*f*f));}
const mapHead=t=>eio(seg(t,tGo,tArr));
function mapCam(t){const h=eio(seg(t,tGo-.06,tArr+.02)),p=path(h),z=key(t,[[CUT.map,1.14,lin],[tGo-.1,1.24,eio],[(tGo+tArr)/2,.80,eio],[tArr+.1,1.22,lin],[CUT.night+.7,1.32]]);return{x:p[0]+20,y:p[1]+90/z,zoom:z,rot:lerp(.05,-.05,h)};}
export const mapXY=(t,w)=>{const m=mapCam(t),p=path(w),a=Math.cos(m.rot),b=Math.sin(m.rot),x=p[0]-m.x,y=p[1]-m.y;return[(a*x-b*y)*m.zoom+W/2,(b*x+a*y)*m.zoom+H/2];};
export async function setup(cv){E=new Impasto(cv,{W,H,ss:+(q.get('ss')||2)});window.DUR=DUR;window.SHOTS=SHOTS.map(s=>[s.id,s.t0]);const cap=await captions(mapXY);
 return async t=>{let i=SHOTS.findIndex((s,k)=>k==SHOTS.length-1||t<SHOTS[k+1].t0);const S=SHOTS[i],pre=!S.cut&&i>0&&t<S.t0+.64?SHOTS[i-1]:null;const need=[...(pre?pre.pl:[]),...S.pl];for(const k in P)if(!need.includes(k)){const o=P[k];for(const j in o){E.gl.deleteBuffer(o[j].b.buf);E.gl.deleteVertexArray(o[j].b.vao);E.gl.deleteTexture(o[j].tex);}delete P[k];}await Promise.all(need.map(load));
  E.begin();if(pre)pre.draw(t,{});S.draw(t,pre?{appear:S.t0}:{});const mix=pre?ss(seg(t,S.t0+.1,S.t0+.5)):1,A={...LOOK[S.look],...(S.post?S.post(t):{})};const o={...A};if(pre){const B={...LOOK[pre.look],...(pre.post?pre.post(t):{})};for(const k of['expo','sat','contrast','vig','spec'])o[k]=lerp(B[k]??A[k],A[k],mix);}E.finish(o);cap(t);};}
