#!/usr/bin/env python3
"""Music by mood, sound effects on the visible actions and the final mix. make_audio.py <build_dir>  -> music.wav sfx.wav mix.wav"""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../engine'))
import audio_kit as K; from audio_kit import *
S = {s['id']: s for s in TL['scenes']}; LN = {l['id']: l for l in TL['lines']}
def b(sc, name=None, o=0): return (S[sc]['beats'][name] if name else S[sc]['t0']) + o
def l(i, o=0, f=0): return LN[i]['t0'] + (LN[i]['t1'] - LN[i]['t0']) * f + o
end = lambda sc, o=0: S[sc]['t1'] + o
# ---------- tunes
JOY = [[(4, .5), (5, .5), (4, .5), (2, .5), (4, 1), (7, 1), (6, .5), (5, .5), (4, .5), (2, .5), (1, 1), (4, 1), (2, .5), (4, .5), (5, .5), (7, .5), (8, 1), (7, 1), (5, .5), (4, .5), (2, .5), (1, .5), (0, 2)], [(0, .5), (2, .5), (4, 1), (4, .5), (5, .5), (4, 1), (7, 1), (5, .5), (4, .5), (2, 2), (1, .5), (2, .5), (4, 1), (2, .5), (1, .5), (0, 1), (-1, .5), (1, .5), (0, 2), (None, 1)], [(7, 1), (8, .5), (7, .5), (5, 1), (4, 1), (5, .5), (4, .5), (2, .5), (4, .5), (5, 2), (4, 1), (5, .5), (4, .5), (2, 1), (1, 1), (2, .5), (1, .5), (-1, .5), (1, .5), (0, 2)]]
FUN = [[(0, .5), (None, .5), (2, .5), (None, .5), (3, .5), (2, .5), (0, 1), (None, 1), (4, .5), (3, .5), (2, .5), (None, .5), (0, 1), (None, 1)], [(4, .5), (4, .5), (None, .5), (5, .5), (4, .5), (2, .5), (None, 1), (3, .5), (3, .5), (None, .5), (4, .5), (3, .5), (1, .5), (0, 1), (None, 1)], [(7, .25), (6, .25), (5, .5), (None, 1), (5, .25), (4, .25), (2, .5), (None, 1), (0, .5), (2, .5), (4, .5), (2, .5), (0, 1), (None, 1)]]
SAD = [[(4, 1.5), (5, .5), (4, 1), (2, 2), (None, 1), (2, 1), (3, .5), (2, .5), (1, 1), (0, 3), (None, 1)], [(7, 2), (6, .5), (5, .5), (4, 2), (None, 1), (4, 1), (3, .5), (2, .5), (3, 1), (1, 2), (0, 2), (None, 1.5)]]
LOVE = [(4, 1), (5, .5), (7, 1.5), (5, .5), (4, .5), (2, 2), (None, .5), (1, .5), (2, 1), (4, .5), (2, 1.5), (1, .5), (0, 2.5), (None, 1), (4, 1), (7, 1), (8, 2), (7, .5), (5, .5), (4, 2), (None, .5), (2, .5), (4, .5), (5, 1), (4, .5), (2, .5), (1, .5), (0, 3), (None, 1)]
n = [0]
def pick(x): n[0] += 1; return x[n[0] % len(x)]
def mood(m, a, z):
    if z - a < .8: return
    if m == 'happy': drone(a, z, .55, .13); groove(a, z, 108, pick(['d.nng.n.', 'd.n.gnn.']), .62); tune(a, z, 108, MAJ, pick(JOY), 'p', .3, 12); tune(a + (z - a) * .4, z, 108, MAJ, pick(JOY), 'f', .08, 0, .2)
    if m == 'comic': bass(a, z, 100, MIN, pick([[0, None, 0, None, 4, None, 3, None], [0, None, 4, None, 0, None, 5, 4], [0, 0, None, 2, 3, None, 4, None]]), .42); tune(a, z, 100, MIN, pick(FUN), 'p', .26, 12); groove(a, z, 100, pick(['g..n..n.', '..n.g.nn', 'g.n...n.']), .42, .08)
    if m == 'sneaky': bass(a, z, 88, MIN, pick([[0, None, None, 0, 2, None, 1, None], [0, None, 3, None, 2, None, 1, None]]), .5); tune(a + .6, z, 88, MIN, pick(FUN[:2]), 'p', .18); groove(a, z, 88, '..n.....', .3, .06)
    if m == 'tense':
        bass(a, z, 128, MIN, [0, 0, 0, 0, 1, 1, 0, 0], .42); groove(a, z, 128, 'g...g.g.', .55, .05); tune(a, z, 50, MIN, [(4, 2), (5, 2), (4, 1), (3, 1), (1, 2)], 'f', .09)
    if m == 'race': bass(a, z, 138, MIN, [0, 0, 4, 0, 5, 0, 4, 3], .4); groove(a, z, 138, pick(['dcnndcnn', 'dnnndnnc']), .85, .14); tune(a, z, 138, MIN, [(0, .5), (2, .5), (3, .5), (4, .5), (5, .5), (4, .5), (3, .5), (2, .5), (4, 1), (7, 1), (6, .5), (4, .5), (3, 1)], 'p', .3, 12)
    if m == 'dance': bass(a, z, 105, MAJ, [0, None, 4, None, 3, None, 4, None], .4); groove(a, z, 105, 'dcnndcnc', 1.15, .18); tune(a, z, 105, MAJ, JOY[0], 'p', .4, 12); tune(a, z, 105, MAJ, JOY[0], 'f', .2, 0, .2)
    if m == 'sad': drone(a, z, .95, .13); tune(a + .3, z, 60, MIN, pick(SAD), 'f', .17)
    if m == 'mystery': drone(a, z, 1.2, .16, 8); tune(a + .5, z, 54, MIN, [(7, 1), (8, 1), (7, 2), (None, 1), (4, 1), (5, 1), (3, 2), (None, 1)], 'p', .22, 12); [add(low(deg(MIN, 0) - 24, 1.2), t, .5) for t in np.arange(a, z - 1, 3.2)]
    if m == 'love': drone(a, z, .7, .13); tune(a + .3, z, 66, MAJ, LOVE, 'f', .15); tune(a + .3, z, 66, MAJ, [(0, .5), (2, .5), (4, .5), (7, .5), (4, .5), (2, .5), (3, .5), (5, .5), (7, .5), (5, .5), (3, .5), (2, .5)], 'p', .13, 12)
PLAN = [('hook', 0, 'mystery'), ('hook', l('H1') - b('hook') - .1, 'tense'), ('hook2', 0, 'tense'), ('hook3', 0, 'mystery'), ('hook3', l('N4') - b('hook3'), 'sneaky'), ('title', 0, 'dance'), ('village', 0, 'happy'), ('craft', 0, 'happy'), ('lallan', 0, 'comic'), ('munni', 0, 'sad'), ('munni', l('H4') - b('munni'), 'love'), ('munni', l('N8') - b('munni'), 'sad'), ('karz', 0, 'tense'), ('gate', 0, 'sad'), ('milan', 0, 'love'), ('milan', b('milan', 'gone') - b('milan'), 'sad'), ('raat', 0, 'mystery'), ('raat', b('raat', 'gold') - b('raat'), 'tense'), ('raat', b('raat', 'coins') - b('raat'), 'mystery'), ('raat', l('K2') - b('raat'), 'happy'), ('raat', l('H9') - b('raat'), 'sad'), ('raat', b('raat', 'temptation') - b('raat'), 'tense'), ('seekh', 0, 'love'), ('like', 0, 'love'), ('chugli', 0, 'sneaky'), ('chugli2', 0, 'comic'), ('panch', 0, 'tense'), ('panch', l('M5') - b('panch'), 'sad'), ('lalach', 0, 'sneaky'), ('lalach', l('H13') - b('lalach'), 'tense'), ('vida', 0, 'sad'), ('vida', b('vida', 'riban') - b('vida'), 'love'), ('khoj', 0, 'mystery'), ('khoj', l('H14') - b('khoj'), 'race'), ('daud', 0, 'race'), ('jungle', 0, 'sad'), ('jungle', l('H15') - b('jungle'), 'tense'), ('jungle', l('B5') - b('jungle'), 'love'), ('share', 0, 'sad'), ('share', l('Nx2', 0, .6) - b('share'), 'race'), ('share', l('N28') - b('share') - .1, 'love'), ('sanjh', 0, 'tense'), ('sanjh', b('sanjh', 'dekho') - b('sanjh'), 'happy'), ('samna', 0, 'mystery'), ('samna', b('samna', 'chhadi') - b('samna'), 'tense'), ('samna', b('samna', 'mochi') - b('samna'), 'sad'), ('flash', 0, 'love'), ('flash', b('flash', 'sharm') - b('flash'), 'sad'), ('raaz', 0, 'mystery'), ('raaz', b('raaz', 'nanha') - b('raaz') - .1, 'love'), ('raaz', b('raaz', 'ghutne') - b('raaz'), 'sad'), ('faisla', 0, 'love'), ('faisla', l('L7') - b('faisla'), 'comic'), ('faisla', b('faisla', 'dukan') - b('faisla'), 'happy'), ('dukaan', 0, 'dance'), ('dukaan', b('dukaan', 'sui') - b('dukaan'), 'happy'), ('dukaan', b('dukaan', 'maafi') - b('dukaan'), 'comic'), ('laal', 0, 'happy'), ('laal', b('laal', 'ruki') - b('laal'), 'sad'), ('laal', b('laal', 'tedhi') - b('laal') - .1, 'love'), ('moral', 0, 'love'), ('card_end', 0, 'dance')]
P = [(b(s) + o, m) for s, o, m in PLAN] + [(DUR, None)]
for (a, m), (z, _) in zip(P, P[1:]): mood(m, a, z)
add(dha(), DUR - .5, .7); [add(pluck(deg(MAJ, d), 1.6), DUR - .5 + i * .03, .32) for i, d in enumerate([0, 2, 4, 7])]
mus = np.stack([K.L, K.R], 1); d = int(.043 * SR); wet = np.zeros_like(mus)
for k, g in ((1, .2), (2.3, .13), (3.7, .08)): q = int(d * k); wet[q:] += mus[:-q, ::-1] * g
mus += wet
w = SR // 10; e = np.sqrt((mus[:N // w * w].reshape(-1, w, 2) ** 2).mean((1, 2))); lvl = np.array([np.sqrt((mus[int(a * SR):int(z * SR)] ** 2).mean()) for (a, _), (z, _) in zip(P, P[1:])]); G = np.ones(N)      # every mood equally loud, short joins
for (a, m), (z, _), v in zip(P, P[1:], lvl): G[int(a * SR):int(z * SR)] = {'dance': 1.25, 'race': 1.1, 'tense': 1.0, 'sad': .9, 'love': .95}.get(m, 1) / max(v, 1e-4)
k = np.hanning(int(.3 * SR)); k /= k.sum(); F = 1 << int(np.ceil(np.log2(N + len(k)))); smooth = lambda x, k: np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(k, F), F)[len(k) // 2:len(k) // 2 + N]
mus *= smooth(G, k)[:, None]; mus /= np.abs(mus).max() / .8; mus[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]; save(f'{B}/music.wav', mus)
# ---------- sound effects; level 1 = 30 % of the voice level
voice = fit(load(f'{B}/voice.wav')); fr = SR // 50; r = np.sqrt((voice[:N // fr * fr].reshape(-1, fr) ** 2).mean(1)); vr = np.sqrt((r[r > r.max() * .1] ** 2).mean())
def chirp(): return np.concatenate([np.concatenate([np.sin(2 * np.pi * np.cumsum(np.linspace(a, z, int(SR * .07))) / SR) * np.hanning(int(SR * .07)), np.zeros(int(SR * .05))]) for a, z in [(3100, 4200), (3300, 4500), (4300, 3300)]])
def step(): t = T(.09); return band(rng.normal(0, 1, len(t)), 120, 1400) * np.exp(-t / .02) * np.minimum(1, t / .003)
def clink(f, d=.22): t = T(d); return sum(np.sin(2 * np.pi * f * q * t) * a for q, a in [(1, 1), (2.41, .6), (3.9, .35)]) * np.exp(-t / (d * .2))
def clang(): t = T(.4); return (sum(np.sin(2 * np.pi * f * t) for f in (430, 717, 1130, 1810)) * .4 + band(rng.normal(0, 1, len(t)), 700, 6000)) * np.exp(-t / .07)
def boom(d=1.4): t = T(d); return (np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-t * 14)) / SR) + band(rng.normal(0, 1, len(t)), 60, 500) * .5) * np.exp(-t / .35)
def lid(): t = T(1.1); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(212, 1), (538, .7), (921, .5), (1480, .3)]) * np.exp(-t / .22)
def train(ev, d):
    x = np.zeros(int(SR * d))
    for t, s, g in ev: i = int(t * SR); s = s[:max(0, len(x) - i)]; x[i:i + len(s)] += s * g
    return x
def patter(d, rate, n=2): return train([(rng.uniform(0, .04) + k / rate + j * .037, step(), rng.uniform(.5, 1)) for k in range(int(d * rate)) for j in range(n)], d + .15)
def noise(d, lo, hi, a=.3): t = T(d); return band(rng.normal(0, 1, len(t)), lo, hi) * np.minimum(1, t / a) * np.minimum(1, (d - t) / a)
def thunder(): t = T(2.6); return band(rng.normal(0, 1, len(t)), 30, 260) * np.exp(-t / .8) * np.minimum(1, t / .04) * (1 + .5 * np.sin(t * 17))
def crackle(d): return train([(rng.uniform(0, d - .1), band(rng.normal(0, 1, 900), 1500, 9000) * np.exp(-np.arange(900) / 150), rng.uniform(.3, 1)) for _ in range(int(d * 14))], d) + noise(d, 100, 900) * .16
def heart(n, g=.85): return train([(k * g + o, low(28, .3) * a, 1) for k in range(n) for o, a in ((0, 1), (.22, .7))], n * g + .4)
def bells(n=6): return train([(i * .07, clink(2100 + 260 * i, .5), 1) for i in range(n)], 1.1)
def munch(n, g=.3): return train([(k * g, band(rng.normal(0, 1, 2400), 500, 4200) * np.hanning(2400), 1) for k in range(n)], n * g + .1)
def snore(): t = T(1.3); return np.sign(np.sin(2 * np.pi * 62 * t)) * band(rng.normal(0, 1, len(t)), 200, 1300) * np.hanning(len(t))
def sip(): t = T(.5); return band(rng.normal(0, 1, len(t)), 1800, 5200) * np.linspace(.3, 1, len(t)) * np.hanning(len(t))
def ticks(n, g=.5): return train([(k * g, clink(2600 if k % 2 else 2000, .06), 1) for k in range(n)], n * g + .1)
def fire_up(): t = T(1.6); return band(rng.normal(0, 1, len(t)), 90, 1500) * np.minimum(1, t / .25) * np.exp(-t / .6)
CUES = []
def cue(t, s, g=1): CUES.append((t, s, g))
SOFT = ('munni', 'gate', 'raat', 'seekh', 'like', 'vida', 'jungle', 'share', 'flash', 'raaz', 'laal', 'moral')
for s in TL['scenes'][1:]: cue(s['t0'] - .12, 'whoosh_soft' if s['id'] in SOFT else 'whoosh', .75)
D = lambda i: LN[i]['t1'] - LN[i]['t0']; OWN = {}
def own(n, a=0, d=None, f=.25):      # a piece of an ElevenLabs effect from sfx/, faded at both ends
    if n not in OWN: OWN[n] = load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx', n + '.mp3'))
    x = OWN[n][int(a * SR):int((a + d) * SR) if d else None].copy(); k = min(int(f * SR), len(x) // 2); x[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR)); x[-k:] *= np.linspace(1, 0, k); return x
barish = lambda sc, o=0, z=None: noise((z or end(sc)) - b(sc) - o, 900, 7000, .5)
walk = lambda n, g=.45: train([(k * g, step(), 1) for k in range(n)], n * g + .2)
for t, s, g in [
    (.02, thunder(), 1.3), (.05, barish('hook'), .3), (l('N1', 0, .22), 'click', .7), (l('N1', 0, .52), own('chamda', 0, 2.6), 1.1), (l('N1', 0, .85), bells(8), .9), (l('H1'), boom(), 1.3), (l('H1', .1), own('sikke', 0, 2.4), .8), (l('H1', 0, .85), 'riser', .7),
    (l('N2'), 'impact', .9), (b('hook2'), own('bheed', 0, 6.4), .8), (l('L1', .1), boom(), 1.1), (l('L1', .1), 'impact', .9), (l('N3', .2), bells(), .8), (l('N3', 0, .28), 'pop', .8), (l('N3', 0, .28) + .3, 'pop', .8), (l('N3', 0, .5), heart(3), .8), (l('N3', 0, .72), boom(), 1.1), (l('N4'), 'swish', .8), (l('N4', 1.0), 'pop', .9), (l('N4', 0, .74), 'ding', 1), (l('N4', 0, .86), 'buzz_wrong', .6),
    (b('title', None, .25), 'impact', 1), (b('title', None, .5), 'impact', 1), (b('title', None, .78), 'impact', 1.1), (b('title', None, 1.15), own('sikke', .1, 2.2), .8), (b('title', None, 2.2), 'chime_up', .8), (l('N5'), chirp(), .6), (l('N5', .6), 'pop', .7), (l('N5', 1.4), chirp(), .5), (l('N5', 3), chirp(), .5),
    (b('craft', None, .1), own('hathodi', 0, 3.6), .9), (l('N6', 0, .42) + 1.7, own('hathodi', 3.4, 2.9), 1.1), (l('N6', 0, .42) + 4.6, 'chime_up', 1), (l('N6', 0, .42) + 4.7, bells(8), .8), (l('L2', .1), 'pop', .7), (l('H2', 0, .02), 'boing', .7), *[(l('H2', 0, .42) + k * .2, 'pop', .8) for k in range(7)], (l('L3', .1), 'swish', .8), (l('H3', 0, .7), 'pop', .6), (l('L4', 0, .75), 'chime_down', .8),
    (l('N7', .2), own('hathodi', 0, 1.6), .6), (l('N7', 0, .32), patter(1.6, 4, 1), .7), (l('N7', 0, .66), noise(1.6, 2500, 8000), .6), (l('M1', 0, .3), 'chime_down', .5), (l('H4', .1), walk(3, .35), .7), (l('H4', 0, .7), bells(5), .5), (l('M2', 0, .62), 'pop_soft', .7), (l('N8', 0, .42), noise(2.9, 900, 7000, .4), .35), (l('N8', 0, .5), thunder(), .7),
    (b('karz', None, .3), walk(7, .5), .9), (l('N9', 0, .28), 'impact', .9), (l('S1', .02), 'thud', .9), (l('S1', 0, .45), 'coins', .8), (l('S2', .05), 'stamp', 1), (l('S2', .2), ticks(8, .5), .8), (l('S2', 0, .75), boom(), .9), (l('S3', 0, .6), 'chime_down', .7),
    (b('gate', None, .3), walk(8, .5), .7), (l('B1', -.3), 'knock', .9), (l('S4', .05), 'thud', .9), (l('S4', 0, .6), 'swish', .7), (b('gate', 'shut', .02), own('darwaza', 0, 2.4), 1.7), (l('N11', 0, .6), noise(1.8, 200, 900, .6), .5),
    (b('milan', None, .2), walk(6, .5), .7), (l('B2', 0, .6), 'chime_down', .5), (b('milan', 'roti', .9), 'pop_soft', .9), (l('H6', 0, .56), 'swish', .7), (l('H6', 0, .56) + .6, bells(5), .7), (l('H6', 0, .97), 'pop', .7), (l('B4', .05), 'pop', .7), (l('B4', 0, .5), heart(3), .8), (l('N13', .4), walk(8, .5), .6), (l('N13', 0, .7), 'riser', .7),
    (b('raat', None, .1), barish('raat'), .25), (b('raat', None, .1), thunder(), .8), (l('N14', 0, .3), own('chamda', 0, 3.8), 1.1), (l('N14', D('N14') - .5), clink(2400, .5), 1.6), (l('K1', .05), 'swish', .6), (l('H8'), boom(), 1.2), (l('H8', .15), own('sikke', 0, 2.2), .8), (l('N15', .05), own('sikke', 0, 4.0), 1.1), (l('N15', D('N15')), 'ding', 1), (l('K2', .1), 'chime_up', .8), (l('H9', .3), 'chime_down', .5), (l('K3', 0, .5), 'pop_soft', .7), (l('N16'), heart(8, .9), 1.1), (l('N16', 0, .24), own('sikke', 1.5, 1.4), .6), (l('N16', D('N16') * .62 + D('N16') * .27), clink(2700), 1), (end('raat', -.7), thunder(), 1),
    (b('seekh', None, .1), barish('seekh'), .22), (b('seekh', 'wake'), 'impact', .8), (l('H10'), 'pop_soft', .7), (l('M4', 0, .4), bells(4), .5), (l('N17', 0, .5) + .75, own('sikke', 0, 1.5), .9), (l('H11', -.3), walk(3, .3), .7), (l('H11', 0, .5), 'chime_up', .5), (l('N18', 0, .04), 'pop', .8), (l('N18', 0, .3), 'pop', .8), (l('N18', 0, .72), 'pop', 1.1), (l('N18', 0, .72) + 1.5, 'click', 1.1), (l('N18', 0, .72) + 1.6, 'ding', 1),
    (b('chugli', None, .1), barish('chugli'), .3), (l('N19', 0, .3), 'boing', .9), (l('N19', 0, .6), thunder(), .8), (l('L5', .05), 'pop', .7), (l('L5', 0, .7), 'swish', .7), (l('N20', .3), patter(1.2, 9), .7), (l('N20', D('N20') - .5), 'impact', .8), (l('S5', .05), 'coin', .8), (l('S5', 0, .55), 'cash', .9),
    (b('panch', None, .05), own('bheed', 5, 4), .7), (l('S6', .05), 'thud', .9), (l('L6', .02), own('bheed', 9, 4.5), .9), (l('L6', .05), 'impact', .8), (l('H12', 0, .4), 'pop_soft', .6), (l('S7', .7), 'boing', .7), (l('S7', 0, .7), 'coins', .7), (l('P1', .02), 'stamp', .9), (l('P1', 0, .28), ticks(10, .5), .8), (l('P1', 0, .7), boom(), 1), (l('M5', .1), heart(2), .8),
    (l('S8', .1), 'swish', .5), (l('S8', 0, .36), 'cash', .8), (l('S8', 0, .72), 'chime_up', .8), *[(l('N22', .05 + k * .1), 'pop_soft', .9) for k in range(10)], (l('N22', 0, .4), heart(3), .9), (l('H13', .02), 'impact', .9), (l('H13', 0, .58), boom(), 1),
    (b('vida', None, .2), chirp(), .4), (l('Hx1', .2), 'chime_up', .4), (b('vida', 'riban', .3), 'swish', .6), (l('Nx1', 0, .72), own('chamda', 0, 1.2), .5), (l('Nx1', 0, .8), bells(8), .8), (l('Mx2', 1), walk(4, .4), .6), (l('Kx1', 0, .3), 'pop_soft', .7), (l('Kx1', 0, .7), 'chime_up', .4),
    (l('N23', .1), 'riser', .8), (l('N23', .3), ticks(5, .5), .8), *[(l('N23', 1.6 + k * .3), 'pop', .8) for k in range(5)], (l('N24', .05), 'impact', .9), *[(l('N24', .5 + k * .35), step(), 1) for k in range(5)], (l('N24', D('N24') * .62), 'swish', .8), (l('N24', D('N24') * .72), 'ding', 1.1), (l('H14', .1), 'chime_up', .9), *[(l('H14', 0, .6) + k * .18, own('hathodi', 0, .3, .1), .6) for k in range(3)],
    (b('daud', None, .1), patter(l('N25', 0, .5) - b('daud'), 6.5), 1), (l('N25', 0, .5), own('nadi', 0, 3.3), 1.2), (l('N25', 0, .74) + 1.0, own('chamda', .5, 1.6), .7), (l('N25', 0, .74) + 1.0, patter(2.8, 6.5), .9), (l('N25', 0, .85), 'paper', .8), (l('N25', D('N25') + 2.2), patter(3.6, 6), .9), (l('N25', D('N25') + 1), heart(5, .7), .9),
    (b('jungle', None, .1), chirp(), .5), (l('N26', 0, .3), noise(3, 300, 2200, .6), .35), (l('N26', 0, .55), patter(1.6, 6), .9), (l('N26', D('N26') - .2), 'impact', .8), (l('H15', .1), heart(3), .9), (l('B5', .1), 'chime_up', .5), (l('H16', 0, .55), bells(5), .5), (l('Bx1', 0, .4), 'chime_up', .4),
    (b('share', None, .1), walk(12, .52), .9), (l('N27', 0, .35), heart(4), .9), (b('share', 'gira', .15), 'slide', .7), (b('share', 'gira', .45), 'thud', 1.3), (l('Nx2', 0, .3), bells(6), .7), (l('Nx2', 0, .55), 'riser', .8), (l('Nx2', 0, .78), boom(), 1.1), (l('Nx2', 0, .8), walk(4, .5), .9), (l('N28', 0, .3), 'pop', 1.1), (l('N28', 0, .3) + 1.5, 'click', 1.1), (l('N28', 0, .3) + 1.6, 'ding', 1),
    (b('sanjh', None, .1), ticks(18, .5), 1), (l('S9', .05), 'thud', .7), (l('S9', 0, .6), 'chime_down', .7), (l('P2', .2), own('bheed', 0, 2.8), .4), (b('sanjh', 'dekho', .02), 'impact', .9), (b('sanjh', 'dekho', .6), own('taali', 0, 3.2), .5), (l('N29', .1), noise(5, 200, 1400, .7), .5), (l('N29', .1), walk(11, .5), .8), (l('N29', 0, .8), 'chime_up', .8),
    (l('H17', .1), 'thud', .7), (l('N30', .1), 'riser', .7), (l('N30', 0, .4), heart(3, .7), 1), (l('N30', 0, .78) + .3, own('chhadi', 0, 2.2), 1.6), (l('B6', 0, .45), boom(), 1.2), (l('P3', .02), 'impact', .9), (l('P3', 0, .6), 'pop_soft', .5), (l('B7', 0, .5), heart(3), .7),
    (b('flash', None, .1), 'chime_down', .7), (l('B8', .4), own('hathodi', 0, 3), .7), (l('B8', 0, .5), walk(7, .5), .7), (b('flash', 'sharm', 1.8), 'swish', .8), (b('flash', 'sharm', 2.2), boom(), .8), (l('B9', 0, .8), 'chime_down', .5),
    (l('N31', .2), 'riser', .7), (l('N31', 0, .3), own('chamda', 0, 5), 1), (l('N31', 0, .75), bells(8), .9), (l('B10', .1), 'chime_up', .7), (l('B10', 0, .62), chirp(), .5), (l('B10', 0, .75), walk(5, .5), .5), (l('B11', 0, .5), own('sikke', 0, 1.6), .6), (l('N32', 0, .42), heart(3), .7), (l('N32', 1.9), 'thud', 1.4), (l('S10', 0, .4), noise(3, 200, 900, .8), .35),
    (l('B12', .1), 'pop_soft', .6), (l('S11', -.1), 'swish', .6), (l('S11', 0, .5), 'chime_up', .5), (l('B13', .2), own('sikke', 0, 2), .8), (l('H18', .1), 'pop_soft', .7), (l('H18', 0, .5), 'coin', 1), (l('L7', .02), 'boing', .9), (l('L7', 0, .55), 'coins', .7), (l('B14', .1), 'ding', .7), (l('B14', 0, .3), 'chime_up', 1.1), (l('B14', 0, .32), own('taali', 0, 4.5), .7),
    (b('dukaan', None, .1), 'shop_bell', 1), (l('N33', .2), own('taali', 2, 6), .7), (l('N33', 0, .3), 'horn', .6), *[(l('N33', 0, .55) + k * .5, 'pop', .9) for k in range(4)], (l('N33', D('N33') + .3), own('taali', 4, 3.8), .8), (l('N34', .3), own('hathodi', 0, 1.8), .6), (l('N34', D('N34') - 1), 'ding', .7), (l('S12', .02), 'boing', 1), (l('S12', .1), 'pop', 1), (l('B15', 0, .5), bells(4), .5), (l('Lx1', .1), 'swish', .6), (l('Lx1', 0, .55), 'chime_up', .6), (l('Lx1', 0, .72), 'boing', 1), (l('Lx1', D('Lx1') + .02), 'horn', .5), (l('Hx2', 0, .5), own('hathodi', 0, 1.6), .7), (l('Hx2', D('Hx2') - .2), 'cash', .8),
    (l('N35'), chirp(), .6), (l('H19', 0, .5), 'riser', .6), (l('M7', .1), 'chime_up', 1.1), (l('M7', .15), bells(10), .9), (l('M7', D('M7') + .3), patter(2.2, 5, 1), .9), (l('M7', D('M7') + .4), own('taali', 0, 2.2), .4), (l('N36', .8), walk(3, .4), .8), (l('N36', D('N36') - .4), 'chime_down', .6), (l('M8', 0, .5), 'pop_soft', .8), (l('N37', .05), bells(10), .9), (l('N37', 0, .4), heart(3), .7), (l('N37', 1.4), 'swish', .6), (l('H20', D('H20')), 'chime_up', .6),
    (l('N38', .3), chirp(), .5), (l('N38', 0, .3), 'pop', .9), (l('N38', 0, .65), bells(4), .5), (l('N39', 0, .26), 'pop', 1.1), (l('N39', 0, .26) + 1.5, 'click', 1.2), (l('N39', 0, .26) + 1.6, 'ding', 1.1), (l('N39', 0, .64), 'pop', 1), (l('N39', 0, .9), 'chime_up', .7), (b('card_end', None, .15), 'pop', 1), (b('card_end', None, .45), 'pop', 1), (b('card_end', None, .75), 'pop', 1), (b('card_end', None, 1.4), 'ding', 1)]: cue(t, s, g)
sfx = np.zeros(N)
for t, s, g in sorted(CUES, key=lambda c: c[0]):
    x = load(os.path.join(LIB, s + '.wav')) if isinstance(s, str) else s; a = np.abs(x); q = x[a > a.max() * .1]; x = np.clip(x * (.30 * vr * g / np.sqrt((q ** 2).mean())), -vr * 1.6, vr * 1.6); i = max(0, int(t * SR)); x = x[:N - i]; sfx[i:i + len(x)] += x
save(f'{B}/sfx.wav', sfx)
# ---------- mix
v2 = voice
act = np.repeat(r > r.max() * .06, fr).astype(float); act = np.pad(act, (0, N - len(act))); k = np.hanning(int(.5 * SR)); k /= k.sum(); F = 1 << int(np.ceil(np.log2(N + len(k)))); act = np.clip(smooth(act, k) * 1.6, 0, 1)
gapdb = np.full(N, -10.); gapdb[int(b('title') * SR):int(end('title') * SR)] = -5; gapdb[int(b('card_end') * SR):] = -5
mix = v2[:, None] + sfx[:, None] + mus * (vr / np.sqrt((mus ** 2).mean()) * 10 ** ((gapdb * (1 - act) - 17 * act) / 20))[:, None]; save(f'{B}/mix_raw.wav', mix / np.abs(mix).max() * .9)
flt = 'acompressor=threshold=-20dB:ratio=2:attack=12:release=160:makeup=1'
j = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{B}/mix_raw.wav', '-af', flt + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-[\d.]+) LUFS', j)[-1]); gain = -14 - I
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{B}/mix_raw.wav', '-af', f'{flt},volume={gain:.2f}dB,alimiter=limit=0.82:level=false:attack=4:release=60', '-ar', '48000', f'{B}/mix.wav'], check=True)
t = sorted(c[0] for c in CUES); print('gaps over 5.5 s:', [(round(p, 1), round(q - p, 1)) for p, q in zip(t, t[1:]) if q - p > 5.5]); print(len(CUES), 'sound cues, longest gap %.1f s, gain %.1f dB' % (max(np.diff(t)), gain))
