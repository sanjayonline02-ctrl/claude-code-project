"""IS TRAIN MEIN SONA MANA HAI - 45 s Roblox-style reel. Frame-accurate, no keyframes: scene(t) poses everything for second t.
usage: python reel.py <work dir> <out dir> <spp> <scale %> <frames: a-b[:step] or t1,t2,..s> [worker/total]"""
import bpy, sys, os, math, random, wave, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
from props import *
WORK, OUT, SPP, PCT, FR = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
WK, WN = (int(x) for x in sys.argv[6].split('/')) if len(sys.argv) > 6 else (0, 1)
FACES = WORK+'/faces'; os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene; r = S.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = PCT; r.fps = 30
c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.adaptive_min_samples = max(4, SPP//3); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1
c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 6; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 7
r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .7
sun = world(); sun.data.energy = 4.2; S.world.light_settings.distance = 2.6
l = D.lights.new('fill', 'AREA'); l.energy = 950; l.size = 6; l.color = (1, .93, .82); fill = link(D.objects.new('fill', l)); fill.location = (-1.5, -11, 7.5); fill.rotation_euler = (R(62), 0, R(-8))

# ---------- cast ----------
SK1, SK2, SK3 = (.66, .32, .15), (.72, .38, .2), (.48, .21, .095); white = cloth((.88, .84, .76)); BLK = (.018, .01, .008)
golu = Char('golu', FACES, SK1, shirt=cloth((.95, .55, .03)), pants=cloth((.07, .16, .42)), shoe=(.75, .1, .05), scale=.92); curls(golu, BLK, 3)
bag = cloth((.8, .05, .06)); puff((1.35, .75, 1.45), bag, golu.torso, (0, .72, .78), n=4); [puff((.24, .1, 1.35), bag, golu.torso, (s*.48, -.47, .85), n=6) for s in (-1, 1)]; puff((.9, .3, .6), cloth((1, .65, .05)), golu.torso, (0, 1.1, .55), n=4)
def bun(ch, col):
    m = mat(col, rough=.35, coat=.3); v, f = puff_v((1.46, 1.3, 1.36), 3.6, res=20); keep = [q for q in f if not (np.mean([v[i][1] for i in q]) < -.1 and np.mean([v[i][2] for i in q]) < .36) and np.mean([v[i][2] for i in q]) > -.45]; mesh('hair', v, keep, m, ch.head, (0, .03, .04)); puff((.62, .5, .6), m, ch.head, (0, .78, .22), n=2.2); puff((.1, .05, .1), mat((.8, .02, .02), rough=.4), ch.head, (0, -.63, .27), n=2)
kaki = Char('woman', FACES, SK2, shirt=cloth((.55, .08, .5)), pants=cloth((.1, .1, .3)), sleeve=False); bun(kaki, BLK); puff((.55, .1, 2.0), cloth((1, .55, .1)), kaki.torso, (.02, -.5, .85), n=6, rot=(0, 34, 0))
bhai = Char('kid', FACES, SK3, shirt=cloth((.05, .5, .3), col2=(.92, .92, .9), pat='h', pscale=3), pants=cloth((.75, .2, .05)), shoe=(.9, .9, .85), scale=.78); puff((1.5, 1.34, .62), cloth((.1, .3, .85)), bhai.head, (0, .02, .5), n=3.2); puff((1.0, .75, .12), cloth((.95, .7, .05)), bhai.head, (0, -.88, .36), n=4)
unc = Char('chacha', FACES, SK1, shirt=cloth((.55, .75, .9)), pants=cloth((.2, .15, .12)), sleeve=False, shoe=(.2, .08, .03)); moustache(unc, BLK)
balls([((s*(.66+random.Random(i).uniform(-.03, .05)), .12+.075*(i % 6), .02+.11*(i//6)), .12) for s in (-1, 1) for i in range(18)]+[((x*.13, .6, .0+.12*k), .13) for x in range(-5, 6) for k in range(3)], mat((.25, .24, .23), rough=.5), unc.head, 6); puff((.24, .12, 1.0), cloth((.75, .06, .05)), unc.torso, (0, -.5, .85), n=5)
bro = Char('milk', FACES, SK3, shirt=cloth((.85, .12, .3)), pants=cloth((.06, .08, .14)), shoe=(.9, .9, .9)); curls(bro, (.03, .015, .01), 8, r=(.1, .16), n=170, front=.36); torus(.78, .07, mat((.95, .95, .95), rough=.3), bro.head, (0, .05, 0), rot=(90, 0, 0)); [puff((.24, .5, .5), mat((.1, .75, .85), rough=.3, coat=.4), bro.head, (s*.8, .02, -.02), n=2.6) for s in (-1, 1)]
drv = Char('driver', FACES, SK2, shirt=cloth((.06, .13, .38)), pants=cloth((.05, .08, .2)), scale=1.08); moustache(drv, (.6, .58, .55), .44, .1, .22); cp = cloth((.05, .11, .33)); puff((1.62, 1.55, .5), cp, drv.head, (0, .02, .78), n=3); puff((1.42, 1.3, .32), mat((.75, .05, .04)), drv.head, (0, 0, .52), n=4); puff((1.1, .7, .1), mat((.02, .02, .03), rough=.15, coat=1), drv.head, (0, -.82, .44), n=3.4); puff((.34, .12, .3), mat((1, .7, .12), rough=.2, metal=1), drv.head, (0, -.72, .74), n=2.2)
[puff((.1, .06, .1), mat((1, .65, .12), rough=.2, metal=1), drv.torso, (s*.22, -.5, .4+.32*i), n=2) for i in range(4) for s in (-1, 1)]; balls([((s*.7, .1+.1*i, .02+.1*k), .13) for s in (-1, 1) for i in range(5) for k in range(3)], mat((.6, .58, .55)), drv.head, 5)
CAST = [golu, kaki, bhai, unc, bro, drv]
# ---------- props ----------
CAR, RF, RM, RIM, SHARD, HAND = carriage(FACES); CAB = cab(FACES); SC = Scenery(); BUB = Bubble(FACES, ['sea', 'dino', 'ice', 'lad', 'dream1', 'dream2', 'dream3']); SEA = Sea(); BOAT = boat(); ICE = icecream(); LAD = laddu(); DINO = Dino(); ZZ = [zzz() for _ in range(6)]
FISH = [fish((1, .4, .02), (1, .85, .3)), fish((.95, .1, .35), (1, .7, .75)), fish((.98, .8, .05), (.1, .45, .95)), fish((.45, .15, .8), (.95, .6, .1))]
g = empty(); puff((2.1, .14, 1.6), mat((.4, .18, .07)), g, (0, .06, 0), n=16); quad(1.96, 1.47, img_mat(FACES+'/sign.png'), g, (0, -.03, 0)); puff((.16, .16, 3), mat((.4, .18, .07)), g, (0, .16, -1.9), n=6); SIGN = Prop(g)
puff_m = mat((1, 1, 1), rough=1, emit=.25); STEAM = [Prop(balls([((0, 0, 0), .16), ((.14, .03, .07), .12), ((-.1, 0, .1), .11)], puff_m, None, 7)) for _ in range(24)]
hm_ = mat((1, .05, .16), rough=.3, coat=.4, emit=.15); HEART = [Prop(heart(.2, hm_)) for _ in range(9)]; dm = mat((.05, .45, .95), rough=.1, coat=1, emit=.15); DROP = [Prop(puff((.17, .17, .24), dm, None, n=2, res=5)) for _ in range(46)]; SNOT = Prop(puff((1, 1, 1), glassy((.6, .85, 1), .5, .05, .15), None, n=2)); QM = None
PROPS = [CAR, RF, RM, RIM, CAB, SC.g, BOAT, ICE, LAD, DINO, SIGN, SNOT, SEA.P]+SHARD+HAND+ZZ+FISH+STEAM+HEART+DROP+[p for p, _, _ in SC.it]+[f[0] for f in SEA.f]
cam = D.objects.new('cam', D.cameras.new('cam')); link(cam); S.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 32; cam.data.dof.use_dof = True
# ---------- helpers ----------
def cl(x): return 0. if x < 0 else 1. if x > 1 else x
def ss(a, b, t): x = cl((t-a)/(b-a)); return x*x*(3-2*x)
def mx(a, b, x): return a+(b-a)*x
def spring(t0, t, f=3.2, d=5.5): x = t-t0; return 0. if x <= 0 else 1-math.exp(-d*x)*math.cos(2*math.pi*f*x)
def frac(x): return x-math.floor(x)
def look(p, tg, lens, focus=None, fs=3.2, roll=0, shake=0, t=0):
    p = Vector(p)+Vector((math.sin(t*2.1)*.03, 0, math.sin(t*4.6)*.03))+Vector((math.sin(t*91), math.sin(t*77), math.sin(t*113)))*shake; tg = Vector(tg); q = (tg-p).to_track_quat('-Z', 'Y'); e = q.to_matrix() @ Matrix.Rotation(R(roll+.5*math.sin(t*2.9)), 3, 'Z')
    cam.location = p; cam.rotation_euler = e.to_euler(); cam.data.lens = lens; cam.data.dof.focus_distance = ((Vector(focus) if focus else tg)-p).length; cam.data.dof.aperture_fstop = fs
W_ = wave.open(WORK+'/voice_fast.wav'); A = np.frombuffer(W_.readframes(W_.getnframes()), np.int16).reshape(-1, 2).mean(1)/32768; ENV = np.sqrt(np.convolve(A**2, np.ones(1600)/1600, 'same'))
def talk(t, rest='happy'): e = ENV[min(len(ENV)-1, int(t*48000))] if t < 41.75 else 0; return rest if e < .03 else 'talk1' if (e < .11 or int(t*9) % 3 == 0) else 'talk2'
def blink(t, e, ph=0): return 'blink' if frac((t+ph)/2.6) < .045 and e in ('happy', 'proud') else e
def headpos(ch, up=0, fwd=0, side=0): bpy.context.view_layer.update(); return ch.neck.matrix_world @ Vector((side, -fwd, .63+up))
def sit(ch, x, y, rz=0, z=0):
    ch.show(1); ch.at(x, y+.18, rz, -.12+z)
    for i in (0, 1): ch.leg(i, 84, 80); ch.arm(i, 22, 5, 38)
def asleep(ch, t, ph=0, side=1): ch.pose(t*.45, ph=ph, hp=11+5*math.sin(t*2.3+ph), hr=side*(9+3*math.sin(t*1.6+ph)), lean=3); ch.face('sleep')
def run(ch, t, sp=15, a=46):
    for i in (0, 1): q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*50+8); ch.arm(i, -a*q, 10, 60)
    ch.body.location.z = abs(math.cos(t*sp))*.12
def snore(p, t, n=3, rate=1.1, k=.6, dx=.9):
    for i in range(n):
        u = frac(t/ (n/rate*.75)+i/n); ZZ[i].put(Vector(p)+Vector((dx*u+.12*math.sin(6*u+i), -.1, 1.5*u)), k*(.4+.9*u)*min(1, (1-u)*5)*min(1, u*8), (0, 14*math.sin(5*u+i), 0))
def poof(c, t, t0, n=24, sp=2.2, life=.7, big=1.5):
    a = t-t0
    if not 0 <= a <= life: return
    u = a/life
    for i in range(n): q = random.Random(i+11); d = Vector((q.gauss(0, 1), q.gauss(0, .6), q.gauss(.2, .8))).normalized(); STEAM[i].put(Vector(c)+d*sp*(1-(1-u)**3)*q.uniform(.5, 1.1), big*(.5+1.6*u)*(1-ss(.45, 1, u))*1.3, (i*30, u*90, i*50))
def drops(c, t, t0, v=4, n=46, g=6):
    a = t-t0
    if not 0 <= a < 1.6: return
    for i in range(n): q = random.Random(i+70); p = Vector(c)+Vector((q.uniform(-1, 1)*v*.75*a, q.uniform(-1, .5)*v*.6*a, q.uniform(.3, 1)*v*1.3*a-g*a*a)); p.z > .1 and DROP[i].put(p, q.uniform(.6, 1.5))
def hearts(c, t, t0, w=1.5):
    for i, P in enumerate(HEART):
        a = t-t0-i*.14
        if 0 < a < 1.9: q = random.Random(i+3); P.put((c[0]+q.uniform(-w, w)+.12*math.sin(5*a+i), c[1]+q.uniform(-.4, .4), c[2]+q.uniform(-.3, .5)+1.5*a), min(1, a*5)*q.uniform(.9, 1.6)*min(1, (1.9-a)*4), (0, 14*math.sin(4*a+i), 20*math.sin(3*a)))
def train(t, torn=False, sp=26, hand=True):
    CAR.show(1); RF.show(1); (RIM if torn else RM).show(1); SC.at(t*sp)
    for P in HAND:
        if hand is not None and hand is not False and P.y > (hand if hand is not True else -9) and not torn: P.show(1); P.root.rotation_euler = (R(9*math.sin(t*3.2+P.y)), R(12*math.sin(t*2.9+P.y*.3)), 0)
def crowd(t, who, faces=None):
    """who: {name: (char, side, row)}; seated passengers"""
    for i, (ch, x, y) in enumerate(who): sit(ch, x, y); ch.pose(t, ph=i*1.7, hy=8*math.sin(t*1.3+i)); ch.face(faces or 'happy')
ROWS = (2, 6.5, 11, 15.3)

B = [0, 2.0, 3.2, 5.84, 7.94, 10.1, 12.44, 14.5, 15.82, 18.1, 19.78, 21.84, 24.5, 27.55, 30.9, 32.7, 34.1, 35.48, 38.52, 39.44, 45.01]
def scene(t):
    for x in CAST: x.show(0); x.reset()
    for p in PROPS: p.show(0)
    BUB.hide(); k = max(i for i in range(len(B)-1) if B[i] <= t+1e-6); u = t-B[k]; d = B[k+1]-B[k]; v = u/d; cabin = k >= 15
    if cabin: CAB.show(1); SC.at(t*34)
    if k == 0:      # HOOK
        train(t); golu.show(1); golu.at(-.85, -2.2, 10); golu.pose(t, hy=6*math.sin(t*3), hp=-2+3*math.sin(t*9)); golu.face(blink(t, 'talk2' if t < .05 else talk(t), 1.2)); a = ss(.35, .65, t); golu.arm(1, 40*a+5*math.sin(t*10)*a, 14, 70*a+8); golu.arm(0, 14+22*abs(math.sin(t*5)), 10, 62)
        SIGN.put((1.45, -2.0, 3.0), 1.04+.1*(1-ss(0, .4, t))*math.sin(t*30), (0, -2, -12))
        for i, (ch, x, y) in enumerate(((unc, -2.45, 2), (kaki, 2.45, 6.5), (bhai, -2.45, 6.5))): sit(ch, x, y); ch.pose(t*2, ph=i); ch.face('shock')
        sit(bro, 2.35, 2); asleep(bro, t); g = mx(.7, 1.0, v); BUB.at('ice', (.25, 4.6, 5.35), g, headpos(bro, .7), t); snore(headpos(bro, .5, .3, .5), t, 3, 1.4, .8, .5)
        z = ss(0, d, t); look((mx(.6, .2, z), mx(-10.6, -9.6, z), mx(2.4, 2.9, z)), (.15, 0, 3.15), 29, (-.8, -2.7, 3), 4, t=t)
    elif k == 1:    # nodding off
        train(t, hand=3); sit(bro, 2.3, 2); a = ss(2.3, 2.75, t); bro.pose(t, hp=mx(2, 15, a)+3*math.sin(t*4), hr=mx(0, 12, a)); bro.face('blink' if t < 2.3 or 2.42 < t < 2.52 else 'worry' if t < 2.62 else 'sleep'); BUB.at('ice', (1.25, 1.2, 5.05), .85*spring(2.68, t, 2.4, 6), headpos(bro, .7), t)
        if t > 2.7: snore(headpos(bro, .3, .4, .7), t, 3, 1.6, .8, .4)
        look((1.4, mx(-6.2, -5.4, v), 3.6), (1.75, 1.5, 4.0), 31, (2.3, 1.3, 3.2), 3, t=t)
    elif k == 2:    # dream becomes real: giant ice cream
        TB_ = 4.02; TL = 4.36; train(t, hand=3); sit(bro, 2.35, 2); asleep(bro, t); h = t-TL; BUB.at('ice', (.2, 2.2, 5.1), mx(1, 1.25, ss(3.3, TB_, t))*(1+.05*math.sin(t*45)*ss(3.6, TB_, t))*(t < TB_), headpos(bro, .7), t); poof((.1, 1.6, 4.8), t, TB_, 24, 2.6)
        if t > TB_: fl = ss(TB_, TL, t)**1.6; sq = .28*math.exp(-6*max(0, h))*math.cos(22*h) if h > 0 else 0; ICE.put((.25, .6, mx(3.6, .1, fl)), (1.12*(1+sq), 1.12*(1+sq), 1.12*(1-sq)*ss(TB_-.06, TB_+.12, t)), (0, 7*math.sin(h*14)*math.exp(-3*h) if h > 0 else 0, 0))
        jp = lambda i: max(0, math.sin(max(0, h)*8-i*.4))*.5*math.exp(-2.2*max(0, h))*(h > 0); golu.show(1); golu.at(-1.65, -1.5, mx(150, 22, ss(4.6, 4.85, t))); golu.pose(t, hp=-12*(1-ss(4.6, 4.9, t))); golu.body.location.z = jp(0); golu.face('shock' if t < 5.0 else 'love')
        for i in (0, 1): q = ss(TB_, TB_+.15, t); golu.arm(i, mx(18, 60, q), mx(8, 26, q), mx(20, 96, q))
        for i, (ch, x, y) in enumerate(((unc, -2.45, 2), (kaki, 2.45, 6.5), (bhai, -2.45, 6.5))): sit(ch, x, y, 0, jp(i)); ch.pose(t*2, ph=i); ch.face('shock' if t > TB_ else 'worry')
        look((mx(-.2, .2, v), mx(-10.4, -9.6, v), 2.7), (0, 0, mx(3.5, 3.15, ss(4, 4.5, t))), 28, (0, .5, 3), 5, shake=.12*math.exp(-6*max(0, h))*(h > 0), t=t)
    elif k == 3:    # uncle opposite nods off
        train(t); sit(unc, 1.5, 1.2); [None]; a = ss(6.7, 7.25, t); unc.pose(t, hp=mx(0, 13, a)+4*math.sin(t*5)*(1-a)+2*math.sin(t*3), hr=mx(0, -12, a)); unc.face('happy' if t < 6.55 else 'worry' if t < 6.8 else 'blink' if t < 6.92 else 'worry' if t < 7.08 else 'sleep')
        golu.show(1); golu.at(-1.3, -2.9, 148, -.75); golu.pose(t, hy=-14, hp=-3, hr=5*ss(7.1, 7.4, t)); golu.face('worry'); golu.arm(1, 15, 8, 30); golu.arm(0, 15, 8, 30); crowd(t, ((kaki, -2.45, 6.5), (bhai, 2.45, 6.5)))
        if t > 7.1: snore(headpos(unc, .3, .4, .7), t, 3, 1.4, .8, .3)
        look((mx(-.5, -.1, v), mx(-9.8, -9.0, v), 3.7), (.2, .5, 2.9), 31, (1.4, .8, 3.1), 3.4, t=t)
    elif k == 4:    # the sea in his dream
        train(t, hand=3); sit(unc, 1.5, 1.2); asleep(unc, t, side=-1); g = spring(8.05, t, 2.2, 5)*mx(.95, 1.2, ss(8.6, 10, t)); sh = ss(9.2, 9.9, t); BUB.at('sea', (-.35+.05*math.sin(t*50)*sh, .4, 5.0), g, headpos(unc, .7), t); snore(headpos(unc, .2, .4, .8), t, 3, 1.4, .7, .2)
        if t > 9.2:
            for i in range(40): q = random.Random(i+5); a = frac((t-9.2)*1.3+i/40)*.9; i/40 < (t-9.2)*1.3 and DROP[i].put((-.35+q.uniform(-1, 1)*1.0+q.uniform(-1, 1)*a, -.1-a*.9, 4.1+q.uniform(-.3, .3)+1.2*a-5.5*a*a), q.uniform(.9, 1.8)*sh)
        crowd(t, ((kaki, -2.45, 6.5), (bhai, 2.45, 6.5)), 'worry' if t > 9.2 else None); look((mx(.5, .2, v), mx(-8.4, -7.6, v), 3.7), (.45, .5, mx(3.75, 3.95, v)), 31, (.6, .6, 4), 4, shake=.02*sh, t=t)
    elif k == 5:    # flood
        train(t, sp=20); z = mx(.05, 2.55, ss(10.1, 12.1, t)); SEA.at(z, t, 1.3)
        for i, (ch, x, y, ph) in enumerate(((golu, -.9, -1.3, 0), (kaki, 1.7, 1.2, 1.5), (bhai, -2.3, 3.2, 3), (bro, 2.0, 5.2, 4))):
            ch.show(1); hh = float(SEA.h(x, y, t, 1.3)); f = max(0, z+hh-(1.75 if ch is not bhai else 1.3)); ch.at(x+.15*math.sin(t*2+i), y, (12 if x < 0 else -12)+8*math.sin(t*2.3+i), f); ch.pose(t*2, ph=i, hp=-8, hr=7*math.sin(t*3+i)); ch.face('shock')
            for j in (0, 1): ch.arm(j, 40+45*math.sin(t*11+j*2+i), 50+35*math.sin(t*9+i+j), 30); ch.leg(j, 30*math.sin(t*9+j*3), 20)
        drops((2, -2, z+.3), t, 10.5, 3.6); drops((-2.2, -1, z+.3), t, 11.5, 3.4)
        look((mx(.4, -.2, v), mx(-10, -9.0, v), mx(3.6, 4.5, v)), (0, 0, mx(2.5, 3.5, v)), 28, (0, -.5, 3), 5, roll=5*math.sin(t*2.4), shake=.02, t=t)
    elif k == 6:    # fish on the seats
        train(t, sp=20, hand=False); z = .55; SEA.at(z, t, .8)
        for i, (P, x, y, s_, rz) in enumerate(zip(FISH, (-2.45, -1.35, 1.35, 2.5), (1.5, 2.1, 1.6, 2.0), (1.2, 1.15, 1.25, 1.3), (60, 75, 105, 120))): f = abs(math.sin(t*9+i*1.3)); P.put((x, y, 1.35+.5*f), s_, (18*math.sin(t*18+i), 16*math.sin(t*9+i), rz+12*math.sin(t*14+i)))
        FISH[0].root.scale = (1.3,)*3; golu.show(1); golu.at(.0, 4.6, 0, -.2); golu.pose(t*2, hy=22*math.sin(t*3.5), hp=6); golu.face('love' if t < 13.2 else 'talk2' if int(t*8) % 2 else 'happy'); golu.arm(0, 60, 30, 95); golu.arm(1, 60, 30, 95)
        look((mx(-1.3, 1.0, ss(12.5, 14.4, t)), -7.4, 3.5), (mx(-1.0, .8, ss(12.5, 14.4, t)), 2, 2.55), 29, (0, 1.7, 2), 4.5, roll=2.5*math.sin(t*2.2), t=t)
    elif k in (7, 8):   # uncle in the boat; Golu wakes him, water gone
        TW, TG = 16.45, 16.98; gone = ss(TG, TG+.16, t); train(t, sp=20, hand=k == 8 or None)
        if t < TG+.16: SEA.at(mx(2.0, -.1, gone), t, 1.25*(1-gone))
        x = mx(-1.1, .35, ss(14.5, 15.7, t)) if k == 7 else .35; w = 1-gone; fall = max(0, t-TG); bz = max(.62, 2.0+w*float(SEA.h(x, 1, t, 1.3))-9*fall**2) if t > TG else 2.0+float(SEA.h(x, 1, t, 1.3)); sq = .16*math.exp(-6*max(0, t-TG-.39))*math.cos(20*(t-TG-.39)) if t > TG+.39 else 0
        rl = w*9*math.sin(t*3.4); BOAT.put((x, 1, bz), (1+sq, 1+sq, 1-sq), (w*4*math.sin(t*2.7), rl, 0)); unc.show(1); unc.at(x-.15, .85, 0, bz-.62); unc.body.rotation_euler = (0, R(rl), 0)
        for i in (0, 1): unc.leg(i, 80, 20); unc.arm(i, 26, 12, 40)
        sk = ss(15.95, 16.1, t)*(1-ss(TW, TW+.1, t))
        if t < TW: asleep(unc, t, side=-1); unc.torso.rotation_euler.y += R(11*math.sin(t*34)*sk); snore(headpos(unc, .3, .4, .75), t, 3, 1.4, .8*(1-sk), .4)
        else: unc.pose(t*2, hp=-6); unc.face('shock' if t < 17.55 else 'worry'); [unc.arm(i, mx(70, 24, ss(17.4, 17.7, t)), 40*(1-ss(17.4, 17.7, t))+8, 90) for i in (0, 1)]
        if k == 7:
            FISH[0].put((2.5, -.6, 2.0+1.5*math.sin(max(0, min(1, (t-14.7)/.9))*math.pi)), 1.1, (0, mx(50, -50, (t-14.7)/.9), 10)); FISH[2].put((-2.7, 2.2, 1.7+1.4*math.sin(max(0, min(1, (t-15.0)/.8))*math.pi)), 1, (0, mx(130, 230, (t-15)/.8), 0)); look((mx(-.6, .4, v), mx(-9.2, -8.3, v), 4.4), (mx(-.3, .15, v), 1, 3.9), 30, (x, .4, 4.2), 5, roll=5*math.sin(t*2.6), t=t)
        else:
            golu.show(1); golu.at(-1.75, -.55, 72, 0 if t > TG+.3 else mx(1.15, 0, gone)+.1*w*math.sin(t*4)); golu.pose(t, lean=-8*sk, hp=-6 if t < TG else 0, hy=mx(0, -52, ss(17.3, 17.55, t))); golu.face('yell2' if 15.95 < t < TW and int(t*10) % 2 else 'worry' if t < TW else 'shock' if t < 17.4 else 'happy'); s_ = 12*math.sin(t*34)*sk
            for i in (0, 1): golu.arm(i, mx(84+s_, 20, ss(TW+.1, TW+.35, t)), 6, mx(8, 30, ss(TW+.1, TW+.35, t)))
            poof((0, 0, 1.6), t, TG, 24, 3.4, .75, 1.9); drops((0, 0, 2.4), t, TG, 4.6); look((mx(.3, 0, v), mx(-9.0, -8.2, v), mx(4.3, 3.3, ss(TG, TG+.5, t))), (-.15, .5, mx(3.7, 2.75, ss(TG, TG+.45, t))), 30, (0, .3, 3.6), 5, roll=3*w*math.sin(t*2.6), shake=.08*math.exp(-7*abs(t-TG-.39))*(t > TG+.39), t=t)
    elif k == 9:    # a kid falls asleep behind Golu
        train(t); golu.show(1); golu.at(-1.15, -1.9, 6); golu.pose(t, hy=mx(0, -34, ss(18.6, 18.8, t)), hp=2); golu.face('happy' if t < 18.35 else 'worry' if t < 19.2 else 'shock'); golu.arm(0, 14, 8, 30); golu.arm(1, 14, 8, 30)
        sit(bhai, 1.25, 2.0); a = ss(18.7, 19.15, t); bhai.pose(t, hp=mx(-3, 14, a)+3*math.sin(t*4), hr=mx(0, 13, a)); bhai.face('yell2' if t < 18.6 else 'worry' if t < 18.95 else 'sleep')
        if t < 18.7: bhai.arm(0, 95, 14, 105)
        if t > 19.05: snore(headpos(bhai, .3, .4, .7), t, 3, 1.5, .8, .35)
        crowd(t, ((unc, -2.45, 6.5), (kaki, 2.45, 6.5))); look((mx(-.2, .1, v), mx(-9.6, -8.9, v), 3.1), (mx(-.1, .12, v), 0, 2.95), 31, (1.2, 1.5, 2.6) if t > 18.6 else (-1.2, -3, 3), 3, t=t)
    elif k == 10:   # dinosaur in his dream
        train(t, hand=3); sit(bhai, 1.25, 2.0); asleep(bhai, t); g = spring(19.86, t, 2.2, 5)*mx(.95, 1.25, ss(20.4, 21.8, t)); sh = ss(20.9, 21.7, t); BUB.at('dino', (-.45+.06*math.sin(t*52)*sh, 1.2, 4.75+.05*math.sin(t*61)*sh), g, headpos(bhai, .7), t); snore(headpos(bhai, .2, .4, .8), t, 3, 1.5, .75, .2)
        golu.show(1); golu.at(-1.6, -.9, 140); golu.pose(t, hp=-16, hy=4); golu.face('worry'); golu.arm(1, 20, 10, 30); golu.arm(0, 74, 14, 100); crowd(t, ((unc, -2.45, 6.5), (kaki, 2.45, 6.5)), 'worry' if t > 20.9 else None)
        look((mx(.2, .05, v), mx(-9.6, -8.6, v), 3.1), (-.1, .5, mx(3.35, 3.6, v)), 31, (0, 1, 4), 4, shake=.05*sh, t=t)
    elif k == 11:   # rips the roof
        T0 = 22.15; train(t, torn=t > T0); g = spring(T0-.08, t, 2.2, 4.6); a = t-T0; roar = ss(22.75, 22.95, t)*(1-ss(24.2, 24.45, t))
        if t > T0-.08: DINO.at((.1, 5.6, 0), 1.78*max(.05, g), t, 8*math.sin(t*2), jaw=8+34*roar, hp=mx(-14, 14, ss(22.5, 22.85, t)), hy=10*math.sin(t*3.1), hr=5*math.sin(t*27)*roar, tup=10)
        if t > T0:
            for i, P in enumerate(SHARD): q = random.Random(i+21); z = ZC+q.uniform(4, 9)*a-7*a*a; z > .2 and P.put((q.uniform(-2.5, 2.5)+q.uniform(-2, 2)*a, 5.5+q.uniform(-3, 3)-q.uniform(0, 4.5)*a, z), 1.1, (a*300+i*40, a*260, i*50))
            poof((0, 5.4, ZC), t, T0, 24, 4.2, .9, 2.6)
        jp = lambda i: max(0, math.sin(max(0, a)*8-i*.4))*.6*math.exp(-1.7*max(0, a))*(a > 0)
        golu.show(1); golu.at(-1.55, -2.0, mx(165, 200, v)); golu.pose(t*2, hp=-22, lean=9); golu.body.location.z = jp(0); golu.face('shock'); [golu.arm(i, 60+8*math.sin(t*20), 40, 95) for i in (0, 1)]; sit(bhai, 2.2, .4, 0, jp(1)); asleep(bhai, t); sit(unc, -2.75, 2, 0, jp(2)); unc.pose(t*3); unc.face('yell' if int(t*8) % 2 else 'yell2'); [unc.arm(i, 150+12*math.sin(t*16+i), 20, 20) for i in (0, 1)]
        look((mx(.8, .2, v), mx(-9.6, -10.6, ss(T0, 23, t)), 1.7), (.05, 4, mx(4.4, 6.0, ss(T0-.05, T0+.45, t))), 24, (0, 3.6, 7) if t > T0 else (0, 1, 3), 8, shake=.16*math.exp(-3.2*max(0, a))*(a > 0)+.06*roar, t=t)
    elif k == 12:   # whisper into the kid's ear
        train(t, torn=True, hand=False); sit(bhai, .85, 1.0); asleep(bhai, t*.8, side=-.6); golu.show(1); golu.at(-.85, .35, 62); golu.pose(t, lean=-9, hp=4, hy=-8+3*math.sin(t*2)); golu.face('talk1' if ENV[int(t*48000)] > .02 and int(t*8) % 3 else 'sly'); golu.arm(1, 24, 6, 40); golu.arm(0, 78, -14, 88)
        pic = 'dino' if t < 26.55 else 'lad'; g = (1-.0*v) if t < 26.55 else spring(26.5, t, 2.6, 6); BUB.at(pic, (1.05, 1.3, 5.0), .85*max(.3, g), headpos(bhai, .75), t); poof((1.05, .8, 5.0), t, 26.5, 14, 1.4, .5, 1.1)
        DINO.at((-1.35, 8.2, 0), 1.25, t, 6, jaw=6+4*math.sin(t*3), hp=20, hy=8*math.sin(t*1.7), hr=8*ss(26.5, 26.9, t)); look((mx(.2, .05, v), mx(-7.4, -6.6, v), 3.3), (.1, .5, mx(3.35, 3.6, v)), 31, (0, .3, 3), 2.8, shake=.02, t=t)
    elif k == 13:   # laddu, happy dino wags its tail like a dog
        T1 = 28.05; train(t, torn=True); h = ss(T1+.1, T1+.25, t); wg = ss(28.5, 28.9, t); fl = cl((t-27.6)/(T1-27.6)); DINO.at((1.0, 6.0, abs(math.sin(t*8.5))*.28*wg), 1.2, t, mx(0, 52, wg), jaw=mx(34, 6, h)+8*abs(math.sin(t*20))*(T1+.1 < t < 28.7)+12*wg, hp=mx(8, 4, wg), hy=mx(0, -44, wg), hr=9*math.sin(t*6)*wg, wag=wg, happy=t > T1+.12, tup=mx(8, 25, wg))
        if fl < 1: LAD.put((mx(-1.2, .3, fl), mx(-2, 3.4, fl), mx(3.0, 6.1, fl)+1.6*math.sin(fl*math.pi)), 1.35, (t*300, 0, 0))
        golu.show(1); golu.at(-1.75, -1.4, mx(165, 20, ss(29.1, 29.4, t))); golu.pose(t*2, hp=mx(-14, 0, ss(29.1, 29.4, t))); jb = abs(math.sin(t*9))*.16*wg; golu.body.location.z = jb; golu.face('love' if t < 29.9 else 'happy' if int(t*7) % 2 else 'talk2'); golu.arm(1, mx(165, 30, ss(27.8, 28.2, t)), 8, 10+80*ss(28.3, 28.6, t)); golu.arm(0, 30, 14, 40+45*wg)
        sit(bhai, 2.4, .6); asleep(bhai, t); hearts((.4, 3, 6.0), t, 28.45, 2.2); look((mx(.2, .6, v), mx(-9.8, -10.2, v), 2.8), (.1, 2.5, 4.3), 27, (.3, 4, 5), 6, shake=.02*wg, t=t)
    elif k == 14:   # why is the train not stopping?
        train(t, torn=True, sp=60); DINO.at((1.0, 9.4, abs(math.sin(t*8.5))*.2), 1.0, t, 20, jaw=14, hy=-14, wag=1, happy=1, tup=20); golu.show(1); golu.at(-.35, -2.6, 8); q = math.sin((t-30.9)*3.6); golu.pose(t, hy=38*q, hp=2, hr=5); golu.face('worry' if t < 32.0 else 'shock'); golu.arm(0, 96, 6, 118); golu.arm(1, 34, -6, 96); sit(bhai, 2.45, 2); asleep(bhai, t); sit(kaki, -2.45, 2); kaki.pose(t); kaki.face('worry')
        look((mx(-.35, .15, v), mx(-9.2, -7.8, v), 3.1), (0, 0, 3.25), 29, (-.35, -3.2, 3.1), 3, roll=2*math.sin(t*5), shake=.03, t=t)
    elif k == 15:   # sprint through the train (carriage)
        for o in (CAB,): o.show(0)
        train(t, torn=True, sp=60); y = mx(10.5, -3.2, v**.9); golu.show(1); golu.at(.25*math.sin(t*8), y, 0); golu.pose(t*2, lean=-14, hp=-8); run(golu, t, 19, 58); golu.face('yell2' if int(t*8) % 3 else 'shock'); DINO.at((-.6, 13.5, abs(math.sin(t*8.5))*.2), .85, t, -14, jaw=14, wag=1, happy=1, tup=20); sit(bhai, 2.45, 2); asleep(bhai, t)
        for ch, x, yy in ((unc, -2.45, 2), (kaki, 2.45, 6.5), (bro, -2.45, 6.5)): sit(ch, x, yy); ch.pose(t, hy=cl((y-yy)/6)*0+(-40 if x < 0 else 40)*(-1 if y > yy else 1)*0); ch.face('shock')
        look((.2, mx(-8.4, -11.4, v), mx(2.0, 2.6, v)), (0, mx(6, -2, v), mx(2.8, 3.0, v)), 27, (0, y-.6, 3), 3.4, roll=3*math.sin(t*9), shake=.05, t=t)
    else:           # engine cab
        wake = t > 44.42; drv.show(1); drv.at(0, .5, 0, -.1); [drv.leg(i, 84, 80) for i in (0, 1)]; [drv.arm(i, 40, 4, 22) for i in (0, 1)]
        if not wake: asleep(drv, t, side=1 if k < 19 else 1)
        else: drv.pose(t, hp=-4); drv.face('shock')
        if k == 16: a = ss(34.12, 34.42, t); golu.show(1); golu.at(mx(-.2, -1.95, a), mx(7, 1.7, a), mx(0, 40, a)); golu.pose(t*2, lean=3*a, hp=-3); golu.face('worry' if t < 34.45 else 'shock'); (run(golu, t, 19) if a < .95 else [golu.arm(i, 66, 26, 96) for i in (0, 1)]); snore(headpos(drv, .5, .4, .8), t, 3, 1.4, 1, .5); look((mx(.5, .1, v), mx(-9.6, -8.6, v), 3.5), (-.15, 0, 3.25), 30, (0, 0, 3.4), 4, shake=.07*math.exp(-6*max(0, t-34.45))*(t > 34.45), t=t)
        elif k == 17:
            g = spring(35.75, t, 1.6, 9); p2 = t > 37.58; w = 1+.12*(spring(37.55, t, 3, 7)-1 if p2 else 0); BUB.at('dream2' if p2 else 'dream1', (.35, .2, 5.55), 1.12*g*w, headpos(drv, 1.1), t); snore(headpos(drv, .1, .4, .85), t, 3, 1.4, .7, .25)
            golu.show(1); golu.at(-1.75, 1.2, 34); golu.pose(t, hp=-16*ss(36, 36.3, t), hy=8, hr=4*math.sin(t*2)); golu.face('worry' if t < 37.6 else 'shock'); golu.arm(0, 20, 10, 30); golu.arm(1, 20, 10, 30); look((mx(.4, .15, v), mx(-9.0, -6.9, v), mx(3.6, 4.4, v)), (.1, 0, mx(4.0, 4.75, v)), 30, (.2, 0, 4.8), 5, t=t)
        elif k == 18: BUB.at('dream3', (.35, .2, 5.55), 1.22*mx(.72, 1, spring(38.44, t, 2, 11)), headpos(drv, 1.1), t); golu.show(1); golu.at(-1.5, .2, 30); golu.pose(t, hp=-12, hy=6); golu.face('shock'); [golu.arm(i, 70, 30, 100) for i in (0, 1)]; look((.0, mx(-6.4, -5.3, v), 4.5), (-.25, 0, mx(4.75, 4.9, v)), 30, (0, 0, 5), 5, shake=.02, t=t)
        else:
            reach = ss(40.1, 40.5, t)*(1-.5*ss(41.9, 42.4, t)); golu.show(1); golu.at(-1.72, -.3, 24); golu.pose(t, hy=mx(-8, 0, reach)+5*math.sin(t*2.2), hp=2, hr=4*math.sin(t*1.7)); golu.face('shock' if wake else talk(t, 'worry')); golu.arm(1, 82*reach+6*math.sin(t*15)*reach, 14, 16+10*math.sin(t*5)); golu.arm(0, mx(30, 78, ss(41.0, 41.3, t)), 10, 98)
            if not wake: s_ = .3+.26*math.sin(t*2.3); p = headpos(drv, -.12, .8+s_*.4, .12); SNOT.put(p, s_); snore(headpos(drv, .6, .4, .8), t, 3, 1.3, .9, .4)
            zz = ss(41.8, 43.2, t); look((mx(-.2, .1, zz), mx(-8.3, -9.8, zz), 3.4), (-.62, 0, mx(3.2, 2.75, zz)), 31, (-1.0, -.6, 3.2), 5, shake=.05*wake, t=t)
for m in D.materials: m.cycles.emission_sampling = 'NONE'    # small glows are not lamps: faster and less noise
if os.environ.get('TH'): r.threads_mode = 'FIXED'; r.threads = int(os.environ['TH'])
if FR.endswith('s'): jobs = [(int(round(float(x)*30)), f't{float(x):05.2f}') for x in FR[:-1].split(',')]
else: a, b = FR.split(':')[0].split('-'); st = int(FR.split(':')[1]) if ':' in FR else 1; jobs = [(f, f'f{f:04d}') for f in range(int(a), int(b)+1, st)]
print('tris', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'objs', len(D.objects), flush=True)
for n, (f, name) in enumerate(jobs):
    p = f'{OUT}/{name}.jpg'
    if n % WN != WK or os.path.exists(p): continue
    t0 = time.time(); scene(f/30); r.filepath = p+'.part.jpg'; bpy.ops.render.render(write_still=True); os.replace(p+'.part.jpg', p); print(name, round(time.time()-t0, 1), flush=True)
