"""Final edit: source clip shots retimed to the voiceover + the 12 Blender shots with 2D effects.
python3 edit.py edl <edl.json> | seg <src_frames_dir> <render_frames_dir> <seg_dir> [clip numbers] """
import sys,os,json,math,subprocess,random,numpy as np
FPS=24; W,H=1080,1920
# (out start, source first frame, source end frame) or (out start, shot name)
CUT=[(0.,0,39),(1.625,39,75),(3.125,75,115),(4.792,115,176),(7.333,176,209),(8.708,209,243),(10.08,243,296),(12.58,296,336),(14.25,336,366),(15.92,366,418),(18.08,418,447),(19.33,447,480),
     (20.67,480,534),(22.83,535,576),(24.54,580,608),(25.71,614,647),(27.125,651,680),(28.33,691,717),
     (29.40,'s01'),(31.20,'s02'),(32.40,'s03'),(33.95,'s04'),(35.60,'s05'),(37.30,'s06'),(39.20,'s07'),(40.95,'s08'),(41.90,'s09'),(44.05,'s10'),(46.20,'s11'),(47.50,'s12'),
     (48.80,727,770),(50.60,774,812),(52.17,820,862),(54.25,862,903),(56.0,903,960)]
END=59.8
def clips():
    r=[]
    for i,c in enumerate(CUT):
        a=round(c[0]*FPS); b=round((CUT[i+1][0] if i+1<len(CUT) else END)*FPS); r.append((i,a,b,c[1:]))
    return r
if sys.argv[1]=='edl':
    o=[]
    for i,a,b,c in clips():
        d=dict(out=[a/FPS,b/FPS]); d.update(shot=c[0]) if len(c)==1 else d.update(src=[c[0]/FPS,c[1]/FPS]); o.append(d)
        if len(c)==2: print(i,f'{a/FPS:.2f}-{b/FPS:.2f}','speed',round((c[1]-c[0])/(b-a),2))
    json.dump(dict(dur=round(END*FPS)/FPS,clips=o),open(sys.argv[2],'w')); sys.exit()
import cv2; cv2.setNumThreads(1)
_,_,SRC,REN,SEG=sys.argv[:5]; os.makedirs(SEG,exist_ok=True)
def up(im,s): 
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(im,1+s,cv2.GaussianBlur(im,(0,0),1.6),-s,0)
def rd(p): 
    im=cv2.imread(p); assert im is not None,p; return im
dis=None
def between(a,b,k):
    """optical-flow in-between, for shots slowed down to fit the voice"""
    global dis
    if k<.04: return a
    if k>.96: return b
    dis=dis or cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in (a,b)]
    f=dis.calc(g[0],g[1],None); r=dis.calc(g[1],g[0],None); h,w=g[0].shape; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    A=cv2.remap(a,X-k*f[...,0],Y-k*f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(b,X-(1-k)*r[...,0],Y-(1-k)*r[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A,1-k,B,k,0)
# ---- 2D effects, drawn at output size ----
class Layer:
    def __init__(s): s.c=np.zeros((H,W,3),np.float32); s.a=np.zeros((H,W),np.float32)
    def disc(s,x,y,r,col,al=1.):
        if r<.6: return
        x0,x1,y0,y1=int(max(0,x-r-2)),int(min(W,x+r+3)),int(max(0,y-r-2)),int(min(H,y+r+3))
        if x1<=x0 or y1<=y0: return
        yy,xx=np.mgrid[y0:y1,x0:x1]; m=(np.clip(r-np.hypot(xx-x,yy-y)+.5,0,1)*al).astype(np.float32); s._b(y0,y1,x0,x1,m,col)
    def poly(s,pts,col,al=1.):
        p=np.array(pts,np.float32); x0,y0=np.floor(p.min(0)-2).astype(int); x1,y1=np.ceil(p.max(0)+3).astype(int); x0,y0=max(0,x0),max(0,y0); x1,y1=min(W,x1),min(H,y1)
        if x1<=x0 or y1<=y0: return
        m=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(m,[np.round((p-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4); s._b(y0,y1,x0,x1,m.astype(np.float32)/255*al,col)
    def _b(s,y0,y1,x0,x1,m,col): 
        a=s.a[y0:y1,x0:x1]; s.c[y0:y1,x0:x1]=s.c[y0:y1,x0:x1]*(1-m[...,None])+np.array(col[::-1],np.float32)*m[...,None]; s.a[y0:y1,x0:x1]=a+m*(1-a)
    def over(s,im,blur=0):
        c,a=s.c,s.a
        if blur: c=cv2.GaussianBlur(c,(0,0),blur); a=cv2.GaussianBlur(a,(0,0),blur)
        return im*(1-a[...,None])+c
def drop(L,x,y,s,al=1.,ang=0):
    ca,sa=math.cos(ang),math.sin(ang); pts=[]
    for i in range(28):
        u=2*math.pi*i/28; px=math.sin(u)*s*.62*(1 if math.cos(u)<0 else (1-math.cos(u))**1.1); py=-math.cos(u)*s*(1.0 if math.cos(u)<0 else 1.55); pts.append((x+px*ca-py*sa,y+px*sa+py*ca))
    c=np.array(pts); m=c.mean(0); L.poly(m+(c-m)*1.18,(38,120,200),al); L.poly(pts,(112,206,250),al); L.disc(x-s*.2,y+s*.35,s*.17,(240,252,255),al)
def puff(L,x,y,R,p,seed=1,al=1.,white=(252,253,255),shade=(196,204,218)):
    rn=random.Random(seed); g=1-(1-p)**3; q=[(rn.uniform(0,6.28),rn.uniform(.45,1),rn.uniform(.28,.46)) for _ in range(13)]+[(j*1.6,.28,.42) for j in range(4)]
    sh=max(0,1-max(0,p-.45)/.55)
    for k,(col,dy,sc) in enumerate(((shade,.05,1.),(white,-.03,.90))):
        for a,d,r in q: L.disc(x+math.cos(a)*d*R*g*1.05,y+(math.sin(a)*d*.8*g-p*.35+dy)*R,R*r*sc*(.45+.75*g)*sh**.6,col,al)
def star(L,x,y,r,col,al=1.):
    L.poly([(x+math.cos(i*math.pi/4)*(r if i%2==0 else r*.24),y+math.sin(i*math.pi/4)*(r if i%2==0 else r*.24)) for i in range(8)],col,al)
rn=np.random.default_rng(8); FL=[(rn.uniform(0,1,(n,3)),r,vx,vy,al) for n,r,vx,vy,al in ((420,1.8,900,620,.55),(170,3.6,1500,900,.75),(34,8.5,2500,1350,.6))]
def snow(im,t,wind=1.,dens=1.):
    m=np.zeros((H,W),np.float32)
    for P,r,vx,vy,al in FL:
        l=np.zeros((H,W),np.uint8); k=int(len(P)*dens)
        for px,py,ps in P[:k]:
            x=(px*(W+400)+vx*wind*t*(.8+.4*ps)+40*math.sin(t*5+ps*9))%(W+400)-200; y=(py*(H+300)+vy*t*(.8+.4*ps))%(H+300)-150; dx,dy=vx*wind*.013,vy*.013
            cv2.line(l,(int(x*8),int(y*8)),(int((x+dx)*8),int((y+dy)*8)),int(140+115*ps),max(1,int(r*(.7+.6*ps))),cv2.LINE_AA,3)
        f=l.astype(np.float32)/255*al; m=np.maximum(m,cv2.GaussianBlur(f,(0,0),2.6) if r>8 else f)
    return im*(1-m[...,None])+np.array([255,246,236],np.float32)*m[...,None]
MIST=cv2.resize(rn.uniform(0,1,(9,7)).astype(np.float32),(W*3,H),interpolation=cv2.INTER_CUBIC)
def mist(im,t,g): x=int((t*1500)%(W*2)); m=np.clip(MIST[:,x:x+W]*1.1-.15,0,1)*g; return im*(1-m[...,None])+np.array([216,190,168],np.float32)*m[...,None]
yy,xx=np.mgrid[0:H,0:W]; VIG=(1-.42*np.clip(np.hypot((xx-W/2)/(W*.75),(yy-H/2)/(H*.68))-.45,0,1)**1.5)[...,None].astype(np.float32)
DAYS=('s01','s02','s03','s04','s05','s06')
def shot(s,f):
    p=f'{REN}/{s}_{f:04d}'; t=f/FPS; g=lambda n:f'{REN}/{s}_{n:04d}'; ok=lambda n:os.path.exists(g(n)+'.json')
    if ok(f): im,ov=rd(p+'.png'),json.load(open(p+'.json'))
    elif ok(f+1): 
        im=between(rd(g(f-1)+'.png'),rd(g(f+1)+'.png'),.5); A,B=(json.load(open(g(n)+'.json')) for n in (f-1,f+1)); ov=[[b[0]]+[(x+y)/2 for x,y in zip(a[1:],b[1:])] for a,b in zip(A,B)]
    else: im,ov=rd(g(f-1)+'.png'),json.load(open(g(f-1)+'.json'))
    q=f'{REN}/patch/{s}_{f:04d}'
    if os.path.exists(q+'.json'):
        h,w=im.shape[:2]; x0,y0,x1,y1=json.load(open(q+'.json')); x0,x1,y0,y1=math.ceil(x0*w)+1,int(x1*w)-1,math.ceil(y0*h)+1,int(y1*h)-1; im=im.copy(); im[y0:y1,x0:x1]=rd(q+'.png')[y0:y1,x0:x1]
    im=up(im,.35).astype(np.float32)
    b=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA); br=np.clip((b.max(2)-178)/77,0,1)[...,None]*b; g=cv2.GaussianBlur(br,(0,0),16)*.6+cv2.GaussianBlur(br,(0,0),5)*.4; im=im+cv2.resize(g,(W,H))*(.26 if s in DAYS else .62)
    if s in DAYS: im=255*np.clip(im/255,0,2)**.92; im=im*np.array([.975,1.0,1.03],np.float32)
    else: im=255*np.clip(im/255,0,2)**.86; im=im*VIG
    if s in ('s07','s08'): im=mist(im,t+(0 if s=='s07' else 1.75),.34); im=snow(im,t+(0 if s=='s07' else 1.75),1.,1.)
    if s=='s10': im=mist(im,t,.22); im=snow(im,t,.85,.75)
    if s=='s12': im=snow(im,t,.35,.8)
    if ov:
        L=Layer(); soft=Layer(); has=False
        for o in ov:
            k,x,y,z=o[0],o[1]*W,o[2]*H,o[3]
            if z<=0: continue
            q=o[4] if len(o)>4 else 0; u=2.9/max(z,.5)
            if k=='sweat':
                q%=1; a=min(1,q*8)*min(1,(1-q)*3)
                for sg,ph in ((-1,0),(1,.18)):
                    if q>ph: w=q-ph; drop(L,x+sg*(16+95*w)*u,y-(70*w-150*w*w)*u,11*u,a,sg*-.6)
            elif k=='tear': y<1262 and drop(L,x,y,24,1)
            elif k=='ripple':
                for j in range(2):
                    e=q*1.5-j*.28
                    if 0<e<1: cv2.ellipse(im,(int(x-20),int(y-46)),(int(14+80*e),int(3+10*e)),0,0,360,(255,240,205),max(1,int(4*(1-e))),cv2.LINE_AA)
                if q<.4: [drop(L,x+sg*70*q*2.2,y-46-(120*q*2.5-330*q*q*2.5),9,1-q*2.2) for sg in (-1,1)]
            elif k=='poof': puff(L,x,y,165*u/.75,q,4)
            elif k=='smoke': puff(L,x+18*math.sin(q*7),y-150*q,95*u*(.7+.5*q),min(1,q),2,.88,(222,226,234),(160,168,184))
            elif k=='breath': 
                has=True
                for j in range(5): soft.disc(x+(j-2)*16*u+60*q*u,y+(20-45*q+7*math.sin(j*2))*u,(16+44*q)*u,(228,238,255),.42*(1-q)*min(1,q*6))
            elif k=='chim': 
                has=True
                for j in range(4): e=(q*.8+j*.25)%1.; (e<q*1.2) and soft.disc(x+(26*e+10*math.sin(e*8+j))*u*2.2,y-120*e*u*2.2,(9+26*e)*u*2.2,(150,190,245),.55*(1-e))
            elif k=='spark':
                r2=random.Random(3)
                for j in range(12): a=r2.uniform(0,6.28); d=r2.uniform(.4,1); e=min(1,q*1.1); star(L,x+math.cos(a)*d*(90+230*e**.6)*u/.75,y+math.sin(a)*d*(90+250*e**.6)*u/.75-20*e,(24*d)*math.sin(math.pi*min(1,e*.95+.05))*1.0,(255,232,110) if j%3 else (170,225,255),1)
        im=soft.over(im,9) if has else im; im=L.over(im)
    return np.clip(im,0,255).astype(np.uint8)
def seg(job):
    i,a,b,c=job; out=f'{SEG}/{i:02d}.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','16','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','24000',out],stdin=subprocess.PIPE)
    for f in range(b-a):
        if len(c)==1: im=shot(c[0],f)
        else:
            s=(c[1]-c[0])/(b-a); q=c[0]+f*s; k=int(q); fr=lambda n:rd(f'{SRC}/{min(n,c[1]-1)+1:04d}.png')
            im=fr(round(q)) if s>.93 else (between(fr(k),fr(k+1),q-k) if k+1<c[1] else fr(k)); im=up(im,.45)
        rem=END-(a+f)/FPS
        if rem<.6: im=(im*max(0,(rem-.04)/.56)).clip(0,255).astype(np.uint8)
        p.stdin.write(im.tobytes())
    p.stdin.close(); assert p.wait()==0; return i
if __name__=='__main__':
    from multiprocessing import Pool
    want=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None; J=[c for c in clips() if want is None or c[0] in want]
    with Pool(int(os.environ.get('JOBS','4'))) as P: 
        for i in P.imap_unordered(seg,sorted(J,key=lambda c:c[1]-c[2])): print('seg',i,flush=True)
