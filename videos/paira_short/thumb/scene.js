// Extra moment for the thumbnail: someone asleep on the straw bed by lantern light. Draw it with window.render(100.5)
import '../film/film.js';
import {SHOTS,L} from '../film/shots.js';
const q=SHOTS.find(s=>s.id==='S04');
SHOTS.push({...q,id:'T',t0:100,t1:101,look:{...L.room,expo:1.45},cam:[[.52,2.02,1.02],[.52,2.02,1.02],[.02,.66,-.42],[.02,.66,-.42],50,50],o:{...q.o,gr:.25,shake:0}});
