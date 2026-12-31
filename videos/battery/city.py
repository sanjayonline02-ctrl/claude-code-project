"""City street, home, floating batteries, puppy, vehicles, stone effect for the battery story. Uses ../gussa/kit.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../gussa')
from kit import *
FX = 6.1          # x of the shop fronts
def tree_objs(o):
    a, st = [], [o]
    while st: q = st.pop(); a.append(q); st += list(q.children)
    return a
class Prop:
    def __init__(s, root): s.root = root; s.o = tree_objs(root); s.vis = None
    def show(s, v):
        if v != s.vis:
            for q in s.o: q.hide_render = not v
            s.vis = v
    def put(s, p, k=1, rot=(0, 0, 0)): s.show(1); s.root.location = p; s.root.scale = (k,)*3 if not hasattr(k, '__len__') else k; s.root.rotation_euler = [R(a) for a in rot]
def quad(w, h, mt, parent, loc, rz=0):
    o = mesh('q', [(-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2)], [(0, 1, 2, 3)], mt, parent, loc, smooth=False); uv = o.data.uv_layers.new(); o.rotation_euler = (0, 0, R(rz))
    for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.uv[i].vector = p
    return o
_BF = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def boxes(L, mt, g):
    """many plain boxes (cx, cy, cz, sx, sy, sz) as one mesh"""
    if not L: return
    parts = []
    for x, y, z, a, b, c in L: parts.append((np.array([(x+i*a/2, y+j*b/2, z+k*c/2) for k in (-1, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]), _BF))
    return join(parts, mt, g, smooth=False)
def box(sz, mt, g, loc, n=14, rot=None): return puff(sz, mt, g, loc, n=n, res=8, rot=rot)
def cyl(r, h, mt, g, loc, n=20, r2=None):
    r2 = r if r2 is None else r2; v = [((r if k == 0 else r2)*math.cos(2*math.pi*i/n), (r if k == 0 else r2)*math.sin(2*math.pi*i/n), k*h) for k in (0, 1) for i in range(n)]
    o = mesh('c', v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))], mt, g, loc, smooth=False); return o
CREAM = mat((.9, .84, .7), rough=.7); GLASS = mat((.16, .42, .62), rough=.12, coat=.4, emit=.12); DARK = mat((.05, .055, .065), rough=.6); STEEL = mat((.6, .62, .66), rough=.3, metal=.9); WHITE = mat((.92, .92, .9), rough=.7); LIT = mat((1, .8, .45), rough=.6, emit=.55); YEL = mat((1, .68, .03), rough=.6)

def building(g, s, y, w, n, wall, trim, shop, faces, aw, tank=False, seed=0):
    """s = -1 left row, 1 right row; the facade looks at the street"""
    rnd = random.Random(seed); H0 = 3.7; H = H0+n*2.75; x = s*FX; wm = mat(wall, rough=.85, bump=.12, scale=6, col2=[c*.8 for c in wall], vary=.35, pscale=.5); tm = mat(trim, rough=.7)
    boxes([(x+s*4, y, H/2, 8, w-.12, H)], wm, g)
    boxes([(x+s*3.9, y, H+.22, 8.3, w+.05, .44), (x-s*.06, y, H0-.05, .3, w, .3)]+[(x-s*.05, y+q*(w/2-.2), H/2, .22, .34, H) for q in (-1, 1)], tm, g)
    boxes([(x-s*.03, y+w*.12, 1.45, .1, w*.62, 2.5)], LIT, g); boxes([(x-s*.06, y-w*.32, 1.35, .14, w*.2, 2.6)], mat(trim, rough=.5, coat=.3), g)
    boxes([(x-s*.1, y+w*.12+q*w*.155, 1.45, .12, .09, 2.5) for q in (-2, -1, 0, 1, 2)]+[(x-s*.1, y+w*.12, z, .12, w*.62, .1) for z in (.25, 2.7)], DARK, g)
    goods = [[], [], []]
    for i in range(14): goods[i % 3].append((x-s*.12, y+w*.12+rnd.uniform(-.28, .28)*w, .55+.62*(i % 3)+.1, .16, rnd.uniform(.25, .5), rnd.uniform(.3, .5)))
    for L, c in zip(goods, ((.85, .12, .1), (.1, .5, .75), (.95, .65, .08))): boxes(L, mat(c, rough=.6), g)
    k = 10     # striped awning
    for j, c in enumerate((aw, (.95, .93, .88))):
        V, F = [], []
        for i in range(j, k, 2):
            a, b = y-w*.46+w*.92*i/k, y-w*.46+w*.92*(i+1)/k; m = len(V); V += [(x, a, 3.35), (x, b, 3.35), (x-s*1.35, b, 2.72), (x-s*1.35, a, 2.72), (x-s*1.35, b, 2.42), (x-s*1.35, a, 2.42)]; F += [(m, m+1, m+2, m+3), (m+3, m+2, m+4, m+5)]
        mesh('aw', V, F, cloth(c), g, smooth=False)
    pm = img_mat(f'{faces}/shop_{shop}.png'); quad(w*.8, w*.8*.32, pm, g, (x-s*.24, y, 3.98), -90*s)
    boxes([(x-s*1.0, y-w*.34, 5.05, 2.0, .16, .86)], DARK, g); quad(1.9, .74, pm, g, (x-s*1.0, y-w*.34-.1, 5.05)); boxes([(x-s*.9, y-w*.34, 5.54, 1.8, .06, .08)], STEEL, g)
    fr, gl, sl, ra, ac = [], [], [], [], []; nc = max(2, int(w/2.1))
    for f in range(n):
        z = H0+2.75*f+1.5; bal = (f+seed) % 3 == 1
        for i in range(nc):
            yy = y-w/2+(i+.5)*w/nc; fr.append((x-s*.04, yy, z, .16, 1.32, 1.66)); gl += [(x-s*.1, yy+q*.3, z, .12, .52, 1.42) for q in (-1, 1)]; sl.append((x-s*.14, yy, z-.9, .34, 1.5, .12))
            if not bal and rnd.random() < .22: ac.append((x-s*.35, yy, z-1.2, .55, .85, .5))
        if bal: sl.append((x-s*.55, y, z-1.05, 1.1, w*.9, .16)); ra += [(x-s*1.05, y-w*.44+i*.32, z-.62, .06, .06, .75) for i in range(int(w*.88/.32)+1)]+[(x-s*1.05, y, z-.23, .1, w*.9, .09)]
    boxes(fr+sl, CREAM, g); boxes(gl, GLASS, g); boxes(ra, tm, g); boxes(ac, WHITE, g)
    L = [(x+s*(1+2.2*i), y-w/2+.04, H0+2.75*f+1.5, .95, .1, 1.35) for f in range(n) for i in range(3)]; boxes(L, GLASS, g); boxes([(a, b+.03, c, 1.2, .1, 1.6) for a, b, c, *_ in L], CREAM, g)
    if tank: cyl(.95, 1.5, mat((.04, .04, .05), rough=.5), g, (x+s*2, y, H+.9)); boxes([(x+s*2+a, y+b, H+.65, .12, .12, .6) for a in (-.6, .6) for b in (-.6, .6)], STEEL, g)
def lamp(g, x, y):
    s = 1 if x < 0 else -1; m = mat((.09, .2, .2), rough=.4, metal=.3); cyl(.16, .5, m, g, (x, y, .15)); cyl(.08, 5.4, m, g, (x, y, .15)); tube([(x, y, 5.5), (x+s*.5, y, 5.95), (x+s*1.25, y, 5.9)], .06, m, g); puff((.75, .36, .2), m, g, (x+s*1.4, y, 5.88), n=4, res=8); puff((.6, .26, .1), mat((1, .95, .8), emit=1.2), g, (x+s*1.4, y, 5.77), n=4, res=6)
def leafy(g, x, y, s=1, seed=0):
    rnd = random.Random(seed); q = empty(g, (x, y, .15)); q.scale = (s,)*3; cyl(.75, .5, mat((.7, .34, .2), rough=.8), q, (0, 0, 0), 16, .85); tube([(0, 0, .3), (.06, 0, 1.6), (0, .05, 3.0)], [.2, .15, .12], mat((.26, .13, .06), rough=.9), q)
    for tint in (1, 1.45, .72): balls([((rnd.gauss(0, .62), rnd.gauss(0, .62), 3.6+rnd.gauss(0, .5)), rnd.uniform(.5, .82)) for _ in range(7)], mat([min(1, c*tint) for c in (.08, .32, .04)], rough=.75, bump=1, scale=9), q, 8)
def briefcase(): g = empty(); puff((.3, 1.2, .85), mat((.3, .12, .04), rough=.4, coat=.3), g, n=7); torus(.2, .05, mat((.15, .06, .02)), g, (0, 0, .48), rot=(0, 90, 0), a=16, b=6); return Prop(g)
def car(col, taxi=False):
    g = empty(); m = mat(col, rough=.25, coat=.7); puff((2.05, 4.3, .95), m, g, (0, 0, .82), n=5); puff((1.75, 2.3, .95), m, g, (0, .15, 1.6), n=4, taper=.12); puff((1.6, 2.36, .62), mat((.05, .1, .15), rough=.1, coat=1), g, (0, .15, 1.62), n=5, taper=.12); puff((1.82, 1.7, .6), mat((.05, .1, .15), rough=.1, coat=1), g, (0, .15, 1.6), n=6, taper=.12)
    for a in (-.95, .95):
        for b in (-1.35, 1.35): o = cyl(.42, .3, DARK, g, (a-.15, b, .42)); o.rotation_euler = (0, R(90), 0); o = cyl(.2, .32, STEEL, g, (a-.16, b, .42)); o.rotation_euler = (0, R(90), 0)
    for a in (-.65, .65): puff((.42, .14, .26), mat((1, .95, .75), emit=1), g, (a, -2.1, .92), n=3, res=6); puff((.42, .14, .22), mat((.9, .03, .02), emit=.4), g, (a, 2.1, .95), n=3, res=6)
    puff((1.9, .2, .22), STEEL, g, (0, -2.12, .52), n=5, res=6); puff((1.9, .2, .22), STEEL, g, (0, 2.12, .52), n=5, res=6); return Prop(g)
def auto():
    g = empty(); y = mat((1, .66, .02), rough=.35, coat=.4); gr = mat((.03, .36, .12), rough=.35, coat=.4); puff((1.8, 2.7, .85), gr, g, (0, .2, .85), n=5); puff((1.3, .9, 1.1), gr, g, (0, -1.25, .95), n=3.5, taper=-.12); puff((1.9, 2.7, .42), y, g, (0, .15, 2.62), n=4)
    boxes([(a, b, 1.9, .12, .12, 1.3) for a in (-.82, .82) for b in (-.95, 1.35)], y, g); box((1.7, .2, 1.4), y, g, (0, 1.38, 1.9)); box((1.5, .08, .8), mat((.35, .6, .75), rough=.08, emit=.1), g, (0, -1.02, 2.0)); box((1.5, .8, .3), mat((.55, .06, .05), rough=.6), g, (0, .75, 1.35), 5)
    puff((.36, .16, .36), mat((1, .95, .75), emit=1), g, (0, -1.72, 1.15), n=2.2, res=7)
    for a, b in ((-.12, -1.35), (-.92, .9), (.68, .9)): o = cyl(.38, .24, DARK, g, (a, b, .38)); o.rotation_euler = (0, R(90), 0)
    return Prop(g)
def city(faces):
    g = empty(); T = 60
    boxes([(0, 30, -.1, 7, 110, .2)], mat((.115, .12, .135), rough=.9, bump=.4, scale=8, col2=(.085, .09, .1), vary=.7, pscale=.6), g); boxes([(s*4.9, 30, .05, 2.8, 110, .22) for s in (-1, 1)], mat((.62, .56, .5), rough=.85, bump=.2, scale=7, col2=(.5, .44, .4), vary=.6, pscale=1.2), g)
    boxes([(s*4.9, -22+i*1.4, .163, 2.8, .05, .01) for s in (-1, 1) for i in range(60)], mat((.36, .32, .3), rough=.9), g); boxes([(s*x, 30, -.12, 30, 110, .2) for s in (-1, 1) for x in (20,)], mat((.3, .45, .16), rough=1), g)
    for k, m in enumerate((YEL, DARK)): boxes([(s*3.5, -24+(2*i+k)*1.1, .06, .2, 1.1, .26) for s in (-1, 1) for i in range(42)], m, g)
    boxes([(0, -24+i*3.4, .012, .2, 1.7, .02) for i in range(26) if not -.5 < -24+i*3.4 < 5.2], WHITE, g); boxes([(-2.85+i*.95, 2.4, .012, .5, 3.0, .02) for i in range(7)], WHITE, g)
    C = dict(peach=(.93, .5, .3), mint=(.32, .72, .55), pink=(.92, .4, .52), sky=(.28, .6, .88), lemon=(.97, .74, .24), lilac=(.6, .45, .85), brick=(.72, .26, .16), cream=(.92, .8, .6))
    rows = [(-1, -10.5, 6, 2, 'mint', (.95, .9, .8), 'JUICE', (.9, .3, .05)), (-1, -4, 7, 3, 'peach', (.95, .92, .85), 'CHAI', (.75, .1, .08)), (-1, 3.4, 7.4, 2, 'sky', (.95, .95, .95), 'TOYS', (.45, .15, .7)), (-1, 11, 7.6, 4, 'lemon', (.85, .3, .12), 'KITAB', (.1, .35, .7)), (-1, 18.8, 7.6, 3, 'pink', (.97, .92, .9), 'SALON', (.05, .5, .48)), (-1, 27, 8.4, 5, 'cream', (.55, .2, .12), 'MEDICAL', (.08, .5, .2)), (-1, 35.6, 8.4, 3, 'lilac', (.95, .92, .98), 'BAKERY', (.85, .2, .45)),
            (1, -10.5, 6, 3, 'lilac', (.95, .92, .98), 'BAKERY', (.85, .2, .45)), (1, -4, 7, 2, 'lemon', (.2, .45, .6), 'SAMOSA', (.85, .08, .06)), (1, 3.4, 7.4, 4, 'pink', (.97, .93, .9), 'MOBILE', (.08, .25, .75)), (1, 11, 7.6, 3, 'mint', (.95, .92, .85), 'BAKERY', (.9, .3, .5)), (1, 18.8, 7.6, 5, 'peach', (.6, .2, .1), 'KITAB', (.95, .6, .05)), (1, 27, 8.4, 3, 'sky', (.96, .96, .96), 'CHAI', (.8, .1, .08)), (1, 35.6, 8.4, 4, 'brick', (.95, .85, .7), 'TOYS', (.4, .15, .7))]
    for i, (s, y, w, n, c, tr, sh, aw) in enumerate(rows): building(g, s, y, w, n, C[c], tr, sh, faces, aw, tank=i % 2 == 0, seed=i)
    quad(5.6, 3.55, img_mat(faces+'/billboard.png', .7), g, (-9.4, .9, 12.6), 12); boxes([(-9.4, 1.25, 12.6, 5.8, .2, 3.75)], DARK, g); boxes([(-9.4+a, 1.2, 10, .16, .16, 3) for a in (-2, 2)], STEEL, g)
    # skyline that closes the street
    rnd = random.Random(12); cols = ((.42, .62, .82), (.62, .72, .88), (.8, .62, .68), (.55, .56, .8), (.85, .74, .6), (.45, .7, .72)); W = []
    for i in range(24):
        x = -46+i*4+rnd.uniform(-1, 1); y = rnd.uniform(56, 82); w = rnd.uniform(4.5, 7.5); h = rnd.uniform(14, 34)*(1.15 if abs(x) < 14 else 1); boxes([(x, y, h/2, w, w, h), (x, y, h+.6, w*.6, w*.6, 1.4)], mat(cols[i % 6], rough=.8), g); W += [(x-w/2+(a+.5)*w/4, y-w/2-.03, 2+b*2.3, w/4*.6, .1, 1.3) for a in range(4) for b in range(int((h-3)/2.3))]
    boxes(W, mat((.9, .95, 1), rough=.3, emit=.18), g); boxes([(0, 46, 1.2, 40, 1, 2.4)], mat((.2, .45, .12), rough=1, bump=1, scale=3), g)
    for s in (-1, 1):
        for y in (6.9, 14.8, 22.8, 31): lamp(g, s*3.95, y)
        for i, y in enumerate((9.6, 18, 27, 36)): leafy(g, s*4.1, y+(1.4 if s > 0 else 0), .8+.1*(i % 2), i+10*s)
    F_ = ((.95, .1, .06), (1, .7, .04), (.08, .55, .25), (.1, .4, .9), (.95, .25, .55))
    for y, z in ((7.2, 8.2), (15, 8.8), (23, 9)): bunting((-FX, y, z), (FX, y, z+.3), 1.1, 22, F_)
    for y, z in ((.2, 9.6), (11, 11)): tube([(-FX, y, z), (0, y+.6, z-1), (FX, y+1, z+.2)], .03, DARK, g)
    for a in ((-16, 92, 34, 4.6, 1), (15, 96, 42, 5.2, 3), (-3, 100, 52, 5, 4), (30, 95, 30, 5, 5), (-34, 95, 44, 5, 6)): cloud(*a)
    # bench, bins
    for x, y in ((-5.2, 7.6), (5.2, 15.5)): boxes([(x, y, .62, .7, 2.2, .1), (x+(-.33 if x < 0 else .33), y, 1.05, .1, 2.2, .6)], mat((.6, .28, .1), rough=.6), g); boxes([(x, y+q, .35, .6, .12, .5) for q in (-.8, .8)], DARK, g)
    for x, y, cc in ((-4.4, -2.7, (.05, .45, .2)), (4.4, 5.4, (.1, .3, .75))): cyl(.36, .95, mat(cc, rough=.5), g, (x, y, .16)); cyl(.41, .12, mat([c*.7 for c in cc], rough=.5), g, (x, y, 1.1))
    for o in D.objects:       # buntings are parentless in the kit
        if o.parent is None and o is not g and o.type in ('MESH', 'CURVE') and o.name.split('.')[0] in ('flag', 't'): o.parent = g
    P = Prop(g); return P
def charger():
    g = empty(); b = mat((.05, .5, .8), rough=.35, coat=.4); box((1.15, .75, 2.9), b, g, (0, 0, 1.6), 7); box((1.35, .95, .25), DARK, g, (0, 0, .2), 8); box((.85, .1, .8), mat((.02, .05, .06), rough=.2, coat=.6), g, (0, -.36, 2.35), 7); z = mat((1, .9, .1), emit=.8); mesh('bolt', [(x*.3, -.44, 2.35+y*.32) for x, y in ((.2, 1), (-.7, -.15), (0, -.1), (-.2, -1), (.7, .2), (.05, .12))], [(0, 1, 2, 5), (2, 3, 4, 5)], z, g, smooth=False); puff((.3, .2, .5), DARK, g, (.45, -.42, 1.5), n=4); return Prop(g)
def plug():
    g = empty(); puff((.42, .6, .42), mat((.95, .95, .95), rough=.35), g, n=4); boxes([(a, -.4, 0, .07, .3, .16) for a in (-.1, .1)], STEEL, g); return Prop(g)
def samosa(s=1, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    a = .42*s; v = [(-a, -a*.6, 0), (a, -a*.6, 0), (0, a*.7, 0), (0, 0, a*1.7)]; o = mesh('sm', v, [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], mat((.82, .42, .08), rough=.6, bump=.5, scale=18, col2=(.55, .22, .03), vary=.8, pscale=5), parent, loc, smooth=False); m = o.modifiers.new('b', 'BEVEL'); m.width = .09*s; m.segments = 3; o.rotation_euler = [R(q) for q in rot]; return o
def stall(faces):
    g = empty(); red = mat((.85, .08, .05), rough=.5); box((3.4, 1.5, 1.3), red, g, (0, 0, 1.0), 9); box((3.7, 1.8, .16), mat((.95, .85, .6), rough=.5), g, (0, 0, 1.72), 14); quad(2.6, .98, img_mat(faces+'/shop_SAMOSA.png'), g, (0, -.78, 1.05))
    for a in (-1.4, 1.4): o = cyl(.5, .14, DARK, g, (a, -.72, .5)); o.rotation_euler = (R(90), 0, 0); o = cyl(.16, .16, STEEL, g, (a, -.71, .5)); o.rotation_euler = (R(90), 0, 0)
    boxes([(a, .7, 2.9, .1, .1, 2.4) for a in (-1.65, 1.65)]+[(a, -.75, 2.8, .1, .1, 2.2) for a in (-1.65, 1.65)], STEEL, g)
    for j, c in enumerate(((.9, .1, .06), (.97, .92, .8))):
        V, F = [], []
        for i in range(j, 10, 2): a, b = -2+.4*i, -1.6+.4*i; m = len(V); V += [(a, .95, 4.3), (b, .95, 4.3), (b, -1.25, 3.85), (a, -1.25, 3.85), (b, -1.25, 3.5), (a, -1.25, 3.5)]; F += [(m, m+1, m+2, m+3), (m+3, m+2, m+4, m+5)]
        mesh('aw', V, F, cloth(c), g, smooth=False)
    cyl(1.0, .1, STEEL, g, (-.55, 0, 1.8), 26); rnd = random.Random(3)
    for L, n, z in ((.72, 8, 1.92), (.42, 5, 2.4), (.05, 1, 2.85)):
        for i in range(n): q = i*2*math.pi/n; samosa(.85, g, (-.55+L*math.cos(q), L*math.sin(q), z), (0, 0, rnd.uniform(0, 360)))
    puff((.5, .5, .75), mat((.1, .5, .12), rough=.3, coat=.5), g, (1.0, -.2, 2.15), n=3); puff((.45, .45, .7), mat((.75, .08, .05), rough=.3, coat=.5), g, (1.5, .1, 2.12), n=3); return Prop(g)
class Dog:
    def __init__(s):
        s.g = empty(); fur, wh, dk = mat((.72, .36, .1), rough=.75, bump=.6, scale=30), mat((.94, .9, .82), rough=.8), mat((.02, .015, .015), rough=.2, coat=1); s.b = empty(s.g, (0, 0, .78))
        puff((.78, 1.35, .74), fur, s.b, n=3.2); puff((.6, .55, .6), wh, s.b, (0, -.5, -.06), n=2.6); s.h = empty(s.b, (0, -.72, .52)); puff((.95, .82, .86), fur, s.h, n=3.4); puff((.5, .46, .4), wh, s.h, (0, -.44, -.14), n=2.8); puff((.2, .14, .15), dk, s.h, (0, -.68, -.02), n=2.2, res=7)
        for q in (-1, 1): puff((.17, .1, .21), dk, s.h, (q*.23, -.41, .14), n=2.1, res=7); puff((.06, .05, .06), mat((1, 1, 1), emit=.6), s.h, (q*.23+.03, -.47, .19), n=2, res=5); puff((.24, .3, .6), mat((.4, .17, .04), rough=.8, bump=.6, scale=30), s.h, (q*.5, .02, .06), n=2.6, rot=(0, q*-16, 0))
        s.tg = puff((.2, .1, .3), mat((.95, .25, .32), rough=.4), s.h, (0, -.56, -.34), n=2.6, res=7); torus(.36, .06, mat((.9, .05, .1), rough=.4), s.b, (0, -.6, .2), rot=(35, 0, 0), a=20, b=8); s.l = []
        for x in (-.26, .26):
            for y in (-.45, .45): p = empty(s.b, (x, y, -.22)); puff((.26, .28, .58), fur, p, (0, 0, -.24), n=3.4, res=8); puff((.28, .34, .2), wh, p, (0, -.03, -.47), n=3, res=8); s.l.append(p)
        s.t = empty(s.b, (0, .64, .2)); tube([(0, 0, 0), (0, .25, .22), (0, .22, .62)], [.12, .1, .06], fur, s.t); s.P = Prop(s.g)
    def at(s, x, y, rz, z=0, t=0, mode='sit', k=1, pitch=0, roll=0):
        s.P.put((x, y, z), k, (0, 0, rz)); s.b.rotation_euler = (R(pitch), R(roll), 0); s.t.rotation_euler = (0, R(38*math.sin(t*26)), 0); s.h.rotation_euler = (R(4*math.sin(t*5)-pitch*.55), R(9*math.sin(t*3.3)), 0); s.b.location.z = .78
        for i, l in enumerate(s.l):
            if mode == 'run': a = 48*math.sin(t*24+(0, math.pi, .6, math.pi+.6)[i]); s.b.location.z = .84+.12*abs(math.sin(t*24))
            elif mode == 'hug': a = -86 if i in (0, 2) else 34+10*math.sin(t*20+i)
            else: a = 0
            l.rotation_euler = (R(a), 0, 0)
# ---------- batteries ----------
FONT = None
class Bat:
    def __init__(s, i):
        global FONT
        FONT = FONT or D.fonts.load(HERE+'/fonts/ArchivoBlack-Regular.ttf'); s.M = [mat(c, rough=.35, emit=e) for c, e in (((.95, .03, .02), .9), ((1, .5, .0), .7), ((.03, .72, .1), .6), ((.3, .3, .3), 0))]
        g = empty(); s.shell = puff((2.1, .42, 1.06), mat((.96, .96, .96), rough=.3, coat=.4, emit=.12), g, n=7, res=12); s.in_ = puff((1.86, .5, .82), mat((.03, .035, .05), rough=.4), g, n=9, res=10); s.nub = puff((.2, .32, .5), mat((.96, .96, .96), rough=.3, coat=.4, emit=.12), g, (1.13, 0, 0), n=5, res=7)
        s.f = empty(g, (-.85, -.03, 0)); s.bar = puff((1.7, .5, .68), s.M[0], s.f, (.85, 0, 0), n=10, res=8); s.bar.data = s.bar.data.copy(); s.bar.location = (.85, 0, 0)
        c = D.curves.new(f'n{i}', 'FONT'); c.body = '0%'; c.font = FONT; c.size = .68; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .03; c.bevel_depth = .006; c.resolution_u = 4; c.materials.append(mat((1, 1, 1), emit=1.0)); s.tx = D.objects.new('num', c); link(s.tx, g); s.tx.location = (0, -.36, .0); s.tx.rotation_euler = (R(90), 0, 0)
        c2 = c.copy(); c2.materials.clear(); c2.materials.append(mat((.01, .01, .015), rough=.9)); c2.offset = .035; c2.extrude = .01; c2.bevel_depth = 0; s.ts = D.objects.new('nums', c2); link(s.ts, g); s.ts.location = (.0, -.315, -.0); s.ts.rotation_euler = (R(90), 0, 0); s.P = Prop(g); s.body = '0%'
    def put(s, p, pct, k, rz, t, tilt=0):
        s.P.put(p, k, (0, tilt, rz)); n = f'{int(round(pct))}%'
        if n != s.body: s.tx.data.body = n; s.ts.data.body = n; s.body = n
        m = s.M[3 if pct < .5 else 0 if pct <= 20 else 1 if pct < 50 else 2]
        if s.bar.data.materials[0] != m: s.bar.data.materials[0] = m
        s.f.scale.x = max(.06, pct/100); s.bar.hide_render = pct < .5 or (pct <= 5 and math.sin(t*17) < -.35)
# ---------- stone ----------
def stone_setup(ch, stone):
    bpy.context.view_layer.update(); hm = ch.head.data.materials[0].copy(); nt = hm.node_tree; img = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]; b = nt.nodes['Principled BSDF']; mxs = [n for n in nt.nodes if n.type == 'MIX']; fin = [n for n in mxs if n.inputs['B'].is_linked][0]; red = [n for n in mxs if n is not fin][0]
    red.inputs['A'].default_value = red.inputs['B'].default_value = (.4, .39, .38, 1); hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 0; hs.inputs['Value'].default_value = .62; nt.links.new(img.outputs['Color'], hs.inputs['Color']); nt.links.new(hs.outputs['Color'], fin.inputs['B']); b.inputs['Coat Weight'].default_value = 0; b.inputs['Roughness'].default_value = .95
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 5; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], n.inputs['Vector']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .05; nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    ch.st = []; hd = set(tree_objs(ch.head)); top = 4.2*ch.root.scale.z
    for o in ch.all():
        if o.type in ('MESH', 'CURVE') and len(o.data.materials): z = (o.matrix_world @ Vector(o.bound_box[0]))[2]*.5+(o.matrix_world @ Vector(o.bound_box[6]))[2]*.5; ch.st.append([o, o.data.materials[0], hm if o is ch.head else stone, .93 if o in hd else z/top*.9, False])
    of = ch.face
    def face(e): of(e); src = ch.st_head_orig; img.image = [q for q in src.node_tree.nodes if q.type == 'TEX_IMAGE'][0].image
    ch.st_head_orig = ch.head.data.materials[0]; ch.face = face
def stone(ch, lv):
    for q in ch.st:
        w = lv > q[3]
        if w != q[4]: q[0].data.materials[0] = q[2] if w else q[1]; q[4] = w
# ---------- home ----------
def home(faces):
    g = empty(); W, Dp, H = 6.2, 6.5, 10.6; wall = mat((1, .66, .3), rough=.9, bump=.1, scale=5); lo = mat((.75, .3, .2), rough=.8); wd = mat((.42, .2, .08), rough=.55, bump=.3, scale=10); ym = -1.5; L = 16
    boxes([(0, ym, -.1, 2*W, L, .2)], mat((.86, .7, .52), rough=.45, coat=.15), g); boxes([(-W+i*1.55, ym, .003, .04, L, .01) for i in range(9)]+[(0, -9+i*1.55, .003, 2*W, .04, .01) for i in range(11)], mat((.62, .46, .32), rough=.6), g)
    boxes([(0, Dp, H/2, 2*W, .2, H)]+[(s*W, ym, H/2, .2, L, H) for s in (-1, 1)], wall, g); boxes([(0, Dp-.08, .55, 2*W, .1, 1.1)]+[(s*(W-.08), ym, .55, .1, L, 1.1) for s in (-1, 1)], lo, g); boxes([(0, Dp-.1, 1.15, 2*W, .14, .12)], CREAM, g); boxes([(0, Dp-.12, H-.15, 2*W, .2, .3)], CREAM, g)
    cm = mat((.98, .93, .84), rough=.9, emit=.22); NS = [boxes([(0, 1, H+.1, 2*W+.4, 11.2, .2)], cm, g), boxes([(0, y, H-.1, 2*W, .35, .34) for y in (-3.4, -.4, 2.6, 5.4)], wd, g)]
    for o in NS: o.visible_shadow = False      # the sun still lights the room
    boxes([(-W+.775+1.55*(i % 8), Dp-.78-1.55*(i//8), .0015, 1.55, 1.55, .006) for i in range(80) if (i+i//8) % 2], mat((.93, .56, .3), rough=.45, coat=.15), g)
    boxes([(0, Dp-.13, 7.15, 2*W, .16, .16)], lo, g); boxes([(x, Dp-.13, 8.7, 1.9, .14, 1.1) for x in (-3.6, 3.6)], CREAM, g); boxes([(x+q, Dp-.18, 8.7, .72, .12, .82) for x in (-3.6, 3.6) for q in (-.42, .42)], mat((.6, .88, 1), rough=.6, emit=.9), g)
    o = cyl(.62, .12, WHITE, g, (.0, Dp-.12, 8.6), 28); o.rotation_euler = (R(90), 0, 0); o = cyl(.7, .08, wd, g, (.0, Dp-.11, 8.6), 28); o.rotation_euler = (R(90), 0, 0); boxes([(0, Dp-.27, 8.78, .06, .04, .4), (.14, Dp-.27, 8.6, .32, .04, .06)], DARK, g)
    bunting((-W+.1, Dp-.5, 7.0), (W-.1, Dp-.5, 7.0), .7, 18, ((.95, .1, .06), (1, .7, .04), (.08, .55, .25), (.1, .4, .9)))
    for o in D.objects:
        if o.parent is None and o is not g and o.type in ('MESH', 'CURVE') and o.name.split('.')[0] in ('flag', 't') and abs(o.location.y) < .01 and o.users_scene and not o.get('keep'): o.parent = g
    puff((.75, .75, .75), mat((.95, .12, .1), rough=.35, coat=.5), g, (-3.4, -3.3, .38), n=2, res=10); boxes([(a, -2.2, .06, .34, .75, .1) for a in (3.0, 3.45)], mat((.1, .3, .8), rough=.6), g)
    # front door on the left (open, sunny street outside), window in the middle, kitchen on the right
    boxes([(-4.1, Dp-.12, 2.3, 2.5, .12, 4.6)], mat((.55, .85, 1), rough=.8, emit=.9), g); boxes([(-4.1, Dp-.16, .75, 2.5, .1, 1.5)], mat((.35, .65, .2), rough=.9, emit=.3), g); boxes([(-4.1+a, Dp-.2, 2.35, .24, .3, 4.7) for a in (-1.3, 1.3)]+[(-4.1, Dp-.2, 4.72, 2.84, .3, .24)], wd, g); o = box((2.3, .16, 4.5), mat((.1, .45, .5), rough=.5), g, (-5.55, Dp-1.25, 2.28), 12, (0, 0, 78)); balls([((-5.3, Dp-2.1, 2.3), .1)], YEL, g)
    boxes([(-.4, Dp-.1, 4.1, 2.9, .12, 2.3)], mat((.6, .88, 1), rough=.6, emit=.9), g); boxes([(-.4+a, Dp-.18, 4.1, .16, .16, 2.5) for a in (-1.45, 0, 1.45)]+[(-.4, Dp-.18, 4.1+b, 3.1, .16, .16) for b in (-1.2, 1.2)], WHITE, g)
    for s in (-1, 1): puff((.75, .3, 2.9), cloth((.9, .22, .35)), g, (-.4+s*1.75, Dp-.35, 4.0), n=4)
    tube([(-2.6, Dp-.4, 5.45), (1.8, Dp-.4, 5.45)], .05, wd, g)
    box((3.4, 1.5, 1.9), mat((.2, .5, .52), rough=.5, coat=.2), g, (4.4, Dp-.95, .95), 14); box((3.6, 1.7, .16), mat((.25, .25, .28), rough=.25, coat=.5), g, (4.4, Dp-.95, 1.95), 16); boxes([(4.4+a, Dp-1.72, 1.0, .06, .06, 1.6) for a in (-.85, 0, .85)], DARK, g)
    box((1.3, .8, .2), STEEL, g, (4.0, Dp-1, 2.12), 8); cyl(.42, .5, mat((.7, .72, .75), rough=.25, metal=1), g, (4.0, Dp-1, 2.22), 22, .46); box((3.3, .8, 1.5), mat((.95, .85, .65), rough=.5), g, (4.4, Dp-.5, 5.6), 14); boxes([(4.4+a, Dp-.92, 5.6, .05, .05, 1.3) for a in (0,)]+[(4.4+a, Dp-.95, 5.3, .08, .08, .3) for a in (-.2, .2)], DARK, g)
    for i, c in enumerate(((.85, .1, .06), (1, .7, .05), (.1, .5, .2))): cyl(.2, .5, mat(c, rough=.4, coat=.4), g, (5.1+.45*i-.2, Dp-.8, 2.03), 14)
    quad(1.9, 1.52, img_mat(faces+'/photo.png'), g, (2.15, Dp-.2, 4.5)); boxes([(2.15, Dp-.14, 4.5, 2.15, .1, 1.77)], wd, g)
    sf = cloth((.2, .3, .72)); sg = empty(g, (-4.75, .2, 0)); sg.rotation_euler = (0, 0, R(90)); puff((4.0, 1.7, .8), sf, sg, (0, 0, .6), n=6); puff((4.0, .55, 1.9), sf, sg, (0, .75, 1.3), n=5); [puff((.5, 1.8, 1.3), sf, sg, (a, 0, .85), n=4) for a in (-2, 2)]; [puff((.95, .35, .9), cloth(c), sg, (a, .3, 1.35), n=3, rot=(-14, 0, 6*a)) for a, c in ((-1.1, (1, .65, .08)), (1.1, (.92, .2, .35)))]
    puff((5.6, 4.4, .1), cloth((.75, .12, .14), col2=(.95, .75, .35), pat='h', pscale=1), g, (.2, .4, .03), n=8); puff((5.0, 3.8, .12), cloth((.9, .35, .15)), g, (.2, .4, .035), n=8)
    leafy(g, 5.2, 1.0, .72, 4); boxes([(4.9, -3.2, 1.0, 1.7, 2.6, .14)], wd, g); boxes([(4.9+a, -3.2+b, .5, .14, .14, 1) for a in (-.7, .7) for b in (-1.1, 1.1)], wd, g); cyl(.5, .1, STEEL, g, (4.8, -3.4, 1.08), 22); balls([((4.8+.2*math.cos(a), -3.4+.2*math.sin(a), 1.28), .15) for a in (0, 2.1, 4.2)], mat((1, .55, .05), rough=.7), g)
    return Prop(g)
def fan():
    g = empty(); m = mat((.5, .24, .1), rough=.4, coat=.4); cyl(.07, 2.2, STEEL, g, (0, 0, .1)); cyl(.4, .32, m, g, (0, 0, -.1), 22); [boxes([(1.35, 0, 0, 2.0, .46, .06)], m, empty(g), ).parent.__setattr__('rotation_euler', (0, 0, R(120*i))) for i in range(3)]; return Prop(g)
