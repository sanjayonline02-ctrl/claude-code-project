"""Five voices -> one voice track on film time (voice/voice.wav), captions, shots and hits (timeline.json).
Each clip: who, file, from, to (seconds in the file), film time where it starts, kind, words with their times in the file."""
import json, os, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; D = 94.4
C = [
 ('संजय', 'sanjay', 0.02, 7.1, 0.5, '', 'हम .067 चार .32 दोस्त .64 थे। .96 | उस 1.88 रात, 2.08 | ऊपर 2.8 चार 3.2 गए… 3.44 | पर 4.307 बर्फ़ 4.48 पर 4.8 निशान, 4.96 | पाँच 5.88 के 6.16 थे। 6.32'),
 ('संजय', 'sanjay', 7.15, 10.05, 7.55, '', 'गाँव 7.264 के 7.52 एक 7.64 | बूढ़े 7.8 बाबा 8.08 ने, 8.4 | हमें 8.92 रोका 9.16 था। 9.44'),
 ('बाबा', 'baba', 0.19, 8.0, 10.54, '', 'रात .32 को .72 ऊपर 1.28 | मत 1.68 जाना! 1.84 | और 3.2 अगर 3.36 पीछे 3.76 से, 4.24 | कोई 4.88 नाम 5.12 पुकारे… 5.44 | तो 6.8 मुड़ना 6.96 मत। 7.36'),
 ('विक्की', 'vicky', 0.03, 4.62, 18.31, '', 'अरे 1.12 बाबा, 1.6 | ये 2.32 कहानियाँ 2.56 | बच्चों 3.28 को 3.76 सुनाना! 3.92'),
 ('संजय', 'sanjay', 10.12, 15.9, 23.3, '', 'पर 10.16 हम 10.32 | नहीं 10.52 माने। 10.72 | आधी 11.6 रात। 11.92 | बर्फ़ीला 12.64 रास्ता। 13.12 | अचानक, 14 | नेहा 14.88 रुक 15.12 गई। 15.32'),
 ('नेहा', 'neha', 0.07, 4.55, 29.27, '', 'हम .16 चार .64 हैं .96 ना? 1.08 | तो 1.92 ये 2.08 | पाँचवें 2.48 पैर, 2.88 | किसके 3.6 हैं? 4'),
 ('संजय', 'sanjay', 15.96, 19.1, 33.99, '', 'वो 16 निशान, 16.16 | हमारे 17.04 ठीक 17.52 पीछे 17.84 | तक 18.12 आ 18.32 रहे 18.4 थे। 18.56'),
 ('संजय', 'sanjay', 19.12, 21.75, 37.67, '', 'तभी 19.193 पीछे 19.44 से 19.76 | किसी 19.92 ने, 20.2 | विक्की 20.72 को 21.04 पुकारा। 21.12'),
 ('?', 'neha', 5.5, 6.55, 40.55, 'ghost', 'विक्की… 5.6'),
 ('संजय', 'sanjay', 22.02, 24.4, 41.75, '', 'वो 22.08 हँसते 22.24 हुए 22.6 मुड़ा… 22.8 | और 23.6 ग़ायब! 23.76'),
 ('विक्की?', 'vicky', 5.9, 9.44, 45.0, 'far', 'नेहा… 6 | मैं 7.52 यहाँ 8.4 हूँ… 8.8'),
 ('कबीर', 'kabir', 0.01, 3.04, 48.66, '', 'नेहा, .151 | मत .8 मुड़ना! 1.04 | वो 1.76 विक्की 1.92 | नहीं 2.24 है! 2.52'),
 ('संजय', 'sanjay', 24.55, 28.8, 51.97, '', 'पर 24.633 नेहा 24.72 | मुड़ 25.04 चुकी 25.28 थी। 25.52 | फिर 26.24 नेहा 26.48 की 26.8 | आवाज़ 26.96 ने, 27.28 | कबीर 27.76 को 28.08 बुलाया। 28.24'),
 ('नेहा?', 'neha', 7.05, 9.28, 56.4, 'far', 'कबीर… 7.12 | बचाओ… 8.48'),
 ('संजय', 'sanjay', 28.93, 35.17, 59.55, '', 'मैं 29.033 अकेला 29.12 भागा। 29.48 | नीचे 30.24 गाँव 30.52 की 30.72 | रोशनी 30.88 दिख 31.227 रही 31.4 थी। 31.6 | तभी 32.16 पीछे 32.44 से 32.72 | आवाज़ 32.907 आई… 33.2 | मेरी 33.84 ही 34.16 आवाज़। 34.32'),
 ('संजय?', 'sanjay', 35.13, 36.12, 66.19, 'echo', 'संजय… 35.28'),
 ('संजय', 'sanjay', 36.19, 37.2, 68.19, '', 'मैं 36.24 मुड़ 36.44 गया। 36.64'),
 ('संजय', 'sanjay', 37.24, 45.24, 70.54, '', 'सुबह 37.36 गाँव 37.68 | वालों 37.92 ने, 38.24 | मुझे 38.693 नीचे 38.96 | उतरते 39.24 देखा। 39.64 | पर 40.56 मैं 40.72 तो, 40.96 | अब 41.52 भी 41.68 ऊपर 41.84 हूँ। 42.16 | नीचे 42.72 जो 43.12 उतरा… 43.28 | वो 44.053 मैं 44.24 | नहीं 44.44 था। 44.72'),
 ('संजय', 'sanjay', 45.23, 56.95, 79.03, '', 'लाइक 45.36 करो, 45.64 | ऊपर 46.24 एक 46.48 | दीया 46.64 जलेगा। 46.92 | शेयर 47.84 करो, 48.16 | ताकि 48.64 कोई 48.96 और, 49.2 | रात 49.68 को 49.92 ऊपर 50.16 | न 50.48 जाए। 50.6 | और 51.28 सब्सक्राइब 51.44 करो… 51.96 | वरना 52.56 | आज 53.04 रात, 53.28 | पीछे 53.92 से 54.24 | तुम्हारा 54.48 नाम 54.88 आएगा। 55.16 | मुड़ना 55.92 मत। 56.32'),
]
# ---- captions
caps, clips = [], []
for who, f, a, b, at, kind, W in C:
    o = at - a; clips.append(dict(who=who, t0=at, t1=round(at + b - a, 2), kind=kind)); mine = []
    for g in W.split('|'):
        p = g.split(); w = [[p[i], round(float(p[i + 1]) + o, 2)] for i in range(0, len(p), 2)]
        w = [[x, s, w[i + 1][1] if i + 1 < len(w) else round(s + .45, 2)] for i, (x, s) in enumerate(w)]; mine.append(dict(t0=round(w[0][1] - .06, 2), t1=round(w[-1][2] + .3, 2), w=w, who=who))
    for x, y in zip(mine, mine[1:]):
        if y['t0'] - x['t1'] < .5: x['t1'] = y['t0']
    mine[-1]['t1'] = min(mine[-1]['t1'], round(at + b - a + .35, 2)); caps += mine
for x, y in zip(caps, caps[1:]): x['t1'] = min(x['t1'], y['t0'])
# ---- picture
cuts = [('hook', 0), ('five', 4.72), ('village', 7.5), ('baba', 10.5), ('warn', 13.45), ('laugh', 18.42), ('climb', 23.2), ('stop', 27.05), ('neha', 29.2), ('prints', 31.05), ('behind', 33.9), ('call', 37.55), ('gone', 41.65),
        ('dark', 44.8), ('kabir', 48.6), ('turned', 51.9), ('kabir2', 53.62), ('run', 59.5), ('lights', 60.8), ('voice', 62.7), ('turn', 68.0), ('morning', 70.5), ('up', 73.8), ('notme', 75.98), ('like', 79.0), ('share', 81.58), ('sub', 85.02), ('yours', 86.3), ('end', 91.2)]
shots = {n: [a, (cuts[i + 1][1] if i + 1 < len(cuts) else D)] for i, (n, a) in enumerate(cuts)}
hits = dict(torches=[1.0, 1.35, 1.7, 2.05], fifth=6.34, block=9.1, stick=[12.05, 12.5], shadow=15.9, cells=[23.0, 24.7, 23.05], twelve=25.1, halt=28.3, count=[29.9, 30.2, 30.45, 30.7], toes=31.75, tracks=[34.4, 35.0, 35.6, 36.05, 36.4, 36.75], ghost1=40.6, turn1=42.55, snatch1=43.55,
            eyes=46.6, shout=49.7, snatch2=53.3, snatch3=58.75, stopped=64.3, echo=66.3, face=69.35, bare=77.35, like=79.2, lamp=80.72, share=81.7, sign=83.0, sub=85.3, bell=85.4, near=[86.8, 88.0, 89.0, 89.75], title=91.75)
json.dump(dict(dur=D, voice_at=0, poster=69.75, shots=shots, hits=hits, hide=[[91.1, D]], caps=caps, clips=clips), open(f'{HERE}/timeline.json', 'w'), ensure_ascii=False)
# ---- voice track
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{HERE}/voice/raw/{f}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x); raw = {f: load(f) for f in ('sanjay', 'baba', 'vicky', 'neha', 'kabir')}; N = int(D * SR); out = np.zeros((N, 2)); r = np.random.default_rng(7)
ir = r.standard_normal((int(2.6 * SR), 2)) * np.exp(-np.arange(int(2.6 * SR)) / SR / .6)[:, None]; ir = np.stack([flt(flt(ir[:, c], 300, 'high'), 3800, 'low') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
def slow(x, k): n = int(len(x) * k); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)
LEVEL = {'ghost': -4, 'far': -1.5, 'echo': 0}
for who, f, a, b, at, kind, W in C:
    x = flt(raw[f][int(a * SR):int(b * SR)], 75, 'high'); lev = np.sqrt(uniform_filter1d(x ** 2, int(.4 * SR))) + 1e-4; x = x * np.clip((.12 / np.maximum(lev, .012)) ** .55, .6, 2.6)
    if kind == 'ghost': x = slow(x, 1.32)
    if kind == 'far': x = slow(x, 1.07)
    if kind == 'echo': x = slow(x, 1.12)
    x *= .13 / np.sqrt((x[np.abs(x) > .02] ** 2).mean()); n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-3 * n:] *= np.linspace(1, 0, 3 * n); y = np.stack([x, x], 1)
    if kind:
        y = np.concatenate([y, np.zeros((int(2.4 * SR), 2))]); dry = flt(y[:, 0], 260, 'high'); wet = np.stack([fftconvolve(dry, ir[:, c])[:len(dry)] for c in (0, 1)], 1); d = np.zeros_like(y)
        for j, (dl, g) in enumerate([(.34, .5), (.68, .32), (1.05, .2), (1.45, .12)] if kind == 'echo' else [(.27, .3), (.55, .16)]): q = int(dl * SR); d[q:, j % 2] += dry[:-q] * g; d[q:, 1 - j % 2] += dry[:-q] * g * .5
        y = (y * (.8 if kind == 'ghost' else 1) + d + wet * (.75 if kind == 'ghost' else .5)) * 10 ** (LEVEL[kind] / 20)
    i = int(at * SR); m = min(len(y), N - i); out[i:i + m] += y[:m]
wavfile.write(f'{HERE}/voice/voice.wav', SR, (np.clip(out, -.99, .99) * 32767).astype(np.int16)); print(len(caps), 'captions,', len(cuts), 'shots; last clip ends', max(c['t1'] for c in clips))
