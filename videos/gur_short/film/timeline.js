// One clock for picture, captions and sound. lines.json comes from voice.py.
const J=await(await fetch('/lines.json')).json();
export const LN=Object.fromEntries(J.map(l=>[l.id,l])),LINES=J,DUR=70.3,FPS=24;
export const at=(id,v)=>LN[id].t+(v-LN[id].a)/LN[id].T;          // a second in the take -> a second in the film
