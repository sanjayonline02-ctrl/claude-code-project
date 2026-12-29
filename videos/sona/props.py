"""Train set, dream bubble, sea, boat, fish, dinosaur, ice cream, engine cab. Uses ../gussa/kit.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))+'/../gussa')
from kit import *
W2, ZC = 3.75, 6.7
def tree_objs(o):
    a, st = [], [o]
    while st: q = st.pop(); a.append(q); st += list(q.children)
    return a
class Prop:
    def __init__(s, root): s.root = root; s.o = tree_objs(root)
    def show(s, v):
        for q in s.o: q.hide_render = not v
    def put(s, p, k=1, rot=(0, 0, 0)): s.show(1); s.root.location = p; s.root.scale = (k,)*3 if not hasattr(k, '__len__') else k; s.root.rotation_euler = [R(a) for a in rot]
def pic_mat(path, em=.75):
    m = img_mat(path, .8); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]; nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = em; return m
def disc(rad, mt, parent, loc=(0, 0, 0), n=40):
    v = [(rad*math.cos(2*math.pi*i/n), 0, rad*math.sin(2*math.pi*i/n)) for i in range(n)]; o = mesh('d', v, [tuple(range(n))], mt, parent, loc, smooth=False); uv = o.data.uv_layers.new()
    for l in o.data.loops: x, _, z = v[l.vertex_index]; uv.uv[l.index].vector = (.5+x/rad/2, .5+z/rad/2)
    return o
def quad(w, h, mt, parent, loc):
    o = mesh('q', [(-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2)], [(0, 1, 2, 3)], mt, parent, loc, smooth=False); uv = o.data.uv_layers.new()
    for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.uv[i].vector = p
    return o
def glassy(col, alpha, rough=.06, emit=0):
    m = mat(col, rough=rough, coat=.5, emit=emit).copy(); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = alpha; return m
CREAM, TEAL, ORNG, STEEL = mat((.9, .8, .58), rough=.6), mat((.03, .36, .42), rough=.45, coat=.2), cloth((.92, .3, .04)), mat((.75, .77, .8), rough=.25, metal=1)
def box(sz, mt, g, loc, n=16): return puff(sz, mt, g, loc, n=n, res=8)
def shell(g, y0, y1, pitch, back=True, roof=True):
    """floor, side walls with window holes, roof"""
    L = y1-y0; ym = (y0+y1)/2; box((2*W2+.4, L, .3), mat((.36, .2, .13), rough=.55, coat=.2, col2=(.27, .14, .09), pat='v', pscale=1.2), g, (0, ym, -.15), 40)
    box((2.0, L, .04), mat((.7, .1, .08), rough=.8, bump=.3), g, (0, ym, .02), 40)
    for s in (-1, 1):
        box((.3, L, 2.5), TEAL, g, (s*W2, ym, 1.25), 40); box((.42, L, .16), STEEL, g, (s*(W2-.04), ym, 2.52), 30); box((.3, L, 1.7), CREAM, g, (s*W2, ym, 5.85), 40); box((.4, L, .14), mat((.85, .25, .05), rough=.5), g, (s*(W2-.04), ym, 5.0), 30)
        y = y0
        while y <= y1+.01: box((.34, .8, 2.6), CREAM, g, (s*W2, y, 3.75), 10); y += pitch
    if back:
        box((2*W2, .3, 7), CREAM, g, (0, y1, 3.4), 40); box((2*W2, .36, 1.6), TEAL, g, (0, y1, .8), 40); box((2.3, .3, 5), mat((.5, .24, .1), rough=.5, coat=.2), g, (0, y1-.12, 2.5), 14); box((1.3, .3, 1.5), mat((.35, .65, .9), rough=.1, emit=.3), g, (0, y1-.2, 3.7), 8)
def carriage(faces):
    g = empty(); shell(g, -9, 18, 4.5); lamp = mat((1, .95, .82), rough=.5, emit=3.2)
    for s in (-1, 1):
        for y in (2, 6.5, 11, 15.3):   # benches face the camera
            box((2.35, 1.5, .5), ORNG, g, (s*2.45, y, .42), 6); puff((2.35, .42, 2.1), ORNG, g, (s*2.45, y+.92, 1.65), n=5, res=10); box((2.1, 1.2, .22), mat((.1, .1, .12)), g, (s*2.45, y, .12)); puff((1.5, .16, .42), mat((.95, .9, .8), rough=.8), g, (s*2.45, y+.72, 2.4), n=5, res=8)
    quad(3.5, 2.63/4, img_mat(faces+'/board.png'), g, (0, 17.75, 5.6)); C = Prop(g)
    g = empty(); q = mat((1, .74, .36), rough=.7, emit=.16); rb = mat((.9, .28, .06), rough=.6, emit=.1)
    def panel(par, y, w=4.5): box((2*W2+.4, w, .26), q, par, (0, y, ZC), 30); box((2*W2, .34, .3), rb, par, (0, y+w/2-.1, ZC-.06), 12); box((1.0, w, .1), mat((.05, .55, .6), rough=.6, emit=.1), par, (0, y, ZC-.13), 30); [box((.75, w*.62, .1), lamp, par, (x, y, ZC-.16), 8) for x in (-1.9, 1.9)]
    for y in (-6.75, 15.75): panel(g, y)
    RF = Prop(g); g = empty(); [panel(g, y) for y in (-2.25, 2.25, 6.75, 11.25)]; [tube([(s*1.25, -9, 6.25), (s*1.25, 18, 6.25)], .05, STEEL, g) for s in (-1, 1)]; RM = Prop(g)
    g = empty(); rnd = random.Random(4); V, F = [], []        # torn rim
    for s in (-1, 1):
        for i in range(22): a = i*.82-4.5; k = len(V); w = rnd.uniform(.3, 1.3); V += [(s*W2, a, ZC), (s*W2, a+.84, ZC), (s*(W2-w), a+.42, ZC+rnd.uniform(-.7, .5))]; F.append((k, k+1, k+2))
    for i in range(10): a = -W2+i*.75; k = len(V); V += [(a, 13.5, ZC), (a+.78, 13.5, ZC), (a+.4, 13.5-rnd.uniform(.4, 1.6), ZC-rnd.uniform(0, .6))]; F.append((k, k+1, k+2))
    for i in range(10): a = -W2+i*.75; k = len(V); V += [(a, -4.5, ZC), (a+.78, -4.5, ZC), (a+.4, -4.5+rnd.uniform(.3, 1.3), ZC-rnd.uniform(0, .5))]; F.append((k, k+1, k+2))
    mesh('rim', V, F, q, g, smooth=False); RIM = Prop(g)
    SH = []
    for i in range(12): g = empty(); a = rnd.uniform(.6, 1.2); box((a*1.5, a, .16), q if i % 3 else STEEL, g, (0, 0, 0), 9); SH.append(Prop(g))
    HD = []
    for s in (-1, 1):
        for y in (-1, 1.4, 3.8, 6.2, 8.6, 11, 13.4): g = empty(None, (s*1.25, y, 6.22)); tube([(0, 0, 0), (0, 0, -.62)], .045, cloth((.9, .85, .7)), g); torus(.2, .05, mat((.9, .1, .05), rough=.4, coat=.3), g, (0, 0, -.84), rot=(90, 0, 0), a=20, b=8); P = Prop(g); P.y = y; HD.append(P)
    return C, RF, RM, RIM, SH, HD
def cab(faces):
    g = empty(); shell(g, -9, 5.2, 4.7, back=False)
    for s in (-1, 1): box((2.5, .3, 7), CREAM, g, (s*2.55, 5.2, 3.4), 30); box((2.5, .36, 1.6), TEAL, g, (s*2.55, 5.2, .8), 30); box((.22, .5, 5.1), STEEL, g, (s*1.35, 5.1, 2.55), 10)
    box((2.9, .34, 1.7), CREAM, g, (0, 5.2, 5.9), 30); box((2*W2+.4, 14.4, .26), mat((1, .74, .36), rough=.7, emit=.16), g, (0, -2, 9.3), 30); [box((.75, 2.4, .1), mat((1, .95, .82), emit=3.2), g, (x, .5, 9.14), 8) for x in (-1.9, 1.9)]; box((2*W2, .3, 2.8), mat((1, .74, .36), rough=.7, emit=.05), g, (0, 5.2, 7.95), 30); box((2*W2, .4, .2), mat((.85, .25, .05)), g, (0, 5.1, 6.6), 12); [box((.3, 14, 2.8), CREAM, g, (x*W2, -2, 7.95), 30) for x in (-1, 1)]
    box((3.4, .2, 5), mat((.55, .3, .12), rough=.6, emit=.12), g, (0, 11, 2.4)); box((3.4, 6, .2), mat((.7, .1, .08)), g, (0, 8, -.1)); box((.75, .1, .75), mat((1, .95, .8), emit=2.5), g, (0, 10.8, 4.4), 4)
    dk = mat((.05, .13, .2), rough=.4, coat=.4); puff((7, 1.7, 1.35), dk, g, (0, -1.5, .62), n=8); puff((6.6, .5, .5), mat((.08, .2, .3), rough=.4, coat=.4), g, (0, -2.2, 1.3), n=5)
    for i, (x, c) in enumerate(((-2.6, (.95, .12, .06)), (-2.1, (1, .7, .05)), (-1.6, (.1, .75, .2)), (1.7, (.1, .4, .95)), (2.2, (.95, .12, .06)), (2.7, (1, .7, .05)))): puff((.34, .24, .34), mat(c, rough=.3, emit=.9), g, (x, -2.42, 1.32), n=2.4)
    for x in (-.75, 0, .75): torus(.3, .06, STEEL, g, (x, -2.46, 1.34), rot=(90, 0, 0)); disc(.29, mat((.95, .93, .85), emit=.4), g, (x, -2.46, 1.34)); box((.05, .05, .25), mat((.9, .05, .03)), g, (x+.05, -2.5, 1.42), 6)
    for x in (-1.5, 1.5): tube([(x, -1.5, 1.2), (x, -1.7, 2.0)], .07, STEEL, g); puff((.3, .3, .3), mat((.9, .05, .03), rough=.3, coat=.5), g, (x, -1.72, 2.08), n=2.2)
    box((2.2, 1.4, .5), mat((.12, .1, .1), rough=.5), g, (0, .7, .5), 6); puff((2.1, .45, 2.9), mat((.16, .13, .12), rough=.5), g, (0, 1.55, 2), n=5)
    box((2.0, .12, 1.52), mat((.4, .18, .07)), g, (2.35, 4.98, 5.0)); quad(1.86, 1.4, img_mat(faces+'/sign.png'), g, (2.35, 4.9, 5.0))
    for k, c in enumerate(((1, .36, .02), (1, .66, .03))):     # marigold garlands
        for a, z, w, dz in ((0, 6.35, 3.5, .55), ):
            balls([((-w+2*w*i/54, 4.8, z-dz*abs(math.sin(i/54*math.pi*4))), .15) for i in range(k, 55, 2)], mat(c, rough=.8, emit=.12), g, 4)
        balls([((x, 4.8, 6.3-.24*i), .15) for x in (-3.4, 3.4) for i in range(k, 9, 2)], mat(c, rough=.8, emit=.12), g, 4)
    box((1.3, .12, 1.3), mat((.8, .1, .08), rough=.4), g, (-2.4, 4.98, 5.0), 3); puff((1.1, .14, 1.1), mat((1, .97, .9), emit=.2), g, (-2.4, 4.92, 5.0), n=2); box((.07, .06, .42), mat((.02, .02, .02)), g, (-2.4, 4.8, 5.17), 6); box((.32, .06, .07), mat((.02, .02, .02)), g, (-2.26, 4.8, 5.0), 6)
    return Prop(g)
class Scenery:
    """bushes, poles and houses that rush past the windows"""
    def __init__(s):
        s.L = 132; s.it = []; rnd = random.Random(2); g = empty(); box((160, 220, .4), mat((.26, .5, .08), rough=1, col2=(.5, .5, .1), vary=.7, pscale=.12), g, (0, 40, -2.6), 40); s.g = Prop(g)
        for i in range(30):
            sd = -1 if i % 2 else 1; g = empty(); k = i % 5; x = sd*rnd.uniform(9, 20)
            if k == 0: box((.35, .35, 9), mat((.4, .25, .15)), g, (0, 0, 1.5)); box((2.4, .2, .25), mat((.4, .25, .15)), g, (0, 0, 5.2)); x = sd*7.5
            elif k == 3: box((5, 5, 4.5), mat(rnd.choice(((.9, .5, .3), (.3, .6, .8), (.95, .8, .4))), rough=.9), g, (0, 0, -.4)); box((5.8, 5.8, .6), mat((.7, .15, .08)), g, (0, 0, 2.1)); x = sd*rnd.uniform(16, 24)
            else: balls([((rnd.uniform(-1.5, 1.5), rnd.uniform(-1.5, 1.5), 2.2+rnd.uniform(-1, 1.4)), rnd.uniform(1.2, 2)) for _ in range(6)], mat((.1, .42+.12*rnd.random(), .06), rough=.9), g, 7); box((.6, .6, 5), mat((.3, .16, .08)), g, (0, 0, -.2))
            s.it.append((Prop(g), x, i*s.L/30))
        for a in ((-34, 60, 22, 6, 1), (30, 70, 26, 7, 2), (-2, 80, 34, 7, 3), (-20, 30, 24, 5, 4), (22, 26, 25, 5, 5), (3, 34, 27, 5, 6)): cloud(*a)
    def at(s, dist):
        s.g.show(1)
        for P, x, y in s.it: P.show(1); P.root.location = (x, (y+dist) % s.L-30, 0)
class Bubble:
    def __init__(s, faces, pics):
        g = empty(); wm = mat((1, 1, 1), rough=.9, emit=.35); rnd = random.Random(1); balls([((1.36*math.cos(a), .12, 1.36*math.sin(a)), .4+.09*(i % 2)) for i, a in enumerate(np.linspace(0, 2*math.pi, 15)[:-1])]+[((0, .3, 0), (1.4, .3, 1.4))], wm, g, 10)
        s.P = Prop(g); s.pic = {n: disc(1.3, pic_mat(f'{faces}/{n}.png'), g, (0, -.08, 0)) for n in pics if os.path.exists(f'{faces}/{n}.png')}; s.tr = [Prop(puff((q, q, q), wm, None, n=2)) for q in (.3, .46)]
    def hide(s): s.P.show(0); [d.__setattr__('hide_render', True) for d in s.pic.values()]; [q.show(0) for q in s.tr]
    def at(s, pic, p, k, head=None, t=0, rz=0):
        if k <= .02: return
        s.P.put((p[0], p[1], p[2]+.05*math.sin(t*3)), (k*(1+.02*math.sin(t*7)), k, k*(1-.02*math.sin(t*7))), (0, 2*math.sin(t*2), rz)); s.pic.get(pic, list(s.pic.values())[0]).hide_render = False
        if head:
            a, b = Vector(head), Vector(p); d = (b-a); d = d*(1-1.75*k/max(d.length, .1))
            for i, q in enumerate(s.tr): q.put(a+d*(.3+.45*i)+Vector((0, 0, .03*math.sin(t*4+i))), min(1, k*1.3))
class Sea:
    def __init__(s):
        nx, ny = 22, 70; s.x, s.y = [a.ravel() for a in np.meshgrid(np.linspace(-W2+.12, W2-.12, nx), np.linspace(-12, 17.8, ny))]; f = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]
        s.o = mesh('sea', np.stack([s.x, s.y, s.x*0], 1), f, glassy((.015, .3, .72), .86, emit=.06)); s.P = Prop(s.o); fm = mat((1, 1, 1), rough=.9, emit=.3); rnd = random.Random(3); s.f = []
        for i in range(26): sd = rnd.choice((-1, 1)); s.f.append((Prop(balls([((rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), 0), (rnd.uniform(.12, .26), rnd.uniform(.12, .26), .06)) for _ in range(4)], fm, None, 5)), sd*rnd.uniform(1.2, W2-.4), rnd.uniform(-4, 15)))
    def h(s, x, y, t, a=1): return a*(.17*np.sin(1.1*y+3.1*t)+.12*np.sin(1.7*x-2.6*t+.6*y)+.05*np.sin(3.1*x+2.3*y+5*t))
    def at(s, z, t, a=1):
        s.P.show(1); s.o.data.vertices.foreach_set('co', np.stack([s.x, s.y, z+s.h(s.x, s.y, t, a)], 1).astype(np.float32).ravel()); s.o.data.update()
        for P, x, y in s.f: P.put((x, y, z+s.h(x, y, t, a)+.02))
def boat():
    g = empty(); wd = mat((.5, .2, .07), rough=.5, bump=.3, scale=8, coat=.2); v, f = puff_v((3.5, 1.9, 1.5), 3.2, res=14); v = v.copy(); v[:, 0] *= 1+.22*(v[:, 2]/.75); v[:, 1] *= 1+.12*(v[:, 2]/.75); v[:, 2] = np.minimum(v[:, 2], .35); mesh('hull', v, f, wd, g); torus(1, .1, mat((.95, .85, .6), rough=.6), g, (0, 0, .36), sc=(1.88, .98, 1)); puff((3.2, 1.6, .1), mat((.25, .1, .04)), g, (0, 0, .33), n=3)
    tube([(1.2, .55, .2), (1.2, .55, 4.5)], .07, wd, g); mesh('sail', [(1.1, .6, 1.2), (1.1, .6, 4.4), (-2.3, .7, 1.5), (-.8, .95, 2.7)], [(0, 1, 3), (0, 3, 2)], mat((.95, .12, .06), rough=.8, emit=.25), g); return Prop(g)
def fish(col, col2):
    g = empty(); m = mat(col, rough=.3, coat=.5); puff((1.15, .55, .8), m, g, n=2.2); c2 = mat(col2, rough=.4)
    mesh('tail', [(.45, 0, 0), (1.0, .05, .45), (.85, 0, 0), (1.0, -.05, -.45)], [(0, 1, 2), (0, 2, 3)], c2, g, smooth=False); mesh('fin', [(-.2, 0, .35), (.35, 0, .3), (.2, 0, .72)], [(0, 1, 2)], c2, g, smooth=False); puff((.16, .6, .74), c2, g, (-.05, 0, 0), n=2.2)
    for s in (-1, 1): puff((.26, .14, .28), mat((1, 1, 1), rough=.2), g, (-.33, s*.22, .12), n=2); puff((.13, .08, .15), mat((.01, .01, .01), rough=.1), g, (-.37, s*.29, .12), n=2)
    torus(.07, .035, mat((.9, .3, .3)), g, (-.57, 0, -.06), rot=(0, 90, 0), a=14, b=8); return Prop(g)
def icecream():
    g = empty(); cone = mat((.8, .45, .16), rough=.7, bump=.6, scale=9, col2=(.6, .28, .08), pat='check', pscale=2.6); n = 28; v = [(math.cos(2*math.pi*i/n), math.sin(2*math.pi*i/n), 2.4) for i in range(n)]+[(0, 0, 0)]; mesh('cone', v, [(i, (i+1) % n, n) for i in range(n)], cone, g); torus(.98, .16, cone, g, (0, 0, 2.38))
    for p, r_, c in (((-.52, 0, 2.85), .82, (1, .28, .48)), ((.55, .1, 2.85), .8, (.22, .09, .04)), ((0, -.1, 3.75), .82, (1, .86, .6))): puff((2*r_,)*3, mat(c, rough=.45, coat=.3, bump=.5, scale=5), g, p, n=2.15); torus(r_*.86, .15, mat(c, rough=.45, coat=.3), g, (p[0], p[1], p[2]-r_*.45), a=26, b=8)
    puff((.44, .44, .44), mat((.85, .01, .03), rough=.15, coat=1), g, (0, -.1, 4.7), n=2.1); tube([(0, -.1, 4.85), (.08, -.1, 5.1), (.25, -.1, 5.25)], .03, mat((.15, .35, .05)), g); rnd = random.Random(7)
    for c in ((.1, .5, 1), (1, .85, .05), (.2, .85, .3)): balls([((.0+.8*math.cos(a)*math.cos(b), -.1+.8*math.sin(a)*math.cos(b), 3.75+.8*math.sin(b)), .06) for a, b in [(rnd.uniform(3.4, 6), rnd.uniform(.1, 1.2)) for _ in range(9)]], mat(c, rough=.4), g, 4)
    return Prop(g)
def laddu(): g = empty(); rnd = random.Random(5); balls([((0, 0, 0), .46)]+[tuple([tuple(Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()*.44), .09]) for _ in range(150)], mat((1, .5, .03), rough=.4, coat=.4), g, 5); return Prop(g)
class Dino:
    def __init__(s):
        G = mat((.1, .52, .1), rough=.5, coat=.15, bump=.25, scale=7); B = mat((.75, .85, .35), rough=.6); O = mat((1, .4, .03), rough=.5); W = mat((1, 1, .96), rough=.25, coat=.3); s.root = g = empty(); s.b = b = empty(g, (0, 0, 1.5))
        puff((2.5, 2.3, 2.9), G, b, (0, 0, .55), n=2.9, taper=.14); puff((1.8, .6, 2.3), B, b, (0, -.98, .45), n=2.7); s.legs = []
        for x in (-1, 1): h = empty(g, (x*.95, 0, 1.2)); puff((1.15, 1.5, 1.4), G, h, (0, 0, -.2), n=3); puff((1.1, 1.7, .55), G, h, (0, -.35, -.93), n=3); [puff((.26, .34, .28), W, h, (q, -1.2, -.98), n=2.3) for q in (-.32, 0, .32)]; s.legs.append(h)
        s.arms = []
        for x in (-1, 1): a = empty(b, (x*1.05, -.75, 1.15)); puff((.4, .85, .42), G, a, (0, -.35, 0), n=2.6); [puff((.12, .26, .13), W, a, (q, -.82, -.05), n=2.2) for q in (-.1, .1)]; s.arms.append(a)
        s.n = n = empty(b, (0, -.1, 1.75)); puff((1.5, 1.4, 1.5), G, n, (0, 0, .3), n=2.8); s.h = h = empty(n, (0, -.15, .95)); puff((2.3, 2.2, 1.35), G, h, (0, -.35, .62), n=3.4); puff((1.95, 1.2, .95), G, h, (0, -1.25, .42), n=3)
        for x in (-1, 1): puff((.72, .5, .82), W, h, (x*.58, -1.12, 1.18), n=2.1); puff((.18, .16, .13), mat((.03, .15, .03)), h, (x*.3, -1.86, .68), n=2.2)
        s.pu = [puff((.34, .2, .42), mat((.01, .01, .01), rough=.08, coat=1), h, (x*.55, -1.33, 1.16), n=2.1) for x in (-1, 1)]; s.brow = [puff((.8, .28, .2), mat((.04, .28, .05)), h, (x*.6, -1.2, 1.62), n=3, rot=(0, -x*20, 0)) for x in (-1, 1)]
        s.up = [puff((.76, .56, .86), G, h, (x*.58, -1.1, 1.2), n=2.1) for x in (-1, 1)]; [q.data.materials.clear() or q.data.materials.append(mat((.02, .02, .02))) for q in ()]
        s.arc = [tube([(x*.58-.24, -1.42, 1.12), (x*.58-.12, -1.46, 1.3), (x*.58+.12, -1.46, 1.3), (x*.58+.24, -1.42, 1.12)], .05, mat((.02, .02, .02)), h) for x in (-1, 1)]
        for i in range(5): x = -.66+.33*i; mesh('t', [(x-.13, -1.78, .08), (x+.13, -1.78, .08), (x, -1.66, .08), (x, -1.76, -.24)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], W, h, smooth=False)
        s.j = j = empty(h, (0, -.2, .1)); puff((1.85, 2.0, .5), G, j, (0, -.65, -.18), n=3); puff((1.5, 1.6, .1), mat((.5, .02, .05), rough=.4), j, (0, -.68, .06), n=3); s.tong = puff((.75, 1.5, .16), mat((1, .25, .35), rough=.35, coat=.4), j, (0, -.95, .13), n=2.6)
        for p, r_ in (((0, .55, 1.35), .5), ((0, .85, .6), .55)): puff((.22, r_*1.3, r_*1.6), O, h, p, n=2.3)
        [puff((.24, .8, .95), O, b, (0, 1.12-.05*i, 1.5-i*.8), n=2.3) for i in range(2)]; s.tail = []; par = b; loc = (0, .85, -.45)
        for i in range(7): q = empty(par, loc); w = 1.35*(1-i*.125); puff((w, 1.15, w), G, q, (0, .42, 0), n=2.5); puff((.18, .5, .5*(1-i*.08)), O, q, (0, .45, w*.55), n=2.3); s.tail.append(q); par = q; loc = (0, .8, 0)
        s.o = tree_objs(g)
    def show(s, v):
        for q in s.o: q.hide_render = not v
    def at(s, p, k, t, rz=0, jaw=0, wag=0, hy=0, hp=0, hr=0, happy=0, tup=8, lean=0, bob=.04):
        s.show(1); s.root.location = p; s.root.scale = (k,)*3 if not hasattr(k, '__len__') else k; s.root.rotation_euler = (0, 0, R(rz)); s.b.rotation_euler = (R(-lean), R(5*wag*math.sin(t*17)), 0); s.b.location = (0, 0, 1.5+bob*math.sin(t*6)); s.h.rotation_euler = (R(hp), R(hr), R(hy)); s.n.rotation_euler = (R(hp*.3), 0, R(hy*.4)); s.j.rotation_euler = (R(jaw), 0, 0)
        for i, a in enumerate(s.arms): a.rotation_euler = (R(20*math.sin(t*9+i*3)), 0, 0)
        for i, q in enumerate(s.tail): q.rotation_euler = (R(tup), 0, R((30 if i == 0 else 19)*wag*math.sin(t*17-i*.45)+(1-wag)*7*math.sin(t*2-i*.5)))
        for o in s.pu+s.brow: o.hide_render = bool(happy)
        for o in s.up+s.arc: o.hide_render = not happy
        s.tong.scale = (1, 1+.35*happy, 1); s.tong.location.y = -.95-.45*happy
def zzz(col=(.1, .35, .95)):
    c = D.curves.new('z', 'FONT'); c.body = 'Z'; c.font = D.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/fonts/ArchivoBlack-Regular.ttf', check_existing=True); c.extrude = .09; c.bevel_depth = .025; c.size = .8; c.align_x = 'CENTER'; o = D.objects.new('z', c); c.materials.append(mat((1, 1, 1), emit=.5) if col is None else mat(col, rough=.4, emit=.3)); g = empty(); link(o, g); o.rotation_euler = (R(90), 0, 0); return Prop(g)
