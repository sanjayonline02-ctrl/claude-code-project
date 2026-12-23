// Text on screen. Times use the same section clock as the shots.
import {at,START,DUR} from './timeline.js';
const T=[],a=at,add=(t0,t1,k,x,y,h,o={})=>T.push({t0,t1,k,x,y,h,o});
const st=(n,p,q,h,x=150,y=850,k='s',o={})=>add(a(n,p),a(n,q),k,x,y,h,o),en=(n,p,q,h,x=150,y=770,o={})=>st(n,p,q,h,x,y,'e',o);
const I={like:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1L13.200 1 6.600 7.600C6.200 8 6 8.500 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.500-.5 1.800-1.200l3-7.100c.1-.2.2-.5.2-.7v-2z"/></svg>',share:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M14 9V4l8 8-8 8v-5.100C8.500 14.900 5 16.500 2 20c1-5 4-10 12-11z"/></svg>',sub:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.100-1.600-5.600-4.500-6.300V4a1.500 1.500 0 0 0-3 0v.7C7.600 5.400 6 7.900 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>'};
const BT={like:['लाइक','#1c5fc4'],share:['शेयर','#2d7a46'],sub:['सब्सक्राइब','#c8201a']};
// 2
en(2,8.0,11.4,'10 MIN LATE',150,840);
add(a(2,49.1),a(2,51.0),'big',960,560,'24,000',{sz:300,f:'Elite',tr:0});
add(a(2,61.04)+1.0,a(3,-.7)-.35,'big',960,430,'16 APRIL 1853',{sz:92,f:'Elite',type:1,ls:10});add(a(2,61.04)+2.0,a(3,-.7)-.3,'big',960,590,'भारत की पहली ट्रेन',{sz:190,rise:1});
// 3
st(3,1.9,4.9,'इंग्लैंड');en(3,40.0,44.6,'1849');st(3,45.2,47.5,'ग्रेट इंडियन पेनिनसुला रेलवे',150,935);st(3,51.6,53.9,'जगन्नाथ शंकरशेठ और बंबई के कारोबारी');en(3,56.9,59.8,'1845');st(3,57.6,59.8,'ईस्ट इंडिया कंपनी, लंदन',176,852);
// 4
en(4,.2,6.2,'6 FEBRUARY 1852');st(4,2.9,6.2,'बंबई का बंदरगाह',176,852);st(4,7.2,12.2,'करीब 200 मज़दूर');st(4,15.8,19.2,'भायखला का शेड');en(4,28.9,31.5,'BYCULLA  -  PAREL');st(4,30.2,31.5,'करीब 2 मील',176,852);st(4,34.0,36.8,'भीड़ रोकने के लिए 12 आदमी');add(a(4,43.4),a(4,46.3),'e',150,820,'',{kmh:1});
add(a(4,54.95),a(4,56.6),'big',960,820,'शाबाश!',{sz:230,pop:1});add(a(4,61.3),a(4,63.6),'bt',150,820,'like',{b:1});
// 5
add(a(5,7.75),a(5,12.1),'big',960,560,'लोखंडी राक्षस',{sz:250,slow:1});st(5,13.0,14.9,'पहला डर: अनजान चीज़');st(5,23.4,25.3,'दूसरा डर: समाज');st(5,41.2,43.6,'तीसरी अफ़वाह');
add(a(5,52.0),a(5,61.7),'fear',560,250,'<b>1</b>अनजान चीज़',{r:-1.2});add(a(5,52.2),a(5,61.7),'fear',600,440,'<b>2</b>समाज',{r:.8});add(a(5,52.4),a(5,61.7),'fear',540,650,'<b>3</b>ज़मीन और पैसा',{r:-.6,dim:0});
add(a(5,53.3),a(5,61.7),'ln',540,306,'',{w:560,r:-3});add(a(5,53.9),a(5,61.7),'ln',580,498,'',{w:450,r:2.4});add(a(5,56.2),a(5,61.7),'ring',490,615,'',{w:760,h:185});
// 6
en(6,1.6,5.2,'16 APRIL 1853');st(6,2.4,5.2,'शनिवार, बोरीबंदर स्टेशन',176,852);st(6,8.6,11.6,'14 डिब्बे, करीब 400 मेहमान');st(6,26.0,28.5,'आम आदमी के लिए सीट: 0');en(6,34.9,37.1,'3:30 PM');st(6,37.7,39.4,'21 तोपों की सलामी');
add(a(6,49.3),a(6,52.1),'s',1230,160,'साहिब?',{});add(a(6,50.1),a(6,52.1),'s',860,215,'सिंध?',{});add(a(6,50.8),a(6,52.1),'s',560,265,'सुल्तान?',{});
en(6,75.9,78.9,'34 KM',150,850);
// 7
st(7,7.6,9.2,'तीसरा दर्जा',150,860);en(7,15.7,20.2,'1854',150,850);st(7,21.4,25.2,'1,00,000 से ज़्यादा यात्री');st(7,26.4,29.3,'4 में से 3 यात्री: तीसरा दर्जा',150,900);add(a(7,51.4),a(7,55.5),'bt',150,820,'sub',{b:1});
// 8
en(8,16.0,18.5,'5% GUARANTEE',150,850);add(a(8,29.0),a(8,31.7),'fear',560,420,'<b>3</b>ज़मीन और पैसा',{r:-.6});add(a(8,30.0),a(8,31.7),'ring',500,385,'',{w:780,h:185});
en(8,41.0,45.2,'BHOR GHAT, 1856-1863');st(8,46.4,48.7,'25 से ज़्यादा सुरंगें');st(8,50.4,53.4,'करीब 42,000 मज़दूर');en(8,53.9,58.8,'1859');st(8,65.2,67.4,'एक बरसात: करीब 12,000 मौतें (एक ब्योरा)',150,930);
add(a(8,72.95),a(8,82.3),'big',960,300,'24,000',{sz:300,f:'Elite',tr:0});add(a(8,80.6),a(8,82.3),'s',760,470,'अनुमान, पक्की गिनती नहीं',{});
// 10
add(a(10,11.3),a(10,23.3),'bt',420,800,'like',{b:1,hit:a(10,12.2)});add(a(10,13.6),a(10,23.3),'bt',760,800,'share',{b:1,hit:a(10,15.8)});add(a(10,20.5),a(10,23.3),'bt',1100,800,'sub',{b:1,hit:a(10,22.2)});
add(a(10,26.16)+1.0,DUR-.9,'big',960,330,'मिलते हैं अगले स्टेशन पर',{sz:120,rise:1});
export const CAPS=T;
const root=document.getElementById('cap'),fl=document.getElementById('fl');const E=T.map(c=>{const d=document.createElement('div');d.className=c.k;d.style.left=c.x+'px';d.style.top=c.y+'px';if(c.k==='bt'){d.innerHTML=I[c.h]+BT[c.h][0];d.style.background=BT[c.h][1];}else d.innerHTML=c.h;if(c.o.sz)d.style.font=`${c.o.sz}px/1.1 ${c.o.f||'Rozha'}`;if(c.o.ls)d.style.letterSpacing=c.o.ls+'px';if(c.o.w)d.style.width=c.o.w+'px';if(c.o.h)d.style.height=c.o.h+'px';root.append(d);return d;});
const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>{x=cl(x);return x*x*(3-2*x);};
window.caps=t=>{T.forEach((c,i)=>{const d=E[i],on=t>=c.t0&&t<c.t1;d.style.display=on?'':'none';if(!on)return;const p=t-c.t0,q=c.t1-t,o=c.o;let op=Math.min(cl(p/.22),cl(q/.25)),tr='';
 if(c.k==='s'||c.k==='e'){tr=`translateX(${(1-ss(p/.35))*-34}px) rotate(${(i%3-1)*.4}deg)`;if(o.kmh){const v=Math.round(ss(p/1.9)*24);d.textContent=v+' KM/H';}}
 if(c.k==='big'){op=Math.min(ss(p/(o.slow?1.2:.45)),cl(q/.4));let s=1+p*.008;if(o.pop)s=1+.35*Math.exp(-p*9)+p*.02;if(o.slow)s=.94+p*.018;tr=`translate(-50%,calc(-50% + ${o.rise?(1-ss(p/.8))*26:0}px)) scale(${s})`;if(o.type){const n=Math.floor(p/.055);d.innerHTML=[...c.h].map((ch,j)=>`<span style="opacity:${j<n?1:0}">${ch===' '?'&nbsp;':ch}</span>`).join('');op=cl(q/.4);}}
 if(c.k==='bt'){const h=(o.hit||c.t0+.9),k=t-h,b=p<.5?1-Math.exp(-p*9)*Math.cos(p*16):1;const pr=k>0&&k<.5?-.13*Math.sin(k/.5*Math.PI):0;tr=`scale(${b+pr})`;d.style.filter=k>.2?'brightness(1.18)':'';}
 if(c.k==='fear')tr=`rotate(${o.r}deg) translateY(${(1-ss(p/.4))*-40}px)`;if(c.k==='ln')tr=`rotate(${o.r}deg) scaleX(${ss(p/.4)})`;if(c.k==='ring'){d.style.webkitMaskImage=`conic-gradient(from -60deg,#000 ${ss(p/.7)*360}deg,#0000 ${ss(p/.7)*360+1}deg)`;tr='rotate(-2deg)';}
 d.style.opacity=op;d.style.transform=tr;});
 // white flashes: cannons, tunnel exit
 let w=0;const g=a(6,37.55);for(let i=0;i<4;i++){const p=t-g-i*.42;if(p>0&&p<.18)w=Math.max(w,.22*(1-p/.18));}const x0=a(9,61.52)+1.6,x1=START[10]-1.1/1.05;if(t>x0&&t<x1+1.2)w=Math.max(w,t<x1?ss((t-x0)/(x1-x0)):1-ss((t-x1)/1.2));fl.style.opacity=w;};
