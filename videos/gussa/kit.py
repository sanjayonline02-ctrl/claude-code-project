"""Blocky soft-toy 3D kit for Blender (bpy): materials, puffy shapes, characters, village set. Everything is procedural."""
import bpy, bmesh, math, random, numpy as np
from mathutils import Vector, Matrix, Euler
R = math.radians
D = bpy.data

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(parent=None, loc=(0, 0, 0)):
    o = D.objects.new('e', None); o.location = loc; return link(o, parent)
def mesh(name, v, f, mat=None, parent=None, loc=(0, 0, 0), smooth=True):
    m = D.meshes.new(name); m.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f]); m.validate(); m.update()
    if smooth: m.polygons.foreach_set('use_smooth', [True]*len(m.polygons))
    o = D.objects.new(name, m); o.location = loc
    if mat: m.materials.append(mat)
    return link(o, parent)

# ---------- materials ----------
_m = {}
def mat(col, rough=.6, bump=0, scale=60, coat=0, col2=None, pat=None, pscale=6, emit=0, metal=0, vary=0):
    key = (tuple(col), rough, bump, scale, coat, tuple(col2 or ()), pat, pscale, emit, metal, vary)
    if key in _m: return _m[key]
    m = D.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    c = (*col, 1); b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if pat or vary:
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = c; mx.inputs['B'].default_value = (*(col2 or [x*.6 for x in col]), 1)
        if vary:
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = pscale; n.inputs['Detail'].default_value = 4; L(tc.outputs['Object'], n.inputs['Vector'])
            r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .35; r.inputs['From Max'].default_value = .7; r.inputs['To Max'].default_value = vary
            L(n.outputs[0], r.inputs['Value']); L(r.outputs[0], mx.inputs['Factor'])
        else:
            sep = nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sep.inputs[0])
            def stripe(ax, duty=.5):
                a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = pscale; L(sep.outputs[ax], a.inputs[0])
                f = nt.nodes.new('ShaderNodeMath'); f.operation = 'FRACT'; L(a.outputs[0], f.inputs[0])
                g = nt.nodes.new('ShaderNodeMath'); g.operation = 'LESS_THAN'; g.inputs[1].default_value = duty; L(f.outputs[0], g.inputs[0]); return g
            if pat == 'check':
                s = nt.nodes.new('ShaderNodeMath'); s.operation = 'ADD'; L(stripe(0, .3).outputs[0], s.inputs[0]); L(stripe(2, .3).outputs[0], s.inputs[1])
                h = nt.nodes.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; h.inputs[1].default_value = .5; L(s.outputs[0], h.inputs[0]); L(h.outputs[0], mx.inputs['Factor'])
            else: L(stripe({'v': 0, 'h': 2}[pat], .35).outputs[0], mx.inputs['Factor'])
        L(mx.outputs['Result'], b.inputs['Base Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3; L(tc.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03
        L(n.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    _m[key] = m; return m
def cloth(col, **k): return mat(col, rough=.85, bump=.35, scale=45, **k)
def img_mat(path, rough=.5):
    m = D.materials.new('img'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = D.images.load(path); nt.links.new(t.outputs[0], b.inputs['Base Color']); return m

_imgs = {}
def head_mat(style, skin, faces):
    """skin + face PNG projected from the front (object space) + a red 'anger' factor."""
    m = D.materials.new('head'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new; N = nt.nodes.new
    b.inputs['Roughness'].default_value = .48; b.inputs['Coat Weight'].default_value = .12; b.inputs['Subsurface Weight'].default_value = 0
    a = N('ShaderNodeAttribute'); a.attribute_name = 'rest'
    sep = N('ShaderNodeSeparateXYZ'); L(a.outputs['Vector'], sep.inputs[0])
    cmb = N('ShaderNodeCombineXYZ')
    for ax, dst in ((0, 0), (2, 1)):
        q = N('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = 1/1.34; q.inputs[2].default_value = .5; L(sep.outputs[ax], q.inputs[0]); L(q.outputs[0], cmb.inputs[dst])
    t = N('ShaderNodeTexImage'); t.extension = 'CLIP'; L(cmb.outputs[0], t.inputs['Vector'])
    front = N('ShaderNodeMath'); front.operation = 'LESS_THAN'; front.inputs[1].default_value = -.1; L(sep.outputs[1], front.inputs[0])
    al = N('ShaderNodeMath'); al.operation = 'MULTIPLY'; L(front.outputs[0], al.inputs[0]); L(t.outputs['Alpha'], al.inputs[1])
    red = N('ShaderNodeMix'); red.data_type = 'RGBA'; red.inputs['A'].default_value = (*skin, 1); red.inputs['B'].default_value = (.85, .05, .025, 1)
    # redness rises from the chin like a thermometer
    rf = N('ShaderNodeValue'); lv = N('ShaderNodeMapRange'); lv.clamp = True
    z = N('ShaderNodeMath'); z.operation = 'SUBTRACT'; L(rf.outputs[0], z.inputs[0]); z2 = N('ShaderNodeMath'); z2.operation = 'MULTIPLY_ADD'; z2.inputs[1].default_value = .55; z2.inputs[2].default_value = .4
    L(sep.outputs[2], z2.inputs[0]); L(z2.outputs[0], z.inputs[1]); lv.inputs['From Min'].default_value = -.12; lv.inputs['From Max'].default_value = .2; lv.inputs['To Max'].default_value = .88
    L(z.outputs[0], lv.inputs['Value']); L(lv.outputs[0], red.inputs['Factor'])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(red.outputs['Result'], mx.inputs['A']); L(t.outputs['Color'], mx.inputs['B']); L(al.outputs[0], mx.inputs['Factor']); L(mx.outputs['Result'], b.inputs['Base Color'])
    def set_face(e):
        p = f'{faces}/{style}_{e}.png'
        if p not in _imgs: _imgs[p] = D.images.load(p)
        if t.image != _imgs[p]: t.image = _imgs[p]
    def set_red(v): rf.outputs[0].default_value = v
    set_face('happy'); set_red(-.3); return m, set_face, set_red

# ---------- shapes ----------
def cubesphere(n):
    vs, fs, idx = [], [], {}
    for ax in range(3):
        for s in (-1, 1):
            for i in range(n):
                for j in range(n):
                    q = []
                    for di, dj in ((0, 0), (1, 0), (1, 1), (0, 1)):
                        u, w = math.tan((2*(i+di)/n-1)*math.pi/4), math.tan((2*(j+dj)/n-1)*math.pi/4); p = [0, 0, 0]; p[ax] = s; p[(ax+1) % 3] = u; p[(ax+2) % 3] = w
                        k = tuple(round(x, 5) for x in p)
                        if k not in idx: idx[k] = len(vs); vs.append(p)
                        q.append(idx[k])
                    fs.append(q if s > 0 else q[::-1])
    v = np.array(vs, float); return v/np.linalg.norm(v, axis=1)[:, None], fs
_CS = {}
def puff_v(size, n=5, taper=0, res=14):
    if res not in _CS: _CS[res] = cubesphere(res)
    d, f = _CS[res]; r = (np.abs(d)**n).sum(1)**(-1/n); v = d*r[:, None]
    k = 1 + taper*(-v[:, 2]); v = v*np.array(size)/2; v[:, 0] *= k; v[:, 1] *= k
    return v, f
def puff(size, mt, parent=None, loc=(0, 0, 0), n=5, taper=0, rot=None, res=14):
    v, f = puff_v(size, n, taper, res); o = mesh('p', v, f, mt, parent, loc)
    if rot: o.rotation_euler = [R(a) for a in rot]
    return o
def join(parts, mt, parent=None, loc=(0, 0, 0), smooth=True):
    V, F, k = [], [], 0
    for v, f in parts: V.append(np.asarray(v)); F += [[i+k for i in q] for q in f]; k += len(v)
    return mesh('j', np.concatenate(V), F, mt, parent, loc, smooth)
def balls(pts, mt, parent=None, res=6, loc=(0, 0, 0)):
    d, f = (_CS.setdefault(res, cubesphere(res))); return join([(d*np.array(r if hasattr(r, '__len__') else [r]*3)+np.array(p), f) for p, r in pts], mt, parent, loc)
def tube(pts, rad, mt, parent=None, loc=(0, 0, 0), cyclic=False, res=5):
    c = D.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = res; c.use_fill_caps = True; c.resolution_u = 8
    s = c.splines.new('NURBS' if len(pts) > 3 else 'POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = cyclic
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = rad[i] if hasattr(rad, '__len__') else rad
    if s.type == 'NURBS': s.use_endpoint_u = not cyclic; s.order_u = 4
    o = D.objects.new('t', c); o.location = loc; c.materials.append(mt); return link(o, parent)
def torus(R0, r, mt, parent=None, loc=(0, 0, 0), sc=(1, 1, 1), rot=(0, 0, 0), a=36, b=12):
    v = [((R0+r*math.cos(2*math.pi*j/b))*math.cos(2*math.pi*i/a)*sc[0], (R0+r*math.cos(2*math.pi*j/b))*math.sin(2*math.pi*i/a)*sc[1], r*math.sin(2*math.pi*j/b)*sc[2]) for i in range(a) for j in range(b)]
    f = [(i*b+j, ((i+1) % a)*b+j, ((i+1) % a)*b+(j+1) % b, i*b+(j+1) % b) for i in range(a) for j in range(b)]
    o = mesh('to', v, f, mt, parent, loc); o.rotation_euler = [R(x) for x in rot]; return o
def heart(s, mt, parent=None):
    n = 28; pts = []
    for i in range(n):
        t = 2*math.pi*i/n; pts.append((.0625*16*math.sin(t)**3, .0625*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
    v = [(x*s*k, y0*s, z*s*k) for k, y0 in ((.75, -.3), (1, 0), (.75, .3)) for x, z in pts] + [(0, -.36*s, 0), (0, .36*s, 0)]
    f = [(a*n+i, a*n+(i+1) % n, (a+1)*n+(i+1) % n, (a+1)*n+i) for a in (0, 1) for i in range(n)] + [(3*n, (i+1) % n, i) for i in range(n)] + [(3*n+1, 2*n+i, 2*n+(i+1) % n) for i in range(n)]
    return mesh('heart', v, f, mt, parent)

# ---------- character ----------
class Char:
    def __init__(s, style, faces, skin=(.62, .3, .15), shirt=None, pants=None, shoe=(.12, .06, .03), sleeve=True, scale=1, kurta=None, skirt=None, height=1):
        s.root = empty(); s.root.scale = (scale,)*3; s.body = empty(s.root); s.style = style; sk = mat(skin, rough=.48, coat=.12); s.skin = sk; s.skinc = skin
        shirt = shirt or cloth((.9, .55, .08)); pants = pants or cloth((.1, .2, .45)); s.shirt = shirt
        s.legs = []
        for i, x in enumerate((-.39, .39)):
            hip = empty(s.body, (x, 0, 1.28)); up = puff((.76, .78, .8), pants, hip, (0, 0, -.32), n=5); kn = empty(hip, (0, 0, -.62)); lo = puff((.72, .74, .72), pants, kn, (0, 0, -.22), n=5)
            puff((.7, .98, .32), mat(shoe, rough=.4, coat=.3), kn, (0, -.12, -.5), n=4); s.legs.append((hip, kn))
        s.torso = empty(s.body, (0, 0, 1.2)); s.chest = puff((1.55, .95, 1.6), shirt, s.torso, (0, 0, .76), n=4.6, taper=.05)
        if kurta: puff((1.62, 1.04, 1.0), kurta, s.torso, (0, 0, -.12), n=5, taper=.09)
        if skirt: puff((1.6, 1.12, 1.45), skirt, s.torso, (0, 0, -.42), n=5, taper=.13)
        s.arms = []
        for sd in (-1, 1):
            sh = empty(s.torso, (sd*.98, 0, 1.28)); puff((.68, .74, .92), shirt, sh, (0, 0, -.26), n=3.8); el = empty(sh, (0, 0, -.62))
            puff((.58, .62, .66), shirt if sleeve else sk, el, (0, 0, -.16), n=4)
            ha = puff((.56, .6, .5), sk, el, (0, 0, -.56), n=4); puff((.2, .22, .34), sk, el, (-sd*.2, -.24, -.5), n=3); s.arms.append((sh, el, sd))
        s.neck = empty(s.torso, (0, 0, 1.54)); puff((.6, .6, .3), sk, s.torso, (0, 0, 1.55), n=3)
        hm, s.face, s.red = head_mat(style, skin, faces)
        v, f = puff_v((1.36, 1.22, 1.3), 4.4, res=24); h = mesh('head', v, f, hm, s.neck, (0, 0, .63)); s.head = h
        at = h.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', v.astype(np.float32).ravel())
        h.shape_key_add(name='Basis'); sk2 = h.shape_key_add(name='balloon'); vb, _ = puff_v((1.5, 1.42, 1.42), 2.35, res=24); sk2.data.foreach_set('co', (vb+[0, 0, .03]).astype(np.float32).ravel()); s.key = sk2
        for sd in (-1, 1): puff((.16, .26, .32), sk, h, (sd*.69, .03, -.05), n=2.6)
        s.objs = None; s.hs = 1
    def all(s):
        if s.objs is None:
            s.objs = []; st = [s.root]
            while st: o = st.pop(); s.objs.append(o); st += list(o.children)
        return s.objs
    def show(s, v):
        for o in s.all(): o.hide_render = not v
    def at(s, x, y, rz=0, z=0): s.root.location = (x, y, z); s.root.rotation_euler = (0, 0, R(rz))
    def arm(s, i, fwd=0, out=6, bend=8, tw=0):     # i: 0 = character's right (screen left when facing us), 1 = left
        sh, el, sd = s.arms[i]; sh.rotation_euler = (R(-fwd), R(-sd*out), R(tw*sd)); el.rotation_euler = (R(-bend), 0, 0)
    def leg(s, i, fwd=0, bend=0): s.legs[i][0].rotation_euler = (R(-fwd), 0, 0); s.legs[i][1].rotation_euler = (R(bend), 0, 0)
    def pose(s, t, ph=0, lean=0, twist=0, hp=0, hr=0, hy=0, bob=1, amp=1):
        b = math.sin(t*4.2+ph)*bob; s.body.location = (0, 0, 0); s.torso.rotation_euler = (R(-lean), R(1.2*b*amp), R(twist)); s.chest.scale = (1, 1, 1+.012*b)
        s.neck.rotation_euler = (R(hp+1.5*b), R(hr+1.5*math.sin(t*2.7+ph)*amp), R(hy))
    def headscale(s, k, sq=0):
        s.hs = k; s.neck.scale = (k*(1+sq), k*(1+sq), k*(1-sq)); val = min(.8, max(0, (k-1)*.55))
        for q in getattr(s, 'keys', [s.key]): q.value = val
    def reset(s):
        s.headscale(1); s.red(-.3); s.body.rotation_euler = (0, 0, 0); s.body.location = (0, 0, 0)
        for i in (0, 1): s.arm(i); s.leg(i)

def curls(ch, col, seed=1, r=(.13, .2), n=150, front=.3, top=1, back=1):
    rnd = random.Random(seed); P = []
    for i in range(n*6):
        d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); q = (abs(d.x)**4+abs(d.y)**4+abs(d.z)**4)**(-.25); p = Vector((d.x*q*.68, d.y*q*.61, d.z*q*.65))
        if p.y < -.2 and p.z < front+.1: continue
        if p.z < (-.35 if p.y > .1 else .12): continue
        if len(P) > n: break
        P.append(((p.x*1.02, p.y*1.02, p.z*1.03), rnd.uniform(*r)))
    return balls(P, mat(col, rough=.45, coat=.2), ch.head, 7)
def moustache(ch, col, w=.36, th=.075, curl=.12, z=-.2):
    h = [(w*.3, -.72, z+.03, 1.25), (w*.8, -.68, z-.05, .95), (w*1.1, -.62, z+curl*.4, .5), (w*1.12, -.6, z+curl, .15)]
    P = [(-a, b, c, d) for a, b, c, d in h[::-1]]+[(0, -.7, z+.06, .85)]+h; tube([p[:3] for p in P], [th*p[3] for p in P], mat(col, rough=.5, bump=.4, scale=30), ch.head)
def turban(parent, c1, c2, k=1, loc=(0, 0, .45), layers=5, fan=True):
    g = empty(parent, loc); m1 = cloth(c1); m2 = cloth(c2)
    for i in range(layers):
        torus(.62*(1-.09*i)*k, .2*k, m1 if i % 2 == 0 else m2, g, (0, .03, .16*i*k), sc=(1.03, .95, 1), rot=((-1)**i*7, (-1)**i*9, 0))
    puff((1.1*k, 1.05*k, .8*k), m1, g, (0, .03, .16*layers*k-.18*k), n=2.4)
    if fan:
        for a in range(-3, 4): puff((.17*k, .06*k, .78*k), m2 if a % 2 else m1, g, (math.sin(R(a*13))*.42*k, -.05, (.16*layers+.12)*k+math.cos(R(a*13))*.42*k-.1), n=4, rot=(0, a*13, 0))
        puff((.2*k, .14*k, .2*k), mat((1, .68, .1), rough=.25, metal=.8), g, (0, -.66*k, .3*k), n=2.2)
    return g

def bind_balloon(ch):
    """everything worn on the head (hair, ears, moustache, turban) follows the balloon shape key of the head"""
    bpy.context.view_layer.update(); inv = ch.head.matrix_world.inverted(); st = list(ch.head.children); ch.keys = [ch.key]
    while st:
        o = st.pop(); st += list(o.children)
        if o.type == 'CURVE':
            me = D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n = D.objects.new('m', me); link(n, o.parent); n.location = o.location; n.rotation_euler = o.rotation_euler; D.objects.remove(o); o = n; bpy.context.view_layer.update()
        if o.type != 'MESH': continue
        M = np.array(inv @ o.matrix_world); MI = np.linalg.inv(M); me = o.data; v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); p = v@M[:3, :3].T+M[:3, 3]
        def rad(d, sz, e, off=0): return ((np.abs(d/(np.array(sz)/2))**e).sum(1))**(-1/e)
        l = np.linalg.norm(p, axis=1)+1e-9; d = p/l[:, None]; q = p*(rad(d, (1.5, 1.42, 1.42), 2.35)/rad(d, (1.36, 1.22, 1.3), 4.4))[:, None]+[0, 0, .03]
        o.shape_key_add(name='Basis'); k = o.shape_key_add(name='b'); k.data.foreach_set('co', (q@MI[:3, :3].T+MI[:3, 3]).astype(np.float32).ravel()); ch.keys.append(k)
# ---------- village ----------
def house(x, y, rz, w=5.4, d=4, h=3.3, wall=(.78, .5, .27), band=(.5, .2, .1), door=(.05, .22, .42), roof=(.55, .17, .07), seed=0):
    g = empty(None, (x, y, 0)); g.rotation_euler = (0, 0, R(rz)); rnd = random.Random(seed)
    puff((w, d, h), mat(wall, rough=.9, bump=.5, scale=5, col2=[c*.75 for c in wall], vary=.6, pscale=1.3), g, (0, 0, h/2), n=14, res=16)
    puff((w+.08, d+.08, .7), mat(band, rough=.9, bump=.4, scale=6), g, (0, 0, .33), n=14)
    white = mat((.92, .88, .8), rough=.9)
    join([(np.array([(a-.12, 0, 0), (a+.12, 0, 0), (a, 0, .2)])+[0, -d/2-.05, .74], [(0, 1, 2)]) for a in np.arange(-w/2+.3, w/2-.2, .32)], white, g, smooth=False)
    dm = mat(door, rough=.55, bump=.3, scale=12); fr = mat((.32, .15, .06), rough=.7)
    puff((1.45, .2, 2.35), fr, g, (-w*.18, -d/2-.02, 1.17), n=16); puff((.58, .16, 2.1), dm, g, (-w*.18-.31, -d/2-.1, 1.08), n=12); puff((.58, .16, 2.1), dm, g, (-w*.18+.31, -d/2-.1, 1.08), n=12)
    for sx in (-.06, .06): puff((.07, .1, .07), mat((1, .7, .2), rough=.25, metal=.9), g, (-w*.18+sx, -d/2-.2, 1.1), n=2)
    puff((1.2, .18, 1.1), fr, g, (w*.27, -d/2-.02, 1.75), n=16); puff((1, .18, .9), mat((.02, .03, .05), rough=.3), g, (w*.27, -d/2-.06, 1.75), n=16)
    for i in range(4): puff((.06, .06, .95), dm, g, (w*.27-.36+.24*i, -d/2-.17, 1.75), n=6, res=6)
    # tiled roof (two slopes, tiles joined into one mesh per tint)
    a = R(30); L = (d/2+.85)/math.cos(a); parts = [[], [], []]; hc = [(math.cos(t), math.sin(t)) for t in np.linspace(0, math.pi, 7)]
    cols = int((w+1.1)/.34); rows = int(L/.46)
    for sg in (-1, 1):
        M = np.array(Matrix.Rotation(-sg*a, 3, 'X'))
        for c in range(cols):
            for r in range(rows+1):
                jx, jz = rnd.uniform(-.02, .02), rnd.uniform(-.015, .02); x0 = -(cols-1)*.17+c*.34+jx; y0 = r*.46
                v = [(x0+cx*rr, sg*(y0+dy), cz*rr*.8+lift+jz) for dy, rr, lift in ((0, .15, .0), (.56, .19, .05)) for cx, cz in hc]
                f = [(i, i+1, i+8, i+7) for i in range(6)]; f = f if sg > 0 else [q[::-1] for q in f]
                parts[rnd.choice((0, 0, 1, 2))].append((np.array(v)@M.T+[0, 0, h+(d/2)*math.tan(a)+.08], f))
        s2 = puff((w+1, L, .12), mat((.25, .1, .05), rough=.9), g, (0, sg*L/2*math.cos(a), h+(d/2)*math.tan(a)-L/2*math.sin(a)), n=16); s2.rotation_euler = (-sg*a, 0, 0)
    for p, k in zip(parts, (1, .75, 1.3)):
        if p: join(p, mat([min(1, c*k) for c in roof], rough=.8, bump=.3, scale=14), g)
    v = [(s*w/2, y, z) for s in (-1, 1) for y, z in ((-d/2, h-.1), (d/2, h-.1), (0, h+(d/2)*math.tan(a)))]; mesh('gable', v, [(0, 1, 2), (3, 5, 4)], mat(wall, rough=.9), g, smooth=False)
    return g
def tree(x, y, s=1, seed=0, col=(.09, .27, .035)):
    rnd = random.Random(seed); g = empty(None, (x, y, 0)); g.scale = (s,)*3; bark = mat((.2, .1, .05), rough=.95, bump=1, scale=6)
    tube([(0, 0, -.2), (.1, 0, 1.2), (-.1, .1, 2.4), (.05, 0, 3.6)], [.55, .4, .34, .28], bark, g)
    for a in range(5): q = a*1.26+.3; tube([(0, 0, 2.6), (.9*math.cos(q), .9*math.sin(q), 3.6), (1.9*math.cos(q), 1.9*math.sin(q), 4.4)], [.22, .16, .1], bark, g)
    # leaf cards on blobs
    for k, tint in enumerate((1, 1.5, .7)):
        V, F = [], []
        for b in range(9):
            c = Vector((rnd.uniform(-2, 2), rnd.uniform(-1.8, 1.8), rnd.uniform(3.9, 5.7))); rr = rnd.uniform(1.0, 1.5)
            for i in range(420):
                d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, .8))).normalized(); p = c+d*rr*rnd.uniform(.8, 1.05); u = d.orthogonal().normalized(); u.rotate(Matrix.Rotation(rnd.uniform(0, 6.3), 3, d)); w = d.cross(u); d2 = (d*.4).to_tuple(); l = rnd.uniform(.14, .24)
                n0 = len(V); V += [tuple(p-u*l), tuple(p+w*l*.5+d*.04), tuple(p+u*l+Vector(d2)*.2), tuple(p-w*l*.5+d*.04)]; F.append((n0, n0+1, n0+2, n0+3))
        mesh('leaf', V, F, mat([min(1, c*tint) for c in col], rough=.6), g)
    return g
def grass(area, n, seed=0, avoid=None, h=(.12, .32), cols=((.16, .36, .04), (.3, .42, .06))):
    rnd = random.Random(seed)
    for c in cols:
        V, F = [], []
        for i in range(n):
            x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
            if avoid and avoid(x, y): continue
            for b in range(7):
                a = rnd.uniform(0, 6.3); l = rnd.uniform(*h); bx, by = x+rnd.uniform(-.1, .1), y+rnd.uniform(-.1, .1); k = len(V)
                V += [(bx-.018*math.sin(a), by+.018*math.cos(a), 0), (bx+.018*math.sin(a), by-.018*math.cos(a), 0), (bx+math.cos(a)*l*.45, by+math.sin(a)*l*.45, l)]; F.append((k, k+1, k+2))
        mesh('grass', V, F, mat(c, rough=.7))
def garland(p, q, sag, n, cols, r=.11):
    p, q = Vector(p), Vector(q); P = [[] for _ in cols]
    for i in range(n+1):
        t = i/n; v = p.lerp(q, t); v.z -= sag*4*t*(1-t); P[i % len(cols)].append((tuple(v), r))
    for a, c in zip(P, cols): balls(a, mat(c, rough=.8, bump=1, scale=20), None, 4)
def bunting(p, q, sag, n, cols):
    p, q = Vector(p), Vector(q); pts = []
    for i in range(n+1): t = i/n; v = p.lerp(q, t); v.z -= sag*4*t*(1-t); pts.append(v)
    tube([tuple(v) for v in pts], .018, mat((.9, .85, .75)))
    for k, c in enumerate(cols):
        V, F = [], []
        for i in range(k, n, len(cols)):
            a, b = pts[i].lerp(pts[i+1], .12), pts[i].lerp(pts[i+1], .88); m = (a+b)/2+Vector((0, .05, -.52)); j = len(V); V += [tuple(a), tuple(b), tuple(m)]; F.append((j, j+1, j+2))
        if V: mesh('flag', V, F, cloth(c), smooth=False)
def cloud(x, y, z, s, seed):
    rnd = random.Random(seed); m = mat((1, 1, 1), rough=1, emit=.5)
    P = [((max(-2, min(2, rnd.gauss(0, 1)))*1.35*s, rnd.uniform(-.4, .4)*s, abs(rnd.gauss(0, .32))*s), rnd.uniform(.22, .62)*s) for _ in range(34)]; o = balls(P, m, None, 9, (x, y, z)); a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = .1*s; a.use_smooth_shade = True; b = o.modifiers.new('s', 'SMOOTH'); b.factor = .6; b.iterations = 6
def charpai(x, y, rz):
    g = empty(None, (x, y, 0)); g.rotation_euler = (0, 0, R(rz)); wd = mat((.4, .18, .07), rough=.6, bump=.4, scale=10)
    for a in (-1.3, 1.3):
        for b in (-.65, .65): puff((.2, .2, 1), wd, g, (a, b, .5), n=5)
    for b in (-.65, .65): puff((2.7, .16, .16), wd, g, (0, b, .78), n=8)
    for a in (-1.3, 1.3): puff((.16, 1.3, .16), wd, g, (a, 0, .78), n=8)
    puff((2.5, 1.2, .1), cloth((.85, .72, .5), col2=(.75, .15, .1), pat='v', pscale=3.2), g, (0, 0, .8), n=12)
def matka(x, y, s=.45, col=(.6, .22, .1)):
    m = mat(col, rough=.6, bump=.2, scale=12); g = empty(None, (x, y, 0)); puff((2*s, 2*s, 1.7*s), m, g, (0, 0, .8*s), n=2.2); torus(.45*s, .12*s, m, g, (0, 0, 1.68*s))
def village():
    g = mesh('ground', [(-70, -40, 0), (70, -40, 0), (70, 90, 0), (-70, 90, 0)], [(0, 1, 2, 3)], mat((.72, .43, .2), rough=.95, bump=.6, scale=3, col2=(.5, .28, .12), vary=.8, pscale=.55))
    house(-5.6, 9.5, 14, seed=1); house(1.2, 12.5, 0, w=6, wall=(.22, .5, .62), band=(.75, .7, .6), door=(.6, .12, .06), seed=2); house(7.6, 9.2, -16, wall=(.85, .62, .25), band=(.45, .15, .1), door=(.1, .35, .2), seed=3)
    house(-10.5, 2.5, 62, wall=(.75, .32, .28), band=(.85, .8, .7), door=(.08, .3, .5), seed=4); house(11.4, 2, -64, wall=(.35, .58, .4), band=(.8, .75, .65), door=(.65, .3, .05), seed=5)
    tree(-2.6, 17.5, 1.5, 1); tree(12.2, 15, 1.4, 2); tree(-12, 15, 1.6, 3); tree(5.2, 20, 1.6, 4, (.13, .3, .04)); tree(-17, 8, 1.3, 5); tree(17, 7, 1.3, 6)
    for x, y, r, c in ((-25, 62, 20, (.2, .42, .1)), (12, 70, 26, (.16, .38, .12)), (42, 60, 18, (.24, .45, .1)), (-52, 66, 22, (.17, .36, .1))): puff((r*2.4, r*1.4, r*.9), mat(c, rough=1, col2=(.1, .26, .06), vary=.8, pscale=.25), None, (x, y, 0), n=2.1)
    grass((-14, 14, 4, 16), 900, 1, lambda x, y: abs(x) < 3.2 and y < 9); grass((-9, 9, -2, 6), 260, 2, lambda x, y: abs(x) < 3.8)
    P = [[], []]; rnd = random.Random(5)
    for i in range(240):
        s = rnd.choice((-1, 1)); P[i % 2].append(((s*rnd.uniform(3.6, 9), rnd.uniform(5.2, 7.2), rnd.uniform(.3, .55)), rnd.uniform(.09, .15)))
    balls(P[0], mat((1, .42, .02), rough=.8), None, 4); balls(P[1], mat((1, .68, .04), rough=.8), None, 4)
    F = ((.85, .06, .04), (1, .6, .03), (.05, .45, .16), (.05, .25, .7), (.9, .15, .4))
    pole = mat((.45, .22, .08), rough=.8)
    for x, y in ((-4.6, 5.4), (4.6, 5.4)): tube([(x, y, 0), (x, y, 6)], .1, pole)
    garland((-4.6, 5.4, 5.9), (4.6, 5.4, 5.9), 1.0, 60, ((1, .4, .02), (1, .7, .05))); bunting((-8, 8, 5.6), (-4.6, 5.4, 6), .5, 8, F); bunting((4.6, 5.4, 6), (8.4, 8, 5.6), .5, 8, F); bunting((-9.6, 1, 5.6), (1.5, 9.8, 5.8), 1.1, 24, F); bunting((10, 1, 5.6), (-.5, 9.9, 5.8), 1.2, 24, F)
    balls([((rnd.uniform(-7, 7), rnd.uniform(-5, 7), .01), (q, q*.8, q*.5)) for q in [rnd.uniform(.025, .085) for _ in range(170)]], mat((.5, .36, .24), rough=.95), None, 4)
    grass((-7, 7, -3.5, 5), 70, 8, h=(.06, .16)); grass((-5, 5, -4, 4), 46, 11, h=(.02, .05), cols=((.8, .6, .2),))
    charpai(-5.4, 5.0, 24); matka(5.3, 4.8); matka(6.1, 4.5, .36, (.5, .18, .08)); matka(5.8, 5.3, .5)
    for a in ((-24, 58, 24, 5, 1), (4, 66, 31, 6, 2), (27, 60, 21, 4.6, 3), (-9, 60, 40, 4.5, 4), (20, 64, 44, 5, 5), (-40, 60, 36, 6, 6), (44, 62, 36, 6, 7), (-2, -60, 30, 6, 8)): cloud(*a)
    return g
def world():
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links.new; b = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], s.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); L(s.outputs[2], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.62, .85, 1, 1); e[1].position = .75; e[1].color = (.02, .16, .62, 1); q = e.new(.22); q.color = (.12, .46, .95, 1); L(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = 1.12
    l = D.lights.new('sun', 'SUN'); l.energy = 5.2; l.angle = R(2.5); l.color = (1, .87, .68); o = D.objects.new('sun', l); o.rotation_euler = (R(50), R(0), R(-52)); link(o); return o
