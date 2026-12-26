// Extra moment for the thumbnail: the cut-open pyramid at dusk with three visitors in front. Draw it with window.render(100.5)
import '../film/film.js';
import {SHOTS,L} from '../film/shots.js';
import {piece,secU} from '../film/sets.js';
import {THREE,put} from '../../pehli_train/film/kit.js';
const Z=372,ray=new THREE.Raycaster();const ground=(x,z)=>{const o=piece('land');o.updateMatrixWorld();ray.set(new THREE.Vector3(x,200,z),new THREE.Vector3(0,-1,0));return ray.intersectObject(o)[0].point.y;};
const y0=ground(0,Z)+1.9;
SHOTS.push({id:'T',t0:100,t1:101,w:'pyc sec land',look:{...L.dusk,az:-58,el:16,lo:.15,hi:.035,glow:.5,rays:.25,sun:2.4,hemi:.20,fill:.06,expo:1.05,dens:.0007,tH:[1.7,.72,.30],tZ:[.45,.55,1.05],vig:.6,big:9},cam:[[0,y0,Z],[0,y0,Z],[0,79,0],[0,79,0],62,62],o:{gr:.3,near:.5,shake:0,clear:.05},fn:c=>{const m=piece('pyc');m.count=m.userData.st.at(-1);secU.heat.value=11;secU.glow.value=1.3;secU.day.value=.62;secU.cool.value=1.5;secU.way.value=1;piece('sec').position.z=.06;
 for(const[v,x,d,ry,s]of[[1,-1.55,7.2,1.40,1],[2,.10,7.9,1.60,.96],[6,1.60,7.0,1.75,1.03]])put('tour',v,.3+v*.2,x,ground(x,Z-d)-.02,Z-d,ry,s,0,{fine:1});}});
