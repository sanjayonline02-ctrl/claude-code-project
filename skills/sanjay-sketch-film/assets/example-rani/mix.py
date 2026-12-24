"""Voice (one take, uncut), score and sound effects -> out/mix.wav. Picture times come from timeline.json."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.ndimage import uniform_filter1d, maximum_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; TL = json.load(open(f'{HERE}/timeline.json')); H, D = TL['hits'], TL['dur']; N = int(D * SR); rng = np.random.default_rng(4); os.makedirs(f'{HERE}/out', exist_ok=True)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{HERE}/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0); lp = lambda x, f: flt(x, f, 'low'); hp = lambda x, f: flt(x, f, 'high')
db = lambda v: 10 ** (v / 20); norm = lambda x, p=1.: x * p / (np.abs(x).max() + 1e-9)
def line(pts): t = np.arange(N) / SR; return db(np.interp(t, *zip(*pts)))[:, None]
def put(buf, x, t, g=0., pan=0., fi=.004, fo=.03): x = x.copy(); a, b = int(fi * SR), int(fo * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; i = int(t * SR); s = max(0, -i); i = max(0, i); n = min(len(x) - s, N - i); n > 0 and buf.__setitem__(slice(i, i + n), buf[i:i + n] + x[s:s + n] * db(g) * np.array([1 - max(0, pan) * .7, 1 + min(0, pan) * .7]))
def slow(x, k): n = int(len(x) * k); u = np.linspace(0, len(x) - 1, n); return np.stack([np.interp(u, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)      # deeper and longer
FX = {k: norm(load(f'audio/{k}.mp3')) for k in 'cannon wall gallop neigh draw clash battle pencil stamp cheer bell night whoosh'.split()}; cut = lambda k, a, b: FX[k][int(a * SR):int(b * SR)]
ir = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-np.arange(int(1.6 * SR)) / SR / .38)[:, None]; ir = lp(hp(ir, 250), 5200); ir /= np.sqrt((ir ** 2).sum(0)); room = lambda x, m: x + m * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)

# voice
v = load('voice/rani_vo.mp3').mean(1); v = hp(v[:, None], 75)[:, 0]; lev = np.sqrt(uniform_filter1d(v ** 2, int(.4 * SR))) + 1e-4; v *= np.clip((.12 / np.maximum(lev, .02)) ** .45, .6, 2.0); v *= .13 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); vo = np.zeros((N, 2)); put(vo, np.stack([v, v], 1), TL['voice_at']); vo = room(vo, .035)
on = uniform_filter1d((maximum_filter1d(np.abs(vo[:, 0]), int(.14 * SR)) > .02).astype(float), int(.18 * SR))[:, None]; duck = lambda d: 10 ** (-d * on / 20)

# score: one repeated bar before the end moves the last chord to the title; at the Rani's death everything stops but a lone sarangi
m0 = load('audio/music.mp3'); X = lambda t: int(t * SR); LAST, BAR, C = 42.46, 1.85, 40.59                        # last chord, length of the repeating figure, a strong beat to jump at
shift = H['title'] - LAST - BAR; f = X(.012); u = np.linspace(0, 1, f)[:, None]; a, i, k = X(35.2), X(C), X(BAR)               # the silence hides the first shift
late = np.concatenate([m0[a - X(shift):i - f], m0[i - f:i] * (1 - u) + m0[i - k - f:i - k] * u, m0[i - k:]]); m = np.concatenate([m0[:a], late])[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0)))
s = int(34.32 * SR); tail = np.zeros((N, 2)); tail[s - int(.35 * SR):s] = m[s - int(.35 * SR):s]; tail = room(tail, 1.) - tail
g = line([(0, 15), (3, 13), (4.7, 9), (4.95, 0), (13.6, 0), (15, -1), (16.4, 0), (18.6, 3), (19, -1), (23.4, -2), (23.6, -6), (25.4, -4), (26.3, 0), (30.7, .5), (32.2, 0), (34.31, 0), (34.33, -80), (35.85, -80), (36.0, -13), (38, -9), (40.7, -7), (41, -8), (42.1, -2), (43.2, 1), (45, 2), (47.8, 6)]); mus = m * g + tail * .5
put(mus, lp(m0[int(.6 * SR):int(3.4 * SR)], 7000), 34.0 + .42, 20, 0, .3, .9)

# effects
A, B, amb = (np.zeros((N, 2)) for _ in range(3)); wh = lambda t, g=-13, p=0, k=1.: put(A, slow(FX['whoosh'], k) if k != 1 else FX['whoosh'], t - .58 * k, g, p)
pen = norm(hp(FX['pencil'], 300)); [put(A, pen[int(a * SR):int((a + d) * SR)], t, g, p, .05, .15) for t, a, d, g, p in [(0, 1.5, 1.4, -17, 0), (13.85, 4.2, .9, -21, 0), (24.0 - .5, 5, .8, -24, .2), (36.0, 2.2, .8, -22, -.2), (38.85, 1.6, .5, -13, -.2), (39.33, 4.2, .55, -12, .1), (39.85, 5.2, .45, -13, -.2), (40.18, 2.1, .5, -14, .1), (42.1, 4, 1.2, -15, 0), (43.0, 1.5, 1.2, -18, .3)]]
sub = lambda k, d=1.8: lp(slow(FX[k], d), 160)
wh(3.95, -11, .4); put(A, FX['stamp'], H['grab'] - .36, -13); put(A, sub('stamp'), H['grab'] - .5, -8); wh(4.72, -10, .3)
for t in (4.98, 8.76, 11.78, 35.96): wh(t, -14)
put(A, FX['stamp'], H['date'] - .36, -11); put(B, sub('cannon', 1.4), H['date'], -11); put(A, FX['bell'], 7.45, -13); [put(A, hp(cut('whoosh', .4, .8), 900), H['out'] + d, -22, p, .02, .2) for d, p in ((0, -.5), (.15, .5))]
wh(10.1, -17, .5); put(A, FX['stamp'], H['no'] - .36, -3.5); put(B, sub('wall'), H['no'] - .3, -9); put(A, FX['stamp'], H['kabza'] - .36, -1.5); put(B, sub('cannon', 1.5), H['kabza'], -4); put(amb, cut('battle', 0, 2.2), 11.8, -25, 0, .4, .6)
put(A, FX['draw'], H['roar'] - .3, -4.5, -.3); put(B, sub('cannon', 1.7), H['roar'], -1.5); put(A, FX['cannon'], H['roar'], -9); wh(H['roar'], -12, 0, 1.3); put(B, sub('stamp'), 17.24 - .6, -7); put(B, sub('stamp'), 17.7 - .6, -7)
for i, t in enumerate(H['cells']): put(A, hp(cut('stamp', .33, .6), 700), t, -12, -.4 + .2 * i); put(B, sub('stamp'), t - .6, -12)
put(amb, FX['battle'], 18.95, -14, 0, .3, .1); amb[int(23.42 * SR):] *= 0
for i, t in enumerate(H['fire']): put(A, slow(FX['cannon'], [1, 1.12, .94, 1.05][i])[:int(3 * SR)], t - .03, [-3.5, -5, -4, -3][i], [-.5, .4, -.4, .1][i], .002, 1.2); put(A, cut('wall', .3, 3), t + .1, [-9, -8, -8, -6][i], [-.3, .3, .1, -.1][i], .01, .8)
A[int(23.45 * SR):int(24.6 * SR)] *= np.linspace(.45, 0, int(24.6 * SR) - int(23.45 * SR))[:, None] ** 1.5; put(A, pen[int(5 * SR):int(5.7 * SR)], 23.5, -24)
nt = norm(np.concatenate([FX['night']] * 2)); put(amb, nt[:int(3.2 * SR)], 23.4, -17, 0, .2, .3); put(A, FX['neigh'], H['rear'] - .32, -10, .2); wh(H['rear'] + .3, -17, 0, 1.2)
gal = FX['gallop']; put(A, gal[int(1.75 * SR):int(6 * SR)], 26.3, -5, 0, .05, 2.6); [put(A, cut('wall', .34, 2.6), t - .05, g, p, .003, .9) for t, g, p in ((H['smash'], -3.5, -.2), (27.45, -6, .4))]; put(B, sub('wall'), H['smash'] - .7, -4); wh(26.75, -10, -.4); wh(27.7, -12, .6)
wh(28.36, -15, 0, 1.3); put(amb, nt[:int(2.6 * SR)], 28.3, -24, 0, .3, .3); [put(A, hp(cut('stamp', .33, .7), 300), t, -10) for t in (28.45, 29.42, 30.5)]; wh(29.4, -19, .3, 1.3)
put(A, sub('cannon', 1.3), 30.8, -5); put(amb, FX['cheer'], 30.6, -8.5, 0, .35, .1); amb[int(32.2 * SR):int(32.6 * SR)] *= np.linspace(1, 0, int(32.6 * SR) - int(32.2 * SR))[:, None]; amb[int(32.6 * SR):] *= 0; wh(H['flag'], -13, 0, 1.2); put(A, FX['stamp'], H['flag'] - .36, -12)
put(amb, cut('battle', 2, 4.3), 32.25, -13, 0, .2, .05); [put(A, cut('clash', a, a + .62), t - .04, g, p, .004, .25) for t, a, g, p in zip(H['clash'], (.18, .9, 1.72, 2.54), (-7, -4, -5, -3), (-.2, .2, -.1, .1))]; put(A, gal[int(3 * SR):int(5 * SR)], 32.3, -15, 0, .1, .4); A[int(34.36 * SR):int(34.4 * SR)] *= 0
put(A, room(np.pad(cut('stamp', .33, .9), ((0, SR), (0, 0))), .8), H['plant'], -11); put(A, cut('draw', .8, 3.5), H['plant'] + .02, -17, -.3, .01, 1.5); put(A, FX['bell'], H['plant'] + .25, -10, 0, .01, 3); put(amb, lp(nt[:int(1.9 * SR)], 900), 34.4, -13, 0, .4, .4)
wh(37.6, -20, .4, 1.6); wh(42.15, -14, -.3, 1.3); put(A, FX['neigh'], 42.35, -17, .1); wh(43.6, -15, .4, 1.5); wh(44.8, -11, 0, 1.3); put(B, sub('cannon', 1.7), H['title'], -4); put(A, FX['bell'], H['title'] - .2, -6, 0, .01, .5); put(A, FX['stamp'], H['title'] - .36, -13); put(amb, cut('cheer', 1, 5), 43.6, -21, 0, 1., 1.2)
A = room(A, .12)

# balance
parts = dict(voice=vo, music=mus * duck(7.5) * db(-.5), fx=A * duck(3) * db(-1.5), low=B * duck(1.5) * db(-2), amb=amb * duck(3) * db(-2)); mix = sum(parts.values()); mix = hp(mix, 28); r = int(.75 * SR); mix[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.3
def limit(x, c): p = maximum_filter1d(np.abs(x).max(1), int(.006 * SR)); q = np.minimum(1, c / np.maximum(p, 1e-6)); from_ = uniform_filter1d(np.minimum.reduce([q, maximum_filter1d(-q, int(.05 * SR)) * -1]), int(.006 * SR)); return x * from_[:, None]
def lufs(x): sf.write(f'{HERE}/out/_t.wav', x.astype('float32'), SR, subtype='FLOAT'); o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{HERE}/out/_t.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1]; os.remove(f'{HERE}/out/_t.wav'); return float(o.split('I:')[1].split()[0]), float(o.split('Peak:')[1].split()[0])
g = 1.
for _ in range(3): y = limit(np.tanh(mix * g * .9) / .9, .80); a, p = lufs(y); g *= db(-14 - a)
y = limit(np.tanh(mix * g * .9) / .9, .80); print('LUFS, true peak', lufs(y)); sf.write(f'{HERE}/out/mix.wav', y.astype('float32'), SR)
q = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-6); print(f'{"":9s} total', *(f'{k:>6}' for k in parts))
for k, (a, b) in TL['shots'].items(): print(f'{k:9s}', *(f'{q(x, a, b):6.1f}' for x in [y] + [w * g for w in parts.values()]))
