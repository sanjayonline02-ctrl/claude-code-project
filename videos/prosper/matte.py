# Robust Video Matting on the talking-head parts (30 fps = every 2nd source frame). usage: matte.py <src_dir> <out_dir> <first> <last> <rvm.onnx>
import sys,os,cv2,numpy as np,onnxruntime as ort
sd,od,a,b,mp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; os.makedirs(od,exist_ok=True)
o=ort.SessionOptions(); o.intra_op_num_threads=2; s=ort.InferenceSession(mp,o)
r=[np.zeros((1,1,1,1),np.float32)]*4; ds=np.array([0.4],np.float32)
def step(i):
    global r
    x=cv2.imread(f"{sd}/{i:05d}.jpg")[:,:,::-1].astype(np.float32).transpose(2,0,1)[None]/255
    f,p,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':ds}); return f,p
for _ in range(4): step(a)   # warm the recurrent state so the first frame is already clean
for i in range(a,b,2):
    f,p=step(i); im=np.dstack([f[0].transpose(1,2,0)[:,:,::-1],p[0,0]]); cv2.imwrite(f"{od}/{i:05d}.png",(im*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
