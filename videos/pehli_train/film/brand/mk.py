import sys
L=open('/home/user/claude-code-project/videos/pehli_train/film/shots.js').read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith("s(5,4.65,")][0]
look={'v1':"{...BW,az:-101,el:5,glow:.42,lo:.07,hi:.012,dens:.0022,fh:3,sun:2,hemi:.03,fill:.0,expo:1.0,rays:.25}",
      'v2':"{...GO,az:-101,el:5,glow:.40,lo:.085,hi:.014,dens:.0022,fh:3,sun:2.4,hemi:.04,fill:.0,expo:1.0,rays:.25,gr:.4}"}[sys.argv[1]]
c='7.2,1.7,60';l='7.2,4.0,0'
L[i]="s(5,4.65,'ground track_none',"+look+",[["+c+"],["+c+"],["+l+"],["+l+"],29.4,29.4],{big:0,shake:0},c=>{people.bias=-2;if(!window.RP){window.RP=1;for(const z of[-1.35,1.35]){const m=new THREE.Mesh(rope([[4.5,1.4,z*.7],[5.7,1.07,z],[8,1.0,z],[30,1.0,z],[64,1.0,z]],.085,{seg:1200,rad:9,twist:9}),ropeM.clone());m.material.emissive=new THREE.Color(.55,.30,.06);scene.add(m);}}haul(12.3,0,{n:34});});"
s='\n'.join(L).replace("'ground track_none'","'ground'").replace("piece('ropes').position","(0,{set(){}})||piece('ropes').position").replace("piece('ropes').position.set(adv,sn(t*2.1)*.008,0);","").replace("(0,{set(){}})||","")
s=s.replace("import {THREE,","import {people,rope,THREE,",1) if 'people,' not in L[2] else s
open('src/film/shots.js','w').write(s)
