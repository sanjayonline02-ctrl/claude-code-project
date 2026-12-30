"""python3 render.py <outdir> <shot> [--still sec[,sec]] [--w 612] [--spp 14] [--part i/n] : writes shot_%04d.png + overlay json"""
import sys,os,json,time,argparse
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
a=argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('shot'); a.add_argument('--still'); a.add_argument('--w',type=int,default=540); a.add_argument('--spp',type=int,default=6); a.add_argument('--part',default='0/1'); a.add_argument('--patch',action='store_true',help='re-render only the wall picture, to <out>/patch'); a.add_argument('--threads',type=int,default=0); a=a.parse_args()
import shots; from lib import *
reset(); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.samples=a.spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.use_light_tree=False; c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; c.denoising_quality='BALANCED'; c.transparent_max_bounces=8; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
r.resolution_x=a.w; r.resolution_y=int(a.w*16/9)//2*2; r.use_persistent_data=True; r.fps=24; sc.view_settings.view_transform='Khronos PBR Neutral'; r.image_settings.file_format='PNG'; r.image_settings.compression=15
if a.threads: r.threads_mode='FIXED'; r.threads=a.threads
os.makedirs(a.out,exist_ok=True); t0=time.time(); up=getattr(shots,a.shot)(); n=shots.nf(a.shot); i,k=map(int,a.part.split('/'))
fr=[int(float(x)*24) for x in a.still.split(',')] if a.still else [f for f in range(n) if f%k==i]
print('build',round(time.time()-t0,1),'frames',len(fr),flush=True)
for f in fr:
    p=f'{a.out}/{a.shot}_{f:04d}'
    if a.patch:
        from mathutils import Vector
        up(f/24,f); P=[shots.P((x,1.70,z),sc.camera) for x in (-.33,.33) for z in (1.74,2.56)]; xs=[q[0] for q in P]; ys=[1-q[1] for q in P]
        r.use_border=True; r.use_crop_to_border=False; r.film_transparent=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=max(0,min(xs)),min(1,max(xs)),max(0,min(ys)),min(1,max(ys))
        os.makedirs(a.out+'/patch',exist_ok=True); r.filepath=f'{a.out}/patch/{a.shot}_{f:04d}.png'; bpy.ops.render.render(write_still=True)
        json.dump([r.border_min_x,1-r.border_max_y,r.border_max_x,1-r.border_min_y],open(r.filepath[:-4]+'.json','w')); print('P',a.shot,f,flush=True); continue
    if not a.still and os.path.exists(p+'.json'): continue
    t1=time.time(); ov=up(f/24,f); r.filepath=p+'.png'; bpy.ops.render.render(write_still=True); json.dump([[o[0]]+[float(v) for v in o[1:]] for o in ov],open(p+'.json','w')); print('F',a.shot,f,round(time.time()-t1,1),flush=True)
