// Spoken words on screen (2-4 at a time, one of them yellow) and the labels that belong to the pictures.
import W from './words.json';
import {at,DUR,V0,TEMPO} from './timeline.js';
const C=`कड़ाके की *ठंड*|3
ज़मीन *बर्फ़* जैसी|3
ना *हीटर*|2
ना महँगा *गद्दा*|3
फिर भी *गाँव में*|4
लोग *चैन से*|3
सोते थे|2
*कैसे?*|1
राज़ था *पैरा!*|3
यानी *धान* की|3
सूखी डंडी|2
कोई इसे *पुआल*|3
कहता है|2
कोई *पराली*|2
पहले इसे|2
*धूप* में सुखाते|3
फिर ज़मीन पर|3
*मोटी परत* बिछाते|3
ऊपर से|2
*दरी* या चादर|3
बस, *बिस्तर* तैयार!|3
अब इसका|2
*विज्ञान* देखो|2
पैरे की डंडी|3
अंदर से *खोखली*|3
होती है|2
उसमें और|2
डंडियों के बीच|3
*हवा* फँस जाती है|4
और *रुकी हुई* हवा से|5
गर्मी *बहुत धीरे*|3
निकलती है|2
यानी पैरा खुद|3
गर्मी *नहीं* बनाता|3
वो तुम्हारे ही|3
*शरीर* की गर्मी को|4
*ठंडी ज़मीन* में|3
जाने से *रोकता* है|4
और ये तरीका|3
*नया नहीं* है!|3
*दक्षिण अफ़्रीका* की|3
एक *गुफा* में|3
*घास-फूस* का|3
करीब *77 हज़ार* साल|4
पुराना *बिस्तर*|2
मिला है!|2
बस *ध्यान* रहे|3
पैरा *सूखा* हो|3
और *आग से दूर!*|4
तुम कभी|2
*पैरे पर* सोए हो?|4
*कमेंट* में बताओ!|3
वीडियो अच्छी लगी|3
तो *लाइक* करो|3
और *भारत Docs* को|4
*सब्सक्राइब* कर लो|3`.split('\n').map(l=>{const[t,n]=l.split('|');return[t,+n];});
const T=[],root=document.getElementById('cap');let i=0;const html=t=>t.replace(/\*(.+?)\*/g,'<b>$1</b>');
C.forEach(([t,n])=>{const a=W[i],b=W[i+n-1];if(!a||!b)throw new Error('caption words run out at '+t);T.push({k:'w',t0:at(a[1]),t1:at(b[2]),h:html(t),w:W.slice(i,i+n).map(x=>x[0]).join(' ')});i+=n;});if(i!==W.length)throw new Error('caption words '+i+' of '+W.length);
for(let k=0;k<T.length;k++){const n=T[k+1];T[k].t1=n&&n.t0-T[k].t1<.45?n.t0:T[k].t1+.25;}
export const CAPS=T.map(c=>[c.t0,c.t1,c.h,c.w]);window.CAPS=CAPS;
// labels: a, b in voice seconds; f(p) sets the element each frame, p = seconds since it appeared
const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>{x=cl(x);return x*x*(3-2*x);},pop=p=>p<.55?1-Math.exp(-p*11)*Math.cos(p*17):1;
const add=(a,b,k,css,h,f)=>T.push({t0:at(a),t1:at(b),k,css,h,f});
const tag=(a,b,x,y,h,c='')=>add(a,b,'tag '+c,`left:${x}px;top:${y}px`,h,(d,p)=>{d.style.transform=`translate(-50%,-50%) scale(${pop(p)})`;});
const big=(a,b,y,s,h,c='#ffcf2e')=>add(a,b,'big',`top:${y}px;font-size:${s}px;color:${c}`,h,(d,p)=>{d.style.transform=`scale(${pop(p)*(1+p*.02)})`;});
const X='<svg viewBox="0 0 100 100"><path d="M16 16L84 84M84 16L16 84" stroke="#fff" stroke-width="27" stroke-linecap="round"/><path d="M16 16L84 84M84 16L16 84" stroke="#d5180f" stroke-width="17" stroke-linecap="round"/></svg>';
const cross=(a,b,x,y,s)=>add(a,b,'x',`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px`,X,(d,p)=>{const k=Math.max(0,1-p/.16);d.style.transform=`scale(${1+k*1.4}) rotate(${-k*20}deg)`;d.style.opacity=cl(p/.08);});
cross(3.62,4.04,540,790,520);cross(4.56,5.12,540,800,520);
big(7.72,8.42,300,460,'?');
big(9.42,10.32,250,330,'पैरा');
tag(12.86,14.86,330,520,'पुआल','g');tag(14.08,14.86,760,700,'पराली','g');
tag(15.5,16.62,540,360,'पहला: धूप');tag(16.98,18.72,540,360,'दूसरा: मोटी परत');tag(19.34,20.62,540,360,'तीसरा: दरी');
big(21.2,22.2,250,190,'तैयार!');
tag(25.64,26.9,540,400,'अंदर से खाली','g');
tag(28.4,29.62,540,400,'फँसी हुई हवा','b');
tag(31.5,33.35,540,400,'गर्मी धीरे-धीरे','r');
// "straw makes no heat": a flame with a cross
const FL='<svg viewBox="0 0 100 120"><path d="M52 4C60 26 88 40 88 74a38 38 0 0 1-76 0C12 56 24 48 28 32c8 6 10 12 12 20C50 40 54 22 52 4z" fill="#ff7a1c" stroke="#1a0f07" stroke-width="5"/><path d="M52 56c5 12 17 18 17 34a19 19 0 0 1-38 0c0-10 7-14 9-23 4 3 5 6 6 9 4-6 6-13 6-20z" fill="#ffd34a"/></svg>';
add(33.75,35.42,'x','left:330px;top:170px;width:420px;height:504px',FL,(d,p)=>{d.style.transform=`scale(${pop(p)*(1+.03*Math.sin(p*13))})`;});cross(34.64,35.42,540,470,360);
tag(37.5,39.62,540,235,'सीधे ज़मीन पर','r');tag(37.75,39.62,540,872,'पैरे के ऊपर','g');
big(39.7,41.98,280,150,'कितना पुराना?');
tag(42.66,44.0,540,330,'दक्षिण अफ़्रीका','g');
add(45.2,46.62,'big','top:270px;font-size:210px;color:#ffcf2e;font-variant-numeric:tabular-nums','0',(d,p)=>{const v=Math.round(77000*(1-Math.pow(1-cl(p/.75),3)));d.textContent=p>.75?'77,000':v.toLocaleString('en-IN');d.style.transform=`scale(${1+(p>.75?.10*Math.exp(-(p-.75)*9):0)})`;});tag(45.4,46.62,540,560,'साल पहले');
tag(46.75,47.98,540,560,'घास-फूस की परत','g');
const OK='<svg viewBox="0 0 100 100"><path d="M14 54L40 80L88 24" fill="none" stroke="#fff" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 54L40 80L88 24" fill="none" stroke="#1d9a4b" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>';
add(49.8,50.6,'x','left:400px;top:330px;width:280px;height:280px',OK,(d,p)=>{d.style.transform=`scale(${pop(p)})`;});
cross(51.26,52.15,540,480,330);
// the ending: comment, like and subscribe, each on its spoken word (film seconds)
const F=t=>(t-V0)*TEMPO,END=F(DUR+1);
const btn=(v,y,cls,h,press)=>add(v,END,'btn '+cls,`top:${y}px`,h,(d,p)=>{const k=p-(press||.42),pr=k>0&&k<.34?-.13*Math.sin(k/.34*Math.PI):0;d.style.transform=`translateX(-50%) scale(${pop(p)+pr})`;d.classList.toggle('on',k>.17);});
const ic=q=>`<svg viewBox="0 0 24 24">${q}</svg>`;
btn(54.12,560,'c',ic('<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>')+'<span>कमेंट</span>');
btn(56.24,745,'l',ic('<path d="M2 10h4v11H2zM8 10l4-8c1.700 0 3 1.300 3 3v4h5.500a2 2 0 0 1 2 2.300l-1.300 8a2 2 0 0 1-2 1.700H8z"/>')+'<span>लाइक</span>');
btn(58.04,930,'s',ic('<path d="M12 2a2 2 0 0 0-2 2v.300A7 7 0 0 0 5 11v5l-2 3h18l-2-3v-5a7 7 0 0 0-5-6.700V4a2 2 0 0 0-2-2zM9.500 20a2.500 2.500 0 0 0 5 0z"/>')+'<span>सब्सक्राइब</span>',.50);
add(54.0,END,'big','top:290px;font-size:176px;color:#ffcf2e','भारत Docs',(d,p)=>{d.style.opacity=cl(p/.3);d.style.transform=`translateY(${(1-ss(p/.5))*40}px)`;});
const E=T.map(c=>{const d=document.createElement('div');d.className=c.k;if(c.css)d.style.cssText=c.css;d.innerHTML=c.h;d.style.display='none';root.append(d);return d;});
window.caps=t=>{T.forEach((c,j)=>{const d=E[j],on=t>=c.t0&&t<Math.min(c.t1,DUR);d.style.display=on?'':'none';if(!on)return;const p=t-c.t0;if(c.k==='w'){d.style.transform=`scale(${.86+.14*pop(p*1.5)})`;}else c.f(d,p,c.t1-t);});};
