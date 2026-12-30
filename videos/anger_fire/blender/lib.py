"""Blocky-avatar kit for Blender Cycles: materials, characters, houses, props. All poses are set per frame from Python."""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix, Euler
TEX=os.environ['TEX']; R=math.radians
D=bpy.data
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); IMGS.clear(); MESH.clear()
MATS={}; IMGS={}; MESH={}
def img(n):
    if n not in IMGS: IMGS[n]=D.images.load(f'{TEX}/{n}.png')
    return IMGS[n]
# ---------- materials ----------
class NT:
    def __init__(s,m): s.t=m.node_tree; s.n=s.t.nodes; s.b=next(x for x in s.n if x.type=='BSDF_PRINCIPLED')
    def add(s,t,**k):
        x=s.n.new('ShaderNode'+t)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def link(s,a,b): s.t.links.new(a,b)
    def math(s,op,a,b=None):
        x=s.add('Math',operation=op)
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: s.link(v,x.inputs[i])
        return x.outputs[0]
    def bump(s,h,st=.3,dist=.02):
        x=s.add('Bump'); x.inputs['Strength'].default_value=st; x.inputs['Distance'].default_value=dist; s.link(h,x.inputs['Height']); s.link(x.outputs[0],s.b.inputs['Normal'])
    def ramp(s,f,stops,interp='LINEAR'):
        x=s.add('ValToRGB'); e=x.color_ramp.elements; x.color_ramp.interpolation=interp
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=(*lin(c),1)
        s.link(f,x.inputs[0]); return x.outputs[0]
def lin(c):
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in (0,2,4)]
    return [((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in c]
def newmat(name,col='ffffff',rough=.55,spec=.4,emit=None,es=1,metal=0,alpha=None):
    m=D.materials.new(name); m.use_nodes=True; b=NT(m).b
    b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*lin(emit),1); b.inputs['Emission Strength'].default_value=es
    return m
def plain(col,rough=.55,noise=.0,**k):
    key=('p',col,rough,noise,tuple(k.items()))
    if key in MATS: return MATS[key]
    m=newmat('p'+col,col,rough,**k)
    if noise:
        n=NT(m); tc=n.add('TexCoord'); no=n.add('TexNoise'); no.inputs['Scale'].default_value=7; no.inputs['Detail'].default_value=5; n.link(tc.outputs['Object'],no.inputs['Vector'])
        c=lin(col); a=[max(0,v*(1-noise)) for v in c]; b=[min(1,v*(1+noise)) for v in c]
        x=n.add('ValToRGB'); x.color_ramp.elements[0].position=.3; x.color_ramp.elements[1].position=.7; x.color_ramp.elements[0].color=(*a,1); x.color_ramp.elements[1].color=(*b,1)
        n.link(no.outputs[0],x.inputs[0]); n.link(x.outputs[0],n.b.inputs['Base Color']); n.bump(no.outputs[0],.15,.02)
    MATS[key]=m; return m
def objvec(n,mode='xz',sx=1,sz=1,ox=0,oz=0):
    tc=n.add('TexCoord'); s=n.add('SeparateXYZ'); n.link(tc.outputs['Object'],s.inputs[0]); c=n.add('CombineXYZ')
    a=s.outputs[0]
    if mode=='wall': a=n.math('ADD',s.outputs[0],s.outputs[1])
    n.link(n.math('ADD',n.math('MULTIPLY',a,sx),ox),c.inputs[0]); n.link(n.math('ADD',n.math('MULTIPLY',s.outputs[1] if mode=='xy' else s.outputs[2],sz),oz),c.inputs[1]); return c.outputs[0],s
def mat_tex(name,mode='xz',sx=1,sz=1,rough=.85,bump=0):
    key=('t',name,mode,sx,sz)
    if key in MATS: return MATS[key]
    m=newmat('t'+name,rough=rough); n=NT(m); v,_=objvec(n,mode,sx,sz,.5,.5); t=n.add('TexImage',image=img(name)); n.link(v,t.inputs[0]); n.link(t.outputs[0],n.b.inputs['Base Color']); MATS[key]=m; return m
def mat_knit(col):
    key=('k',col)
    if key in MATS: return MATS[key]
    m=newmat('knit',col,.85,.15); n=NT(m); v,_=objvec(n,'wall',2.2,2.2); t=n.add('TexImage',image=img('knit')); n.link(v,t.inputs[0]); n.bump(t.outputs[0],.55,.012)
    c=lin(col); x=n.add('ValToRGB'); x.color_ramp.elements[0].color=(*[v*.62 for v in c],1); x.color_ramp.elements[1].color=(*[min(1,v*1.08) for v in c],1); x.color_ramp.elements[1].position=.6; n.link(t.outputs[0],x.inputs[0]); n.link(x.outputs[0],n.b.inputs['Base Color']); MATS[key]=m; return m
def mat_stripes(a,b,k=9.,ph=0):
    key=('s',a,b,k)
    if key in MATS: return MATS[key]
    m=newmat('stripe'); n=NT(m); tc=n.add('TexCoord'); s=n.add('SeparateXYZ'); n.link(tc.outputs['Object'],s.inputs[0]); f=n.math('FRACT',n.math('ADD',n.math('MULTIPLY',s.outputs[2],k),20.25))
    n.link(n.ramp(f,[(0,a),(.5,b)],'CONSTANT'),n.b.inputs['Base Color']); MATS[key]=m; return m
def mat_stone(cols,scale=3.2,mortar='6d665c',key='stone'):
    k=('st',key,tuple(cols),scale)
    if k in MATS: return MATS[k]
    m=newmat('stone',rough=.85,spec=.2); n=NT(m); tc=n.add('TexCoord'); mp=n.add('Mapping'); mp.inputs['Scale'].default_value=(1,1,1.7); n.link(tc.outputs['Object'],mp.inputs[0])
    vs=[]
    for f in ('F1','DISTANCE_TO_EDGE'):
        v=n.add('TexVoronoi',feature=f); v.inputs['Scale'].default_value=scale; v.inputs['Randomness'].default_value=.85; n.link(mp.outputs[0],v.inputs['Vector']); vs.append(v)
    sp=n.add('SeparateColor'); n.link(vs[0].outputs['Color'],sp.inputs[0]); c=n.ramp(sp.outputs[0],[(i/max(1,len(cols)-1),q) for i,q in enumerate(cols)])
    e=n.ramp(vs[1].outputs['Distance'],[(.02,'000000'),(.06,'ffffff')]); mx=n.add('Mix',data_type='RGBA'); n.link(e,mx.inputs[0]); mx.inputs[6].default_value=(*lin(mortar),1); n.link(c,mx.inputs[7]); n.link(mx.outputs[2],n.b.inputs['Base Color'])
    n.bump(e,.7,.04); MATS[k]=m; return m
def mat_brick(a,b,mortar,scale=1,mode='wall',w=.3,h=.12,rough=.8,off=.5,ms=.008,bump=.5):
    k=('b',a,b,mortar,scale,mode,w,h)
    if k in MATS: return MATS[k]
    m=newmat('brick',rough=rough,spec=.25); n=NT(m); v,_=objvec(n,mode,1,1,50,50); t=n.add('TexBrick',offset=off); n.link(v,t.inputs[0])
    for q,c in (('Color1',a),('Color2',b),('Mortar',mortar)): t.inputs[q].default_value=(*lin(c),1)
    t.inputs['Scale'].default_value=scale; t.inputs['Brick Width'].default_value=w; t.inputs['Row Height'].default_value=h; t.inputs['Mortar Size'].default_value=ms; n.link(t.outputs[0],n.b.inputs['Base Color'])
    inv=n.math('SUBTRACT',1,t.outputs[1]); n.bump(inv,bump,.02); MATS[k]=m; return m
def mat_wood(a='8a5a33',b='5e3a1e',axis=0,sc=1,rough=.55):
    k=('w',a,b,axis,sc)
    if k in MATS: return MATS[k]
    m=newmat('wood',rough=rough); n=NT(m); tc=n.add('TexCoord'); mp=n.add('Mapping'); s=[14*sc]*3; s[axis]=1.1*sc; mp.inputs['Scale'].default_value=s; n.link(tc.outputs['Object'],mp.inputs[0]); no=n.add('TexNoise'); no.inputs['Scale'].default_value=1.6; no.inputs['Detail'].default_value=6; no.inputs['Distortion'].default_value=.6; n.link(mp.outputs[0],no.inputs[0])
    n.link(n.ramp(no.outputs[0],[(.32,b),(.68,a)]),n.b.inputs['Base Color']); n.bump(no.outputs[0],.12,.01); MATS[k]=m; return m
def mat_snow():
    if 'snow' in MATS: return MATS['snow']
    m=newmat('snow','f1f6ff',.75,.3); n=NT(m); tc=n.add('TexCoord'); no=n.add('TexNoise'); no.inputs['Scale'].default_value=9; no.inputs['Detail'].default_value=6; n.link(tc.outputs['Object'],no.inputs[0]); n.bump(no.outputs[0],.25,.05); MATS['snow']=m; return m
# ---------- meshes ----------
def link(o,parent=None,loc=None,rot=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    if loc is not None: o.location=loc
    if rot is not None: o.rotation_euler=[R(a) for a in rot]
    return o
def empty(name,parent=None,loc=(0,0,0)):
    o=D.objects.new(name,None); return link(o,parent,loc)
def mesh_from(bm,name,smooth=True):
    me=D.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return me
def box(size,loc,mat,parent=None,bev=.015,seg=3,rot=None,name='box'):
    key=('box',tuple(round(s,4) for s in size))
    if key not in MESH:
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        MESH[key]=mesh_from(bm,'box')
    o=D.objects.new(name,MESH[key]); link(o,parent,loc,rot)
    if mat:
        if not o.data.materials: o.data.materials.append(None)
        o.material_slots[0].link='OBJECT'; o.material_slots[0].material=mat
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(size)*.49); b.segments=seg; b.harden_normals=True; b.limit_method='NONE'
    return o
def sup(a,b,c,e1=1,e2=1,loc=(0,0,0),mat=None,parent=None,rot=None,nu=40,nv=20,vmin=-90,vmax=90,taper=None,name='sup'):
    """superellipsoid; e<1 = boxier"""
    f=lambda w,m:math.copysign(abs(w)**m,w); bm=bmesh.new(); rows=[]
    for j in range(nv+1):
        v=R(vmin+(vmax-vmin)*j/nv); row=[]
        for i in range(nu):
            u=2*math.pi*i/nu; p=Vector((a*f(math.cos(v),e1)*f(math.cos(u),e2),b*f(math.cos(v),e1)*f(math.sin(u),e2),c*f(math.sin(v),e1)))
            if taper: p=taper(p)
            row.append(bm.verts.new(p))
        rows.append(row)
    for j in range(nv):
        for i in range(nu): bm.faces.new((rows[j][i],rows[j][(i+1)%nu],rows[j+1][(i+1)%nu],rows[j+1][i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=D.objects.new(name,mesh_from(bm,'sup')); o.data.materials.append(mat); return link(o,parent,loc,rot)
def cyl(r,h,loc,mat,parent=None,rot=None,r2=None,n=28,name='cyl'):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h); me=mesh_from(bm,'cyl',False)
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    o=D.objects.new(name,me); me.materials.append(mat); return link(o,parent,loc,rot)
def torus(Rm,r,loc,mat,parent=None,rot=None,arc=360,n=32):
    bm=bmesh.new(); rows=[]; full=arc==360; k=n if full else n+1
    for i in range(k):
        a=R(arc)*i/n; rows.append([bm.verts.new(((Rm+r*math.cos(b))*math.cos(a),(Rm+r*math.cos(b))*math.sin(a),r*math.sin(b))) for b in [2*math.pi*j/10 for j in range(10)]])
    for i in range(n):
        for j in range(10): bm.faces.new((rows[i][j],rows[(i+1)%k][j],rows[(i+1)%k][(j+1)%10],rows[i][(j+1)%10]))
    o=D.objects.new('torus',mesh_from(bm,'torus')); o.data.materials.append(mat); return link(o,parent,loc,rot)
def prism(pts,depth,loc,mat,parent=None,rot=None):
    """extrude an xz outline along y"""
    bm=bmesh.new(); a=[bm.verts.new((x,-depth/2,z)) for x,z in pts]; b=[bm.verts.new((x,depth/2,z)) for x,z in pts]; n=len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); o=D.objects.new('prism',mesh_from(bm,'prism',False)); o.data.materials.append(mat); return link(o,parent,loc,rot)
# ---------- flame sprite ----------
class Flame:
    def __init__(s,kind,parent,loc,h=.34,strength=1.25,power=14):
        m=D.materials.new('flame_'+kind); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new
        s.tx=N('ShaderNodeTexImage'); s.tx.image=img(kind+'_00'); s.tx.extension='CLIP'; e=N('ShaderNodeEmission'); s.e=e; e.inputs[1].default_value=strength; tr=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); o=N('ShaderNodeOutputMaterial')
        t.links.new(s.tx.outputs[0],e.inputs[0]); t.links.new(s.tx.outputs[1],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
        me=D.meshes.new('fl'); w=h*2/3/2; me.from_pydata([(-w,0,0),(w,0,0),(w,0,h),(-w,0,h)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
        for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=q
        me.materials.append(m); s.kind=kind; s.o=link(D.objects.new('flame',me),parent,loc); s.o.visible_shadow=False; s.o.visible_diffuse=False
        l=D.lights.new('fl','POINT'); l.energy=power; l.shadow_soft_size=.12; l.color=(.12,.5,1) if kind=='blue' else (1,.42,.08); s.power=power; s.l=link(D.objects.new('fll',l),s.o,(0,0,h*.35))
    def set(s,f,cam,scale=1,lean=0,power=None):
        s.tx.image=img(f'{s.kind}_{int(f*1.15)%32:02d}'); s.o.scale=(scale,)*3; s.o.hide_render=scale<=.01; s.l.hide_render=scale<=.01
        s.l.data.energy=(s.power if power is None else power)*(.9+.1*math.sin(f*1.7)+.06*math.sin(f*2.9))
        bpy.context.view_layer.update(); p=s.o.matrix_world.translation; c=cam.matrix_world.translation; yaw=math.atan2(c.x-p.x,-(c.y-p.y))
        q=s.o.parent.matrix_world.to_quaternion().inverted() if s.o.parent else Euler((0,0,0)).to_quaternion(); s.o.rotation_mode='QUATERNION'; s.o.rotation_quaternion=q@Euler((0,0,yaw)).to_quaternion()@Euler((0,lean,0)).to_quaternion()
# ---------- characters ----------
class Char:
    def __init__(s,skin='f0c094',shirt='7ccb1c',pants='1c1c20',shoes='141416',face='st_c',kind='kid',hair=None,hat=None,sleeve=None,smat=None,skirt=None,socks=None,shorts=False,scale=1.,pos=(0,0,0),yaw=0):
        ad=kind=='adult'; s.tw,s.td,s.th=(.44,.25,.44) if not ad else (.50,.28,.55); s.lh=.42 if not ad else .62; s.hw=.43 if not ad else .42; s.hh=.40; s.ad=ad
        sm=smat or plain(shirt,.6,.07); sk=plain(skin,.5); pm=plain(pants,.75,.12); sh=plain(shoes,.3); sl=smat if (smat and sleeve is None) else (plain(sleeve,.6,.05) if sleeve else sm); s.mats=dict(skin=sk,shirt=sm)
        s.root=empty('root',None,pos); s.root.scale=(scale,)*3; s.root.rotation_euler=(0,0,R(yaw)); s.sc=scale
        s.hip=empty('hip',s.root,(0,0,s.lh)); s.body=empty('body',s.hip)
        box((s.tw,s.td,s.th),(0,0,s.th/2),sm,s.body,.035,4)
        s.head=empty('head',s.body,(0,0,s.th)); s.hc=.03+s.hh/2
        cyl(.085,.08,(0,0,.02),sk,s.head)
        s.hat_=hat[0] if hat else ''; s.fdz=.07 if hat else .03; s.hm,s.fn=s._headmat(skin,face); box((s.hw,s.hw*.92,s.hh),(0,0,s.hc),s.hm,s.head,.125,8)
        aw,sl_l,fo=.135,.20 if not ad else .25,.20 if not ad else .25
        s.arm={};s.elb={}
        for k,sg in (('L',-1),('R',1)):
            a=empty('arm'+k,s.body,(sg*(s.tw/2+aw/2+.008),0,s.th-.06)); box((aw,aw*1.25,sl_l),(0,0,-sl_l/2+.055),sl,a,.03,4); s.arm[k]=a
            e=empty('elb'+k,a,(0,0,-sl_l+.05)); long=sleeve is not None and kind=='adult'
            box((aw*.86,aw*1.02,fo),(0,0,-fo/2+.03),sl if long else sk,e,.03,4); box((aw*.94,aw*1.12,.12),(0,-.005,-fo-.02),sk,e,.04,4); s.elb[k]=e
        s.hand=-fo-.03
        s.leg={}; lw=s.tw/2-.008
        for k,sg in (('L',-1),('R',1)):
            l=empty('leg'+k,s.hip,(sg*(lw/2+.006),0,0)); s.leg[k]=l
            up=s.lh-.10; 
            if shorts:
                box((lw,s.td*.92,up*.55),(0,0,-up*.275),pm,l,.025); box((lw*.86,s.td*.8,up*.5),(0,0,-up*.75),sk,l,.03)
                if socks: box((lw*.89,s.td*.83,up*.22),(0,0,-up*.9),plain(socks,.7),l,.03)
            else: box((lw,s.td*.92,up+.02),(0,0,-up/2),pm,l,.03)
            box((lw*1.02,s.td*1.18,.12),(0,-.025,-s.lh+.06),sh,l,.045,4)
        if skirt:
            sup(s.tw*.66,s.td*.85,.13,.35,.55,(0,0,-.02),plain(skirt,.6,.05),s.hip,taper=lambda p:Vector((p.x*(1-.9*(p.z)),p.y*(1-.9*p.z),p.z)))
        if hair: getattr(s,'hair_'+hair[0])(*hair[1:])
        if hat: getattr(s,'hat_'+hat[0])(*hat[1:])
    def _headmat(s,skin,face):
        m=newmat('head',skin,.5); n=NT(m); f=1/(s.hw*.98); fz=1/(s.hh*1.02); v,sp=objvec(n,'xz',f*.9,fz*.9,.5,.5+s.fdz); t=n.add('TexImage',image=img('face_'+face)); t.extension='CLIP'; n.link(v,t.inputs[0])
        k=n.math('MULTIPLY',t.outputs[1],n.math('LESS_THAN',sp.outputs[1],-.02)); mx=n.add('Mix',data_type='RGBA'); n.link(k,mx.inputs[0]); mx.inputs[6].default_value=(*lin(skin),1); n.link(t.outputs[0],mx.inputs[7]); n.link(mx.outputs[2],n.b.inputs['Base Color']); return m,t
    def face(s,f): s.fn.image=img('face_'+f)
    # hats and hair
    def hat_alien(s):
        g=mat_knit('a9c93c'); g2=plain('a9c93c',.7,.06); h=s.head; z=s.hc+.07
        sup(s.hw*.57,s.hw*.55,.225,1,.8,(0,0,z+.035),g,h,vmin=0)
        br=sup(s.hw*.60,s.hw*.58,.058,.45,.62,(0,0,z+.035),g,h)
        for sg in (-1,1):
            box((.045,s.hw*.62,.27),(sg*(s.hw*.525),.03,z-.12),g,h,.02,3); cyl(.013,.10,(sg*(s.hw*.525),.0,z-.29),g2,h); sup(.02,.02,.03,1,1,(sg*(s.hw*.525),0,z-.345),g2,h,nu=12,nv=8)
            def ear(p,sg=sg):
                t=min(1,max(0,(p.z+.15)/.30)); w=(max(0,math.sin(math.pi*min(1,t*.92+.08)))**.7)*(1-.55*t); return Vector((p.x*(1.0)*w*1.25+sg*(t**1.3)*.10,p.y*w,p.z))
            sup(.085,.035,.15,.35,1,(sg*(s.hw*.60),.0,z+.12),g2,h,rot=(0,sg*28,0),taper=ear); 
            sup(.05,.02,.10,.35,1,(sg*(s.hw*.62),-.024,z+.115),plain('8fae30',.8),h,rot=(0,sg*28,0),taper=lambda p,sg=sg:Vector((p.x*(1-.5*(p.z/.1+1)/2)+sg*max(0,(p.z/.1+1)/2)**1.3*.05,p.y,p.z)))
        for x,zz,r in ((-.118,.140,.048),(0,.178,.052),(.118,.140,.048)):
            y=-math.sqrt(max(0,1-(x/(s.hw*.57))**2-((zz-.035)/.235)**2))*s.hw*.55; w=sup(r,.022,r*.95,1,1,(x,y-.004,z+zz),plain('fbfbf8',.25),h,rot=(-28,0,x*160),nu=24,nv=14)
            sup(r*.48,.012,r*.5,1,1,(0,-.017,-.004),plain('101010',.15),w,nu=18,nv=10); sup(r*.13,.006,r*.13,1,1,(-.010,-.028,.010),plain('ffffff',.3,emit='ffffff',es=.6),w,nu=10,nv=6)
        torus(.042,.0042,(0,-.224,z+.152),plain('1b2408',.5),h,rot=(90,-200,0),arc=140)
        cyl(.022,.075,(0,0,z+.285),g2,h,r2=.011); s.top=z+.315
        for x in (-1,1): box((.05,.24,.18),(x*(s.hw*.46),.04,s.hc+.02),plain('56331f',.7),h,.02)
        box((s.hw*.96,.06,.22),(0,s.hw*.45,s.hc-.02),plain('56331f',.7),h,.02)
    def hat_cap(s,col='d3202a',plainhair='1d1613'):
        m=plain(col,.6,.05); z=s.hc+.09; h=s.head; sup(s.hw*.55,s.hw*.54,.18,.9,.75,(0,0,z),m,h,vmin=0); sup(s.hw*.55,s.hw*.54,.03,.5,.75,(0,0,z),m,h); sup(s.hw*.5,.17,.018,.5,.8,(0,-s.hw*.62,z-.005),m,h,rot=(8,0,0)); sup(.022,.022,.012,1,1,(0,0,z+.18),m,h,nu=12,nv=8)
        box((s.hw*1.01,s.hw*.6,.18),(0,.07,s.hc+.02),plain(plainhair,.8),h,.06); s.top=z+.19
    def hair_shell(s,col,fr=.0):
        m=plain(col,.45,.12); h=s.head; sup(s.hw*.56,s.hw*.54,.17,.8,.7,(0,.012,s.hc+.10),m,h,vmin=-15); box((s.hw*1.06,s.hw*.6,.30),(0,.09,s.hc+.03),m,h,.09,5); s.top=s.hc+.27
    def hair_pig(s,col='f0c64e',bow='f277b4'):
        s.hair_shell(col); m=plain(col,.45,.12); b=plain(bow,.45); h=s.head
        for sg in (-1,1):
            sup(.075,.08,.075,1,1,(sg*.27,.05,s.hc+.10),m,h,nu=20,nv=12); sup(.075,.075,.17,1,1,(sg*.31,.05,s.hc-.05),m,h,rot=(0,sg*-14,0),nu=20,nv=14,taper=lambda p:Vector((p.x*(1+p.z*2),p.y*(1+p.z*2),p.z)))
            sup(.11,.05,.085,.7,1,(sg*.10,-.05,s.hc+.30),b,h,rot=(0,sg*-18,0),nu=20,nv=12,taper=lambda p,sg=sg:Vector((p.x,p.y,p.z*(.45+.55*(p.x*sg/.11+1)/2))))
        sup(.04,.045,.045,.8,.8,(0,-.06,s.hc+.285),b,h,nu=14,nv=10)
    def hair_bun(s,col): s.hair_shell(col); sup(.12,.11,.10,1,1,(0,.14,s.hc+.27),plain(col,.45,.12),s.head)
    def hair_curl(s,col):
        s.hair_shell(col); m=plain(col,.5,.1); rnd=random.Random(2)
        for i in range(16): a=i*2.4; r=.05+.012*i; sup(.07,.07,.06,1,1,(math.cos(a)*r,.03+math.sin(a)*r,s.hc+.27-.0006*i*i),m,s.head,nu=14,nv=8)
    def glasses(s,col='d9b13c'):
        for sg in (-1,1): torus(.068,.008,(sg*.083,-s.hw*.475,s.hc+.012),plain(col,.25,metal=.8),s.head,rot=(90,0,0))
        cyl(.007,.03,(0,-s.hw*.478,s.hc+.02),plain(col,.25,metal=.8),s.head,rot=(0,90,0))
    # posing (degrees)
    def pose(s,armL=(0,0),armR=(0,0),elbL=0,elbR=0,legL=0,legR=0,head=(0,0,0),lean=0,roll=0,twist=0,z=0,abL=4,abR=4):
        """arm=(swing forward, inward) ; elbow bend forward; leg swing forward"""
        s.arm['L'].rotation_euler=(R(-armL[0]),R(abL),R(armL[1])); s.arm['R'].rotation_euler=(R(-armR[0]),R(-abR),R(-armR[1])); s.elb['L'].rotation_euler=(R(-elbL),0,0); s.elb['R'].rotation_euler=(R(-elbR),0,0)
        s.leg['L'].rotation_euler=(R(-legL),0,0); s.leg['R'].rotation_euler=(R(-legR),0,0); s.head.rotation_euler=[R(a) for a in head]; s.body.rotation_euler=(R(lean),R(roll),R(twist)); s.hip.location.z=s.lh+z
    def walk(s,t,hz=1.9,amp=32,**k):
        w=math.sin(2*math.pi*hz*t/2)*1.; b=abs(math.cos(math.pi*hz*t))*.028; d=dict(armL=(-w*amp*.85,0),armR=(w*amp*.85,0),elbL=14,elbR=14,legL=w*amp,legR=-w*amp,z=b-.012,roll=w*2.2); d.update(k); s.pose(**d)
    def sit(s,**k): d=dict(legL=88,legR=88); d.update(k); s.pose(**d)
def student(i,**k):
    rnd=random.Random(i*7+1); sk=['f0c094','c98d5e','8d5a3a','f3cfa8'][i%4]; f=['st_a','st_b','st_d'][i%3]
    hr=[('shell','3a2417'),('bun','7a3b1c'),('curl','1b1412'),('shell','c98a3a'),('bun','2a1c33')][i%5]
    return Char(skin=sk,shirt=['f2b632','3b8fe0','e5533d','a05bd0','2bb5a0','f08bb8','e8e4da'][i%7],pants=['2f4a78','4a4a52','6b4a30','23406b'][i%4],shoes=['f2f2f2','d33a3a','222222'][i%3],face=k.pop('face',f),hair=hr,shorts=i%3==0,**k)
GREEN=lambda **k:Char(shirt='7fd01a',pants='1d1d22',shoes='0f0f11',hat=('alien',),face=k.pop('face','kid_sad'),**k)
REDCAP=lambda **k:Char(skin='a9693f',smat=mat_stripes('d42a2f','f7f3ec',11),pants='35598c',shoes='f4f4f4',hat=('cap',),shorts=True,socks='f4f4f4',face=k.pop('face','red_scared'),**k)
GIRL=lambda **k:Char(skin='f3c69e',shirt='f28ac0',sleeve=None,pants='f3c69e',shoes='f5a3cc',socks='ffffff',shorts=True,skirt='f28ac0',hair=('pig',),face=k.pop('face','girl_ok'),scale=k.pop('scale',.88),**k)
PARENT=lambda **k:Char(kind='adult',skin='f5d3b3',shirt='178f95',sleeve='178f95',pants='6d7178',shoes='18181a',hair=('bun','1d191e'),face='parent',**k)
def ORANGE(**k): return Char(kind='adult',skin='dfa877',smat=mat_tex('hawaii','wall',1.7,1.7),pants='b9a071',shoes='5a3820',shorts=True,face=k.pop('face','og_mad'),**k)
def GRANDMA(**k):
    c=Char(kind='adult',skin='f0c8a2',shirt='a58bd0',sleeve='a58bd0',pants='5b3d29',shoes='3a2417',hair=('bun','bfc0c6'),face=k.pop('face','gran_cold'),scale=k.pop('scale',.9),**k); c.glasses(); sup(.36,.24,.20,.7,.7,(0,0,.44),mat_knit('b79fdf'),c.body,taper=lambda p:Vector((p.x*(1-1.1*p.z),p.y*(1-1.1*p.z),p.z))); return c
def bucket(loc,parent=None,s=1.,water=True):
    e=empty('bucket',parent,loc); e.scale=(s,)*3; m=newmat('zinc','aab4bd',.32,metal=.9); n=NT(m); no=n.add('TexNoise'); no.inputs['Scale'].default_value=22; n.bump(no.outputs[0],.08,.01)
    bm=bmesh.new(); prof=[(0,.0),(.098,.0),(.105,.01),(.138,.235),(.146,.243),(.138,.25),(.130,.243),(.098,.02),(0,.02)]; k=36; rows=[[bm.verts.new((r*math.cos(2*math.pi*i/k),r*math.sin(2*math.pi*i/k),z)) for i in range(k)] for r,z in prof]
    for j in range(len(prof)-1):
        for i in range(k): bm.faces.new((rows[j][i],rows[j][(i+1)%k],rows[j+1][(i+1)%k],rows[j+1][i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); o=D.objects.new('bk',mesh_from(bm,'bk')); o.data.materials.append(m); link(o,e)
    torus(.121,.004,(0,0,.11),m,e); torus(.142,.0045,(0,0,.235),plain('8b949c',.35,metal=.9),e,rot=(-62,0,0),arc=180)
    if water: cyl(.128,.004,(0,0,.205),newmat('water','2f8fcf',.03,.8),e)
    return e
# ---------- environment ----------
def ground(mat,size=60,z=0,loc=(0,0)): 
    me=D.meshes.new('g'); s=size/2; me.from_pydata([(-s,-s,0),(s,-s,0),(s,s,0),(-s,s,0)],[],[(0,1,2,3)]); me.materials.append(mat); return link(D.objects.new('g',me),None,(loc[0],loc[1],z))
def mat_grass(): return plain('557f38',.95,.3)
def grass(x0,x1,y0,y1,z=0,dens=260,h=.05,avoid=None):
    """one 1.5 m blade tile, instanced on a grid"""
    if 'grass' not in MESH:
        rnd=random.Random(5); v=[];f=[]
        for i in range(int(dens*2.25*4)):
            x,y=rnd.uniform(-.75,.75),rnd.uniform(-.75,.75); a=rnd.uniform(0,6.28); w=.006; hh=h*rnd.uniform(.6,1.3); dx,dy=math.cos(a)*w,math.sin(a)*w; bx,by=rnd.uniform(-.02,.02),rnd.uniform(-.02,.02); k=len(v); v+=[(x-dx,y-dy,0),(x+dx,y+dy,0),(x+bx,y+by,hh)]; f.append((k,k+1,k+2))
        me=D.meshes.new('grass'); me.from_pydata(v,[],f); m=newmat('blade','6fae3a',.7,.2); n=NT(m); g=n.add('NewGeometry'); n.link(n.ramp(g.outputs['Random Per Island'],[(0,'4a7a30'),(1,'7fa84a')]),n.b.inputs['Base Color']); me.materials.append(m); MESH['grass']=me
    y=y0+.75; i=0
    while y<y1:
        x=x0+.75
        while x<x1:
            if not(avoid and avoid(x,y)): link(D.objects.new('gr',MESH['grass']),None,(x,y,z),(0,0,90*(i%4)))
            x+=1.5; i+=1
        y+=1.5
def blob(r,loc,mat,seed=0,disp=.35,parent=None,sub=3,scale=(1,1,1)):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
    from mathutils import noise
    for v in bm.verts:
        q=v.co/r*2.2+Vector((seed*3.1,seed,0)); d=noise.noise(q)*.5+noise.noise(q*3)*.35+noise.noise(q*7)*.22; v.co*=1+disp*d; v.co=Vector(a*b for a,b in zip(v.co,scale))
    rnd=random.Random(seed); vs=[v.co.copy() for v in bm.verts]; me=mesh_from(bm,'blob',True); o=link(D.objects.new('blob',me),parent,loc); me.materials.append(mat)
    v=[];f=[]; q=min(.11,r*.17)
    for i in range(int(900 if r>.4 else 420)):
        p=rnd.choice(vs)*rnd.uniform(.97,1.10); a=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); b=a.cross(Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1)))).normalized(); k=len(v); v+=[p-a*q,p+b*q*.45,p+a*q,p-b*q*.45]; f.append((k,k+1,k+2,k+3))
    ml=D.meshes.new('leaf'); ml.from_pydata(v,[],f)
    if 'leaf' not in MATS:
        m=newmat('leaf','5f9a3a',.6,.3); n=NT(m); g=n.add('NewGeometry'); n.link(n.ramp(g.outputs['Random Per Island'],[(0,'3f6f2a'),(1,'86b24a')]),n.b.inputs['Base Color']); MATS['leaf']=m
    ml.materials.append(MATS['leaf']); link(D.objects.new('leaf',ml),o); return o
def tree(x,y,h=4,seed=0,snow=False,night=False):
    cyl(.14,h*.5,(x,y,h*.25),mat_wood('6b4a30','3d2919',2),r2=.09); m=plain('47802c',.85,.45); rnd=random.Random(seed)
    for i in range(6): blob(h*.2*rnd.uniform(.8,1.1),(x+rnd.uniform(-.7,.7)*h*.2,y+rnd.uniform(-.7,.7)*h*.2,h*(.58+.07*i)),m,seed+i)
def pine(x,y,h=5,snow=False,parent=None):
    e=empty('pine',parent,(x,y,0)); cyl(.12,h*.25,(0,0,h*.1),mat_wood('6b4a30','3d2919',2),e); m=plain('2f5a30',.9,.4); rnd=random.Random(int(x*10+y))
    for i in range(6):
        r=h*.21*(1-i*.145); z=h*(.24+i*.125); o=cyl(r,h*.24,(0,0,z),m,e,r2=r*.16,n=22)
        for v in o.data.vertices: v.co.x*=rnd.uniform(.82,1.15); v.co.y*=rnd.uniform(.82,1.15)
        if snow:
            q=cyl(r*.88,h*.2,(0,0,z+h*.045),mat_snow(),e,r2=r*.1,n=22)
            for v in q.data.vertices: v.co.x*=rnd.uniform(.7,1.08); v.co.y*=rnd.uniform(.7,1.08)
    return e
class House:
    def __init__(s,x,y,w=6,d=5,h=2.7,kind='stone',snow=False,yaw=0,seed=0,door=True):
        e=empty('house',None,(x,y,0)); e.rotation_euler=(0,0,R(yaw)); s.e=e; s.win=[]
        wall={'stone':mat_stone(['a89f90','8d8478','bdb3a2','7d766c']),'brick':mat_brick('a5523c','8c4330','cbbfae',w=.28,h=.1),'cream':plain('e9dfc8',.85,.06)}[kind]; wood=mat_wood('5b4030','3c291d',2); tr=plain('f3efe6',.5)
        box((w,d,h),(0,0,h/2),wall,e,.02,1); rh=w*.42; g=plain('eee4cd',.85,.05)
        # front gable, ridge along y
        prism([(-w/2,h),(w/2,h),(0,h+rh)],d-.02,(0,0,0),g if kind!='brick' else wall,e)
        L=math.hypot(w/2,rh)+.45; a=math.degrees(math.atan2(rh,w/2)); rf=mat_brick('6f665e','554e49','3a3633',mode='xy',w=.42,h=.24,ms=.012)
        for sg in (-1,1):
            cx=sg*(w/4+.13); cz=h+rh/2-.17+.05; o=box((L,d+.9,.13),(cx,0,cz),rf,e,.02,1,rot=(0,sg*a,0))
            if snow: box((L+.04,d+1.06,.26),(cx+sg*.05,-.05,cz+.17),mat_snow(),e,.08,4,rot=(0,sg*a,0))
            box((L,.10,.2),(cx,-d/2-.46,cz-.02),wood,e,.01,1,rot=(0,sg*a,0))
        y0=-d/2-.03
        if kind!='brick':
            box((w,.07,.17),(0,y0,h),wood,e,.01,1); box((.15,.07,rh*.95),(0,y0,h+rh*.48),wood,e,.01,1)
            for sg in (-1,1): box((.13,.06,rh*.62),(sg*w*.2,y0,h+rh*.27),wood,e,.01,1,rot=(0,sg*24,0))
        s.window(e,0,y0-.02,h+rh*.33,.9,.95,tr); 
        if door:
            box((1.2,.12,2.2),(0,y0,1.1),wood,e,.02,1); box((.98,.12,2.02),(0,y0-.03,1.02),mat_wood('7a3f22','5a2c16',2),e,.02,2); sup(.04,.04,.04,loc=(.36,y0-.12,1.0),mat=plain('d8b04a',.3,metal=.9),parent=e,nu=12,nv=8); box((1.8,1.0,.16),(0,y0-.5,.08),plain('b9b2a6',.85,.1),e,.02,1)
        for sg in (-1,1): s.window(e,sg*w*.32,y0-.02,1.45,1.15,1.25,tr)
        c=box((.75,.75,2.4),(w*.27,.6,h+rh*.75),wall,e,.02,1); box((.9,.9,.14),(w*.27,.6,h+rh*.75+1.2),plain('8b8378',.85),e,.02,1); s.chim=(w*.27,.6,h+rh*.75+1.35)
        if snow: box((.92,.92,.14),(w*.27,.6,h+rh*.75+1.33),mat_snow(),e,.06)
    def window(s,e,x,y,z,w,h,tr):
        m=newmat('glass','2c3a48',.08,.7); m.node_tree.nodes; s.win.append(m); box((w+.2,.1,h+.2),(x,y,z),tr,e,.01,1); box((w,.1,h),(x,y-.02,z),m,e,.004,1); box((.05,.12,h),(x,y-.03,z),tr,e,.004,1); box((w,.12,.05),(x,y-.03,z),tr,e,.004,1); box((w+.32,.24,.09),(x,y-.08,z-h/2-.12),tr,e,.01,1)
    def glow(s,col,st):
        for i,m in enumerate(s.win):
            b=NT(m).b; b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=st
def fence(x0,x1,y,z=0,snow=False):
    w=plain('f6f4ee',.5); x=x0
    box((x1-x0,.03,.08),((x0+x1)/2,y+.03,z+.28),w,None,.005,1); box((x1-x0,.03,.08),((x0+x1)/2,y+.03,z+.62),w,None,.005,1)
    if 'picket' not in MESH: o=prism([(-.055,0),(.055,0),(.055,.74),(0,.86),(-.055,.74)],.03,(0,0,-50),w); MESH['picket']=o.data
    while x<x1:
        link(D.objects.new('pk',MESH['picket']),None,(x,y,z)); 
        if snow: sup(.06,.04,.045,loc=(x,y,z+.84),mat=mat_snow(),nu=10,nv=6)
        x+=.17
def table(x,y,yaw=0,z=0,L=2.0):
    e=empty('tbl',None,(x,y,z)); e.rotation_euler=(0,0,R(yaw)); w=mat_wood('a06a3c','744724',0)
    for i in range(5): box((L,.145,.045),(0,(i-2)*.155,.66),w,e,.008,2)
    for sg in (-1,1):
        for q in (-.075,.075): box((L,.14,.04),(0,sg*.72+q,.38),w,e,.008,2)
        for xx in (-L*.36,L*.36): box((.05,.09,.86),(xx,sg*.36,.32),w,e,.008,2,rot=(sg*36,0,0))
    for xx in (-L*.36,L*.36): box((.05,1.6,.08),(xx,0,.33),w,e,.008,2)
    return e
def tray(loc,parent=None):
    e=empty('tray',parent,loc); box((.30,.22,.02),(0,0,.01),plain('d9493a',.4),e,.01); box((.10,.09,.05),(-.06,0,.045),plain('e8b46a',.7),e,.02); sup(.035,.035,.035,loc=(.05,.03,.05),mat=plain('d02a2a',.3),parent=e,nu=16,nv=10); box((.05,.05,.09),(.10,-.04,.06),plain('f4f6fa',.4),e,.006); return e
# ---------- scene, light, camera ----------
def world(top,hor,st=1.,zen=.5):
    w=D.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; bg=next(n for n in t.nodes if n.type=='BACKGROUND'); tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); r=t.nodes.new('ShaderNodeValToRGB'); t.links.new(tc.outputs['Generated'],sp.inputs[0]); t.links.new(sp.outputs[2],r.inputs[0]); r.color_ramp.elements[0].color=(*lin(hor),1); r.color_ramp.elements[1].color=(*lin(top),1); r.color_ramp.elements[1].position=zen; t.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=st
def sun(az,el,e=4.,col=(1,.93,.82),ang=1.2):
    l=D.lights.new('sun','SUN'); l.energy=e; l.color=col; l.angle=R(ang); o=link(D.objects.new('sun',l)); o.rotation_euler=(R(90-el),0,R(az)); return o
def area(loc,tgt,size,e,col=(1,1,1)):
    l=D.lights.new('ar','AREA'); l.size=size; l.energy=e; l.color=col; o=link(D.objects.new('ar',l),None,loc); aim(o,tgt); return o
def point(loc,e,col=(1,1,1),r=.2):
    l=D.lights.new('pt','POINT'); l.energy=e; l.color=col; l.shadow_soft_size=r; return link(D.objects.new('pt',l),None,loc)
def aim(o,t): o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y')
def camera(lens=35,fstop=None):
    c=D.cameras.new('c'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=link(D.objects.new('cam',c)); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop
    return o
def cam(o,loc,tgt,focus=None,shake=0,t=0):
    q=Vector(loc); 
    if shake: q+=Vector((math.sin(t*13)*.6+math.sin(t*23),0,math.sin(t*17+1)))*shake
    o.location=q; aim(o,tgt); o.data.dof.focus_distance=(Vector(focus or tgt)-q).length
