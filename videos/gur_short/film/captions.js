// Spoken words on screen with the speaker's name, the big words and the three buttons. Times are seconds in each person's own take.
import {LN,at,DUR} from './timeline.js';
const NM={dada:['दादा','#c9631a'],birju:['बिरजू','#1f8f88'],kaki:['काकी','#c22a60'],muniya:['मुनिया','#c98f00']};
const L=[['hook',0,'सोचो…'],['hook',.88,'अगर *गुड़*'],['hook',1.84,'एक *ग़लती* से'],['hook',2.96,'बना हो तो?'],
['start',0,'*जल्दी* करो!'],['start',1.04,'आज *गन्ने* के रस से'],['start',2.38,'*शक्कर* बनाकर'],['start',3.3,'ही रहूँगा!'],
['dirty',.08,'दादा, ये रस तो'],['dirty',1.7,'बहुत *गंदा* है!'],['okra',.02,'*हाय राम!*'],['okra',1.1,'मेरी *भिंडी* गिर गई!'],
['foam',0,'अरे *देखो!*'],['foam',.95,'सारा *मैल*'],['foam',1.86,'*झाग* बनकर'],['foam',2.52,'*ऊपर* आ गया!'],
['watch',5.42,'*वाह!*'],['watch',6.4,'बिरजू, अब कड़ाही से'],['watch',8.06,'*नज़र मत हटाना!*'],['lazy',5.42,'चिंता मत करो दादा'],['lazy',7.15,'मैं *हूँ* ना!'],
['wake',4.36,'*बिरजू!*'],['wake',5.36,'*उठ!*'],['wake',6.15,'सारा रस'],['wake',7.26,'*गाढ़ा* हो गया!'],
['ruin',10.3,'*सत्यानाश!*'],['ruin',11.86,'न *रस* बचा'],['ruin',12.8,'न *शक्कर* बनी!'],['idea',4.6,'रुको दादा!'],['idea',5.72,'इसे *कटोरी* में'],['idea',6.82,'*जमा* दें तो?'],
['taste',15.08,'अरे *वाह!*'],['taste',16.1,'ये तो *कमाल* की'],['taste',17.18,'मिठाई है!'],['proud',11.0,'देखा?'],['proud',12.22,'मेरी *नींद*'],['proud',13.1,'*काम* आ गई!'],
['name',8.7,'*गोल गोल* है ना?'],['name',10.92,'तो इसका नाम'],
['tell',4.42,'ये कहानी'],['tell',5.78,'*काल्पनिक* है'],['tell',6.74,'पर तरीक़ा *असली* है!'],['tell',8.78,'*आज भी* कई जगह'],['tell',10.18,'*भिंडी* के रस से'],['tell',11.32,'गन्ने का रस'],['tell',12.1,'*साफ़* करते हैं'],['tell',13.16,'फिर उसे *गाढ़ा* करके'],['tell',14.38,'*गुड़* जमाते हैं'],['tell',15.5,'और *संस्कृत* में'],['tell',16.6,'*गुड़* का एक मतलब'],['tell',17.9,'*गोला* भी है!'],
['cta',19.88,'तुम्हें क्या पसंद है?'],['cta',20.74,'*गुड़* या *शक्कर?*'],['cta',22.06,'*कमेंट* करो'],['cta',23.12,'*लाइक* करो'],['cta',24.02,'और *भारत Docs* को'],['cta',25.26,'*सब्सक्राइब* कर लो']];
const cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),bk=x=>{x=cl(x)-1;return 1+x*x*(2.7*x+1.7);};
export async function captions(){const R=document.getElementById('ui');await Promise.all(['400 100px Rozha','800 60px Baloo'].map(f=>document.fonts.load(f,'कमेंट Docs 1942')));
 const mk=(cls,h,css='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=h;e.style.cssText=css;R.append(e);return e;};
 const C=L.map(([id,v,s],i)=>{const a=at(id,v)-.04,n=L[i+1],l=LN[id],who=NM[l.who];return{a,b:Math.min(n?at(n[0],n[1])-.04:DUR,(n&&n[0]==id)?1e9:id=='name'?at('name',11.80):l.end+(id=='cta'?9:.12)),id,e:mk('cap',(who?`<span style="background:${who[1]}">${who[0]}</span>`:'')+`<p>${s.replace(/\*(.+?)\*/g,'<b>$1</b>')}</p>`)};});
 const fic=mk('tag','काल्पनिक कहानी','left:50px;top:150px'),later=mk('big','कुछ देर बाद…','top:330px;font-size:150px'),hook=mk('title','गुड़ का<br><i>आविष्कार?</i>','top:150px;text-align:center'),nm=mk('big','गुड़!','top:60px;font-size:340px;color:#ffc52e');
 const a1=mk('step','कहानी: <b>काल्पनिक</b>','top:190px'),a2=mk('step ok','तरीक़ा: <b>असली ✓</b>','top:330px'),s1=mk('step','<i>1</i> भिंडी का लसदार रस','top:190px'),s2=mk('step','<i>2</i> मैल झाग में, निकालो','top:190px'),s3=mk('step','<i>3</i> गाढ़ा करो, जमाओ','top:190px'),sk=mk('big','गुड़ यानी गोला','top:230px;font-size:165px');
 const v1=mk('tag','गुड़','left:215px;top:1010px;font-size:84px'),v2=mk('tag','शक्कर','left:640px;top:1010px;font-size:84px'),t2=mk('title','भारत <i>Docs</i>','top:80px;font-size:140px');
 const ic={c:'<path d="M4 5h24a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H15l-8 7v-7H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/>',l:'<path d="M2 14h6v16H2zM10 14l6-12c3 0 5 2 4 6l-1 4h9c3 0 4 2 3 5l-3 10c-.5 2-2 3-4 3H10z"/>',s:'<path d="M16 2c1.700 0 3 1.300 3 3 4.500 1.200 7 5 7 10v6l3 4H3l3-4v-6c0-5 2.500-8.800 7-10 0-1.700 1.300-3 3-3zM12 27h8a4 4 0 0 1-8 0z"/>'};
 const B=[['c','कमेंट','#1f6fd6',22.08],['l','लाइक','#1c9a55',23.14],['s','सब्सक्राइब','#d8231d',25.28]].map(([k,s,col,v],i)=>({t:at('cta',v),e:mk('btn',`<svg viewBox="0 0 32 32">${ic[k]}</svg>${s}`,`top:${[270,270,400][i]}px;left:${[300,770,540][i]}px;background:${col}`)}));
 const show=(e,o,tr='')=>{e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden';e.style.transform=tr;};
 const pop=(e,t,a,b,c=1)=>show(e,cl((t-a)/.09)*cl((b-t)/.1),`${c?'translateX(-50%) ':''}scale(${.7+.3*bk((t-a)/.26)})`);
 return t=>{for(const k of C){const on=t>=k.a&&t<k.b;show(k.e,on?cl((t-k.a)/.06+.25):0,`translate(-50%,-100%) scale(${.90+.10*bk((t-k.a)/.18)})`);}
  pop(hook,t,.12,3.5);pop(fic,t,3.75,7.5,0);pop(later,t,38.0,38.95);pop(nm,t,at('name',11.86),50.0);
  pop(a1,t,at('tell',5.2),at('tell',8.7));pop(a2,t,at('tell',7.1),at('tell',8.7));pop(s1,t,at('tell',10.1),at('tell',11.9));pop(s2,t,at('tell',12.0),at('tell',13.1));pop(s3,t,at('tell',13.3),at('tell',15.45));pop(sk,t,at('tell',17.0),62.75);
  pop(v1,t,at('cta',20.76),at('cta',22.0),0);pop(v2,t,at('cta',21.62),at('cta',22.0),0);pop(t2,t,at('cta',22.0),DUR+9);
  for(const b of B){const u=t-b.t+.06,pr=u>.30?Math.exp(-Math.pow((u-.38)/.06,2))*.13:0;show(b.e,cl(u/.08),`translateX(-50%) scale(${(.6+.4*bk(u/.28))*(1-pr)})`);b.e.style.boxShadow=u>.38?`0 0 0 ${10+60*eo((u-.38)/.5)}px rgba(255,255,255,${.45*(1-cl((u-.38)/.5))}),0 10px 0 rgba(0,0,0,.35)`:'0 10px 0 rgba(0,0,0,.35)';}};}
