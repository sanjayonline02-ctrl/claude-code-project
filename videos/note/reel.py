"""IS SHEHER MEIN NOTE KI BAARISH HOTI HAI - 42 s Roblox-style reel: open golden-hour city, drone camera, outlined characters.
No keyframes: scene(t) poses everything for second t of the video (the voice starts at 0).
usage: python reel.py <work dir> <out dir> <spp> <scale %> <frames: a-b[:step] | t1,t2,..s> [worker/total]"""
import bpy, sys, os, math, random, wave, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); bpy.ops.wm.read_factory_settings(use_empty=True)
from place import *
WORK, OUT, SPP, PCT, FR = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; WK, WN = (int(x) for x in sys.argv[6].split('/')) if len(sys.argv) > 6 else (0, 1)
FACES = WORK+'/faces'; os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene; r = S.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = PCT; r.fps = 30
c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.adaptive_min_samples = max(4, SPP//3); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1
c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 16; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 7
r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .72
sun = golden(); S.world.light_settings.distance = 4
SK1, SK2, SK3 = (.62, .3, .15), (.66, .34, .18), (.4, .19, .09); BLK = (.025, .015, .012)
# ---------- cast ----------
def bun(ch, col, long=False, bindi=True):
    m = mat(col, rough=.35, coat=.3); v, f = puff_v((1.46, 1.3, 1.36), 3.6, res=20); keep = [q for q in f if not (np.mean([v[i][1] for i in q]) < -.1 and np.mean([v[i][2] for i in q]) < .36) and np.mean([v[i][2] for i in q]) > -.45]; o = mesh('hair', v, keep, m, ch.head, (0, .03, .04)); HAIR.append(o); puff((.62, .5, .6), m, ch.head, (0, .78, .22), n=2.2) if not long else puff((1.2, .4, 1.5), m, ch.head, (0, .6, -.5), n=3)
    if bindi: puff((.1, .05, .1), mat((.8, .02, .02), rough=.4), ch.head, (0, -.63, .27), n=2)
HAIR = []
def sash(ch, col): puff((.55, .1, 2.0), cloth(col), ch.torso, (.02, -.5, .85), n=6, rot=(0, 34, 0))
def hairline(ch, col): balls([((s*(.66+random.Random(i).uniform(-.03, .05)), .12+.075*(i % 6), .02+.11*(i//6)), .12) for s in (-1, 1) for i in range(18)]+[((x*.13, .6, .0+.12*k), .13) for x in range(-5, 6) for k in range(3)], mat(col, rough=.5), ch.head, 6)
def cap(ch, a, b): puff((1.5, 1.34, .62), cloth(a), ch.head, (0, .02, .5), n=3.2); puff((1.0, .75, .12), cloth(b), ch.head, (0, -.88, .36), n=4)
golu = Char('golu', FACES, SK1, shirt=cloth((.95, .55, .03)), pants=cloth((.07, .16, .42)), shoe=(.75, .1, .05), scale=.92); curls(golu, BLK, 3)
bag = cloth((.8, .05, .06)); puff((1.35, .75, 1.45), bag, golu.torso, (0, .72, .78), n=4); [puff((.24, .1, 1.35), bag, golu.torso, (s*.48, -.47, .85), n=6) for s in (-1, 1)]; puff((.9, .3, .6), cloth((1, .65, .05)), golu.torso, (0, 1.1, .55), n=4)
maa = Char('woman', FACES, SK2, shirt=cloth((.85, .1, .2)), pants=cloth((.05, .5, .42)), sleeve=False, skirt=cloth((.05, .5, .42)), scale=1.03); bun(maa, BLK); sash(maa, (.05, .55, .45)); WET = puff((.95, .16, .3), cloth((.6, .85, 1)), maa.head, (0, -.62, .42), n=5); THERM = tube([(.1, -.64, -.3), (.42, -1.0, -.22)], .045, WHITE, maa.head)
girl = Char('kid', FACES, SK1, shirt=cloth((.95, .35, .55)), pants=cloth((.95, .35, .55)), skirt=cloth((.95, .35, .55), col2=(1, .85, .9), pat='h', pscale=2.2), shoe=(.45, .25, .15), scale=.74, sleeve=False); bun(girl, (.04, .018, .012), bindi=False)
for s in (-1, 1): puff((.5, .5, .78), mat((.04, .018, .012), rough=.35, coat=.3), girl.head, (s*.95, .25, .12), n=2.4, rot=(0, s*28, 0)); torus(.17, .08, mat((1, .8, .1), rough=.5), girl.head, (s*.74, .2, .34), rot=(0, 60*s, 0), a=16, b=6)
puff((.42, .06, .42), cloth((.3, .6, .9)), girl.torso, (-.3, -.62, -.5), n=5, rot=(0, 12, 0))
seth = Char('boss', FACES, SK1, shirt=cloth((.97, .95, .88)), pants=cloth((.97, .95, .88)), kurta=cloth((.97, .95, .88)), shoe=(.5, .08, .05), scale=1.04); moustache(seth, BLK, .42, .1, .2); turban(seth.head, (.85, .07, .12), (1, .68, .08), .92, (0, .02, .48), 4); puff((1.66, 1.5, 1.35), cloth((.5, .05, .3)), seth.torso, (0, -.14, .55), n=3.2); puff((.5, .12, 1.25), cloth((.97, .95, .88)), seth.torso, (0, -.86, .58), n=5); gold = mat((1, .7, .15), rough=.25, metal=.8); [torus(a, .07, gold, seth.torso, (0, -.5, 1.22-.16*i), rot=(70, 0, 0), a=24, b=8) for i, a in enumerate((.42, .56))]; [balls([((0, -.95, .25+.3*k), .07) for k in range(4)], gold, seth.torso, 5)]
unc = Char('chacha', FACES, SK1, shirt=cloth((.13, .17, .3)), pants=cloth((.1, .12, .2)), shoe=(.05, .03, .02)); moustache(unc, BLK); hairline(unc, (.05, .04, .035)); puff((.5, .1, 1.1), cloth((.92, .92, .9)), unc.torso, (0, -.46, 1.0), n=5); puff((.2, .12, .95), cloth((.85, .05, .05)), unc.torso, (0, -.52, .92), n=5); [torus(.2, .035, mat((.02, .02, .02), rough=.2), unc.head, (s*.262, -.64, .04), rot=(90, 0, 0), a=20, b=8) for s in (-1, 1)]
bro = Char('milk', FACES, SK3, shirt=cloth((.16, .62, .6)), pants=cloth((.06, .08, .14)), shoe=(.9, .9, .9)); curls(bro, (.03, .015, .01), 8, r=(.1, .16), n=170, front=.36); torus(.78, .07, mat((.95, .95, .95), rough=.3), bro.head, (0, .05, 0), rot=(90, 0, 0)); [puff((.24, .5, .5), mat((.95, .25, .1), rough=.3, coat=.4), bro.head, (s*.8, .02, -.02), n=2.6) for s in (-1, 1)]
kid = Char('kid', FACES, SK3, shirt=cloth((.05, .5, .3), col2=(.92, .92, .9), pat='h', pscale=3), pants=cloth((.75, .2, .05)), shoe=(.9, .9, .85), scale=.76); cap(kid, (.1, .3, .85), (.95, .7, .05))
aunty = Char('woman', FACES, SK3, shirt=cloth((.98, .7, .06)), pants=cloth((.9, .35, .02)), sleeve=False, skirt=cloth((.9, .35, .02))); bun(aunty, BLK); sash(aunty, (.85, .08, .3))
gal = Char('woman', FACES, SK2, shirt=cloth((.35, .75, .95)), pants=cloth((.95, .95, .92)), shoe=(.9, .3, .5), scale=.95); bun(gal, (.12, .04, .02), True)
mech = Char('milk', FACES, SK1, shirt=cloth((.95, .97, .97)), pants=cloth((.3, .3, .34))); moustache(mech, BLK, .3, .06, .08); curls(mech, BLK, 12, r=(.1, .15)); puff((.42, .08, .36), cloth((.06, .5, .24)), mech.torso, (.4, -.5, 1.0), n=5)
s1 = Char('chacha', FACES, SK2, shirt=cloth((.5, .2, .65), col2=(.9, .85, .95), pat='v', pscale=4), pants=cloth((.2, .15, .12))); curls(s1, BLK, 5, r=(.1, .15)); moustache(s1, BLK)
s3 = Char('woman', FACES, SK1, shirt=cloth((.5, .85, .3)), pants=cloth((.65, .12, .5)), sleeve=False, skirt=cloth((.65, .12, .5))); bun(s3, BLK); sash(s3, (.98, .8, .2))
CAST = [golu, maa, girl, seth, unc, bro, kid, aunty, gal, mech, s1, s3]
for x in CAST: x.base = x.root.scale.z; outline(x.root, .05); x.objs = None
SICK = [False]; SICKO = [o for o in tree_objs(maa.root) if o in (WET, THERM) or (o.name.startswith('ink') and o.parent in (WET.parent,) and any((o.matrix_local.translation-q.matrix_local.translation).length < 1e-5 and abs(max(v.co.z for v in o.data.vertices)-max((c_[2] for c_ in q.bound_box))) < .12 and abs(max(v.co.x for v in o.data.vertices)-max((c_[0] for c_ in q.bound_box))) < .12 for q in (WET, THERM)))]; print('sick parts', len(SICKO))
# ---------- props ----------
CITY, ROOM = bigcity(FACES), room(FACES); RAIN, RAIN2, LIT1 = Money(1000, FACES+'/note.png', 1), Money(260, FACES+'/note2.png', 2), Money(420, FACES+'/note.png', 3); NT = RAIN.mt; NOTE = [note_prop(NT if i % 4 else RAIN2.mt) for i in range(26)]
SACK, CAT, MOUSE, KIOSK, MED = sack(NT), Cat(), mouse(), kiosk(FACES), medicine(); DOG = Dog(); outline(DOG.g, .04); DOG.P = Prop(DOG.g)
UMB = [umbrella(a, b) for a, b in (((.9, .12, .1), (.98, .95, .88)), ((.1, .35, .8), (1, .75, .1)), ((.95, .35, .6), (.98, .95, .9)), ((.08, .55, .35), (.95, .9, .5)), ((.5, .2, .7), (1, .6, .2)))]
CARS = [car(c_) for c_ in ((.85, .06, .05), (.06, .3, .75), (.93, .93, .95), (.98, .7, .05), (.1, .5, .35))]+[auto(), auto()]
FAN = fan() if 'fan' in globals() else None
step = empty(); box((2.6, 1.3, .9), mat((.86, .78, .66), rough=.8), step, (0, 0, .45), 10); STEP = Prop(step); bw = empty(); cyl(.3, .26, STEEL, bw, (0, 0, 0), 20, .48); STEPB = Prop(bw)
blk = empty(); puff((4.25, 5.0, 1.25), cloth((.2, .36, .72), col2=(.95, .8, .4), pat='h', pscale=1.1), blk, n=4.5); outline(blk, .05); BLANKET = Prop(blk)
bl = empty(); quad(2.5, 3.4, img_mat(FACES+'/bill.png', .8), bl, (0, -.08, 0)); box((2.6, .12, 3.5), mat((1, .98, .92), rough=.8), bl, (0, 0, 0), 12); outline(bl, .07); BILL = Prop(bl)
ar = empty(); rd = mat((1, .1, .08), rough=.5, emit=.5); cyl(.03, .9, rd, ar, (0, 0, 0), 20, .62); cyl(.26, .8, rd, ar, (0, 0, .9), 16); outline(ar, .07); ARROW = Prop(ar)
puff_m = mat((1, 1, 1), rough=1, emit=.25); STEAM = [Prop(balls([((0, 0, 0), .16), ((.14, .03, .07), .12), ((-.1, 0, .1), .11)], puff_m, None, 7)) for _ in range(24)]; hm_ = mat((1, .05, .16), rough=.3, coat=.4, emit=.15); HEART = [Prop(heart(.24, hm_)) for _ in range(30)]
SPK = [Prop(puff((.16, .16, .55), mat((1, .85, .2), emit=2.2), None, n=2, res=5)) for _ in range(26)]; TEAR = [Prop(puff((.16, .14, .24), mat((.35, .75, 1), rough=.05, coat=1, emit=.25), None, n=2.1, res=7)) for _ in range(8)]
RING = [Prop(torus(1, .05, mat((1, .85, .3), emit=1.6), None, a=48, b=6)) for _ in range(4)]
# the giant hand that reaches through the window
hd = empty(); sk = girl.skin; puff((2.5, 2.3, 1.0), sk, hd, (0, 0, 0), n=3.4); [puff((.56, 1.5, .62), sk, hd, (-.93+.62*i, -1.55, .16), n=3, rot=(-12, 0, (i-1.5)*-5)) for i in range(4)]; puff((.62, 1.3, .62), sk, hd, (1.45, -.35, .3), n=3, rot=(0, 0, 38)); puff((1.7, 7.5, 1.5), sk, hd, (0, 4.5, -.1), n=3.4); torus(.95, .2, mat((1, .8, .1), rough=.4), hd, (0, 1.9, 0), rot=(90, 0, 0)); outline(hd, .07); HAND = Prop(hd)
PROPS = [CITY, ROOM, SACK, CAT.P, MOUSE, KIOSK, MED, DOG.P, STEP, STEPB, BLANKET, BILL, ARROW, HAND]+NOTE+UMB+CARS+STEAM+HEART+SPK+TEAR+RING+([FAN] if FAN else [])
haze(skip=[ink()])
cam = D.objects.new('cam', D.cameras.new('cam')); link(cam); S.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 32; cam.data.clip_end = 1200; cam.data.clip_start = .1
# ---------- helpers ----------
def cl(x): return 0. if x < 0 else 1. if x > 1 else x
def ss(a, b, t): x = cl((t-a)/(b-a)); return x*x*(3-2*x)
def mx(a, b, x): return a+(b-a)*x
def frac(x): return x-math.floor(x)
def back(a, b, t): x = cl((t-a)/(b-a)); return 1+2.2*(x-1)**3+1.2*(x-1)**2 if x > 0 else 0   # overshoot
def look(p, tg, lens=22, roll=0, t=0, shake=0):
    p = Vector(p)+Vector((math.sin(t*1.3)*.05, 0, math.sin(t*1.7)*.05))+Vector((math.sin(t*91), math.sin(t*77), math.sin(t*113)))*shake; e = (Vector(tg)-p).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(R(roll), 3, 'Z'); cam.location = p; cam.rotation_euler = e.to_euler(); cam.data.lens = lens; cam.data.dof.use_dof = False
def fly(t, *K_):
    """drone path through keys (t, position, target, lens), smooth speed"""
    if t <= K_[0][0]: q = K_[0][1:]
    elif t >= K_[-1][0]: q = K_[-1][1:]
    else:
        i = max(j for j in range(len(K_)-1) if K_[j][0] <= t); v = lambda k: np.array([*k[1], *k[2], k[3]], float); P = [v(k) for k in K_]; T = [k[0] for k in K_]; n = len(K_); M = [np.zeros(7)]+[(P[j+1]-P[j-1])/(T[j+1]-T[j-1]) for j in range(1, n-1)]+[np.zeros(7)]; M[0] = (P[1]-P[0])/(T[1]-T[0])*.8; M[-1] = (P[-1]-P[-2])/(T[-1]-T[-2])*.35
        h = T[i+1]-T[i]; u = (t-T[i])/h; w = (2*u**3-3*u**2+1)*P[i]+(u**3-2*u**2+u)*h*M[i]+(3*u**2-2*u**3)*P[i+1]+(u**3-u**2)*h*M[i+1]; q = (w[:3], w[3:6], w[6])
    look(q[0], q[1], q[2], t=t)
W_ = wave.open(WORK+'/voice_fast.wav'); A_ = np.frombuffer(W_.readframes(W_.getnframes()), np.int16).reshape(-1, 2).mean(1)/32768; ENV = np.sqrt(np.convolve(A_**2, np.ones(1600)/1600, 'same')); ENV *= .2/np.percentile(ENV, 95)
def talk(t, rest='happy'): i = int(t*48000); e = ENV[i] if i < len(ENV) else 0; return rest if e < .03 else 'talk1' if (e < .11 or int(t*9) % 3 == 0) else 'talk2'
def blink(t, e, ph=0): return 'blink' if frac((t+ph)/2.6) < .045 and e in ('happy', 'proud') else e
def size(ch, k): ch.root.scale = (ch.base*k,)*3
def stand(ch, x, y, rz, t, e='happy', ph=0, z=0, k=1, **q): ch.show(1); size(ch, k); ch.at(x, y, rz, z); ch.pose(t, ph=ph, **q); ch.face(e)
def run(ch, t, sp=15, a=46, arms=True):
    for i in (0, 1):
        q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*50+8)
        if arms: ch.arm(i, -a*q, 10, 60)
    ch.body.location.z = abs(math.cos(t*sp))*.12
def walk(ch, t, sp=8, a=26):
    for i in (0, 1): q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*32+4); ch.arm(i, -a*.8*q, 7, 14)
    ch.body.location.z = abs(math.cos(t*sp))*.06
def up(ch, t, w=14, ph=0, arms=(0, 1)): [ch.arm(i, 155+w*math.sin(t*10+i+ph), -8, 12) for i in arms]
def hand(ch, i=1, d=.95): bpy.context.view_layer.update(); return ch.arms[i][1].matrix_world @ Vector((0, -.12, -d))
def head(ch, x=0, y=0, z=.63): bpy.context.view_layer.update(); return ch.neck.matrix_world @ Vector((x, y, z))
def umb(i, ch, t, off=.55):
    k = ch.root.scale.z; a = ch.root.rotation_euler.z; ch.arm(1, 92, 2, 62); p = ch.root.location; UMB[i].put((p.x+off*math.cos(a)*k, p.y+off*math.sin(a)*k-.35*k, p.z+4.55*k+ch.body.location.z*k), k, (4*math.sin(t*2+i), 5*math.sin(t*1.6+i), 20*i))
def stroll(ch, x, y, rz, v, t, u=None, e='happy', ph=0): a = R(rz-90); stand(ch, x+math.cos(a)*v*t, y+math.sin(a)*v*t, rz, t, blink(t, e, ph), ph); walk(ch, t+ph, 7.5); u is None or umb(u, ch, t)
def poof(c_, t, t0, n=24, sp=2.2, life=.6, big=1.5):
    a = t-t0
    if not 0 <= a <= life: return
    u = a/life
    for i in range(n): q = random.Random(i+11); d = Vector((q.gauss(0, 1), q.gauss(0, .6), q.gauss(.2, .8))).normalized(); STEAM[i].put(Vector(c_)+d*sp*(1-(1-u)**3)*q.uniform(.5, 1.1), big*(.5+1.6*u)*(1-ss(.45, 1, u))*1.3, (i*30, u*90, i*50))
def sparks(c_, t, t0, r0=2.5, n=26, life=.9, k=1):
    a = t-t0
    if not 0 <= a <= life: return
    u = a/life
    for i in range(n): q = random.Random(i+70); th = q.uniform(0, 6.28); el = q.uniform(-.4, 1.1); d = Vector((math.cos(th)*math.cos(el), math.sin(th)*math.cos(el), math.sin(el))); SPK[i].put(Vector(c_)+d*r0*(.35+.9*(1-(1-u)**2)), k*(1-u**2)*q.uniform(.7, 1.3), (math.degrees(math.acos(max(-1, min(1, d.z)))), 0, math.degrees(th)+90))
def rings(x, y, t, t0, r1=3.2, h=4.2, life=1.1):
    for i, p in enumerate(RING):
        u = (t-t0-i*.16)/life
        if 0 < u < 1: k = r1*(.5+.5*u)*math.sin(math.pi*min(1, u*1.15+.05)); p.put((x, y, .15+h*u), max(.05, k))
def hearts(c_, t, t0, w=1.5, n=9, every=.14, big=1, loop=False):
    for i in range(n):
        a = t-t0-i*every
        if a > 0 and loop: a %= 2.1
        if 0 < a < 1.9: q = random.Random(i+3); HEART[i].put((c_[0]+q.uniform(-w, w)+.12*math.sin(5*a+i), c_[1]+q.uniform(-.4, .4), c_[2]+q.uniform(-.3, .5)+1.7*a), big*min(1, a*5)*q.uniform(.9, 1.6)*min(1, (1.9-a)*4), (0, 14*math.sin(4*a+i), 20*math.sin(3*a)))
def tears(ch, t, n=3):
    for s in (0, 1):
        for i in range(n):
            u = frac(t*1.25+i/n+s*.17); p = head(ch, (-.3, .3)[s]*(1+.25*u), -.66-.12*u, .55-.1*u); TEAR[s*n+i].put(p-Vector((0, 0, 1.5*u*u)), (ch.root.scale.z*1.1)*min(1, u*6)*(1 if u < .85 else (1-u)/.15))
def throw(i, a, b, t, t0, d=.5, h=1.6, k=1, spin=300):
    u = (t-t0)/d
    if 0 <= u < 1: p = Vector(a).lerp(Vector(b), u); NOTE[i].put((p.x, p.y, p.z+4*h*u*(1-u)), k, (90+40*math.sin(6*u), u*40, u*spin)); return True
def hold(i, ch, t, a=1, k=1, rx=75, rz=0, dz=.25): p = hand(ch, a); NOTE[i].put((p.x, p.y-.12*k, p.z+dz*k), k, (rx-75, 6*math.sin(t*5), rz+math.degrees(ch.root.rotation_euler.z)))
def arrow(x, y, z, t, k=1): ARROW.put((x, y, z+.25*k*abs(math.sin(t*7))), k, (0, 0, t*120))
PEND = []
def flush():
    bpy.context.view_layer.update(); H_ = [(x.neck.matrix_world @ Vector((0, 0, .63)), min(3.4, 1.15*x.root.scale.z)) for x in (golu, girl, seth, bro, maa) if not x.root.children_recursive[-1].hide_render]
    for t, mid, box, d in PEND: RAIN.rain(t+20, mid, box, d, cam.location, H_); RAIN2.rain(t+31, mid, box, d, cam.location, H_)
    PEND.clear()
def town(t, mid=(0, 4, 20), box=(60, 72, 44), litter=True, rain=1.0):
    CITY.show(1); PEND.append((t, mid, box, rain))
    if litter: LIT1.ground(-24, 24, -34, 13, lambda x, y: math.hypot(x, y+3) < 4.6)
    for i, (kind, v, off, lane) in enumerate((('ring', .32, 0, 19), ('ring', .32, 2.3, 19.5), ('blvd', 13, 0, 5), ('blvd', -12, 40, -5), ('ave', 12, 10, -4.5), ('ring', .3, 4.2, 16), ('ave', -11, 60, 4.5))):
        P = CARS[i]
        if kind == 'ring': a = off+v*t; P.put((lane*math.cos(a), 40+lane*math.sin(a), .05), 1.35, (0, 0, math.degrees(a)+180))
        elif kind == 'blvd': y = 66+((off+v*t) % 150 if v > 0 else 150-((off-v*t) % 150)); P.put((lane, y, .03), 1.35, (0, 0, 180 if v > 0 else 0))
        else: x = (off+v*t) % 160 if v > 0 else 160-((off-v*t) % 160); P.put((28+x if v > 0 else -28-160+x, 40+lane, .03), 1.35, (0, 0, 90 if v > 0 else -90))
def crowd(t, who=(0, 1, 2, 3, 4, 5)):
    L = [(aunty, -12, 5, 70, .9, 0, 0), (unc, 10.5, 8, -75, 1.1, 1, 1), (s1, -13, -9, 110, 1.0, 3, 2), (s3, 13, -4, -100, 1.1, 2, 3), (gal, 5.5, 13.5, -20, 1.0, 4, 4), (kid, -5, 13, 25, 1.3, None, 5)]
    for i in who: ch, x, y, rz, v, u, ph = L[i]; stroll(ch, x, y, rz, v, t % 6, u, 'happy', ph)
B = [0, 5.04, 8.98, 11.4, 12.5, 14.05, 15.88, 18.74, 22.14, 23.68, 27.08, 28.98, 31.3, 32.58, 34.32, 35.42, 37.4, 60]
def scene(t):
    for x in CAST: x.show(0); x.reset(); size(x, 1)
    for p in PROPS: p.show(0)
    for m in (RAIN, RAIN2, LIT1): m.o.hide_render = True
    SICK[0] = False
    k = max(i for i in range(len(B)-1) if B[i] <= t+1e-6); u = t-B[k]; d = B[k+1]-B[k]; v = u/d; globals()['SHOT'] = k
    SHOTS[k](t, u, v); flush()
    if not SICK[0]:
        for o in SICKO: o.hide_render = True
def s_hook(t, u, v):      # one drone flight: whole city -> plaza; a man picks a note and shrinks
    q = ss(.9, 2.9, t); T_ = (0, 1.15, 2.25, 3.1); town(t, [float(np.interp(t, T_, w)) for w in ((-36, -20, -6, 0), (-116, -70, -22, 4), (84, 46, 20, 20))], (62, 74, 46)); crowd(t)
    T0, T1 = 3.0, 3.85; kk = 1-.78*ss(T1, T1+.45, t); stand(bro, 2.1, -3.2, -6, t, 'happy' if t < T1 else 'shock', k=kk); bro.arm(1, mx(20, 150, ss(2.7, T0, t)), 0, 14); t > T1 and bro.arm(0, 150, -10, 14)
    over(bro, 0, t) if t > T1+.3 else hold(0, bro, t, 1, 1) if t > T0 else NOTE[0].put((2.9, -3.7, 5.2+(T0-t)*3), 1, (40*math.sin(t*4), 30*math.sin(t*3), t*90)); poof((2.1, -3.4, 1.8), t, T1+.08, 22, 2.2)
    t > 4.35 and arrow(2.1, -3.2, 1.35, t, .6)
    stand(golu, -2.4, -4.6, 14 if t > 3 else 0, t, talk(t) if t < 3.9 else 'shock' if t > 4.3 else talk(t), 1.2, hy=6*math.sin(t*3)+12*ss(3, 3.4, t)); golu.arm(1, mx(150, 86, ss(2.9, 3.2, t))+8*math.sin(t*9)*(t < 2.9), 4, 10); golu.arm(0, 26, 12, 50)
    fly(t, (0, (-46, -150, 104), (4, 40, 16), 20), (1.15, (-26, -98, 62), (2, 22, 9), 20), (2.25, (-9, -46, 25), (0, 6, 4.5), 21), (3.3, (-1, -20.5, 8.2), (.1, 0, 3.8), 22), (5.1, (1.4, -16.4, 5.4), (.1, 0, 3.5), 22))
def s_seth(t, u, v):
    town(t); crowd(t, (0, 2, 4)); sx, sy = 1.5, -2.4; Ts = 7.85; kk = 1-.915*ss(Ts, Ts+.5, t); SACK.put((-1.7, -2.2, 0), (1, 1, mx(.55, 1, ss(5.0, 7.3, t))*(1+.03*math.sin(t*20)*(t < 7.2))))
    stand(seth, sx, sy, mx(-62, -8, ss(7.1, 7.5, t)), t, 'love' if t < 7.0 else 'proud' if t < Ts else 'shock', k=kk, lean=(20+10*math.sin(t*11))*(t < 7.1)); w = t < 7.1
    if w: [seth.arm(i, 58+42*math.sin(t*11+i*math.pi), 0, 30) for i in (0, 1)]
    elif t < Ts: seth.arm(0, 60, 4, 60); seth.arm(1, 60, 4, 60)
    else: up(seth, t)
    for i in range(12): throw(i, (sx+1.5*math.cos(i*2.4)+.6, sy-1+1.2*math.sin(i*2.4), .2 if i % 2 else 5), (-1.6, -2.3, 2.8), t, 5.0+i*.17, .5, 1.5)
    poof((sx, sy-.3, 1.8), t, Ts+.08, 24, 2.4); t > 8.4 and arrow(sx, sy, 1.0, t, .55); stand(golu, 3.5, 1.0, -42, t, 'shock' if t > Ts else talk(t), 1); golu.arm(0, 86, 0, 8); stand(kid, -3.9, 1.4, 30, t, 'shock' if t > Ts else 'happy', 2)
    fly(t, (5.0, (9.5, -15.5, 11), (0, -1, 2.6), 22), (6.9, (2.5, -13.8, 6), (0, -1.6, 2.8), 22), (7.9, (.2, -12.2, 4.2), (.1, -2, 2.6), 22), (9, (-.2, -10.4, 2.6), (.1, -2, 2.3), 22))
def bed(t, e, sick=True, hy=0):
    ROOM.show(1); stand(maa, 4.55, 4.75, -6, t*.6, e, z=.5, hp=6 if sick else -2, hy=hy, lean=-8 if sick else 2); [maa.leg(i, 84, 0) for i in (0, 1)]; maa.arm(0, 34, 4, 46); maa.arm(1, 34, 4, 46); BLANKET.put((4.55, 1.9, 1.95)); SICK[0] = sick
def s_sick(t, u, v):
    bed(t, 'worry' if frac(t*.7) < .75 else 'sleep'); stand(golu, 1.55, 1.3, 58, t, 'worry', hy=-26, hp=5); golu.arm(0, 52, -8, 50); golu.arm(1, 52, -8, 50)
    if t > 10.66: b_ = back(10.66, 10.95, t); BILL.put((-2.3, .6, 4.3+.1*math.sin(t*4)), .95*b_, (0, 3*math.sin(t*3), 6))
    fly(t, (8.9, (-4.2, -12.6, 7.6), (.6, 3, 3.5), 21), (11.5, (-1.0, -11.0, 5.4), (.7, 3, 3.6), 21))
TINY = .14
def g_at(t): return 1-.7*ss(13.06, 13.5, t)-(.3-TINY)*ss(15.1, 15.5, t)
def s_pick(t, u, v):
    town(t); crowd(t, (0, 1, 2, 3)); T0 = 12.06; j = math.sin(math.pi*cl((t-11.75)/.62)); stand(golu, 0, -3, 6, t, 'worry' if t < 11.8 else 'happy', z=1.1*j, hp=-14*ss(11.5, 11.8, t)); golu.arm(1, mx(30, 168, ss(11.6, 11.95, t)), -4, 6); golu.arm(0, 30+30*j, 14, 40); golu.leg(0, 20*j, 40*j); golu.leg(1, -10*j, 30*j)
    hold(0, golu, t) if t > T0 else NOTE[0].put((.95+.5*math.sin(t*5), -3.5, 5.6+(T0-t)*4.2), 1, (30*math.sin(t*6), 30*math.sin(t*5), 20)); fly(t, (11.3, (-8.5, -15, 15), (0, -2, 2.6), 22), (12.6, (-4.5, -12.6, 8), (0, -2.4, 2.9), 22))
def over(ch, i, t, k=.92): p = ch.root.location; NOTE[i].put((p.x, p.y, p.z+4.35*ch.root.scale.z+.03), k, (82, 5*math.sin(t*8), 8))
def tinynotes(t, n):
    """notes as big as Golu, carried over the head"""
    p = golu.root.location; h = 4.35*golu.root.scale.z+golu.body.location.z*golu.root.scale.z
    for i in range(n): NOTE[i].put((p.x+.05*math.sin(t*9+i), p.y, p.z+h+.07*i+.03), .92, (82 if i == 0 else 84, 5*math.sin(t*8), i*14-6))
def s_cat(t, u, v):
    town(t); crowd(t, (0, 1, 3)); kk = g_at(t); stand(golu, 0, -3, 12, t, 'happy' if t < 13.06 else 'shock', k=kk, hy=20*ss(13.5, 13.8, t)); golu.arm(1, 150, 0, 10); golu.arm(0, 150 if t > 13.06 else 30, -8, 12); hold(0, golu, t, 1, .95) if t < 13.3 else tinynotes(t, 1)
    poof((0, -3.2, 1.8), t, 13.1, 22, 2.2); CAT.at(1.9, -3.1, mx(-10, -52, ss(13.5, 13.8, t)), t, 1.15, 'sit', hx=6); t > 13.5 and arrow(0, -3, 2.3, t, .55)
    fly(t, (12.45, (-5.2, -13.0, 8.6), (.3, -2.4, 2.7), 22), (13.3, (-2.4, -11.2, 4.2), (.6, -2.6, 2.6), 22), (14.15, (-.4, -9.2, 2.3), (.8, -2.6, 2.3), 22))
def s_mouse(t, u, v):
    town(t, rain=.8); crowd(t, (0, 1, 4)); kk = g_at(t); T0 = 14.55; stand(golu, 0, -3, 12, t, talk(t) if t < 15.1 else 'shock', k=kk, hy=14, z=.25*math.sin(math.pi*cl((t-14.3)/.5))); up(golu, t, 8); tinynotes(t, 1 if t < T0 else 2)
    if t < T0: NOTE[1].put((.3*math.sin(t*5), -3.1, 1.6+(T0-t)*4), .95, (80, 30*math.sin(t*6), 30))
    poof((0, -3.1, .6), t, 15.14, 20, 1.0, .6, .7); CAT.at(1.9, -2.5, -46, t, 1.15, 'sit', hx=mx(6, 20, ss(15.3, 15.7, t))); m = ss(15.2, 15.6, t); MOUSE.put((mx(-3.4, -.95, m), -3.1, .12*abs(math.sin(t*16))*(m < 1)), .62, (0, 0, 66)); t > 15.5 and arrow(0, -3, 1.15, t, .36)
    fly(t, (14.0, (-3.4, -9.8, 3.6), (.6, -2.4, 2.2), 22), (15.95, (.6, -7.6, 1.15), (.45, -2.4, 1.75), 21))
def s_shop(t, u, v):
    town(t, rain=.8); crowd(t, (1, 3, 4)); kx, ky = -5, 5.5; KIOSK.put((kx, ky, 0)); a = ss(15.85, 17.0, t); gx, gy = mx(-.5, kx+.3, a), mx(-2.2, ky-2.6, a); hop = abs(math.sin((t-17.05)*7.5))*.55*(t > 17.05)
    stand(golu, gx, gy, 180-58*(1-ss(16.8, 17.1, t)) if t < 17.05 else 180+18*math.sin(t*3), t, 'yell' if t > 17.1 else 'happy', k=TINY*1.15, z=hop); run(golu, t, 22, 50, False) if t < 17.05 else None; up(golu, t, 18); tinynotes(t, 2)
    q = math.sin((t-17.1)*3.2)*(t > 17.1); stand(mech, kx-.2, ky+1.35, 0, t, 'happy' if t < 17.2 else 'worry', z=.9, hy=38*q, hp=-4, k=1.06); mech.arm(1, 128 if t > 17.3 else 40, -24, 96 if t > 17.3 else 40); mech.arm(0, 40, 6, 50); arrow(gx, gy, 1.15+hop*.3, t, .42)
    fly(t, (15.8, (4.5, -9.5, 9.5), (-3.2, 3.5, 3.6), 22), (17.2, (-1.2, -5.6, 4.4), (-4.4, 4.6, 3.6), 21), (18.8, (-3.0, -3.9, 1.5), (-4.9, 5, 3.3), 20))
def s_girl(t, u, v):
    town(t, rain=.8); crowd(t, (0, 2, 4)); T0 = 21.0; gv = ss(T0, T0+.1, t); STEP.put((2.6, -1, 0)); sad = t < 21.75; stand(girl, 2.6, -1.1, -10, t, 'worry' if sad else 'love', z=-.02, hp=16 if sad else -4, hy=mx(0, -28, ss(20.6, 20.9, t)), hr=6*math.sin(t*3) if sad else 0); [girl.leg(i, 78, 74) for i in (0, 1)]; [girl.arm(i, (96 if t < 20.7 else 52), -14, 104 if t < 20.7 else 40) for i in (0, 1)]
    sad and tears(girl, t); STEPB.put((1.1, -2.2, .02), .9); a = ss(18.9, 20.2, t); gx, gy = mx(-6.5, .55, a), mx(-4.6, -2.0, a); stand(golu, gx, gy, 70, t, 'happy' if t < 19.9 else 'worry' if t < T0 else 'love', k=TINY*1.3, hp=-16*a); run(golu, t, 22, 50, False) if t < 20.2 else None; up(golu, t, 6)
    if t < T0: tinynotes(t, 2)
    else:
        L = girl.root.location
        for i in range(2):
            t0 = T0+.14*i
            if not throw(i, (gx, gy, 1.0), (L.x-.1, L.y-.95, 1.75), t, t0, .5, 1.1, .95): NOTE[i].put((L.x-.12+.2*i, L.y-1.0, 1.62+.1*i) if t > t0 else (gx, gy, .75+.07*i), .95, (20 if t > t0 else 82, 0, 12*i-8))
    arrow(gx, gy, 1.2, t, .42) if t < 21.2 else None; t > 21.75 and hearts((2.6, -1.0, 3.7), t, 21.75, 1.0, 6)
    fly(t, (18.7, (9.5, -12.5, 9), (1, -1, 2.4), 22), (20.4, (4.2, -10.2, 4.4), (1.3, -1.3, 2.1), 22), (22.2, (-1.2, -8.6, 2.6), (1.7, -1.4, 1.9), 22))
def s_grow(t, u, v):
    town(t); crowd(t, (0, 1, 2)); G0, G1 = 22.5, 23.35; q = back(G0, G1, t); kk = mx(TINY*1.3, 1, q); stand(golu, -.2, -2.4, 0, t, 'shock' if t < 23.0 else 'love', k=kk, z=.5*math.sin(math.pi*cl((t-G0)/.9))); [golu.arm(i, mx(20, 150, ss(G0, G0+.3, t)), mx(8, -16, ss(G0, G0+.3, t)), 12) for i in (0, 1)]; rings(-.2, -2.4, t, G0, 2.6, 4.4); sparks((-.2, -2.4, 2.2), t, 23.0, 3.2)
    STEP.put((4.2, -.4, 0)); stand(girl, 4.2, -2.2, -40, t, 'love', k=1, z=.35*abs(math.sin(t*8))); up(girl, t); t < 23.0 and arrow(-.2, -2.4, 1.3+3.2*q, t, .42)
    a = mx(-52, 34, ss(22.0, 23.9, t)); rr = mx(8.8, 13.5, ss(22.1, 23.7, t)); look((rr*math.sin(R(a))+.3, -2.4-rr*math.cos(R(a)), mx(2.0, 6.4, ss(22.1, 23.7, t))), (.6, -1.6, mx(1.8, 3.0, q)), 22, t=t)
def s_rule(t, u, v):
    town(t); crowd(t, (0, 2)); S0, G0 = 24.95, 26.3; kk = 1-.82*ss(S0, S0+.4, t); stand(golu, -1.3, -2.6, 0, t, talk(t, 'happy'), 1, hy=-24*ss(24.0, 24.2, t)*(1-ss(25.3, 25.5, t))+24*ss(25.4, 25.6, t)); L_ = ss(24.1, 24.3, t)*(1-ss(25.2, 25.4, t)); R_ = ss(25.4, 25.6, t); golu.arm(0, mx(24, 84, L_), mx(8, 46, L_), 10); golu.arm(1, mx(24, 84, R_), mx(8, 46, R_), 10)
    bro_d = ss(24.15, 24.45, t)*(1-ss(24.55, 24.8, t)); stand(bro, -4.3, -2.2, 14, t, 'happy' if t < S0 else 'shock', k=kk, lean=52*bro_d, hp=20*bro_d); bro.arm(0, 20+70*bro_d, 4, 10); bro.arm(0, 150, -6, 12) if t > 24.7 else None; bro.arm(1, 150, -10, 14) if t > S0 else None
    NOTE[0].put((-4.9, -3.6, .12), 1, (90, 0, 20)) if t < 24.5 else hold(0, bro, t, 0, 1) if t < S0+.3 else over(bro, 0, t); poof((-4.3, -2.4, 1.8), t, S0+.06, 22, 2.2); t > S0+.4 and arrow(-4.3, -2.2, 1.5, t, .6)
    g = back(G0, G0+.55, t); stand(gal, 1.7, -2.2, 62, t, 'happy' if t < G0 else 'love', k=1+.42*g, hy=-18); stand(girl, 4.2, -2.5, -58, t, 'happy' if t < 25.9 else 'love', k=1.05+.5*g, hy=18); gal.arm(0, 74, -6, 12); gal.arm(1, 74, -6, 12)
    for i in range(3): throw(3+i, (2.4, -2.6, 2.4), (3.7, -2.8, 2.0), t, 25.5+.16*i, .42, .7, .9)
    [girl.arm(i, 78, -6, 20) for i in (0, 1)]; t > 26.1 and [hold(6+i, girl, t, i, .9) for i in (0, 1)]; sparks((3.0, -2.4, 3.2), t, G0+.15, 4.0); rings(3.0, -2.4, t, G0, 3.0, 5.5)
    fly(t, (23.6, (1.2, -18.2, 7.6), (.1, -1, 3.3), 22), (25.2, (-1.4, -16.2, 5.6), (.1, -1.2, 3.1), 22), (27.2, (2.6, -16.6, 5.0), (.7, -1, 3.5), 22))
PAIRS = [(aunty, unc, -5.2, 1.5), (gal, kid, 4.6, .6), (s1, s3, 9.5, 5.5), (mech, bro, -10.5, 6.5), (golu, girl, -.3, -4.2)]
def s_share(t, u, v):
    town(t, (0, 2, 22), (64, 76, 48))
    for n, (a, b, x, y) in enumerate(PAIRS):
        k = 1+.28*ss(27.5+.1*n, 28.2+.1*n, t); dx = 1.45*k; stand(a, x-dx, y, 62, t, 'love', n, k=k, z=.3*abs(math.sin(t*7+n)), hy=-20); stand(b, x+dx, y, -62, t, 'love', n+2, k=k, z=.3*abs(math.sin(t*7+n+1)), hy=20); [q.arm(i, 76+10*math.sin(t*9+i+n), -4, 14) for q in (a, b) for i in (0, 1)]
        for i in range(3):
            s = 1 if i % 2 else -1; w = frac(t*1.7+i/3+n*.21); NOTE[n*3+i].put((x+s*(1-2*w)*.8*k, y-.5, 2.6*k+.9*math.sin(math.pi*w)), .95, (90+40*math.sin(6*w), 20, w*260))
    g = ss(27.3, 28.2, t); SACK.put((2.6, -7.6, 0), (1, 1, mx(1, .6, g))); stand(seth, 4.7, -7.4, -18, t, 'love', k=mx(.1, 1.1, g), z=.3*abs(math.sin(t*8))); up(seth, t, 20)
    for i in range(6): throw(16+i, (2.6, -7.6, 2.4), (2.6+5*math.cos(i*1.9), -4+4*math.sin(i*1.9), .2), t, 27.2+i*.26, .8, 2.6)
    sparks((0, -3, 4), t, 27.6, 6.5, 26, 1.1, 1.5); fly(t, (27.0, (1.5, -16, 5), (.3, -1, 3.2), 22), (27.9, (-1, -21, 10.5), (.3, 2, 2.6), 22), (29.05, (-6, -33, 25), (.5, 9, 1.5), 22))
def s_empty(t, u, v):
    town(t); q = ss(29.2, 29.6, t)
    for i, (ch, x, y, rz) in enumerate(((aunty, -9.5, 7, 40), (unc, -7, 6.2, -60), (s1, 8.5, 9, 70), (s3, 11.2, 8.6, -60), (gal, 13, -1, -40), (kid, -13, -1, 50))): stand(ch, x, y, rz, t, 'love', i, z=.2*abs(math.sin(t*6+i))); up(ch, t, 14, i, (0,))
    stand(golu, 0, -4, 6, t, 'worry' if frac(t*.9) > .1 else 'blink', 1, hp=mx(0, 16, ss(29.9, 30.3, t)), hy=8*math.sin(t*2.2)); [golu.arm(i, mx(18, 44, q), mx(8, 34, q), 26) for i in (0, 1)]
    KIOSK.put((-7.5, 13.5, 0), 1, (0, 0, -14)); fly(t, (28.9, (8, -17.5, 12.5), (0, -1.5, 2.6), 22), (31.4, (2.4, -12.8, 5.2), (0, -2, 3.1), 22))
def s_home(t, u, v):
    bed(t, 'sleep'); w = ss(31.25, 32.45, t); stand(golu, mx(-6.4, -3.0, w), mx(-1.6, .4, w), 68, t, 'worry', hp=20, lean=8); walk(golu, t, 7, 20); fly(t, (31.2, (2.2, -13.2, 7.4), (-.4, 3, 3.6), 21), (32.7, (.8, -11.8, 5.6), (-.3, 3, 3.9), 21))
GW = (-2.0, 12.6)
def giant_win(t, a, e):
    k = 3.7; size(girl, k); girl.show(1); girl.at(GW[0], GW[1], 0, mx(-16, 5.35-3.37*k*girl.base, a)); girl.root.scale = (girl.base*k,)*3; girl.pose(t, hr=7*math.sin(t*2.4)); girl.face(e)
def s_window(t, u, v):
    bed(t, 'sleep' if t < 33.5 else 'shock', hy=-34*ss(33.4, 33.7, t)); a = back(32.9, 33.55, t); giant_win(t, a, blink(t, 'love' if t > 33.9 else 'happy')); q = ss(33.0, 33.3, t); stand(golu, mx(-3.0, -3.7, q), .5, mx(66, 196, q), t, 'worry' if t < 33.1 else 'shock', hp=mx(16, -14, q)); q > .5 and [golu.arm(i, 62, 34, 40) for i in (0, 1)]
    fly(t, (32.5, (2.6, -12.6, 5.0), (-.7, 4, 4.5), 21), (34.4, (-.9, -10.4, 4.1), (-.9, 4, 4.8), 21))
    if 32.95 < t < 33.5: cam.location.z += .07*math.sin(t*70)
def s_giant(t, u, v):
    town(t, (-8, -6, 24), (64, 64, 52)); stand(girl, -13, -1.5, 40, t, 'love', k=9.4, hy=-6, hr=6*math.sin(t*3), lean=3); girl.arm(1, 86+6*math.sin(t*5), 6, 26); girl.arm(0, 20, 10, 20)
    for i, (ch, x, y) in enumerate(((unc, -3, -7), (aunty, 2, -4), (kid, 5.5, -8), (s1, 8, -2), (s3, -1, 4), (gal, 11, 3))): a = math.degrees(math.atan2(-14.5-x, -(-1.5-y))); stand(ch, x, y, a, t, 'shock', i, hp=-24, z=.25*abs(math.sin(t*7+i))); up(ch, t, 14, i)
    fly(t, (34.3, (9.5, -25, 2.6), (-9.5, -1.5, 11), 20), (35.5, (13, -37, 21), (-11, 0, 14.5), 21))
def s_med(t, u, v):
    a = ss(35.45, 36.3, t); bed(t, 'happy' if t < 36.6 else 'love', t < 36.5, hy=-26); giant_win(t, 1, 'love'); hx, hy_, hz = mx(.9, 1.0, a), mx(9.5, 4.2, a), mx(3.6, 3.75, a); HAND.put((hx, hy_, hz+.08*math.sin(t*3)), .78, (0, 0, mx(0, 16, a))); MED.put((hx+.1, hy_-.25, hz+.45+.08*math.sin(t*3)), 1.25, (0, 0, 10*math.sin(t*2)))
    stand(golu, -3.2, .5, mx(150, 60, ss(36.2, 36.6, t)), t, 'shock' if t < 36.2 else 'love', z=.4*abs(math.sin(t*8))*(t > 36.5), hy=-18*ss(36.3, 36.6, t)); t > 36.3 and up(golu, t); sparks((hx, hy_-.4, hz+1.1), t, 36.4, 2.2, 26, 1.0, .8); t > 36.6 and hearts((4.4, 3.6, 5.2), t, 36.6, 1.4, 9, .1); girl.root.location.x += .5*a
    fly(t, (35.4, (-2.6, -11.6, 4.6), (-.3, 4, 4.5), 21), (37.45, (.7, -10.9, 5.6), (.3, 4, 4.0), 21))
def s_end(t, u, v):
    q = ss(39.6, 42.4, t); town(t, (0, mx(4, -24, q), mx(20, 30, q)), (mx(60, 90, q), mx(72, 100, q), mx(44, 60, q))); a = ss(37.5, 37.8, t); stand(golu, -1.5, -4.2, 6, t, blink(t, talk(t, 'love' if t > 39.3 else 'happy')), hy=4*math.sin(t*2.5), hr=5*math.sin(t*2)); golu.arm(1, 34, 10, 40); golu.arm(0, mx(30, 90, a)+6*math.sin(t*8)*a, mx(10, 2, a), mx(30, 6, a)) if t < 39.3 else up(golu, t)
    hold(0, golu, t, 1, 1); stand(maa, 1.5, -3.9, -6, t, blink(t, 'love' if t > 39 else 'happy', 1), 1, hr=-5); maa.arm(0, 40, -6, 50); up(maa, t, 16, 0, (1,)); CAT.at(-3.9, -4.4, 16, t, 1.1); MOUSE.put((-5.2, -4.8, .1*abs(math.sin(t*9))), .6, (0, 0, 20)); DOG.at(3.9, -4.5, -16, abs(math.sin(t*8))*.25, t, 'sit', 1)
    for i, (ch, x, y) in enumerate(((unc, 4.4, .6), (aunty, -4.4, .8), (kid, .2, 1.4), (seth, -7.6, 3.2), (bro, 7.4, 3.0), (gal, -2.4, 5.0), (mech, 3.0, 5.4), (s1, -10.5, 6.5), (s3, 10.5, 6.2))): stand(ch, x, y, -x*2.4, t, 'love' if i % 2 else 'happy', i, z=abs(math.sin(t*6+i))*.3); up(ch, t, 16, i)
    stand(girl, 5.4, 21, -6, t, 'love', k=8.2, hr=6*math.sin(t*2)); up(girl, t*.6, 16, 0, (0,)); girl.arm(1, 24, 10, 30); hearts((0, -2, 5.5), t, 38.9, 5, 26, .1, 1.5, True)
    fly(t, (37.3, (2.5, -19.5, 6.6), (.9, 0, 5.8), 22), (39.3, (.3, -18.2, 5.0), (.7, 0, 5.6), 22), (42.5, (-15, -58, 34), (1.5, 10, 9), 22))
SHOTS = [s_hook, s_seth, s_sick, s_pick, s_cat, s_mouse, s_shop, s_girl, s_grow, s_rule, s_share, s_empty, s_home, s_window, s_giant, s_med, s_end]
for m in D.materials: m.cycles.emission_sampling = 'NONE'    # small glows are not lamps: faster and less noise
if os.environ.get('TH'): r.threads_mode = 'FIXED'; r.threads = int(os.environ['TH'])
if FR[-1] == 's': jobs = [(float(x), f't{float(x):05.2f}') for x in FR[:-1].split(',')]
else: a, b = FR.split(':')[0].split('-'); st = int(FR.split(':')[1]) if ':' in FR else 1; jobs = [(f/30, f'f{f:04d}') for f in range(int(a), int(b)+1, st)]
print('polys', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'objs', len(D.objects), flush=True)
for n, (T, name) in enumerate(jobs):
    p = f'{OUT}/{name}.jpg'
    if n % WN != WK or os.path.exists(p): continue
    t0 = time.time(); scene(T); r.filepath = p+'.part.jpg'; bpy.ops.render.render(write_still=True); os.replace(p+'.part.jpg', p); print(name, round(time.time()-t0, 1), flush=True)
