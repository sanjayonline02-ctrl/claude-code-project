// People of the short: villagers at work and asleep, and early humans in the cave.
import {KIND,hum} from '../../pehli_train/film/people.js';
import {cap,ell} from '../../pehli_train/hook/sdf.js';
const {sin,cos,PI,max}=Math;
export const SKIN=[.36,.205,.125];
const SK=[SKIN,[.27,.150,.090],[.40,.235,.145],[.31,.175,.105]];
const CL=[[.60,.57,.50],[.20,.32,.46],[.50,.13,.09],[.24,.38,.22],[.58,.42,.14],[.42,.20,.36]],HT=[[.62,.16,.08],[.64,.60,.50],[.62,.42,.10],[.55,.10,.16]];
const P=(v,o={})=>[SK[v%4],o.m||CL[v%6],o.h||HT[v%4],o.s||CL[(v+2)%6],[.66,.49,.20],[.02,.018,.016]];
export const headAt=o=>{const l=o.lean||0,n=o.nod||0,h=o.hip??.88,s=sin(l),c=cos(l);return[s*.55+.035+l*.12+n*.08,h+c*.55+.17-n*.07-l*.05,0];};
const gait=(ph,st,lift)=>q=>{q=((ph+q)%1+1)%1;if(q<.6){const t=q/.6;return[st*(1-2*t)*.9,.03+max(0,t-.75)*.2];}const t=(q-.6)/.4;return[-st*.9+st*1.8*t,.05+lift*sin(PI*t)];};
const fem=v=>v%3===1;
Object.assign(KIND,{
 // asleep on the back (laid down by the shot), arms under the blanket
 lie:(v,ph)=>({P:hum({dress:'kurta',hat:'hair',hip:.97,lean:0,feet:[[.06,.05,-.11],[.06,.05,.11]],hands:[[.04,.93,-.17],[.04,.93,.17]],elb:[[-.3,-.6,-.35],[-.3,-.6,.35]]}),pal:P(v,{m:CL[0]})}),
 // resting with the hands behind the head
 lie2:(v,ph)=>({P:hum({dress:'kurta',hat:'hair',hip:.97,lean:0,feet:[[.06,.05,-.12],[.06,.05,.08]],hands:[[-.09,1.65,-.12],[-.09,1.65,.12]],elb:[[.1,.3,-1],[.1,.3,1]]}),pal:P(v,{m:CL[1]})}),
 // cutting paddy with a sickle: one hand holds the stalks, the other pulls the blade
 reap:(v,ph)=>{const k=sin(ph*2*PI),h=[.50+.07*k,.36,.10+.03*k];const p=hum({dress:fem(v)?'sari':'dhoti',bare:!fem(v)&&v%2===0,hat:fem(v)?'veil':'turban',hip:.74,lean:1.02+.03*k,nod:.3,feet:[[.12,.05,-.16],[-.16,.05,.16]],hands:[[.62,.46,-.10],h],elb:[[-.4,-.2,-1],[-.5,.2,1]]});
  let a=[h[0],h[1]-.02,h[2]];for(let i=0;i<4;i++){const t=.5+i*.55,b=[a[0]+.085*cos(t),a[1]-.01,a[2]-.085*sin(t)];p.push(cap(a,b,.016,.014,5,.004));a=b;}return{P:p,pal:P(v)};},
 // walking with a big bundle of straw on the head
 bhara:(v,ph)=>{const g=gait(ph,.32,.10),a=g(0),b=g(.5),y=.87+.012*cos(ph*4*PI);const p=hum({dress:fem(v)?'sari':'dhoti',bare:!fem(v),hat:fem(v)?'veil':'turban',hip:y,lean:.03,feet:[[a[0],a[1],-.09],[b[0],b[1],.09]],hands:[[.06,y+.92,-.26],[.08+.16*sin(ph*2*PI),.84,.25]],elb:[[.1,.1,-1],[-.5,-.5,.5]]});return{P:p,pal:P(v)};},
 // throwing down an armful of straw
 strew:(v,ph)=>{const k=sin(ph*2*PI);const p=hum({dress:fem(v)?'sari':'kurta',hat:fem(v)?'veil':'turban',hip:.80,lean:.50+.08*k,nod:.6,feet:[[.12,.05,-.14],[-.16,.05,.14]],hands:[[.60,.80+.08*k,-.20],[.60,.80+.08*k,.20]],elb:[[-.3,-1,-.6],[-.3,-1,.6]]});return{P:p,pal:P(v)};},
 // sitting on the ground, legs drawn in
 baith:(v,ph)=>{const k=.01*sin(ph*2*PI);return{P:hum({dress:fem(v)?'sari':'kurta',hat:fem(v)?'veil':v%3===2?'hair':'turban',shawl:v%2,hip:.13,lean:.05+k,feet:[[.40,.04,-.16],[.40,.04,.16]],bend:[.4,1,0],hands:[[.34,.42+k,-.10],[.34,.42+k,.10]],elb:[[-.2,-.4,-1],[-.2,-.4,1]]}),pal:P(v)};},
 // early humans: bare, hair, a short hide
 adi:(v,ph)=>{const k=.02*sin(ph*2*PI);return{P:hum({dress:'dhoti',bare:true,hat:'hair',hip:.17,lean:.22+k,nod:.2,feet:[[.36,.04,-.17],[.34,.04,.17]],bend:[.4,1,0],hands:v%2?[[.50,.56+k,-.10],[.34,.38,.13]]:[[.36,.40,-.12],[.36,.40,.12]],elb:[[-.2,-.4,-1],[-.2,-.4,1]]}),pal:[[.20,.110,.066],[.24,.13,.07],[.1,.1,.1],[.2,.1,.05],[.3,.2,.1],[.02,.018,.016]]};},
 adis:(v,ph)=>({P:hum({dress:'dhoti',bare:true,hat:'hair',hip:.88,lean:.04+.02*sin(ph*2*PI),feet:[[.08,.05,-.12],[-.06,.05,.12]],hands:[[.26,1.18,-.18],[.05,.82,.25]],stick:v%2?[[.28,.05,-.20],[.24,1.95,-.18]]:undefined}),pal:[[.20,.110,.066],[.24,.13,.07],[.1,.1,.1],[.2,.1,.05],[.3,.2,.1],[.02,.018,.016]]}),
 adil:(v,ph)=>({P:hum({dress:'dhoti',bare:true,hat:'hair',hip:.97,lean:0,feet:[[.06,.05,-.11],[.10,.05,.10]],hands:[[.19,1.10,-.05],[.05,.84,.26]],elb:[[.1,-.6,-1],[-.2,-.5,1]]}),pal:[[.20,.110,.066],[.24,.13,.07],[.1,.1,.1],[.2,.1,.05],[.3,.2,.1],[.02,.018,.016]]}),
 // someone digging carefully
 khoj:(v,ph)=>{const k=sin(ph*2*PI);return{P:hum({dress:'pant',hat:'cap',hip:.27,lean:.36,nod:.3,feet:[[.26,.02,-.13],[.24,.02,.13]],bend:[.5,1,0],hands:[[.62,.74+.02*k,-.10+.05*k],[.36,.46,.14]],stick:[[.62,.74+.02*k,-.10+.05*k],[.80,.80+.02*k,-.08+.07*k]]}),pal:[SK[1],[.60,.54,.40],[.66,.60,.44],[.22,.24,.20],[.50,.34,.16],[.02,.018,.016]]};},
});
