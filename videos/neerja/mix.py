"""Score, foley, ambience and the user's voice recording (uncut) -> out/mix.wav. Every time comes from timeline.json."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB); os.chdir(LIB)
import subprocess, numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, norm, brown, t_, compress, limit
from scipy.ndimage import uniform_filter1d, maximum_filter1d
TL = json.load(open(f'{HERE}/timeline.json')); D = TL['dur']; N = int(D * SR); sh, H = TL['shots'], TL['hits']
R = np.random.default_rng(7); S.seed(5); music, foley, amb, vo = (np.zeros((N, 2)) for _ in range(4))
noise = lambda d: R.standard_normal(int(round(d * SR)))
def env(n, a, r): x = np.ones(n); a, r = int(a * SR), int(r * SR); x[:a] = np.linspace(0, 1, a) ** 1.5; x[n - r:] *= np.linspace(1, 0, r) ** 1.5; return x
def cut(buf, a, b=None, fade=.03): i, f = int(a * SR), int(fade * SR); buf[i - f:i] *= np.linspace(1, 0, f)[:, None]; buf[i:None if b is None else int(b * SR)] = 0

# ---------- voice: the recording as it is, only levelled
os.makedirs(f'{HERE}/out', exist_ok=True); w = f'{HERE}/out/voice.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{HERE}/voice/neerja_vo.mp3', '-ac', '1', '-ar', str(SR), w], check=True)
a, _ = sf.read(w); a = hp(a, 60); a = norm(a, .9); lev = np.sqrt(uniform_filter1d(a ** 2, int(.35 * SR))) + 1e-4       # gentle riding so the soft line ends stay audible
a = a * np.clip((.13 / np.maximum(lev, .03)) ** .4, .6, 1.8); a = compress(norm(a, .9), .2, 2.4); r = a[np.abs(a) > .03]; a *= .125 / np.sqrt((r ** 2).mean()); add(vo, a, TL['voice_at'], 1, 0)
venv = uniform_filter1d((maximum_filter1d(np.abs(vo).sum(1), int(.12 * SR)) > .015).astype(float), int(.16 * SR)); vo = S.room(vo.astype(np.float32), size=.15, mix=.05)

# ---------- score (75 bpm, beat .8 s): a five-note phrase breaks off with the flame and finds its last note when the flame returns
def st(t, inst, p, d, v, pan=0, att=.25, rel=.5, g=.5): add(music, S.note(inst, p, d, vel=v, attack=att, release=rel), t, g, pan)
def hit(t, inst, n=None, v=.6, g=.5, pan=0): add(music, S.hit(inst, n, vel=v), t, g, pan)
def bell(t, p, v=.5, pan=0): st(t, 'glockenspiel', p, 1.6, v, pan, 0, .6, .12); st(t, 'harp', p, 2.4, v, -pan, 0, .8, .5)
for i, p in enumerate(['A4', 'D5', 'F5', 'E5', 'C#5']): bell(.4 + i * .8, p, .55 - .03 * i, .15)
st(.2, 'violas', 'D3', 4.3, .3, -.2, 1.0, .1, .2); st(1.9, 'violas', 'A3', 2.6, .3, .2, .8, .1, .18); cut(music, H['snuff'] + .02, fade=.05)
st(4.8, 'contrabass', 'D2', 3.9, .45, 0, .9, .5, .34); st(4.8, 'cellos', 'A2', 3.9, .4, .2, 1.1, .5, .3); st(6.4, 'violas', 'E4', 2.2, .3, -.3, .9, .4, .18)
for t, p in [(5.2, 'D3'), (6.8, 'A3'), (7.6, 'C4')]: st(t, 'harp', p, 2.4, .45, -.2, 0, .8, .4)
for i in range(20): st(8.4 + i * .4, 'cellos_pizz', ['D2', 'D2', 'Eb2', 'D2'][i % 4] if i < 14 else 'D2', .4, .5 + .02 * min(i, 7), .1, 0, .2, .5 if i < 14 or i % 2 == 0 else .2)
st(8.4, 'contrabass', 'D2', 2.8, .55, 0, .3, .3, .3); st(9.2, 'cellos', 'Ab2', 2.0, .5, .2, .8, .2, .24); hit(8.4, 'bass_drum', None, .5, .5); hit(10.4, 'bass_drum', None, .7, .6)
st(11.2, 'violins_trem', 'A5', 2.5, .25, -.35, .8, .3, .12); st(11.2, 'violins_trem', 'Bb5', 2.5, .2, .35, 1.4, .3, .09); st(11.2, 'contrabass', 'D2', 5.2, .4, 0, .4, .5, .24)
for i, (p, d) in enumerate([('A3', .8), ('D4', .8), ('F4', .8), ('E4', .8)]): st(13.6 + i * .7, 'violas', p, d + .15, .5, -.15, .12, .3, .32)
st(13.6, 'cellos', 'D3', 2.8, .35, .2, .5, .3, .22)
for t, p in [(16.4, 'D3'), (16.8, 'C3'), (17.2, 'Bb2'), (17.6, 'A2')]: st(t, 'cellos', p, .5, .5, .15, .06, .2, .34)
st(16.4, 'contrabass', 'D2', 1.6, .5, 0, .3, .05, .3); st(16.8, 'violins_trem', 'A4', 1.25, .4, -.3, .9, .03, .16); cut(music, H['shot1'], 19.15)
for (t, p, q, c) in zip(TL['people'], ['D4', 'F4', 'A4', 'C5'], ['D5', 'F5', 'A5', 'C6'], ['D3', 'F3', 'A3', 'C4']): bell(t + .05, q, .6, .2); st(t - .1, 'violas', p, .75 if p != 'C5' else 1.05, .55, -.2, .1, .3, .34); st(t - .1, 'cellos', c, .75 if p != 'C5' else 1.05, .5, .2, .12, .3, .3)
st(19.2, 'contrabass', 'D2', 3.0, .4, 0, .5, .3, .24); cut(music, 22.45, 24.75, .35)
for (i, p, pan) in [('contrabass', 'D2', 0), ('cellos', 'A2', .3), ('cellos', 'F#3', .15), ('violas', 'D4', -.2)]: st(24.8, i, p, 2.9, .42, pan, .9, .5, .24)
for i, p in enumerate(['A4', 'D5', 'F#5', 'E5', 'C#5']): bell(25.6 + i * .4, p, .55 + .03 * i, .15)
f = H['relight']; bell(f, 'D5', .8); bell(f + .01, 'D4', .7)
for (i, p, pan) in [('contrabass', 'D2', 0), ('cellos', 'D3', .3), ('cellos', 'A3', .1), ('violas', 'F#4', -.2), ('violins', 'A4', -.35), ('violins', 'D5', .35)]: st(f - .04, i, p, 2.9, .5, pan, .16, .7, .2)
for t, p in [(28.4, 'A4'), (28.8, 'F#5'), (29.2, 'D5')]: bell(t, p, .4, -.2)
music = S.room(music.astype(np.float32), size=.55, mix=.2); cut(music, H['snuff'] + .28, 4.78, .2); cut(music, H['shot1'] + .5, 19.0, .45); cut(music, 23.0, 24.7, .5)

# ---------- foley
def crack(v=1., d=.5): t = t_(d); return norm(lp(noise(d), 1500) * np.exp(-t / .018) + np.sin(2 * np.pi * 88 * t * (1 - .6 * t)) * np.exp(-t / .06) * 1.3 + lp(noise(d), 420) * np.exp(-t / .11) * .8) * v
def metal(v=1., f0=310): t = t_(.5); return norm(sum(a * np.sin(2 * np.pi * f0 * k * t + R.random() * 6) * np.exp(-t / q) for k, a, q in [(1, 1, .07), (1.63, .6, .05), (2.9, .4, .035), (4.7, .25, .02)]) + lp(noise(.5), 900) * np.exp(-t / .02) * 1.1) * v
def soft(v=1., d=.2, f=500): t = t_(d); return norm(lp(noise(d), f) * np.exp(-t / .035)) * v
def swish(d, lo, hi_, up=.4): n = int(d * SR); u = np.arange(n) / n; return norm(bp(noise(d), lo, hi_)[:n] * np.where(u < up, u / up, (1 - u) / (1 - up)) ** 1.4)
def tick(fq): t = t_(.12); return norm(np.sin(2 * np.pi * fq * t) * np.exp(-t / .018) + hp(noise(.12), 2500) * np.exp(-t / .003) * .7)
for _ in range(34): t = t_(.03); add(foley, norm(hp(noise(.03), 1800) * np.exp(-t / .003)), .1 + R.random() * 4.1, .035 * R.uniform(.3, 1), R.uniform(-.3, .3))          # wick crackle
add(foley, swish(.34, 300, 2400, .35), H['snuff'] - .16, .3, 0); x = hp(noise(.5), 2500) * np.exp(-t_(.5) / .12); add(foley, norm(x), H['snuff'] + .06, .05)
for i, e in enumerate(TL['steps']):                       # boots on the metal stairs, each man his own rhythm
    for k in range(9): at = e - .02 - k * .2; at > 8.4 and add(foley, metal(1, 270 + 40 * i + R.uniform(-15, 15)), at, .30 * (.92 ** k), [-.35, .3, -.15, .2][i])
    add(foley, soft(1, .25, 380), e, .25, 0)
add(foley, tick(1900), 11.22, .16, .3); add(foley, swish(.5, 200, 900), 11.5, .07, .4); add(foley, swish(.6, 200, 900), 12.4, .06, .4)
for q in TL['slides']: add(foley, swish(.45, 700, 5200, .7), q - .16, .22, .15); add(foley, soft(1, .15, 1500), q + .28, .2, .1); add(foley, swish(.4, 250, 1300), q + .45, .08, .1)
for k in range(5): add(foley, soft(1, .22, 300), 15.05 + k * .26, .12 + .16 * np.exp(-((k - 2) / 1.2) ** 2), -.7 + k * .35)                                                      # someone walks past
add(foley, soft(1, .3, 700), TL['cushion'], .42, .1); add(foley, swish(.35, 250, 1500, .8), TL['cushion'] - .34, .08, .2)
for k in range(17): add(foley, tick(950 - k * 26), H['out0'] + (H['out1'] - H['out0']) * k / 16, .07, .6 - k * .07)
for h_, g, p in [('shot1', .95, .05), ('shot2', .8, .3), ('shot3', .95, -.1)]: add(foley, crack(), H[h_], g, p)
x = lp(noise(1.0), 500) * np.exp(-t_(1.0) / .3); add(foley, norm(x), H['shot3'] + .02, .16)
for i, q in enumerate(TL['people']): add(foley, soft(1, .2, 900), q - .1, .14, -.1); add(foley, swish(.95, 500, 3200, .75), q + .04, .2, .1 + .1 * i); add(foley, soft(1, .25, 420), q + .97, .3, .45); [add(foley, soft(1, .14, 600), q + 1.12 + k * .16, .12, .6 + k * .1) for k in range(2)]
for k in range(6): add(foley, swish(R.uniform(.2, .4), 250, 1500, .5), 22.7 + k * .33, .035 * R.uniform(.6, 1), R.uniform(-.2, .3))                                                       # the scarf, alone
sc = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5, 1480, 1760, 1975.5]
for k in range(46): u = (k / 45) ** .75; at = 25.12 + u * 2.35 + R.uniform(-.02, .02); fq = sc[min(9, int(u * 7 + R.random() * 3))]; t = t_(.35); add(foley, np.sin(2 * np.pi * fq * 2 * t) * np.exp(-t / .07), at, .026, R.uniform(-.8, .8))
add(foley, swish(.4, 400, 3000, .3), f - .05, .2, 0)

# ---------- ambience
def bed(a, b, g, lo, hi_, fi=.3, fo=.3, seed=0): n = int((b - a) * SR); w = np.stack([bp(noise(b - a), lo, hi_) for _ in range(2)], 1)[:n]; t = np.arange(n) / SR; w = w / np.abs(w).max() * ((.8 + .2 * np.sin(2 * np.pi * .3 * t + seed)) * env(n, fi, fo))[:, None]; i = int(a * SR); n = min(n, N - i); amb[i:i + n] += w[:n] * g
bed(0, 4.45, .05, 120, 500, .05, .05); bed(4.7, 8.6, .16, 150, 900, .3, .3, 1); bed(8.3, 11.25, .13, 120, 700, .2, .1, 2); bed(11.2, 17.5, .10, 180, 620, .1, .8, 3); bed(17.4, 19.3, .035, 150, 500, .4, .2); bed(19.1, 22.6, .10, 200, 1100, .2, .5, 4); bed(22.4, 24.8, .022, 180, 700, .2, .4); bed(24.8, D, .07, 200, 1400, .8, 1.2, 5)
def tone(a, b, f0, f1, g, fi, fo): n = int((b - a) * SR); u = np.arange(n) / n; ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * u ** 1.4) / SR; add(amb, (np.sin(ph) + .4 * np.sin(2.01 * ph) + .2 * np.sin(3.02 * ph)) * env(n, fi, fo), a, g, 0)
tone(4.7, 11.2, 392, 392, .010, 1.0, .1); tone(11.2, 16.8, 118, 118, .022, .2, .05); tone(16.8, 17.9, 118, 38, .03, .02, .3); tone(16.8, 17.8, 620, 90, .008, .02, .3)          # turbine; cabin power, then it dies

# ---------- balance
duck = lambda db: (10 ** (-db * venv / 20))[:, None]
parts = dict(voice=vo, music=music * duck(5) * 2.1, foley=foley * duck(4) * .62, amb=amb * duck(3) * .9); mix = sum(parts.values())
e = np.ones(N); r = int(.9 * SR); e[-r:] = np.linspace(1, 0, r) ** 1.4; mix = mix * e[:, None]; g = .055 / np.sqrt((mix ** 2).mean()); mix *= g
for ch in range(2): mix[:, ch] = limit(np.tanh(mix[:, ch] * 1.1) / 1.1, .82)
sf.write(f'{HERE}/out/mix.wav', mix.astype(np.float32), SR); os.remove(w)
rms = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('section     mix ', *(f'{k:>6}' for k in parts))
for k, (a, b) in {**sh, 'gap1': (4.5, 4.75), 'gap2': (24.3, 24.75), 'end': (28.5, 30)}.items(): print(f'{k:10s}', *(f'{rms(x, a, b):6.1f}' for x in [mix] + [v * g for v in parts.values()]))
sp = np.abs(np.fft.rfft(mix.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR); print('low 20-120 vs rest dB', round(10 * np.log10(sp[(fr > 20) & (fr < 120)].sum() / sp[fr >= 120].sum()), 1))
