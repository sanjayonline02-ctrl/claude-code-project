// Spoken words on screen, labels, and the three buttons. Times are voice seconds from the voice take itself.
import {at,CUT,DUR} from './timeline.js';
const L=[[.08,'हिमालय में'],[1.04,'एक *झील* है'],[2.72,'बर्फ़ *पिघलते* ही'],[4.12,'इसमें से'],[4.68,'*इंसानी कंकाल*'],[5.76,'निकलते हैं!'],[7.08,'*1942* में'],[8.52,'एक फ़ॉरेस्ट *रेंजर* ने'],[9.76,'यहाँ *ढेरों*'],[10.52,'*कंकाल* देखे'],[11.76,'*लोककथा* कहती है'],[13.36,'*देवी* के गुस्से से'],[14.64,'लोहे जैसे *ओले*'],[15.76,'बरसे!'],[16.6,'और *जाँच* में'],[17.68,'कुछ *खोपड़ियों* पर'],[18.64,'सच में *चोट* मिली!'],[19.909,'फिर *DNA* ने'],[20.76,'*चौंका* दिया!'],[21.8,'इनमें *14 लोग*'],[22.96,'*यूनान* की तरफ़ के'],[23.84,'निकले!'],[24.64,'वो यहाँ'],[25.2,'*क्यों* आए थे?'],[26.4,'*आज तक* कोई'],[27.28,'*नहीं* जानता'],[28.38,'तुम्हें क्या'],[28.72,'*लगता* है?'],[29.56,'*कमेंट* करो'],[30.52,'*लाइक* करो'],[31.32,'और *भारत Docs* को'],[32.24,'*सब्सक्राइब* कर लो']];
const cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),bk=x=>{x=cl(x)-1;return 1+x*x*(2.7*x+1.7);};
export async function captions(mapXY){const R=document.getElementById('ui');await Promise.all(['400 100px Rozha','800 60px Baloo'].map(f=>document.fonts.load(f,'कमेंट Docs 1942')));
 const mk=(cls,h,css='')=>{const e=document.createElement('div');e.className=cls;e.innerHTML=h;e.style.cssText=css;R.append(e);return e;};
 const C=L.map(([v,s],i)=>({a:at(v)-.03,b:i+1<L.length?Math.min(at(L[i+1][0])-.03,at(v)+2.2):DUR,e:mk('cap',s.replace(/\*(.+?)\*/g,'<b>$1</b>'))}));
 const year=mk('big','1942','top:250px');const gr=mk('tag','यूनान'),rk=mk('tag','रूपकुंड'),n14=mk('big','14 लोग','top:300px');
 const title=mk('title','भारत <i>Docs</i>');
 const ic={c:'<path d="M4 5h24a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H15l-8 7v-7H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/>',l:'<path d="M2 14h6v16H2zM10 14l6-12c3 0 5 2 4 6l-1 4h9c3 0 4 2 3 5l-3 10c-.5 2-2 3-4 3H10z"/>',s:'<path d="M16 2c1.700 0 3 1.300 3 3 4.500 1.200 7 5 7 10v6l3 4H3l3-4v-6c0-5 2.500-8.800 7-10 0-1.700 1.300-3 3-3zM12 27h8a4 4 0 0 1-8 0z"/>'};
 const B=[['c','कमेंट','#1f6fd6',29.56],['l','लाइक','#1c9a55',30.52],['s','सब्सक्राइब','#d8231d',32.24]].map(([k,s,col,v],i)=>({t:at(v),e:mk('btn',`<svg viewBox="0 0 32 32">${ic[k]}</svg>${s}`,`top:${560+i*150}px;background:${col}`)}));
 const show=(e,o,tr='')=>{e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden';e.style.transform=tr;};
 const pop=(t,a,b)=>[cl((t-a)/.10)*cl((b-t)/.12),.72+.28*bk((t-a)/.26)];
 return t=>{for(const k of C){const on=t>=k.a&&t<k.b;show(k.e,on?cl((t-k.a)/.06+.25):0,`translate(-50%,-50%) scale(${.90+.10*bk((t-k.a)/.18)})`);}
  let[o,s]=pop(t,at(7.10),at(9.3));show(year,o,`translateX(-50%) scale(${s})`);
  const p=mapXY(t,0),q=mapXY(t,1);[o,s]=pop(t,at(21.95),at(23.75));show(gr,o,`translate(${p[0]}px,${p[1]-150}px) translate(-50%,-50%) scale(${s})`);[o,s]=pop(t,at(24.45),CUT.night+.22);show(rk,o,`translate(${q[0]}px,${q[1]-150}px) translate(-50%,-50%) scale(${s})`);
  [o,s]=pop(t,at(22.24),at(23.9));show(n14,o,`translateX(-50%) scale(${s})`);
  const k=(t-CUT.dawn-.25);show(title,cl(k/.25),`translateX(-50%) translateY(${(1-eo(k/.5))*-40}px)`);
  for(const b of B){const u=t-b.t+.06,pr=u>.30?Math.exp(-Math.pow((u-.38)/.06,2))*.13:0;show(b.e,cl(u/.08),`translateX(-50%) scale(${(.6+.4*bk(u/.28))*(1-pr)})`);b.e.style.boxShadow=u>.38?`0 0 0 ${10+60*eo((u-.38)/.5)}px rgba(255,255,255,${.45*(1-cl((u-.38)/.5))}),0 10px 0 rgba(0,0,0,.35)`:'0 10px 0 rgba(0,0,0,.35)';}};}
