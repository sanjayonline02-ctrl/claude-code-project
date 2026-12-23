// Figures for the film: one general human, plus horse and ox, all as signed-distance bodies.
import {cap,ell,add,ik,worker,bystander,COL} from '../hook/sdf.js';
const {sin,cos,PI,max,min}=Math;
const G=v=>[v,v,v],SK=[.13,.085,.06];
// palettes: skin, main cloth, hat, second cloth, prop, hair
const SKT=[[.30,.165,.10],[.22,.12,.07],[.36,.215,.13],[.18,.10,.06]];const tone=(p,i)=>[SKT[i%4],...p.slice(1)];const fair=(p,v)=>[[[.52,.33,.24],[.46,.28,.20],[.50,.30,.21]][v%3],...p.slice(1)];
const pal=(m,h,s=m,p=[.12,.09,.06])=>[SK,m,h,s,p,[.02,.018,.016]];
const SKO=[[.15,.10,.07],[.20,.125,.08],[.13,.085,.06]];export const OLD=[pal([.46,.43,.37],[.50,.47,.41],[.12,.10,.10]),pal([.42,.38,.31],[.52,.20,.07],[.13,.07,.06]),pal([.48,.45,.40],[.40,.08,.07],[.10,.10,.14]),pal([.36,.30,.22],[.52,.40,.12],[.09,.08,.08]),pal([.30,.10,.09],[.46,.43,.38],[.34,.12,.08]),pal([.13,.17,.28],[.48,.44,.38],[.11,.12,.20])].map((p,i)=>[SKO[i%3],...p.slice(1)]);
export const NEW=[pal([.10,.22,.48],[.02,.02,.02],[.05,.06,.09]),pal([.60,.12,.12],[.02,.02,.02],[.10,.10,.12]),pal([.70,.48,.08],[.02,.02,.02],[.45,.10,.28]),pal([.62,.62,.60],[.02,.02,.02],[.08,.09,.14]),pal([.08,.38,.30],[.02,.02,.02],[.60,.36,.08]),pal([.48,.14,.42],[.02,.02,.02],[.12,.10,.20]),pal([.20,.22,.24],[.02,.02,.02],[.30,.26,.20])].map(tone);
const LEG=.43;
export function hum(o){const P=[],lean=o.lean||0,hip=[0,o.hip??.88,0],up=[sin(lean),cos(lean),0],sh=add(hip,up,.47),nk=add(hip,up,.55),d=o.dress||'kurta';const W=o.w||1;
  const feet=o.feet||[[.03,.05,-.1],[-.03,.05,.1]];
  if(d==='gown'||d==='sari'){const R=d==='gown'?.42:.21;P.push({...cap([-.02,R*.9*.4+.02,0],[0,hip[1]+.02,0],R,.14,1,.08),f:.012,n:11});if(d==='gown')P.push({...cap([-.08,.22,0],[-.03,.6,0],.40,.24,1,.1),f:.012,n:10});P.push(cap([0,hip[1],0],sh,.125,.125,d==='gown'?1:3,.07));if(d==='sari')P.push(cap(add(sh,[.03,0,.12]),add(hip,[.05,-.1,-.12]),.06,.08,1,.04),cap(add(sh,[-.08,0,.1]),[-.16,.55,.1],.05,.09,1,.05));}
  else{[-1,1].forEach((s,i)=>{const f=feet[i],h=add(hip,[0,-.02,s*.09]),an=[f[0],f[1]+.05,f[2]];const kn=ik(h,an,LEG,LEG,o.bend||[1,.1,s*.15]);const sc=d==='dhoti'?0:(d==='kurta'?1:3);
      P.push(cap(h,kn,.09,.066,d==='dhoti'?1:sc,.05),cap(kn,an,.058,d==='dhoti'?.036:.048,sc,.03),cap(add(an,[-.04,-.02,0]),add(an,[.13,-.03,s*.015]),.034,.028,d==='pant'||d==='coat'?5:0,.02));
      if(d==='dhoti')P.push({...cap(h,add(kn,[(an[0]-kn[0])*.2,(an[1]-kn[1])*.2,0]),.10,.105,1,.08),f:.009,n:7});});
    if(d==='kurta')P.push({...cap(add(hip,[0,-.34,0]),add(hip,up,.1),.165,.135,1,.05),f:.010,n:9});if(d==='coat')P.push(cap(add(hip,[-.05,-.32,0]),add(hip,up,.1),.13,.14,1,.05));if(d==='dhoti')P.push(cap(add(hip,up,.02),add(hip,up,.07),.145,.145,1,.04));
    P.push(ell(hip,[.125,.12,.15],d==='dhoti'?1:d==='pant'?3:1,.08),cap(add(hip,up,.06),add(hip,up,.32),.12,.14,o.bare?0:1,.08));}
  P.push(cap(add(sh,[-.01,-.05,-.1]),add(sh,[-.01,-.05,.1]),.10,.10,o.bare?0:d==='sari'?3:1,.08));if(o.shawl)P.push(cap(add(sh,[-.05,.02,-.1]),add(hip,[.06,-.05,.12]),.075,.05,3,.05));
  const hd=add(nk,[.035+lean*.12+(o.nod||0)*.08,.17-(o.nod||0)*.07-lean*.05,0]);P.push(cap(add(nk,[0,-.04,0]),hd,.062,.056,0,.05),ell(hd,[.095,.118,.082],0,.03),ell(add(hd,[.09,-.015,0]),[.022,.03,.018],0,.02),ell(add(hd,[.055,-.08,0]),[.045,.035,.045],0,.03));
  const H=o.hat||'turban',c=o.hat==='hair'?5:2;
  if(H==='turban')P.push(ell(add(hd,[-.015,.065,0]),[.14,.075,.13],2,.02),ell(add(hd,[-.04,.12,.012]),[.098,.06,.092],2,.03));
  if(H==='hair'||H==='bun'||H==='pony')P.push(ell(add(hd,[-.026,.048,0]),[.116,.104,.104],5,.012));if(H==='bun')P.push(ell(add(hd,[-.12,0,0]),[.055,.055,.055],5,.02));if(H==='pony')P.push(cap(add(hd,[-.09,.02,0]),add(hd,[-.14,-.32,0]),.04,.02,5,.03));
  if(H==='veil')P.push(ell(add(hd,[-.03,.03,0]),[.115,.125,.105],1,.02),cap(add(hd,[-.06,-.02,0]),add(sh,[-.12,-.35,0]),.10,.10,1,.06));
  if(H==='top')P.push(cap(add(hd,[-.01,.08,0]),add(hd,[-.02,.27,0]),.088,.092,5,.004),{e:add(hd,[-.01,.085,0]),r:[.15,.014,.135],c:5,k:.01});
  if(H==='shako')P.push(cap(add(hd,[-.01,.06,0]),add(hd,[-.03,.22,0]),.10,.078,5,.004),{e:add(hd,[.07,.06,0]),r:[.09,.012,.08],c:5,k:.01});
  if(H==='bonnet')P.push(ell(add(hd,[-.03,.035,0]),[.12,.125,.115],2,.01),ell(add(hd,[.035,.07,0]),[.10,.10,.135],2,.02));
  if(H==='cap')P.push(ell(add(hd,[-.01,.08,0]),[.11,.06,.10],2,.01));
  const hs=o.hands||[[.05,.82-.88+(hip[1]),-.24],[.05,.82-.88+hip[1],.24]];[-1,1].forEach((s,i)=>{const S=add(sh,[.0,-.02,s*.18]),h=hs[i];const e=ik(S,h,.29,.28,(o.elb&&o.elb[i])||[-.5,-.5,s*.5]);const sl=o.bare?0:(d==='sari'?3:1);P.push(ell(S,[.07,.07,.07],sl,.05),cap(S,e,.053,.044,sl,.04),cap(e,h,.041,.028,d==='coat'||d==='gown'||o.full?sl:0,.03),ell(h,[.04,.04,.03],0,.02));});
  if(o.stick)P.push(cap(o.stick[0],o.stick[1],.017,.017,4,.002));if(o.bag)P.push(ell(add(sh,[-.2,-.2,0]),[.12,.2,.15],3,.02));if(o.load)P.push({...ell(add(hd,[0,.24,0]),[.25,.13,.25],4,.02)});
  if(o.parasol){const a=o.parasol;P.push(cap(a,add(a,[0,1.05,0]),.011,.011,4,.002));P.push(ell(add(a,[0,.98,0]),[.46,.11,.46],2,.02));}
  return P;}
const gait=(ph,st=.36,lift=.10)=>q=>{q=((ph+q)%1+1)%1;if(q<.6){const t=q/.6;return[st*(1-2*t)*.9,.03+max(0,t-.75)*.2];}const t=(q-.6)/.4;return[-st*.9+st*1.8*t,.05+lift*sin(PI*t)];};
function walker(ph,o={}){const g=gait(ph,o.st||.34,o.lift||.1),a=g(0),b=g(.5),k=sin(ph*2*PI),hp=(o.hip||.86)+.015*cos(ph*4*PI),r=o.arm??.26;return hum({hip:hp,lean:o.lean??.06,feet:[[a[0],a[1],-.09],[b[0],b[1],.09]],hands:[[.05-k*r,hp-.02+Math.abs(k)*.05*r/.26,-.25],[.05+k*r,hp-.02+Math.abs(k)*.05*r/.26,.25]],...o});}
// kinds: (v,ph 0..1) -> {P,pal}
export const KIND={
 b:(v,ph)=>({P:bystander(v),pal:OLD[(v*5+1)%6]}),
 L:(v,ph)=>({P:worker(ph,v,-1),pal:OLD[v]}),R:(v,ph)=>({P:worker(ph,v,1),pal:OLD[v]}),
 r:(v,ph)=>{const P=worker(ph,v,1);for(const p of P)if(p.e&&Math.abs(p.e[1]-1)<.03&&p.r[0]===.05)p.r=[.012,.012,.012];return{P,pal:OLD[v]};},
 walk:(v,ph)=>({P:walker(ph,{dress:v%3==2?'dhoti':'kurta',bare:v%3==2,hat:'turban',shawl:v%2}),pal:OLD[v%6]}),
 porter:(v,ph)=>({P:walker(ph,{dress:'dhoti',bare:true,hat:'turban',load:1,lean:.03,hands:[[.03,1.72,-.2],[.05,.84,.25]],elb:[[.2,0,-1],[-.5,-.5,.5]]}),pal:OLD[v%6]}),
 soldier:(v,ph)=>({P:walker(ph,{dress:'pant',hat:'shako',full:1,st:.36,hands:[[.12,1.02,-.2],[.05+.24*sin(ph*6.283),.85,.25]],stick:[[.13,.98,-.2],[-.12,2.0,-.17]]}),pal:pal([.42,.05,.045],[.02,.02,.02],[.40,.39,.36])}),
 kid:(v,ph)=>({P:walker(ph,{dress:'dhoti',bare:v%2,hat:'hair',st:.46,lift:.24,lean:.16,arm:.36,hip:.84}),pal:OLD[v%6]}),
 lathi:v=>({P:hum({dress:v%2?'kurta':'dhoti',hat:'turban',feet:[[.04,.05,-.17],[-.02,.05,.17]],hands:[[.2,1.12,-.22],[.05,.82,.27]],stick:[[.24,.02,-.24],[.2,1.95,-.22]]}),pal:OLD[(v*2)%6]}),
 cheer:(v,ph)=>{const k=sin(ph*6.283);return{P:hum({dress:v%2?'kurta':'dhoti',bare:v%4==2,hat:v%5==4?'hair':'turban',hip:.88+.02*k,hands:[[.08,1.86+.09*k,-.24],[.05,v%3?1.88-.08*k:1.1,.26]],elb:[[.3,0,-1],[.3,0,1]]}),pal:OLD[v%6]};},
 tool:(v,ph)=>{const k=sin(ph*6.283);return{P:hum({dress:'dhoti',bare:v%3!=1,hat:v%4==3?'hair':'turban',hip:.88,lean:.05,hands:[[.12,1.82+.07*k,-.24],[.05,.95,.27]],elb:[[.3,0,-1],[-.5,-.4,.6]],stick:v%3==0?[[.1,1.3+.07*k,-.26],[.16,2.4+.07*k,-.2]]:[[-.2,1.7+.07*k,-.3],[.55,2.05+.07*k,-.18]]}),pal:OLD[v%6]};},
 ham:(v,ph)=>{const k=ph<.62?ph/.62:1-(ph-.62)/.38,e=k*k*(3-2*k);const h=[.44-.42*e,1.05+.95*e,0],t=[.92-1.25*e,1.02+1.38*e,0];return{P:hum({dress:'dhoti',bare:true,hat:v%2?'turban':'hair',hip:.82,lean:.42-.42*e,feet:[[.24,.05,-.16],[-.24,.05,.16]],hands:[[h[0]+.06,h[1],-.04],[h[0]-.10,h[1]-.04,.04]],stick:[add(h,[-.18+.05*e,-.02-.1*e,0]),t]}).concat([cap(add(t,[-.02,-.11,0]),add(t,[.02,.11,0]),.05,.05,5,.004)]),pal:OLD[v%6]};},
 bow:(v,ph)=>{const e=ph;return{P:hum({dress:v%3==1?'dhoti':'kurta',bare:v%3==1,hat:'turban',lean:.08+e*1.0,nod:e,hip:.87,hands:[[.24+e*.30,1.24-e*.42,-.03],[.24+e*.30,1.24-e*.42,.03]],elb:[[-.2,-.8,-1],[-.2,-.8,1]]}),pal:OLD[v%6]};},
 turn:(v,ph)=>({P:hum({dress:'dhoti',bare:true,hat:'turban',shawl:1,hands:[[.08,1.3,-.22],[.06,.84,.25]],stick:[[.12,.02,-.25],[.08,1.6,-.22]]}),pal:OLD[1]}),
 sit:(v,ph)=>({P:hum({dress:v%4==3?'sari':v%3==2?'dhoti':'kurta',hat:v%4==3?'veil':v%5==4?'hair':'turban',hip:.52,lean:.06,feet:[[.42,.03,-.12],[.40,.03,.12]],hands:[[.33,.62,-.14],[.33,.62,.13]]}),pal:OLD[(v*7+2)%6]}),
 dir:(v,ph)=>({P:hum({dress:'coat',hat:v%3==0?'hair':'hair',hip:.52,lean:.12+.1*(v%3),feet:[[.42,.03,-.12],[.40,.03,.12]],hands:v%2?[[.42,.82,-.18],[.40,.82,.16]]:[[.28,1.12,-.06],[.42,.82,.16]]}),pal:fair(pal([.035,.035,.04],[.3,.3,.3],[.05,.05,.05]),v)}),
 squat:(v,ph)=>({P:hum({dress:'dhoti',bare:v%3==0,hat:v%4==3?'hair':'turban',shawl:v%2,hip:.27,lean:.30+.06*sin(ph*6.283),feet:[[.26,.02,-.13],[.24,.02,.13]],bend:[.5,1,0],hands:v%3==1?[[.46,.62+.05*sin(ph*6.283),-.2],[.3,.46,.12]]:[[.34,.46,-.13],[.34,.44,.12]]}),pal:OLD[(v*5+1)%6]}),
 gent:(v,ph)=>({P:walker(ph,{dress:'coat',hat:'top',st:.24,arm:.1,...(v%2?{hands:[[.22,.98,-.2],[.05,.82,.25]],stick:[[.24,.98,-.2],[.30,.02,-.21]]}:{})}),pal:fair(pal([[.03,.03,.035],[.09,.06,.045],[.05,.07,.06]][v%3],[.03,.03,.03],[.33,.29,.22]),v)}),
 lady:(v,ph)=>({P:hum({dress:'gown',hat:'bonnet',lean:.03+.02*sin(ph*6.283),hands:[[.2,1.08,-.16],[.16,.98,.14]],parasol:v%2?[.2,1.08,-.16]:null}),pal:fair(pal([[.52,.46,.36],[.22,.30,.42],[.46,.22,.22]][v%3],[.60,.56,.46],[.3,.3,.3]),v)}),
 seth:v=>({P:hum({dress:'kurta',hat:'turban',w:1.1,shawl:1,full:1,hands:v%2?[[.2,1.02,-.05],[.2,1.0,.06]]:[[.25,1.05,-.2],[.05,.84,.26]]}),pal:[pal([.50,.47,.40],[.42,.08,.06],[.46,.30,.10]),pal([.36,.30,.24],[.55,.40,.14],[.30,.08,.08]),pal([.52,.50,.45],[.50,.47,.40],[.14,.16,.28])][v%3]}),
 mod:(v,ph)=>{const w=v%7,f=w==2||w==4||w==5;return{P:hum(f?{dress:w==5?'kurta':'sari',hat:w==5?'pony':'bun',hands:[[.12,1.0,-.2],[.04,.82,.24]],bag:w==5}:{dress:'pant',hat:w==3?'cap':'hair',feet:[[.05,.04,-.1],[-.04,.04,.1]],hands:w%2?[[.24,1.12,-.06],[.05,.82,.25]]:[[.05,.82,-.25],[.05,.82,.25]],bag:w==0||w==6}),pal:NEW[w]};},
 modw:(v,ph)=>({P:walker(ph,{dress:v%7==5?'kurta':'pant',hat:v%7==5?'pony':'hair',bag:v%3==0}),pal:NEW[v%7]}),
 mods:(v,ph)=>({P:hum({dress:v%7==2||v%7==4?'sari':'pant',hat:v%7==2||v%7==4?'bun':v%7==5?'pony':'hair',hip:.52,lean:.02,feet:[[.42,.03,-.12],[.40,.03,.12]],hands:[[.33,.64,-.14],[.33,.64,.13]]}),pal:NEW[v%7]}),
 cyc:(v,ph)=>{const a=ph*6.283,f=s=>[.10+.17*cos(a+s),.30+.17*sin(a+s)];const A=f(0),B=f(PI);return{P:hum({dress:'pant',hat:'hair',hip:.98,lean:.42,feet:[[A[0],A[1]-.03,-.12],[B[0],B[1]-.03,.12]],hands:[[.62,1.10,-.22],[.62,1.10,.22]],elb:[[-.2,-1,-.4],[-.2,-1,.4]]}),pal:NEW[0]};},
 horse:(v,ph)=>({P:horse(ph,v),pal:[[.05,.035,.025],[.48,.45,.40],[.5,.2,.08],[.03,.025,.02],[.2,.15,.1],[.015,.012,.01]]}),
 ox:(v,ph)=>({P:ox(ph,v),pal:[[.42,.39,.34],[.3,.3,.3],[.2,.2,.2],[.10,.09,.08],[.14,.11,.08],[.05,.045,.04]]}),
};
function horse(ph,rider=1){const P=[],w=ph*6.283,b=.05*sin(w),y=1.22+b,r=.05*cos(w);P.push(ell([-.02,y,0],[.62,.27,.24],0,.1),ell([.48,y+.02+r,0],[.30,.31,.23],0,.12),ell([-.52,y+.05-r,0],[.30,.29,.25],0,.12));
  const n=[.98,y+.50+r*1.5,0],h=[1.32,y+.28+r*1.8,0];P.push(cap([.56,y+.12+r,0],n,.19,.105,0,.1),cap(n,h,.10,.058,0,.05),cap(add(n,[-.03,.1,-.04]),add(n,[-.01,.2,-.05]),.03,.012,0,.02),cap(add(n,[-.03,.1,.04]),add(n,[-.01,.2,.05]),.03,.012,0,.02),cap(add(n,[-.1,.08,0]),[.52,y+.32+r,0],.045,.05,5,.02),cap([-.78,y+.16-r,0],[-1.12,y+.12,0],.05,.06,5,.04),cap([-1.12,y+.12,0],[-1.5,y-.12-r,0],.065,.02,5,.05));
  const leg=(hx,o,hind,s)=>{const q=w+o,f=[hx+(hind?-.05:.12)+.52*cos(q),max(.03,.18+.34*sin(q)),s*.12],H=[hx,y-.12,s*.13],k=ik(H,f,.56,.58,hind?[-1,0,0]:[1,.2,0]);P.push(cap(H,k,.12,.056,0,.08),cap(k,add(f,[0,.06,0]),.045,.032,0,.03),cap(add(f,[0,.06,0]),f,.04,.046,5,.02));};
  leg(.5,0,0,-1);leg(.5,-.7,0,1);leg(-.55,2.7,1,-1);leg(-.55,2.1,1,1);
  if(rider){const R=hum({dress:'kurta',hat:'turban',hip:.0,lean:.38+r,feet:[[.12,-.62,-.28],[.12,-.62,.28]],hands:[[.5,.22,-.08],[.5,.22,.08]]});for(const p of R){const m=q=>[q[0]+.02,q[1]+y+.36,q[2]];if(p.e)p.e=m(p.e);else{p.a=m(p.a);p.b=m(p.b);}P.push(p);}}
  return P;}
function ox(ph,v){const P=[],g=gait(ph,.24,.08),y=1.0+.01*cos(ph*12.566);P.push(ell([0,y,0],[.72,.33,.28],0,.1),ell([.5,y+.02,0],[.32,.36,.25],0,.1),ell([.42,y+.36,0],[.17,.16,.10],0,.12),ell([-.58,y+.04,0],[.26,.31,.26],0,.1),cap([.62,y+.06,0],[1.0,y+.12+.02*sin(ph*6.283),0],.19,.13,0,.1),cap([1.0,y+.14,0],[1.32,y-.12,0],.115,.075,0,.06),cap([.62,y-.2,0],[.98,y-.05,0],.05,.05,0,.12),cap([-.84,y+.2,0],[-.93,y-.45,0],.03,.02,0,.03),ell([-.93,y-.52,0],[.04,.09,.04],3,.02));
  for(const s of[-1,1])P.push(cap([1.0,y+.22,s*.07],[1.0,y+.40,s*.19],.032,.024,3,.02),cap([1.0,y+.40,s*.19],[1.1,y+.60,s*.15],.024,.008,3,.01),cap([.96,y+.16,s*.09],[.90,y+.12,s*.24],.035,.015,0,.02));
  const leg=(hx,q,hind,s)=>{const a=g(q),f=[hx+a[0],a[1]+.03,s*.15],H=[hx,y-.15,s*.15],k=ik(H,f,.42,.44,hind?[-1,0,0]:[1,0,0]);P.push(cap(H,k,.115,.062,0,.07),cap(k,add(f,[0,.05,0]),.05,.042,0,.03),cap(add(f,[0,.05,0]),f,.05,.055,3,.01));};
  leg(.5,0,0,-1);leg(.5,.5,0,1);leg(-.55,.25,1,-1);leg(-.55,.75,1,1);return P;}
