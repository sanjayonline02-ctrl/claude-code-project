// Painted backdrops: a clean drawing of the courtyard, then palette-knife strokes over it. Rendered once to pictures.
import {Ref,paintRef} from './engine/plate.js';
import {Impasto,Strokes} from './engine/impasto.js';
import {P,E,lin,rad,hash,lerp} from './common.js';
const W=1240,H=2200;
const blob=(x,y,r,n,s,k=.75)=>c=>{for(let i=0;i<=n;i++){const a=i/n*6.283,q=r*(.8+.35*hash(i%n+s));const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q*k;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();};
function yard(dusk){const r=new Ref(W,H,.8);
 r.fill(c=>c.rect(0,0,W,1140),dusk?lin(0,0,0,1080,[[0,'#3a3f7c'],[.42,'#a45a86'],[.72,'#f08a5a'],[1,'#ffd27a']]):lin(0,0,0,1080,[[0,'#4fb0dc'],[.5,'#9fd8e6'],[1,'#fdeec0']]),{dir:-6,maxR:60,jit:.08});
 for(const[x,y,s]of[[250,330,1],[820,210,1.25],[560,600,.7]])for(let i=0;i<30;i++){const u=hash(i*3+x)*2-1,v=hash(i*7+x),R=(1-u*u)*70*s;r.fill(blob(x+u*230*s,y-v*R*1.5+20,(26+34*hash(i))*s,9,i+x,.8),dusk?['#f7a878','#d9769a','#fbc58e'][v<.35?1:i%2*2]:['#ffffff','#cfe3ea','#f3fafa'][v<.35?1:i%2*2],{dir:-12,maxR:15,group:'cl'+x});}
 for(let i=0;i<16;i++)r.fill(blob(i*85,930+20*Math.sin(i),86,10,i*3,.8),dusk?['#6b4a70','#7c5474'][i%2]:['#5f9a78','#79ae80'][i%2],{dir:70,maxR:22,group:'far'});
 r.fill(c=>c.rect(0,900,W,300),dusk?'#5a5a3c':'#4f8f35',{dir:88,group:'cane',maxR:26});
 for(let i=0;i<150;i++){const x=hash(i*3)*W,b=1010+hash(i)*150,h=210+hash(i*7)*170,l=(hash(i*5)-.5)*50,g=dusk?['#8a7a3e','#5c5e3a','#c09448','#474a3a'][i%4]:['#7fbf3f','#3f8433','#b4d24e','#2f6e33'][i%4];r.line(c=>{c.moveTo(x,b);c.quadraticCurveTo(x+l*.3,b-h*.6,x+l,b-h);},g,9+hash(i*2)*8,{group:'cane',maxR:9});
  for(let k=0;k<3;k++){const y=b-h*(.55+.2*k),d=(k+i)%2?1:-1;r.line(c=>{c.moveTo(x+l*.6,y);c.quadraticCurveTo(x+l+d*50,y-60,x+l+d*92,y+10);},g,7,{group:'cane',maxR:7});}}
 r.fill(P([[0,1130],[W,1110],[W,H],[0,H]]),lin(0,1120,0,H,[[0,'#e2b56c'],[.4,'#cf9650'],[1,'#a86a38']]),{dir:2,maxR:48,jit:.1});
 for(let i=0;i<60;i++){const x=hash(i)*W,y=1190+hash(i*3)*950;r.line(c=>{c.moveTo(x,y);c.lineTo(x+60+120*hash(i*7),y+4);},['#dfb06a','#c0843f','#d49c52'][i%3],5+5*hash(i*5),{dir:2,maxR:7,group:'gr'});}
 // hut
 r.fill(P([[-10,760],[400,760],[424,1210],[-10,1230]]),lin(0,0,430,0,[[0,'#c98a56'],[.7,'#e3ab70'],[1,'#b87846']]),{dir:80,maxR:30});
 r.fill(P([[-10,1120],[420,1106],[424,1210],[-10,1230]]),'#a34f34',{dir:2,maxR:16});
 for(let i=0;i<8;i++)r.fill(P([[20+i*52,1108],[46+i*52,1060],[72+i*52,1106]]),'#fbf1dc',{maxR:9,group:'deco'});
 for(let i=0;i<7;i++)r.fill(E(46+i*52,1040,6,6),'#fbf1dc',{maxR:6,group:'deco'});
 r.fill(P([[120,860],[270,858],[276,1218],[118,1224]]),lin(0,860,0,1220,[[0,'#3a2220'],[1,'#5c3528']]),{dir:88,maxR:20});
 r.line(c=>{c.moveTo(112,1222);c.lineTo(114,852);c.lineTo(276,850);c.lineTo(284,1216);},'#7a4a2c',15,{maxR:10});
 r.fill(P([[-10,520],[250,500],[470,800],[440,836],[-10,850]]),lin(0,500,0,840,[[0,'#f0cd7a'],[1,'#b98438']]),{dir:62,maxR:22,group:'roof'});
 for(let i=0;i<46;i++){const x=hash(i)*430-20,y=530+hash(i*3)*250,k=.55+x/900;r.line(c=>{c.moveTo(x,y);c.lineTo(x+60*k,y+110);},['#fbe19a','#a8742e','#d9a648'][i%3],8,{group:'roof',maxR:8});}
 // neem tree and a stack of cane
 r.line(c=>{c.moveTo(1190,1180);c.quadraticCurveTo(1130,900,1180,560);},'#6a4530',74,{dir:84,maxR:20});r.line(c=>{c.moveTo(1160,800);c.quadraticCurveTo(1080,680,1000,600);},'#6a4530',30,{maxR:12});
 for(let i=0;i<150;i++){const a=hash(i)*6.28,q=Math.sqrt(hash(i*3))*(250-i*.2),X=1150+Math.cos(a)*q*1.1,Y=440+Math.sin(a)*q*.95,k=Y>500?1:(hash(i*9)<.5?0:2);r.fill(blob(X,Y,30+22*hash(i*5),8,i,.75),dusk?['#8a7a3e','#4a5238','#5f6a40'][k]:['#7cbf4a','#2c6e34','#4d9a3c'][k],{dir:30+40*hash(i),maxR:12,group:'leaf'});}
 for(let i=0;i<9;i++){const y=1290-Math.floor(i/3)*34,x=930+(i%3)*30;r.line(c=>{c.moveTo(x-20,y+(i%3)*22);c.lineTo(x+330,y-26+(i%3)*22);},['#8fae44','#b5c65a','#6f8f38'][i%3],28,{group:'st'+i,maxR:11});for(let k=0;k<4;k++)r.line(c=>{c.moveTo(x+30+k*80,y-16+(i%3)*22);c.lineTo(x+34+k*80,y+8+(i%3)*22);},'#5d6e2c',5,{group:'st'+i,maxR:4});}
 if(dusk){r.tint(c=>c.rect(0,560,W,H),lin(0,560,0,H,[[0,'#ffffff'],[.2,'#ffc49a'],[.6,'#c98aa0'],[1,'#7f6498']]),'multiply');}
 return r;}
function warm(){const r=new Ref(W,H,.6);r.fill(c=>c.rect(0,0,W,H),rad(620,950,60,1250,[[0,'#ffd676'],[.35,'#f0a03c'],[.7,'#b9562a'],[1,'#6c2a26']]),{dir:35,maxR:62,jit:.07});return r;}
const app=()=>0;
export const PL={day:()=>[yard(0),{R:[40,20,10,5,2.8],T:13,app}],dusk:()=>[yard(1),{R:[40,20,10,5,2.8],T:13,app}],warm:()=>[warm(),{R:[36,20],T:3,app}]};
export function make(n){const[r,o]=PL[n]();const s=paintRef(r,o),cv=document.createElement('canvas'),e=new Impasto(cv,{W:W*1.4,H:H*1.4,ss:1});const M=[1.4,0,0,1.4,0,0],cam={x:W*.7,y:H*.7,zoom:1,rot:0};
 e.begin();const k={M,cam,t:1,grey:0,run:0};e.under(e.texture(r.ctx.canvas),W,H,k);e.draw(e.batch(s.data().slice()),k);e.finish({vig:0,sat:1.12,expo:1.05,contrast:1.05,spec:.2});return cv.toDataURL('image/jpeg',.93);}
