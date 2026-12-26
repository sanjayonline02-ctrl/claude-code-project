// Spoken words on screen (2-4 at a time, one of them yellow) and the labels that belong to the pictures.
import W from './words.json';
import {at,DUR,V0,TEMPO} from './timeline.js';
const C=`बाहर *40 डिग्री*|3
की गर्मी|2
लेकिन *पिरामिड*|2
के बीच तक|3
दिन की *तपिश*|3
पहुँच ही *नहीं* पाती|4
वो भी *4500 साल*|4
पुरानी इमारत में!|3
आख़िर *कैसे?*|2
पहले देखो|2
ये *बना* कैसे|3
करीब *23 लाख*|3
पत्थर!|1
हर एक औसतन|3
*ढाई टन* का|3
यानी करीब|2
*दो कारों* जितना|3
*सफ़ेद* पत्थर|2
*नील नदी* से|3
नावों पर आया|3
ये बात|2
उसी ज़माने की|3
एक *डायरी* में|3
लिखी मिली|2
पत्थर *स्लेज* पर|3
खींचे गए|2
शायद आगे की|3
रेत *गीली* की गई|4
क्योंकि|1
सही *नमी* हो तो|4
*आधी* ताक़त|2
लगती है|2
फिर *ढलान* से|3
पत्थर ऊपर चढ़े|3
पर ढलान|2
*कैसी* थी|2
इस पर आज भी|4
*बहस* है|2
अब *ठंडक* का राज़|4
चारों तरफ़|2
*दसियों मीटर*|2
मोटा पत्थर|2
जो *बहुत धीरे*|3
गरम होता है|3
दिन की *गर्मी*|3
बीच तक पहुँचे|3
उससे पहले|2
*रात* हो जाती है|4
लेकिन *भीड़* हो जाए|4
तो अंदर|2
*उमस* लगती है|3
क्योंकि हर इंसान|3
*साँस* से|2
करीब *20 ग्राम*|3
पानी छोड़ता है|3
तो बताओ|2
*तुम* अंदर|2
जाओगे?|1
*कमेंट* में लिखो!|3
वीडियो अच्छी लगी|3
तो *लाइक* करो|3
और *भारत Docs* को|4
*सब्सक्राइब* कर लो|3`.split('\n').map(l=>{const[t,n]=l.split('|');return[t,+n];});
const T=[],root=document.getElementById('cap');let i=0;const html=t=>t.replace(/\*(.+?)\*/g,'<b>$1</b>');
C.forEach(([t,n])=>{const a=W[i],b=W[i+n-1];T.push({k:'w',t0:at(a[1]),t1:at(b[2]),h:html(t)});i+=n;});if(i!==W.length)throw new Error('caption words '+i+' of '+W.length);
for(let k=0;k<T.length;k++){const n=T[k+1];T[k].t1=n&&n.t0-T[k].t1<.45?n.t0:T[k].t1+.25;}
export const CAPS=T.map(c=>[c.t0,c.t1,c.h]);
// labels: a, b in voice seconds; f(p) sets the element each frame, p = seconds since it appeared
const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>{x=cl(x);return x*x*(3-2*x);},pop=p=>p<.55?1-Math.exp(-p*11)*Math.cos(p*17):1;
const add=(a,b,k,css,h,f)=>T.push({t0:at(a),t1:at(b),k,css,h,f});
const tag=(a,b,x,y,h,c='')=>add(a,b,'tag '+c,`left:${x}px;top:${y}px`,h,(d,p)=>{d.style.transform=`translate(-50%,-50%) scale(${pop(p)})`;});
add(.5,2.0,'big','top:330px;font-size:330px;color:#ff7a1c','40°C',(d,p)=>{d.style.transform=`scale(${pop(p)*(1+p*.03)})`;});
add(9.0,9.98,'big','top:300px;font-size:460px;color:#ffcf2e','?',(d,p)=>{d.style.transform=`scale(${pop(p)})`;});
add(12.0,14.55,'big','top:330px;font-size:172px;color:#ffcf2e;font-variant-numeric:tabular-nums','0',(d,p)=>{const v=Math.round(2300000*(1-Math.pow(1-cl(p/1.45),3)));d.textContent=p>1.45?'23,00,000':v.toLocaleString('en-IN');d.style.transform=`scale(${1+.10*Math.exp(-Math.max(0,p-1.45)*9)*(p>1.45?1:0)})`;});
tag(15.45,18.45,285,560,'2.5 टन','g');tag(17.0,18.45,795,560,'2 कारें','g');
tag(18.9,21.2,540,380,'नील नदी');tag(22.5,24.2,540,330,'करीब 4500 साल पुरानी डायरी');
tag(28.75,31.0,265,420,'सूखी रेत<br>8 लोग');tag(29.6,31.0,790,420,'गीली रेत<br>4 लोग','b');
tag(33.35,34.45,540,430,'सीधी?','g');tag(34.45,35.45,540,430,'टेढ़ी-मेढ़ी?','g');tag(35.45,36.6,540,430,'घुमावदार?','g');
add(39.3,41.9,'ar','left:130px;top:1005px;width:470px;transform-origin:100% 50%','',(d,p)=>{d.style.transform=`scaleX(${ss(p/.5)})`;});tag(39.5,41.9,360,920,'दसियों मीटर पत्थर');
const th=(x,name,f)=>{add(42.95,47.0,'th',`left:${x-46}px;top:330px`,'<i></i>',(d,p)=>{const[v,c]=f(p);d.firstChild.style.height=v*100+'%';d.firstChild.style.background=c;d.style.opacity=cl(p/.25);});tag(42.95,47.0,x,960,name,name==='अंदर'?'b':'r');};
const mix=(a,b,u)=>`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*u)).join()})`;
th(190,'बाहर',p=>{const u=ss((p-1.6)/1.5);return[.88-.60*u,mix([255,78,20],[70,120,210],u)];});th(890,'अंदर',p=>[.42+.006*Math.sin(p*3),'rgb(56,190,232)']);
tag(52.2,54.1,540,420,'हर इंसान: करीब 20 ग्राम पानी','b');
// the ending: comment, like and subscribe, each on its spoken word (film seconds)
const F=t=>(t-V0)*TEMPO,END=F(DUR+1);
const btn=(t,y,cls,h,press)=>add(F(t),END,'btn '+cls,`top:${y}px`,h,(d,p)=>{const k=p-(press||.42),pr=k>0&&k<.34?-.13*Math.sin(k/.34*Math.PI):0;d.style.transform=`translateX(-50%) scale(${pop(p)+pr})`;d.classList.toggle('on',k>.17);});
const ic=q=>`<svg viewBox="0 0 24 24">${q}</svg>`;
btn(54.64,560,'c',ic('<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>')+'<span>कमेंट</span>');
btn(56.66,745,'l',ic('<path d="M2 10h4v11H2zM8 10l4-8c1.700 0 3 1.300 3 3v4h5.500a2 2 0 0 1 2 2.300l-1.300 8a2 2 0 0 1-2 1.700H8z"/>')+'<span>लाइक</span>');
btn(58.40,930,'s',ic('<path d="M12 2a2 2 0 0 0-2 2v.300A7 7 0 0 0 5 11v5l-2 3h18l-2-3v-5a7 7 0 0 0-5-6.700V4a2 2 0 0 0-2-2zM9.500 20a2.500 2.500 0 0 0 5 0z"/>')+'<span>सब्सक्राइब</span>',.50);
add(F(54.5),END,'big','top:290px;font-size:176px;color:#ffcf2e','भारत Docs',(d,p)=>{d.style.opacity=cl(p/.3);d.style.transform=`translateY(${(1-ss(p/.5))*40}px)`;});
const E=T.map(c=>{const d=document.createElement('div');d.className=c.k;if(c.css)d.style.cssText=c.css;d.innerHTML=c.h;d.style.display='none';root.append(d);return d;});
window.caps=t=>{T.forEach((c,j)=>{const d=E[j],on=t>=c.t0&&t<Math.min(c.t1,DUR);d.style.display=on?'':'none';if(!on)return;const p=t-c.t0;if(c.k==='w'){d.style.transform=`scale(${.86+.14*pop(p*1.5)})`;}else c.f(d,p,c.t1-t);});};
window.CAPW=()=>{const o=[];T.forEach((c,j)=>{if(c.k==='w'){const d=E[j];d.style.display='inline-block';d.style.width='auto';o.push([Math.round(d.getBoundingClientRect().width),c.h]);d.style.width='';d.style.display='none';}});return o.sort((a,b)=>b[0]-a[0]).slice(0,5);};
