#!/usr/bin/env python3
"""Find every script line inside the ElevenLabs takes (word times from engine/asr.py), give each character a pitch, lay the
lines on the timeline and write mouth shapes, scenes and beats. usage: make_voice.py <build_dir>"""
import difflib, json, os, re, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from parse import parse
H = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; SR = 48000; FPS = 30
# speaker: takes, tempo, [(pitch, formant mode)...]. Two stages keep the higher voices from sounding like chipmunks.
SP = {'N': (['N1', 'N2', 'N3'], 1.05, [(1, 's')]), 'K': (['K1', 'K2'], 1.04, [(1.07, 's')]), 'B': (['B'], 1.05, [(1.17, 's')]), 'H': (['H'], 1.05, [(.80, 's')]),
      'F': (['F'], 1.05, [(.93, 's'), (1.12, 'p')]), 'C': (['C'], 1.03, [(1.16, 's'), (1.30, 'p')]), 'D': (['D'], 1.04, [(1.13, 's'), (1.10, 'p')])}
XS = [('G', 5, [(.88, 's')]), ('T', 2, [(1.10, 's')]), ('V', 4, None), ('S', 1, [(1.04, 's')])]      # all in take X, in this order
PAUSE = dict(title=4.2, barat=10.0, card_end=3.0); LEAD = {}                                             # scenes without speech
scenes, L = parse(); norm = lambda s: re.sub(r'[^\u0905-\u0939\u0958-\u0961]', '', s)
def audio(f, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def cut(take, texts):
    W = json.load(open(f'{B}/words/{take}.json')); ref = ''; own = []
    for i, t in enumerate(texts): n = norm(re.sub(r'\[.*?\]', '', t)); ref += n; own += [i] * len(n)
    hyp = ''; tm = []
    for w, a, b in W: n = norm(w); hyp += n; tm += [(a + (b - a) * k / max(1, len(n)), a + (b - a) * (k + 1) / max(1, len(n))) for k in range(len(n))]
    st = [None] * len(texts); en = [None] * len(texts); hit = [0] * len(texts)
    for a, b, n in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_matching_blocks():
        for k in range(n): i = own[a + k]; hit[i] += 1; st[i] = tm[b + k][0] if st[i] is None else st[i]; en[i] = tm[b + k][1]
    x = audio(f'{H}/voice/{take}.mp3'); w = int(.02 * SR); e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); e = np.convolve(e, np.ones(5) / 5, 'same'); thr = max(.004, np.percentile(e, 90) * .06); D = len(x) / SR; edge = [0.0]
    for i in range(len(texts) - 1):
        a, b = en[i], st[i + 1]
        if a is None or b is None: print('!! no match', take, i, texts[i][:40]); a = a or edge[-1] + .5; b = b or a + 1
        lo, hi = max(edge[-1] + .2, a - .45), b + .35; q = e[int(lo / .02):int(hi / .02)] < thr; best = (0, (a + b) / 2); k = 0
        while k < len(q):
            if q[k]:
                j = k
                while j < len(q) and q[j]: j += 1
                c = lo + (k + j) / 2 * .02; best = max(best, (j - k, c)); k = j
            else: k += 1
        if best[0] < 8: print('?? short gap', take, i, best[0] * .02, texts[i][:36])
        edge.append(best[1])
    edge.append(D); tot = [own.count(i) for i in range(len(texts))]
    for i in range(len(texts)):
        if hit[i] < .5 * tot[i]: print('?? weak match', take, i, hit[i], '/', tot[i], texts[i][:50])
    return [(take, edge[i], edge[i + 1]) for i in range(len(texts))]
for sp, (takes, tempo, pit) in SP.items():
    G = [l for l in L if l['sp'] == sp]; n = {'N1': 21, 'N2': 18, 'N3': 19, 'K1': 32, 'K2': 31}; k = 0
    for tk in takes:
        g = G[k:k + n.get(tk, len(G))]; k += len(g)
        for l, c in zip(g, cut(tk, [q['text'] for q in g])): l.update(src=c, tempo=tempo, pit=pit)
G = []
for sp, n, pit in XS:
    for i, l in enumerate([l for l in L if l['sp'] == sp]): l.update(tempo=1.04, pit=pit or ([(1.0, 's'), (.97, 'p')] if i < 2 else [(1.24, 's'), (1.34, 'p')])); G.append(l)
for l, c in zip(G, cut('X', [q['text'] for q in G])): l['src'] = c
for i, j, t in (('G1', 'G2', 7.95), ('F3', 'F4', 10.75)):      # cuts that the automatic search put on the wrong side of a word
    p, q = (next(l for l in L if l['id'] == k) for k in (i, j)); p['src'] = (*p['src'][:2], t); q['src'] = (q['src'][0], t, q['src'][2])
ADJ = {'K21': .08}                                             # extra gap before a line, keeps later scenes in place
ENDS = {'F8': 24.94}                                 # stop this line early (seconds in the take)
def make(l):
    tk, a, b = l['src']; b = ENDS.get(l['id'], b)
    f = f'atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,highpass=f=75'
    for i, (p, m) in enumerate(l['pit']):
        if p != 1 or i == 0: f += f",rubberband=pitch={p}:tempo={l['tempo'] if i == 0 else 1}:pitchq=quality:formant={'shifted' if m == 's' else 'preserved'}"
    x = audio(f'{H}/voice/{tk}.mp3', f); w = int(.02 * SR); e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); on = np.where(e > max(.006, e.max() * .05))[0]
    x = x[max(0, on[0] * w - int(.03 * SR)):min(len(x), (on[-1] + 1) * w + int(.09 * SR))]
    q = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)) < .007; out = []; run = 0            # squeeze inner pauses over 0.42 s
    for i, z in enumerate(q):
        run = run + 1 if z else 0
        if run <= 21: out.append(x[i * w:(i + 1) * w])
    x = np.concatenate(out + [x[len(q) * w:]]); n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    v = x[np.abs(x) > .02]; quiet = '[whispers]' in l['text'] or '[softly]' in l['text']; return x * (.105 if quiet else .12) / np.sqrt((v ** 2).mean())
def mouths(x):
    hop = SR // FPS; out = []
    for i in range(0, len(x), hop):
        s = x[i:i + hop * 2]; r = np.sqrt((s ** 2).mean() + 1e-12); S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 4096)); f = np.fft.rfftfreq(4096, 1 / SR); b = lambda lo, hi: S[(f >= lo) & (f < hi)].sum() + 1e-9
        out.append(0 if r < .022 else 4 if b(250, 700) / b(1200, 3200) > 2.6 and r < .16 else 1 if r < .06 else 2 if r < .125 else 3)
    for i in range(1, len(out)):
        if i % 2: out[i] = out[i - 1]
    return out
with ThreadPoolExecutor(4) as ex: X = list(ex.map(make, L))
t = 0; S = []; tr = []; O = []
for sc in scenes:
    t0 = t; idx = [i for i, l in enumerate(L) if l['sc'] == sc]; beats = {}
    if not idx: t += PAUSE[sc]
    for k, i in enumerate(idx):
        l = L[i]; g = next((float(d[1:]) for d in l['dir'] if re.fullmatch(r'g[\d.]+', d)), None); prev = L[i - 1]['sp'] if k else None
        t += .22 + (g or 0) if not k else (g if g is not None else .16 if prev == l['sp'] else .24)
        t += ADJ.get(l['id'], 0)
        O.append(dict(id=l['id'], sp=l['sp'], sc=sc, t0=round(t, 3), t1=round(t + len(X[i]) / SR, 3), dir=l['dir'], m=mouths(X[i]), text=re.sub(r'\[.*?\]\s*', '', l['text']))); tr.append((t, X[i]))
        for d in l['dir']:
            if d[0] == '#': beats[d[1:]] = round(t, 3)
        t += len(X[i]) / SR
    if idx: t += {'flash3': .9, 'letter': .8, 'last': 2.2, 'food': .8, 'hook4': .5, 'moral': 1.0, 'vidai': 1.6, 'patila': .5, 'wapas2': .6, 'cook': .8, 'like': .6, 'inpot': .6, 'dawat': 1.0, 'bhola': .5, 'rishta': .9, 'chor': .4}.get(sc, .28)
    S.append(dict(id=sc, t0=round(t0, 3), t1=round(t, 3), beats=beats))
y = np.zeros(int(t * SR) + SR, np.float32)
for s, x in tr: i = int(s * SR); y[i:i + len(x)] += x
y /= max(1, np.abs(y).max() / .97); y = y[:int(t * SR)]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{B}/voice.wav'], input=y.tobytes(), check=True)
json.dump(dict(fps=FPS, story=S[-1]['t0'], total=round(t, 3), lines=O, scenes=S), open(f'{B}/timeline.json', 'w'), ensure_ascii=False)
for s in S: print(f"{s['id']:9s} {s['t0']:7.2f} {s['t1']:7.2f}", s['beats'])
print('total %.1f s = %d:%04.1f' % (t, t // 60, t % 60), 'speech', round(sum(map(len, X)) / SR, 1))
