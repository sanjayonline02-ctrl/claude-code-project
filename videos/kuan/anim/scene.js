// "Kuan" - silent action short. Everything is a pure function of time, so any frame can be rendered alone.
const W=1080,H=1920,FPS=30,SP=1.1,STORY=36,END=3;              // story seconds are played SP times faster
const DUR=STORY/SP+END, FRAMES=Math.round(DUR*FPS);
const PT=292,PB=1598,CW=255.5,GAP=10,MX=14,GY=592,HA=21,SW=88;
const ROCK=GY+39*HA, WAT=GY+40*HA;
const colX=i=>MX+i*(CW+GAP), cxOf=i=>colX(i)+CW/2;
const NAME=['JOSH','AADAT','JUNOON','GUSSA'];
const LAB=['#f4f1ec','#f4f1ec','#d8344a','#b5162a'], DOT=['#f0953a','#f0953a','#d8344a','#b5162a'], BOR=['#3a3a3a','#3a3a3a','#6e1a26','#6a0f1a'];
const PAG=['#f0953a','#35c9b4','#b48bff','#e8303c'];
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k, ss=x=>{x=cl(x);return x*x*(3-2*x)}, seg=(t,a,b)=>cl((t-a)/(b-a));
const R=s=>{const x=Math.sin(s*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const noise=(x,s)=>{const i=Math.floor(x),f=ss(x-i);return mix(R(i+s*57),R(i+1+s*57),f)*2-1};
function kf(t,K,ease){ if(t<=K[0][0])return K[0].slice(1); for(let i=1;i<K.length;i++)if(t<K[i][0]){let k=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);if(ease)k=ss(k);return K[i].slice(1).map((v,j)=>mix(K[i-1][j+1],v,k))} return K[K.length-1].slice(1)}
// ---------- story timing ----------
const T={joshRock:6.7,joshDrop:9.9,joshClimb:10.15,joshTop:11.4,joshOut:12.3, coll:15.0,pop:16.1, gRock:18.2,gBreak:19.35,gEnd:21.2, montage:21.8,aRock:26.3,burst:28.0, reveal:30.5, wide:33};
const DEP=[[[0,1],[3,10],[6.6,39]],[[0,.3],[2.2,1],[3.6,1],[7,5],[12,5.2],[15.2,7],[18,9],[21.8,9.3],[26.2,39],[28,39],[28.05,40]],[[0,.8],[3,8],[7,30],[12,31],[14.6,36]],[[0,.6],[3,6],[7,24],[12,25],[17,32],[18.1,39]]];
const depth=(i,t)=>kf(t,DEP[i])[0];
const dayAt=t=>t<3.2?1:t<7?Math.min(5,1+Math.floor((t-3.2)/3.8*4.01)):t<12.4?5:t<14?6:t<17?7:t<17.7?8:t<21.8?9:t<26.2?Math.min(39,Math.floor(9.3+(t-21.8)/4.4*29.7)):t<27.6?39:40;
const night=(i,t)=>{ if(i===1&&t>T.montage&&t<26.2){return t<24.4?(((t-21.8)%1.3)>.8?1:0):(Math.sin((t-24.4)*16)>0?1:0)} if(t<3.2)return i===1?ss(seg(t,2.2,2.7)):0; if(t<7)return Math.sin((t-3.2)/3.8*4*Math.PI*2)<-.2?1:0; if(i===2&&t>12&&t<15)return Math.sin((t-12)*9)>0?1:0; return .35};
function rateList(parts){const o=[];for(const[a,b,r0,r1]of parts){let t=a;while(t<b){o.push(t);t+=1/mix(r0,r1,(t-a)/(b-a))}}return o}
const HIT=[
 [...rateList([[.12,6.55,2.9,3.6]]),7.0,7.7,8.35],
 [...rateList([[.35,2.1,1.7,1.7],[3.7,21.7,1.45,1.45],[21.95,22.6,3,3],[23.2,23.9,3.2,3.2],[24.45,26.15,4,5.5]]),26.7,27.25,28.0],
 rateList([[.2,12,2.6,3.2],[12.02,14.55,4.2,6]]),
 [...rateList([[.05,18.0,2.1,2.7]]),18.4,18.72,19.02,19.35]];
const FIST=rateList([[19.95,21.1,4.6,6]]);
const onRock=(i,t)=>depth(i,t)>38.9&&t<28.02;
const asleep=t=>(t>2.35&&t<3.6)||(t>22.62&&t<23.12)||(t>23.92&&t<24.4);
const SAY=[ // column, from, to, text, style
 [0,.6,2.15,['YE TO','AASAAN HAI!']],[1,2.3,3.7,['AAJ KA','HO GAYA.']],[2,4.0,5.8,['NEEND?','BAAD MEIN.'],'r'],
 [0,7.15,8.2,['PATTHAR?!']],[0,8.65,10.4,['YAHAN PAANI','HAI HI NAHI.']],
 [2,12.5,14.2,['AUR TEZ.','AUR TEZ.'],'r'],[2,14.45,15.1,['NAHI!'],'r'],
 [3,18.35,19.4,['TOOT JA!'],'j'],[3,19.75,21.2,['HAATH SE','TODUNGA!'],'j'],
 [1,21.95,23.6,['ROZ 1 HAATH.']],[1,24.3,25.9,['BAS 1.']],[1,26.8,27.9,['AAJ BHI 1.']],[1,28.9,30.6,['PAANI!'],'b']];
const CAM=[[0,540,960,1],[6.4,540,960,1.03],[7.0,292,1240,1.85],[9.9,286,1255,1.95],[10.3,300,1200,1.75],[11.4,330,700,1.6],[12.1,360,720,1.4],[12.7,672,1160,1.75],[14.9,672,1200,1.95],[15.9,672,760,1.75],[17,680,780,1.6],[17.6,560,960,1.05],[18.3,790,1240,1.85],[21.2,794,1270,1.95],[21.7,540,900,1.05],[22.2,390,700,1.6],[24.3,390,860,1.55],[26.2,390,1240,1.75],[26.7,405,1290,2.0],[27.9,405,1310,2.2],[28.25,405,1240,1.7],[29.3,540,960,1],[30.3,540,960,1],[31.3,212,1352,3.1],[33,218,1360,3.3]];
function shake(t){let a=0;const add=(t0,p,d)=>{if(t>=t0&&t<t0+d)a+=p*(1-(t-t0)/d)};
 [7,7.7,8.35].forEach(x=>add(x,7,.25)); if(t>12.8&&t<15)a+=1+5*seg(t,12.8,15); add(15,20,1.1); [18.4,18.72,19.02].forEach(x=>add(x,9,.25)); add(19.35,15,.4); FIST.forEach(x=>add(x,5,.16)); add(26.7,5,.25);add(27.25,8,.3);add(28,26,1.0); return a}

// ---------- drawing ----------
let g;
const rocks=[0,1,2,3,4,5].map(c=>{const o=[];const w=c>3?1052:CW,n=c>3?300:78;for(let k=0;k<n;k++){const s=c*1000+k*7;const y=GY+20+R(s+1)*(PB-GY-20),r=7+R(s+2)*13;o.push({x:R(s)*w,y,r,p:Array.from({length:6+Math.floor(R(s+3)*3)},(_,j,)=>j).map((j,_,a)=>{const an=(j+R(s+j*.37)*.5)/a.length*6.283;const q=r*(.75+R(s+j*1.7)*.4);return[Math.cos(an)*q,Math.sin(an)*q]})})}return o});
const line=(...p)=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.stroke()};
const poly=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
function ik(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy));const m=l1+l2-.5;if(d>m){dx*=m/d;dy*=m/d;d=m}const q=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-q*q))*s;return{k:[a[0]+dx/d*q-dy/d*h,a[1]+dy/d*q+dx/d*h],e:[a[0]+dx,a[1]+dy]}}
function pick(h,th,sc=1,col='#dfe3e6'){const L=60*sc,p=[h[0]+Math.cos(th)*L,h[1]+Math.sin(th)*L],b=[h[0]-Math.cos(th)*14,h[1]-Math.sin(th)*14];
 g.strokeStyle='#b9b0a4';g.lineWidth=5;line(b,p);g.save();g.translate(p[0],p[1]);g.rotate(th);g.fillStyle=col;g.beginPath();g.moveTo(-9,-33);g.quadraticCurveTo(13,0,-9,33);g.quadraticCurveTo(3,0,-9,-33);g.fill();g.fillRect(-4,-6,8,12);g.restore()}
// joints are relative to the feet point (x,y); whole figure is ~150 px tall
function man(x,y,P,o={}){g.save();g.translate(x,y);g.scale(o.flip?-1:1,1);if(P.rot)g.rotate(P.rot);
 const c=o.col||'#f7f5f0';g.lineCap='round';g.lineJoin='round';g.lineWidth=8;g.shadowColor=o.glow||'rgba(255,250,235,.55)';g.shadowBlur=o.gb||10;
 const hip=P.hip||[0,-58],L=P.lean||0,sh=[hip[0]+Math.sin(L)*46,hip[1]-Math.cos(L)*46],hd=[sh[0]+Math.sin(L*1.1+(P.nod||0))*21,sh[1]-Math.cos(L*1.1+(P.nod||0))*21];
 const leg=(f,s,sh2)=>{const k=ik(hip,f,31,31,s);g.strokeStyle=sh2||c;line(hip,k.k,k.e)};
 leg(P.fb||[-19,0],P.kb||-1,o.back||'#c9c6c0');leg(P.ff||[17,0],P.kf||-1);
 g.strokeStyle=c;line(hip,sh);
 if(P.th!==undefined)pick(P.h1,P.th);
 g.strokeStyle=c;g.lineWidth=7;for(const[h,s]of[[P.h2||P.h1,P.e2||1],[P.h1,P.e1||1]]){const k=ik(sh,h,27,27,s);line(sh,k.k,k.e)}
 g.fillStyle=c;g.beginPath();g.arc(hd[0],hd[1],15.5,0,7);g.fill();
 g.shadowBlur=0;g.save();g.translate(hd[0],hd[1]);g.rotate(L*1.1+(P.nod||0));g.fillStyle=o.pag;g.beginPath();g.arc(0,-3,16.5,Math.PI*1.03,Math.PI*1.97);g.quadraticCurveTo(0,-9,-16,-3);g.fill();g.beginPath();g.arc(-15,-4,5,0,7);g.fill();
 if(!o.nolamp){g.fillStyle='#ffd58a';g.shadowColor='#ffb84a';g.shadowBlur=14;g.beginPath();g.arc(14,-7,4,0,7);g.fill()}g.restore();g.restore()}
const digPose=u=>({lean:mix(.62,.02,u),h1:[mix(34,14,u),mix(-52,-112,u)],h2:[mix(27,9,u),mix(-62,-100,u)],th:mix(.98,-1.75,u),e1:-1,e2:-1,hip:[mix(-4,0,u),mix(-54,-58,u)]});
function swing(i,t){const L=HIT[i];let a=-9,b=1e9;for(const x of L){if(x<=t)a=x;else{b=x;break}}const gap=b-a,D=Math.min(.1,.3*gap),n=b-t,p=t-a;if(n<D)return 1-(1-n/D)**2;if(b>1e8)return ss((p-.3)/.5)*.0;const h=Math.min(.06,.14*gap),up=Math.min(gap-D-h,.42);const wait=gap>1?gap-D-h-up:0;return ss((p-h-wait)/up)}
function parts(i,t,fx){ // debris and sparks of the recent strikes
 for(const h of HIT[i]){const d=t-h;if(d<0||d>.75)continue;const rk=onRock(i,h)||h===28,fy=GY+depth(i,h-.001)*HA,n=rk?16:11;for(let k=0;k<n;k++){const s=h*31+k*3+i*77,sp=rk&&k<10;const vx=(R(s)-.62)*(sp?420:260),vy=-(120+R(s+1)*(sp?330:290));const life=(sp?.35:.7)*(.6+.4*R(s+2));if(d>life)continue;
  const px=fx+vx*d,py=Math.min(fy-2,fy-6+vy*d+560*d*d),wx=vx,wy=vy+1120*d,a=(1-d/life);g.strokeStyle=sp?`rgba(255,${200-90*d/life|0},90,${a})`:`rgba(${150+R(s+4)*60|0},${115+R(s+4)*45|0},72,${a})`;g.lineWidth=sp?2.5:3+R(s+3)*3;g.lineCap='butt';const m=sp?.03:.016;line([px,py],[px-wx*m,py-wy*m])}}}
function say(x,y,L,t,a,b,st){let A=ss((t-a)/.15)*(1-ss((t-b+.2)/.2));if(A<=0)return;g.save();g.globalAlpha=A;g.textAlign='left';g.textBaseline='middle';g.font='600 35px Osw';
 const c=st==='r'?'#e2394f':st==='j'?'#d3152c':st==='b'?'#d9f3ff':'#f7f5f0';g.fillStyle=c;g.shadowColor=st==='b'?'#2fa8ff':st?c:'rgba(255,255,255,.5)';g.shadowBlur=14;const pop=1+.12*(1-ss((t-a)/.18));g.translate(x,y);g.scale(pop,pop);
 L.forEach((s,j)=>{const LS=2.2;let w=0;for(const ch of s)w+=g.measureText(ch).width+LS;let q=-w/2;const k=Math.min(1,236/w);g.save();g.translate(0,(j-(L.length-1))*42);g.scale(k,1);const n=Math.ceil(ss((t-a)/.35)*s.length);[...s].forEach((ch,m)=>{const jj=st==='j'?[noise(t*14,m+j*20)*3,noise(t*13,m+50+j*20)*5]:[0,0];if(m<n)g.fillText(ch,q+jj[0],jj[1]);q+=g.measureText(ch).width+LS});g.restore()});g.restore()}
function water(x,w,y,b,a,t,up){if(a<=0)return;g.save();g.globalAlpha=a;const gr=g.createLinearGradient(0,y,0,Math.max(b,y+180));if(up){gr.addColorStop(0,'#2fa8f0');gr.addColorStop(.5,'#1668b0');gr.addColorStop(1,'#1f8fdc')}else{gr.addColorStop(0,'#2fb4ff');gr.addColorStop(.35,'#1273c4');gr.addColorStop(1,'#072f63')}g.fillStyle=gr;g.beginPath();g.moveTo(x,b);for(let q=0;q<w+8;q+=8)g.lineTo(x+Math.min(q,w),y+Math.sin(q*.06+t*5)*2.6+Math.sin(q*.025-t*3.2)*2);g.lineTo(x+w,b);g.fill();
 g.strokeStyle='#c8efff';g.lineWidth=3;g.shadowColor='#4cc3ff';g.shadowBlur=18;g.beginPath();for(let q=0;q<=w;q+=8){const yy=y+Math.sin(q*.06+t*5)*2.6+Math.sin(q*.025-t*3.2)*2;q?g.lineTo(x+q,yy):g.moveTo(x+q,yy)}g.stroke();g.shadowBlur=8;g.lineWidth=2;
 const n=Math.round(w*(b-y)/5200);for(let k=0;k<n;k++){const tw=Math.max(0,Math.sin(t*3+k*2.4))**3,sx=x+12+R(k+3)*(w-24),sy=y+22+R(k*5+1)*Math.max(1,b-y-34),r=4+R(k)*8;g.strokeStyle=`rgba(210,243,255,${tw*.9})`;line([sx-r*tw,sy],[sx+r*tw,sy]);line([sx,sy-r*tw],[sx,sy+r*tw])}g.restore()}
function dirt(c,x,w,lx,ly,lp,vis=1){ // base + rocks, lit by the lamp
 const gr=g.createLinearGradient(0,GY,0,PB);gr.addColorStop(0,'#17100b');gr.addColorStop(1,'#0b0807');g.fillStyle=gr;g.fillRect(x,GY,w,PB-GY);
 const rg=g.createRadialGradient(lx,ly,10,lx,ly,250);rg.addColorStop(0,`rgba(126,74,28,${.62*lp})`);rg.addColorStop(.5,`rgba(82,46,17,${.34*lp})`);rg.addColorStop(1,'rgba(60,32,10,0)');g.fillStyle=rg;g.fillRect(x,GY-150,w,PB-GY+150);
 for(const r of rocks[c]){const d=Math.hypot(x+r.x-lx,r.y-ly),b=.13+lp*.62*Math.exp(-d*d/26000);g.save();g.translate(x+r.x,r.y);poly(r.p);g.fillStyle=`rgba(${120*b+10|0},${98*b+8|0},${74*b+7|0},.95)`;g.fill();g.strokeStyle=`rgba(${190*b|0},${155*b|0},${115*b|0},.6)`;g.lineWidth=1.3;g.stroke();g.restore()}}
function slab(x,w,lx,ly,lp,seed){g.save();const b=d=>.2+.62*lp*Math.exp(-d*d/30000);let q=x-10,k=0;while(q<x+w){const bw=38+R(seed+k)*34,d=Math.hypot(q+bw/2-lx,ROCK-ly),v=b(d);g.fillStyle=`rgb(${150*v|0},${150*v|0},${158*v|0})`;poly([[q+2,ROCK+1+R(k+seed)*3],[q+bw-1,ROCK+R(k+seed+4)*3],[q+bw-3,WAT-1],[q+1,WAT-R(k+seed+2)*3]]);g.fill();g.strokeStyle=`rgba(${215*v|0},${215*v|0},${225*v|0},.7)`;g.lineWidth=1.2;g.stroke();q+=bw;k++}g.restore()}
function shaft(i,cx,hw,fy){const L=[],Rr=[];for(let y=GY;y<fy;y+=13){L.push([cx-hw+noise(y*.045,i)*4,y]);Rr.push([cx+hw+noise(y*.045,i+9)*4,y])}L.push([cx-hw,fy]);Rr.push([cx+hw,fy]);const F=[];for(let k=1;k<8;k++)F.push([cx-hw+k*hw/4,fy+noise(k*1.7,i+30)*2.5]);const p=[...L,...F,...Rr.reverse()];g.fillStyle='#020202';poly(p);g.fill();g.strokeStyle='rgba(118,86,54,.55)';g.lineWidth=2;line(...p)}
function surface(x,w,n,s,cx,hw){ // sky, moon / sun, stars, grass line, heap
 const gr=g.createLinearGradient(0,PT,0,GY);gr.addColorStop(0,'#030306');gr.addColorStop(1,`rgb(${mix(40,8,n)|0},${mix(26,14,n)|0},${mix(16,34,n)|0})`);g.fillStyle=gr;g.fillRect(x,PT,w,GY-PT);
 for(let k=0;k<w/18;k++){g.fillStyle=`rgba(230,235,255,${.5*n*R(k+s)})`;g.fillRect(x+R(k*3+s)*w,PT+70+R(k*7+s)*150,2,2)}
 g.save();g.shadowBlur=22;const mx=x+w-40,my=PT+92;g.globalAlpha=.25+.5*Math.abs(n-.5)*2;g.fillStyle=n>.5?'#dfe6ff':'#f0a24a';g.shadowColor=g.fillStyle;g.beginPath();g.arc(mx,my,12,0,7);g.fill();if(n>.5){g.shadowBlur=0;g.globalAlpha=1;g.fillStyle='#07080f';g.beginPath();g.arc(mx+6,my-4,11,0,7);g.fill()}g.restore();
 }
function grass(x,w,cx,hw,d){g.strokeStyle='rgba(120,92,58,.8)';g.lineWidth=3;line([x,GY],[cx-hw,GY]);line([cx+hw,GY],[x+w,GY]);const h=Math.min(34,6+d*.8);g.fillStyle='#2b1c10';poly([[cx+hw+2,GY],[cx+hw+18,GY-h],[cx+hw+40,GY-h*.7],[x+w+20,GY]]);g.fill()}
function bricks(cx,hw,top,to,ly,lp){for(let y=top,r=0;y<to-14;y+=14,r++){const b=.3+.7*lp*Math.exp(-((y-ly)**2)/42000);for(const s of[-1,1]){g.fillStyle=`rgb(${190*b|0},${82*b|0},${54*b|0})`;const w=r%2?16:21;g.fillRect(s<0?cx-hw:cx+hw-w,y,w,11.5)}}}
function rope(cx,hw,fy){g.strokeStyle='rgba(150,125,90,.55)';g.lineWidth=2.5;const x=cx-hw+16;line([x,GY-16],[x,fy-26]);line([x-16,GY-16],[x+16,GY-16]);line([x-14,GY-16],[x-14,GY]);line([x+14,GY-16],[x+14,GY])}

function column(i,t,vt){const x=colX(i),cx=cxOf(i),d=depth(i,t);let fy=GY+d*HA,lp=1,dim=0;const n=night(i,t);
 const gone=[T.joshOut,1e9,T.pop+.7,21.6][i];dim=.62*ss((t-gone)/.8);if(i===0&&t>T.reveal)dim*=1-ss((t-T.reveal)/.6);if(i===0)lp=1-ss((t-10.6)/.8);if(i>1)lp=1-.75*ss((t-gone)/.6);
 if(i!==1&&t>T.montage)dim=Math.max(dim,i===0&&t>T.reveal?0:.62*ss((t-T.montage+.2)/.4));
 g.save();g.beginPath();g.roundRect(x,PT,CW,PB-PT,16);g.clip();g.fillStyle='#050404';g.fillRect(x,PT,CW,PB-PT);
 surface(x,CW,n,i*50,cx,SW);const ly=Math.min(fy-60,ROCK-40),lx=cx+30;
 dirt(i,x,CW,lx,ly+30,lp*(.94+.06*noise(t*9,i)));
 const xr=i===0?ss((t-8.7)/.9):i===1?ss((t-T.burst)/.25):0;
 water(x,CW,WAT,PB+6,xr,t);slab(x,CW,lx,ly+40,lp+(i===0?xr*.7:0),i*13+5);
 shaft(i,cx,SW,fy);grass(x,CW,cx,SW,i===2&&t>T.coll?36:d);
 if(i===1)bricks(cx,SW,GY+3,GY+Math.max(0,Math.min(d,t>21.8?d-.8:Math.floor(d+.02)))*HA,ly,1);
 if(i!==1&&!(i===2&&t>T.coll+.3))rope(cx,SW,fy);
 // rubble on the floor
 for(let k=0;k<9;k++){const s=i*20+k,qx=cx-SW+24+R(s)*(SW*2-48),r=3+R(s+5)*5;g.fillStyle=`rgba(150,122,90,${.65*Math.max(.25,lp)})`;poly([[qx-r,fy],[qx,fy-r*1.2],[qx+r,fy]]);g.fill()}
 if((i===0&&t>7)||(i===3&&t>18.4)||(i===1&&t>26.7&&t<28)){const p=i===1?(t>27.25?1:.5):.35;g.strokeStyle='rgba(8,8,10,.95)';g.lineWidth=2.5;const hx=cx+18;line([hx,ROCK],[hx+5*p,ROCK+7*p],[hx-4*p,ROCK+13*p],[hx+4,ROCK+21*p]);line([hx+5*p,ROCK+7*p],[hx+24*p,ROCK+12*p]);line([hx-4*p,ROCK+13*p],[hx-26*p,ROCK+17*p])}
 let mx=cx-24,my=fy,P=digPose(swing(i,t)),O={pag:PAG[i]},show=true,sayY=null;
 const joshPick=()=>{const k=ss((t-T.joshDrop)/.3);g.save();g.translate(cx+16,fy-25-(1-k)*34);g.rotate(-.05-k*.31);pick([-40,0],0);g.restore()};
 if(i===0){
  if(t>8.55&&t<=T.joshDrop){P={lean:.05,nod:.25*ss((t-8.6)/.3)+Math.sin(t*9)*.06,h1:[24,-34],h2:[-20,-34],e1:1,e2:-1};g.save();g.translate(mx+30,fy);pick([0,-58],1.35);g.restore();}
  else if(t>T.joshDrop&&t<T.joshTop+.15){joshPick();const k=seg(t,T.joshClimb,T.joshTop),q=t*13;mx=mix(cx-24,cx-SW+30,ss((t-T.joshDrop)/.3));my=mix(fy,GY,k*k*(3-2*k));const s=Math.sin(q);P=k>0?{lean:-.08,nod:-.35,h1:[-13,-128-s*15],h2:[-13,-128+s*15],ff:[-8,-12-s*13],fb:[-12,-12+s*13],kf:-1,e1:1,e2:1}:P={lean:0,h1:[20,-40],h2:[-18,-40]}}
  else if(t>=T.joshTop+.15){joshPick();const k=seg(t,T.joshTop+.15,T.joshOut),q=t*12;mx=mix(cx-SW-8,x-60,k);my=GY;O.flip=true;P={lean:.12,nod:.3,h1:[Math.sin(q)*16,-44],h2:[-Math.sin(q)*16,-44],ff:[Math.sin(q)*20,-Math.max(0,Math.cos(q))*7],fb:[-Math.sin(q)*20,-Math.max(0,-Math.cos(q))*7],e1:-1,e2:-1};show=k<1}
 }
 if(i===1){
  if(asleep(t)){P={hip:[2,-14],lean:-.25,nod:.5,h1:[30,-22],h2:[22,-18],ff:[44,-2],fb:[34,-2],kf:-1,kb:-1};mx=cx-14;const zz=t*1.6;g.save();g.font='600 24px Osw';for(let k=0;k<3;k++){const f=(zz+k/3)%1;g.fillStyle=`rgba(200,214,255,${Math.sin(f*3.14)*.9})`;g.fillText('Z',mx+30+f*26,my-70-f*44)}g.restore()}
  if(t>=T.burst){const k=t-T.burst,lev=mix(40,13,ss(k/2.1)),wy=GY+lev*HA;g.fillStyle='#1f8fdc';g.fillRect(cx-SW+17,WAT-6,SW*2-34,14);water(cx-SW+17,SW*2-34,wy,WAT+8,1,t,1);
   if(k<1.5){const a=1-seg(k,.7,1.5),hh=430*ss(k/.25)*(1-.55*seg(k,.4,1.5));g.save();g.globalAlpha=a*.85;const jx=cx+10,gr=g.createLinearGradient(0,wy,0,wy-hh);gr.addColorStop(0,'#5cc8ff');gr.addColorStop(1,'rgba(200,240,255,0)');g.fillStyle=gr;poly([[jx-32,wy+8],[jx-15,wy-hh],[jx+15,wy-hh],[jx+32,wy+8]]);g.fill();g.restore()}
   for(let q=0;q<70;q++){const st=R(q+400)*1.0,dd=k-st;if(dd<0||dd>1)continue;const vx=(R(q)-.5)*230,vy=-(260+R(q+9)*430),px=cl(cx+8+vx*dd,cx-SW+20,cx+SW-20),py=wy+vy*dd+800*dd*dd;if(py>wy+6)continue;g.fillStyle=`rgba(190,234,255,${1-dd})`;g.beginPath();g.arc(px,py,2+R(q+3)*4,0,7);g.fill()}
   mx=cx-4;my=mix(fy,wy+52+Math.sin(t*4)*4,ss(k/.45));const s=Math.sin(t*10)*7;P={lean:Math.sin(t*4)*.07,h1:[34,-146+s],h2:[-34,-146-s],e1:1,e2:-1,ff:[13+Math.sin(t*7)*6,0],fb:[-13-Math.sin(t*7)*6,0]}}
 }
 if(i===2){
  if(t>12.8&&t<T.coll+1.2){const c=seg(t,12.8,15);g.save();g.lineWidth=2.6;for(const s of[-1,1])for(let k=0;k<6;k++){let q=[cx+s*(SW-2),GY+120+k*118+R(k)*40];g.strokeStyle=`rgba(225,150,85,${.8*c})`;const pts=[q];for(let m=1;m<6;m++){if(m/5>c*1.25)break;q=[q[0]+s*7,q[1]+(R(k*7+m)-.4)*26];pts.push(q)}if(pts.length>1)line(...pts)}
   for(let k=0;k<34;k++){const f=(t*(1.1+R(k))+R(k+70))%1;if(R(k+5)<c){g.fillStyle=`rgba(170,130,84,${.8*(1-f)})`;const sd=k%2?1:-1;g.fillRect(cx+sd*(SW-8-R(k+9)*22),GY+100+R(k+2)*560+f*240,3,7)}}g.restore()}
  if(t>14.5&&t<T.coll+.25)P={lean:-.1,nod:-.55,h1:[24,-132],h2:[-20,-132],e1:1,e2:-1};
  if(t>T.coll){const k=t-T.coll,top=GY+mix(36,9,ss(k/.85))*HA,pp=ss((t-T.pop)/.35);
   if(t>T.pop-.1){my=top+mix(170,0,pp);const s=ss((t-16.6)/.5);P=s<.02?{lean:0,h1:[28,-100],h2:[-28,-100],e1:1,e2:-1}:{hip:[-4,mix(-58,-13,s)],lean:mix(0,.5,s),nod:.45*s,h1:[mix(28,34,s),mix(-100,-22,s)],h2:[mix(-28,28,s),mix(-100,-14,s)],ff:[mix(17,40,s),0],fb:[mix(-19,30,s),0],e1:-1,e2:-1};mx=cx-10}
   man(mx,my,P,{...O,back:'#b7b3ac'});show=false;
   g.fillStyle='#2e1f13';const p=[[cx-SW-3,fy+2]];for(let q=0;q<=8;q++)p.push([cx-SW-3+q*(SW*2+6)/8,top+noise(q*1.3,4)*7*(1-ss(k-1))-(k<1?R(q+Math.floor(k*20))*26:0)]);p.push([cx+SW+3,fy+2]);poly(p);g.fill();
   g.save();poly(p);g.clip();for(let k2=0;k2<60;k2++){const ry=GY+9*HA+R(k2*3+7)*27*HA,rr=5+R(k2)*11;g.fillStyle=`rgba(${92+R(k2+2)*40|0},${66+R(k2+2)*26|0},42,.8)`;poly([[cx-SW+R(k2+1)*SW*2,ry],[cx-SW+R(k2+1)*SW*2+rr,ry-rr*.7],[cx-SW+R(k2+1)*SW*2+rr*1.8,ry+rr*.3],[cx-SW+R(k2+1)*SW*2+rr*.7,ry+rr]]);g.fill()}g.restore();
   if(k<1.1)for(let q=0;q<46;q++){const st=R(q+31)*.55,dd=k-st;if(dd<0)continue;const py=GY+30+R(q+8)*200+900*dd*dd;if(py>top)continue;const rr=7+R(q)*17,rx=cx-SW+12+R(q+3)*(SW*2-24);g.save();g.translate(rx,py);g.rotate(dd*6*(R(q)-.5));g.fillStyle='#6b4c2e';poly([[-rr,-rr*.4],[0,-rr],[rr,-rr*.2],[rr*.6,rr*.8],[-rr*.7,rr*.7]]);g.fill();g.restore()}
   if(k<2.4){g.save();for(let q=0;q<12;q++){const a=.17*(1-k/2.4);const r=40+k*60+R(q)*30;const dx=cx+(R(q+4)-.5)*170,dy=top-30-R(q+6)*90-k*30;const gg=g.createRadialGradient(dx,dy,2,dx,dy,r);gg.addColorStop(0,`rgba(170,130,90,${a})`);gg.addColorStop(1,'rgba(170,130,90,0)');g.fillStyle=gg;g.fillRect(dx-r,dy-r,2*r,2*r)}g.restore()}}
 }
 if(i===3){const an=ss((t-17.4)/1.6)*(1-ss((t-21.3)/.8));O.col=`rgb(247,${mix(245,150,an)|0},${mix(240,155,an)|0})`;O.back=`rgb(205,${mix(200,105,an)|0},${mix(195,110,an)|0})`;if(an>.05){O.glow=`rgba(255,30,50,${.4+.6*an})`;O.gb=10+20*an}
  if(t>T.gBreak){const k=t-T.gBreak;const bits=[[-70,-430,-9,cx-52,0],[80,-380,11,cx+58,1],[-20,-300,7,cx-14,2]];for(const[vx,vy,w,lx2,kd]of bits){const tl=-vy/520*1.02,q=Math.min(k,tl);const px=cl(cx+30+vx*q,cx-SW+14,cx+SW-14),py=fy-8+vy*q+520*q*q;g.save();g.translate(px,Math.min(py,fy-8));g.rotate(w*q);if(kd<2){g.fillStyle='#dfe3e6';g.beginPath();g.moveTo(-18,-6);g.quadraticCurveTo(6,-10,18,10);g.quadraticCurveTo(2,0,-18,6);g.fill()}else{g.strokeStyle='#b9b0a4';g.lineWidth=5;line([-22,0],[22,0])}g.restore()}
   const s=ss((t-T.gEnd)/.6);if(t<T.gEnd){let a=-9,b=1e9,c=0;for(const f of FIST){if(f<=t){a=f;c++}else{b=f;break}}const u=b>1e8?.5:cl((b-t)/Math.min(.12,b-a+.001)),v=t<19.9?1:ss(u);const up=[22,-112],dn=[36,-16];const A=[mix(dn[0],up[0],v),mix(dn[1],up[1],v)],B=[20,-74];P={lean:mix(.95,.3,v),h1:c%2?A:B,h2:c%2?B:A,e1:-1,e2:-1,hip:[-6,-50]}}
   else P={hip:[-6,mix(-50,-13,s)],lean:mix(.8,.45,s),nod:.6*s,h1:[mix(36,34,s),mix(-60,-20,s)],h2:[mix(20,28,s),mix(-74,-12,s)],ff:[mix(17,40,s),0],fb:[mix(-19,28,s),0],e1:-1,e2:-1};
   for(const h of FIST){const dd=t-h;if(dd<0||dd>.45)continue;for(let q=0;q<13;q++){const s2=h*17+q,vx=(R(s2)-.6)*330,vy=-(80+R(s2+1)*330),px=cx+12+vx*dd,py=fy-8+vy*dd+560*dd*dd;if(py>fy)continue;g.strokeStyle=`rgba(255,${40+R(s2+2)*70|0},60,${1-dd/.45})`;g.lineWidth=3;line([px,py],[px-vx*.022,py-(vy+1120*dd)*.022])}}}
  if(an>.02){const gg=g.createRadialGradient(cx,fy-60,10,cx,fy-60,260);gg.addColorStop(0,`rgba(200,12,30,${.34*an})`);gg.addColorStop(1,'rgba(200,12,30,0)');g.fillStyle=gg;g.fillRect(x,fy-330,CW,480)}
 }
 parts(i,t,cx+20);if(show)man(mx,my,P,O);
 if(dim>0){g.fillStyle=`rgba(0,0,0,${dim})`;g.fillRect(x,PT,CW,PB-PT);if(i===0&&xr>0&&t<T.reveal){g.save();g.globalAlpha=.55*dim/.62;water(x,CW,WAT,PB+6,.6,t);g.restore()}}
 // text above the head
 for(const[c,a,b,L,st]of SAY)if(c===i&&t>a&&t<b)say(cx,Math.max(PT+168,Math.min(my,fy)-(asleep(t)?168:190)-(i===1&&t>28?22:0)),L,t,a,b,st);
 if(i===0&&t>T.reveal+.5){const a=ss((t-T.reveal-.5)/.4);g.save();g.globalAlpha=a;g.strokeStyle='#ffd36b';g.fillStyle='#ffd36b';g.shadowColor='#ffb52e';g.shadowBlur=8;g.lineWidth=2.2;const bx=cx+SW+12;line([bx-7,ROCK],[bx+7,ROCK]);line([bx-7,WAT],[bx+7,WAT]);line([bx,ROCK],[bx,WAT]);g.font='600 25px Osw';g.textAlign='center';g.textBaseline='middle';const pu=1+.06*Math.sin(t*8);g.translate(cx,ROCK-72);g.scale(pu,pu);g.fillText('1 HAATH',0,0);g.restore()}
 // label row, sticks to the top of the view when zoomed
 const la=i===0&&t>T.reveal?1:1-.45*(dim/.62);const lyy=Math.max(PT,vt)+34;g.save();g.globalAlpha=la;const lg=g.createLinearGradient(0,lyy-36,0,lyy+60);lg.addColorStop(0,'rgba(0,0,0,.75)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x,lyy-40,CW,100);
 g.fillStyle=DOT[i];g.shadowColor=DOT[i];g.shadowBlur=10;g.beginPath();g.arc(x+26,lyy,6.5,0,7);g.fill();g.fillStyle=LAB[i];g.shadowBlur=6;g.font='600 32px Osw';g.letterSpacing='3px';g.textBaseline='middle';g.textAlign='left';g.fillText(NAME[i],x+44,lyy+1);g.letterSpacing='1px';
 const hh=i===2&&t>T.coll?Math.max(9,Math.round(mix(36,9,ss((t-T.coll)/.85)))):Math.max(1,Math.floor(d+.001));g.font='600 26px Osw';g.fillStyle='rgba(240,236,228,.72)';g.shadowBlur=0;g.fillText(hh+' HAATH',x+44,lyy+38);g.restore();
 g.restore();
 g.strokeStyle=BOR[i];g.lineWidth=2.2;const act=(i===1&&t>T.montage&&t<30.5);if(act){g.strokeStyle='#8a7a4c'}g.beginPath();g.roundRect(x,PT,CW,PB-PT,16);g.stroke()}

function wide(t){const k=t-T.wide,x=MX,w=1052;g.save();g.beginPath();g.roundRect(x,PT,w,PB-PT,16);g.clip();g.fillStyle='#050404';g.fillRect(x,PT,w,PB-PT);
 const nx=872,d=mix(.4,7,k/3),fy=GY+d*HA;surface(x,w,.35,7);dirt(4,x,w,nx+20,fy-20,1);water(x,w,WAT,PB+6,1,t);slab(x,w,nx,fy,.5,3);
 for(let j=0;j<4;j++){const cx=118+j*172;shaft(j,cx,58,GY+39*HA);rope(cx,58,GY+39*HA);g.save();g.translate(cx+4,ROCK-11);pick([-34,0],-.36);g.restore();g.strokeStyle='rgba(120,92,58,.8)'}
 g.strokeStyle='rgba(120,92,58,.8)';g.lineWidth=3;for(const[a,b]of[[MX,60],[176,232],[348,404],[520,576],[692,nx-SW],[nx+SW,1066]])line([a,GY],[b,GY]);
 shaft(8,nx,SW,fy);const hs=rateList([[33.25,36.2,3.3,3.6]]);HIT[4]=hs;DEP[4]=[[33,.4],[36,7]];parts(4,t,nx+20);man(nx-24,fy,digPose(swing(4,t)),{pag:PAG[0]});
 say(nx,Math.min(fy-200,GY-112),['YE WAALA','PAKKA!'],t,33.35,40);
 g.fillStyle=DOT[0];g.shadowColor=DOT[0];g.shadowBlur=10;g.beginPath();g.arc(x+30,PT+36,7,0,7);g.fill();g.shadowBlur=6;g.fillStyle=LAB[0];g.font='600 34px Osw';g.letterSpacing='3px';g.textBaseline='middle';g.fillText('JOSH',x+50,PT+37);g.letterSpacing='0px';g.shadowBlur=0;g.restore();g.strokeStyle=BOR[0];g.lineWidth=2.2;g.beginPath();g.roundRect(x,PT,w,PB-PT,16);g.stroke()}
function head(parts2,y,size,a,sc=1){if(a<=0)return;g.save();g.globalAlpha=a;g.font=`600 ${size}px Osw`;g.letterSpacing='5px';g.textBaseline='middle';g.textAlign='left';const w=parts2.reduce((s,p)=>s+g.measureText(p[0]).width,0);const k=Math.min(1,960/w)*sc;g.translate(540,y);g.scale(k,k);let x=-w/2;for(const[s,c]of parts2){g.fillStyle=c||'#dddad4';g.shadowColor=c||'rgba(255,255,255,.25)';g.shadowBlur=c?26:8;g.fillText(s,x,0);x+=g.measureText(s).width}g.restore()}
const BL='#5cc4ff',GD='#e5b454';
function drawStory(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
 const wd=t>=T.wide;let[cx,cy,s]=kf(t,CAM,true);if(wd){cx=540;cy=960;s=1}const a=wd?0:shake(t);cx+=noise(t*23,1)*a/s;cy+=noise(t*21,2)*a/s;
 g.save();g.translate(540,960);g.scale(s,s);g.translate(-cx,-cy);if(wd)wide(t);else{const vt=cy+(PT-960)/s;for(let i=0;i<4;i++)column(i,t,s>1.08?vt:0)}g.restore();
 // black header / footer so the zoomed picture stays in its window
 let gr=g.createLinearGradient(0,268,0,300);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle='#000';g.fillRect(0,0,W,268);g.fillStyle=gr;g.fillRect(0,268,W,32);
 const z=ss((s-1.05)/.3);g.fillStyle='#000';g.fillRect(0,mix(1610,1660,z),W,400);
 const fl=t>T.burst?.75*(1-seg(t,T.burst,T.burst+.35)):0;if(fl>0){g.fillStyle=`rgba(190,232,255,${fl})`;g.fillRect(0,268,W,1392)}
 const rv=wd?1:ss((t-T.reveal-.14)/.2),rw=wd?1:ss((t-T.reveal)/.16);
 head([['PAANI ',BL],['TAK KAUN PAHUNCHEGA?']],140,70,1-rw);if(!wd)head([['SIRF '],['1 HAATH ',GD],['DOOR THA']],165,82,rv,1+.1*(1-rv));
 if(wd)head([['AUR JOSH? '],['PHIR SE SHURU.',GD]],140,74,ss((t-T.wide)/.2));
 const dy=wd?41:dayAt(t);let lt=99;for(let q=0;q<8;q++)if(!wd&&dayAt(t-q/40)!==dy){lt=q/40;break}head([['DIN '+dy,GD]],228,48,wd?1:1-rw,1+.16*(1-cl(lt/.2)))}
const icon=(k,s)=>{g.fillStyle='#c4182c';g.beginPath();g.arc(0,0,s*.5,0,7);g.fill();g.fillStyle='#fff';const q=v=>v.map(([a,b])=>[(a-.5)*s,(b-.5)*s]);
 if(k===0){g.fillRect(-.24*s,-.04*s,.12*s,.28*s);poly(q([[.42,.46],[.52,.24],[.59,.27],[.57,.43],[.75,.43],[.77,.5],[.71,.74],[.42,.74]]));g.fill()}
 if(k===1){poly(q([[.56,.24],[.8,.46],[.56,.68],[.56,.56],[.36,.58],[.24,.74],[.26,.5],[.38,.38],[.56,.36]]));g.fill()}
 if(k===2){g.beginPath();g.arc(0,-.04*s,.2*s,Math.PI,0);g.lineTo(.2*s,.13*s);g.lineTo(.27*s,.2*s);g.lineTo(-.27*s,.2*s);g.lineTo(-.2*s,.13*s);g.fill();g.beginPath();g.arc(0,.24*s,.06*s,0,7);g.fill()}};
function endcard(e){const a=ss(e/.35);g.save();g.fillStyle=`rgba(0,0,0,${.93*a})`;g.fillRect(0,0,W,H);
 head([['TUM KAUN HO?']],430,92,a);['JOSH','AADAT','JUNOON','GUSSA'].forEach((n,i)=>{const b=ss((e-.15-i*.08)/.2);g.save();g.globalAlpha=b;g.font='600 40px Osw';g.letterSpacing='3px';g.textBaseline='middle';g.fillStyle=PAG[i];g.shadowColor=PAG[i];g.shadowBlur=12;const xs=[165,395,625,890][i];g.textAlign='center';g.fillText(n,xs,560);g.restore()});
 ['LIKE','SHARE','SUBSCRIBE'].forEach((n,i)=>{const q=cl((e-.45-i*.3)/.3);if(q<=0)return;const sc=(1+2.2*(q-1)**3+1.2*(q-1)**2)*(i===2&&e>1.6?1+.035*Math.sin((e-1.6)*9):1);g.save();g.translate(250,780+i*190);g.scale(sc,sc);icon(i,130);g.font='600 104px Osw';g.letterSpacing='6px';g.textBaseline='middle';g.fillStyle=i===2?GD:'#f7f5f0';g.shadowColor=g.fillStyle;g.shadowBlur=16;g.fillText(n,110,4);g.restore()});
 head([['COMMENT MEIN BATAO']],1375,50,ss((e-1.5)/.3));g.restore()}
// ---------- frame = 4 motion-blur samples + bloom + vignette + grain ----------
let A,B,C,N;
async function init(){await document.fonts.load('600 40px Osw');const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};A=mk(W,H);B=mk(W,H);C=mk(270,480);N=mk(256,256);const n=N.getContext('2d'),d=n.createImageData(256,256);for(let i=0;i<65536;i++){const v=R(i*.731)*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}n.putImageData(d,0,0)}
function frame(f){const u=f/FPS,b=B.getContext('2d'),e=u-STORY/SP;g=A.getContext('2d');const c0=kf(u*SP,CAM,true),c1=kf((u+.5/FPS)*SP,CAM,true),mv=(Math.hypot(c1[0]-c0[0],c1[1]-c0[1])+Math.abs(c1[2]-c0[2])*500)*c0[2];const S=e>=0?1:Math.round(cl(mv/2.2,4,16));b.globalCompositeOperation='source-over';
 for(let s=0;s<S;s++){const t=Math.min(STORY-.001,(u+s/S*.5/FPS)*SP);drawStory(t);if(e>=0)endcard(e);b.globalAlpha=1/(s+1);b.drawImage(A,0,0)}
 b.globalAlpha=1;const c=C.getContext('2d');c.imageSmoothingQuality=b.imageSmoothingQuality='high';c.filter='blur(7px)';c.drawImage(B,0,0,270,480);c.filter='none';b.globalCompositeOperation='lighter';b.globalAlpha=.42;b.drawImage(C,0,0,W,H);
 b.globalCompositeOperation='overlay';b.globalAlpha=.07;const ox=R(f)*256|0,oy=R(f+.5)*256|0;for(let y=-oy;y<H;y+=256)for(let x=-ox;x<W;x+=256)b.drawImage(N,x,y);b.globalCompositeOperation='source-over';b.globalAlpha=1;return B.toDataURL('image/jpeg',.96).slice(23)}
function cues(){const v=t=>+(t/SP).toFixed(4);return{sp:SP,story:STORY/SP,dur:DUR,T:Object.fromEntries(Object.entries(T).map(([k,x])=>[k,v(x)])),hits:HIT.slice(0,4).map((L,i)=>L.map(h=>[v(h),onRock(i,h-.001)?1:0])),fist:FIST.map(v),wide:rateList([[33.25,36.2,3.3,3.6]]).filter(x=>x<36).map(v),say:SAY.map(s=>[s[0],v(s[1])]),days:(()=>{const o=[];for(let t=0.02;t<T.wide;t+=.01)if(dayAt(t)!==dayAt(t-.01))o.push(v(t));return o})()}}
