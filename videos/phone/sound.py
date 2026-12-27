"""Mixes voice, music and effects to the picture. Times are film seconds. See mix.py for how it is used."""
import json, os, subprocess, numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt
SR = 48000; db = lambda v: 10 ** (v / 20)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0)
lp = lambda x, f: flt(x, f, 'low'); hp = lambda x, f: flt(x, f, 'high')
# where the hit sits inside each bundled effect, so fx('stamp', 5.2) is heard at 5.2 exactly. Add new files after running measure.py
ATTACK = dict(cannon=.04, wall=.42, stamp=.36, draw=.2, clash=.22, bell=.2, whoosh=.58, uproot=3.0, leap=.3, shakti=.5, mace=.45, herbs=.9, demon=1.5, army=.9, temple=.02, shake=.46, wring=.67, ignite=.05, fry=.09, pop=.15, fill=.17, ding=.02, wrong=.01, flare=.42, tick=.3, splash=.01, rice=.5, dryer=.09, zap=.01, fan=.02, charge=.02, click=.29, off=.01)
class Mix:
    def __init__(s, here):
        s.here = here; s.TL = json.load(open(f'{here}/timeline.json')); s.H = s.TL.get('hits', {}); s.D = s.TL['dur']; s.N = int(s.D * SR); s.b = {k: np.zeros((s.N, 2)) for k in ('voice', 'music', 'fx', 'low', 'bed')}; s.cache = {}
        r = np.random.default_rng(4); ir = r.standard_normal((int(1.6 * SR), 2)) * np.exp(-np.arange(int(1.6 * SR)) / SR / .38)[:, None]; ir = lp(hp(ir, 250), 5200); s.ir = ir / np.sqrt((ir ** 2).sum(0))
    def load(s, f, peak=None):
        if f not in s.cache: s.cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{s.here}/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
        x = s.cache[f].copy(); return x * peak / (np.abs(x).max() + 1e-9) if peak else x
    def room(s, x, m): return x + m * np.stack([fftconvolve(x[:, c], s.ir[:, c])[:len(x)] for c in (0, 1)], 1)
    def put(s, bus, x, t, g=0., pan=0., fi=.004, fo=.03):
        x = x.copy(); a, b = min(len(x), max(1, int(fi * SR))), min(len(x), max(1, int(fo * SR))); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; i = int(t * SR); k = max(0, -i); i = max(0, i); n = min(len(x) - k, s.N - i)
        if n > 0: s.b[bus][i:i + n] += x[k:k + n] * db(g) * np.array([1 - max(0, pan) * .7, 1 + min(0, pan) * .7])
    def slow(s, x, k): n = int(len(x) * k); u = np.linspace(0, len(x) - 1, n); return np.stack([np.interp(u, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    # ---- voice: one take, only levelled, never cut
    def voice(s, f, t=None):
        v = hp(s.load(f).mean(1)[:, None], 75)[:, 0]; lev = np.sqrt(uniform_filter1d(v ** 2, int(.4 * SR))) + 1e-4; v *= np.clip((.12 / np.maximum(lev, .02)) ** .45, .6, 2.); v *= .13 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); s.put('voice', np.stack([v, v], 1), s.TL.get('voice_at', 0) if t is None else t); s.b['voice'] = s.room(s.b['voice'], .035)
    # ---- music: level = [(film time, dB), ...]; cuts = [(from, to), ...] full stops with a short tail; repeat = (beat inside the file, loop length) plays the loop once more to push the ending later
    def music(s, f, level=((0, 0),), start=0., src=0., cuts=(), repeat=None):
        m = s.load(f)
        if repeat: at, l = int(repeat[0] * SR), int(repeat[1] * SR); q = int(.012 * SR); u = np.linspace(0, 1, q)[:, None]; m = np.concatenate([m[:at - q], m[at - q:at] * (1 - u) + m[at - l - q:at - l] * u, m[at - l:]])
        m = m[int(src * SR):]; L = np.zeros((s.N, 2)); i = int(start * SR); n = min(len(m), s.N - i); L[i:i + n] = m[:n]; t = np.arange(s.N) / SR; g = db(np.interp(t, *zip(*level))); tail = np.zeros_like(L)
        for a, b in cuts: i, k = int(a * SR), int(b * SR); w = np.zeros_like(L); w[max(0, i - int(.35 * SR)):i] = (L * g[:, None])[max(0, i - int(.35 * SR)):i]; tail += (s.room(w, 1.) - w) * .5; r = np.interp(t, [a, a + .01, b, b + .3], [1, 0, 0, 1]); g = g * r
        s.b['music'] += L * g[:, None] + tail
    # ---- effects: the hit lands on t. a, b = use only this part of the file (seconds); k > 1 = slower and deeper
    def fx(s, n, t, g=-8, pan=0., a=0., b=None, k=1., fi=.004, fo=.03, bus='fx', cut=None):
        x = s.load(f'audio/{n}.mp3', 1.); x = x[int(a * SR):int(b * SR) if b else None]; x = hp(x, cut) if cut else x; x = s.slow(x, k) if k != 1 else x; s.put(bus, x, t - max(0, ATTACK.get(n, 0) - a) * k, g, pan, fi, fo)
    # the same hit an octave or so lower under it: gives weight to stamps, cannon, big words
    def low(s, n, t, g=-6, k=1.6): x = lp(s.slow(s.load(f'audio/{n}.mp3', 1.), k), 160); s.put('low', x, t - ATTACK.get(n, 0) * k, g)
    def whoosh(s, t, g=-14, pan=0., k=1.): s.fx('whoosh', t, g, pan, k=k)
    def pencil(s, t0, t1, g=-16, pan=0.): x = hp(s.load('audio/pencil.mp3', 1.), 300); x = x / np.abs(x).max(); d = min(t1 - t0, len(x) / SR - 2.2); s.put('fx', x[int(1.5 * SR):int((1.5 + d) * SR)], t0, g, pan, .05, .15)
    # ---- a background layer from t0 to t1 (looped when the file is shorter)
    def bed(s, n, t0, t1, g=-18, a=0., fi=.4, fo=.5): x = s.load(f'audio/{n}.mp3', 1.)[int(a * SR):]; d = int((t1 - t0) * SR); x = np.concatenate([x] * (d // len(x) + 1))[:d]; s.put('bed', x, t0, g, 0, fi, fo)
    # ---- join: everything ducks under the voice, then -14 LUFS with peaks under -1.5 dB
    def finish(s, music=-.5, fx=-1.5, low=-2., bed=-2., end=.75):
        v = s.b['voice']; on = uniform_filter1d((maximum_filter1d(np.abs(v[:, 0]), int(.14 * SR)) > .02).astype(float), int(.18 * SR))[:, None]; duck = lambda d: 10 ** (-d * on / 20)
        P = dict(voice=v, music=s.b['music'] * duck(7.5) * db(music), fx=s.room(s.b['fx'], .12) * duck(3) * db(fx), low=s.b['low'] * duck(1.5) * db(low), bed=s.b['bed'] * duck(3) * db(bed)); x = hp(sum(P.values()), 28); r = int(end * SR); x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.3
        def limit(y, c): p = maximum_filter1d(np.abs(y).max(1), int(.006 * SR)); q = np.minimum(1, c / np.maximum(p, 1e-6)); q = uniform_filter1d(minimum_filter1d(q, int(.012 * SR)), int(.012 * SR)); return y * q[:, None]
        os.makedirs(f'{s.here}/out', exist_ok=True); W = f'{s.here}/out/mix.wav'
        def lufs(y): wavfile.write(W, SR, y.astype('float32')); o = subprocess.run(['ffmpeg', '-hide_banner', '-i', W, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1]; return float(o.split('I:')[1].split()[0]), float(o.split('Peak:')[1].split()[0])
        g = 1.
        for _ in range(4): y = limit(np.tanh(x * g * .9) / .9, .74); a, p = lufs(y); g *= db(-14 - a) if a > -60 else 1
        y = limit(np.tanh(x * g * .9) / .9, .74); a, p = lufs(y); print(f'out/mix.wav: {a} LUFS, peak {p} dB'); q = lambda z, a, b: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-6); print(f'{"dB":10s} total', *(f'{k:>6}' for k in P))
        for k, (a, b) in s.TL['shots'].items(): print(f'{k:10s}', *(f'{q(z, a, b):6.1f}' for z in [y] + [z * g for z in P.values()]))
