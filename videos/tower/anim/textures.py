# Bakes every texture from noise: sandstone wall (colour + normal), ground, sky. usage: textures.py <outdir>
import sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image,ImageDraw
O=sys.argv[1]
def tile(n,f,seed):                     # seamless value noise
    r=np.random.default_rng(seed).random((f,f)).astype('f4'); x=np.arange(n)*f/n; y,xx=np.meshgrid(x,x,indexing='ij')
    return map_coordinates(r,[y,xx],order=3,mode='grid-wrap')
def fbm(n,f,seed,o=5,g=.5): return sum(tile(n,f*2**i,seed+i)*g**i for i in range(o))/sum(g**i for i in range(o))
nz=lambda a:(a-a.min())/(a.max()-a.min())
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,k:np.asarray(a,'f4')*(1-k[...,None])+np.asarray(b,'f4')*k[...,None]
def sav(n,a): Image.fromarray(np.clip(a,0,255).astype('u1')).save(f'{O}/{n}.jpg',quality=93)
def normal(h,s,n):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; l=np.sqrt(dx*dx+dy*dy+1); sav(n,np.stack([-dx/l,dy/l,1/l],-1)*127.5+127.5)
def wall(_):
    n=2048; y,x=np.mgrid[0:n,0:n].astype('f4')/n; wx=(fbm(n,6,1)-.5)*.012; wy=(fbm(n,6,9)-.5)*.012; rows=3; Y=(y+wy)*rows; r=np.floor(Y).astype(int)%rows
    off=np.array([0,.5,.22])[r]; X=((x+wx)*2+off*1.0); c=np.floor(X).astype(int)%2; fx=X-np.floor(X); fy=Y-np.floor(Y)
    d=np.minimum(np.minimum(fx,1-fx)/2,np.minimum(fy,1-fy)/rows)          # distance to a joint, in tile units
    chip=(fbm(n,24,30)-.5)*.012+(fbm(n,90,34,3)-.5)*.006; e=d+chip; body=ss(.0028,.0075,e); bev=ss(.003,.019,e)
    big=nz(fbm(n,4,50)); fine=nz(fbm(n,40,60,5,.62)); strat=nz(tile(n,5,70)*.3+np.repeat(gaussian_filter(np.random.default_rng(3).random((n,1)),(3,0),mode='wrap'),n,1)*2+fbm(n,10,75)*.5)
    st=np.random.default_rng(5).random((1,n)); st=gaussian_filter(st,(0,7),mode='wrap'); st=nz(st); streak=ss(.55,.95,np.repeat(st,n,0))*nz(fbm(n,5,80))*ss(0,.6,fy)
    tone=np.array([[.0,.35],[.6,.15],[.25,.75]])[r,c]
    col=mix([176,146,116],[128,104,92],tone*.7); col=mix(col,[206,174,132],ss(.5,.95,big)*.45); col*=(.80+.36*fine)[...,None]; col*=(.90+.20*strat)[...,None]
    col=mix(col,[70,60,62],streak*.62); pit=ss(.76,.88,nz(fbm(n,150,90,3)))*.35; col*=(1-pit*.45)[...,None]
    # carved lines on two blocks
    im=Image.new('L',(n,n),0); q=ImageDraw.Draw(im)
    def ring(cx,cy,R): 
        for k in(1,.72,.40): q.ellipse([cx-R*k,cy-R*k,cx+R*k,cy+R*k],outline=255,width=9)
        for a in np.arange(0,6.28,.524): q.line([cx+np.cos(a)*R*1.12,cy+np.sin(a)*R*1.12,cx+np.cos(a)*R*1.42,cy+np.sin(a)*R*1.42],fill=255,width=10)
    ring(1024,1024,150)
    for i in range(7): q.line([(120+i*112,1500),(176+i*112,1580),(120+i*112,1660)],fill=255,width=10)
    carve=gaussian_filter(np.asarray(im).astype('f4')/255,1.6)*(fbm(n,20,99)>.36); carve=gaussian_filter(carve,1.2)
    col*=(1-carve*.55)[...,None]; col=mix(np.full(3,22.),col,body); col=mix(col*.62,col,bev); edge=ss(.008,.013,e)*(1-ss(.013,.026,e)); col*=(1+.22*edge)[...,None]
    sav('wall',col); h=body*1.0+bev*.7+fine*.30+strat*.12-carve*.5-pit*.3; normal(gaussian_filter(h,1.1,mode='wrap'),5.,'wall_n')
def ground(_):
    n=2048; a=nz(fbm(n,5,200)); f=nz(fbm(n,50,210,5,.65)); m=nz(fbm(n,16,220)); col=mix([132,108,90],[92,78,72],a); col=mix(col,[170,142,112],ss(.55,.9,m)*.5); col*=(.74+.5*f)[...,None]
    y,x=np.mgrid[0:n,0:n].astype('f4'); rng=np.random.default_rng(8); P=rng.random((26,2))*n; d1=np.full((n,n),1e9,'f4'); d2=d1.copy(); wx=x+(fbm(n,8,230)-.5)*260; wy=y+(fbm(n,8,240)-.5)*260
    for px,py in P:
        dx=np.abs(wx-px)%n; dx=np.minimum(dx,n-dx); dy=np.abs(wy-py)%n; dy=np.minimum(dy,n-dy); d=np.sqrt(dx*dx+dy*dy); d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d1,d)
    cr=1-ss(1.5,8,(d2-d1)+(fbm(n,60,250,3)-.5)*8); cr*=ss(.42,.6,nz(fbm(n,6,260))); col*=(1-.78*cr)[...,None]
    peb=np.zeros((n,n),'f4'); im=Image.new('L',(n,n),0); q=ImageDraw.Draw(im)
    for _ in range(900): a_,b_=rng.random(2)*n; r=rng.uniform(1.5,6)**1.15; q.ellipse([a_-r,b_-r*.8,a_+r,b_+r*.8],fill=int(rng.uniform(120,255)))
    peb=gaussian_filter(np.asarray(im).astype('f4')/255,1.); col=mix(col,[176,152,128],peb*.55); sav('ground',col); normal(gaussian_filter(f*.5+m*.4+peb*.9-cr*1.2,1.2,mode='wrap'),4.,'ground_n')
def sky(_):
    W,H=4096,2048; v,u=np.mgrid[0:H,0:W].astype('f4'); az=(u/W)*2*np.pi; el=(.5-v/H)*np.pi; dx=np.sin(az)*np.cos(el); dz=-np.cos(az)*np.cos(el); dy=np.sin(el)   # u=0 looks to -z (the sun side)
    s=np.array([.36,.20,-1.]); s/=np.linalg.norm(s); mu=dx*s[0]+dy*s[1]+dz*s[2]; near=np.clip(mu*.5+.5,0,1); h=np.clip(dy,0,1)
    N=[nz(fbm(1024,8,300,6,.55)),nz(fbm(1024,5,320,6,.55))]
    def samp(k,px,py,sc): return map_coordinates(N[k],[(py*sc)%1024,(px*sc)%1024],order=1,mode='grid-wrap')
    col=mix([255,196,128],[86,134,206],ss(0,.36,h)); col=mix(col,[28,66,150],ss(.25,1,h)); warm=near**3; col=mix(col,mix([255,142,74],[142,92,172],ss(.02,.55,h)),warm*(1-ss(.35,.95,h)*.85)); col=mix(col,[255,150,92],(1-ss(0,.09,h))*.55)
    for sgn,base in((1,None),(-1,None)):
        D=np.maximum(sgn*dy,.0)+.10; px=dx/D; py=dz/D; w=samp(1,px,py,34)-.5; a=samp(0,px+w*.9,py+w*.7,60); b=samp(1,px*1.0+7,py+3,190); den=a*.74+b*.26+.10*samp(1,px+11,py,14)
        if sgn>0:
            cov=ss(.56,.74,den)*ss(.0,.10,h); a2=samp(0,px+w*.9+dx*0+s[0]*.10,py+w*.7+s[2]*.10,60); lit=np.clip(.55+(a-a2)*4.2,0,1); cc=mix([150,140,176],[255,240,226],lit); cc=mix(cc,mix([255,150,96],[255,226,176],lit),warm*.85+.25*(1-ss(.05,.35,h))); col=np.where((dy>0)[...,None],mix(col,cc,cov*.93),col)
        else:
            low=mix([196,206,232],[250,222,206],near**1.5); cc=mix([140,158,206],[255,246,240],ss(.30,.72,den)); lo=mix(low,cc,ss(0,.22,-dy)); lo=mix(lo,[118,150,206],(1-ss(.30,.52,den))*ss(.1,.35,-dy)*.8); col=np.where((dy<=0)[...,None],lo,col)
    g=np.clip(mu,0,1); col=col+np.array([255,112,40])*(g**14*.26+g**90*.42)[...,None]*(dy>-.02)[...,None]+np.array([255,214,160])*(g**420*.8+g**2600*2)[...,None]*(dy>-.02)[...,None]+np.array([255,200,140])*(g**6*.16)[...,None]
    sav('sky',col)
if __name__=='__main__':
    with ProcessPoolExecutor(3) as e: [f.result() for f in [e.submit(k,0) for k in(wall,ground,sky)]]
