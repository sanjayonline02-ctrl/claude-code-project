"""Score, foley, ambience, voice -> out/mix.wav. Every time comes from timeline.json."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB); os.chdir(LIB)
import numpy as np, soundfile as sf, soxr
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, bp, lp, hp, norm, brown, t_, env_exp, compress, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d
TL = json.load(open(f'{HERE}/timeline.json')); D = TL['dur']; N = int(D * SR); sh, hits, blows = TL['shots'], TL['hits'], TL['blows']
R = np.random.default_rng(22); S.seed(4)
music, foley, amb, vo = (np.zeros((N, 2)) for _ in range(4))
B = lambda b: b * .75
def noise(d): return R.standard_normal(int(round(d * SR)))
def env(n, a, r): x = np.ones(n); a, r = int(a * SR), int(r * SR); x[:a] = np.linspace(0, 1, a) ** 1.5; x[n - r:] *= np.linspace(1, 0, r) ** 1.5; return x
def cut(buf, a, b=None, fade=.03):                       # hard stop at a (short fade), silence until b
    i, f = int(a * SR), int(fade * SR); buf[i - f:i] *= np.linspace(1, 0, f)[:, None]; buf[i:None if b is None else int(b * SR)] = 0

# ---------- voice ----------
for v in TL['vo']:
    a, sr = sf.read(f'{HERE}/voice/raw/{v["id"]}.wav'); a = soxr.resample(a, sr * .955, SR)       # a touch lower and slower: plain, close, unhurried
    a = hp(a, 85); a = a + .35 * bp(a, 110, 260) - .25 * bp(a, 5200, 9000); a = norm(a, .9); a = compress(a, .18, 3.2); a = norm(a, .8)
    r = a[np.abs(a) > .03]; a *= .125 / np.sqrt((r ** 2).mean()); add(vo, a, v['t'], 1, 0)
venv = maximum_filter1d(np.abs(vo).sum(1), int(.12 * SR)); venv = uniform_filter1d((venv > .015).astype(float), int(.16 * SR))
vo = S.room(vo.astype(np.float32), size=.18, mix=.07)

# ---------- score: low strings, plucked fretless string, skins. D, no third until the road ----------
def pk(t, p, v=.6, d=3.2, pan=-.12, bend=None):
    x = P.pluck('guqin', p, d, vel=v, **({'bend': bend} if bend else {})); y = P.pluck('banjo', p, min(d, 1.6), vel=v * .7); x = norm(x) ; x[:len(y)] += .22 * norm(y)[:len(x)]; add(music, x, t, .30 * v, pan)
def st(t, inst, p, d, v, pan=0, att=.25, rel=.5, g=.5): add(music, S.note(inst, p, d, vel=v, attack=att, release=rel), t, g, pan)
def dr(t, inst, n=None, v=.6, g=.5, pan=0, d=None): add(music, S.hit(inst, n, vel=v, dur=d), t, g, pan)
def drone(a, b, g):                                      # four soft strings in a slow round
    for i, t in enumerate(np.arange(a, b, .75)): x = P.pluck('shamisen', ['A2', 'D3', 'D3', 'D2'][i % 4], 3.0, vel=.35, buzz=.5); add(music, lp(norm(x), 2600), t, g, [.35, -.3, .25, 0][i % 4])
# 1 the climb
drone(0, B(9), .085); st(0, 'cellos', 'D3', 5.2, .35, .2, .8, .6, .16); st(0, 'contrabass', 'D2', 5.2, .35, 0, .8, .6, .16)
for b, p, v, bd in [(0, 'D3', .8, None), (1, 'A3', .7, None), (1.75, 'C4', .6, [(.12, 0), (.3, 2)]), (3, 'A3', .6, None), (4, 'G3', .65, None), (4.75, 'A3', .6, [(.1, 0), (.24, -2)]), (5.5, 'D3', .7, None)]: pk(B(b), p, v, bend=bd)
for b in (0, 2, 4): dr(B(b), 'frame_drum', None, .4, .22, .15)
# 2 the fall: string figure tumbles and is cut off by the break
for i, (t, p) in enumerate([(4.5, 'D4'), (4.875, 'C4'), (hits['knock1'], 'A3'), (5.53, 'G3'), (hits['knock2'], 'F3'), (hits['knock3'], 'D3'), (6.52, 'A2')]): pk(t, p, .75, 1.8)
add(music, S.note('cellos', 'A2', 2.2, vel=.5, attack=1.4, release=.05), 4.55, .3, .1); cut(music, hits['break'])
# 3 the room: almost nothing, one far low note
st(8.4, 'contrabass', 'D2', 2.2, .3, 0, 1.0, .8, .4)
# 4 the tool: rises to the blow
for i, p in enumerate(['D2', 'D3', 'A3']): st(10.6 + i * .75, ['contrabass', 'cellos', 'violas'][i], p, hits['first'] - 10.6 - i * .75, .55, [0, .25, -.25][i], 1.3, .05, .22)
for b in (14, 15, 16, 17, 17.5): dr(B(b), 'frame_drum', None, .3 + (b - 14) * .1, .24, .1)
cut(music, hits['first'] - .16, hits['first'])
st(hits['first'], 'contrabass', 'D2', 1.0, .7, 0, .01, .6, .3); st(hits['first'], 'cellos', 'D3', 1.0, .7, .2, .01, .6, .26); dr(hits['first'], 'gran_cassa', None, .8, .5)
# 5 the crowd: dry wood
for i in range(9): dr(14.25 + i * .25, 'log_drum', i % 3, .5 if i % 3 else .7, .5, [-.4, .1, .45][i % 3])
for t in (14.25, 15.0, 15.75): st(t, 'cellos_pizz', 'D2', .5, .7, .1, 0, .2, .4)
st(14.25, 'violas', 'G#3', 2.2, .35, -.3, .6, .1, .1)
# 6 twenty-two years: the bass climbs a step at each quickening
walk = ['D2', 'D2', 'F2', 'F2', 'G2', 'G2', 'A2', 'A2', 'C3', 'C3', 'C3', 'D3', 'D3', 'D3']
for i, t in enumerate(blows):
    nx = blows[i + 1] if i + 1 < len(blows) else sh['last'][0]; v = .45 + .035 * i
    st(t, 'cellos_spic', walk[i], .3, v, .2, 0, .15, .42); st(t, 'contrabass', walk[i], nx - t, v, 0, .02, .08, .22); dr(t, 'frame_drum', None, v, .3, -.1)
    for q in np.arange(t, nx - .01, .25 if i < 8 else .125): S_ = S.note('cellos_spic', {'D2': 'A2', 'F2': 'C3', 'G2': 'D3', 'A2': 'E3', 'C3': 'G3', 'D3': 'A3'}[walk[i]], .2, vel=.3 + .025 * i, release=.1); add(music, S_, q, .2, -.3)
for a, b, p in [(16.5, 18.75, 'A3'), (18.75, 20.25, 'C4'), (20.25, 21.75, 'D4')]: st(a, 'violas', p, b - a, .4, -.2, .4, .1, .16)
st(20.25, 'violins', 'A4', 1.5, .5, -.35, .9, .03, .16); cut(music, sh['last'][0], hits['final'])
# 7 the last blow
f = hits['final']; dr(f, 'gran_cassa', None, 1, .8); dr(f, 'gong', None, .85, .42, .1); dr(f, 'timpani', 0, .9, .4)
for i, p in enumerate([('contrabass', 'D2'), ('cellos', 'A2'), ('cellos', 'D3'), ('violas', 'A3'), ('violins', 'D4'), ('violins', 'A4')]): st(f + .04, *p, 4.6, .62, [0, .3, .15, -.2, -.35, .35][i], .05, 1.0, .17)
# 8 the road: the opening tune comes back, with its third
drone(25.5, 28.6, .08)
for t, p, v, bd in [(25.5, 'D3', .85, None), (26.25, 'A3', .75, None), (26.8125, 'B3', .65, [(.1, 0), (.28, 3)]), (27.75, 'A3', .65, None), (28.125, 'F#3', .75, None), (28.875, 'D3', .85, None), (28.905, 'D4', .5, None)]: pk(t, p, v, 4, bend=bd)
st(26.25, 'cellos', 'F#3', 3.2, .4, .3, .8, 1.0, .15)
music = S.room(music.astype(np.float32), size=.5, mix=.16); cut(music, sh['last'][0] + .55, f - .001, .5)

# ---------- foley ----------
def ring(f0, v=1., d=1.4, bright=1.):                     # steel on steel: inharmonic partials + a hammer transient
    t = t_(d); x = sum(a * np.sin(2 * np.pi * f0 * k * t + R.random() * 6) * np.exp(-t / tau) for k, a, tau in [(1, 1, .34), (1.52, .45, .22), (2.74, .6 * bright, .15), (4.1, .35 * bright, .08), (5.43, .25 * bright, .05)])
    n = noise(d) * np.exp(-t / .004); return norm(x * .5 + hp(n, 1500) * .5) * v
def rock(v=1., d=.5, low=95):
    t = t_(d); return norm(np.sin(2 * np.pi * low * t * (1 - .5 * t)) * np.exp(-t / .07) + bp(noise(d), 300, 2600) * np.exp(-t / .03) * .8 + lp(noise(d), 500) * np.exp(-t / .09) * .6) * v
def chips(at, n, v, spread=.5):
    for _ in range(n): t = t_(.05); fq = R.uniform(1400, 4200); add(foley, norm(np.sin(2 * np.pi * fq * t) * np.exp(-t / .006) + hp(noise(.05), 2500) * np.exp(-t / .004) * .6), at + .06 + R.random() ** 1.6 * spread, v * R.uniform(.3, 1), R.uniform(-.6, .6))
def clay(v=1., p=1., d=.4):
    t = t_(d); return norm(sum(a * np.sin(2 * np.pi * q * p * t) * np.exp(-t / tau) for q, a, tau in [(232, 1, .10), (517, .7, .06), (866, .45, .035), (1390, .25, .02)]) + bp(noise(d), 500, 3000) * np.exp(-t / .008) * .6) * v
def anklet(at, v, pan):
    for k in range(5): t = t_(.22); fq = R.uniform(4200, 7800); add(foley, np.sin(2 * np.pi * fq * t) * np.exp(-t / R.uniform(.02, .06)), at + k * R.uniform(.008, .022), v * R.uniform(.4, 1), pan)
def step(v): t = t_(.14); return norm(lp(noise(.14), 700) * np.exp(-t / .03) + hp(noise(.14), 2000) * np.exp(-t / .02) * .15) * v
for k in range(11): at = .1 + k * np.pi / 7.4; at < 4.4 and (anklet(at, .05 * (1 - .06 * k), -.2 + .02 * k), add(foley, step(.10 * (1 - .06 * k)), at, 1, -.2))
for k in range(26):                                       # the knife opening the mountain
    at = .15 + 2.9 * (k / 26) ** .9; d = R.uniform(.09, .22); x = bp(noise(d), 900, 5200) * np.sin(np.pi * t_(d) / d) ** .7 * (1 + .6 * np.sign(np.sin(2 * np.pi * R.uniform(60, 110) * t_(d)))); add(foley, norm(x), at, .035, R.uniform(-.5, .5))
for k, h in enumerate(['knock1', 'knock2', 'knock3']): add(foley, clay(1, [1.05, .97, .9][k]), hits[h], .34 + .05 * k, [-.35, .15, -.3][k]); add(foley, rock(1, .3, 130), hits[h], .12, 0)
brk = hits['break']; add(foley, clay(1, .8, .5), brk, .6); add(foley, norm(bp(noise(.6), 700, 6500) * np.exp(-t_(.6) / .07)), brk, .4); add(foley, rock(1, .5, 70), brk, .4)
for k in range(12): add(foley, clay(1, R.uniform(2.2, 4.4), .16), brk + .07 + R.random() ** 1.4 * .55, .16 * R.uniform(.4, 1), R.uniform(-.6, .6))
x = lp(noise(2.9), 900) * (.4 + .6 * np.abs(np.sin(np.pi * 4.5 * t_(2.9)))) * env(int(2.9 * SR), .4, .5); add(foley, norm(x), 4.55, .055, .45)                                                 # the cloth
x = bp(noise(.35), 300, 2200) * np.sin(np.pi * t_(.35) / .35) ** 2; add(foley, norm(x), 10.75, .05, .2); add(foley, ring(1500, 1, .5, .5), 11.05, .035, .25)                            # picking the tools up
x = bp(noise(.22), 250, 1400) * np.linspace(0, 1, int(.22 * SR)) ** 2; add(foley, norm(x), hits['first'] - .22, .16, .2)
add(foley, ring(1720, 1, 2.2), hits['first'], .52, .12); add(foley, rock(1, .6, 75), hits['first'], .6); chips(hits['first'], 26, .10, .6)
for i, t in enumerate(blows): g = .24 + .012 * i; add(foley, ring(1720 * [1, 1.03, .97, 1.06][i % 4], 1, .9), t, g, [.12, -.18][i % 2]); add(foley, rock(1, .4, 95), t, g * 1.05); chips(t, 8, .06, .3)
add(foley, ring(1720, 1, 2.6), f, .6, .08); add(foley, rock(1, .9, 52), f, .95); add(foley, norm(bp(noise(1.3), 120, 3500) * np.exp(-t_(1.3) / .28)), f + .02, .5)
x = lp(brown(2.2), 260) * np.exp(-t_(2.2) / .7); add(foley, norm(x), f + .05, .55, -.1); chips(f, 60, .13, 1.3)
for k in range(14): add(foley, rock(1, .3, R.uniform(80, 170)), f + .15 + R.random() * 1.1, .22 * R.uniform(.3, 1), R.uniform(-.7, .7))
for k in range(10): at = 25.75 + k * np.pi / 7; at < 29.6 and (anklet(at, .035 + .003 * k, .1), add(foley, step(.09), at, 1, .1))

# ---------- ambience ----------
def wind(a, b, g, lo=180, hi_=850, seed=0, fi=.5, fo=.4):
    n = int((b - a) * SR); w = np.stack([bp(noise(b - a), lo, hi_) for _ in range(2)], 1)[:n]; t = np.arange(n) / SR; m = .6 + .4 * np.sin(2 * np.pi * .23 * t + seed) * np.sin(2 * np.pi * .41 * t + 1 + seed); w = w / np.abs(w).max() * (m * env(n, fi, fo))[:, None]; i = int(a * SR); amb[i:i + n] += w[:N - i] * g
wind(0, 4.7, .10, fi=.05); wind(4.3, 7.6, .20, 220, 1300, 2, .3, .7); wind(13.4, 16.6, .06, seed=4); wind(16.4, 21.75, .07, seed=1, fo=.05); wind(21.75, 24.2, .022, 150, 500, 3, .3, .9); wind(25.2, 30, .07, seed=5, fo=.9)
t = np.arange(int(3.6 * SR)) / SR                          # crickets
c = np.sin(2 * np.pi * 4350 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 1.35 * t) > -.2) + .6 * np.sin(2 * np.pi * 3900 * t) * (np.sin(2 * np.pi * 31 * t) > .1) * (np.sin(2 * np.pi * .95 * t + 1) > 0)
c = uniform_filter1d(c * 1., 24) * env(len(c), .5, .8); add(amb, c, 7.35, .03, .5)
# rain falls on the rain plates only (same list as `sky` in scenes.js years())
SKY = ['day', 'day', 'night', 'day', 'rain', 'day', 'night', 'rain', 'day', 'night', 'day', 'night', 'rain', 'day']
for i, s in enumerate(SKY):
    a = blows[i]; b = blows[i + 1] if i + 1 < len(blows) else sh['last'][0]
    if s == 'rain' and not any(p - 1e-4 <= a < q - 1e-4 for p, q, _ in TL['inserts']): x = hp(noise(b - a + .1), 1800); add(amb, norm(x) * env(len(x), .02, .06), a, .10, 0)
for a, base in [(26.0, 2900), (26.95, 3400), (28.3, 2700), (28.55, 3600), (29.3, 3100)]:      # morning birds
    for k in range(3): t = t_(.09); fq = base * (1 + .12 * k) + 700 * np.sin(np.pi * t / .09); add(amb, np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.sin(np.pi * t / .09) ** 2, a + k * .13, .022, .5 if base > 3000 else -.5)
cut(amb, 24.2, f, .4); cut(foley, 22.6, f, .3)

# ---------- balance ----------
duck = lambda db: (10 ** (-db * venv / 20))[:, None]
fk = np.zeros(N)
for h in [hits['break'], hits['first'], f]: i = int(h * SR); fk[i:i + int(.5 * SR)] = 1
mix = vo * 1.0 + music * duck(7) * (10 ** (-3 * uniform_filter1d(fk, int(.1 * SR)) / 20))[:, None] * .85 + foley * duck(6) * .85 + amb * duck(4) * 1.9
e = np.ones(N); r = int(.7 * SR); e[-r:] = np.linspace(1, 0, r) ** 1.4; mix = mix * e[:, None]
g = .5 / np.sqrt((mix ** 2).mean()) * .11; mix *= g
for ch in range(2): mix[:, ch] = limit(np.tanh(mix[:, ch] * 1.1) / 1.1, .82)
os.makedirs(f'{HERE}/out', exist_ok=True); sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR)
rms = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('section    mix   voice  music  foley  amb')
for k, (a, b) in {**sh, 'silence': (24.25, 24.74)}.items(): print(f'{k:8s}', *(f'{rms(x, a, b):6.1f}' for x in (mix, vo * g, music * duck(7) * .85 * g, foley * duck(6) * .85 * g, amb * duck(4) * 1.9 * g)))
sp = np.abs(np.fft.rfft(mix.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR); print('low 20-120 vs rest dB', round(10 * np.log10(sp[(fr > 20) & (fr < 120)].sum() / sp[fr >= 120].sum()), 1))
