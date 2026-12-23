L=open('/home/user/claude-code-project/videos/pehli_train/film/shots.js').read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith("s(5,4.65,")][0]
def shot(cam,look,fov,gl,ex,ppl,extra=''):
    c=','.join(map(str,cam));l=','.join(map(str,look))
    return "s(5,4.65,'ground track',{...NI,az:178,el:16,glow:%s,lo:.035,hi:.008,dens:.016,sun:.5,expo:%s},[[%s],[%s],[%s],[%s],%s,%s],{big:0,shake:0},c=>{engine(0).set(0,RT);engLamps(0,RT,1.5);light(0,4.6,2.2,0,34);chimney(()=>0,9,{op:.95,lum:.16,size:1.6,grow:3.4,life:6,rate:16,up:1.9,hot:1.6,wind:[-.5,0,0]});for(const z of[-1.4,1.4])for(let i=0;i<26;i++){const a=(c.t*.55+hash(i+z))%%1;puffs.add(2.6+a*2.8,.9+a*.8,z+Math.sign(z)*a*2.4,.5+a*2.2,.5*(1-a),.12,i,.35*(1-a));}%s});"%(gl,ex,c,c,l,l,fov,fov,ppl)
import sys
P="put('b',3,0,6.6,0,2.75,PI,1,0,{fine:1});put('b',1,0,6.2,0,3.5,PI,.96,0,{fine:1});put('kid',1,.02,6.8,0,2.1,PI,.72,0,{fine:1});"
V={'a':([10.6,.7,.9],[0,3.55,2.35],46,.16,1.15,P),'b':([10.2,.6,.7],[0,3.6,2.5],47,.30,1.1,P)}
L[i]=shot(*V[sys.argv[1]]);open('src/film/shots.js','w').write('\n'.join(L))
