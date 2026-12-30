"""python3 thumb.py <out.png> [width] [spp] - poster scene for the thumbnail (no text)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; import shots
out,w,spp=sys.argv[1],int((sys.argv+['540'])[2]) if len(sys.argv)>2 else 540,int(sys.argv[3]) if len(sys.argv)>3 else 8
reset(); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.use_light_tree=False; c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; c.sample_clamp_indirect=4
r.resolution_x=w; r.resolution_y=w*16//9; sc.view_settings.view_transform='Khronos PBR Neutral'; r.image_settings.file_format='PNG'
world('1b1f66','8a3f7a',.62,.55); sun(-150,16,1.6,(1,.5,.3),3); shots.fill(.75,(1,.93,.9),14,8); area((-.9,-2.6,2.0),(0,0,1.05),1.1,62,(1,.95,.9)); area((1.4,.6,1.9),(0,0,1.1),.6,30,(.3,.6,1))
asp,side,H=shots.street(); ground(mat_grass(),70,-.03); box((60,5,.04),(0,2.2,-.01),asp,None,.001,1); box((60,1.4,.14),(0,5.4,0),side,None,.02,2); tree(-3.6,8,5,3); tree(3.8,8.2,5.2,8)
for h in H: h.glow((1,.55,.2),0. if h is H[2] else 1.0)
k=GREEN(face='kid_worry',pos=(0,0,0)); f=[(Flame('blue',k.head,(0,0,k.top-.01),h=.46,strength=1.5,power=24),0,1.)]
k.pose(armL=(10,0),armR=(10,0),elbL=20,elbR=20,head=(-2,0,0),abL=7,abR=7)
P=[(ORANGE(face='og_mad2'),-.60,.85,24),(REDCAP(face='red_mad'),.60,.62,-24),(PARENT(),1.02,1.75,-20),(student(3,face='st_mad'),-1.08,1.75,22),(student(5,face='st_mad2'),-.28,2.9,6),(student(1,face='st_mad'),.42,2.9,-8)]
P[2][0].face('st_mad')
for i,(q,x,y,a) in enumerate(P):
    q.root.location=(x,y,0); q.root.rotation_euler=(0,0,R(a)); q.pose(armL=(95,-14),armR=(95,-14),elbL=62,elbR=62,head=(4,0,-a*.35),lean=6)
    top=getattr(q,'top',q.hc+.2)-.03; f.append((Flame('orange',q.head,(0,0,top),h=.50,strength=1.35,power=16),5+i*9,1))
cm=camera(50,2.6); cam(cm,(0,-2.95,1.15),(0,0,1.245),(0,-.2,1.1))
for a,b,s in f: a.set(b,cm,s,0)
r.filepath=out; bpy.ops.render.render(write_still=True)
