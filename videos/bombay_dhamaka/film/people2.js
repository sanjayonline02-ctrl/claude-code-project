// People of 1944: firemen, officers, police, crew, dock workers, city people. Built on the bodies of the first film.
import {hum,KIND,OLD,NEW} from '../../pehli_train/film/people.js';
import {cap,ell,add} from '../../pehli_train/hook/sdf.js';
import {helmPrims} from './sets.js';
const {sin,cos,PI,abs}=Math;
const SK=[[.24,.135,.085],[.19,.105,.065],[.29,.165,.10],[.21,.115,.07]],FAIR=[.48,.30,.215],BL=[.03,.028,.027],BR=[.62,.44,.15];
const P=(main,hat,sec=main,prop=[.12,.09,.06],skin=0,x=[.6,.5,.2])=>[typeof skin==='number'?SK[skin%4]:skin,main,hat,sec,prop,BL,BR,x];
export function head(o){const l=o.lean||0,n=o.nod||0,h=o.hip??.88,s=sin(l),c=cos(l);return[s*.55+.035+l*.12+n*.08,h+c*.55+.17-n*.07-l*.05,0];}
const HAT={helm:h=>helmPrims([h[0]-.012,h[1]+.02,0],1.0).map(p=>({...p,c:p.c===1?6:6})),
 peak:h=>[ell(add(h,[-.02,.125,0]),[.135,.035,.130],2,.006),cap(add(h,[-.012,.07,0]),add(h,[-.014,.105,0]),.100,.108,2,.006),{e:add(h,[.095,.052,0]),r:[.062,.010,.075],c:5,k:.004},ell(add(h,[.092,.095,0]),[.014,.018,.018],6,.002)],
 flat:h=>[ell(add(h,[-.015,.108,0]),[.128,.036,.122],2,.006),cap(add(h,[-.012,.06,0]),add(h,[-.012,.085,0]),.099,.099,2,.006)],
 pagdi:h=>[cap(add(h,[-.02,.075,0]),add(h,[-.045,.165,0]),.100,.088,2,.01)],
 gandhi:h=>[{e:add(h,[-.012,.098,0]),r:[.128,.052,.066],c:2,k:.01}],skull:h=>[ell(add(h,[-.02,.075,0]),[.104,.060,.098],2,.006)],
 mhelm:h=>[ell(add(h,[-.014,.06,0]),[.135,.108,.115],2,.006),{e:add(h,[.02,.045,0]),r:[.165,.012,.135],c:2,k:.01}],none:()=>[]};
const H=(o,hat,extra=[])=>{const p=hum({hat:'hair',...o});p.push(...HAT[hat](head(o)),...extra);return p;};
const gait=(ph,st,lift)=>q=>{q=((ph+q)%1+1)%1;if(q<.6){const t=q/.6;return[st*(1-2*t)*.9,.03+Math.max(0,t-.75)*.2];}const t=(q-.6)/.4;return[-st*.9+st*1.8*t,.05+lift*sin(PI*t)];};
const walk=(ph,o={})=>{const g=gait(ph,o.st||.32,o.lift||.1),a=g(0),b=g(.5),k=sin(ph*2*PI),hp=(o.hip||.86)+.015*cos(ph*4*PI),r=o.arm??.24;return{hip:hp,lean:o.lean??.05,feet:[[a[0],a[1],-.09],[b[0],b[1],.09]],hands:o.run?[[.16-k*r,hp+.22-k*.10,-.22],[.16+k*r,hp+.22+k*.10,.22]]:[[.05-k*r,hp-.02,-.25],[.05+k*r,hp-.02,.25]],...o};};
const RUN={st:.52,lift:.26,lean:.20,arm:.26,run:1};
const FM=v=>P([.050,.062,.115],[.62,.46,.17],[.030,.033,.050],[.14,.10,.06],v),belt=h=>[];
// a jacket that hangs from the shoulders and flares below the hip; h hip height, l lean, len length below the hip
const jac=(h,l=0,len=.20,w=1,c=1)=>{const s=sin(l),k=cos(l);return[{...cap([-.01-s*.02,h-len*.55,0],[s*.10,h+k*.12,0],.140*w,.142*w,c,.05)},cap([s*.12,h+k*.12,0],[s*.40,h+k*.40,0],.150*w,.158*w,c,.06)];};
const but=(h,l=0,n=5,c=6,r=.012)=>{const o=[];for(let i=0;i<n;i++){const y=-.10+i*.11,s=sin(l),k=cos(l);o.push(ell([s*(y+.05)+k*(y<0?.165:.150),h+k*y+.02,0],[r,r,r],c,.001));}return o;};
const CREW=v=>P([[.14,.19,.30],[.40,.38,.33],[.10,.12,.16],[.34,.30,.22]][v%4],[.5,.5,.5],[[.10,.11,.13],[.14,.16,.22],[.20,.18,.14],[.10,.10,.10]][v%4],undefined,v%3?FAIR:v);
const OFF=[P([.055,.065,.10],[.62,.60,.54],[.055,.065,.10],BR,FAIR),P([.34,.27,.16],[.34,.27,.16],[.34,.27,.16],BR,FAIR),P([.045,.055,.095],[.5,.4,.2],[.04,.045,.075],BR,FAIR)],OH=['peak','peak','helm'];
const PARSI=P([.62,.60,.54],[.075,.035,.040],[.12,.115,.12],[.05,.045,.045],[.40,.245,.165],[.05,.05,.05]);PARSI[5]=[.50,.49,.47];
// white dagli (long coat), dark trousers, tall cap, grey whiskers, spectacles
const face=o=>{const h=head(o),q=o.nod||0;return[cap(add(h,[.092,-.040,-.036]),add(h,[.098,-.036,0]),.010,.015,5,.003),cap(add(h,[.098,-.036,0]),add(h,[.092,-.040,.036]),.015,.010,5,.003),ell(add(h,[-.055,-.025,0]),[.052,.060,.080],5,.008),cap(add(h,[.092,.012,-.052]),add(h,[.092,.012,.052]),.0065,.0065,4,.002),ell(add(h,[.090,.010,-.034]),[.008,.021,.021],4,.002),ell(add(h,[.090,.010,.034]),[.008,.021,.021],4,.002),cap(add(h,[.080,.036,-.045]),add(h,[.080,.036,.045]),.010,.010,5,.004)];};
const parsi=(o,len=.36)=>{const h=o.hip??.965,l=o.lean||0,q={dress:'coat',full:1,hip:h,...o},sit=h<.7;return H(q,'pagdi',[...(sit?[cap([.0,h+.02,-.09],[.30,h+.03,-.11],.125,.105,1,.04),cap([.0,h+.02,.09],[.30,h+.03,.11],.125,.105,1,.04)]:[]),...jac(h,l,sit?.02:len),...but(h,l,sit?3:5,4,.014),cap([sin(l)*.52+.02,h+cos(l)*.52,-.05],[sin(l)*.52+.02,h+cos(l)*.52,.05],.066,.066,1,.02),...face(q)]);};
const CITY=[P([.58,.56,.50],[.60,.58,.52],[.52,.50,.45],undefined,0),P([.30,.10,.09],[.02,.02,.02],[.20,.22,.28],undefined,1),P([.34,.30,.22],[.05,.05,.05],[.30,.28,.24],undefined,2),P([.14,.21,.20],[.02,.02,.02],[.34,.28,.16],undefined,3),P([.48,.46,.40],[.36,.09,.06],[.14,.14,.16],undefined,1),P([.36,.28,.17],[.02,.02,.02],[.26,.11,.14],undefined,0)];
const cityO=v=>v%6===1||v%6===3||v%6===5?{dress:'sari',hat:v%2&&v%4===3?'veil':'bun'}:{dress:v%6===4?'dhoti':v%6===2?'pant':'kurta'},cityH=v=>['gandhi','none','none','none','none','none'][v%6];
const cityHat=v=>v%6===4?{hat:'turban'}:{};
Object.assign(KIND,{
 fst:(v,ph)=>({P:H({dress:'pant',full:1,hip:.965,hands:v%3==1?[[.22,1.05,-.05],[.22,1.02,.06]]:[[.05,.82,-.25],[.05,.82,.25]],feet:[[.04,.05,-.13],[-.02,.05,.13]]},'helm',jac(.965,0,.14,.95)),pal:FM(v)}),
 frun:(v,ph)=>({P:H({dress:'pant',full:1,...walk(ph,RUN)},'helm',jac(.86,.20,.12,.93)),pal:FM(v)}),
 fwalk:(v,ph)=>({P:H({dress:'pant',full:1,...walk(ph)},'helm',jac(.86,.05,.14,.95)),pal:FM(v)}),
 fhose:(v,ph)=>{const k=.012*sin(ph*6.283);return{P:H({dress:'pant',full:1,hip:.82,lean:-.02+k,feet:[[.32,.05,-.12],[-.26,.05,.15]],hands:[[.42,1.10+k,-.03],[.10,.99+k,.05]],elb:[[-.3,-1,-.6],[-.4,-.6,.8]],stick:[[-.42,.86,.10],[.46,1.13+k,-.01]]},'helm',[cap([.44,1.125+k,-.01],[.82,1.27+k,-.01],.030,.017,6,.004),...jac(.82,0,.13,.95)]),pal:FM(v)};},
 fpull:(v,ph)=>{const k=sin(ph*6.283);return{P:H({dress:'pant',full:1,hip:.80,lean:.34+.05*k,feet:[[.30,.05,-.12],[-.30,.05,.15]],hands:[[.50+.04*k,.98,-.03],[.24+.04*k,.92,.05]],stick:[[-.5,.80,.02],[1.0,1.02,0]]},'helm',jac(.80,.34,.10,.93)),pal:FM(v)};},
 off:(v,ph)=>({P:H({dress:'pant',full:1,hip:.965,feet:[[.04,.05,-.12],[-.02,.05,.12]],hands:v==0?[[-.22,.99,-.06],[-.22,.97,.06]]:v==1?[[.52,1.36,-.26],[.05,.82,.25]]:[[.20,1.12,-.16],[.05,.88,.22]],...(v==1?{elb:[[0,-1,-.5],[-.5,-.5,.5]]}:{})},OH[v%3],[...jac(.965,0,.16),...but(.965)]),pal:OFF[v%3]}),
 offw:(v,ph)=>({P:H({dress:'pant',full:1,...walk(ph,{st:.30,lean:.07})},OH[v%3],jac(.86,.07,.15)),pal:OFF[v%3]}),
 order:(v,ph)=>({P:H({dress:'pant',full:1,hip:.965,lean:.05,hands:[[.40,1.70+.03*sin(ph*6.283),-.20],[.14,1.42,.16]],elb:[[0,-.4,-1],[0,-1,.7]]},OH[v%3],jac(.965,.05,.16)),pal:OFF[v%3]}),
 pol:(v,ph)=>({P:H({dress:'pant',hip:.965,hands:v%2?[[.24,1.10,-.05],[.22,1.06,.06]]:[[.05,.82,-.25],[-.14,.92,.08]],stick:v%2?null:[[-.12,.95,.08],[-.10,.45,.16]],feet:[[.04,.05,-.12],[-.02,.05,.12]]},'flat',jac(.965,0,.10,.95)),pal:P([.10,.14,.27],[.62,.47,.07],[.10,.14,.27],[.10,.08,.06],v)}),
 pols:(v,ph)=>({P:H({dress:'pant',hip:.52,lean:.10,feet:[[.42,.03,-.12],[.40,.03,.12]],hands:[[.46,.86,-.16],[.44,.86,.14]]},v==9?'none':'flat',jac(.52,.10,.02,.95)),pal:P([.10,.14,.27],[.62,.47,.07],[.10,.14,.27],undefined,v)}),
 crew:(v,ph)=>({P:H({dress:'pant',...walk(ph,RUN)},'none'),pal:CREW(v)}),
 taki:(v,ph)=>({P:H({dress:'kurta',lean:.62+.05*sin(ph*6.283),nod:.9,hip:.84,feet:[[.10,.05,-.15],[-.18,.05,.14]],hands:[[.62,1.02,-.24],[.60,1.02,.24]],elb:[[-.2,.4,-1],[-.2,.4,1]]},'skull'),pal:P([.44,.42,.36],[.52,.50,.44],[.30,.28,.24],undefined,1)}),
 takiw:(v,ph)=>({P:H({dress:'kurta',...walk(ph)},'skull'),pal:P([.44,.42,.36],[.52,.50,.44],[.30,.28,.24],undefined,1)}),
 psit:(v,ph)=>({P:parsi({hip:.52,lean:.03,feet:[[.42,.03,-.12],[.38,.03,.12]],hands:v==1?[[.40,.80,-.16],[.34,.74,.16]]:[[.30,.70,-.17],[.30,.70,.16]]}),pal:PARSI}),
 pst:(v,ph)=>({P:parsi({lean:v?.12:.05,nod:v?.5:.1,feet:[[.05,.05,-.11],[-.04,.05,.11]],hands:v==2?[[.33,1.12,-.09],[.33,1.12,.09]]:[[.05,.88,-.26],[.05,.88,.26]]}),pal:PARSI}),
 pgive:(v,ph)=>({P:parsi({lean:.24,nod:.5,feet:[[.10,.05,-.11],[-.10,.05,.11]],hands:[[.56,1.02,-.10],[.56,1.02,.10]],elb:[[-.3,-1,-.5],[-.3,-1,.5]]}),pal:PARSI}),
 pkn:(v,ph)=>({P:parsi({hip:.34,lean:.50,nod:.8,bend:[.6,1,0],feet:[[.24,.03,-.14],[-.22,.03,.14]],hands:[[.60,.20+.04*ph,-.10],[.60,.20+.04*ph,.10]]},.12),pal:PARSI}),
 look:(v,ph)=>{const a=v%6,b=Math.floor(v/6)%3;return{P:H({...cityO(a),...cityHat(a),lean:-.05,hands:b===0?[[.13,1.62,-.10],[.05,.82,.24]]:b===1?[[.50,1.70,-.22],[.05,.82,.24]]:[[.16,1.10,-.10],[.14,1.06,.10]],elb:b<2?[[.2,-.3,-1],[-.5,-.5,.5]]:undefined},cityH(a)),pal:CITY[a]};},
 cwalk:(v,ph)=>{const a=v%6;return{P:H({...cityO(a),...cityHat(a),...walk(ph,{st:cityO(a).dress==='sari'?.2:.3})},cityH(a)),pal:CITY[a]};},
 crun:(v,ph)=>{const a=[0,2,4][v%3];return{P:H({...cityO(a),...cityHat(a),...walk(ph,RUN)},cityH(a)),pal:CITY[a]};},
 csit:(v,ph)=>{const a=v%6;return{P:H({...cityO(a),...cityHat(a),hip:.26,lean:.34,bend:[.5,1,0],feet:[[.26,.02,-.13],[.24,.02,.13]],hands:[[.34,.44,-.12],[.34,.42,.12]]},cityH(a)),pal:CITY[a]};},
 clerk:(v,ph)=>({P:H({dress:'pant',full:1,hip:.52,lean:.18,nod:.4,feet:[[.42,.03,-.12],[.40,.03,.12]],hands:[[.50,.86,-.16+.03*sin(ph*6.283)],[.44,.86,.14]]},'none',jac(.52,.18,.02,.95)),pal:P([.24,.22,.18],[.1,.1,.1],[.10,.10,.10],undefined,v%2?FAIR:2)}),
 mfs:(v,ph)=>({P:H({dress:'pant',full:1,hip:.95,feet:[[.02,.05,-.08],[.02,.05,.08]],hands:v%2?[[.09,1.60,-.13],[.0,.82,.23]]:[[.10,1.60,-.13],[.0,.82,.23]],elb:[[.2,-.1,-1],[-.5,-.5,.5]]},'mhelm',jac(.95,0,.12,.95)),pal:P([.36,.27,.14],[.50,.055,.03],[.36,.27,.14],[.05,.04,.04],v)}),
 mwork:(v,ph)=>({P:hum({dress:'pant',bare:v%3==0,hat:v%3==1?'cap':'hair',hip:.27,lean:.42+.06*sin(ph*6.283),nod:.6,feet:[[.26,.02,-.13],[.24,.02,.13]],bend:[.5,1,0],hands:[[.52,.14+.05*sin(ph*6.283),-.10],[.50,.10,.12]]}),pal:NEW[v%7]}),
 mstand:(v,ph)=>({P:hum({dress:'pant',bare:v%3==0,hat:v%2?'cap':'hair',lean:.18,nod:.6,hands:[[.24,1.0,-.10],[.20,.92,.18]]}),pal:NEW[v%7]}),
});
export {head as headPos};
