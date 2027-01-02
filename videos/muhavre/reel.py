"""YAHAN MUHAVARE SACH HO JAATE HAIN - 44 s Roblox-style reel. City, cast and helpers come from ../note/reel.py; this file adds the
owl, the curd-pot head, the mice, the falling mountain, the star and the shots. scene(t) poses everything for second t, no keyframes.
usage: python reel.py <work dir> <out dir> <spp> <scale %> <frames: a-b[:step] | t1,t2,..s> [worker/total]"""
import sys, os
ME = os.path.dirname(os.path.abspath(__file__)); __file__ = os.path.normpath(ME+'/../note/reel.py'); exec(open(__file__).read().split('\nB = [0, 5.04')[0])
# ---------- petals instead of bank notes ----------
def petal_(m_): m_.vv = m_.vv*np.repeat([.22, .95, 1.15, .95, .22], 2)*1.35
for m_, f in ((RAIN, 'petal'), (RAIN2, 'petal2'), (LIT1, 'petal')):
    [n for n in m_.mt.node_tree.nodes if n.type == 'TEX_IMAGE'][0].image = D.images.load(f'{FACES}/{f}.png'); m_.k = m_.k*.62; petal_(m_)
BGN = [n for n in S.world.node_tree.nodes if n.type == 'BACKGROUND'][0]; SUN0, BG0, EXP0 = sun.data.energy, BGN.inputs[1].default_value, S.view_settings.exposure
# ---------- new props ----------
def eyes(g, x, y, z, r=.2, p=.45):
    for s in (-1, 1): puff((2*r, r, 2*r), mat((1, 1, 1), rough=.25, coat=.5, emit=.12), g, (s*x, y, z), n=2, res=10); puff((2*r*p, r*.7, 2*r*p), mat((.02, .012, .012), rough=.15, coat=1), g, (s*x*.92, y-r*.36, z), n=2, res=8)
class Owl:
    """uncle as an owl: same glasses, moustache, suit and tie"""
    def __init__(s):
        g = s.g = empty(); br, cr, nv = mat((.34, .16, .055), rough=.85, bump=.6, scale=26), mat((.93, .78, .52), rough=.85, bump=.4, scale=30), cloth((.13, .17, .3)); org = mat((1, .45, .04), rough=.4, coat=.3); ink_ = mat((.02, .02, .02), rough=.2); s.b = empty(g, (0, 0, .35))
        puff((2.05, 1.75, 2.5), br, s.b, (0, 0, 1.25), n=2.7); puff((1.5, .7, 1.75), cr, s.b, (0, -.66, 1.15), n=2.5); puff((2.15, 1.85, 1.0), nv, s.b, (0, .04, .62), n=3)
        for q in (-1, 1): puff((.5, .7, .24), org, g, (q*.48, -.3, .13), n=2.6); puff((.75, .14, .5), cloth((.96, .95, .92)), s.b, (q*.34, -.93, 1.98), n=4, rot=(0, q*24, 0))
        puff((.3, .16, .3), cloth((.85, .05, .05)), s.b, (0, -1.04, 1.9), n=3); puff((.34, .14, 1.0), cloth((.85, .05, .05)), s.b, (0, -1.06, 1.3), n=4)
        s.h = empty(s.b, (0, 0, 2.55)); puff((1.95, 1.55, 1.5), br, s.h, (0, 0, .35), n=3)
        for q in (-1, 1): puff((.95, .3, .95), cr, s.h, (q*.44, -.66, .45), n=2.2); puff((.36, .34, .85), br, s.h, (q*.74, 0, 1.1), n=2.4, rot=(0, q*26, 0)); torus(.42, .032, ink_, s.h, (q*.45, -.9, .48), rot=(90, 0, 0), a=30, b=8)
        eyes(s.h, .44, -.84, .48, .32, .5); tube([(-.06, -.95, .5), (.06, -.95, .5)], .05, ink_, s.h); puff((.3, .42, .46), org, s.h, (0, -.92, .12), n=2.2, rot=(18, 0, 0))
        w = .46; tube([(-w*1.25, -.84, .06), (-w, -.94, -.1), (-w*.45, -1.0, -.1), (0, -1.02, -.03), (w*.45, -1.0, -.1), (w, -.94, -.1), (w*1.25, -.84, .06)], [.02, .07, .1, .08, .1, .07, .02], ink_, s.h)
        s.w = []
        for q in (-1, 1): p = empty(s.b, (q*.98, 0, 1.95)); puff((.34, 1.1, 1.6), nv, p, (q*.12, .05, -.62), n=2.6); puff((.3, .8, .6), br, p, (q*.12, .1, -1.35), n=2.4); s.w.append(p)
        outline(g, .05); s.P = Prop(g)
    def at(s, x, y, rz, t, k=1, z=0, flap=0, hy=0, hr=0):
        s.P.put((x, y, z), k, (0, 0, rz)); s.b.scale = (1, 1, 1+.02*math.sin(t*6)); s.h.rotation_euler = (R(3*math.sin(t*3)), R(hr), R(hy))
        for i, p in enumerate(s.w): p.rotation_euler = (0, R((1 if i == 0 else -1)*(8+flap*(62+48*math.sin(t*30)))), 0)
class Matka:
    """a curd pot with a face, worn instead of a head"""
    def __init__(s):
        g = s.g = empty(); cl_, wh = mat((.62, .2, .07), rough=.7, bump=.2, scale=20), mat((1, .98, .93), rough=.3, coat=.5, emit=.06); puff((1.75, 1.7, 1.5), cl_, g, (0, 0, .62), n=2.3, res=20); cyl(.62, .3, cl_, g, (0, 0, 1.25), 30); torus(.66, .13, cl_, g, (0, 0, 1.55), a=36, b=10)
        torus(.84, .035, mat((1, .9, .75), rough=.6), g, (0, 0, .95), a=44, b=6); s.c = empty(g, (0, 0, 1.55)); puff((1.3, 1.3, .6), wh, s.c, (0, 0, .08), n=2.3); puff((.55, .5, .5), wh, s.c, (.1, -.1, .35), n=2.1)
        for a, l, r_ in ((-60, .75, .13), (-105, 1.0, .11), (-20, .55, .12), (-150, .6, .13), (80, .7, .13), (150, .8, .12)):
            c_, q = math.cos(R(a)), math.sin(R(a)); tube([(.55*c_, .55*q, .1), (.76*c_, .76*q, .06), (.84*c_, .84*q, -.25), (.9*c_, .9*q, -l)], [r_*1.1, r_, r_*.9, r_*1.25], wh, s.c)
        eyes(g, .32, -.83, .66, .2, .42); s.m = puff((.34, .14, .3), mat((.2, .02, .03), rough=.5), g, (0, -.86, .22), n=2.1, res=10)
        for q in (-1, 1): tube([(q*.14, -.9, .98), (q*.5, -.82, .9)], .045, mat((.05, .02, .015), rough=.6), g)
        outline(g, .05); s.P = Prop(g)
    def on(s, ch, t, k=1):
        bpy.context.view_layer.update(); M_ = ch.neck.matrix_world
        for o in tree_objs(ch.neck): o.hide_render = True
        p = M_ @ Vector((0, 0, -.1)); e = M_.to_euler(); s.P.put(p, ch.root.scale.z*k, [math.degrees(a) for a in e]); s.c.scale = (1, 1, 1+.12*math.sin(t*11)); s.c.rotation_euler = (R(4*math.sin(t*9)), R(4*math.cos(t*8)), 0); s.m.scale = (1, 1, .7+.5*abs(math.sin(t*10)))
GOLD = (1, .62, .04)
class Star:
    """Golu as a star: his face, his curls, glowing"""
    def __init__(s):
        g = s.g = empty(); n, L = 100, 12; rim = []
        for i in range(n): a = 2*math.pi*i/n; u = abs((a*5/(2*math.pi)) % 1-.5)*2; rim.append((a, 1.12+.98*u**1.35))
        V, F = [(0, -.72, 0)], []
        for l in range(1, L): th = math.pi*l/L; V += [(r_*math.sin(a)*math.sin(th)**.8, -.72*math.cos(th), r_*math.cos(a)*math.sin(th)**.8) for a, r_ in rim]
        V.append((0, .72, 0)); q = lambda l, i: 1+(l-1)*n+i % n
        F += [(0, q(1, i), q(1, i+1)) for i in range(n)]+[(q(l, i), q(l+1, i), q(l+1, i+1), q(l, i+1)) for l in range(1, L-1) for i in range(n)]+[(q(L-1, i), len(V)-1, q(L-1, i+1)) for i in range(n)]
        m, s.face, _ = head_mat('golu', GOLD, FACES); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .5, .03, 1); b.inputs['Emission Strength'].default_value = .38; o = mesh('star', V, F, m, g); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons))
        at = o.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', (np.array([v.co for v in o.data.vertices])*[.66, 1, .66]+[0, 0, .03]).astype(np.float32).ravel())
        rd = random.Random(4); balls([((rd.uniform(-.34, .34)*(1.25-.5*k/26), rd.uniform(-.4, .3), 1.18+.8*k/26), rd.uniform(.13, .2)) for k in range(26)], mat(BLK, rough=.45, coat=.2), g, 7)
        for q_ in (-1, 1): puff((.62, .8, .3), mat((.75, .1, .05), rough=.4, coat=.3), g, (q_*1.22, -.1, -1.72), n=3.5); puff((.5, .5, .5), golu.skin, g, (q_*2.05, -.1, .68), n=3)
        outline(g, .055); s.P = Prop(g)
    def at(s, p, k, t, e='love', rz=0, rx=0, ry=0): s.P.put(p, k, (rx, ry, rz)); s.face(e)
def rock(r0, h, n=30, m=9, seed=1, under=.13):
    """faceted mountain: peak up, torn-off rock below; snow on the top third"""
    q = random.Random(seed); V, F = [], []; ph = [q.uniform(.78, 1.2) for _ in range(n)]
    for l in range(m):
        u = l/(m-1); z = h*(1-u); r_ = r0*(u**1.12)*(1 if l else .0)
        for i in range(n): a = 2*math.pi*i/n; w = ph[i]**(1.3-u)*(1+.12*q.uniform(-1, 1)); V.append((r_*w*math.cos(a), r_*w*math.sin(a), z+(q.uniform(-.045, .045)*h if 0 < l else 0)))
    for l in range(1, 3):
        u = l/2
        for i in range(n): a = 2*math.pi*i/n; w = ph[i]*(1+.2*q.uniform(-1, 1)); r_ = r0*(1-u)**.6*.8; V.append((r_*w*math.cos(a), r_*w*math.sin(a), -under*h*u*q.uniform(.75, 1.25)))
    for l in range(m+1):
        for i in range(n): a, b = l*n+i, l*n+(i+1) % n; F += [(a, a+n, b), (b, a+n, b+n)]
    o = mesh('hill', V, F, None, None, smooth=False); R1, R2, SN = mat((.36, .24, .17), rough=.95, bump=.5, scale=2), mat((.27, .17, .13), rough=.95, bump=.5, scale=2), mat((.95, .97, 1), rough=.6, emit=.1); GR = mat((.2, .33, .1), rough=1)
    for x in (R1, R2, SN, GR): o.data.materials.append(x)
    for f in o.data.polygons: z = f.center.z/h; k = q.random(); f.material_index = 2 if z > .47+.09*math.sin(5*math.atan2(f.center.y, f.center.x))+.06*(k-.5) else 1 if z < 0 or k < .4 else 3 if z < .2 and k > .72 else 0
    return o
hl = empty(); HB = rock(40, 84); HB.parent = hl; q_ = random.Random(5)
for i in range(70): a, u = q_.uniform(0, 6.28), q_.uniform(.72, .96); r_ = 40*u**1.12; cn = cyl(1.7, 6.2, mat((.07, .26, .08), rough=1), hl, (r_*math.cos(a), r_*math.sin(a), 84*(1-u)-.8), 7, .05)
outline(hl, .6, [o for o in tree_objs(hl) if o is not HB]); HILL = Prop(hl)
CHUNK = []
for i in range(40):
    g = empty(); o = puff((1, 1, 1), mat(((.36, .24, .17), (.27, .17, .13), (.95, .97, 1))[i % 3 if i % 3 < 2 or i % 2 else 0], rough=.95, bump=.4, scale=3), g, n=2.2, res=3); z_ = random.Random(i)
    for v in o.data.vertices: v.co *= z_.uniform(.72, 1.25)
    o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); outline(g, .05); CHUNK.append(Prop(g))
def flower(c1):
    g = empty(); m = mat(c1, rough=.55, emit=.12); [puff((.62, .26, .8), m, g, (.52*math.sin(k*1.2566), 0, .52*math.cos(k*1.2566)), n=2.2, rot=(0, math.degrees(k*1.2566), 0), res=8) for k in range(5)]; puff((.52, .42, .52), mat((1, .75, .08), rough=.6, emit=.15), g, (0, -.05, 0), n=2.1, res=8); outline(g, .05); return Prop(g)
FLOW = [flower(((.98, .25, .45), (1, .5, .08), (.65, .35, .95), (1, .95, .9), (.98, .78, .1))[i % 5]) for i in range(45)]
class Parrot:
    def __init__(s, i):
        g = s.g = empty(); gr = mat(((.08, .55, .12), (.2, .65, .1), (.05, .5, .3))[i % 3], rough=.6); puff((.6, 1.25, .6), gr, g, n=2.4, res=9); puff((.55, .55, .55), gr, g, (0, -.66, .24), n=2.2, res=9); puff((.24, .34, .3), mat((.95, .1, .06), rough=.35), g, (0, -.98, .2), n=2.1, res=7); puff((.26, 1.3, .1), mat((.1, .3, .8), rough=.7), g, (0, 1.05, .05), n=2.4, res=7); torus(.27, .05, mat((.9, .1, .2), rough=.5), g, (0, -.5, .14), rot=(70, 0, 0), a=16, b=6); s.w = []
        for q in (-1, 1): puff((.06, .12, .12), mat((.01, .01, .01), rough=.1), g, (q*.25, -.76, .34), n=2, res=5); p = empty(g, (q*.2, -.1, .18)); puff((1.3, .75, .1), gr, p, (q*.62, .08, 0), n=2.4, res=8); s.w.append(p)
        outline(g, .035); s.P = Prop(g); s.i = i
    def at(s, p, rz, t, k=1):
        s.P.put(p, k, (0, 0, rz))
        for j, w in enumerate(s.w): w.rotation_euler = (0, R((1 if j == 0 else -1)*(10+46*math.sin(t*24+s.i))), 0)
def bubble(name, tail=-1):
    g = empty(); wh = mat((1, 1, 1), rough=.6, emit=.3); box((3.5, .3, 2.75), wh, g, (0, 0, 0), n=5); o = puff((.6, .26, 1.3), wh, g, (tail*.8, 0, -1.55), n=2.2, rot=(0, tail*-28, 0)); outline(g, .08); q = quad(2.9, 2.17, img_mat(f'{FACES}/ic_{name}.png', .8), g, (0, -.19, .03)); b = q.data.materials[0].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, 1, 1, 1); q.data.materials[0].node_tree.links.new([n for n in q.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'][0].outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .3; return Prop(g)
OWL, MATKA, STAR = Owl(), Matka(), Star(); BUB = {n: bubble(n) for n in ('owl', 'mouse', 'pot', 'hill', 'star', 'heart')}; PARROT = [Parrot(i) for i in range(12)]; MICE = [MOUSE]+[mouse() for _ in range(7)]; STALL = stall(FACES); outline(STALL.root, .04); STALL = Prop(STALL.root)
BUMP = [Prop(puff((.78, .5, .74), golu.shirt, None, n=2.2)) for _ in range(4)]; curd_m = mat((1, .98, .93), rough=.3, coat=.5, emit=.1); DROP = [Prop(balls([((0, 0, 0), .15), ((.1, .03, .08), .1)], curd_m, None, 6)) for _ in range(18)]
n0 = len(STEAM); STEAM += [Prop(balls([((0, 0, 0), .16), ((.14, .03, .07), .12), ((-.1, 0, .1), .11)], puff_m, None, 7)) for _ in range(54)]
RBOW = Prop(empty()); [torus(150-5*i, 2.6, mat(c_, rough=1, emit=.75), RBOW.root, (0, 0, 0), rot=(90, 0, 0), a=90, b=6) for i, c_ in enumerate(((.95, .12, .12), (1, .45, .05), (1, .85, .1), (.15, .7, .2), (.1, .4, .95), (.5, .15, .8)))]; RBOW = Prop(RBOW.root)
for o in tree_objs(RBOW.root)+tree_objs(HILL.root): o.visible_shadow = False
PROPS += [OWL.P, MATKA.P, STAR.P, HILL, STALL, RBOW]+CHUNK+FLOW+list(BUB.values())+[p.P for p in PARROT]+MICE[1:]+BUMP+DROP+STEAM[n0:]
# ---------- helpers ----------
def pf(c_, t, t0, n=24, sp=2.2, life=.6, big=1.5, off=0):
    a = t-t0
    if not 0 <= a <= life: return
    u = a/life
    for i in range(n): q = random.Random(i+11+off); d = Vector((q.gauss(0, 1), q.gauss(0, .6), q.gauss(.2, .8))).normalized(); STEAM[off+i].put(Vector(c_)+d*sp*(1-(1-u)**3)*q.uniform(.5, 1.1), big*(.5+1.6*u)*(1-ss(.45, 1, u))*1.3, (i*30, u*90, i*50))
def bub(n, x, y, z, t, a, b, k=1, rz=0):
    s_ = back(a, a+.26, t)*(1-ss(b-.14, b, t))
    if s_ > .03: BUB[n].put((x, y, z+.1*math.sin(t*5)), k*s_, (0, 4*math.sin(t*4), rz))
def dark(v): sun.data.energy = SUN0*(1-.74*v); BGN.inputs[1].default_value = BG0*(1-.6*v)
def place_(t, mid=(0, 4, 20), box=(60, 72, 44), petals=0., litter=False): town(t, mid, box, False, petals); petals or PEND.clear(); litter and LIT1.ground(-24, 24, -34, 13)
def people(t, who=(0, 1, 2, 3, 4, 5)):
    L = [(aunty, -12, 5, 70, .9, 0), (unc, 10.5, 8, -75, 1.1, 1), (s1, -13, -9, 110, 1.0, 3), (s3, 13, -4, -100, 1.1, 2), (gal, 5.5, 13.5, -20, 1.0, 4), (kid, -5, 13, 25, 1.3, 5), (seth, 8, 2, -60, .8, 6), (mech, -8.5, 9, 60, .9, 7)]
    for i in who: ch, x, y, rz, v, ph = L[i]; stroll(ch, x, y, rz, v, t % 6, None, 'happy', ph)
def flock(t, c_, v, sp=3.2, k=1.6, rz=0, eye=None):
    for i, p in enumerate(PARROT):
        q = random.Random(i+5); a = i*2.4; r_ = sp*math.sqrt(i+.4)*.62; w = Vector((c_[0]+v[0]*t+r_*math.cos(a), c_[1]+v[1]*t+r_*math.sin(a), c_[2]+v[2]*t+q.uniform(-1.5, 1.5)+.4*math.sin(t*5+i)))
        kk = k*ss(7, 24, (w-Vector(eye)).length) if eye is not None else k      # no giant bird right in front of the lens
        kk > .05 and p.at(w, rz, t, kk)
def belly(t, k=1.):
    """mice pushing the shirt out from inside"""
    bpy.context.view_layer.update(); M_ = golu.torso.matrix_world; e = [math.degrees(a) for a in M_.to_euler()]
    for i, b_ in enumerate(BUMP): u = frac(t*2.3+i*.27); h = math.sin(math.pi*u); x, z = ((-.34, .3), (.36, .62), (.06, .16), (-.12, .86))[i]; p = M_ @ Vector((x+.12*math.sin(t*13+i), -.36-.34*h*k, z+.14*h)); b_.put(p, golu.root.scale.z*(.75+.35*h)*min(1, k*2), e)
def hop(i, x, y, t, rz=0, k=.62, h=1.1, f=2.4, ph=0): u = frac(t*f*.5+ph); MICE[i].put((x, y, 4*h*u*(1-u)), k, (-28*math.cos(math.pi*u), 0, rz))
def Hz(t): return float(np.interp(t, (21.2, 22.0, 23.4, 25.4, 27.5, 29.1, 30.4), (270, 190, 134, 122, 112, 108, 104)))
HX, HY = 0, 186
def hill(t): HILL.put((HX, HY, Hz(t)), (1.6, 1.45, 1.4), (4*math.sin(t*2.2), 3*math.sin(t*1.7), 12*t))
# ---------- shots ----------
B = [0, 4.45, 8.86, 12.9, 18.0, 21.22, 23.42, 27.45, 29.12, 31.08, 34.5, 38.72, 60]
def scene(t):
    for x in CAST: x.show(0); x.reset(); size(x, 1)
    for p in PROPS: p.show(0)
    for m in (RAIN, RAIN2, LIT1): m.o.hide_render = True
    dark(0); S.view_settings.exposure = EXP0; k = max(i for i in range(len(B)-1) if B[i] <= t+1e-6); SHOTS[k](t); flush()
    for o in SICKO: o.hide_render = True
def s_hook(t):      # one drone flight over the city with a flock of parrots, down to the plaza
    place_(t); people(t)
    stand(golu, 0, -4.6, 0, t, talk(t) if t < 3.9 else 'sly', 1.2, hy=6*math.sin(t*3), hr=5*ss(3.2, 3.5, t)); a = ss(3.1, 3.4, t); golu.arm(1, mx(120, 104, a)+(8*math.sin(t*9) if t < 3.1 else 0), mx(6, -22, a), mx(10, 86, a)); golu.arm(0, 26, 12, 50)
    fly(t, (0, (-46, -150, 104), (4, 40, 16), 20), (1.15, (-26, -98, 62), (2, 22, 9), 20), (2.25, (-9, -46, 25), (0, 6, 4.5), 21), (3.3, (-1, -20.5, 8.2), (.1, 0, 3.8), 22), (4.6, (1.2, -15.8, 5.2), (.1, 0, 3.5), 22))
    flock(t, (-24, -121, 79), (9.5, 33, -23), 7.0, 2.0, 196, cam.location) if t < 2.3 else flock(t-2.3, (-2.5, -20, 11.5), (9, 21, 5), 5.0, 1.4, 200, cam.location)
def s_owl(t):
    place_(t); people(t, (0, 3, 4, 5)); T0 = 7.3; STALL.put((-3.6, -1.6, 0), 1.3, (0, 0, 6)); stand(s1, -3.5, .6, mx(8, 40, ss(5, 5.4, t)), t, 'worry' if t < T0 else 'shock', 2, k=1.05); [s1.arm(i, 62 if t < T0 else 150, 10, 60 if t < T0 else 14) for i in (0, 1)]
    stand(golu, 5.2, .2, -40, t, 'happy' if t < 6.6 else 'shock', 1); golu.arm(0, 40, 0, 60)
    if t < T0+.06: stand(unc, 1.5, -3.2, mx(-12, -34, ss(4.6, 5.0, t))+18*ss(6.9, 7.2, t), t, 'yell' if int(t*8) % 2 else 'angry', lean=7*math.sin(t*9), hp=-4); unc.arm(0, 88+10*math.sin(t*14), -6, 6); unc.arm(1, 120+20*math.sin(t*11), 8, 50)
    else: a = t-T0; OWL.at(1.5, -3.2, mx(-20, 0, ss(7.5, 7.8, t)), t, 1.12*(.3+.7*back(T0, T0+.35, t)), 1.1*math.sin(math.pi*cl(a/.9))+.14*abs(math.sin(t*9)), .25+.75*(a < 1.1), hy=150*math.sin((t-8.1)*4)*ss(8.05, 8.2, t)*(1-ss(8.5, 8.7, t)))
    pf((1.5, -3.5, 2.2), t, T0, 26, 2.8, .7, 1.8); sparks((1.5, -3.2, 2.4), t, T0+.05, 3.2); bub('owl', 3.0, -3.0, 6.3, t, 5.75, T0+.05, .95)
    fly(t, (4.4, (-9, -18, 10.5), (0, -1, 2.8), 22), (6.2, (-3.6, -16.4, 6.0), (.3, -1.6, 3.5), 22), (7.4, (-1.2, -14.6, 4.6), (.6, -2, 3.3), 22), (8.9, (1.4, -13.4, 3.6), (1.0, -2.2, 2.9), 22))
def s_mice(t):
    place_(t); people(t, (0, 1, 3, 4)); T0 = 11.3; w = .09*math.sin(t*26); stand(golu, 0, -3.6, 8*math.sin(t*3), t, ('worry' if frac(t*1.3) > .4 else talk(t, 'worry')) if t < T0 else 'shock', 1, lean=6*math.sin(t*13), hr=5*math.sin(t*9), z=.25*abs(math.sin(t*12))*(t > T0))
    if t < T0: [golu.arm(i, 40+5*math.sin(t*16+i), -16, 62) for i in (0, 1)]
    else: up(golu, t, 18)
    belly(t, ss(9.2, 9.7, t)*(1-.5*ss(T0+.2, T0+.6, t))); bub('mouse', 2.7, -3.4, 6.2, t, 9.75, T0+.02, .95)
    if t > T0:
        P_ = ((-2.2, -5.2, 30), (2.3, -5.4, -30), (-3.6, -3.2, 60), (3.7, -3.0, -60), (-1.2, -6.6, 15), (1.3, -6.9, -12), (5.2, -5.4, -50), (-5.2, -5.6, 50))
        for i, (x, y, rz) in enumerate(P_):
            u = cl((t-T0-.07*i)/.42); rz = rz+math.degrees(0)
            if u <= 0: continue
            if u < 1: MICE[i].put((mx(0, x, u), mx(-4.3, y, u), mx(1.6, 0, u)+4*1.1*u*(1-u)), .8, (u*360, 0, rz))
            else: hop(i, x+.3*math.sin(t*2+i), y, t, rz, .8, .7+.15*(i % 3), 2.6, i*.19)
    pf((0, -4.4, 1.7), t, T0, 10, 1.4, .4, .6); fly(t, (8.8, (-8.5, -13.5, 9.5), (0, -2, 2.8), 22), (10.4, (-4, -12.6, 5), (.5, -2.4, 3.4), 22), (11.5, (-1.2, -12.4, 3.6), (.2, -2.8, 2.7), 22), (13, (1.6, -12.8, 3.9), (0, -3, 2.4), 22))
def s_curd(t):
    place_(t); people(t, (0, 1, 2, 3)); T0 = 15.85; stand(bro, 1.3, -3.4, -14, t, 'happy' if t < 13.3 else ('yell' if int(t*9) % 2 else 'angry') if t < T0 else 'shock', 1, lean=5*math.sin(t*12)*(13.4 < t < T0), hr=5*math.sin(t*8), z=.35*abs(math.sin(t*9))*(t > T0))
    [bro.arm(i, 150 if t < T0 else 130+20*math.sin(t*12+i), -24 if t < T0 else 6, 70 if t < T0 else 30) for i in (0, 1)] if t > 13.3 else None
    stand(golu, -2.0, -3.3, mx(56, 20, ss(16.9, 17.2, t)), t, ('talk2' if int(t*10) % 2 else 'talk1') if t < 14.2 else 'happy' if t < T0 else 'shock', hp=3*math.sin(t*12)*(t < 14.2)); golu.arm(1, 70+22*math.sin(t*9), 6, 34) if t < 14.2 else golu.arm(1, 24); golu.arm(0, 60+22*math.cos(t*8), 6, 40) if t < 14.2 else golu.arm(0, 24); t > T0+.2 and [golu.arm(i, 62, 30, 64) for i in (0, 1)]
    if t > T0+.06:
        MATKA.on(bro, t, .4+.6*back(T0, T0+.35, t)); p = MATKA.g.location; k = bro.root.scale.z
        for i, d_ in enumerate(DROP): u = frac((t-T0)*1.15+i/len(DROP)); q = random.Random(i+int((t-T0)*1.15+i/len(DROP))*31); a = q.uniform(0, 6.28); r_ = q.uniform(.6, 1.9); z = p.z+1.7*k+2.6*u-6.4*u*u; (t-T0 > i*.03) and z > .05 and d_.put((p.x+r_*u*math.cos(a), p.y+r_*u*math.sin(a)-.2, z), q.uniform(.8, 1.6), (i*40, u*200, 0))
    pf((1.3, -3.7, 4.3), t, T0, 24, 2.0, .6, 1.4); bub('pot', 2.5, -3.0, 6.9, t, 14.3, T0+.02, .95)
    fly(t, (12.8, (7.5, -14.5, 9), (-.2, -2, 2.8), 22), (14.4, (3.2, -13.2, 4.8), (.2, -2.2, 3.5), 22), (16.0, (1.0, -12.2, 4.0), (.1, -2.6, 3.1), 22), (18.1, (-1.8, -11.4, 3.4), (0, -3, 2.9), 22))
def s_cry(t):
    place_(t); T0 = 20.9; STEP.put((0, -2.6, 0), 1.15); stand(aunty, 0, -2.85, 0, t, 'worry', z=.05, hp=14*(t < 19.3)-8*(t > 19.3), hr=6*math.sin(t*4), lean=-4*(t > 19.3)); [aunty.leg(i, 78, 74) for i in (0, 1)]; tears(aunty, t)
    if t < 19.45: [aunty.arm(i, 92, -14, 100) for i in (0, 1)]
    else: aunty.arm(0, 152+6*math.sin(t*12), 4, 20); aunty.arm(1, 96, -10, 90)
    for i, (ch, x, y, rz) in enumerate(((golu, -4.0, -1.6, 62), (gal, 4.2, -1.2, -62), (s3, -7.4, 2.6, 60), (kid, 7.6, 2.2, -62), (seth, -3.0, 4.2, 24), (mech, 3.4, 4.6, -24), (unc, 10, 6, -60), (s1, -11, 6.5, 60))): g_ = t > T0-.35+.03*i; stand(ch, x, y, rz*(1 if not g_ else .9), t, ('shock' if g_ else 'worry' if i < 2 else 'happy'), i, hp=-10*g_); g_ and [ch.arm(j, 62, 30, 66) for j in (0, 1)]
    bub('hill', 1.9, -2.5, 6.6, t, 19.9, 21.4, 1.0); dark(.25*ss(20.9, 21.2, t))
    fly(t, (17.9, (-9.5, -17, 12.5), (0, 0, 2.2), 22), (19.5, (-3.6, -14, 6), (.3, -1, 3), 22), (21.3, (.8, -12.2, 3.9), (.4, -1, 3.2), 22))
RUN = ((unc, -4.5, 9, -1), (s1, 4.8, 11, 1), (gal, -8.5, 3, -1), (kid, 8.0, 4, 1), (seth, -6.2, 15, -.6), (mech, 1.8, 7, .5), (s3, 11.5, 11, 1), (bro, -12.5, 13, -1))
def panic(t, t0, v=7.5, skip=()):
    for i, (ch, x, y, d_) in enumerate(RUN):
        if ch in skip: continue
        a = t-t0; yy = y-v*a*(1+.06*(i % 3)); stand(ch, x+d_*.9*a, yy, 9*d_, t, 'yell' if (i+int(t*6)) % 3 else 'shock', i); run(ch, t+i*.13, 17, 48, False); up(ch, t, 20, i)
def s_fall(t):
    place_(t); hill(t); dark(mx(.25, .8, ss(21.3, 22.8, t))); panic(t, 21.1, 6.2)
    fly(t, (21.1, (3.5, -25, 2.1), (.6, 12, 17), 18), (22.3, (1.6, -23.5, 2.0), (.4, 20, 30), 17), (23.5, (0, -22, 2.3), (0, 18, 25), 17)); cam.location.z += .05*math.sin(t*60)*ss(22, 23, t); cam.location.x += .04*math.sin(t*71)*ss(22, 23, t)
def s_hug(t):
    place_(t); hill(t); dark(.8-.15*ss(26.5, 27.4, t)); h = ss(24.1, 24.75, t); panic(t, 22.8, 6.5, (mech,)) if t < 26.4 else None
    stand(golu, -.72*ss(24.3, 24.8, t), -4.2, mx(0, 66, h), t, 'shock' if t < 24.4 else 'worry' if t < 26.2 else 'love' if t > 26.9 else 'happy', hp=mx(-14, -12, h), hr=3*math.sin(t*34)*(1-h)); [golu.arm(i, mx(70, 80, h), mx(22, -4, h), mx(70, 24, h)) for i in (0, 1)]
    w = ss(23.5, 24.7, t); stand(maa, mx(7.5, .72, w), mx(-1.5, -4.05, w), mx(-68, -66, w), t, 'worry' if t < 24.8 else blink(t, talk(t, 'happy')) if t < 27.2 else 'love', 1, hp=14*h, lean=4*h); walk(maa, t, 15, 40) if t < 24.65 else None; [maa.arm(i, mx(70, 76, h), mx(4, -6, h), mx(20, 30, h)) for i in (0, 1)]
    bub('star', 1.8, -3.8, 6.8, t, 26.3, 27.5, 1.0); t > 24.9 and hearts((0, -4.6, 4.6), t, 24.9, .9, 7, .22); t > 27.0 and sparks((-.7, -4.2, 2.4), t, 27.0, 2.2, 26, .8, .8)
    fly(t, (23.3, (-4.6, -17.6, 2.9), (.2, 0, 7.0), 20), (25.0, (-2.6, -16.6, 2.7), (.2, -1, 6.4), 20), (27.5, (.4, -15.6, 2.8), (.3, -2, 5.6), 20))
def s_star(t):
    place_(t); hill(t); T0 = 28.0; g_ = ss(T0, T0+.5, t); dark(.65-.25*g_); spin = 720*ss(27.45, T0, t)
    stand(maa, 3.2, -3.0, -40, t, 'shock' if t < 28.5 else 'love', 1, hp=-10); up(maa, t, 10) if t > 28.3 else [maa.arm(i, 62, 30, 66) for i in (0, 1)]
    for i, (ch, x, y, rz) in enumerate(((gal, -6.5, 2.5, 50), (kid, 6.9, 3.2, -50), (mech, -3.4, 5.6, 20), (s3, 10.5, 5.0, -60), (seth, 2.8, 6.8, -14))): stand(ch, x, y, rz, t, 'shock', i, hp=-10); [ch.arm(j, 62, 30, 66) for j in (0, 1)]
    if t < T0: stand(golu, -.4, -4, spin, t, 'shock' if t < 27.75 else 'love', z=1.9*ss(27.5, T0, t)); up(golu, t, 8)
    else: a = t-T0; STAR.at((-.4, -4, 3.9+.35*math.sin(a*5)+1.2*ss(28.8, 29.1, t)), 1.45*(.25+.75*back(T0, T0+.35, t)), t, 'love', 8*math.sin(t*4), -4, 9*math.sin(t*5))
    rings(-.4, -4, t, 27.5, 2.8, 5.5); pf((-.4, -4.2, 3.6), t, T0, 20, 2.6, .55, 1.3); sparks((-.4, -4, 3.9), t, T0, 4.6, 26, 1.0, 1.5)
    fly(t, (27.4, (2.8, -15.4, 2.8), (.3, -2, 5.0), 21), (28.3, (1.2, -15.6, 3.2), (.2, -2, 5.0), 21), (29.2, (-1.8, -16.0, 2.6), (.1, -2, 6.0), 21))
TI = 30.36
def s_boom(t):      # the star flies into the mountain; rock turns into flowers
    a = ss(29.1, TI, t); P0, P1 = Vector((-.4, -4, 7)), Vector((HX, HY-40, Hz(TI)+36)); q = t-TI; place_(t, (0, 50, 80), (110, 120, 110), .0 if q < .15 else 1.); dark(.55*(1-ss(0, .25, q)))
    if q < 0:
        hill(t); u = a**1.25; p = P0.lerp(P1, u)+Vector((9*math.sin(u*3.2), 0, 12*math.sin(math.pi*u))); STAR.at(p, mx(2.2, 10, u), t, 'yell', 10*math.sin(t*6), -24, 360*u*2)
        for i in range(44):
            w = u-.011*(i+1)
            if w > 0: pp = P0.lerp(P1, w)+Vector((9*math.sin(w*3.2), 0, 12*math.sin(math.pi*w))); z_ = random.Random(i); STEAM_ = STEAM[i]; SPK[i % 26].put(pp+Vector((z_.gauss(0, 1.1), z_.gauss(0, 1.1), z_.gauss(0, 1.1))), 7.5*(1-i/46), (t*200+i*40, i*70, 0)) if i < 26 else None
    else:
        c_ = Vector((HX, HY, Hz(TI)+44)); S.view_settings.exposure = EXP0+2.3*math.exp(-q*9)
        for i, p in enumerate(CHUNK): z_ = random.Random(i+3); d_ = Vector((z_.gauss(0, 1), z_.gauss(-.5, .8), z_.gauss(.25, .8))).normalized(); r_ = 84*(1-math.exp(-2.6*q))*z_.uniform(.45, 1.15); k = z_.uniform(13, 30)*(1-ss(.28, .62, q)); k > .2 and p.put(c_+d_*(22+r_)+Vector((0, 0, -22*q*q)), k, (q*300*z_.uniform(-1, 1), q*260, i*40))
        for i, p in enumerate(FLOW): z_ = random.Random(i+90); d_ = Vector((z_.gauss(0, 1), z_.gauss(-.55, .7), z_.gauss(.2, .75))).normalized(); r_ = 92*(1-math.exp(-2.3*q))*z_.uniform(.35, 1.2); k = z_.uniform(4.6, 9)*back(.12+.006*i, .5+.006*i, q); k > .05 and p.put(c_+d_*(14+r_)+Vector((0, 0, -12*q*q)), k, (20*math.sin(t*3+i), t*120+i*50, 20*math.sin(t*2+i)))
        for i, p in enumerate(RING): u = cl((q-.07*i)/.7); 0 < u < 1 and p.put(c_, 105*u*(1-.3*i/4), (90, 0, 0))
        for i, p in enumerate(SPK): z_ = random.Random(i); d_ = Vector((z_.gauss(0, 1), z_.gauss(-.3, .6), z_.gauss(0, 1))).normalized(); q < .7 and p.put(c_+d_*(14+130*q), 22*(1-q/.7), (math.degrees(math.acos(max(-1, min(1, d_.z)))), 0, math.degrees(math.atan2(d_.y, d_.x))+90))
        STAR.at(c_+Vector((0, -40, -6+3*math.sin(t*5))), 10.5*(.6+.4*back(0, .3, q)), t, 'love', 10*math.sin(t*4), -8, 0)
    fly(t, (29.0, (-16, -36, 17), (0, 90, 72), 20), (30.1, (-9, -14, 44), (0, 160, 118), 21), (31.2, (4, -10, 62), (0, 170, 122), 20)); cam.location.z += .9*math.sin(t*80)*math.exp(-q*7)*(q > 0)
LINE = ((aunty, -7.6, 1.2, 30), (gal, 7.8, 1.4, -30), (kid, -4.6, 4.4, 18), (s3, 4.8, 4.8, -18), (seth, 0, 6.4, 0), (mech, -10.5, 5.6, 40), (s1, 10.6, 5.8, -40))
def fans(t, e='love', z=.3, skip=()):
    for i, (ch, x, y, rz) in enumerate(LINE):
        if ch in skip: continue
        stand(ch, x, y, rz, t, e if i % 3 else 'happy', i, z=z*abs(math.sin(t*6.4+i))); up(ch, t, 16, i)
def s_ok(t):
    place_(t, petals=1., litter=True); T0 = 33.3; fans(t, 'love', .3*(t > 33.3)); D_ = ((-3.9, -3.1), (0, -3.9), (3.9, -3.1)); stand(maa, 2.0, -1.4, -6, t, 'love' if t > T0 else blink(t, talk(t)), 2); maa.arm(0, 70, -14, 90); maa.arm(1, 70, -14, 90)
    if t < T0+.06:
        OWL.at(*D_[0], 16, t, 1.12, .2*abs(math.sin(t*8)), .3, hy=10*math.sin(t*4)); stand(bro, *D_[2], -14, t, 'shock', 1); up(bro, t, 10); MATKA.on(bro, t); STAR.at((0, -3.9, mx(9, 2.9, ss(31.0, 31.7, t))+.25*math.sin(t*5)), 1.2, t, 'love', 6*math.sin(t*4), 0, 8*math.sin(t*3))
        for i in range(4): hop(i, -1.9+1.25*i, -5.9+.3*(i % 2), t, 20-14*i, .75, .7, 2.6, i*.23)
    else:
        for i, (ch, (x, y)) in enumerate(zip((unc, golu, bro), D_)): stand(ch, x, y, (14, 0, -14)[i], t, 'shock' if t < T0+.45 else 'love', i, z=.35*abs(math.sin(t*9+i))*(t > T0+.4)); [ch.arm(j, 70, 14, 84) for j in (0, 1)] if t < T0+.45 else up(ch, t, 16, i)
    [pf((x, y-.3, 2.5), t, T0, 24, 2.2, .6, 1.6, 24*i) for i, (x, y) in enumerate(D_)]; sparks((0, -4, 3), t, T0+.05, 6.5, 26, 1, 1.3); bub('heart', .2, -1.0, 7.1, t, 31.95, T0, 1.0)
    fly(t, (31.0, (-5, -21, 13), (0, 0, 3.2), 22), (32.4, (-1.6, -18.4, 7.0), (0, -1, 3.5), 22), (34.6, (1.8, -17.4, 5.4), (0, -1, 3.1), 22))
def s_again(t):
    place_(t, petals=.7, litter=True); T0 = 37.72; fans(t, 'love', .15, (kid,)); stand(golu, -3.5, -3.0, 42, t, 'love' if t < T0 else 'shock' if t < 38.1 else 'love', 1, hp=5*math.sin(t*13)*(t > 34.7)); golu.arm(1, 40, -10, 70); golu.arm(0, 40, -10, 70); stand(bro, 3.6, -3.0, -42, t, 'love' if t < T0 else 'shock' if t < 38.1 else 'love', 2, hp=5*math.sin(t*12+1)); bro.arm(0, 86, -4, 10) if t > T0 else bro.arm(0, 40, -10, 70); bro.arm(1, 40, -10, 70)
    if t < T0+.06: L_ = t < 35.3; stand(unc, 0, -3.8, 5*math.sin(t*2), t, 'love' if L_ or t > 37.5 else talk(t, 'love'), hp=(8*math.sin(t*15)-6)*L_, lean=(-5+3*math.sin(t*15))*L_, hr=5*math.sin(t*5)); unc.arm(0, 40, -14, 84); unc.arm(1, 60+30*math.sin(t*7)*(not L_), 4, 60)
    else: a = t-T0; OWL.at(0, -3.8, 0, t, 1.15*(.3+.7*back(T0, T0+.35, t)), 1.2*math.sin(math.pi*cl(a/.8)), 1., hy=0)
    pf((0, -4.1, 2.3), t, T0, 26, 2.8, .7, 1.8); sparks((0, -3.8, 2.6), t, T0+.04, 3.4); bub('owl', 1.5, -3.4, 6.8, t, 36.5, T0+.04, 1.0)
    fly(t, (34.4, (8, -15.5, 9), (0, -1.6, 2.8), 22), (36.2, (3.4, -14.8, 5.2), (.2, -2, 3.5), 22), (38.8, (-.4, -14.2, 4.0), (0, -2.4, 3.1), 22))
def s_end(t):
    q = ss(41.0, 43.9, t); place_(t, (0, mx(4, -24, q), mx(20, 30, q)), (mx(60, 90, q), mx(72, 100, q), mx(44, 60, q)), 1., True); RBOW.put((0, 300, -20)); stand(golu, -.9, -4.4, 4, t, blink(t, talk(t, 'love' if t > 40.7 else 'happy')), hy=4*math.sin(t*2.5), hr=5*math.sin(t*2)); a = ss(38.9, 39.2, t); golu.arm(0, mx(30, 90, a)+6*math.sin(t*8)*a, mx(10, 2, a), mx(30, 6, a)) if t < 40.8 else golu.arm(0, 150+14*math.sin(t*10), -8, 12); golu.arm(1, 34 if t < 40.8 else 150+14*math.sin(t*10+1), 10, 40 if t < 40.8 else 12)
    OWL.at(-4.2, -3.6, 14, t, 1.05, .2*abs(math.sin(t*7)), .3+.7*(t > 41), hy=12*math.sin(t*3)); stand(maa, 1.9, -3.7, -8, t, 'love', 1); maa.arm(0, 40, -6, 50); up(maa, t, 16, 0, (1,)); stand(bro, 4.8, -3.0, -14, t, 'love', 2, z=.3*abs(math.sin(t*7))); up(bro, t, 16, 3); CAT.at(-6.9, -3.6, 18, t, 1.1); DOG.at(7.0, -3.8, -16, abs(math.sin(t*8))*.25, t, 'sit', 1)
    for i in range(3): hop(i, -2.9+.4*i+1.5*(i == 2), -6.2, t, 10-10*i, .7, .7, 2.4, i*.3)
    fans(t); flock(t-38.7, (-22, 24, 20), (9, 6, 1.6), 5.5, 1.4, 120); hearts((0, -2, 5.5), t, 40.4, 5, 26, .1, 1.5, True)
    fly(t, (38.6, (3, -22, 7.6), (.2, 0, 4.8), 22), (40.7, (.3, -20.5, 6.0), (.1, 0, 4.4), 22), (44, (-13, -56, 32), (.5, 14, 9), 22))
SHOTS = [s_hook, s_owl, s_mice, s_curd, s_cry, s_fall, s_hug, s_star, s_boom, s_ok, s_again, s_end]
for m in D.materials: m.cycles.emission_sampling = 'NONE'
if os.environ.get('TH'): r.threads_mode = 'FIXED'; r.threads = int(os.environ['TH'])
if FR[-1] == 's': jobs = [(float(x), f't{float(x):05.2f}') for x in FR[:-1].split(',')]
else: a, b = FR.split(':')[0].split('-'); st = int(FR.split(':')[1]) if ':' in FR else 1; jobs = [(f/30, f'f{f:04d}') for f in range(int(a), int(b)+1, st)]
print('polys', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'objs', len(D.objects), flush=True)
for n, (T, name) in enumerate(jobs):
    p = f'{OUT}/{name}.jpg'
    if n % WN != WK or os.path.exists(p): continue
    t0 = time.time(); scene(T); r.filepath = p+'.part.jpg'; bpy.ops.render.render(write_still=True); os.replace(p+'.part.jpg', p); print(name, round(time.time()-t0, 1), flush=True)
