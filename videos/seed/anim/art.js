// Painted, cached artwork (built once in init). World units: ground line y=0, up is negative.
const W=1080,H=1920,FPS=60,DUR=35,FRAMES=DUR*FPS,INK='#17131d';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ss=x=>{x=cl(x);return x*x*(3-2*x)},seg=(t,a,b)=>cl((t-a)/(b-a)),TAU=Math.PI*2;
const back=x=>{x=cl(x);const c=2.2;return 1+(c+1)*(x-1)**3+c*(x-1)**2},out3=x=>1-(1-cl(x))**3,in3=x=>cl(x)**3;
const R=s=>{const x=Math.sin(s*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const noise=(x,s=0)=>{const i=Math.floor(x),f=ss(x-i);return mix(R(i+s*57),R(i+1+s*57),f)*2-1};
const mc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,sh=(c,k)=>c.map(v=>cl(v*k,0,255));
function kf(t,K,e=ss){if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<K[i][0]){const k=e((t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i].slice(1).map((v,j)=>mix(K[i-1][j+1],v,k))}return K[K.length-1].slice(1)}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let g;
const path=(p,close=1)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath()};
const fs=(f,s,w)=>{if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
const circ=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU)},ell=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU)};
function blob(x,y,r,n,s,fl=1){return Array.from({length:n},(_,j)=>{const a=(j+R(s+j*.37)*.55)/n*TAU,q=r*(.72+R(s+j*1.7)*.45);return[x+Math.cos(a)*q,y+Math.sin(a)*q*fl]})}
function clip(P,ax,ay,bx,by){const mx=(ax+bx)/2,my=(ay+by)/2,nx=bx-ax,ny=by-ay,d=p=>(p[0]-mx)*nx+(p[1]-my)*ny,o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=d(a),db=d(b);if(da<=0)o.push(a);if(da*db<0){const k=da/(da-db);o.push([mix(a[0],b[0],k),mix(a[1],b[1],k)])}}return o}
// jittered voronoi cells, seamless in x
function voro(w,h,nx,ny,s,j=.85){const cw=w/nx,ch=h/ny,S=(i,k)=>{const q=((i%nx)+nx)%nx;return[(i+.5+(R(s+q+k*91)-.5)*j)*cw,(k+.5+(R(s+q*3+k*47+9)-.5)*j)*ch]},O=[];
 for(let k=-1;k<=ny;k++)for(let i=-1;i<=nx;i++){const c=S(i,k);let P=[[c[0]-2*cw,c[1]-2*ch],[c[0]+2*cw,c[1]-2*ch],[c[0]+2*cw,c[1]+2*ch],[c[0]-2*cw,c[1]+2*ch]];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a||b){const n=S(i+a,k+b);P=clip(P,c[0],c[1],n[0],n[1])}O.push({c,P,id:s+(((i%nx)+nx)%nx)*7+k*131})}return O}
const inset=(P,c,d)=>P.map(([x,y])=>{const q=Math.hypot(x-c[0],y-c[1])||1;const k=Math.max(.2,(q-d)/q);return[c[0]+(x-c[0])*k,c[1]+(y-c[1])*k]});
const TW=1600,SD=1560,HZ=-190,A={};  // tile width, soil depth, horizon of the near ground
const per=(x,s,a)=>{let v=0;for(let k=1;k<5;k++)v+=Math.sin(TAU*k*x/TW+R(s+k)*6)*a/k;return v};
const LAY=[[0,[122,78,50]],[120,[150,92,56]],[400,[128,70,52]],[760,[92,74,88]],[1120,[62,62,92]]];
const layAt=(x,y)=>{let r=0;for(let i=1;i<LAY.length;i++)if(y>LAY[i][0]+per(x,i*9,20))r=i;return r};
function leafShape(L,w){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.35,-w,L,0);g.quadraticCurveTo(L*.35,w,0,0)}
function buildSoil(){const Z=1.4,c=mk(TW*Z,SD*Z);g=c.getContext('2d');g.scale(Z,Z);
 for(let i=0;i<LAY.length;i++){const p=[];for(let x=0;x<=TW;x+=20)p.push([x,LAY[i][0]+(i?per(x,i*9,20):0)]);p.push([TW,SD],[0,SD]);path(p);g.fillStyle=rgb(LAY[i][1]);g.fill()}
 for(const v of voro(TW,SD,15,17,5)){const l=layAt(((v.c[0]%TW)+TW)%TW,v.c[1]),b=LAY[l][1],k=.86+R(v.id)*.26;const P=inset(v.P,v.c,2.5);path(P);g.lineJoin='round';fs(rgb(sh(b,k)),rgb(sh(b,.55),.9),3.5);
  g.save();path(P);g.clip();g.translate(-4,-6);path(P);g.strokeStyle=rgb(sh(b,1.45),.35);g.lineWidth=3;g.translate(6,9);g.stroke();g.restore();
  for(let j=0;j<2;j++){const a=R(v.id+j)*6;g.strokeStyle=rgb(sh(b,.6),.5);g.lineWidth=1.6;g.beginPath();g.moveTo(v.c[0]+Math.cos(a)*30,v.c[1]+Math.sin(a)*26);g.lineTo(v.c[0]+Math.cos(a+.5)*13,v.c[1]+Math.sin(a+.5)*13);g.lineTo(v.c[0]+Math.cos(a+2)*8,v.c[1]+Math.sin(a+2)*12);g.stroke()}}
 for(let i=0;i<9000;i++){const x=R(i)*TW,y=R(i+.4)*SD,l=LAY[layAt(x,y)][1];g.fillStyle=rgb(sh(l,R(i+.7)>.5?1.4:.6),.35);g.fillRect(x,y,1+R(i+.2)*4,1+R(i+.9)*2)}
 const wr=(x,r,f)=>{f(x);if(x<r)f(x+TW);if(x>TW-r)f(x-TW)};
 for(let i=0;i<190;i++){const x0=R(i+500)*TW,y=26+R(i+600)**1.3*(SD-60),r=6+R(i+700)*(y>400?26:15),l=LAY[layAt(x0,y)][1];wr(x0,r+4,x=>{const P=blob(x,y,r,8,i*3,.8);path(P);fs(rgb(sh(mc(l,[205,190,175],.45),.9+R(i)*.3)),INK,3);g.save();path(P);g.clip();g.fillStyle=rgb(sh(l,.5),.5);ell(x+r*.2,y+r*.75,r*1.2,r*.55);g.fill();g.fillStyle='rgba(255,245,225,.35)';ell(x-r*.3,y-r*.42,r*.4,r*.18,-.4);g.fill();g.restore()})}
 // fossils
 const bone=[226,212,186];const amm=(x,y,r)=>{circ(x,y,r);fs(rgb(sh(bone,.85)),INK,4);g.strokeStyle=INK;g.lineWidth=3;g.beginPath();for(let a=0;a<15;a+=.2){const q=r*(1-a/16);g.lineTo(x+Math.cos(a)*q*.94,y+Math.sin(a)*q*.94)}g.stroke();for(let a=0;a<6.2;a+=.42){g.beginPath();g.moveTo(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62);g.lineTo(x+Math.cos(a+.1)*r*.93,y+Math.sin(a+.1)*r*.93);g.lineWidth=2;g.stroke()}};
 amm(1180,560,52);amm(330,980,40);amm(1390,1230,30);
 const st=(p,w)=>{for(const[cc,ww]of[[INK,w+6],[rgb(bone),w]]){g.strokeStyle=cc;g.lineWidth=ww;g.lineCap='round';path(p,0);g.stroke()}};
 st([[180,560],[250,540],[330,545],[410,570]],9);for(let i=0;i<7;i++)st([[205+i*28,552],[195+i*28,590+Math.sin(i)*8],[212+i*28,622]],5);path(blob(130,556,36,9,3,.8));fs(rgb(bone),INK,4);circ(122,550,8);fs(INK);
 for(const[x,y,a]of[[1020,900,.4],[560,1240,-.5],[1480,330,.2],[480,300,-.3]]){g.save();g.translate(x,y);g.rotate(a);st([[-26,0],[26,0]],8);for(const s of[-1,1])for(const u of[-6,6]){circ(s*29,u,8);fs(rgb(bone),INK,3)}g.fillStyle=rgb(bone);g.fillRect(-28,-4,56,8);g.restore()}
 A.soil=c}
function buildPlane(){const Z=1.4,h=-HZ,c=mk(TW*Z,h*Z);g=c.getContext('2d');g.scale(Z,Z);g.fillStyle='#7d5238';g.fillRect(0,0,TW,h);const mp=p=>[p[0],h*Math.pow(cl(p[1]/h),1.55)];
 for(const v of voro(TW,h,17,6,31)){const P=inset(v.P,v.c,1.4).map(mp),k=.9+R(v.id)*.2,b=[206,158,106];g.lineJoin='round';path(P);fs(rgb(sh(b,k)),rgb([104,66,46],.95),2.6);g.save();path(P);g.clip();g.translate(0,3.5);path(P);g.strokeStyle='rgba(255,232,186,.5)';g.lineWidth=3;g.stroke();g.restore()}
 for(let i=0;i<1500;i++){const y=h*Math.pow(R(i+.3),.7);g.fillStyle=R(i)>.5?'rgba(255,235,190,.35)':'rgba(96,58,40,.3)';g.fillRect(R(i+.6)*TW,y,2+5*y/h,1+1.6*y/h)}
 for(let i=0;i<34;i++){const y=30+R(i+90)*(h-50),r=(3+R(i+70)*8)*(.4+y/h),x=20+R(i+80)*(TW-40);g.fillStyle='rgba(60,34,30,.3)';ell(x+r*.5,y+r*.4,r*1.4,r*.4);g.fill();path(blob(x,y-r*.3,r,7,i*5,.75));fs(rgb(sh([188,150,122],.85+R(i)*.3)),INK,2.4)}
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,220,180,.4)');gr.addColorStop(.5,'rgba(255,220,180,0)');g.fillStyle=gr;g.fillRect(0,0,TW,h);A.plane=c}
function dune(p,col,line,hi){path(p);fs(rgb(col));g.save();path(p);g.clip();g.lineJoin='round';path(p.slice(0,-2),0);g.strokeStyle=rgb(hi,.75);g.lineWidth=16;g.stroke();g.restore();path(p.slice(0,-2),0);g.strokeStyle=rgb(line);g.lineWidth=4;g.stroke()}
function buildFar(){const w=2400,h=520;const top=(f)=>{const p=[];for(let x=0;x<=w;x+=16)p.push([x,f(x)]);p.push([w,h],[0,h]);return p};const pr=(x,s,n)=>{let v=0;for(let k=1;k<=n;k++)v+=Math.sin(TAU*k*x/w+R(s+k)*7)/k;return v};
 {const c=mk(w,h);g=c.getContext('2d'); // mesas
  for(let i=0;i<9;i++){const x=i*270+R(i+3)*90,bw=90+R(i)*130,hh=120+R(i+8)*190,y=h-30;const P=[[x-bw*.75,y],[x-bw*.52,y-hh*.55],[x-bw*.5,y-hh*.9],[x-bw*.42,y-hh],[x-bw*.1,y-hh*.97],[x+bw*.12,y-hh*1.02],[x+bw*.44,y-hh*.98],[x+bw*.5,y-hh*.6],[x+bw*.8,y]];path(P);fs('#c08a86','#7e5668',4);g.save();path(P);g.clip();for(let k=0;k<7;k++){g.fillStyle=k%2?'rgba(120,70,86,.32)':'rgba(255,214,190,.22)';g.beginPath();g.moveTo(x-bw,y-hh*k/7);for(let q=-1;q<=1.01;q+=.2)g.lineTo(x+bw*q,y-hh*k/7+noise(q*4,i+k)*7);g.lineTo(x+bw,y-hh*k/7+16);g.lineTo(x-bw,y-hh*k/7+16);g.fill()}g.fillStyle='rgba(90,50,80,.3)';g.fillRect(x+bw*.12,y-hh*1.1,bw,hh*1.2);g.strokeStyle='rgba(110,64,80,.6)';g.lineWidth=3;for(let k=0;k<4;k++){const q=x-bw*.4+k*bw*.24;path([[q,y-hh*.95],[q+5,y-hh*.7],[q-3,y-hh*.5]],0);g.stroke()}g.restore()}
  dune(top(x=>h-60+pr(x,5,4)*13),[206,152,134],[132,88,96],[240,196,166]);A.far=c}
 {const c=mk(w,h);g=c.getContext('2d');
  dune(top(x=>h-150+pr(x,21,3)*42),[220,166,116],[126,80,70],[255,214,160]);
  for(let i=0;i<14;i++){const x=R(i+60)*w,y=h-80+R(i+61)*40;g.strokeStyle='rgba(150,96,70,.5)';g.lineWidth=3;path([[x,y],[x+60,y-7],[x+130,y+3]],0);g.stroke()}
  dune(top(x=>h-88+pr(x,33,4)*26),[208,150,100],[112,70,58],[250,204,146]);
  const cactus=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';const L=[[[0,0],[0,-120]],[[0,-46],[34,-52],[36,-88]],[[0,-62],[-32,-68],[-33,-104]]];for(const[cc,ww]of[[INK,32],['#5f8f5a',23]]){L.forEach((p,i)=>{g.strokeStyle=cc;g.lineWidth=i?ww*.8:ww;path(p,0);g.stroke()})}g.strokeStyle='rgba(200,235,160,.6)';g.lineWidth=3;path([[-5,-8],[-5,-116]],0);g.stroke();g.strokeStyle='rgba(30,60,40,.5)';path([[4,-4],[4,-118]],0);g.stroke();g.restore()};
  cactus(300,h-70,1.05);cactus(1250,h-86,.8);cactus(1720,h-60,1.2);cactus(2160,h-80,.7);
  for(const[x,s]of[[760,1.1],[1480,.8],[2020,1]]){for(let k=0;k<3;k++){path(blob(x+k*46*s-40,h-62-(k==1?16:0),34*s,8,x+k,.85));fs(k%2?'#b8876f':'#cb9a7c',INK,4)}}A.near=c}}
function buildClouds(){const w=2000,h=1500,c=mk(w,h);g=c.getContext('2d');g.fillStyle='#a9a5bd';g.fillRect(0,0,w,h-560);
 for(let r=0;r<11;r++){const y=h-190-r*118;for(let i=0;i<13;i++){const x=(i+.5+(R(i+r*17)-.5)*.6+(r%2)*.5)*w/13,q=(r<1?70:96)+R(i*3+r)*70,yy=y+(R(i+r*31)-.5)*70+(r<2?Math.sin(i*1.1)*46:0);for(const xx of[x,x-w,x+w]){if(xx<-240||xx>w+240)continue;const gr=g.createRadialGradient(xx-q*.12,yy+q*.62,q*.15,xx,yy,q);const k=1-r*.03;gr.addColorStop(0,rgb(sh([246,240,240],k)));gr.addColorStop(.55,rgb(sh([206,200,214],k)));gr.addColorStop(1,rgb(sh([150,146,174],k)));circ(xx,yy,q);fs(gr,'rgba(60,54,86,.42)',4);g.save();circ(xx,yy,q);g.clip();g.strokeStyle='rgba(110,104,140,.35)';g.lineWidth=5;g.beginPath();g.arc(xx+q*.22,yy-q*.1,q*.68,.5,2.7);g.stroke();g.restore()}}}A.cloud=c}
function buildLeaves(){A.leaf=[0,1,2,3].map(v=>{const c=mk(520,440);g=c.getContext('2d');g.translate(260,225);const put=(n,s,rx,ry,ox,oy,L,cols,ink)=>{for(let i=0;i<n;i++){const a=R(s+i)*TAU,q=Math.sqrt(R(s+i+.3)),x=ox+Math.cos(a)*q*rx,y=oy+Math.sin(a)*q*ry;g.save();g.translate(x,y);g.rotate(Math.atan2(y-oy+20,x-ox)+(R(s+i+.6)-.5)*1.3);const l=L*(.75+R(s+i+.8)*.5);leafShape(l,l*.34);if(ink){g.lineJoin='round';fs(INK,INK,11)}else{fs(cols[Math.floor(R(s+i+.1)*cols.length)],'rgba(20,52,30,.55)',2);g.strokeStyle='rgba(235,255,190,.25)';g.lineWidth=1.5;g.beginPath();g.moveTo(3,0);g.lineTo(l*.8,0);g.stroke()}g.restore()}};
  const s=v*1000;put(150,s,180,140,0,8,60,0,1);put(170,s,180,140,0,8,60,['#25613a','#2b6d3d','#1f5535']);put(130,s+300,156,112,-8,-16,54,['#3f8f43','#4a9b45','#378240']);put(95,s+600,122,76,-22,-46,48,['#76bd4c','#8ccb52','#66b04a']);put(32,s+800,82,42,-34,-72,42,['#c0e36a','#a9da60']);return c});
 {const c=mk(200,90);g=c.getContext('2d');g.scale(2,2);path([[8,22],[14,34],[30,40],[60,41],[84,36],[94,24],[80,14],[52,10],[24,13]]);A.x=0;ell(50,25,42,15);fs('#8a5a3c',INK,4);ell(50,24,35,11);fs('#3a2224');g.save();ell(50,24,35,11);g.clip();g.fillStyle='#160d14';ell(50,29,34,11);g.fill();g.restore();for(let i=0;i<9;i++){const a=i/9*TAU;path(blob(50+Math.cos(a)*42,25+Math.sin(a)*14,5+R(i)*4,6,i));fs(i%2?'#a8734c':'#8f5e40',INK,2.4)}A.pit=c}
 {const c=mk(256,256);g=c.getContext('2d');const gr=g.createRadialGradient(128,128,4,128,128,126);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.45,'rgba(255,255,255,.42)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);A.puff=c}}
// roots: one tap root to the hidden water plus side roots; {p:points, s:path distance of its base, w:width}
const RX=770,ROOTS=[],WY=1530;
(function(){const main=[];for(let i=0;i<=75;i++){const y=50+i*(WY-50)/75;main.push([RX+noise(i*.16,3)*46*Math.min(1,i/8)+noise(i*.5,4)*9,y])}ROOTS.push({p:main,s:0,w:15});
 const br=(x,y,a,L,w,s,d,seed)=>{const p=[[x,y]];const n=Math.ceil(L/20);for(let i=1;i<=n;i++){a+=noise(i*.4,seed)*.24;const tgt=Math.PI/2;a+=(tgt-a)*.035;x+=Math.cos(a)*20;y+=Math.sin(a)*20;if(y>WY-60)break;p.push([x,y]);if(d<2&&i>2&&i%5===2&&R(seed+i)>.25)br(x,y,a+(R(seed+i+.5)>.5?1:-1)*(.5+R(seed+i)*.4),L*(1-i/n)*.75+30,w*.55,s+i*20,d+1,seed*3+i)}ROOTS.push({p,s,w})};
 for(let i=0;i<19;i++){const k=4+i*3.6|0,q=main[k],sd=i%2?1:-1;br(q[0],q[1],sd>0?.35+R(i)*.35:Math.PI-.35-R(i)*.35,[190,260,330,420,460,430,400,380,340,320,290,260,240,210,180,150,130,110,90][i]*(.85+R(i+4)*.3),9.5-i*.24,(k)*(WY-50)/75,0,100+i*13)}})();
// tree: branches with birth time, leaf clusters
const TREE=[],LEAF=[];
(function(){const br=(x,y,a,L,w,d,t0,seed)=>{const n=8,p=[[x,y]];let aa=a;for(let i=1;i<=n;i++){aa+=noise(i*.6,seed)*.13+(d?(-Math.PI/2-aa)*.03:0);x+=Math.cos(aa)*L/n;y+=Math.sin(aa)*L/n;p.push([x,y]);if(d>=1&&d<4&&i===5&&R(seed+i)>.2)br(x,y,aa+(R(seed+2)>.5?1:-1)*(.55+R(seed+i)*.35),L*.6,w*.55,d+1,t0+.16,seed*2.3+i)}
  const e=t0+(d?.24:.42);TREE.push({p,w,d,t0,e,w1:w*.62});if(d<4){const m=d?2:4;for(let i=0;i<m;i++){const sp=d?(i?.42:-.42)+(R(seed+i*5)-.5)*.3:[-.95,-.36,.3,.9][i];br(x,y,(d?aa:-Math.PI/2)+sp,L*(d?.76:.62)*(.9+R(seed+i)*.2),w*.62*(d?.95:.78),d+1,e-.05,seed*1.7+i*3.1)}}
  if(d>=2)LEAF.push({x,y,r:(d===4?.92:.8)*(.85+R(seed+7)*.4),t:e+R(seed+8)*.16,v:Math.floor(R(seed+9)*4),rot:(R(seed+6)-.5)*.7,z:d+R(seed)})};
 br(RX,10,-Math.PI/2,520,150,0,0,3.3);TREE.sort((a,b)=>b.d-a.d);LEAF.sort((a,b)=>a.y===b.y?0:b.y-a.y>0?1:-1);LEAF.sort((a,b)=>a.y-b.y).reverse()})();
const tint={};function tinted(n,c,k){const key=c.map(v=>v|0).join()+k.toFixed(2),o=tint[n]||(tint[n]={c:mk(A[n].width,A[n].height)});if(o.key!==key){const x=o.c.getContext('2d');x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(A[n],0,0);x.globalCompositeOperation='multiply';x.fillStyle=rgb(c,1);x.globalCompositeOperation='source-atop';x.globalAlpha=k;x.fillRect(0,0,o.c.width,o.c.height);x.globalAlpha=1;o.key=key}return o.c}
function buildArt(){buildSoil();buildPlane();buildFar();buildClouds();buildLeaves()}
