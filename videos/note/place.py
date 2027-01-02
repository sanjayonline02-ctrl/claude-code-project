"""Open, cinematic city (plaza, fountain roundabout, wide boulevards, far-apart towers), home with a big window, money rain,
toon outlines, cat, mouse, sack, umbrellas, medicine kiosk. Uses ../gussa/kit.py and ../battery/city.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+'/../battery', HERE+'/../gussa']
import city as BC
from city import *
K = 1.5      # the detailed shop buildings of the battery city are used 1.5x bigger here
def clone(root, loc=(0, 0, 0), k=1, rz=0, parent=None):
    """linked copy (same meshes, so Cycles instances them)"""
    def rec(o, par):
        n = o.copy(); link(n); n.parent = par
        for q in o.children: rec(q, n)
        return n
    n = rec(root, parent); n.location = loc; n.scale = (k,)*3; n.rotation_euler = (0, 0, R(rz)); return n
def disc(r, z, mt, g, loc=(0, 0), h=.2, n=72): return cyl(r, h, mt, g, (loc[0], loc[1], z-h), n)
ASPH = ((.13, .125, .135), dict(rough=.85, bump=.3, scale=6, col2=(.1, .098, .11), vary=.6, pscale=.25))
class Towers:
    def __init__(s, seed=3): s.b, s.rnd = {}, random.Random(seed)
    def add(s, m, *L): s.b.setdefault(m, []).extend(L)
    def flush(s, g):
        for m, L in s.b.items(): boxes(L, m, g)
    def tower(s, x, y, w, d, h, style, col, trim=(.95, .9, .82)):
        rnd = s.rnd; body = mat(col, rough=.8); gl = mat((.2, .42, .55), rough=.1, coat=.6, emit=.08); gd = mat((.1, .2, .3), rough=.1, coat=.6, emit=.04); tm = mat(trim, rough=.7); lit = mat((1, .72, .36), rough=.6, emit=.9); f = 3.6; n = int((h-6)/f)
        s.add(body, (x, y, h/2, w, d, h)); s.add(tm, (x, y, 5.2, w+.7, d+.7, .5), (x, y, h+.3, w+.5, d+.5, .8)); s.add(gd, (x, y, 2.7, w+.12, d+.12, 4.2))
        s.add(tm, *[(x+a*w/2, y+b*d/2, 2.6, .9, .9, 5.2) for a in (-1, 1) for b in (-1, 1)])
        if style == 0:        # ribbon windows
            s.add(gl, *[(x, y, 7.4+i*f, w+.14, d+.14, 1.9) for i in range(n)]); k = max(3, int(w/2.6)); s.add(body, *[(x-w/2+(i+.5)*w/k, y, 5.5+(h-6)/2, .5, d+.3, h-6) for i in range(k+1) if i < k]); s.add(tm, *[(x, y, 6.2+i*f, w+.35, d+.35, .22) for i in range(0, n+1, 3)])
        elif style == 1:      # punched windows
            for sx, sy, ln in ((0, -1, w), (-1, 0, d), (1, 0, d)):
                k = max(2, int(ln/2.5))
                for i in range(n):
                    for j in range(k):
                        q = -ln/2+(j+.5)*ln/k; m = lit if rnd.random() < .13 else gl; s.add(m, (x+q, y+sy*d/2, 7.5+i*f, 1.45, .2, 2.1) if sy else (x+sx*w/2, y+q, 7.5+i*f, .2, 1.45, 2.1))
            s.add(tm, *[(x, y, 6.1+i*f*3, w+.3, d+.3, .3) for i in range(n//3+1)])
        elif style == 2:      # glass tower with fins
            s.add(gl, (x, y, 5.6+(h-6.2)/2, w+.16, d+.16, h-6.6)); s.add(tm, *[(x, y, 6+i*f, w+.3, d+.3, .2) for i in range(n+1)]); k = max(3, int(w/2)); s.add(tm, *[(x-w/2+i*w/k, y, 5.6+(h-6)/2, .22, d+.5, h-6) for i in range(k+1)], *[(x, y-d/2+i*d/k, 5.6+(h-6)/2, w+.5, .22, h-6) for i in range(k+1)])
        else:                 # balconies
            k = max(2, int(w/4)); s.add(gl, *[(x-w/2+(j+.5)*w/k, y-d/2, 7.5+i*f, w/k*.72, .2, 2.5) for i in range(n) for j in range(k)]); s.add(tm, *[(x-w/2+(j+.5)*w/k, y-d/2-.6, 6.1+i*f, w/k*.84, 1.3, .25) for i in range(n) for j in range(k)], *[(x-w/2+(j+.5)*w/k, y-d/2-1.2, 6.75+i*f, w/k*.84, .1, 1.0) for i in range(n) for j in range(k)])
            for sx in (-1, 1): s.add(gl, *[(x+sx*w/2, y+q*d/4, 7.5+i*f, .2, 1.6, 2.2) for i in range(n) for q in (-1, 1)])
        t = rnd.random()
        if t < .35: s.add(body, (x, y, h+2.6, w*.62, d*.62, 4.6)); s.add(tm, (x, y, h+5.1, w*.7, d*.7, .5)); s.add(STEEL, (x, y, h+9, .3, .3, 8))
        elif t < .7: s.add(mat((.16, .4, .1), rough=1), (x, y, h+1.1, w*.8, d*.8, 1.1)); s.add(tm, (x+w*.2, y+d*.2, h+2.2, w*.3, d*.3, 3.4))
        else: s.add(mat((.75, .75, .78), rough=.5), (x-w*.2, y, h+1.6, w*.3, d*.3, 2.4)); s.add(DARK, (x+w*.24, y+d*.1, h+1.9, w*.22, w*.22, 3))
def water(): return mat((.1, .5, .68), rough=.06, coat=1, emit=.12)
def bigcity(faces):
    g = empty(); sub = empty(g); sub.scale = (K,)*3; stone_, tile = mat((.8, .68, .54), rough=.75, bump=.15, scale=3, col2=(.7, .58, .46), vary=.5, pscale=.3), mat((.58, .44, .34), rough=.8); asp = mat(ASPH[0], **ASPH[1]); gr = mat((.17, .36, .06), rough=1, bump=.8, scale=9, col2=(.26, .42, .08), vary=.8, pscale=.5)
    boxes([(0, 60, -.4, 620, 640, .4)], mat((.56, .5, .42), rough=.95, col2=(.4, .44, .28), vary=.8, pscale=.03), g)
    # plaza: pale stone with a grid and two rings
    boxes([(0, -18, -.1, 54, 64, .24)], stone_, g); boxes([(-26+i*4, -18, .022, .1, 64, .01) for i in range(14)]+[(0, -48+i*4, .018, 54, .1, .01) for i in range(16)], tile, g)
    for r0, w in ((6.4, .35), (9.6, .7), (15, .35)): torus(r0, w, mat((.72, .33, .2), rough=.8), g, (0, -2, .02), sc=(1, 1, .02), a=72, b=6)
    # roundabout with a fountain garden, boulevard, cross avenue
    disc(25, .03, asp, g, (0, 40)); torus(12.4, .35, WHITE, g, (0, 40, .05), sc=(1, 1, .5), a=72, b=6); disc(12, .3, gr, g, (0, 40), .4)
    boxes([(0, 160, -.08, 24, 200, .2), (0, 40, -.085, 560, 18, .2), (0, -130, -.08, 24, 100, .2)], asp, g)
    boxes([(0, 68+i*7, .03, .35, 3.4, .03) for i in range(27)]+[(s*(30+i*7), 40, .03, 3.4, .35, .03) for s in (-1, 1) for i in range(34)]+[(s*6, 68+i*7, .03, .2, 3.4, .03) for s in (-1, 1) for i in range(27)]+[(-10+i*2.2, 61.5, .035, 1.1, 5, .03) for i in range(10)]+[(s*27.5, 32.6+i*2.2, .035, 5, 1.1, .03) for s in (-1, 1) for i in range(8)], WHITE, g)
    boxes([(s*16.5, 164, .06, 9, 200, .3) for s in (-1, 1)]+[(s*154, 40+q*13, .06, 252, 8, .3) for s in (-1, 1) for q in (-1, 1)], stone_, g); boxes([(s*12.1, 164, .1, .35, 200, .36) for s in (-1, 1)], mat((.9, .82, .7), rough=.8), g)
    w_ = water(); cr = mat((.94, .88, .78), rough=.5, coat=.2)
    for r0, z, h in ((7.2, .3, 1.1), (3.6, 1.2, 2.2), (1.9, 3.2, 2.0)): cyl(r0, h, cr, g, (0, 40, z), 48); torus(r0, .28, cr, g, (0, 40, z+h), a=56, b=8); cyl(r0-.25, .08, w_, g, (0, 40, z+h-.02), 48)
    sp = []
    for ring, r0, z0, h, n in ((0, 1.7, 5.3, 2.2, 12), (1, 3.5, 3.5, 1.6, 20)):
        for i in range(n):
            a = 2*math.pi*i/n
            for k in range(11): u = k/10; rr = r0-.9+2.2*u+.9*ring*u; sp.append(((rr*math.cos(a), 40+rr*math.sin(a), z0+h*4*u*(1-u)-(1.9+ring*.6)*u), .17-.05*u))
    for k in range(9): sp.append(((0, 40, 5.4+k*.42), .42-.03*k))
    balls(sp, mat((.75, .93, 1), rough=.1, coat=.5, emit=.5), g, 4)
    for i in range(10): a = 2*math.pi*i/10; q = random.Random(i); balls([((9.6*math.cos(a)+q.gauss(0, .5), 40+9.6*math.sin(a)+q.gauss(0, .5), .55), .42) for _ in range(12)], mat(((.95, .2, .25), (1, .7, .1), (.95, .45, .7))[i % 3], rough=.8), g, 4)
    # detailed shops around the plaza, far to the sides
    BC.FX = 30/K; C = dict(peach=(.95, .56, .36), mint=(.42, .72, .58), pink=(.9, .46, .5), sky=(.4, .62, .85), lemon=(.97, .78, .36), lilac=(.66, .52, .82), cream=(.95, .84, .66), brick=(.78, .34, .2))
    for i, (s, y, w, n, c_, tr, sh, aw) in enumerate([(-1, 9.5, 9.6, 6, 'cream', (.72, .3, .16), 'KITAB', (.1, .35, .7)), (-1, -1.6, 10.4, 5, 'peach', (.97, .92, .85), 'CHAI', (.75, .1, .08)), (-1, -13, 10.4, 7, 'sky', (.96, .95, .92), 'TOYS', (.45, .15, .7)), (-1, -25, 11, 5, 'lemon', (.85, .35, .15), 'JUICE', (.9, .3, .05)),
                                                      (1, 9.5, 9.6, 7, 'peach', (.97, .92, .84), 'BAKERY', (.85, .2, .45)), (1, -1.6, 10.4, 5, 'mint', (.96, .93, .86), 'MOBILE', (.08, .25, .75)), (1, -13, 10.4, 6, 'cream', (.6, .24, .14), 'SALON', (.05, .5, .48)), (1, -25, 11, 7, 'lilac', (.96, .93, .98), 'SAMOSA', (.85, .08, .06))]): building(sub, s, y, w, n, C[c_], tr, sh, faces, aw, tank=i % 2 == 0, seed=i)
    # towers, well apart, in blocks
    T = Towers(); rnd = random.Random(8); cols = ((.97, .68, .38), (.9, .38, .2), (.36, .62, .78), (.95, .84, .62), (.25, .5, .66), (.86, .48, .44), (1, .6, .22), (.42, .46, .74)); k = 0
    for s in (-1, 1):
        for j in range(7):       # boulevard fronts
            w = rnd.uniform(13, 17); h = (38, 58, 46, 74, 54, 88, 66)[j]*(1 if s < 0 else (1.15, .8, 1.35, .75, 1.3, .8, 1.1)[j]); T.tower(s*(27+w/2+rnd.uniform(0, 4)), 66+j*27, w, rnd.uniform(13, 16), h, (k*3+j) % 4, cols[k % 8]); k += 1
        for j in range(20):
            x = s*rnd.uniform(56, 210); y = 62+rnd.uniform(0, 190); T.tower(x, y, rnd.uniform(13, 22), rnd.uniform(12, 18), rnd.uniform(24, 84), rnd.randrange(4), cols[rnd.randrange(8)])
        for j in range(7): T.tower(s*(64+j*24+rnd.uniform(-3, 3)), 14-rnd.uniform(0, 4), rnd.uniform(13, 17), 13, rnd.uniform(20, 46), rnd.randrange(4), cols[rnd.randrange(8)])
        for j in range(9): T.tower(s*rnd.uniform(56, 150), -14-rnd.uniform(0, 110), rnd.uniform(13, 18), 14, rnd.uniform(18, 50), rnd.randrange(4), cols[rnd.randrange(8)])
        for j in range(3): T.tower(s*36, -66-j*26, 16, 15, (30, 44, 36)[j], rnd.randrange(4), cols[(j*2+(s > 0)) % 8])
    T.tower(4, 330, 20, 18, 96, 2, (.95, .8, .5)); T.tower(-34, 296, 18, 18, 92, 0, (.9, .5, .3)); T.tower(36, 300, 18, 18, 104, 1, (.7, .7, .74)); T.flush(g)
    # green: lawns, hedges, trees, flower tubs
    boxes([(s*22.6, -18+j*21, .2, 5.4, 15, .5) for s in (-1, 1) for j in (-1, 0, 1)], mat((.86, .78, .66), rough=.8), g); boxes([(s*22.6, -18+j*21, .47, 4.8, 14.4, .1) for s in (-1, 1) for j in (-1, 0, 1)], gr, g)
    tr = [empty(), empty(), empty()]
    for i, q in enumerate(tr): leafy(q, 0, 0, 1, i+20)
    P = [(s*22.6, -18+j*21+d, .25, 1.75) for s in (-1, 1) for j in (-1, 0, 1) for d in (-4.6, 4.6)]+[(s*17, 72+j*13.5, .1, 1.7) for s in (-1, 1) for j in range(14)]+[(s*(34+j*15), 40+q*12.6, .1, 1.6) for s in (-1, 1) for q in (-1, 1) for j in range(8)]+[(7.9*math.cos(a+.3)*1.25, 40+7.9*math.sin(a+.3)*1.25, .2, 1.05) for a in (0, 1.57, 3.14, 4.71)]
    for i, (x, y, z, k_) in enumerate(P): clone(tr[i % 3], (x, y, z), k_*(.92+.05*(i % 4)), i*47, g)
    for q in tr:
        for o in tree_objs(q): o.hide_render = True; o.parent = None if o is q else o.parent
    lp = empty(); lamp(lp, 0, 0)
    for x, y, rz in [(s*18.4, -36+j*12, 0 if s > 0 else 180) for s in (-1, 1) for j in range(5)]+[(s*13.4, 70+j*18, 180 if s > 0 else 0) for s in (-1, 1) for j in range(10)]: clone(lp, (x, y, 0), 1.45, rz, g)
    for o in tree_objs(lp): o.hide_render = True
    for s in (-1, 1):
        for y in (-29, -8, 7): boxes([(s*18.6, y, .85, 1.0, 3.2, .14), (s*19.05, y, 1.45, .14, 3.2, .8)], mat((.6, .28, .1), rough=.6), g); boxes([(s*18.6, y+q, .42, .9, .16, .8) for q in (-1.2, 1.2)], DARK, g)
    for a in ((-70, 300, 120, 17, 1), (40, 320, 150, 20, 3), (120, 290, 105, 15, 4), (-150, 280, 130, 18, 5), (-10, 330, 190, 18, 6), (190, 270, 140, 17, 7)): cloud(*a)
    return Prop(g)
def haze(col=(1, .7, .46), near=95, far=460, top=.5, skip=()):
    """warm air: surfaces far from the camera fade into the horizon colour (seen by the camera only)"""
    for m in D.materials:
        if not m.use_nodes or m in skip: continue
        nt = m.node_tree; o = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']
        if not o or not o[0].inputs['Surface'].is_linked: continue
        src = o[0].inputs['Surface'].links[0].from_socket; N, L = nt.nodes.new, nt.links.new; cd = N('ShaderNodeCameraData'); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = near; mr.inputs['From Max'].default_value = far; mr.inputs['To Max'].default_value = 1; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = .75; ml = N('ShaderNodeMath'); ml.operation = 'MULTIPLY'; lp = N('ShaderNodeLightPath'); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = top
        L(cd.outputs['View Distance'], mr.inputs['Value']); L(mr.outputs[0], pw.inputs[0]); L(pw.outputs[0], ml.inputs[0]); L(lp.outputs['Is Camera Ray'], ml.inputs[1]); L(ml.outputs[0], m2.inputs[0]); e = N('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = .8; mx = N('ShaderNodeMixShader'); L(m2.outputs[0], mx.inputs[0]); L(src, mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o[0].inputs['Surface'])
def golden():
    o = world(); nt = bpy.context.scene.world.node_tree; r = [n for n in nt.nodes if n.type == 'VALTORGB'][0]; e = r.color_ramp.elements
    while len(e) > 2: e.remove(e[1])
    e[0].position = 0; e[0].color = (1, .62, .32, 1); e[1].position = .8; e[1].color = (.05, .2, .62, 1)
    for p, q in ((.07, (1, .78, .55, 1)), (.19, (.42, .7, 1, 1)), (.42, (.1, .4, .95, 1))): e.new(p).color = q
    o.data.energy = 5.4; o.data.color = (1, .76, .5); o.data.angle = R(1.6); o.rotation_euler = (R(54), 0, R(-36)); return o
# ---------- outlines ----------
_ink = []
def ink():
    if not _ink:
        m = D.materials.new('ink'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; g, t, e, x, o = N('ShaderNodeNewGeometry'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeEmission'), N('ShaderNodeMixShader'), N('ShaderNodeOutputMaterial'); e.inputs['Color'].default_value = (.018, .01, .012, 1); e.inputs['Strength'].default_value = 1
        L(g.outputs['Backfacing'], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs['Surface']); _ink.append(m)
    return _ink[0]
def outline(root, th=.05, skip=()):
    """inked border: a slightly bigger shell around every part, of which only the far side is drawn"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); base = root.matrix_world.to_scale().z
    for o in tree_objs(root):
        if o.type not in ('MESH', 'CURVE') or o in skip or o.name.startswith('ink'): continue
        me = D.meshes.new_from_object(o.evaluated_get(dg)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); k = base/max(1e-6, o.matrix_world.to_scale().z)
        for v in bm.verts: v.co += v.normal*th*k
        bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(ink()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); n = D.objects.new('ink', me); link(n, o.parent); n.matrix_local = o.matrix_local.copy()
        for a in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission'): setattr(n, a, False)
# ---------- money ----------
class Money:
    """n play notes in one mesh: falling (wrapped around the camera target) or lying on the ground"""
    def __init__(s, n, img, seed=1, size=1.15):
        q = np.random.default_rng(seed); s.n = n; s.p = q.uniform(0, 1, (n, 3)); s.ph = q.uniform(0, 6.28, (n, 4)); s.w = q.uniform(.7, 1.5, (n, 3)); s.v = q.uniform(2.0, 3.6, n); s.k = size*q.uniform(.85, 1.15, n); u = np.linspace(-.5, .5, 5); s.u = np.repeat(u, 2); s.vv = np.tile([-.5, .5], 5)
        F = [(i*10+2*j, i*10+2*j+2, i*10+2*j+3, i*10+2*j+1) for i in range(n) for j in range(4)]; m = D.meshes.new('money'); m.from_pydata([(0, 0, 0)]*(10*n), [], F); m.polygons.foreach_set('use_smooth', [True]*len(F)); uv = m.uv_layers.new(); li = np.array(F).ravel(); uv.data.foreach_set('uv', np.stack([s.u[li % 10]+.5, s.vv[li % 10]+.5], 1).ravel())
        mt = img_mat(img, .7); b = mt.node_tree.nodes['Principled BSDF']; t = [x for x in mt.node_tree.nodes if x.type == 'TEX_IMAGE'][0]; mt.node_tree.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .22; m.materials.append(mt); s.o = link(D.objects.new('money', m)); s.m = m; s.mt = mt
    def put(s, c, ax, ay, curl, on=None):
        """centres c (n,3); ax, ay = unit vectors along the long and short side; curl bends the note"""
        nrm = np.cross(ax, ay); U = s.u[None, :, None]; V_ = s.vv[None, :, None]; k = (s.k if on is None else s.k*on)[:, None, None]; P = c[:, None]+k*(ax[:, None]*U+ay[:, None]*V_*.46+nrm[:, None]*(curl[:, None, None]*(4*U**2-.5)*.22)); s.m.vertices.foreach_set('co', P.astype(np.float32).ravel()); s.m.update(); s.o.hide_render = False
    def rain(s, t, mid, box=(56, 64, 44), dens=1.0, eye=None, heads=()):
        box = np.array(box, float); w = s.p*box; w[:, 2] -= s.v*t; w[:, 0] += 1.1*np.sin(t*1.3*s.w[:, 0]+s.ph[:, 0]); w[:, 1] += .9*np.cos(t*1.1*s.w[:, 1]+s.ph[:, 1]); lo = np.array(mid, float)-box/2; c = lo+np.mod(w-lo, box); on = (c[:, 2] > .15)*(s.p[:, 0]*7919 % 1 < dens)*1.
        if eye is not None:      # no note right in front of the lens or of a face
            E = np.array(eye, float); on = on*np.clip((np.linalg.norm(c-E, axis=1)-4.5)/3, 0, 1)
            for h, r_ in heads: d = np.array(h, float)-E; u = np.clip(((c-E)@d)/(d@d), 0, 1); on = on*np.clip((np.linalg.norm(c-E-u[:, None]*d, axis=1)-r_)/.7, 0, 1)
        a = s.ph[:, 2]+t*1.6*s.w[:, 0]; b = .75*np.sin(t*3.1*s.w[:, 1]+s.ph[:, 0]); g = .9*np.sin(t*2.6*s.w[:, 2]+s.ph[:, 3]); ax = np.stack([np.cos(a)*np.cos(b), np.sin(a)*np.cos(b), np.sin(b)], 1); up = np.stack([np.sin(g)*np.sin(a), -np.sin(g)*np.cos(a), np.cos(g)], 1); ay = np.cross(up, ax); ay /= np.linalg.norm(ay, axis=1)[:, None]; s.put(c, ax, ay, .9*np.sin(t*5*s.w[:, 1]+s.ph[:, 2]), on)
    def ground(s, x0, x1, y0, y1, avoid=None):
        c = np.stack([x0+(x1-x0)*s.p[:, 0], y0+(y1-y0)*s.p[:, 1], .05+.05*s.p[:, 2]], 1); a = s.ph[:, 2]; ax = np.stack([np.cos(a), np.sin(a), a*0], 1); ay = np.stack([-np.sin(a), np.cos(a), a*0], 1); s.put(c, ax, ay, .5*s.w[:, 0]-.25, None if avoid is None else np.array([0. if avoid(x, y) else 1. for x, y, _ in c]))
def note_prop(mt, size=1.15, curl=.5):
    """one note, for hands"""
    g = empty(); u = np.linspace(-.5, .5, 7); V_ = [(x*size, (4*x*x-.5)*curl*.22*size, z*.46*size) for x in u for z in (-.5, .5)]; o = mesh('nt', V_, [(2*j, 2*j+2, 2*j+3, 2*j+1) for j in range(6)], mt, g); uv = o.data.uv_layers.new()
    for l in o.data.loops: i = l.vertex_index; uv.uv[l.index].vector = (u[i//2]+.5, i % 2)
    return Prop(g)
# ---------- animals and props ----------
class Cat:
    def __init__(s):
        s.g = empty(); fur, st, wh, dk = mat((.95, .5, .14), rough=.75, bump=.5, scale=30), mat((.7, .28, .05), rough=.8), mat((.97, .93, .86), rough=.8), mat((.02, .015, .015), rough=.2, coat=1); s.b = empty(s.g, (0, 0, .74)); puff((.62, 1.25, .62), fur, s.b, n=2.8); puff((.5, .5, .5), wh, s.b, (0, -.46, -.05), n=2.6)
        for y in (-.1, .2, .5): torus(.3, .05, st, s.b, (0, y, .02), rot=(90, 0, 0), sc=(1.02, 1.02, 1), a=18, b=6)
        s.h = empty(s.b, (0, -.68, .5)); puff((.9, .74, .76), fur, s.h, n=2.8); puff((.42, .3, .28), wh, s.h, (0, -.34, -.14), n=2.4); puff((.13, .1, .09), mat((.95, .4, .45), rough=.4), s.h, (0, -.49, -.07), n=2.2, res=6)
        for q in (-1, 1):
            cyl(.22, .36, fur, s.h, (q*.27, .02, .27), 12, .02); puff((.2, .1, .26), mat((.55, .85, .2), rough=.2, coat=1, emit=.2), s.h, (q*.21, -.34, .07), n=2.1, res=8); puff((.08, .06, .22), dk, s.h, (q*.21, -.385, .07), n=2.1, res=6)
            for k in (-1, 0, 1): tube([(q*.16, -.44, -.12+k*.03), (q*.5, -.5, -.1+k*.1)], .012, wh, s.h, res=2)
        for x in (-.08, 0, .08): boxes([(x*1.6, -.34, .3, .05, .1, .16)], st, s.h)
        s.l = []
        for x in (-.2, .2):
            for y in (-.42, .42): p = empty(s.b, (x, y, -.2)); puff((.2, .22, .56), fur, p, (0, 0, -.24), n=3.2, res=8); puff((.22, .28, .16), wh, p, (0, -.03, -.47), n=3, res=8); s.l.append(p)
        s.t = empty(s.b, (0, .58, .15)); tube([(0, 0, 0), (0, .3, .1), (0, .5, .5), (0, .36, .95)], [.1, .1, .09, .06], fur, s.t); outline(s.g, .035); s.P = Prop(s.g)
    def at(s, x, y, rz, t, k=1, mode='sit', hx=0, hz=0, z=0):
        s.P.put((x, y, z), k, (0, 0, rz)); s.t.rotation_euler = (0, R(20*math.sin(t*3)), 0); s.h.rotation_euler = (R(hx+3*math.sin(t*2.2)), 0, R(hz+6*math.sin(t*1.4)))
        for i, l in enumerate(s.l): l.rotation_euler = (R(34*math.sin(t*11+(0, math.pi, math.pi, 0)[i])) if mode == 'walk' else 0, 0, 0)
def mouse():
    g = empty(); m = mat((.6, .58, .62), rough=.8, bump=.4, scale=40); pk = mat((1, .6, .65), rough=.6); dk = mat((.02, .015, .015), rough=.2, coat=1); puff((.62, .9, .6), m, g, (0, .1, .36), n=2.3); puff((.5, .6, .46), m, g, (0, -.4, .5), n=2.2); puff((.12, .12, .1), pk, g, (0, -.72, .48), n=2, res=6)
    for q in (-1, 1): puff((.36, .1, .36), m, g, (q*.24, -.28, .82), n=2.1, res=8); puff((.24, .1, .24), pk, g, (q*.24, -.315, .82), n=2.1, res=7); puff((.1, .06, .12), dk, g, (q*.13, -.64, .6), n=2, res=6); puff((.18, .3, .12), pk, g, (q*.2, -.3, .07), n=2.4, res=6)
    tube([(0, .5, .3), (.1, .8, .12), (.35, 1.0, .1), (.5, 1.3, .2)], [.05, .04, .035, .02], pk, g); outline(g, .03); return Prop(g)
def sack(mt):
    g = empty(); c_ = cloth((.62, .42, .22)); puff((2.3, 2.0, 2.2), c_, g, (0, 0, 1.1), n=3, taper=.14); torus(.78, .16, c_, g, (0, 0, 2.2), sc=(1, .9, 1)); torus(.8, .07, mat((.8, .12, .08), rough=.7), g, (0, 0, 2.0), sc=(1, .9, 1)); q = random.Random(4)
    for i in range(16):
        n = note_prop(mt, 1.05, .7).root; n.parent = g; a = q.uniform(0, 6.28); n.location = (.42*math.cos(a), .36*math.sin(a), 2.35+q.uniform(0, .55)); n.rotation_euler = (q.uniform(-.7, .7), q.uniform(-1.4, 1.4), a)
    puff((1.0, .1, 1.0), mat((1, .78, .1), rough=.6), g, (0, -.98, 1.15), n=2); outline(g, .05, [o for o in tree_objs(g) if o.name.startswith('nt')]); return Prop(g)
def umbrella(c1, c2):
    g = empty(); n = 16; R0 = 2.15; rings = [(0, 1.0), (.55, .86), (.85, .5), (1, 0)]
    for j, cc in enumerate((c1, c2)):
        V, F = [], []
        for i in range(j, n, 2):
            a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n
            for q in range(3):
                (ra, za), (rb, zb) = rings[q], rings[q+1]; m = len(V); V += [(R0*r_*math.cos(a), R0*r_*math.sin(a), 1.0*z_) for r_, z_, a in ((ra, za, a0), (rb, zb, a0), (rb, zb, a1), (ra, za, a1))]; F.append((m, m+1, m+2, m+3))
        mesh('um', V, F, cloth(cc), g, smooth=False)
    tube([(0, 0, 1.15), (0, 0, -2.3)], .06, STEEL, g); tube([(0, 0, -2.3), (0, -.08, -2.55), (0, -.28, -2.5), (0, -.3, -2.3)], .08, mat((.35, .15, .05)), g); outline(g, .035); return Prop(g)
def kiosk(faces):
    g = empty(); gr = mat((.06, .5, .24), rough=.5, coat=.2); wh = mat((.96, .95, .92), rough=.5); boxes([(0, 0, 1.5, 8.6, 1.5, 3.0), (0, 2.9, 3.6, 8.6, .3, 7.2), (-4.15, 1.6, 3.6, .3, 2.8, 7.2), (4.15, 1.6, 3.6, .3, 2.8, 7.2), (0, 1.35, 7.3, 9.6, 4.8, .5)], wh, g); boxes([(0, 0, 3.08, 9.0, 1.9, .22), (0, -.78, .3, 8.7, .1, .6), (0, 1.2, 7.62, 9.8, 5.4, .18)], gr, g); quad(7.6, 2.06, img_mat(faces+'/med.png'), g, (0, -1.52, 8.3)); boxes([(0, -1.4, 8.3, 7.9, .2, 2.3)], gr, g); boxes([(0, -.79, 1.7, .55, .1, 1.7), (-.56, -.79, 1.7, .57, .1, .55), (.56, -.79, 1.7, .57, .1, .55)], gr, g)
    q = random.Random(2); cs = [mat(c_, rough=.5) for c_ in ((.9, .2, .15), (.15, .45, .85), (1, .75, .1), (.95, .95, .95), (.2, .7, .45))]; L = [[] for _ in cs]; boxes([(0, 2.55, z, 8.2, .7, .1) for z in (3.4, 4.55, 5.7)], wh, g)
    for z in (3.45, 4.6, 5.75):
        x = -3.9
        while x < 3.8: w = q.uniform(.25, .55); h = q.uniform(.45, .85); L[q.randrange(5)].append((x+w/2, 2.5, z+h/2, w*.9, .4, h)); x += w+.05
    for l, c_ in zip(L, cs): boxes(l, c_, g)
    boxes([(s*4.3, -1.1, 5.1, .22, .22, 4.2) for s in (-1, 1)], STEEL, g); return Prop(g)
def medicine():
    g = empty(); cyl(.34, .9, mat((.55, .2, .05), rough=.15, coat=1), g, (0, 0, 0), 22); cyl(.35, .42, mat((.97, .95, .9), rough=.6), g, (0, 0, .24), 22); cyl(.2, .2, mat((.55, .2, .05), rough=.15, coat=1), g, (0, 0, .9), 18); cyl(.25, .26, WHITE, g, (0, 0, 1.06), 18); boxes([(0, -.35, .45, .1, .03, .3), (0, -.36, .45, .3, .03, .1)], mat((.06, .55, .25)), g); outline(g, .03); return Prop(g)
def room(faces):
    """home at golden hour: big window, bed, warm lamp"""
    g = empty(); W, Dp, H = 7.4, 7.0, 10.4; wall = mat((1, .72, .42), rough=.9, bump=.1, scale=5); lo = mat((.72, .34, .22), rough=.8); wd = mat((.42, .2, .08), rough=.55, bump=.3, scale=10); ym, L = -2.5, 19; x0, x1, z0, z1 = -5.6, 1.5, 2.3, 7.9
    boxes([(0, ym, -.1, 2*W, L, .2)], mat((.86, .66, .46), rough=.4, coat=.2), g); boxes([(-W+i*1.3, ym, .003, .05, L, .01) for i in range(12)], mat((.55, .36, .2), rough=.6), g)
    boxes([((x0-W)/2, Dp, H/2, x0+W, .3, H), ((x1+W)/2, Dp, H/2, W-x1, .3, H), ((x0+x1)/2, Dp, z0/2, x1-x0, .3, z0), ((x0+x1)/2, Dp, (z1+H)/2, x1-x0, .3, H-z1)]+[(s*W, ym, H/2, .2, L, H) for s in (-1, 1)], wall, g); boxes([((x1+W)/2, Dp-.2, .55, W-x1, .1, 1.1), ((x0+x1)/2, Dp-.2, .55, x1-x0, .1, 1.1), (s_ := (x0-W)/2, Dp-.2, .55, x0+W, .1, 1.1)]+[(s*(W-.12), ym, .55, .1, L, 1.1) for s in (-1, 1)], lo, g)
    NS = [boxes([(0, 0, H+.1, 2*W+.4, 14.4, .2)], mat((.98, .93, .84), rough=.9, emit=.2), g), boxes([(0, y, H-.15, 2*W, .35, .36) for y in (-4, -.4, 3.2, 6.4)], wd, g)]
    for o in NS: o.visible_shadow = False
    boxes([((x0+x1)/2, Dp-.1, z, x1-x0+.7, .5, .3) for z in (z0-.1, z1+.1)]+[(x, Dp-.1, (z0+z1)/2, .3, .5, z1-z0+.4) for x in (x0-.15, x1+.15)], WHITE, g); boxes([((x0+x1)/2, Dp-.35, z0-.05, x1-x0+1, .9, .18)], WHITE, g); o = quad(50, 36, img_mat(faces+'/view.png', 1), g, (-2, 34, 11)); mt = o.data.materials[0]; b = mt.node_tree.nodes['Principled BSDF']; t = [n for n in mt.node_tree.nodes if n.type == 'TEX_IMAGE'][0]; mt.node_tree.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.7; b.inputs['Base Color'].default_value = (0, 0, 0, 1); mt.node_tree.links.remove(b.inputs['Base Color'].links[0])
    for s, x in ((-1, x0-.5), (1, x1+.5)): puff((1.0, .4, 6.6), cloth((.85, .28, .2)), g, (x, Dp-.55, 5.2), n=4); torus(.5, .1, mat((1, .75, .2)), g, (x, Dp-.55, 4.2), sc=(1, .5, 1), a=18, b=6)
    tube([(x0-1.3, Dp-.55, 8.5), (x1+1.3, Dp-.55, 8.5)], .08, wd, g)
    # bed with the head end at the back wall
    bx = 4.55; box((4.3, 7.4, .9), wd, g, (bx, 2.9, .55), 12); box((4.1, 7.1, .6), cloth((.96, .93, .88)), g, (bx, 2.9, 1.2), 7); box((4.5, .4, 4.0), wd, g, (bx, 6.55, 2.0), 9); puff((2.9, 1.1, 1.8), cloth((.98, .96, .92)), g, (bx, 5.9, 2.35), n=3.4, rot=(-16, 0, 0))
    quad(1.9, 1.52, img_mat(faces+'/photo.png'), g, (4.5, Dp-.34, 6.6)); boxes([(4.5, Dp-.22, 6.6, 2.15, .1, 1.77)], wd, g)
    box((1.2, 1.2, 1.9), wd, g, (1.75, 5.7, .95), 12); cyl(.1, .9, STEEL, g, (1.75, 5.9, 1.9), 12); cyl(.62, .85, mat((1, .85, .55), rough=.8, emit=1.1), g, (1.75, 5.9, 2.6), 22, .36)
    puff((7.4, 5.2, .1), cloth((.75, .14, .12), col2=(.95, .75, .35), pat='h', pscale=1), g, (-1.6, .6, .03), n=8); leafy(g, -6.3, 5.3, .78, 4); box((1.6, 1.5, .25), wd, g, (-6.2, .6, 1.5), 9); boxes([(-6.2+a, .6+b, .75, .14, .14, 1.4) for a in (-.6, .6) for b in (-.55, .55)], wd, g); cyl(.24, .8, mat((.3, .6, .85), rough=.1, coat=1), g, (-6.3, .7, 1.62), 18); cyl(.16, .4, STEEL, g, (-5.9, .4, 1.62), 14)
    return Prop(g)
