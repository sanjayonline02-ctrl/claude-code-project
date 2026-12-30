"""The 12 missing shots (clip 4 + clip 5). Times are seconds on the final timeline, cut to the voiceover."""
from lib import *
from bpy_extras.object_utils import world_to_camera_view as w2c
FPS=24
SHOTS=[('s01',29.40,31.20),('s02',31.20,32.40),('s03',32.40,33.95),('s04',33.95,35.60),('s05',35.60,37.30),('s06',37.30,39.20),
       ('s07',39.20,40.95),('s08',40.95,41.90),('s09',41.90,44.05),('s10',44.05,46.20),('s11',46.20,47.50),('s12',47.50,48.80)]
def nf(n): a,b=next((a,b) for q,a,b in SHOTS if q==n); return round(b*FPS)-round(a*FPS)
def ss(a,b,x): x=min(1,max(0,(x-a)/(b-a))); return x*x*(3-2*x)
mix=lambda a,b,k:a+(b-a)*k
def V(o): bpy.context.view_layer.update(); return o.matrix_world.translation.copy()
def P(p,c): q=w2c(bpy.context.scene,c,Vector(p)); return [q.x,1-q.y,q.z]
DAY=dict(top='4f9be0',hor='d4e8fa')
def day(az=-38,el=48,e=3.1): world(DAY['top'],DAY['hor'],1.0); sun(az,el,e*1.15); fill(.75)
def fill(e,col=(1,.95,.88),el=12,az=6):
    o=sun(az,el,e,col); o.data.use_shadow=False
def night(st=.10,moon=.35): world('122650','35568c',st*6); sun(-30,42,moon*2.2,(.45,.62,1.),6)
def snowground(mounds,seed=1,x=16,y=24,z=0):
    from mathutils import noise
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=130,y_segments=170,size=1)
    for v in bm.verts:
        v.co=Vector((v.co.x*x,v.co.y*y+8,0)); v.co.z=z+mounds*(.6+noise.noise(Vector((v.co.x*.55,v.co.y*.55,seed)))+.35*noise.noise(Vector((v.co.x*1.7,v.co.y*1.7,seed+4))))
    o=D.objects.new('sg',mesh_from(bm,'sg')); o.data.materials.append(mat_snow()); link(o); return o

def s01():
    world('ffffff','ffffff',.55); fill(1.0); fl=mat_brick('d9d2c0','cfc6b1','a79f8c',mode='xy',w=.6,h=.6,rough=.18,off=0,ms=.006,bump=.1); ground(fl,40)
    wall=plain('efe6d2',.8,.03); bl=[plain(c,.35,spec=.5) for c in ('2f6fc0','2a65b2','3578ca')]; dk=plain('183a68',.5); met=plain('c8ccd2',.25,metal=.9)
    for sg in (-1,1):
        box((.1,30,3.2),(sg*1.75,6,1.6),wall,None,.001,1); box((.42,30,.08),(sg*1.5,6,1.98),plain('d8cfb8',.7),None,.01,1); box((.40,30,.12),(sg*1.52,6,.06),dk,None,.005,1)
        for i in range(34):
            y=-6+i*.42; box((.36,.405,1.84),(sg*1.53,y,1.03),bl[i%3],None,.012,2)
            for k in range(3): box((.02,.22,.018),(sg*1.345,y,1.62+k*.06),dk,None,.002,1)
            box((.03,.03,.12),(sg*1.34,y+.12,1.05),met,None,.006,2)
    box((4,30,.1),(0,6,3.2),newmat('ceil','f4f1e8',.9,emit='f4ecd8',es=.38),None,.001,1)
    for i in range(7):
        box((.7,1.2,.04),(0,-4+i*3,3.13),newmat('tube',emit='fff8ea',es=5),None,.005,1)
    box((4,.1,3.4),(0,17,1.6),newmat('end','fff4dc',emit='fff4dc',es=1.6),None,.001,1)
    for y in (-2.5,1.5,5.5): area((0,y,3.05),(0,y,0),1.6,42,(1,.96,.88))
    k=GREEN(face='kid_hope'); f=Flame('blue',k.head,(0,0,k.top),h=.36,power=7); st=[]
    for i,(x,y) in enumerate([(-1,.9),(1,.45),(-1,-.35),(1,-.75),(-1,-1.45),(1,-1.9),(-1,2.2),(1,1.9),(1,3.1)]):
        c=REDCAP(face='st_c') if i==3 else GIRL(face='girl_ok') if i==2 else student(i,face='st_c'); st.append((c,x,y,i))
    cm=camera(30,5.6)
    def up(t,fr):
        y=1.7-1.25*t; k.root.location=(0,y,0); k.walk(t,2.6,30,head=(-3,0,6*math.sin(t*4))); 
        if t>1.25: k.face('kid_sad')
        else: k.face('kid_hope')
        for c,x,sy,i in st:
            u=(sy-(y-1.35)); q=ss(0,.42,u); hop=math.sin(math.pi*min(1,max(0,u/.42)))*.13
            c.root.location=(x*mix(.80,1.16,q),sy,hop); c.root.rotation_euler=(0,0,R(x*mix(-25,-78,q)))
            c.face((['st_a','st_b','st_d'][i%3] if i not in (2,3) else ('girl_cold' if i==2 else 'red_shock')) if q>.25 else ('st_c' if i!=2 else 'girl_ok'))
            tr=math.sin(t*38+i)*1.5*q; c.pose(armL=(mix(4,52,q),-22*q),armR=(mix(4,52,q),-22*q),elbL=mix(8,75,q),elbR=mix(8,75,q),lean=-7*q,head=(0,tr,x*22*q))
        cam(cm,(.12*math.sin(t),y-2.75,1.02),(0,y,.80),(0,y-.2,1)); f.set(fr,cm,1,.10*math.sin(t*6))
        return [('sweat',*P(V(c.head)+Vector((0,-.2,.42)),cm),t*1.6+i*.3) for c,x,sy,i in st if (sy-(y-1.35))>.35 and i<6]
    return up

def s02():
    world('ffffff','ffffff',.35); bl=[plain(c,.35,spec=.5) for c in ('2f6fc0','2a65b2','3578ca')]; dk=plain('183a68',.5); met=plain('c8ccd2',.25,metal=.9)
    for i in range(-5,6):
        x=i*.46; box((.445,.36,1.84),(x,.62,1.03),bl[i%3],None,.012,3); box((.03,.03,.13),(x+.15,.42,1.02),met,None,.006,2)
        for k in range(4): box((.24,.02,.018),(x,.435,1.58+k*.06),dk,None,.002,1)
    ground(plain('d9d2c0',.2),20); area((-1.5,-2.5,3),(0,0,1),2,75,(1,.96,.88)); area((2,-1.5,2.4),(0,0,1),1.5,20,(.9,.95,1))
    c=REDCAP(pos=(0,.17,0)); b=bucket((0,0,0),c.body); b.rotation_euler=(R(8),0,0); L=point((-2,-1.2,1.2),45,(.1,.45,1),.3); cm=camera(50,4)
    def up(t,fr):
        s=math.sin(t*46)*.9; c.root.location.x=s*.004; c.pose(armL=(34,20),armR=(34,20),elbL=52,elbR=52,head=(4,s*1.3,mix(16,-16,ss(.1,1.1,t))),lean=-3); b.location=(0,-.36,.10+s*.002)
        c.face('red_shock' if t<.45 else 'red_scared'); L.location.x=mix(-1.9,1.9,ss(0,1.2,t)); k=ss(0,.22,t); cam(cm,(0,mix(-2.5,-1.95,k)-t*.05,1.12),(0,.1,mix(.90,.96,k)),(0,0,1))
        return [('sweat',*P(V(c.head)+Vector((x,-.2,.40)),cm),t*1.5+o) for x,o in ((-.27,0),(.27,.5))]
    return up

def street(snow=False,n=None):
    asp=plain('55575c',.9,.12); side=mat_brick('b9b6ae','aeaba3','85827b',mode='xy',w=1.2,h=1.4,off=0,ms=.012,bump=.2); H=[]
    kinds=['stone','brick','cream','stone','brick']
    for i,x in enumerate((-13.4,-6.7,0,6.7,13.4)): H.append(House(x,10.6,w=5.4,d=5,kind=kinds[i],snow=snow))
    return asp,side,H
def s03():
    day(-40,50,3.0); asp,side,H=street(); ground(mat_grass(),70,-.03); box((60,3.6,.04),(0,1.7,-.01),asp,None,.001,1); box((60,1.4,.14),(0,4.4,.0),side,None,.02,2); box((60,.16,.16),(0,3.62,.0),plain('c9c6bd',.8),None,.02,2)
    for i in range(12): box((1.1,.09,.012),(-11+i*2.1,1.7,.016),plain('f0c32e',.7),None,.002,1)
    grass(-6,6,5.1,8.1,-.02); box((1.3,3,.05),(0,6.5,0),side,None,.01,1); fence(-5,-.9,5.35); fence(.9,5,5.35); tree(-3.3,7,4.2,3); tree(3.6,7.2,4.6,8); pine(8,8.5,6)
    rnd=random.Random(1)
    for i in range(26): x=rnd.choice((-1,1))*rnd.uniform(1.1,4.5); sup(.06,.06,.06,loc=(x,5.6+rnd.uniform(0,.3),.18+rnd.uniform(0,.12)),mat=plain(rnd.choice(('e8486a','f6d13c','ffffff','b46ae0')),.6),nu=10,nv=6); 
    for x in (-4,-3,-2,-1.3,1.4,2.2,3.1,4.1): blob(.2,(x,5.75,.1),plain('47802c',.85,.45),int(x*3),sub=3)
    k=GREEN(pos=(-.62,4.25,.07),face='kid_hope'); f=Flame('blue',k.head,(0,0,k.top),h=.38,power=4); p=PARENT(); g=GIRL(face='girl_look'); cm=camera(34,8)
    def up(t,fr):
        q=ss(.55,.95,t); w=math.sin(t*15)*(1-q); k.pose(armR=(mix(160,6,q),mix(8,0,q)),elbR=mix(18+w*24,6,q),armL=(4,0),head=(mix(-2,12,q),0,10),abR=mix(12,4,q)); k.face('kid_hope' if t<.7 else 'kid_sad')
        y=mix(3.0,.55,t/1.55); x=mix(.12,.62,t/1.55); p.root.location=(x+.22,y,.02); p.root.rotation_euler=(0,0,R(14)); p.walk(t,4.2,40,armL=(8,6),elbL=6,lean=8,head=(-4,0,-6)); p.face('parent2' if t<.6 else 'parent')
        g.root.location=(x-.36,y+.16,.02); g.root.rotation_euler=(0,0,R(14)); g.walk(t+.1,5,38,armR=(28,-6),elbR=8,abR=22,armL=(80,-10),elbL=60+20*math.sin(t*14),head=(0,0,-55*ss(.2,.6,t)))
        cam(cm,(mix(-.15,.1,t/1.55),-2.35,1.18),(mix(-.02,.12,t/1.55),3.2,.92),(0,3.0,1)); f.set(fr,cm,1,.08*math.sin(t*5)); return []
    return up

def courtyard(far=True):
    day(-35,52,2.9); ground(mat_grass(),70)
    if far:
        b=mat_brick('b0604a','97503c','d8cdbd',w=.42,h=.15); box((26,2,6),(0,13,3),b,None,.02,1); tr=plain('f4f1ea',.5); gl=plain('5d8fb8',.08,spec=.8)
        for i in range(9):
            for z in (1.6,4.3): box((1.7,.12,1.6),(-10.4+i*2.6,11.98,z),tr,None,.01,1); box((1.5,.14,1.4),(-10.4+i*2.6,11.96,z),gl,None,.005,1); box((.06,.18,1.4),(-10.4+i*2.6,11.95,z),tr,None,.003,1)
        box((26.4,2.4,.3),(0,13,6.1),tr,None,.03,2); tree(-4.2,9,5,1); tree(4.8,8.6,5.4,5); tree(-8,8,5,9)
        for i in range(12): blob(.5,(-7+i*1.25,11.4,.3),plain('47802c',.85,.45),i,sub=3)
def seated(c,x,y,yaw=0,z=0): c.root.location=(x,y,.40-c.lh*c.sc+z); c.root.rotation_euler=(0,0,R(yaw))
def s04():
    courtyard(); grass(-3.6,3.6,-1.6,6.0); table(0,0,0,L=2.3); 
    for x,y,a in ((-3.4,4.6,10),(3.3,5.2,-8),(0,7,4)): table(x,y,a)
    bg=[student(20+i,face='st_happy') for i in range(6)]
    for i,c in enumerate(bg): seated(c,[-3.9,-3.0,2.9,3.7,-.4,.5][i],[5.3,5.4,5.9,5.8,7.7,7.7][i],[0,0,0,0,0,0][i]); c.sit()
    k=GREEN(face='kid_hope'); f=Flame('blue',k.head,(0,0,k.top),h=.36,power=4); tr=tray((0,.18,.685)); cs=[(student(0,face='st_c'),-.52,.72),(student(3,face='st_c'),.52,.72),(student(6,face='st_c'),-.98,.72),(student(1,face='st_c'),.98,.72)]; ts=[tray((x,.2,.685)) for c,x,y in cs]; cm=camera(35,6)
    def up(t,fr):
        d=ss(0,.35,t); k.root.location=(0,mix(.80,.72,d),mix(.12,.40-k.lh,d)); dn=ss(.75,1.2,t)
        k.pose(legL=88*d,legR=88*d,armL=(mix(30,38,d),12),armR=(mix(30,38,d),12),elbL=40,elbR=40,head=(mix(-2,20,dn),0,mix(0,8*math.sin(t*9)*(1-dn),1))); k.face('kid_hope' if t<.55 else 'kid_drop' if t<.95 else 'kid_down')
        for i,(c,x,y) in enumerate(cs):
            s=-1 if x<0 else 1; u=ss(.38,.62,t); m=max(0,t-.62)*2.0; c.face('st_c' if t<.36 else ['st_a','st_d','st_b','st_a'][i]); px=x+s*m
            c.root.location=(px,mix(y,1.05,u),mix(.40-c.lh,.0,u)+.03*abs(math.sin(m*9))); c.root.rotation_euler=(0,0,R(s*70*ss(.6,.8,t))); w=math.sin(m*9)*30*ss(.6,.75,t)
            c.pose(legL=88*(1-u)+w,legR=88*(1-u)-w,armL=(46,10),armR=(46,10),elbL=42,elbR=42,head=(0,0,-s*45*ss(.36,.5,t)*(1-.0)))
            ts[i].location=(px,mix(.2,.62,u),mix(.685,.80,u)) if u<1 else (px+s*.26,1.02,.80)
        cam(cm,(0,-3.0,1.42),(0,.6,mix(.80,.84,t)),(0,.6,1)); f.set(fr,cm,mix(1,.8,dn),.06*math.sin(t*5)); return []
    return up
def s05():
    courtyard(); grass(-5.2,5.2,-3.2,8.2); table(0,0,0,L=2.3); T=[(-2.25,3.0,8),(2.3,3.1,-8),(0,5.6,3),(-3.1,.2,-5),(3.2,.3,6)]
    k=GREEN(face='kid_down'); f=Flame('blue',k.head,(0,0,k.top),h=.42,power=9); seated(k,.55,.72); tray((.55,.2,.685)); bucket((.0,.2,.683),None,.95); ch=[]
    n=0
    for x,y,a in T:
        table(x,y,a)
        for j,(dx,dy,yw) in enumerate(((-.6,.72,0),(0,.72,0),(.6,.72,0),(-.35,-.72,180),(.35,-.72,180))):
            c=student(40+n,face='st_happy'); n+=1; seated(c,x+dx,y+dy,yw); ch.append((c,n)); 
    cm=camera(31)
    def up(t,fr):
        k.sit(armL=(34,14),armR=(34,14),elbL=44,elbR=44,head=(6+2*math.sin(t*3),0,-8),lean=4)
        for c,i in ch: c.sit(armL=(40+14*math.sin(t*7+i),10),armR=(40+14*math.sin(t*6+i*2),10),elbL=50,elbR=60,head=(4*math.sin(t*8+i),0,16*math.sin(i*2.3+t*2)))
        q=t/1.7; cam(cm,(0,mix(-3.0,-4.3,q),mix(3.7,5.3,q)),(.12,mix(.55,.9,q),.55)); f.set(fr,cm,1,.05*math.sin(t*4)); return []
    return up
def s06():
    courtyard(); grass(-3,3,.6,6); table(0,0,0,L=2.4); tree(-1.8,6,4,2)
    k=GREEN(face='kid_down'); f=Flame('blue',k.head,(0,0,k.top),h=.34,power=5); k.root.location=(0,.62,.50-k.lh); b=bucket((0,-.02,.683),None,.92); L=point((0,-.05,1.02),.35,(.1,.5,1),.05); cm=camera(50,3.4)
    def up(t,fr):
        q=ss(0,.6,t); k.sit(lean=mix(4,11,q),armL=(44,2),armR=(44,2),elbL=22,elbR=22,abL=12,abR=12,head=(mix(0,3,q),0,2*math.sin(t*2.2))); k.face('kid_down' if t<.45 else 'kid_cry' if t<.8 else 'kid_cry2' if t<.95 else 'kid_cry')
        cam(cm,(.0,-1.98+t*.05,1.22),(0,.2,1.12),(0,.25,1.2)); f.set(fr,cm,.95,.05*math.sin(t*4)); o=[]
        a=P(V(k.head)+Vector((.085,-.33,.10)),cm); w=P((.03,-.05,.875),cm); 
        if .95<=t<1.22: u=((t-.95)/.27)**2; o.append(('tear',mix(a[0],w[0],u),mix(a[1],w[1],u),a[2],0))
        if t>=1.22: o.append(('ripple',w[0],w[1],w[2],(t-1.22)/.68))
        return o
    return up

def town(lit,xs=(-6.4,0,6.4)):
    asp,side,H=street(True); snowground(.16); 
    for i in range(3): H.append(House(-10.5,-1+i*7.4,w=5,d=4.6,kind=['brick','cream','stone'][i],snow=True,yaw=90)) if False else None
    H=[h for h in H if h]; fence(-9,-1,6.4,.1,True); fence(1,9,6.4,.1,True)
    for x,y,h in ((-3.4,7.6,5.6),(3.5,7.8,6.2),(-10,7.4,6),(10,7.4,6),(-6.7,16,8),(3,17,9),(9,16,8)): pine(x,y,h,True)
    return H
def lampposts(xs,y,z=0):
    r=[]
    for x in xs:
        dk=plain('23262b',.4); cyl(.045,2.7,(x,y,1.35+z),dk); m=newmat('lamp','fff0c8',emit='ffc36a',es=6); sup(.14,.14,.17,.8,.6,(x,y,2.82+z),m,nu=16,nv=10); cyl(.18,.08,(x,y,3.02+z),dk,r2=.05); sup(.17,.17,.07,loc=(x,y,3.08+z),mat=mat_snow(),nu=14,nv=8); r.append((m,point((x,y-.25,2.7+z),55,(1,.68,.3),.15)))
    return r
WARM=(1,.56,.18); BLUE=(.05,.36,1.)
def s07(off=False):
    night(.13,.5); H=town(True); L=lampposts((-2.3,2.5),4.6); cm=camera(28 if not off else 34); pines=[o for o in D.objects if o.name.startswith('pine')]; pl=[point((h.e.location.x+sx*1.75,7.3,1.4),26,WARM,.4) for h in H[1:4] for sx in (-1,1)]
    def up(t,fr):
        for i,h in enumerate(H):
            on=1.
            if off:
                t0=.14+.13*abs(i-2)*1.4+(.05 if i>2 else 0); u=t-t0; on=1 if u<0 else (0 if u<.05 else .8 if u<.10 else 0 if u<.15 else .45 if u<.19 else 0)
            h.glow(WARM,2.6*on); 
            if 1<=i<=3:
                for l in pl[(i-1)*2:(i-1)*2+2]: l.data.energy=26*on
        for i,(m,l) in enumerate(L):
            on=1.
            if off: u=t-(.10+.26*i); on=1 if u<0 else (0 if u<.05 else .7 if u<.1 else 0)
            NT(m).b.inputs['Emission Strength'].default_value=6*on; l.data.energy=55*on
        for i,p in enumerate(pines): p.rotation_euler=(0,R(7+3.5*math.sin(t*5+i)),0)
        if not off: cam(cm,(-1.2+.25*t,-3.6+.3*t,1.75),(.15,8,2.3),shake=.02,t=t)
        else: cam(cm,(1.0,-2.6,1.9),(-.3,8,2.25),shake=.014,t=t)
        return []
    return up
def s08(): return s07(True)

def room(art):
    ground(mat_wood('8b5a35','5b371d',0,.8),20); st=mat_stone(['5d554d','4a433c','6e655b','3b3631'],3.4,'26221f','dark'); w=plain('b59b78',.85,.05); wd=mat_wood('5a3820','35200f',0)
    box((12,.2,5),(0,2.3,2.5),w,None,.001,1); box((2.7,.6,5),(0,2.1,2.5),st,None,.03,2); box((3.1,.55,.18),(0,1.72,1.52),wd,None,.03,2)
    for sg in (-1,1): box((.16,.35,.28),(sg*1.1,1.72,1.30),wd,None,.02,2); box((.42,.42,1.12),(sg*.78,1.68,.56),st,None,.04,2)
    box((1.98,.42,.28),(0,1.68,1.14),st,None,.04,2); box((2.6,.8,.12),(0,1.5,.06),st,None,.03,2); box((1.2,.1,1.0),(0,1.9,.6),plain('0c0b0b',.95),None,.001,1)
    for i,(x,z,a) in enumerate(((-.16,.2,8),(.14,.2,-6),(0,.32,15),(-.05,.25,-20))): cyl(.065,.62,(x,1.62+.05*(i%2),z),mat_wood('7a5233','3a2413',2,3),None,rot=(0,90,a))
    r=box((3.4,2.5,.02),(0,.1,.012),mat_tex('rug','xy',1/3.4,1/2.5),None,.004,1); 
    for x,h in ((-1.2,.22),(-1.02,.15),(1.15,.2)): cyl(.05,h,(x,1.68,1.61+h/2),plain('f1e8d4',.5))
    fm=mat_wood('6d4526','40260f',2); box((.62,.06,.78),(0,1.76,2.15),fm,None,.02,2); box((.5,.07,.66),(0,1.75,2.15),mat_tex(art,'xz',2.0,1/.66),None,.004,1)
def s09():
    world('16264a','2a4575',.22); room('art1'); area((-3,-1,2.6),(0,0,1),2.2,150,(.42,.58,1)); area((2.5,-1.8,1.6),(0,0,1.2),1.2,48,(.6,.72,1)); box((1.3,.8,.5),(0,.62,.25),plain('6e3a34',.9,.1),None,.12,5); box((1.5,.3,1.1),(0,1.0,.55),plain('6e3a34',.9,.1),None,.12,5)
    c=ORANGE(face='og_mad',pos=(0,.30,-.12)); bl=mat_knit('8f97a6'); 
    for sg in (-1,1): box((.34,.46,.70),(sg*.30,-.02,.21),bl,c.body,.11,6,rot=(0,sg*6,sg*-6)); 
    box((.80,.20,.74),(0,.17,.24),bl,c.body,.09,6); torus(.24,.075,(0,.02,.52),bl,c.body)
    f=Flame('orange',c.head,(0,0,c.hc+.19),h=.17,power=7); cm=camera(45,4)
    def up(t,fr):
        a=ss(0,.3,t); push=t<1.0; s=math.sin(t*52); amp=1.1 if push else 2.0*ss(1.25,1.5,t)
        c.sit(head=(mix(0,9,a) if push else mix(9,-7,ss(1.0,1.2,t))+7*ss(1.35,1.5,t),s*amp,0),armL=(10,0),armR=(10,0)); c.root.location.x=s*.0035*amp; c.face('og_mad2' if t<.25 else 'og_mad' if push else 'og_huh' if t<1.42 else 'og_cold')
        k=0 if t<.62 else (ss(.62,.72,t)*(1+.25*math.sin(t*40)))*(1-ss(.98,1.12,t)); cam(cm,(0,mix(-2.05,-1.85,t/2.15),1.36),(0,.2,mix(1.32,1.34,a)),(0,.05,1.3)); f.set(fr,cm,max(.001,k),.2*math.sin(t*30)); o=[]
        h=P(V(c.head)+Vector((0,0,c.hc+.24)),cm)
        if t>1.02: o.append(('smoke',h[0],h[1],h[2],(t-1.02)/1.1))
        for t0 in (.1,1.45,1.85):
            if t0<t<t0+.55: m=P(V(c.head)+Vector((0,-.3,.10)),cm); o.append(('breath',m[0],m[1],m[2],(t-t0)/.55))
        return o
    return up
def s10():
    night(.14,.6); area((1.6,-1.6,2.6),(0,2,1),2,90,(.5,.65,1)); snowground(.16,7); wall=mat_stone(['a89f90','8d8478','bdb3a2','7d766c']); wood=mat_wood('5b4030','3c291d',2)
    for sg in (-1,1): box((3.0,.3,5),(sg*2.05,3.5,2.5),wall,None,.02,1); box((.14,.4,2.3),(sg*.60,3.45,1.15),wood,None,.02,2)
    box((1.4,.3,3),(0,3.5,3.75),wall,None,.02,1); box((1.5,.42,.16),(0,3.42,2.28),wood,None,.02,2); box((1.9,.8,.12),(0,3.1,2.62),wood,None,.02,1,rot=(18,0,0)); box((1.9,.82,.13),(0,3.08,2.73),mat_snow(),None,.06,4,rot=(18,0,0)); box((4,.1,6),(0,5.6,2.4),plain('4a3c34',.9),None,.001,1); fill(.35,(.55,.7,1)); ground(mat_wood('8b5a35','5b371d',0,.8),3,.11,(0,5))
    d=empty('d',None,(-.52,3.42,.1)); box((1.0,.07,2.1),(.5,0,1.05),mat_wood('7a3f22','5a2c16',2),d,.02,2); sup(.04,.04,.04,loc=(.88,-.07,1),mat=plain('d8b04a',.3,metal=.9),parent=d,nu=12,nv=8)
    for x in (-1.75,1.8):
        box((1.0,.1,1.2),(x,3.33,1.6),plain('d6dbe6',.5),None,.01,1); box((.84,.12,1.04),(x,3.32,1.6),plain('0f1a2c',.1),None,.004,1); box((.05,.14,1.04),(x,3.31,1.6),plain('d6dbe6',.5),None,.003,1); box((1.1,.24,.12),(x,3.28,1.0),mat_snow(),None,.05,4)
    pine(-2.6,1.6,4.6,True); pine(2.7,2.0,5,True)
    k=GREEN(face='kid_scared'); f=Flame('blue',k.head,(0,0,k.top),h=.40,power=55); cm=camera(30,5); 
    for x,y,z,r in ((-.1,-.02,.2,.09),(.12,.03,.18,.07)): sup(r,r*.9,.03,loc=(x,y,k.hc+z),mat=mat_snow(),parent=k.head,nu=12,nv=8)
    def up(t,fr):
        d.rotation_euler=(0,0,R(mix(-8,-112,ss(0,.28,t)))); y=mix(4.1,1.05,ss(.05,2.6,t)*1.12); br=ss(1.0,1.3,t); k.root.location=(0,y,mix(.10,-.02,ss(3.9,3.2,-y+7.1) if False else ss(0,.8,t)))
        k.walk(t,2.3,30,lean=mix(16,6,br),head=(mix(8,-10,br),0,mix(9,0,br)),armL=(mix(70,-14*math.sin(t*7),br),mix(28,0,br)),elbL=mix(70,24,br),armR=(mix(40,14*math.sin(t*7),br),mix(20,0,br)),elbR=mix(75,24,br)); k.face('kid_scared' if t<.98 else 'kid_blink' if t<1.12 else 'kid_brave')
        g=mix(.85,1.55,ss(1.1,1.55,t)); cam(cm,(.22,y-2.35+.15*t,mix(.52,.42,t/2.15)),(0,y,mix(.92,1.02,br)),(0,y-.2,1),shake=.008,t=t); f.set(fr,cm,g*(1+.05*math.sin(t*20)),mix(-.75,-.12,br)+.12*math.sin(t*14),mix(28,85,br))
        o=[]
        if 1.1<t<1.6: q=P(V(k.head)+Vector((0,0,.7)),cm); o.append(('spark',q[0],q[1],q[2],(t-1.1)/.5))
        return o
    return up
def s11():
    fill(.3,(.6,.72,1)); world('16264a','2a4575',.25); room('art2'); area((-3,-1.5,2.8),(0,0,.8),2.2,95,(.45,.6,1)); area((1.5,-2.6,2.),(0,.6,.7),1.5,45,(.65,.75,1))
    k=GREEN(face='kid_blink',pos=(-.60,.62,0),yaw=72); f=Flame('blue',k.head,(0,0,k.top),h=.36,power=10); F=[Flame('blue',None,(x,1.50+dy,.24),h=h,strength=2.4,power=p) for x,dy,h,p in ((0,0,.86,70),(-.25,.05,.60,0),(.26,.05,.64,0))]
    g=GRANDMA(pos=(.86,.30,0),yaw=-158+360); q=GIRL(pos=(.42,.08,0),yaw=-168+360,face='girl_cold'); bl=mat_knit('c9566a'); g.root.location.z=-.24; Q=empty('q',None,(.66,.05,.0)); 
    g.root.rotation_euler=(0,0,R(-62)); g.root.location=(.80,.80,-.20); q.root.rotation_euler=(0,0,R(-40)); q.root.location=(.40,.02,.10-q.lh*.88)
    box((.60,.16,.62),(0,.19,.20),bl,g.body,.07,5); box((.62,.15,.5),(0,.18,.2),bl,q.body,.06,5); cm=camera(29,7)
    def up(t,fr):
        a=ss(0,.28,t); on=ss(.32,.55,t); pop=1+.35*math.sin(math.pi*min(1,max(0,(t-.32)/.4))); k.pose(lean=22*a-6*ss(.6,1,t),head=(24*a-22*ss(.6,1.,t),0,-26*ss(.6,.95,t)),armL=(-14,0),armR=(-14,0)); k.face('kid_blink' if t<.62 else 'kid_hope')
        sh=math.sin(t*50)*(1-on); g.pose(armL=(42,18),armR=(42,18),elbL=70-20*on,elbR=70-20*on,head=(0,sh*1.5,0)); q.sit(armL=(42+22*on,18-14*on),armR=(42+22*on,18-14*on),elbL=70-30*on,elbR=70-30*on,head=(-4*on,sh*2,0)); g.face('gran_cold' if on<.4 else 'gran_wow'); q.face('girl_cold' if on<.4 else 'girl_wow')
        cam(cm,(.10,-2.55+.12*t,1.12),(.08,1.0,.80),(0,.8,.9)); f.set(fr,cm,1,.1*math.sin(t*5))
        for i,x in enumerate(F): x.set(fr+i*9,cm,max(.001,on*pop),.05*math.sin(t*6+i))
        o=[]; p=P((0,1.35,.55),cm)
        if .30<t<.85: o.append(('poof',p[0],p[1],p[2],(t-.30)/.55))
        if t>.45: o.append(('spark',p[0],p[1]-.03,p[2],(t-.45)/.85))
        return o
    return up
def s12():
    night(.15,.6); snowground(.12,3,30,34); H=[]; rnd=random.Random(4); K=['stone','brick','cream']
    for r in range(4):
        for sg in (-1,1): H.append(House(sg*5.6,2+r*7.2,w=5,d=4.4,kind=K[(r+(sg>0))%3],snow=True,yaw=-sg*48)); 
    for sg in (-1,1): H.append(House(sg*13.5,6+(sg>0)*3,w=5,d=4.4,kind='brick',snow=True,yaw=-sg*40)); H.append(House(sg*13,16,w=5,d=4.4,kind='cream',snow=True,yaw=-sg*40))
    for x,y,h in ((-3.6,5.6,4.2),(3.7,5.7,4.4),(-3.8,13,4.6),(3.6,20,4.6),(-9.5,3,5.4),(9.6,4,5.6),(9.4,12,6),(-9.6,12,6),(-4,29,6),(4,30,6),(0,34,7)): pine(x,y,h,True)
    k=GREEN(face='kid_brave',scale=1.15); f=Flame('blue',k.head,(0,0,k.top),h=.75,power=160); cm=camera(30); lt=[]
    for h in H: 
        y=h.e.location.y; x=h.e.location.x; lt.append(point((x*.50,y-2.3,1.3),0,(.08,.42,1),.4))
    lt=lt
    def up(t,fr):
        y=mix(5.5,8.6,t/1.3); k.root.location=(0,y,.05); k.root.rotation_euler=(0,0,R(180)); k.walk(t,2.6,32); o=[]
        for i,h in enumerate(H):
            t0=.06+.13*i if i<8 else .75+.12*(i-8); u=t-t0; on=0 if u<0 else 1+.9*math.exp(-u*9); h.glow(BLUE,3.4*on); lt[i].data.energy=(60 if i<8 else 0)*on
            if on and i<8: c=h.e.matrix_world@Vector(h.chim); p=P(c,cm); o.append(('chim',p[0],p[1],p[2],u))
        q=t/1.3; cam(cm,(mix(.4,0,q),mix(-6.0,-8.5,q),mix(6.2,7.8,q)),(0,mix(10,11,q),.6)); f.set(fr,cm,1,.08*math.sin(t*6)); return o
    return up
