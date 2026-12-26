// People of the short: workers of ancient Egypt (linen kilts) and visitors of today.
import {KIND,hum,NEW} from '../../pehli_train/film/people.js';
import {cap,ell} from '../../pehli_train/hook/sdf.js';
const {sin,cos,PI,max}=Math;
const SK=[[.25,.140,.085],[.20,.110,.065],[.30,.175,.105],[.23,.125,.075]],LIN=[[.60,.56,.47],[.54,.50,.41],[.63,.60,.52]];
const P=v=>[SK[v%4],LIN[v%3],[.60,.57,.49],[.45,.30,.16],[.30,.17,.09],[.02,.018,.016]];
export const headAt=o=>{const l=o.lean||0,n=o.nod||0,h=o.hip??.88,s=sin(l),c=cos(l);return[s*.55+.035+l*.12+n*.08,h+c*.55+.17-n*.07-l*.05,0];};
const gait=(ph,st,lift)=>q=>{q=((ph+q)%1+1)%1;if(q<.6){const t=q/.6;return[st*(1-2*t)*.9,.03+max(0,t-.75)*.2];}const t=(q-.6)/.4;return[-st*.9+st*1.8*t,.05+lift*sin(PI*t)];};
const B=o=>hum({dress:'dhoti',bare:true,hat:'hair',...o});const hat=v=>v%3===1?'cap':'hair';
Object.assign(KIND,{
 epull:(v,ph)=>{const g=gait(ph,.30,.09),a=g(0),b=g(.5),k=sin(ph*4*PI)*.02,s=v%2?1:-1;return{P:B({hat:hat(v),hip:.80,lean:.44+k,nod:.35,feet:[[a[0]-.12,a[1],-.10],[b[0]-.12,b[1],.10]],hands:[[.52,.98+k,s*.10-.05],[.16,.92+k,s*.10+.05]],elb:[[-.3,-1,-.5],[-.3,-1,.5]]}),pal:P(v)};},
 ewalk:(v,ph)=>{const g=gait(ph,.32,.10),a=g(0),b=g(.5),k=sin(ph*2*PI);return{P:B({hat:hat(v),hip:.86,lean:.05,feet:[[a[0],a[1],-.09],[b[0],b[1],.09]],hands:[[.05-k*.24,.84,-.25],[.05+k*.24,.84,.25]]}),pal:P(v)};},
 epour:(v,ph)=>{const p=B({hat:'cap',hip:.84,lean:.40,nod:.7,feet:[[.10,.05,-.13],[-.16,.05,.13]],hands:[[.55,.98,-.13],[.50,1.00,.13]],elb:[[-.3,-1,-.6],[-.3,-1,.6]]});p.push({...cap([.38,1.08,0],[.62,.99,0],.15,.12,4,.02)},cap([.62,.99,0],[.74,.93,0],.065,.085,4,.02));return{P:p,pal:P(v)};},
 etorch:(v,ph)=>{const k=.01*sin(ph*2*PI);return{P:B({hat:'hair',hip:.88,lean:.05,feet:[[.10,.05,-.11],[-.08,.05,.11]],hands:[[.34,1.42+k,-.22],[.05,.84,.25]],elb:[[0,-1,-.5],[-.5,-.5,.5]],stick:[[.32,1.22+k,-.22],[.40,1.78+k,-.23]]}),pal:P(v)};},
 erow:(v,ph)=>{const k=sin(ph*2*PI);return{P:B({hat:hat(v),hip:.42,lean:.10+.26*k,feet:[[.46,.05,-.12],[.44,.05,.12]],hands:[[.44+.20*k,.80,.02],[.44+.20*k,.80,.24]]}),pal:P(v)};},
 esteer:(v,ph)=>({P:B({hat:'cap',hip:.88,lean:.08,feet:[[.10,.05,-.12],[-.08,.05,.12]],hands:[[.34,1.18,-.02],[.30,1.02,.10]],stick:[[.42,1.42,-.02],[.10,.10,.10]]}),pal:P(v)}),
 tour:(v,ph)=>{const w=v%7,f=w==2||w==4;const o=f?{dress:'kurta',hat:'pony',hands:[[.12,1.0,-.2],[.04,.82,.24]]}:{dress:'pant',hat:w==3?'cap':'hair',bag:w%2,lean:.04+.02*sin(ph*2*PI),feet:[[.05,.04,-.1],[-.04,.04,.1]],hands:w==1||w==6?[[.10,1.48,-.10],[.05,.84,.25]]:[[.05,.84,-.24],[.05,.84,.24]],elb:w==1||w==6?[[.4,-.8,-.8],[-.5,-.5,.5]]:undefined};return{P:hum(o),pal:NEW[w]};},
});
