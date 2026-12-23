// Where each voice part sits in the film. Times inside a part are seconds in its own recording.
export const TEMPO=1.05,HOOK=45.2;
const len={2:61.04,3:69.63,4:69.68,5:61.52,6:94.4,7:59.12,8:95.84,9:61.52,10:26.16};
const gap={2:5.9,3:1.3,4:1.3,5:1.7,6:1.7,7:2.3,8:3.2,9:4.6};
export const INS={4:[[26.6,.9],[56.5,1.5]],6:[[39.45,1.5],[41.6,1.6],[44.6,.8],[89.2,.7]],8:[[31.5,.5],[67.6,1.9],[74.55,1.5],[91.3,.4]]};
export const START={};let q=46.5;for(let n=2;n<=10;n++){START[n]=q;q+=len[n]/TEMPO+(INS[n]||[]).reduce((a,b)=>a+b[1],0)+(gap[n]||0);}
export const VOICE_END=q;
export const at=(n,x)=>START[n]+x/TEMPO+(INS[n]||[]).reduce((a,[p,d])=>a+(x>p?d:0),0);
export const DUR=Math.round((at(10,26.16)+10)*24)/24;
