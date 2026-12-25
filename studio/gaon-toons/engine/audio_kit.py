# Procedural instruments and helpers shared by the stories. The importing script gets the build folder from sys.argv[1].
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000; B = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.join(HERE, '../../ricks-clips/code/public/sfx')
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
