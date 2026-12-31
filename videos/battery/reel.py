"""IS SHEHER MEIN SABKE SIR PAR BATTERY HAI - 51 s Roblox-style reel, every shot wide (whole street, full bodies).
No keyframes: scene(T) poses everything for second T of the ORIGINAL voice take (video second = T / SP).
usage: python reel.py <work dir> <out dir> <spp> <scale %> <frames: a-b[:step] | t1,t2,..s (video seconds) | t1,t2,..T (voice seconds)> [worker/total]"""
import bpy, sys, os, math, random, wave, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
from city import *
WORK, OUT, SPP, PCT, FR = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; SP = 1.06
WK, WN = (int(x) for x in sys.argv[6].split('/')) if len(sys.argv) > 6 else (0, 1)
FACES = WORK+'/faces'; os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene; r = S.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = PCT; r.fps = 30
c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.adaptive_min_samples = max(4, SPP//3); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1
c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 6; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 7
r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .7
sun = world(); sun.data.energy = 4.4; sun.rotation_euler = (R(46), 0, R(-16)); S.world.light_settings.distance = 3.5
l = D.lights.new('fill', 'AREA'); l.energy = 900; l.size = 7; l.color = (1, .93, .82); fill = link(D.objects.new('fill', l)); fill.location = (-1.5, -13, 9); fill.rotation_euler = (R(60), 0, R(-6))

# ---------- cast ----------
SK1, SK2, SK3 = (.66, .32, .15), (.72, .38, .2), (.48, .21, .095); BLK = (.018, .01, .008)
golu = Char('golu', FACES, SK1, shirt=cloth((.95, .55, .03)), pants=cloth((.07, .16, .42)), shoe=(.75, .1, .05), scale=.92); curls(golu, BLK, 3)
bag = cloth((.8, .05, .06)); puff((1.35, .75, 1.45), bag, golu.torso, (0, .72, .78), n=4); [puff((.24, .1, 1.35), bag, golu.torso, (s*.48, -.47, .85), n=6) for s in (-1, 1)]; puff((.9, .3, .6), cloth((1, .65, .05)), golu.torso, (0, 1.1, .55), n=4)
def bun(ch, col, long=False):
    m = mat(col, rough=.35, coat=.3); v, f = puff_v((1.46, 1.3, 1.36), 3.6, res=20); keep = [q for q in f if not (np.mean([v[i][1] for i in q]) < -.1 and np.mean([v[i][2] for i in q]) < .36) and np.mean([v[i][2] for i in q]) > -.45]; mesh('hair', v, keep, m, ch.head, (0, .03, .04)); puff((.62, .5, .6), m, ch.head, (0, .78, .22), n=2.2) if not long else puff((1.2, .4, 1.5), m, ch.head, (0, .6, -.5), n=3); puff((.1, .05, .1), mat((.8, .02, .02), rough=.4), ch.head, (0, -.63, .27), n=2)
def sash(ch, col): puff((.55, .1, 2.0), cloth(col), ch.torso, (.02, -.5, .85), n=6, rot=(0, 34, 0))
def hairline(ch, col): balls([((s*(.66+random.Random(i).uniform(-.03, .05)), .12+.075*(i % 6), .02+.11*(i//6)), .12) for s in (-1, 1) for i in range(18)]+[((x*.13, .6, .0+.12*k), .13) for x in range(-5, 6) for k in range(3)], mat(col, rough=.5), ch.head, 6)
maa = Char('woman', FACES, SK2, shirt=cloth((.85, .1, .2)), pants=cloth((.05, .5, .42)), sleeve=False, skirt=cloth((.05, .5, .42)), scale=1.03); bun(maa, BLK); sash(maa, (.05, .55, .45)); puff((1.64, 1.16, .14), cloth((1, .7, .1)), maa.torso, (0, 0, -1.02), n=5)
unc = Char('chacha', FACES, SK1, shirt=cloth((.13, .17, .3)), pants=cloth((.1, .12, .2)), shoe=(.05, .03, .02)); moustache(unc, BLK); hairline(unc, (.05, .04, .035)); puff((.5, .1, 1.1), cloth((.92, .92, .9)), unc.torso, (0, -.46, 1.0), n=5); puff((.2, .12, .95), cloth((.85, .05, .05)), unc.torso, (0, -.52, .92), n=5); [torus(.2, .035, mat((.02, .02, .02), rough=.2), unc.head, (s*.262, -.64, .04), rot=(90, 0, 0), a=20, b=8) for s in (-1, 1)]; tube([(-.08, -.66, .05), (.08, -.66, .05)], .03, mat((.02, .02, .02), rough=.2), unc.head)
case_ = empty(unc.arms[0][1], (0, 0, -1.15)); puff((.3, 1.2, .85), mat((.3, .12, .04), rough=.4, coat=.3), case_, (0, 0, -.2), n=7); torus(.2, .05, mat((.15, .06, .02)), case_, (0, 0, .28), rot=(0, 90, 0), a=16, b=6)
bro = Char('milk', FACES, SK3, shirt=cloth((.85, .12, .3)), pants=cloth((.06, .08, .14)), shoe=(.9, .9, .9)); curls(bro, (.03, .015, .01), 8, r=(.1, .16), n=170, front=.36); torus(.78, .07, mat((.95, .95, .95), rough=.3), bro.head, (0, .05, 0), rot=(90, 0, 0)); [puff((.24, .5, .5), mat((.1, .75, .85), rough=.3, coat=.4), bro.head, (s*.8, .02, -.02), n=2.6) for s in (-1, 1)]
def cap(ch, a, b): puff((1.5, 1.34, .62), cloth(a), ch.head, (0, .02, .5), n=3.2); puff((1.0, .75, .12), cloth(b), ch.head, (0, -.88, .36), n=4)
kid = Char('kid', FACES, SK3, shirt=cloth((.05, .5, .3), col2=(.92, .92, .9), pat='h', pscale=3), pants=cloth((.75, .2, .05)), shoe=(.9, .9, .85), scale=.76); cap(kid, (.1, .3, .85), (.95, .7, .05))
boss = Char('boss', FACES, SK1, shirt=cloth((.95, .93, .86)), pants=cloth((.95, .93, .86)), kurta=cloth((.95, .93, .86)), shoe=(.3, .12, .04)); moustache(boss, (.75, .73, .7), .4, .09, .16); hairline(boss, (.75, .73, .7)); puff((.5, .12, 1.3), cloth((1, .5, .05)), boss.torso, (-.5, -.47, .8), n=5)
aunty = Char('woman', FACES, SK3, shirt=cloth((.98, .7, .06)), pants=cloth((.9, .35, .02)), sleeve=False, skirt=cloth((.9, .35, .02))); bun(aunty, BLK); sash(aunty, (.85, .08, .3))
gal = Char('woman', FACES, SK2, shirt=cloth((.35, .75, .95)), pants=cloth((.95, .95, .92)), shoe=(.9, .3, .5), scale=.95); bun(gal, (.12, .04, .02), True)
mech = Char('milk', FACES, SK1, shirt=cloth((.98, .42, .03)), pants=cloth((.3, .3, .34))); moustache(mech, BLK, .3, .06, .08); cap(mech, (.98, .8, .05), (.98, .8, .05))
s1 = Char('chacha', FACES, SK2, shirt=cloth((.5, .2, .65), col2=(.9, .85, .95), pat='v', pscale=4), pants=cloth((.2, .15, .12))); curls(s1, BLK, 5, r=(.1, .15)); moustache(s1, BLK)
s2 = Char('kid', FACES, SK1, shirt=cloth((.1, .65, .85)), pants=cloth((.9, .8, .1)), scale=.8); curls(s2, (.05, .02, .01), 9, r=(.12, .18))
s3 = Char('woman', FACES, SK1, shirt=cloth((.5, .85, .3)), pants=cloth((.65, .12, .5)), sleeve=False, skirt=cloth((.65, .12, .5))); bun(s3, BLK); sash(s3, (.98, .8, .2))
CAST = [golu, maa, unc, bro, kid, boss, aunty, gal, mech, s1, s2, s3]
ROCK = mat((.44, .43, .41), rough=.95, bump=.8, scale=9, col2=(.24, .235, .23), vary=.9, pscale=2.4)
for x in CAST: stone_setup(x, ROCK)
# ---------- props ----------
FAN, CASEG = fan(), briefcase(); CITY, HOME, CHG, PLUG, STALL, DOG, AUTO = city(FACES), home(FACES), charger(), plug(), stall(FACES), Dog(), auto()
CARS = [car((.85, .06, .05)), car((.06, .3, .75)), car((.93, .93, .95)), auto()]; SAM = [Prop(samosa(1.0, empty()).parent) for _ in range(10)]; BATS = [Bat(i) for i in range(14)]
puff_m = mat((1, 1, 1), rough=1, emit=.25); STEAM = [Prop(balls([((0, 0, 0), .16), ((.14, .03, .07), .12), ((-.1, 0, .1), .11)], puff_m, None, 7)) for _ in range(24)]
hm_ = mat((1, .05, .16), rough=.3, coat=.4, emit=.15); HEART = [Prop(heart(.24, hm_)) for _ in range(30)]; ORB = [Prop(puff((.3, .3, .3), mat((.1, 1, .25), emit=2.2), None, n=2, res=6)) for _ in range(16)]; SPK = [Prop(puff((.12, .12, .5), mat((1, .85, .15), emit=2.5), None, n=2, res=5)) for _ in range(12)]
rn = random.Random(6); CHIP = [Prop(puff((rn.uniform(.25, .7), rn.uniform(.2, .5), rn.uniform(.25, .6)), ROCK, None, n=rn.uniform(3, 7), res=5, rot=(rn.uniform(0, 90), rn.uniform(0, 90), 0))) for _ in range(34)]
CB = tube([(0, 0, 0), (0, 0, .1), (0, 0, .2), (0, 0, .3), (0, 0, .4)], .07, mat((.04, .04, .05), rough=.4, coat=.4)); CABLE = Prop(CB)
def cable(a, b, sag):
    CABLE.show(1); a, b = Vector(a), Vector(b)
    for i, p in enumerate(CB.data.splines[0].points): u = i/4; q = a.lerp(b, u); p.co = (q.x, q.y, max(.12, q.z-sag*4*u*(1-u)), 1)
PROPS = [CITY, HOME, FAN, CASEG, CHG, PLUG, STALL, DOG.P, AUTO, CABLE]+CARS+SAM+[b.P for b in BATS]+STEAM+HEART+ORB+SPK+CHIP
cam = D.objects.new('cam', D.cameras.new('cam')); link(cam); S.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 32; cam.data.dof.use_dof = True; cam.data.clip_end = 400
# ---------- helpers ----------
def cl(x): return 0. if x < 0 else 1. if x > 1 else x
def ss(a, b, t): x = cl((t-a)/(b-a)); return x*x*(3-2*x)
def mx(a, b, x): return a+(b-a)*x
def frac(x): return x-math.floor(x)
def bump(t0, t, a=.3, d=6, w=22): x = t-t0; return a*math.exp(-d*x)*math.cos(w*x) if x > 0 else 0
BQ = []
def bat(ch, pct, k=.62, dx=0, dz=0, tilt=0): BQ.append((ch, pct, k, dx, dz, tilt))
def look(p, tg, lens, focus=None, fs=9, roll=0, shake=0, t=0):
    """place the camera, then put all queued batteries above their heads, facing it"""
    p = Vector(p)+Vector((math.sin(t*2.1)*.04, 0, math.sin(t*1.7)*.04))+Vector((math.sin(t*91), math.sin(t*77), math.sin(t*113)))*shake; tg = Vector(tg); e = (tg-p).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(R(roll), 3, 'Z')
    cam.location = p; cam.rotation_euler = e.to_euler(); cam.data.lens = lens; cam.data.dof.focus_distance = ((Vector(focus) if focus else tg)-p).length; cam.data.dof.aperture_fstop = fs
    bpy.context.view_layer.update()
    for i, (ch, pct, k, dx, dz, tilt) in enumerate(BQ):
        q = ch.neck.matrix_world @ Vector((0, 0, 1.28)); q = q+Vector((dx, 0, .62*k+.12+dz+.05*math.sin(t*3+i*1.3)*(pct > .5))); BATS[i].put(q, pct, k, math.degrees(math.atan2(q.x-p.x, q.y-p.y))*-1, t+i*.0, tilt)
W_ = wave.open(WORK+'/voice_fast.wav'); A = np.frombuffer(W_.readframes(W_.getnframes()), np.int16).reshape(-1, 2).mean(1)/32768; ENV = np.sqrt(np.convolve(A**2, np.ones(1600)/1600, 'same')); ENV *= .2/np.percentile(ENV, 95)
def talk(t, rest='happy'): i = int(t/SP*48000); e = ENV[i] if i < len(ENV) else 0; return rest if e < .03 else 'talk1' if (e < .11 or int(t*9) % 3 == 0) else 'talk2'
def blink(t, e, ph=0): return 'blink' if frac((t+ph)/2.6) < .045 and e in ('happy', 'proud') else e
def headpos(ch, up=0, fwd=0, side=0): bpy.context.view_layer.update(); return ch.neck.matrix_world @ Vector((side, -fwd, .63+up))
def run(ch, t, sp=15, a=46, arms=True):
    for i in (0, 1):
        q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*50+8)
        if arms: ch.arm(i, -a*q, 10, 60)
    ch.body.location.z = abs(math.cos(t*sp))*.12
def walk(ch, t, sp=8, a=26):
    for i in (0, 1): q = math.sin(t*sp+i*math.pi); ch.leg(i, a*q, max(0, -q)*32+4); ch.arm(i, -a*.8*q, 7, 14)
    ch.body.location.z = abs(math.cos(t*sp))*.06
def stand(ch, x, y, rz, t, e='happy', ph=0, z=0, **k): ch.show(1); ch.at(x, y, rz, z); ch.pose(t, ph=ph, **k); ch.face(e)
def stroll(ch, x, y, d, t, v=1.5, e='happy', ph=0, pct=70, k=.62):
    """d = +1 walks away from the camera, -1 towards it"""
    stand(ch, x, y+d*v*t, 180 if d > 0 else 0, t, blink(t, e, ph), ph, .16 if abs(x) > 3.6 else 0); walk(ch, t+ph, 7.5); bat(ch, pct, k)
def statue(ch, x, y, rz, t, pose=0, k=.62, e='shock', z=None):
    ch.show(1); ch.at(x, y, rz, (.16 if abs(x) > 3.6 else 0) if z is None else z); ch.pose(0, bob=0, amp=0); ch.face(e); stone(ch, 2)
    P = [((150, -14, 14), (150, -14, 14), 4, -4), ((82, 10, 90), (18, 8, 10), 10, 6), ((28, 8, 20), (96, 0, 100), 14, 0), ((60, 30, 60), (60, 30, 60), -8, 8)][pose]; ch.arm(0, *P[0]); ch.arm(1, *P[1]); ch.neck.rotation_euler = (R(P[2]), 0, R(P[3])); ch.leg(0, 14, 6); ch.leg(1, -12, 6); bat(ch, 0, k, tilt=7)
def poof(c_, t, t0, n=24, sp=2.2, life=.7, big=1.5):
    a = t-t0
    if not 0 <= a <= life: return
    u = a/life
    for i in range(n): q = random.Random(i+11); d = Vector((q.gauss(0, 1), q.gauss(0, .6), q.gauss(.2, .8))).normalized(); STEAM[i].put(Vector(c_)+d*sp*(1-(1-u)**3)*q.uniform(.5, 1.1), big*(.5+1.6*u)*(1-ss(.45, 1, u))*1.3, (i*30, u*90, i*50))
def chips(c_, t, t0, n=34, v=4.2):
    a = t-t0
    if not 0 <= a < 2.2: return
    for i in range(n):
        q = random.Random(i+40); d = Vector((q.gauss(0, 1), q.gauss(-.25, .7), q.uniform(.1, 1.3))); z = c_[2]+q.uniform(-1.6, 1.8)+d.z*v*a-6.5*a*a; g_ = z < .16
        CHIP[i].put((c_[0]+d.x*v*.6*min(a, .75), c_[1]+d.y*v*.6*min(a, .75), max(.16, z)), 1-ss(1.6, 2.2, a), (a*400*(not g_)+i*40, i*70, a*300*(not g_)))
def hearts(c_, t, t0, w=1.5, n=9, i0=0, every=.14, big=1):
    for i in range(n):
        a = t-t0-i*every
        if a > 0: a = a % 2.1 if big > 1.2 else a
        if 0 < a < 1.9: q = random.Random(i+3+i0); HEART[i0+i].put((c_[0]+q.uniform(-w, w)+.12*math.sin(5*a+i), c_[1]+q.uniform(-.4, .4), c_[2]+q.uniform(-.3, .5)+1.7*a), big*min(1, a*5)*q.uniform(.9, 1.6)*min(1, (1.9-a)*4), (0, 14*math.sin(4*a+i), 20*math.sin(3*a)))
def hug(a, b, x, y, t, gap=.84, close=1, z=0, ea='love', eb='love', sway=1, face=30, ang=46):
    """a (left) and b (right) hug, both turned a little to the camera"""
    g_ = gap*(a.root.scale.x+b.root.scale.x)/2+(1-close)*1.0; s_ = 4*math.sin(t*3)*sway
    for ch, sd, e in ((a, -1, ea), (b, 1, eb)):
        ch.show(1); ch.at(x+sd*g_, y+sd*.12, -sd*90+sd*ang, z); ch.pose(t, lean=-7*close, hy=sd*face, hr=-sd*8*close, hp=3); ch.torso.rotation_euler.y += R(s_*-sd); ch.face(e)
        n_ = 0 if sd < 0 else 1; ch.arm(n_, 62*close+8, mx(8, -30, close), 40*close+6); ch.arm(1-n_, 54*close+8, mx(8, 34, close), 30*close+6)
def orbs(a, b, t, t0, n=16, rate=.7, side=0):
    for i in range(n):
        u = frac((t-t0)*rate+i/n)
        if (t-t0)*rate > 1-i/n or (t-t0)*rate+i/n >= 1: p = Vector(a).lerp(Vector(b), u); ORB[i].put((p.x+side*(-1)**i*math.sin(u*math.pi), p.y-.35, p.z+1.0*math.sin(u*math.pi)+.1*math.sin(t*9+i)), .55+.5*math.sin(u*math.pi))
def traffic(t, dense=True):
    for P, x, y0, v, rz in ((CARS[0], 2.15, 30, 0, 180), (CARS[3], -2.2, 34, -2.2, 0), (CARS[1], 2.2, 16, 2.5, 180)):
        if dense: P.put((x, y0+v*(t % 20), 0), 1, (0, 0, rz))
def town(t): CITY.show(1)

B = [0, 3.0, 6.64, 8.68, 12.26, 15.5, 17.9, 21.22, 24.0, 26.6, 29.56, 32.95, 35.8, 39.8, 44.6, 46.76, 49.16, 60]
def scene(t):
    BQ.clear()
    for x in CAST: x.show(0); x.reset(); stone(x, 0)
    for p in PROPS: p.show(0)
    k = max(i for i in range(len(B)-1) if B[i] <= t+1e-6); u = t-B[k]; d = B[k+1]-B[k]; v = u/d; case_.scale = (1, 1, 1) if t < 9.62 else (.001,)*3
    if k == 0:      # HOOK: whole street, everybody carries a battery
        town(t); traffic(t); stand(golu, -1.25, -4.4, 8, t, blink(t, 'talk2' if t < .06 else talk(t), 1.2), hy=5*math.sin(t*3), hp=-3); a = ss(.9, 1.3, t); golu.arm(1, mx(28, 158, a)+5*math.sin(t*9)*a, mx(10, -8, a), mx(30, 10, a)); golu.arm(0, 24+14*math.sin(t*5), 12, 50); bat(golu, 34, .7)
        stroll(unc, 1.9, -.6, -1, t, .5, ph=1, pct=62, k=.66); stroll(aunty, -4.6, 3.2, -1, t, .9, ph=2, pct=88); stroll(bro, 4.7, 5.0, -1, t, 1.0, ph=.5, pct=45); stroll(kid, .35, 4.2, -1, t, 1.0, ph=3, pct=97); stroll(boss, -1.9, 8.6, -1, t, .9, ph=1.7, pct=23); stroll(gal, 2.6, 11.5, -1, t, .9, ph=2.6, pct=76, k=.7); stroll(mech, -4.8, 12.5, -1, t, .9, ph=.9, pct=58, k=.7); stroll(s1, .3, 16.5, -1, t, .8, ph=2.2, pct=12, k=.75); stroll(s3, 4.8, 17, -1, t, .8, ph=.2, pct=81, k=.75)
        z = ss(0, d, t); look((mx(.3, -.1, z), mx(-14.2, -15.2, z), mx(4.2, 6.2, z)), (.1, 2, mx(4.0, 4.1, z)), 23, (-1, -4, 3), 11, t=t)
    elif k == 1:    # zero -> stone
        T0, T1 = 4.12, 4.85; town(t); w = min(t, T0)-3; walkin = t < T0; stand(bro, -.3, 1.2-1.7*w, 0, min(t, T1+.3), 'happy' if t < 3.75 else 'shock', hp=0 if t < 3.75 else -10); lv = cl((t-T1)/.6)*1.05
        if walkin: walk(bro, t, 8)
        else: q = ss(T0, T0+.3, t); [bro.arm(i, 150*q, mx(8, -14, q), 14) for i in (0, 1)]
        stone(bro, lv); bat(bro, 3 if t < 3.35 else 2 if t < 3.7 else 1 if t < T0 else 0, .78, tilt=8*ss(T0, T0+.2, t)); poof((-.3, -.8, 1.4), t, T1+.5, 20, 2.4, .8)
        statue(s1, -4.6, 1.6, 24, t, 1); statue(s3, 4.7, 4.6, -20, t, 2); statue(s2, -4.5, 8.5, 10, t, 3); stroll(kid, 3.0, 9.5, -1, u, 1.0, 'happy' if t < 4.9 else 'shock', 1, 66); stroll(aunty, 1.2, 12, -1, u, .8, 'happy' if t < 4.9 else 'worry', 2, 41, .7); stroll(boss, -2.2, 14, -1, u, .8, ph=.4, pct=84, k=.75); CARS[0].put((2.2, 26, 0), 1, (0, 0, 180))
        look((mx(3.7, 2.7, v), mx(-11.4, -10.8, v), mx(1.7, 2.0, v)), (mx(-.5, -.4, v), 2, 3.95), 23, (-.3, -.6, 3), 9, shake=.05*math.exp(-6*max(0, t-T1-.5))*(t > T1+.5), t=t)
    elif k == 2:    # look, the office uncle
        town(t); stand(golu, -2.3, -3.4, 150, t, 'worry', hp=-2, hy=-12); golu.arm(0, 92, 4, 6); golu.arm(1, 20, 8, 30); bat(golu, 5, .66)
        stand(unc, mx(3.0, 1.3, v), mx(5.2, 2.0, v), 26, t, blink(t, 'happy', .4)); walk(unc, t, 9, 30); unc.arm(1, 92, 2, 112); bat(unc, 4, .85); statue(s1, -4.7, 4.6, 24, t, 1); statue(s3, 4.8, 8.6, -20, t, 2); stroll(gal, -1.6, 13, -1, u, 1, ph=1, pct=71, k=.7); stroll(mech, 4.9, 6, 1, u, .9, ph=2, pct=39); CARS[1].put((-2.2, 20-2.5*u, 0), 1); CARS[0].put((2.4, 30, 0), 1, (0, 0, 180))
        look((mx(-2.6, -1.8, v), mx(-13.2, -12.4, v), mx(7.6, 7.0, v)), (mx(.4, .3, v), 2, 2.9), 24, (1.6, 3, 3), 9, t=t)
    elif k == 3:    # 3, 2, 1, stone
        T1 = 10.95; n = 3 if t < 9.5 else 2 if t < 10.3 else 1 if t < 11.05 else 0; town(t); q = ss(9.5, 9.8, t); q2 = ss(10.3, 10.55, t); fr = min(t, T1+.35)
        stand(unc, .1, -.2, 8, fr*1.0, 'happy' if t < 8.95 else 'worry' if t < 9.6 else 'shock', hp=mx(-6, -14, q)*ss(8.8, 9.1, t)*(1-q2), hy=0 if t < 9.6 or t > T1 else 14*math.sin(t*11)); unc.arm(0, mx(6, 70, q)+(14*math.sin(fr*21)*q), mx(6, 40, q), mx(8, 34, q)); unc.arm(1, mx(20, 150, q2)-8*math.sin(fr*21)*q2, mx(8, -14, q2), 20); unc.body.location.z = abs(math.sin(fr*13))*.16*q2*(t < T1); unc.leg(0, 16*q2, 8); unc.leg(1, -14*q2, 8)
        if t > 9.62: CASEG.put((-.95, -.75, mx(1.6, .42, min(1, ((t-9.62)/.26)**2))), 1, (0, 0, 70))
        pk = 1+sum(.32*math.exp(-7*(t-a))*(t > a) for a in (8.72, 9.52, 10.32, 11.05)); stone(unc, cl((t-T1)/.42)*1.05); bat(unc, n, .98*pk, dz=.0, tilt=9*ss(11.05, 11.2, t)); poof((.1, -.5, 1.4), t, T1+.36, 24, 2.8, .85)
        stand(golu, -2.75, .9, 52, t, 'worry' if t < T1 else 'shock', hy=-8); [golu.arm(i, mx(20, 62, ss(T1+.2, T1+.45, t)), 10, mx(30, 96, ss(T1+.2, T1+.45, t))) for i in (0, 1)]; bat(golu, 5, .6); stand(kid, 3.0, 2.2, -36, t, 'worry' if t < T1 else 'shock', 1); bat(kid, 66, .55); statue(s1, -4.8, 6.4, 24, t, 1); stand(aunty, 4.6, 7, -20, t, 'worry', 2, .16); bat(aunty, 41); stroll(mech, -1.4, 14, -1, u, .7, ph=2, pct=39, k=.7); CARS[1].put((2.3, 22, 0), 1, (0, 0, 180))
        look((mx(-.2, .3, v), mx(-11.6, -10.4, v), mx(3.2, 3.6, v)), (.05, 1, mx(3.6, 3.5, v)), 23, (.1, -.3, 3), 9, shake=.07*math.exp(-6*max(0, t-T1-.36))*(t > T1+.36), t=t)
    elif k == 4:    # my battery: five percent (crane pulls back)
        town(t); q = ss(13.9, 14.3, t); stand(golu, 0, -1.2, 0, t, 'worry' if t < 13.2 or t > 14.9 else 'shock', hp=mx(4, -20, ss(12.6, 12.9, t))+20*ss(14.6, 14.9, t), hy=8*math.sin(t*2)); golu.arm(1, mx(20, 160, ss(12.5, 12.9, t))*(1-ss(14.7, 15, t))+20*ss(14.7, 15, t), -8, 14); golu.arm(0, 22, 10, 40); golu.leg(0, 6*math.sin(t*30)*q); bat(golu, 5, 1.0*(1+.25*math.exp(-6*max(0, t-14.24))*(t > 14.24)))
        statue(unc, 2.9, 3.4, -14, t, 0); statue(s1, -4.6, 4.6, 24, t, 1); statue(s3, 4.8, 9, -20, t, 2); statue(bro, -2.6, 9.6, 10, t, 3); stroll(aunty, 4.7, 1.2, 1, u, .9, ph=1, pct=41); stroll(boss, -4.8, 12, -1, u, .8, ph=2, pct=84, k=.7); stroll(gal, 1.0, 15, -1, u, .8, ph=2.5, pct=71, k=.75)
        look((mx(.6, 0, v), mx(-9.6, -14.6, ss(0, 1, v)), mx(3.2, 6.6, ss(0, 1, v))), (0, 1, mx(3.3, 3.5, v)), 23, (0, -1, 3), 9, t=t)
    elif k == 5:    # charger does nothing
        T0 = 16.2; town(t); CHG.put((1.35, .4, 0), 1.15); fl = ss(15.7, T0, t); stand(golu, -1.35, -.5, mx(-60, -8, ss(16.7, 16.95, t)), t, 'happy' if t < T0 else 'proud' if t < 16.9 else 'worry', hp=mx(0, -10, ss(16.9, 17.1, t)), hr=8*ss(17.2, 17.4, t)); z = ss(15.55, T0, t); golu.arm(1, mx(60, 168, z), mx(5, -6, z), mx(20, 4, z)); golu.arm(0, 18, 10, 30+50*ss(17.0, 17.3, t)); jit = .05*math.sin(t*70)*(T0 < t < 16.85)
        golu.body.location.x = jit; bat(golu, 5, .95); h = headpos(golu, 1.55, -.05, .0); bpy.context.view_layer.update(); p0 = golu.arms[1][1].matrix_world @ Vector((0, 0, -.75)); p1 = h+Vector((.98, 0, 0)); p = p0.lerp(p1, ss(T0-.25, T0, t)); PLUG.put(p, 1.1, (0, 0, -90)); cable((1.85, -.05, 1.75), p+Vector((.35, 0, 0)), .9)
        for i, P in enumerate(SPK): a = frac((t-T0)*3.3+i/12); q = i*2.4; T0 < t < 16.9 and P.put(p1+Vector((math.cos(q)*a*1.1, -.3, math.sin(q)*a*1.1)), (1-a)*1.2, (0, 90-math.degrees(q), 0))
        if t > 17.2: poof(p1, t, 17.2, 12, 1.0, .6, .9)
        statue(unc, 4.6, 5.4, -20, t, 0); statue(s1, -4.7, 6.4, 24, t, 1); stroll(kid, -2.4, 9, -1, u, .9, ph=1, pct=66); stroll(gal, 2.8, 13, -1, u, .9, ph=2, pct=71, k=.7); CARS[2].put((-2.2, 22-2*u, 0), 1)
        look((mx(-3.9, -3.0, v), mx(-10.6, -10.4, v), 4.4), (.35, 1, 3.4), 23, (-.8, -.5, 3), 9, t=t)
    elif k == 6:    # ten samosas
        town(t); STALL.put((1.5, 1.0, 0), 1.0, (0, 0, -8)); stand(mech, 1.7, 2.6, 0, t, 'shock' if t > 19 else 'happy', 1); bat(mech, 58, .6); E0, E1 = 18.55, 20.0; eat = E0 < t < E1; full = ss(E0, E1, t)
        stand(golu, -1.55, -1.0, mx(-28, 0, ss(20.1, 20.35, t)), t, ('talk1' if int(t*12) % 2 else 'talk2') if t < E1 else 'worry', hp=3*math.sin(t*24)*eat-9*ss(20.3, 20.5, t)); golu.chest.scale = (1+.28*full, 1+.42*full, 1); [golu.arm(i, 82+16*math.sin(t*24+i*math.pi)*eat-50*ss(20.1, 20.4, t), -4, 96-40*ss(20.1, 20.4, t)) for i in (0, 1)]; m = headpos(golu, -.18, .7)
        for i, P in enumerate(SAM):
            a = (t-E0+.12-i*.14)/.42
            if a < 0: q = i*.63; P.put((.95+.7*math.cos(q), .9+.6*math.sin(q), 2.75+.25*(i % 3)), 1.1, (0, 0, i*50))
            elif a < 1: p = Vector((.95, .7, 2.9)).lerp(m, a); P.put((p.x, p.y, p.z+1.3*math.sin(a*math.pi)), 1.1*(1-.4*a), (a*400, i*30, a*200))
        bat(golu, 5, .95*(1+.1*math.sin(t*30)*(20.36 < t < 20.8))); statue(unc, -4.6, 5.6, 20, t, 0); statue(s3, 4.9, 7.5, -20, t, 2); stroll(kid, -1.8, 9, -1, u, .8, ph=1, pct=66); stroll(boss, 2.6, 13, -1, u, .8, ph=2, pct=84, k=.7); CARS[0].put((-2.2, 24-2*u, 0), 1)
        look((mx(3.9, 3.0, v), mx(-11.2, -10.8, v), 4.9), (-.15, 1, 3.25), 23, (-.8, -.6, 3), 9, t=t)
    elif k in (7, 8, 9):   # puppy hugs, battery jumps, love charges it
        TL = 22.95; town(t); jump = cl((t-22.45)/(TL-22.45)); on = t >= TL; x0 = .1
        pc = 5 if t < 24.9 else mx(5, 50, ss(24.9, 25.75, t)); joy = ss(26.7, 27.0, t); jz = abs(math.sin((t-26.7)*6.5))*.75*joy if t > 26.7 else 0
        stand(golu, x0, -1.4, mx(-22, 0, ss(TL, TL+.3, t)), t, 'worry' if t < 22.2 else 'shock' if t < 23.5 else 'love' if t < 24.7 else 'shock' if t < 25.5 else 'love' if t < 26.7 else talk(t, 'love'), hp=mx(12, 0, ss(21.6, 22.2, t)) if t < TL else -14*ss(24.6, 24.9, t)*(1-ss(26.3, 26.6, t)), lean=5*math.exp(-5*(t-TL)) if on else 0, hr=6*math.sin(t*3)*on); golu.body.location.z = jz
        if not on: [golu.arm(i, mx(12, 40, ss(22.3, 22.8, t)), mx(6, 28, ss(22.3, 22.8, t)), 30) for i in (0, 1)]
        else: golu.arm(0, 62, -18, 62); golu.arm(1, 62 if t < 26.7 else mx(62, 165, joy)+12*math.sin(t*12)*joy, -18 if t < 26.7 else -4, 62*(1-joy)+10)
        if t < 22.45: q = ss(21.22, 22.45, t); DOG.at(mx(-4.0, -1.7, q), mx(4.0, -2.9, q), mx(35, 88, q), 0, t, 'run', 1.0)
        elif not on: DOG.at(mx(-1.7, x0-.1, jump), mx(-2.9, -2.45, jump), mx(88, 190, jump), .34*jump+.9*math.sin(jump*math.pi), t, 'hug', 1.0, pitch=-58*jump)
        else: DOG.at(x0-.1, -2.42, 190+5*math.sin(t*4), .34+jz, t, 'hug', 1.0, pitch=-58, roll=5*math.sin(t*5))
        bat(golu, pc, .98*(1+.35*math.exp(-5*max(0, t-25.7))*(t > 25.7)), dz=0)
        if on: hearts((x0, -.3, 3.3), t, TL+.05, 2.1, 9); hearts((x0, -.2, 3.2), t, 27.76, 2.4, 14, 10, .1)
        if 24.9 < t < 26: orbs((x0, -2.4, 1.0), headpos(golu, 1.0), t, 24.9, 16, 1.6, 1.7)
        g_ = t > 26.6; statue(unc, 3.0, 2.6, -14, t, 0); statue(s1, -4.6, 5.2, 24, t, 1); stand(kid, 2.0, 7.0, -10, t, 'love' if g_ else 'happy', 1); bat(kid, 66, .6); stand(aunty, -1.9, 9, 14, t, 'happy', 2); bat(aunty, 41, .65); stroll(gal, 4.8, 13, -1, u, .7, ph=2, pct=71, k=.7); CARS[1].put((-2.3, 25, 0), 1); CARS[0].put((2.3, 28, 0), 1, (0, 0, 180))
        if k == 7: look((mx(2.6, 1.4, v), mx(-12.2, -11.4, v), 1.6), (mx(-.7, 0, v), 1, 3.5), 23, (0, -1.6, 2.6), 9, t=t)
        elif k == 8: look((mx(.7, .2, v), mx(-10.6, -10.0, v), 2.7), (.1, 1, 3.65), 23, (0, -1.6, 3), 9, t=t)
        else: a = mx(-.34, .32, v); look((x0+11.6*math.sin(a), -1.4-11.6*math.cos(a), 4.3), (.2, 1, 3.4), 23, (0, -1.6, 3), 9, t=t)
    elif k == 10:   # hug the stone uncle, it breaks
        T0, T1 = 30.35, 31.95; town(t); q = ss(29.56, T0, t); x, y = .35, -.9
        if t < T1: g_ = .84*.96
        else: g_ = .84*.96
        if t < T1:
            unc.show(1); unc.at(x+g_, y+.12, -44, 0); unc.pose(0, bob=0, amp=0, hp=2, hy=22); unc.face('shock'); unc.arm(0, 40, 14, 20); unc.arm(1, 150, -14, 20); unc.leg(0, 14, 6); unc.leg(1, -12, 6); cr = ss(31.1, T1, t); unc.root.location.x += .05*math.sin(t*75)*cr; stone(unc, 2); bat(unc, 0 if t < 31.2 else 50*ss(31.2, T1, t), .72, .55, tilt=7*(1-cr))
            for i in range(10): zc = cl((t-31.2)*2-i*.12); zc > 0 and CHIP[i].put((x+g_+.55*math.sin(i*2.1), y-.75-.06*i % .2, max(.15, 3.6-.35*i-5*max(0, zc-.5)**2)), .42*zc, (i*50, t*90, i*33))
        else:
            hug(golu, unc, x, y, t, ea='love', eb='shock' if t < 32.2 else 'love'); bat(unc, 50, .72*(1+.35*math.exp(-5*(t-T1))), .55)
        if t < T0: stand(golu, mx(-4.0, x-g_, q), mx(-3.6, y-.12, q), 90, t, 'happy', lean=-10); run(golu, t, 18, 50); [golu.arm(i, 84, 24-40*ss(30.1, T0, t), 14) for i in (0, 1)] if t > 29.9 else None
        elif t < T1: golu.show(1); golu.at(x-g_, y-.12, mx(90, 44, ss(T0, T0+.25, t))); golu.pose(t, lean=-7, hy=-30, hr=8, hp=3); golu.face('love'); golu.arm(0, 82, -30, 46); golu.arm(1, 70, 34, 36)
        bat(golu, 50, .72, -.45 if t > T0-.2 else 0)
        if t > T0+.1 and t < T1: orbs(headpos(golu, -1.7, .3), headpos(unc, -1.7, .3), t, T0+.1, 8, 1.1)
        chips((x+g_, y-.3, 2.1), t, T1); poof((x+g_+.3, y+.5, 1.5), t, T1, 18, 3.4, .55, 1.5); hearts((x, y+1.2, 3.6), t, T1+.12, 2.4, 14); f2 = t > T1
        DOG.at(-2.4, -.6, 60, abs(math.sin(t*9))*.35*f2, t, 'run' if t < 30.2 else 'sit', 1); statue(s1, -4.6, 4.6, 24, t, 1); statue(s3, 4.7, 6.6, -20, t, 2); stand(kid, 3.4, 3.0, -30, t, 'shock' if f2 else 'happy', 1); bat(kid, 66, .6); stand(aunty, -1.7, 8, 12, t, 'shock' if f2 else 'happy', 2); bat(aunty, 41, .65); stroll(boss, 1.5, 13, -1, u, .7, ph=2, pct=84, k=.7); CARS[2].put((-2.3, 24, 0), 1)
        look((mx(-3.7, -2.4, v), mx(-11.2, -10.6, v), mx(5.2, 4.2, v)), (mx(.2, .35, v), 1, 3.3), 23, (.3, -1, 3), 9, shake=.13*math.exp(-6*max(0, t-T1))*f2, t=t)
    elif k == 11:   # the whole city hugs (crane up)
        town(t); up = ss(33.0, 35.6, t); L = ((golu, kid, -1.0, -3.8, 0), (unc, boss, 2.0, -.3, .5), (aunty, gal, -2.1, 3.0, 1.1), (bro, mech, 1.4, 6.8, 1.7), (s1, s3, -1.9, 11.0, 2.3))
        for i, (a, b, x, y, ph) in enumerate(L):
            cz = ss(33.0+.18*i, 33.4+.18*i, t); hz = abs(math.sin(t*6+ph))*.18*cz; hug(a, b, x, y, t+ph, close=cz, z=hz); pc = mx((50, 50, 41, 39, 0)[i], 100, ss(33.3+.18*i, 34.6+.2*i, t)); q = .58+.05*i; bat(a, pc, q, -.62); bat(b, pc, q, .62); hearts((x, y-.4, 3.8), t, 33.4+.2*i, 1.1, 6, 6*i, .2, 1.3)
        for a, x, y in ((s2, 4.7, 3.6),): stand(a, x, y, -15, t, 'love', z=.16+abs(math.sin(t*8))*.4); [a.arm(i, 160+12*math.sin(t*14+i), -6, 8) for i in (0, 1)]; bat(a, 90, .62)
        DOG.at(mx(-4.2, 3.6, v), -2.0+1.0*math.sin(v*6), 90, 0, t, 'run', 1.05); CARS[0].put((2.2, 27, 0), 1, (0, 0, 180)); AUTO.put((-2.3, 21, 0), 1)
        look((mx(-1.2, .8, v), mx(-14.8, -17.0, up), mx(4.8, 12.6, up)), (0, mx(1.5, 3.4, up), mx(3.3, 2.4, up)), 23, (0, 0, 2), 12, t=t)
    elif k in (12, 14, 15):   # home
        HOME.show(1); FAN.put((.2, 1.6, 8.3), 1.1, (0, 0, t*430)); mx0, my0 = 1.6, 1.9; T0, TF = 45.35, 47.95; lens = 21
        if k == 12:     # Golu comes in, sees 1%
            q = ss(35.8, 37.0, t); stand(golu, mx(-3.9, -2.2, q), mx(4.6, .7, q), mx(30, 58, q), t, 'happy' if t < 37.9 else 'worry' if t < 38.7 else 'shock', hp=-9*ss(37.8, 38.1, t), hy=-10); walk(golu, t, 10, 34) if q < .97 else [golu.arm(i, mx(16, 60, ss(38.75, 39.0, t)), 10, mx(20, 96, ss(38.75, 39.0, t))) for i in (0, 1)]; golu.arm(1, 150+16*math.sin(t*16), -4, 14) if t < 37.0 else None; bat(golu, 100, .74)
            tr = 1.5*math.sin(t*30); stand(maa, mx0, my0, -22, t*.7, 'blink' if frac(t/1.9) < .16 else 'happy' if t < 38.6 else 'worry', hp=9, hr=6, lean=-6); maa.torso.rotation_euler.y += R(tr*.5); maa.arm(0, 34, 6, 60); maa.arm(1, 8, 6, 14); stone(maa, .12*ss(38.4, 39.4, t)); bat(maa, 1, .92*(1+.4*math.exp(-5*max(0, t-38.72))*(t > 38.72)))
            look((mx(-.8, .1, v), mx(-10.8, -9.9, v), 5.0), (mx(-.3, 0, v), 2, 3.6), lens, (.6, 1.4, 3), 9, shake=.05*math.exp(-6*max(0, t-38.72))*(t > 38.72), t=t)
        elif k == 14:   # holds her tight while she turns to stone from the feet
            x, y = .15, .2; cz = ss(44.65, T0, t); g_ = .84*.98; lv = mx(.12, .72, ss(44.6, 46.6, t)); maa.show(1); maa.at(x+g_, y+.12, -44); maa.pose(t*.5, lean=-4, hp=9, hy=26, hr=-6); maa.face('blink' if frac(t/1.3) < .3 else 'worry'); maa.arm(1, 22+50*cz, -26*cz, 34); maa.arm(0, 22+40*cz, 8+24*cz, 24); stone(maa, lv); bat(maa, 1, .82, .6)
            golu.show(1); golu.at(mx(-2.3, x-g_, cz), mx(.6, y-.12, cz), mx(88, 44, cz)); golu.pose(t, lean=-9*cz, hy=-30, hr=9*cz, hp=3); golu.face('worry' if t < T0 else 'love'); (walk(golu, t, 14, 40) if cz < .95 else None); golu.arm(0, 84, 10-40*cz, 8+40*cz); golu.arm(1, 74, 10+24*cz, 8+30*cz); bat(golu, 100, .74, -.55*cz)
            look((mx(.8, .3, v), mx(-10.2, -9.3, v), 4.6), (.1, 2, 3.5), lens, (.1, .2, 3), 9, t=t)
        else:           # both 100%
            x, y = .15, .2; pc = mx(1, 100, ss(46.85, TF, t)); hop = abs(math.sin((t-TF)*7))*.4*(t > TF); hug(golu, maa, x, y, t, z=hop, eb='love' if t > 47.1 else 'happy'); stone(maa, .72*(1-ss(46.8, 47.4, t))); pk = 1+.45*math.exp(-5*max(0, t-TF))*(t > TF); bat(maa, pc, .84*pk, .92); bat(golu, 100, .84*pk, -.92); chips((x+.7, y-.3, 1.0), t, 47.0, 16, 2.6); t < TF+.2 and orbs(headpos(golu, -1.7, .4), headpos(maa, -1.7, .4), t, 46.6, 10, 1.4)
            hearts((x, y+1.3, 3.8), t, 47.2, 2.3, 18, 0, .09)
            for i, P in enumerate(SPK): a = cl((t-TF)/.6); q = i*math.pi/6; 0 < a < 1 and P.put((x+math.cos(q)*(1.2+3.2*a), y-.8, 3.2+math.sin(q)*(1.2+3.2*a)), 1.8*(1-a), (0, 90-math.degrees(q), 0))
            DOG.at(-3.0, -.7, 62, abs(math.sin(t*9))*.3, t, 'sit', 1); look((mx(-.4, .3, v), mx(-9.8, -10.6, v), 4.6), (.1, 2, 3.7), lens, (.1, .2, 3), 9, t=t)
    elif k == 13:   # every morning she gave him hers (memory; finish.py tints it)
        HOME.show(1); FAN.put((.2, 1.6, 8.3), 1.1, (0, 0, t*430)); T0 = 41.25; x, y = -1.0, .6; cz = ss(40.5, T0, t); q = ss(42.5, 44.1, t); out = ss(44.15, 44.6, t)
        hug(golu, maa, x, y, t, close=cz*(1-.0*out), ea='happy' if t < 40.9 else 'love', eb='love'); stone(maa, 0); bat(golu, mx(20, 100, q), .8, -.8); bat(maa, mx(81, 1, q), .8, .8)
        if t > 42.45: orbs(headpos(maa, 1.75, 0, 0)+Vector((.75, 0, 0)), headpos(golu, 1.75)+Vector((-.75, 0, 0)), t, 42.45, 9, .95)
        if t > 43.7: maa.face('blink' if frac(t*1.1) < .4 else 'happy')
        t > T0 and hearts((x, y+1.2, 3.6), t, T0, 2.2, 9)
        look((mx(.9, -.2, v), mx(-10.0, -9.5, v), 4.7), (mx(-.3, -.6, v), 2, 3.6), 21, (-1, .5, 3), 9, t=t)
    else:           # question: whole city at 100%, Golu, maa and the puppy ask the viewer
        town(t); traffic(t-49, True); z = ss(49.16, 51.4, t); a = ss(49.3, 49.6, t); stand(golu, -.75, -3.6, 5, t, blink(t, talk(t, 'love' if t > 51.4 else 'happy')), hy=4*math.sin(t*2.5), hr=5*math.sin(t*2)); golu.arm(1, 34, 10, 40); golu.arm(0, mx(30, 88, a)+6*math.sin(t*8)*a, mx(10, 2, a), mx(30, 6, a)); bat(golu, 100, .72, -.12)
        stand(maa, 1.35, -3.1, -6, t, blink(t, 'love' if t > 51 else 'happy', 1), 1, hr=-5); maa.arm(0, 40, -6, 50); maa.arm(1, 150+16*math.sin(t*9), -6, 14); bat(maa, 100, .72, .12); DOG.at(-2.9, -3.7, 14, abs(math.sin(t*8))*.25, t, 'sit', .95)
        for i, (ch, x, y) in enumerate(((unc, 3.1, 1.4), (aunty, -2.7, 2.0), (kid, .3, 3.2), (boss, -4.7, 5.4), (bro, 2.0, 7.4), (gal, -1.4, 8.2), (mech, 4.8, 8.6), (s1, -3.0, 13), (s3, 1.6, 14))): stand(ch, x, y, -x*3, t, 'love' if i % 2 else 'happy', i, (.16 if abs(x) > 3.6 else 0)+abs(math.sin(t*6+i))*.3); [ch.arm(j, 155+16*math.sin(t*11+i+j), -6, 10) for j in (0, 1)]; bat(ch, (100, 96, 100, 92, 100, 98, 100, 95, 100)[i], .62+.02*i)
        hearts((0, -1, 5), t, 49.5, 4.2, 26, 0, .12, 1.4); look((mx(.2, 0, z), mx(-13.4, -14.6, z), mx(4.4, 7.4, z)), (.1, 1, mx(2.6, 2.1, z)), 23, (0, -3.4, 3), 11, t=t)
for m in D.materials: m.cycles.emission_sampling = 'NONE'    # small glows are not lamps: faster and less noise
if os.environ.get('TH'): r.threads_mode = 'FIXED'; r.threads = int(os.environ['TH'])
if FR[-1] in 'sT': jobs = [((float(x)*(SP if FR[-1] == 's' else 1)), f't{float(x):05.2f}') for x in FR[:-1].split(',')]
else: a, b = FR.split(':')[0].split('-'); st = int(FR.split(':')[1]) if ':' in FR else 1; jobs = [(f/30*SP, f'f{f:04d}') for f in range(int(a), int(b)+1, st)]
print('polys', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'objs', len(D.objects), flush=True)
for n, (T, name) in enumerate(jobs):
    p = f'{OUT}/{name}.jpg'
    if n % WN != WK or os.path.exists(p): continue
    t0 = time.time(); scene(T); r.filepath = p+'.part.jpg'; bpy.ops.render.render(write_still=True); os.replace(p+'.part.jpg', p); print(name, round(time.time()-t0, 1), flush=True)
