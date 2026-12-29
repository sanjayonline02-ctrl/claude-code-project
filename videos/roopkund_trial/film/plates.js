// Every painted plate: a reference picture (refs.js or a relief map) turned into knife strokes (engine/plate.js).
import {shot} from './refs.js';
import {Ref,paintRef} from './engine/plate.js';
import {MAP} from './geo.js';
import {KNIFE,DAB} from './engine/impasto.js';
export const PW=1240,PH=2200;                          // plate size in film units, a little larger than the 1080x1920 frame
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n);};
const px=(cv,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(cv,0,0);return x.getImageData(0,0,w,h);};
// keep: ids to paint (null = all). props: id -> stroke properties
function paint(col,ids,w,h,sc,{keep,props,R,T=13,app,seed=1,below}){const r=new Ref(w,h,sc);const W=r.pw,H=r.ph;for(let i=1;i<=24;i++)r._id({jit:.05,aj:.4,...(props[i]||props.d||{}),group:'g'+i});
 const C=new ImageData(new Uint8ClampedArray(col.data),W,H),I=new ImageData(W,H);for(let i=0;i<W*H;i++){const k=ids.data[i*4],on=k&&ids.data[i*4+3]>200&&(!keep||keep.includes(k));I.data[i*4]=on?k:0;I.data[i*4+3]=on?255:0;if(!on)C.data[i*4+3]=0;else C.data[i*4+3]=255;}
 r.ctx.setTransform(1,0,0,1,0,0);r.idc.setTransform(1,0,0,1,0,0);r.ctx.putImageData(C,0,0);r.idc.putImageData(I,0,0);
 const s=paintRef(r,{R,T,app,seed});if(below){for(let i=0;i<W*H;i++)C.data[i*4+3]=ids.data[i*4]>=below?255:0;r.ctx.putImageData(C,0,0);}return{strokes:s.data().slice(),canvas:r.ctx.canvas,w,h};}
const sweep=(x,y,l)=>.34*(.55*x/PW+.45*y/PH)+.10*hs(Math.floor(x/70)+Math.floor(y/50)*31)+l*.03;
const land=(n,over={})=>{const sc=.72,w=Math.ceil(PW*sc),h=Math.ceil(PH*sc);const col=px(shot(n,w,h),w,h),id=px(shot(n,w,h,{id:1}),w,h);
 const props={1:{dir:-9,fallback:-9,maxR:62,aj:.35,detail:1.1,...over.sky},2:{maxR:26,fallback:60},3:{maxR:30,fallback:50},4:{maxR:40,fallback:-12,aj:.6,detail:1.25},5:{dir:0,maxR:16,aj:.22}};const o={props,R:[42,22,11,6,3.2],app:sweep};
 // three depth layers, so the camera can move through them
 return{back:paint(col,id,PW,PH,sc,{...o,keep:[1,2],below:1}),mid:paint(col,id,PW,PH,sc,{...o,keep:[3],seed:2,below:3}),front:paint(col,id,PW,PH,sc,{...o,keep:[4,5],seed:3,below:4})};};
const flat=(n,o)=>{const sc=.8,w=Math.ceil(PW*sc),h=Math.ceil(PH*sc);const col=px(shot(n,w,h),w,h),id=px(shot(n,w,h,{id:1}),w,h);return{all:paint(col,id,PW,PH,sc,o)};};
const radial=(x,y,l)=>{const dx=(x-PW*.47)/PW,dy=(y-PH*.49)/PH*1.35;return Math.hypot(dx,dy)*1.05+.16*hs(Math.floor(x/90)+Math.floor(y/70)*17)+l*.02;};
export const FW=300,FH=576;                            // a person: plate units, feet at (150, 560)
function folk(K,yaw,n,sc=2,B=[-.85,.55,1.05,.6]){const o={};const w=FW*sc,h=FH*sc;for(let i=0;i<n;i++){const a={A:[K,yaw],B,p:i/n};const col=px(shot('folk',w,h,a),w,h),id=px(shot('folk',w,h,{...a,id:1}),w,h);
  o['p'+i]=paint(col,id,FW,FH,sc,{props:{d:{maxR:9,fallback:90,aj:.3},4:{maxR:5},5:{maxR:3,dir:80},8:{maxR:6}},R:[20,10,5,3],T:9,seed:i+1});}const a={A:[K,yaw,1],B,p:.25},col=px(shot('folk',w,h,a),w,h),id=px(shot('folk',w,h,{...a,id:1}),w,h);o.still=paint(col,id,FW,FH,sc,{props:{d:{maxR:9,fallback:90,aj:.3},4:{maxR:5},5:{maxR:3,dir:80},8:{maxR:6}},R:[20,10,5,3],T:9,seed:99});return o;}
// relief map from real elevation tiles (zoom 5, x 17-24, y 10-15): no borders, only land, sea and snow
async function map(part){const S=256,W=MAP.nx*S,H=MAP.ny*S,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
 await Promise.all([...Array(MAP.nx*MAP.ny)].map(async(_,i)=>{const X=i%MAP.nx,Y=i/MAP.nx|0,im=new Image();im.src=`/w/dem/${MAP.x0+X}_${MAP.y0+Y}.png`;await im.decode();x.drawImage(im,X*S,Y*S);}));
 const d=x.getImageData(0,0,W,H).data,E=new Float32Array(W*H);for(let i=0;i<W*H;i++)E[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;
 const e=(a,b)=>E[Math.min(H-1,Math.max(0,b))*W+Math.min(W-1,Math.max(0,a))];const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,t)));
 const C=new ImageData(W,H),I=new ImageData(W,H);for(let b=0;b<H;b++)for(let a=0;a<W;a++){const i=b*W+a,z=E[i],sea=z<=0,k=sea?.0011:.0042;let gx=(e(a+1,b)-e(a-1,b))*k,gy=(e(a,b+1)-e(a,b-1))*k;gx+=(e(a+4,b)-e(a-4,b))*k*.35;gy+=(e(a,b+4)-e(a,b-4))*k*.35;const nl=1/Math.hypot(gx,gy,1),lit=(gx*.62+gy*.55+.56)*nl;
  let c0;if(sea){c0=mix([34,112,128],[12,44,86],-z/2600);const near=Math.max(e(a+3,b),e(a-3,b),e(a,b+3),e(a,b-3));if(near>0)c0=mix(c0,[120,186,176],.7);}
  else{c0=mix([150,158,92],[214,172,96],z/700);c0=mix(c0,[190,112,62],(z-700)/1500);c0=mix(c0,[128,74,62],(z-2200)/1500);c0=mix(c0,[240,240,246],(z-4100)/900);}
  const l=Math.max(0,lit);const s=sea?.72+.5*l:.34+1.15*l;const sh=[1.02,.98,.90],cl=[.72,.80,1.12];const m=mix(cl,sh,l*1.3);for(let q=0;q<3;q++)C.data[i*4+q]=c0[q]*s*m[q];C.data[i*4+3]=255;I.data[i*4]=sea?1:2;I.data[i*4+3]=255;}
 const sc=S/MAP.u;return{all:paint(C,I,W/sc,H/sc,sc,{props:{1:{dir:4,maxR:40,aj:.4},2:{maxR:22,fallback:30}},R:[18,9,4.5],T:27,app:(X,Y,l)=>.3*hs(Math.floor(X/120)+Math.floor(Y/90)*13)+l*.03})};}
// dark studio for the DNA
function studio(){const sc=.5,w=PW*sc,h=PH*sc,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const g=x.createRadialGradient(w*.5,h*.42,10,w*.5,h*.45,h*.62);g.addColorStop(0,'#27607a');g.addColorStop(.35,'#1a3a5e');g.addColorStop(.75,'#141c3c');g.addColorStop(1,'#0c1024');x.fillStyle=g;x.fillRect(0,0,w,h);
 const id=document.createElement('canvas');id.width=w;id.height=h;const y=id.getContext('2d');y.fillStyle='rgb(1,0,0)';y.fillRect(0,0,w,h);return{all:paint(px(c,w,h),px(id,w,h),PW,PH,sc,{props:{1:{dir:62,maxR:70,aj:.5}},R:[30,16],T:4,app:sweep})};}
const B={d:{maxR:20,fallback:20,aj:.35}};
export const PLATES={
 lake0:()=>land('lake0'),lake1:()=>land('lake1'),storm:()=>land('storm',{sky:{dir:'edge',fallback:-20}}),night:()=>land('night'),lake4:()=>land('lake4'),
 ice:()=>flat('ice',{props:{1:{maxR:44,fallback:-20,detail:1.1}},R:[44,22,11,5.5,3],app:sweep}),
 bed:()=>flat('bed',{props:{...B,1:{maxR:40,fallback:20,detail:1.2},2:{maxR:12}},R:[40,20,10,5,2.8],T:12,app:radial}),
 skull:()=>flat('skull',{props:{d:{maxR:34,fallback:20,aj:.3},1:{maxR:36,dir:2,aj:.4},20:{maxR:64,dir:-24,aj:.5}},R:[44,24,12,6,3],T:10}),
 bones:()=>{const sc=1,w=1080,h=1080;const col=px(shot('bones',w,h),w,h),id=px(shot('bones',w,h,{id:1}),w,h);return{all:paint(col,id,w,h,sc,{props:B,R:[22,11,5.5,3],T:11})};},
 ranger:()=>folk(0,.42,12),pil1:()=>folk(1,1.45,8,1.5,[-.5,.7,.8,.75]),pil2:()=>folk(2,1.45,8,1.5,[-.5,.7,.8,.75]),trav:()=>folk(3,.25,1,2,[.75,-.1,.95,.65]),
 map,studio};
