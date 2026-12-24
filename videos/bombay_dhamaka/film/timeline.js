// Where each voice part sits in the film. Times inside a part are seconds in its own recording; INS adds silence.
import T from './timeline.json';
export const TEMPO=T.tempo,INS=T.ins,LEN=T.len,GAP=T.gap,START={};let q=T.start;for(let n=1;n<=10;n++){START[n]=q;q+=LEN[n]/TEMPO+(INS[n]||[]).reduce((a,b)=>a+b[1],0)+(GAP[n]||0);}
export const at=(n,x)=>START[n]+x/TEMPO+(INS[n]||[]).reduce((a,[p,d])=>a+(x>p?d:0),0);
export const VEND=at(10,LEN[10]),DUR=Math.round((VEND+T.tail)*24)/24;
