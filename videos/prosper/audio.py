# Original procedural music (90 BPM, A - C#m - F#m, same tempo/key/chord grid as the faint bed in the source audio, so they never clash)
# + sound effects + voice -> mix. usage: audio.py <source.mp4> <sfx_dir> <out.wav>
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt, resample_poly
import scipy.io.wavfile as WV
SR = 48000; B = 60 / 90; DUR = 40.0; N = int(SR * DUR); rng = np.random.default_rng(4); T = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
flt = lambda x, f, k='low', o=2: sosfilt(butter(o, f, k, fs=SR, output='sos'), x, axis=0)
def put(bus, s, t, g=1., pan=0.):
    i = int(t * SR); s = s[:max(0, N - i)]
    if s.ndim == 1: s = np.stack([s * np.cos((pan + 1) * np.pi / 4), s * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    bus[i:i + len(s)] += s * g
def chord(b):                                   # beat -> (chord tones, bass)
    q = (b - 3) % 16
    return ([57, 61, 64, 68, 71], 33) if q < 8 else ([56, 59, 61, 64, 68], 37) if q < 12 else ([57, 61, 64, 66, 68], 30)
tt = lambda d: np.arange(int(SR * d)) / SR
def keys(m, d):                                 # soft electric piano
    t = tt(d); f = hz(m); return np.sin(2 * np.pi * f * t + .9 * np.exp(-t * 5) * np.sin(2 * np.pi * 2 * f * t)) * np.minimum(1, t / .012) * np.exp(-t * 1.1) * np.minimum(1, (d - t) / .12)
def pluck(m, d=.7):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .16 * np.sin(6 * np.pi * f * t) * np.exp(-t * 16)) * np.minimum(1, t / .003) * np.exp(-t * 7)
def kick(): t = tt(.32); return np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11) + .25 * np.exp(-t * 400) * rng.standard_normal(len(t))
def clap():
    t = tt(.26); n = rng.standard_normal(len(t)); e = np.exp(-t * 24) + sum(np.exp(-np.abs(t - x) * 420) for x in (.0, .011, .022)); return flt(flt(n * e, 900, 'high'), 7500)
def hat(d=28): t = tt(.14); return flt(rng.standard_normal(len(t)), 7500, 'high') * np.exp(-t * d)
pad, arp, bas, drm, fx = (np.zeros((N, 2)) for _ in range(5))
HIT, GRV, END, CARD = 17, 19, 50, 55            # beats: tour cut, groove, talk again, end card
b = 0
while b < 60:                                   # pads: one long chord per harmonic change
    q = (b - 3) % 16; nxt = b + (8 - q if q < 8 else 12 - q if q < 12 else 16 - q); nxt = min(nxt, 60); m, r = chord(b)
    for s0 in range(b, nxt, 4):
        d = (min(s0 + 4, nxt) - s0) * B + .25
        for i, x in enumerate(m): put(pad, keys(x, d), s0 * B + i * .012, .16, (-.5, .4, -.2, .5, 0)[i])
        t = tt(d)
        for i, x in enumerate(m[:4]):
            for det in (-.06, .07): put(pad, np.sin(2 * np.pi * hz(x + det) * t) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .25), s0 * B, .035, det * 9)
    b = nxt
for e in range(0, 60 * 2):                      # eighth-note plucks
    bt = e / 2; m, r = chord(int(bt)); full = GRV <= bt < END
    if bt >= CARD + 2: break
    x = m[[0, 2, 4, 1, 3, 2, 4, 3][e % 8] % len(m)] + 12; g = .12 if full else .055
    for k in range(3): put(arp, pluck(x), bt * B + k * B * .75, g * .42 ** k, .55 * (-1) ** (e + k))
for bt in range(60):
    m, r = chord(bt); full = GRV <= bt < END
    if full:
        for o, l in ((0, .55), (.75, .22), (1.5, .4)) if (bt - 3) % 2 == 0 else ():
            t = tt(l * B * 1.5); f = hz(r + 12 if r < 32 else r); put(bas, np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t / .008) * np.minimum(1, (t[-1] - t) / .05), (bt + o) * B, .36)
        q = (bt - 3) % 4
        if q in (0, 2): put(drm, kick(), bt * B, .8)
        if q == 2: put(drm, kick(), (bt - .25) * B, .45)
        if q == 1 : put(drm, kick(), (bt + .5) * B, .5)
        if q in (1, 3): put(drm, clap(), bt * B, .22)
        for k in range(4): put(drm, hat(20 if k == 2 else 42), (bt + k / 4 + (.03 if k % 2 else 0)) * B, (.10, .045, .13, .05)[k], .3)
    elif bt < HIT and bt >= 3 or END < bt < CARD:   # light pulse under the voice
        if (bt - 3) % 2 == 0: put(drm, kick(), bt * B, .34)
        put(drm, hat(40), (bt + .5) * B, .05, .3)
        if (bt - 3) % 4 == 0: t = tt(2 * B); put(bas, np.sin(2 * np.pi * hz(r + 12 if r < 32 else r) * t) * np.minimum(1, t / .02) * np.minimum(1, (t[-1] - t) / .2), bt * B, .2)
for k in range(8): put(drm, clap(), (GRV - 1 + k / 8) * B, .03 + .016 * k)   # small fill into the groove
def riser(d): t = tt(d); n = rng.standard_normal(len(t)); return (flt(n, 2500, 'high') * .5 + flt(n, 600, 'high') * .3) * (t / d) ** 2.6
def boom(): t = tt(2.2); return np.sin(2 * np.pi * (38 * t + 7 * (1 - np.exp(-t * 14)))) * np.exp(-t * 2.4)
for bt, d in ((HIT, 2 * B), (END, 3 * B)): put(fx, riser(d), bt * B - d, .13)
for bt, g in ((HIT, .55), (GRV, .5), (END, .3), (CARD, .6)): put(fx, boom(), bt * B, g)
for bt in (GRV, 35, CARD): t = tt(2.6); put(fx, flt(rng.standard_normal(len(t)), 5000, 'high') * np.exp(-t * 2.6), bt * B, .07)
for i, x in enumerate((69, 73, 76, 80, 83, 88)): put(arp, pluck(x, 2.2), (CARD + i * .25) * B, .12, (-1) ** i * .5)
kick_t = [bt * B for bt in range(GRV, END) if (bt - 3) % 2 == 0]; sc = np.ones(N)
for k in kick_t: i = int(k * SR); e = np.arange(int(.3 * SR)) / SR; sc[i:i + len(e)] *= 1 - .45 * np.exp(-e * 11)
wet = (pad * .9 + arp); ir = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 4.2)[:, None]; ir = flt(flt(ir, 5500), 250, 'high')
from scipy.signal import fftconvolve
rev = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1); rev *= .22 * np.sqrt((wet ** 2).mean() / (rev ** 2).mean()) * 1.6
bas = flt(np.tanh(bas * 3.2) / 3.2, 60, 'high') * .55      # harmonics so the bass line survives phone speakers
music = (flt(pad, 6500) * 1.25 + arp * 2.3 + rev * 1.7) * sc[:, None] + bas * sc[:, None] + flt(drm, 38, 'high') * .62 + flt(drm, 3000, 'high') * .9 + fx * .75
music *= np.minimum(1, (DUR - T) / 1.6)[:, None]
# ---- voice: source audio, gain only, untouched timing; second part moves by one whole music cycle (16 beats) ----
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
src = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float); v = np.zeros((N, 2))
def arms(x, th=.05): m = np.abs(x).max(1); w = SR // 50; r = np.sqrt((x[:len(x) // w * w] ** 2).mean(1).reshape(-1, w).mean(1)); return np.sqrt((r[r > r.max() * th] ** 2).mean())
def part(a, b, t0, fi, fo):
    s = src[int(a * SR):int(b * SR)].copy(); n = len(s); e = np.minimum(1, np.arange(n) / (fi * SR)) * np.minimum(1, (n - np.arange(n)) / (fo * SR)); i = int(round(t0 * SR)); v[i:i + n] += s * e[:, None]
part(0, 11.56, 0, .004, .18); part(43.60, 47.70, 43.60 - 16 * B, .05, .25)
c = int(30 * SR); v[c:] *= arms(v[:c], .15) / arms(v[c:], .15)      # the closing line was recorded ~4 dB quieter
v *= 10 ** (-17 / 20) / arms(v, .15); V = arms(v, .15)
# ---- duck the music under speech ----
w = int(.02 * SR); env = np.repeat(np.sqrt((v[:N // w * w] ** 2).mean(1).reshape(-1, w).mean(1)), w); env = np.pad(env, (0, N - len(env))); act = (env > V * .12).astype(float)
k = int(.35 * SR); act = np.convolve(act, np.ones(k) / k, 'same').clip(0, .5) * 2
music *= 10 ** (-17.5 / 20) / arms(music[int(19 * B * SR):int(50 * B * SR)]); mus = music * (10 ** (-(17 * act) / 20))[:, None]
# ---- sfx: each cue at 30 % of the voice's active RMS, on the exact frame of its action ----
CUES = [('whoosh_soft', 340 - 4), ('whoosh', 560 - 4), ('whoosh_soft', 660 - 4), ('whoosh', 720 - 4), ('whoosh_soft', 800 - 4), ('whoosh', 900 - 4), ('whoosh_soft', 1000 - 4),
        ('thud', 48), ('shutter', 101), ('shutter', 107), ('shutter', 113), ('pop_soft', 138), ('pop_soft', 169), ('slide', 217), ('ding', 294),
        ('click', 1087), ('pop', 1121), ('pop', 1141), ('chime_up', 1161)]
fxs = np.zeros((N, 2))
for name, n in CUES:
    sr, s = WV.read(f'{sys.argv[2]}/{name}.wav'); s = s / 32768.; s = s if s.ndim == 1 else s.mean(1); s = resample_poly(s, SR, sr)
    s = np.stack([s, s], 1); put(fxs, s * .30 * V / arms(s), n / 30)
mix = v + mus + fxs
def lim(x, c=.84):                              # look-ahead limiter
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    g = np.minimum(1, c / np.maximum(maximum_filter1d(np.abs(x).max(1), 480), 1e-9)); return x * uniform_filter1d(g, 480)[:, None]
mix = lim(mix * 10 ** (float(sys.argv[4]) / 20 if len(sys.argv) > 4 else 0)); WV.write(sys.argv[3], SR, (mix * 32767).astype(np.int16))
for n, x in (('v', v), ('m', mus), ('fx', fxs)): WV.write(sys.argv[3].replace('.wav', f'_{n}.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
q = mus[int(13 * SR):int(33 * SR)].mean(1); print('bands dB', [round(20 * np.log10(np.sqrt((flt(q, (a, b), 'band') ** 2).mean())), 1) for a, b in ((30, 120), (120, 400), (400, 2000), (2000, 6000), (6000, 14000))])
s = slice(0, int(11.3 * SR)); print('voice', 20 * np.log10(V), 'music under voice', 20 * np.log10(np.sqrt((mus[s] ** 2).mean())), 'tour', 20 * np.log10(np.sqrt((mus[int(13 * SR):int(33 * SR)] ** 2).mean())))
