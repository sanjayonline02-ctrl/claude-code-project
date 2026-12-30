"""Decal faces, cartoon flames and cloth textures (PIL + numpy). Usage: python3 textures.py <outdir>"""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
S=1024
K=(24,18,16,255)
def curve(d,pts,w,fill=K):
    # quadratic bezier with round ends
    (x0,y0),(x1,y1),(x2,y2)=pts; n=40
    for i in range(n+1):
        t=i/n; x=(1-t)**2*x0+2*t*(1-t)*x1+t*t*x2; y=(1-t)**2*y0+2*t*(1-t)*y1+t*t*y2
        r=w/2*(0.55+0.45*math.sin(math.pi*t)); d.ellipse([x-r,y-r,x+r,y+r],fill=fill)
def eye(im,cx,cy,rx,ry,gaze=(0,0),lid=0.0,iris=(92,58,34),lash=False,side=1,big=1.0):
    e=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(e)
    m=Image.new('L',(S,S),0); md=ImageDraw.Draw(m); md.rounded_rectangle([cx-rx,cy-ry,cx+rx,cy+ry],radius=int(min(rx,ry)*.85),fill=255)
    if lid>0: md.rectangle([0,0,S,cy-ry+2*ry*lid],fill=0)
    d.rectangle([0,0,S,S],fill=(255,255,255,255))
    ix,iy=cx+gaze[0]*rx*.45,cy+gaze[1]*ry*.4; r=min(rx,ry)*.78*big
    d.ellipse([ix-r,iy-r*1.12,ix+r,iy+r*1.12],fill=iris+(255,)); d.ellipse([ix-r*.86,iy-r*.2,ix+r*.86,iy+r*1.0],fill=tuple(min(255,int(c*1.5)) for c in iris)+(255,))
    d.ellipse([ix-r*.62,iy-r*.72,ix+r*.62,iy+r*.6],fill=(18,12,10,255))
    d.ellipse([ix-r*.62,iy-r*.82,ix-r*.02,iy-r*.18],fill=(255,255,255,255)); d.ellipse([ix+r*.2,iy+r*.3,ix+r*.5,iy+r*.6],fill=(255,255,255,235))
    im.paste(e,(0,0),m); d=ImageDraw.Draw(im); top=cy-ry+2*ry*lid
    curve(d,[(cx-rx*1.08,top+ry*(.35 if lid<.1 else .06)),(cx,top-ry*(.42 if lid<.1 else .06)),(cx+rx*1.08,top+ry*(.35 if lid<.1 else .06))],26)
    curve(d,[(cx-rx*.8,cy+ry*.96),(cx,cy+ry*1.12),(cx+rx*.8,cy+ry*.96)],9)
    if lash:
        for k in (0,1): curve(d,[(cx+side*rx*(1.0-k*.2),top+ry*(.2-k*.22)),(cx+side*rx*1.15,top),(cx+side*rx*(1.42-k*.1),top-ry*(.05+k*.3))],13)
def tear(d,x,y,s):
    d.polygon([(x,y-s*1.5),(x-s*.8,y),(x+s*.8,y)],fill=(110,205,250,255)); d.ellipse([x-s,y-s*.7,x+s,y+s*1.2],fill=(110,205,250,255)); d.ellipse([x-s*.55,y,x-s*.05,y+s*.55],fill=(235,250,255,255))
def face(name,brow='flat',eyes='open',mouth='smile',gaze=(0,0),lid=0,browc=(38,26,20,255),iris=(92,58,34),lash=False,blush=60,fringe=None,tears=0,big=1.0,wr=0,beard=False,sclera=1.0,lines=False):
    im=Image.new('RGBA',(S,S),(0,0,0,0))
    b=Image.new('RGBA',(S,S),(235,90,60,0)); bd=ImageDraw.Draw(b)
    for x in (215,809): bd.ellipse([x-85,610-55,x+85,610+55],fill=(235,90,60,blush))
    im=Image.alpha_composite(im,b.filter(ImageFilter.GaussianBlur(26))); d=ImageDraw.Draw(im)
    ex=(318,706); ey=500
    for i,cx in enumerate(ex):
        s=-1 if i==0 else 1   # s: outward direction
        if eyes=='open': eye(im,cx,ey,88*sclera,96*sclera,gaze,lid,iris,lash,s,big)
        elif eyes=='closed': curve(d,[(cx-88,ey),(cx,ey+62),(cx+88,ey)],24)
        elif eyes=='happy': curve(d,[(cx-85,ey+30),(cx,ey-75),(cx+85,ey+30)],26)
        elif eyes=='squint': 
            curve(d,[(cx+s*80,ey-48),(cx,ey-5),(cx-s*70,ey+5)],26); curve(d,[(cx+s*80,ey+48),(cx,ey+10),(cx-s*70,ey+5)],22)
        d=ImageDraw.Draw(im); by=ey-150
        inn,out=(cx-s*85),(cx+s*95)
        dy={'flat':(0,0,-18),'sad':(-48,38,-30),'angry':(62,-34,4),'up':(-26,-14,-62),'brave':(34,-16,-8)}[brow]
        curve(d,[(inn,by+dy[0]),(cx,by+dy[2]),(out,by+dy[1])],34,browc)
        if lines: curve(d,[(cx+s*30,ey+128),(cx,ey+138),(cx-s*30,ey+126)],8,(120,70,50,170))
    m=770; c=512
    if mouth=='smile': curve(d,[(c-100,m-8),(c,m+62),(c+100,m-8)],20)
    if mouth=='tiny': curve(d,[(c-50,m+6),(c,m+30),(c+50,m+6)],18)
    if mouth=='frown': curve(d,[(c-95,m+38),(c,m-48),(c+95,m+38)],21)
    if mouth=='wobble':
        for k in range(4): curve(d,[(c-100+k*50,m+(10 if k%2 else -4)),(c-75+k*50,m+(-26 if k%2 else 30)),(c-50+k*50,m+(-4 if k%2 else 10))],19)
    if mouth=='o': d.ellipse([c-52,m-60,c+52,m+68],fill=K); d.ellipse([c-32,m+8,c+32,m+58],fill=(205,70,70,255))
    if mouth=='open':
        d.chord([c-125,m-120,c+125,m+100],0,180,fill=K); d.chord([c-75,m-5,c+75,m+92],10,170,fill=(215,80,80,255)); d.rectangle([c-98,m-10,c+98,m+14],fill=(255,255,255,255))
    if mouth=='grit':
        d.rounded_rectangle([c-130,m-45,c+130,m+55],radius=46,fill=K); d.rounded_rectangle([c-114,m-30,c+114,m+40],radius=32,fill=(252,252,252,255))
        for k in range(-3,4): d.line([c+k*32,m-30,c+k*32,m+40],fill=K,width=7)
        d.line([c-114,m+5,c+114,m+5],fill=K,width=7)
    if tears:
        for i,cx in enumerate(ex):
            s=-1 if i==0 else 1
            d.ellipse([cx-70,ey+72,cx+70,ey+108],fill=(130,212,250,230)); 
            if tears>1 and i==1: tear(d,cx+s*30,ey+175,34)
    if wr:
        for i,cx in enumerate(ex):
            s=-1 if i==0 else 1; curve(d,[(cx+s*120,ey-30),(cx+s*150,ey),(cx+s*120,ey+30)],8,(150,100,80,200))
    if fringe:
        pts=[(0,0),(S,0),(S,250)]; 
        for k,(x,y) in enumerate([(960,330),(900,215),(780,265),(690,190),(560,250),(470,180),(330,262),(250,195),(120,320),(60,230)]): pts.append((x,y))
        pts.append((0,330)); d.polygon(pts,fill=fringe)
    im.resize((512,512),Image.LANCZOS).save(f'{OUT}/face_{name}.png')
BR=(86,52,32,255)
kid=dict(fringe=BR,browc=BR,blush=80)
face('kid_hope',brow='up',mouth='smile',**kid); face('kid_sad',brow='sad',mouth='frown',**kid)
face('kid_drop',brow='sad',mouth='o',**kid); face('kid_down',brow='sad',mouth='wobble',gaze=(0,.8),lid=.18,**kid)
face('kid_cry',brow='sad',mouth='wobble',gaze=(0,.8),lid=.18,tears=1,**kid); face('kid_cry2',brow='sad',mouth='wobble',gaze=(0,.8),lid=.18,tears=2,**kid)
face('kid_scared',brow='sad',mouth='wobble',sclera=1.05,big=.8,**kid); face('kid_brave',brow='brave',mouth='tiny',**kid); face('kid_blink',brow='brave',mouth='tiny',eyes='closed',**kid)
face('red_scared',brow='sad',mouth='wobble',big=.62,sclera=1.12,blush=0); face('red_shock',brow='up',mouth='o',big=.6,sclera=1.12,blush=0); face('red_ok',brow='flat',mouth='smile',blush=0)
YL=(150,105,30,255)
gl=dict(lash=True,browc=YL,blush=110,fringe=(240,200,95,255))
face('girl_ok',brow='up',mouth='tiny',**gl); face('girl_look',brow='up',mouth='smile',gaze=(.6,0),**gl); face('girl_cold',brow='sad',mouth='wobble',**gl); face('girl_wow',brow='up',mouth='open',**gl)
face('parent',brow='sad',mouth='wobble',big=.6,sclera=1.1,lash=True,blush=20,fringe=(30,26,30,255)); face('parent2',brow='sad',mouth='o',big=.6,sclera=1.1,lash=True,blush=20,fringe=(30,26,30,255))
for n,b,m in (('a','up','o'),('b','sad','wobble'),('c','flat','smile'),('d','sad','o')): face('st_'+n,brow=b,mouth=m,big=.7 if n!='c' else 1,sclera=1.08 if n!='c' else 1,blush=30)
face('st_happy',brow='up',eyes='happy',mouth='open',blush=40)
og=dict(blush=70,browc=K)
face('og_mad',brow='angry',eyes='squint',mouth='grit',**og); face('og_mad2',brow='angry',mouth='grit',**og); face('og_huh',brow='up',mouth='o',gaze=(0,-1),**og); face('og_cold',brow='sad',mouth='wobble',gaze=(0,-.3),**og)
GR=(150,150,155,255)
face('gran_cold',brow='sad',mouth='wobble',eyes='closed',browc=GR,wr=1,lines=True); face('gran_wow',brow='up',mouth='open',browc=GR,wr=1,lines=True)
# cloth
rng=np.random.default_rng(3)
h=Image.new('RGB',(1024,1024),(238,122,34)); d=ImageDraw.Draw(h)
for i in range(26):
    x,y,r,a0=rng.uniform(0,1024),rng.uniform(0,1024),rng.uniform(62,95),rng.uniform(0,6)
    for ox in (-1024,0,1024):
        for oy in (-1024,0,1024):
            X,Y=x+ox,y+oy
            for k in range(5):
                a=a0+k*2*math.pi/5; px,py=X+math.cos(a)*r*.6,Y+math.sin(a)*r*.6; q=r*.42; d.ellipse([px-q,py-q,px+q,py+q],fill=(255,250,240))
            for k in range(5): a=a0+k*2*math.pi/5; d.line([X,Y,X+math.cos(a)*r*.75,Y+math.sin(a)*r*.75],fill=(238,140,60),width=5)
            d.ellipse([X-9,Y-9,X+9,Y+9],fill=(225,95,20))
h.save(f'{OUT}/hawaii.png')
kn=np.zeros((512,512)); yy,xx=np.mgrid[0:512,0:512]; u=(xx%32)/32.; v=((yy+np.abs(u-.5)*36)%24)/24.
kn=np.clip(np.sin(np.pi*v),0,1)**.6*np.clip(np.abs(np.sin(2*np.pi*u)),0,1)**.5
Image.fromarray((kn*255).astype('uint8')).save(f'{OUT}/knit.png')
# rug
R=Image.new('RGB',(1024,768),(122,22,26)); d=ImageDraw.Draw(R)
for q,c in ((18,(28,30,58)),(40,(196,160,110)),(50,(150,30,30)),(96,(196,160,110)),(104,(30,34,66)),(122,(140,28,30))): d.rectangle([q,q,1023-q,767-q],fill=c)
for i in range(16):
    for j in range(12):
        x,y=60+i*60,60+j*59
        if 130<x<890 and 130<y<640: 
            c=[(200,165,115),(36,40,78),(180,70,50)][(i+j)%3]; d.polygon([(x,y-24),(x+20,y),(x,y+24),(x-20,y)],outline=c,width=5); d.ellipse([x-6,y-6,x+6,y+6],fill=c)
        else: d.ellipse([x-12,y-12,x+12,y+12],outline=(205,170,120),width=5)
d.ellipse([362,254,662,514],fill=(30,34,66),outline=(200,165,115),width=8); d.ellipse([422,304,602,464],fill=(150,32,30),outline=(200,165,115),width=6)
R.save(f'{OUT}/rug.png')
# flames : 32-frame loop, toon bands
W,H=320,480; yy,xx=np.mgrid[0:H,0:W]; X=(xx-W/2)/(W/2); Y=1-yy/H
def band(p,scale,seed,lift):
    a=2*np.pi*p; y=(Y-.04-lift)/scale
    sway=(.10*np.sin(a+y*5+seed)+.07*np.sin(2*a+y*9+seed*2))*np.clip(y,0,1)**1.1*1.5
    x=(X-sway)/scale
    prof=np.where(y<.30,np.sqrt(np.clip(1-((.30-y)/.30)**2,0,1))*.66,.66*np.clip(1-(y-.30)/.66,0,1)**1.15)
    edge=.10*np.sin(y*15-2*a+seed+np.sign(x)*1.3)*np.clip(y*1.6,0,1)*np.clip(1.15-y,0,1)
    tongue=0
    for sx,ph in ((-.42,0),(.46,2.1)):   # side licks
        ty=.58+.05*np.sin(a+ph); tongue=np.maximum(tongue,np.clip(1-((x-sx-.08*np.sin(a+ph))/.13)**2-((y-ty+.12)/.24)**2,0,1))
    inside=(prof+edge-np.abs(x))
    return np.where(y>0,np.maximum(inside,(tongue-.35)*.4),-1.)
def flame(col,name):
    for f in range(32):
        p=f/32
        o,m,i=band(p,.94,0,0),band(p,.72,.9,.015),band(p,.46,1.7,.03)
        aa=lambda s:np.clip(s/.03+.5,0,1)[...,None]
        rgb=np.ones((H,W,3))*col[0]; g=np.clip(Y*1.1,0,1)[...,None]
        rgb=np.array(col[1])*(1-g)+np.array(col[0])*g
        rgb=rgb*(1-aa(m))+np.array(col[2])*aa(m); rgb=rgb*(1-aa(i))+np.array(col[3])*aa(i)
        A=aa(o)[...,0]
        for k in range(3):  # floating embers
            q=(p+k/3)%1; ex=.35*np.sin(k*2.4+q*3); ey=.62+q*.36; r=.055*(1-q)
            e=np.clip((r-np.hypot(X-ex,(Y-ey)*3))/.02+.5,0,1); rgb=rgb*(1-e[...,None])+np.array(col[1])*e[...,None]; A=np.maximum(A,e)
        Image.fromarray((np.dstack([rgb,A]).clip(0,1)*255).astype('uint8'),'RGBA').save(f'{OUT}/{name}_{f:02d}.png')
flame(((.08,.38,.98),(.10,.66,1.),(.28,.88,1.),(.92,1.,1.)),'blue'); flame(((1.,.25,.03),(1.,.42,.05),(1.,.72,.10),(1.,.98,.62)),'orange')

# wall paintings for the other homes (the mom portrait belongs only to the kid's own house)
def painting(name,sky,sunc,hills,sea):
    q=Image.new('RGB',(500,660)); d=ImageDraw.Draw(q)
    for y in range(660): k=y/420; d.line([0,y,500,y],fill=tuple(int(a+(b-a)*min(1,k)) for a,b in zip(*sky)))
    d.ellipse([300,150,390,240],fill=sunc)
    for j,c in enumerate(hills): d.polygon([(0,660)]+[(x,360+j*75-(70-j*12)*math.sin(x/(70+j*23)+j*2)-(22)*math.sin(x/31+j)) for x in range(0,501,5)]+[(500,660)],fill=c)
    if sea:
        d.rectangle([0,470,500,660],fill=(52,120,160)); d.polygon([(150,500),(330,500),(300,545),(180,545)],fill=(120,66,38)); d.polygon([(238,300),(238,490),(340,490)],fill=(245,240,225)); d.polygon([(228,330),(228,490),(160,490)],fill=(214,72,56))
        for i in range(14): d.arc([i*77%500-30,560+i*7,i*77%500+30,580+i*7],200,340,fill=(150,200,220),width=4)
    else:
        for x,h in ((90,190),(150,140),(400,210),(345,130)): d.polygon([(x-h*.24,620),(x+h*.24,620),(x,620-h)],fill=(34,72,50))
    q.filter(ImageFilter.ModeFilter(7)).save(f'{OUT}/{name}.png')
painting('art1',((250,190,120),(250,226,180)),(255,244,200),((150,160,170),(110,130,140)),True); painting('art2',((130,180,225),(240,232,210)),(255,246,205),((140,150,185),(104,140,120),(84,130,72)),False)
# thumbnail faces
face('red_mad',brow='angry',mouth='grit',blush=0); face('st_mad',brow='angry',mouth='grit',blush=50); face('st_mad2',brow='angry',mouth='frown',blush=50); face('girl_mad',brow='angry',mouth='grit',**gl)
face('kid_worry',brow='sad',mouth='wobble',big=1.05,sclera=1.12,gaze=(0,-.15),**kid)
_q=Image.open(f'{OUT}/face_red_mad.png'); _r=Image.new('RGBA',_q.size,(0,0,0,0)); _r.paste(_q,(0,46)); _r.save(f'{OUT}/face_red_mad.png')   # brows clear of the cap peak
