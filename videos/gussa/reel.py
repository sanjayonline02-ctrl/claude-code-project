"""GUSSA MANA HAI - 20 s Roblox-style trial reel. Frame-accurate, no keyframes: scene(t) poses everything for second t.
usage: python reel.py <work dir> <out dir> <spp> <scale %> <frames: a-b[:step] or t1,t2,..s> [worker/total]"""
import bpy, sys, os, math, random, wave, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
WORK, OUT, SPP, PCT, FR = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
WK, WN = (int(x) for x in sys.argv[6].split('/')) if len(sys.argv) > 6 else (0, 1)
FACES = WORK + '/faces'; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; r = S.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = PCT; r.fps = 30
c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.adaptive_min_samples = max(4, SPP//3); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1
c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 0; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 7
r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .7
world(); village()

# ---------- cast ----------
SK1, SK2, SK3 = (.66, .32, .15), (.72, .38, .2), (.48, .21, .095)
white = cloth((.88, .84, .76)); RED = cloth((.75, .03, .03)); YEL = cloth((.95, .55, .03))
golu = Char('golu', FACES, SK1, shirt=YEL, pants=cloth((.07, .16, .42)), shoe=(.75, .1, .05)); curls(golu, (.018, .01, .008), 3)
gm = cloth((.75, .03, .03), col2=(.95, .9, .8), pat='h', pscale=5); torus(.5, .15, gm, golu.torso, (0, -.02, 1.56), sc=(1.1, .9, 1), rot=(8, 0, 0))
puff((.3, .12, .95), gm, golu.torso, (.32, -.53, 1.08), n=5, rot=(0, -6, 0)); puff((.3, .12, .72), gm, golu.torso, (-.02, -.56, 1.2), n=5, rot=(0, 8, 0))
puff((.42, .06, .4), cloth((.85, .42, .02)), golu.torso, (-.4, -.5, .75), n=8)
def bun(ch, col):
    m = mat(col, rough=.35, coat=.3); v, f = puff_v((1.46, 1.3, 1.36), 3.6, res=20)
    keep = [q for q in f if not (np.mean([v[i][1] for i in q]) < -.1 and np.mean([v[i][2] for i in q]) < .36) and np.mean([v[i][2] for i in q]) > -.45]; mesh('hair', v, keep, m, ch.head, (0, .03, .04))
    puff((.62, .5, .6), m, ch.head, (0, .78, .22), n=2.2); balls([((math.cos(a)*.34, .78, .22+math.sin(a)*.34), .085) for a in np.linspace(0, 6.28, 14)], mat((1, .8, .6), rough=.8), ch.head, 5)
    puff((.1, .05, .1), mat((.8, .02, .02), rough=.4), ch.head, (0, -.63, .27), n=2)
kaki = Char('woman', FACES, SK2, shirt=cloth((.8, .05, .22)), pants=cloth((.05, .42, .2)), skirt=cloth((.04, .45, .2), col2=(1, .62, .06), pat='h', pscale=.9), sleeve=False); bun(kaki, (.015, .008, .008))
o = puff((.6, .1, 2.0), cloth((.04, .45, .2)), kaki.torso, (.02, -.5, .85), n=6, rot=(0, 34, 0)); torus(.3, .05, mat((1, .6, .1), rough=.2, metal=1), kaki.torso, (0, -.25, 1.58), sc=(1.2, 1, 1), rot=(30, 0, 0))
bhai = Char('kid', FACES, SK3, shirt=cloth((.05, .3, .75), col2=(.9, .9, .92), pat='h', pscale=3), pants=cloth((.28, .12, .05)), shoe=(.9, .9, .85)); curls(bhai, (.02, .012, .01), 9, r=(.09, .13), n=210, front=.42)
chacha = Char('chacha', FACES, SK1, shirt=white, pants=SK_ if False else cloth((.05, .2, .5)), skirt=cloth((.04, .2, .55), col2=(.85, .88, .95), pat='check', pscale=3), sleeve=False, shoe=(.2, .08, .03)); moustache(chacha, (.015, .01, .01))
balls([((s*(.66+random.Random(i).uniform(-.03, .05)), .12+.075*(i % 6), .02+.11*(i//6)), .12) for s in (-1, 1) for i in range(18)]+[((x*.13, .6, .0+.12*k), .13) for x in range(-5, 6) for k in range(3)], mat((.03, .025, .025), rough=.5), chacha.head, 6)
milk = Char('milk', FACES, SK3, shirt=cloth((.1, .5, .25)), pants=white, kurta=cloth((.1, .5, .25)), shoe=(.1, .05, .03)); turban(milk.head, (.85, .1, .3), (1, .55, .05), .92, (0, .02, .5), 3, False); moustache(milk, (.015, .01, .01), .24, .05, .02)
boss = Char('boss', FACES, SK2, shirt=cloth((.3, .1, .04)), pants=white, kurta=white, shoe=(.35, .12, .03), scale=1.12); moustache(boss, (.5, .48, .45), .46, .1, .26)
for i in range(4): puff((.09, .06, .09), mat((1, .62, .12), rough=.2, metal=1), boss.torso, (0, -.5, .35+.3*i), n=2)
for s in (-1, 1):   # white sleeves over the brown waistcoat
    sh, el, sd = boss.arms[0 if s < 0 else 1]; puff((.7, .76, .96), white, sh, (0, 0, -.27), n=3.8); puff((.6, .64, .68), white, el, (0, 0, -.16), n=4)
bald = tube([(0, -.05, .66), (.03, -.08, .86), (.12, -.05, 1.0), (.2, 0, .98)], [.02, .018, .014, .006], mat((.03, .02, .02)), boss.head); bald2 = tube([(-.05, .05, .66), (-.1, .06, .85), (-.2, .05, .93), (-.27, .05, .88)], [.02, .018, .014, .006], mat((.03, .02, .02)), boss.head)
tb_root = empty(); tb = turban(tb_root, (.85, .02, .18), (1, .5, .02), 1.32, (0, 0, 0), 5)
for q in (golu, kaki, bhai, chacha, milk, boss): bind_balloon(q)
CAST = [golu, kaki, bhai, chacha, milk, boss]
def tree_objs(o):
    a, st = [], [o]
    while st: q = st.pop(); a.append(q); st += list(q.children)
    return a
class Prop:
    def __init__(s, root): s.root = root; s.o = tree_objs(root)
    def show(s, v):
        for q in s.o: q.hide_render = not v
TB = Prop(tb_root)
# sign board
g = empty(); wd = mat((.38, .17, .06), rough=.7, bump=.4, scale=9)
for x in (-.85, .85): puff((.17, .17, 3.4), wd, g, (x, .1, 1.6), n=6)
puff((2.55, .14, 1.95), wd, g, (0, .02, 2.55), n=16)
mesh('sg', [(-1.18, -.06, 1.67), (1.18, -.06, 1.67), (1.18, -.06, 3.43), (-1.18, -.06, 3.43)], [(0, 1, 2, 3)], img_mat(FACES+'/sign.png'), g, smooth=False); uv = g.children[-1].data.uv_layers.new(); [uv.uv.__getitem__(i).__setattr__('vector', p) for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
SIGN = Prop(g)
# milk cans
g = empty(); st_ = mat((.72, .74, .78), rough=.22, metal=1)
for x, y in ((0, 0), (.85, .3)): puff((.75, .75, 1.0), st_, g, (x, y, .5), n=4); puff((.45, .45, .4), st_, g, (x, y, 1.1), n=3); torus(.25, .06, st_, g, (x, y, 1.3)); puff((.5, .5, .1), st_, g, (x, y, 1.36), n=3)
CANS = Prop(g)
# kite halves
def khalf(s):
    g = empty(); zig = [(0, -1.0), (.09*s, -.6), (-.07*s, -.25), (.1*s, .1), (-.06*s, .5), (0, 1.0)]
    V = [(x, 0, z) for x, z in zig]+[(s*.85, .0, .12)]; F = [(i, i+1, 6) for i in range(5)]; mesh('k', V, F, cloth((.95, .1, .35) if s > 0 else (.05, .55, .85)), g, smooth=False)
    puff((.3, .02, .3), cloth((1, .8, .1)), g, (s*.38, -.02, .1), n=2.2); tube([(0, .03, -.98), (s*.83, .03, .12)], .02, wd, g); tube([(0, .03, 1), (s*.83, .03, .12)], .02, wd, g)
    return Prop(g)
KL, KR = khalf(-1), khalf(1)
SCR = [Prop(mesh('scrap', [(0, 0, 0), (.16, 0, .03), (.06, .04, .15)], [(0, 1, 2)], cloth(random.choice(((.95, .1, .35), (.05, .55, .85), (1, .8, .1)))), None, smooth=False)) for i in range(16)]
steam = mat((1, 1, 1), rough=1, emit=.25); STEAM = [Prop(balls([((0, 0, 0), .16), ((.14, .03, .07), .12), ((-.1, 0, .1), .11)], steam, None, 7)) for i in range(22)]
hm_ = mat((1, .05, .16), rough=.3, coat=.4, emit=.15); HEART = [Prop(heart(.2, hm_)) for i in range(9)]
CC = ((.9, .08, .05), (1, .65, .03), (.05, .6, .25), (.05, .35, .9), (.95, .2, .55)); CONF = [Prop(puff((.15, .02, .1), mat(CC[i % 5], rough=.5, emit=.55), None, n=8, res=4)) for i in range(70)]
rope = mat((.8, .6, .3), rough=.9); ROPE = Prop(tube([(0, 0, 0), (0, 0, .25), (0, 0, .5), (0, 0, .75), (0, 0, 1)], .035, rope))
PROPS = [TB, SIGN, CANS, KL, KR, ROPE]+SCR+STEAM+HEART+CONF
cam = D.objects.new('cam', D.cameras.new('cam')); link(cam); S.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 32; cam.data.dof.use_dof = True

# ---------- easing ----------
def cl(x): return 0. if x < 0 else 1. if x > 1 else x
def ss(a, b, t): x = cl((t-a)/(b-a)); return x*x*(3-2*x)
def mixf(a, b, x): return a+(b-a)*x
def spring(t0, t, f=3.2, d=5.5):
    x = t-t0; return 0. if x <= 0 else 1-math.exp(-d*x)*math.cos(2*math.pi*f*x)
def look(p, tg, lens, focus=None, fs=2.8, roll=0, shake=0, t=0):
    p = Vector(p)+Vector((math.sin(t*1.7)*.03, 0, math.sin(t*2.3)*.025))+Vector((math.sin(t*91), math.sin(t*77), math.sin(t*113)))*shake; tg = Vector(tg)
    q = (tg-p).to_track_quat('-Z', 'Y'); e = q.to_matrix() @ Matrix.Rotation(R(roll), 3, 'Z'); cam.location = p; cam.rotation_euler = e.to_euler(); cam.data.lens = lens; cam.data.dof.focus_distance = ((Vector(focus) if focus else tg)-p).length; cam.data.dof.aperture_fstop = fs
def frac(x): return x-math.floor(x)
W_ = wave.open(WORK+'/voice_fast.wav'); A = np.frombuffer(W_.readframes(W_.getnframes()), np.int16).reshape(-1, 2).mean(1)/32768; ENV = np.sqrt(np.convolve(A**2, np.ones(1600)/1600, 'same'))
def talk(t): e = ENV[min(len(ENV)-1, int(t*48000))]; return 'happy' if e < .03 else 'talk1' if (e < .11 or int(t*9) % 3 == 0) else 'talk2'
def blink(t, e, ph=0): return 'blink' if frac((t+ph)/2.6) < .045 and e in ('happy', 'proud') else e
def yell(t): return 'yell' if int(t*10) % 3 else 'yell2'
def puffs(src, t, t0, rate=9, sp=1.6, life=.8, k0=0):
    """steam puffs from a list of (pos, dir)"""
    n = len(STEAM)
    for i in range(n):
        b = t0+i/rate; age = (t-b)
        while age > life*1.01 and age-n/rate > 0: age -= n/rate
        if age < 0 or age > life: continue
        p, d = src[i % len(src)]; u = age/life; P = STEAM[i]; P.show(1); P.root.location = Vector(p)+Vector(d)*(sp*(1-(1-u)**2)*.9)+Vector((0, 0, .5*u*u)); s_ = (.4+1.6*u)*(1-ss(.6, 1, u))*1.1; P.root.scale = (s_,)*3; P.root.rotation_euler = (i, u*2, i*2)
def confetti(t, t0, c=(0, 0, 5), spread=3.2):
    if t < t0: return
    for i, P in enumerate(CONF):
        q = random.Random(i*7+1); a = t-t0; vx, vy, vz = q.uniform(-spread, spread), q.uniform(-1.8, 1), q.uniform(1.5, 5.2); z = c[2]+vz*a-2.1*a*a; dr = math.exp(-a*.5)
        if z < .05: continue
        P.show(1); P.root.location = (c[0]+vx*(1-math.exp(-2*a))*.9+.12*math.sin(6*a+i), c[1]+vy*(1-math.exp(-2*a)), z); P.root.rotation_euler = (a*q.uniform(3, 9), a*q.uniform(3, 9), i)
def wear_turban(dx=0, dy=0, dz=0, rx=0, ry=0):
    bpy.context.view_layer.update(); m = boss.neck.matrix_world; p = m @ Vector((dx, .02+dy, 1.12+dz)); TB.show(1); TB.root.location = p; TB.root.rotation_euler = (m.to_euler().x+R(rx), R(ry), m.to_euler().z); TB.root.scale = (1.04,)*3
def ears(ch):
    bpy.context.view_layer.update(); m = ch.neck.matrix_world; out = []
    for s in (-1, 1): p = m @ Vector((s*.8, 0, .7)); d = (m.to_3x3() @ Vector((s, 0, .25))).normalized(); out.append((p, d))
    return out
def run(ch, t, sp=11, a=42):
    for i in (0, 1): q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*50+8); ch.arm(i, -a*q, 10, 45)
    ch.body.location.z = abs(math.cos(t*sp))*.1

B = [0, 2.16, 5.14, 6.83, 8.66, 10.68, 12.28, 14.08, 15.30, 17.53, 20.01]   # shot boundaries (voice seconds, sped-up take)
def scene(t):
    for x in CAST: x.show(0); x.reset()
    for p in PROPS: p.show(0)
    k = max(i for i in range(10) if B[i] <= t+1e-6); u = t-B[k]; d = B[k+1]-B[k]; v = u/d
    if k == 0:      # HOOK: Golu talks to us, sign, and a villager with a giant head tied to a rope like a balloon
        golu.show(1); golu.at(-.95, 0, 12); golu.pose(t, hy=6*math.sin(t*3), hp=-3+3*math.sin(t*9)); golu.face(blink(t, talk(t))); a = ss(.55, .85, t); w = math.sin(t*10)*4
        golu.arm(1, 34*a+w*a, 12, 72*a+8); golu.arm(0, 12+20*abs(math.sin(t*5)), 10, 60)
        SIGN.show(1); SIGN.root.location = (1.5, .55, .42); SIGN.root.rotation_euler = (0, R(-2), R(-12)); q = 1+.08*(1-ss(0, .5, t))*math.sin(t*30); SIGN.root.scale = (.9*q,)*3
        chacha.show(1); hz = 3.0+.3*math.sin(t*2.4); chacha.at(-1.5+.2*math.sin(t*1.6), 5.2, 14*math.sin(t*1.3), hz); chacha.pose(t*2); chacha.headscale(2.5+.06*math.sin(t*5)); chacha.red(.75); chacha.face(yell(t))
        for i in (0, 1): chacha.arm(i, 20*math.sin(t*12+i*3), 70+15*math.sin(t*9+i), 20); chacha.leg(i, 40*math.sin(t*10+i*math.pi), 30)
        ROPE.show(1); ROPE.root.location = (-3.0, 5.4, .8); x = Vector((-1.5+.2*math.sin(t*1.6), 5.2, hz+1.35))-Vector((-3.0, 5.4, .8)); ROPE.root.rotation_euler = x.to_track_quat('Z', 'Y').to_euler(); ROPE.root.scale = (1, 1, x.length)
        z = ss(0, d, t); look((mixf(.9, .35, z), mixf(-10.2, -8.4, z), mixf(1.6, 2.3, z)), (0.1, 0, mixf(3.35, 3.2, z)), 33, (-.9, -.6, 3.2), 3.2, t=t)
    elif k == 1:    # RULE: more anger = bigger head (small, medium, GIANT)
        T0 = [2.62, 3.32, 3.86]; KS = [1.32, 1.65, 3.5]; C = [bhai, milk, kaki]; X = [(-1.8, 0, 12), (1.8, 0, -12), (0, 1.5, 0)]
        for i, ch in enumerate(C):
            ch.show(1); ch.at(*X[i]); g = spring(T0[i], t, 3, 5.5); an = ss(T0[i]-.45, T0[i]-.1, t); big = i == 2; g += .0
            ch.pose(t, ph=i*2, lean=-6*an, hp=5*an); ch.headscale(1+(KS[i]-1)*max(0, g)+.02*math.sin(t*26)*an, .1*(ss(T0[i]-.18, T0[i], t)-ss(T0[i], T0[i]+.08, t))); ch.red(-.3+1.5*ss(T0[i]-.45, T0[i]+.15, t)); ch.face('happy' if t < T0[i]-.42 else 'angry' if t < T0[i] else yell(t+i*.13))
            for j in (0, 1): ch.arm(j, 25*an+4*an*math.sin(t*40+j), 12+18*an, 12+75*an)
            ch.leg(0, 0); 
        if t > 3.86: puffs(ears(kaki), t, 3.86, 16, 1.7, .7)
        pop = math.exp(-6*max(0, t-3.86)) if t > 3.86 else 0; z = ss(3.7, 4.2, t); look((0, mixf(-11.0, -11.9, z)+.3*u, mixf(2.5, 2.2, z)), (0, .5, mixf(3.05, 4.35, z)), 30, (0, 0, 3.4), 5, roll=1.5*math.sin(t*3), shake=.07*pop, t=t)
    elif k in (2, 3):
        milk.show(1); CANS.show(1); CANS.root.location = (2.3, .7, 0); CANS.root.rotation_euler = (0, 0, 0); CANS.root.scale = (1,)*3; chacha.show(1)
        if k == 2:  # chacha shouts at the milkman
            j = abs(math.sin(t*13)); chacha.at(-1.15, .1, 48, .06*j); chacha.pose(t*2, lean=-13-3*j, hp=6*math.sin(t*13), hy=-14); chacha.face(yell(t)); chacha.red(-.3+.8*v); chacha.headscale(1+.12*v+.02*math.sin(t*30))
            chacha.arm(1, 80+9*math.sin(t*13), 4, 6); chacha.arm(0, -14, 26, 62); chacha.leg(0, 16); chacha.leg(1, -12, 6)
            milk.at(1.3, .1, -50, 0); milk.pose(t*3, lean=12+2*math.sin(t*12), hy=16, hp=-4); milk.face('worry' if t < 5.7 else 'shock'); milk.arm(0, 46, 14, 88); milk.arm(1, 46, 14, 88)
            look((mixf(.5, -.1, v), mixf(-9.0, -7.9, v), 2.6), (.1, 0, 2.95), 31, (-.9, -.3, 3.2), 3.5, roll=-3+2*v, shake=.018, t=t)
        else:       # head inflates and lifts him off
            g = ss(7.0, 7.95, t); wob = math.sin(t*22)*.05*g; up = max(0, t-7.55); z = 1.05*up**1.55*2.3; chacha.at(-.4+.25*math.sin(t*2.2), .3, 16+18*math.sin(t*2)*min(1, up*2), z); chacha.pose(t*2, lean=3); kk = 1.15+2.0*g+.12*(spring(7.95, t)-1 if t > 7.95 else 0); chacha.headscale(kk, wob); chacha.red(mixf(.5, 1.25, g)); chacha.face('angry' if t < 7.2 else 'shock')
            for i in (0, 1): chacha.arm(i, 25*math.sin(t*15+i*2), 20+65*ss(7.2, 7.6, t)+18*math.sin(t*14+i*2), 14); chacha.leg(i, 45*math.sin(t*13+i*math.pi)*min(1, up*3), 35*min(1, up*3))
            puffs(ears(chacha), t, 6.95, 14, 1.5, .7)
            milk.at(2.35, 1.0, -34); milk.pose(t, lean=8, hp=-16-14*min(1, up), hy=10); milk.face('shock'); milk.arm(0, 95, 20, 60); milk.arm(1, 60, 24, 70)
            q = ss(7.4, 8.6, t); look((.3, mixf(-9.8, -10.6, q), mixf(1.9, 1.2, q)), (.1, .3, mixf(3.1, 4.7, q)), 29, (-.5, 0, 3.4), 4.5, shake=.02*g, t=t)
    elif k == 4:    # sarpanch tears the kite
        TR = 9.93; rip = spring(TR, t, 2.6, 7); pull = ss(9.55, TR, t)*(t < TR); boss.show(1); boss.at(-.75, .8, 8); boss.pose(t, lean=-3-5*pull, hp=4+2*math.sin(t*30)*pull); boss.face('sly' if t < 9.5 else 'angry' if t < TR+.12 else 'proud'); wear_turban()
        op = 14+30*rip-6*pull
        for i in (0, 1): boss.arm(i, 44, op-4, 40-18*rip)
        golu.show(1); golu.at(1.7, -.95, 158 if t < 9.4 else 158-105*ss(9.95, 10.25, t)); jm = abs(math.sin(t*11))*.12*(t < TR); golu.body.location.z = jm; golu.pose(t*2, lean=-4, hp=-6); golu.body.location.z = jm; golu.face('worry' if t < TR else 'shock'); a = ss(9.95, 10.25, t)
        golu.arm(0, mixf(125+12*math.sin(t*11), 60, a), 12, mixf(10, 115, a)); golu.arm(1, mixf(120, 60, a), 12, mixf(10, 115, a)); golu.root.scale = (.88,)*3
        for s, K in ((-1, KL), (1, KR)):
            K.show(1); K.root.scale = (.86,)*3; K.root.location = (-.66+s*(.05*pull*math.sin(t*50)+.5*rip), -.95, 2.1-.05*rip+.03*math.sin(t*40)*pull); K.root.rotation_euler = (R(-6), R(s*(24*rip)), R(8+s*8*rip))
        if t > TR:
            for i, P in enumerate(SCR): q = random.Random(i+40); a = t-TR; P.show(1); P.root.location = (-.66+q.uniform(-2, 2)*a, -1.1-q.uniform(.2, 1.4)*a, 2.2+q.uniform(-.4, .6)+q.uniform(1, 3)*a-3.6*a*a); P.root.rotation_euler = (a*9+i, a*7, i); P.root.scale = (1.2,)*3
        z = ss(8.66, 10.6, t); look((mixf(.9, .4, z), mixf(-9.6, -8.5, z), 2.7), (.2, 0, 3.1), 31, (-.6, -.3, 3.4), 3.6, shake=.05*math.exp(-7*max(0, t-TR))*(t > TR), t=t)
    elif k == 5:    # Golu boils
        golu.show(1); golu.at(0, 0, 0); g = ss(10.8, 12.1, t); golu.pose(t*3, lean=-5, hp=5); golu.headscale(1+.95*g+.025*math.sin(t*34)*g, .03*math.sin(t*20)*g); golu.red(-.3+1.6*ss(10.75, 11.95, t)); golu.face('worry' if t < 10.86 else 'angry')
        for i in (0, 1): golu.arm(i, 38+4*math.sin(t*44+i), 20, 92)
        puffs(ears(golu), t, 11.15, 15, 1.5, .65); look((.25*math.sin(t*2), mixf(-6.9, -6.6, v), 2.9), (0, 0, mixf(3.0, 3.75, g)), mixf(36, 31, g), (0, -.8, 3.2), 3.2, roll=mixf(0, 5, v)*math.sin(t*7)*.5, shake=.02*g, t=t)
    elif k == 6:    # the hug
        h = ss(12.3, 12.86, t); hug = ss(12.78, 13.06, t); boss.show(1); boss.at(.85, .25, -42); boss.pose(t, lean=2+5*hug*(1-ss(13.1, 13.5, t)), hp=-3, hy=-6); boss.face('shock' if t < 13.45 else 'worry'); wear_turban(rx=-6*hug+3*math.sin(t*16)*hug)
        for i in (0, 1): boss.arm(i, 20+30*hug, 24+36*hug, 30)
        golu.show(1); golu.at(mixf(-3.6, -.42, h), mixf(-.9, -.25, h), mixf(80, 74, h)); golu.pose(t*2, lean=-8, hy=mixf(-12, -40, hug)); 
        if h < 1: run(golu, t, 17, 48)
        for i in (0, 1): golu.arm(i, mixf(50, 88, hug), mixf(40, 8, hug), mixf(10, 30, hug), 0)
        df = ss(12.95, 13.7, t); golu.headscale(mixf(1.7, 1, df)+.05*math.sin(t*24)*df*(1-df)*4); golu.red(mixf(1.1, -.3, df)); golu.face('worry' if t < 12.8 else 'love')
        for i, P in enumerate(HEART):
            a = t-13.02-i*.1
            if a > 0: q = random.Random(i+3); P.show(1); P.root.location = (.1+q.uniform(-1.5, 1.5)+.12*math.sin(5*a+i), -1.1+q.uniform(-.4, .5), 3.0+q.uniform(-.4, .6)+1.7*a); s_ = min(1, a*5)*q.uniform(.8, 1.5); P.root.scale = (s_,)*3; P.root.rotation_euler = (0, R(14*math.sin(4*a+i)), R(20*math.sin(3*a)))
        look((mixf(-.9, -.2, v), mixf(-8.9, -7.7, v), 2.7), (.15, 0, 3.25), 32, (.1, -.6, 3.2), 3.4, t=t)
    elif k == 7:    # turban wobbles and falls
        f = max(0, t-14.72); wb = ss(14.1, 14.5, t); boss.show(1); boss.at(.35, 0, -4); boss.pose(t*2, hp=2, hr=0); boss.face('worry' if t < 14.72 else 'shock'); boss.red(-.3); boss.headscale(1+.05*math.sin(t*38)*wb*(1), .04*math.sin(t*31)*wb)
        for i in (0, 1): boss.arm(i, mixf(20, 118, ss(14.3, 14.6, t)), 16, 40)
        wear_turban(dx=-2.6*f, dy=-1.6*f, dz=.12*abs(math.sin(t*19))*wb+1.9*f-5.4*f*f, rx=45*f, ry=-10*math.sin(t*15)*wb*(f == 0)-190*f)
        golu.show(1); golu.at(-1.75, .55, 42); golu.pose(t, hp=-8, hy=10); golu.face('worry' if t < 14.72 else 'shock'); golu.arm(0, 20, 10, 40); golu.arm(1, 70, 10, 100)
        look((.1, mixf(-7.6, -6.9, v), 3.1), (-.15, 0, 3.65), 34, (.35, -.7, 3.8), 3.2, roll=1.5*math.sin(t*9)*wb, t=t)
    else:           # GIANT head reveal (8) and goodbye (9)
        T0 = 15.62; g = spring(T0, t, 2.1, 4.2); e = 1+3.0*g if t < 17.5 else 4; boss.show(1); boss.at(.25, 1.6, 0); boss.pose(t*1.5, hp=-1, hr=2.5*math.sin(t*3)); boss.headscale(e+.03*math.sin(t*9), .06*math.sin((t-T0)*14)*math.exp(-2.2*max(0, t-T0))*(t > T0)); boss.red(-.3)
        boss.face(('worry' if t < T0 else 'shock') if t < 16.6 else 'worry' if t < 17.7 else 'love')
        O = [(golu, -1.95, -1.0, 142), (kaki, 2.05, -.8, -142), (bhai, -2.75, .9, 130), (milk, 2.95, 1.1, -122)]
        for i, (ch, x, y, a) in enumerate(O):
            ch.show(1); lk = ss(T0, T0+.2, t); jp = max(0, math.sin((t-T0)*7-i*.6))*.35*math.exp(-1.6*max(0, t-T0))*(t > T0); j2 = abs(math.sin(t*7+i))*.22 if t > 17.7 else 0
            face_cam = ss(16.3+.05*i, 16.65+.05*i, t); rz = mixf(a, (14 if x < 0 else -14), face_cam); ch.at(x*mixf(1.75, 1, ss(T0, T0+.4, t)), y, rz, 0); ch.pose(t, ph=i, hp=mixf(-14, 0, face_cam), lean=mixf(6, 0, face_cam)); ch.body.location.z = jp+j2; ch.face('shock' if t < 17.65 else ('love' if (int(t*3)+i) % 2 else 'talk2'))
            up = 1 if t > 17.65 else 0; z = ss(17.6, 17.9, t)
            for q in (0, 1): ch.arm(q, mixf(mixf(20, 62, lk), 6, z), mixf(12, 138+16*math.sin(t*12+i+q*1.5), z), mixf(mixf(10, 105, lk), 10, z))
        confetti(t, T0, (.25, .4, 5.5), 3.8)
        if k == 9: confetti(t, 17.75, (.2, -1, 5.5), 4.2)
        if T0 < t < T0+.9: puffs([((.25+1.6*math.cos(a), 1.0, 3.6+1.2*math.sin(a)), (math.cos(a), -.3, math.sin(a))) for a in np.linspace(0, 5.5, 11)], t, T0-.6, 60, 2.6, .85)
        z = ss(T0-.02, T0+.4, t); zz = ss(17.5, 20, t); look((.1, mixf(mixf(-6.6, -11.8, z), -11.0, zz), mixf(3.2, 2.5, z)), (.12, .6, mixf(mixf(3.9, 4.25, z), 3.65, ss(17.45, 18.1, t))), 30, (.2, -.4, 4), 5, roll=0, shake=.12*math.exp(-6*max(0, t-T0))*(t > T0), t=t)

if FR.endswith('s'): jobs = [(int(round(float(x)*30)), f't{float(x):05.2f}') for x in FR[:-1].split(',')]
else: a, b = FR.split(':')[0].split('-'); st = int(FR.split(':')[1]) if ':' in FR else 1; jobs = [(f, f'f{f:04d}') for f in range(int(a), int(b)+1, st)]
print('tris', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'objs', len(D.objects), flush=True)
for n, (f, name) in enumerate(jobs):
    p = f'{OUT}/{name}.jpg'
    if n % WN != WK or os.path.exists(p): continue
    t0 = time.time(); scene(f/30); r.filepath = p+'.part.jpg'; bpy.ops.render.render(write_still=True); os.replace(p+'.part.jpg', p); print(name, round(time.time()-t0, 1), flush=True)
