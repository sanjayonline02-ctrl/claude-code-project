# Music (fully procedural), sound effects and the final mix for the kulfi story.
# python3 make_audio.py <build_dir>   needs voice.wav + timeline.json there; writes music.wav, sfx.wav, mix.wav (48 kHz stereo)
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000; B = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.join(HERE, '../../../ricks-clips/code/public/sfx')
TL = json.load(open(f'{B}/timeline.json')); DUR = TL['total']; N = int(SR * DUR); rng = np.random.default_rng(11)
def load(p, ch=1): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def fit(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
def save(p, x):
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
def T(d): return np.arange(int(SR * d)) / SR
def band(x, lo, hi): F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * (f > lo) * (f < hi), len(x))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- instruments
memo = {}
def pluck(m, d=1.3, br=.5):
    k = (m, d, br)
    if k not in memo:
        p = int(SR / hz(m)); buf = rng.uniform(-1, 1, p); y = [buf]      # block form of a Karplus-Strong string
        for _ in range(int(SR * d / p) + 1): b = y[-1]; y.append(.994 * (br * b + (1 - br) * np.roll(b, -1)))
        y = np.concatenate(y)[:int(SR * d)]; memo[k] = np.tanh(2 * y) * np.exp(-T(d) / (d * .42)) * np.minimum(1, T(d) / .002)
    return memo[k]
def flute(m, d, g=1):
    t = T(d + .12); v = 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .18) / .25, 0, 1); ph = 2 * np.pi * np.cumsum(hz(m) * v * (1 - .03 * np.exp(-t / .03))) / SR
    e = np.clip(t / .06, 0, 1) * np.clip((d + .12 - t) / .12, 0, 1); return (np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + band(rng.normal(0, 1, len(t)), 1500, 6000) * .05) * e * g
def low(m, d=.3): t = T(d); return (np.sin(2 * np.pi * hz(m) * t) + .5 * np.sin(4 * np.pi * hz(m) * t) + .25 * np.sin(6 * np.pi * hz(m) * t)) * np.exp(-t / .13) * np.minimum(1, t / .004)
def na(): t = T(.2); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(610, 1), (1230, .5), (1850, .25)]) * np.exp(-t / .045) + rng.normal(0, .3, len(t)) * np.exp(-t / .01)
def ge(): t = T(.45); return np.sin(2 * np.pi * np.cumsum(78 + 60 * np.exp(-t * 9)) / SR) * np.exp(-t / .17) * 1.3
def dha(): x = ge(); y = na(); x[:len(y)] += y * .5; return x
def shk(): t = T(.07); return band(rng.normal(0, 1, len(t)), 4000, 14000) * np.exp(-t / .022)
def clap(): t = T(.16); return band(rng.normal(0, 1, len(t)), 900, 5000) * (np.exp(-t / .03) + .6 * np.exp(-np.abs(t - .012) / .006)) * .8
L = np.zeros(N); R = np.zeros(N)
def add(x, t, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)]
    if i >= 0 and len(x): L[i:i + len(x)] += x * g * (1 - max(0, pan)); R[i:i + len(x)] += x * g * (1 + min(0, pan))
MAJ, MIN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]; SA = 62
def deg(sc, d): return SA + 12 * (d // 7) + sc[d % 7]
BOL = dict(d=dha, g=ge, n=na, c=clap)
def groove(t0, t1, bpm, pat, g, sh=.12):
    s = 30 / bpm; k = 0; t = t0
    while t < t1 - .05:
        if pat[k % len(pat)] in BOL: add(BOL[pat[k % len(pat)]](), t, .5 * g, .15 if k % 2 else -.15)
        if sh: add(shk(), t + s / 2, sh * g, .4)
        t += s; k += 1
def tune(t0, t1, bpm, sc, notes, inst, g, o=0, pan=0):
    t = t0; b = 60 / bpm
    while t < t1 - .1:
        for d, ln in notes:
            if t >= t1 - .1: return
            if d is not None: add(flute(deg(sc, d) + o, min(ln * b, t1 - t)) if inst == 'f' else pluck(deg(sc, d) + o), t, g, pan)
            t += ln * b
def drone(t0, t1, step, g, fifth=7):
    t = t0; k = 0
    while t < t1 - .3: add(pluck(SA - 12 + [fifth - 12 + 12 - 12, 0, 0, -12][k % 4], 2.4, .6), t, g, -.3); t += step; k += 1
def bass(t0, t1, bpm, sc, ds, g):
    t = t0; k = 0
    while t < t1 - .1:
        d = ds[k % len(ds)]
        if d is not None: add(low(deg(sc, d) - 24), t, g)
        t += 30 / bpm; k += 1
JOY = [(4, .5), (5, .5), (4, .5), (2, .5), (4, 1), (7, 1), (6, .5), (5, .5), (4, .5), (2, .5), (1, 1), (4, 1), (2, .5), (4, .5), (5, .5), (7, .5), (8, 1), (7, 1), (5, .5), (4, .5), (2, .5), (1, .5), (0, 2)]
# 1 cheerful village
drone(0, 11.2, .55, .16); groove(2.3, 11.15, 112, 'd.nng.n.', .8); tune(.15, 2.3, 112, MAJ, [(4, 1), (7, 1.5), (5, .5), (4, 1)], 'f', .2); tune(2.3, 11.2, 112, MAJ, JOY, 'p', .34, 12); tune(6.0, 11.2, 112, MAJ, JOY[8:], 'f', .1, 0, .2)
# 2 the trader: sneaky low steps, tighter in the quarrel
bass(11.25, 17.0, 96, MIN, [0, None, 0, None, 2, None, 1, None, 0, None, 0, None, -2, None, -1, None], .5); tune(11.6, 17.0, 96, MIN, [(None, 1), (4, .5), (5, .5), (4, 1), (None, 1), (2, .5), (3, .5), (2, 1), (None, 1)], 'p', .24); groove(11.25, 17, 96, '..n...n.', .4, .08)
bass(17.0, 28.9, 104, MIN, [0, 0, None, 0, 5, None, 4, None, 0, 0, None, 0, 3, None, 1, None], .48); groove(17.0, 28.9, 104, 'g..ng...', .5, .08); tune(20.8, 25.4, 60, MIN, [(4, 2), (3, 1), (2, 1), (1, 1), (0, 2)], 'f', .1)
# 3 sad walk, then the idea
drone(28.95, 33, .8, .15); tune(29.0, 33.0, 66, MIN, [(4, 1), (5, .5), (4, .5), (2, 1), (1, .5), (0, 1.5)], 'f', .2)
drone(33.05, 42, .5, .13); tune(33.1, 37.8, 108, MAJ, [(0, .5), (2, .5), (4, .5), (7, .5), (4, .5), (2, .5), (4, .5), (5, .5)], 'p', .3, 12); groove(34.6, 42, 108, 'd.n.g.n.', .55); tune(37.9, 42, 108, MAJ, JOY[12:], 'f', .14); tune(37.9, 42, 108, MAJ, JOY[12:], 'p', .28, 12)
# 4 the crowd is back; the empty shop is silence plus a fly
groove(42.05, 45.0, 124, 'dcnndcnn', .95, .16); tune(42.05, 45.0, 124, MAJ, JOY, 'p', .36, 12); bass(42.05, 45, 124, MAJ, [0, None, 4, None], .4)
add(low(deg(MIN, 0) - 24, .5), 45.02, .6); add(low(deg(MIN, -1) - 24, .5), 45.62, .5); add(low(deg(MIN, -2) - 24, .7), 46.22, .5)
bass(46.87, 49.35, 104, MIN, [0, None, 2, None, 1, None], .42); groove(46.87, 49.3, 104, 'g..n', .45, .08)
drone(49.35, 57.1, .5, .13); groove(49.35, 52.85, 112, 'd.n.g.n.', .6); tune(49.4, 52.9, 112, MAJ, JOY[12:], 'p', .28, 12)
groove(52.9, 59.6, 124, 'dcnndcnn', .9, .15); tune(52.9, 59.5, 124, MAJ, JOY, 'p', .34, 12); tune(52.9, 59.5, 124, MAJ, JOY, 'f', .13, 0, .2); bass(52.9, 59.5, 124, MAJ, [0, None, 4, None, 3, None, 4, None], .36)
for i, d in enumerate([0, 2, 4, 7]): add(pluck(deg(MAJ, d), 1.6), 59.45 + i * .03, .32)
add(dha(), 59.45, .6)
mus = np.stack([L, R], 1); d = int(.043 * SR); wet = np.zeros_like(mus)      # small room
for k, g in ((1, .2), (2.3, .13), (3.7, .08)): q = int(d * k); wet[q:] += mus[:-q, ::-1] * g
mus = mus + wet; e = np.ones(N); e[-int(.4 * SR):] = np.linspace(1, 0, int(.4 * SR)); mus *= e[:, None]; mus /= np.abs(mus).max() / .8; save(f'{B}/music.wav', mus)
# ---------- sound effects: (time, sound, level). Level 1 = 30 % of the voice's active RMS
voice = fit(load(f'{B}/voice.wav')); fr = SR // 50; r = np.sqrt((voice[:N // fr * fr].reshape(-1, fr) ** 2).mean(1)); vr = np.sqrt((r[r > r.max() * .1] ** 2).mean())
def chirp(): return np.concatenate([np.concatenate([np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, int(SR * .07))) / SR) * np.hanning(int(SR * .07)), np.zeros(int(SR * .05))]) for a, b in [(3100, 4200), (3300, 4500), (4300, 3300)]])
def step(): t = T(.09); return band(rng.normal(0, 1, len(t)), 120, 1400) * np.exp(-t / .02) * np.minimum(1, t / .003)
def clink(f): t = T(.22); return sum(np.sin(2 * np.pi * f * q * t) * a for q, a in [(1, 1), (2.41, .6), (3.9, .35)]) * np.exp(-t / .045)
def train(ev, d):
    x = np.zeros(int(SR * d))
    for t, s, g in ev: i = int(t * SR); s = s[:max(0, len(x) - i)]; x[i:i + len(s)] += s * g
    return x
def patter(d, rate, n=3): return train([(rng.uniform(0, .05) + k / rate + j * .037, step(), rng.uniform(.5, 1)) for k in range(int(d * rate)) for j in range(n)], d + .15)
def hiss(d): t = T(d); return band(rng.normal(0, 1, len(t)), 2500, 9000) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3)
def salt(d): t = T(d); return band(rng.normal(0, 1, len(t)), 5000, 15000) * (.35 + .65 * np.abs(np.sin(np.pi * t * 7.6)) ** 3) * np.minimum(1, (d - t) / .15)
def fly(d): t = T(d); q = (t + 45.05) * 3.1; ph = 2 * np.pi * np.cumsum(205 + 28 * np.sin(q * 1.9) + 14 * np.sin(q * 5.1)) / SR; return sum(np.sin(ph * k) / k for k in range(1, 9)) * (.45 + .55 * np.abs(np.cos(q / 2))) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .1)
foot = [(t0, step(), 1) for t0 in ((np.pi / 2 + k * np.pi) / 4.6 - 28.95 for k in range(60)) if 0 < t0 < 2.1]
cut = [(2.3, 'whoosh_soft', .7), (7.95, 'whoosh', .8), (11.25, 'whoosh_soft', .7), (17.0, 'whoosh', .8), (28.95, 'whoosh_soft', .7), (34.6, 'whoosh_soft', .7), (42.05, 'whoosh', .8), (46.87, 'whoosh', .8)]
CUES = [(t - .12, s, g) for t, s, g in cut] + [(.35, chirp(), .6), (1.35, chirp(), .5), (2.75, 'shop_bell', .7), (5.8, 'chime_up', .8), (8.0, patter(1.15, 11), .9), (9.3, 'pop', .8), (12.95, 'paper', .8), (13.3, 'paper', .7), (13.65, 'coins', .8), (15.7, hiss(1.25), .6), (17.18, 'swish', .8), (20.05, 'impact', 1), (25.5, 'swish', .8), (27.62, 'swish', .8), (29.0, 'chime_down', .8), (28.95, train(foot, 2.2), .8), (33.05, 'ding', 1),
    (36.17, train([(i * .045, clink(1900 + (i * 397 % 1500)), 1) for i in range(16)], 1), .8), (36.68, salt(1.05), .7), (38.0, 'chime_up', .8), (42.1, patter(1.4, 12, 4), .9), (43.95, 'cash', .8), (45.05, fly(1.75), .9), (47.38, 'swish', .8), (50.7, 'swish', .7), (53.62, 'pop', .9), (54.0, 'chime_up', .9), (57.31, 'pop', 1), (57.66, 'pop', 1), (58.01, 'pop', 1), (58.25, 'ding', 1)]
sfx = np.zeros(N)
for t, s, g in CUES:
    x = load(os.path.join(LIB, s + '.wav')) if isinstance(s, str) else s; a = np.abs(x); w = x[a > a.max() * .1]; x = x * (.30 * vr * g / np.sqrt((w ** 2).mean())); x = np.clip(x, -vr * 1.6, vr * 1.6); i = int(t * SR); x = x[:N - i]; sfx[i:i + len(x)] += x
save(f'{B}/sfx.wav', sfx)
# ---------- mix: music sits low under speech and rises in the gaps
act = np.repeat(r > r.max() * .06, fr).astype(float); act = np.pad(act, (0, N - len(act))); k = np.hanning(int(.5 * SR)); k /= k.sum(); m = len(k); F = 1 << int(np.ceil(np.log2(N + m)))
act = np.clip(np.fft.irfft(np.fft.rfft(act, F) * np.fft.rfft(k, F), F)[m // 2:m // 2 + N] * 1.6, 0, 1)
mr = np.sqrt((mus ** 2).mean()); lvl = vr / mr * 10 ** ((-10 - 7 * act) / 20)
mix = voice[:, None] + sfx[:, None] + mus * lvl[:, None]; save(f'{B}/mix_raw.wav', mix / np.abs(mix).max() * .9)
flt = 'acompressor=threshold=-20dB:ratio=2:attack=12:release=160:makeup=1'
j = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{B}/mix_raw.wav', '-af', flt + ',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; q = json.loads(j[j.rindex('{'):j.rindex('}') + 1])
gain = -14 - float(q['input_i']); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{B}/mix_raw.wav', '-af', f'{flt},volume={gain:.2f}dB,alimiter=limit=0.82:level=false:attack=4:release=60', '-ar', '48000', f'{B}/mix.wav'], check=True)
print('voice rms %.4f, music under voice -17 dB, in gaps -10 dB, gain %.1f dB' % (vr, gain))
