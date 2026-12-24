"""Word times for the captions, straight from the voice file, with no speech recognition.
python captions.py film-folder voice/voice.mp3 script.txt      writes "caps" (film times) into timeline.json and prints every phrase with its time
script.txt: exactly what is spoken, without [tags]. One caption per phrase: break with | or a new line; keep phrases to 1-4 words."""
import json, re, subprocess, sys, numpy as np
D, V, TXT = sys.argv[1:4]; SR = 16000; HOP = 160; TL = json.load(open(f'{D}/timeline.json')); off = TL.get('voice_at', 0)
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}/{V}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
e = np.array([np.sqrt((x[i:i + 2 * HOP] ** 2).mean()) for i in range(0, len(x) - 2 * HOP, HOP)]); th = max(np.percentile(e, 95) * .045, 1e-4); on = e > th; seg, i = [], 0
while i < len(on):                                            # stretches of speech between pauses
    if on[i]:
        j = i
        while j < len(on) and on[j:j + 10].any(): j += 1
        if (j - i) > 5: seg.append((i * .01, j * .01))
        i = j
    else: i += 1
ph = [p.strip() for p in re.split(r'[|\n]+', open(f'{D}/{TXT}').read()) if p.strip()]; W = [(w, a, b == len(p.split()) - 1) for a, p in enumerate(ph) for b, w in enumerate(p.split())]
def beats(w):                                                 # how long a word takes: syllables (vowels, bare consonants) and long vowels
    n = 0
    for k, c in enumerate(w):
        if '\u0915' <= c <= '\u0939' or '\u0958' <= c <= '\u095f': n += .55 if w[k + 1:k + 2] == '\u094d' else 1
        elif '\u0905' <= c <= '\u0914': n += 1.2
        elif c in 'ािीूेैोौॉ': n += .35
        elif c.isascii() and c.isalpha(): n += .45
        elif c.isdigit(): n += 2
    return max(.8, n)
wt = np.array([beats(w[0]) for w in W]); cs = np.r_[0, np.cumsum(wt)]; stop = [bool(re.search(r'[।!?…,.:;—]["”’]?$', w[0])) for w in W]; J, N = len(seg), len(W); dur = np.array([b - a for a, b in seg]); rate = dur.sum() / cs[-1]
C = np.full((J + 1, N + 1), 1e9); B = np.zeros((J + 1, N + 1), int); C[0, 0] = 0
for j in range(1, J + 1):                                     # which words sit in which stretch: lengths must fit, long pauses want punctuation
    gap = seg[j][0] - seg[j - 1][1] if j < J else 1
    for n in range(N + 1):
        k = np.arange(max(0, n - 40), n + 1); need = (cs[n] - cs[k]) * rate; c = C[j - 1, k] + (need - dur[j - 1]) ** 2 / (.12 + .25 * dur[j - 1]) + (k == n) * (3 * dur[j - 1]); b = int(np.argmin(c)); end = 0 if n == N or n == 0 else (0 if stop[n - 1] else min(2, gap * 3)); C[j, n] = c[b] + end; B[j, n] = k[b]
    for n in range(1, N):
        if stop[n - 1] and W[n - 1][2]: C[j, n] -= .05
n, cut = N, []
for j in range(J, 0, -1): k = B[j, n]; cut.append((j - 1, k, n)); n = k
tm = [None] * N
for j, a, b in cut:
    if b > a: s, l = seg[j][0], dur[j] / (cs[b] - cs[a]); [tm.__setitem__(i, (s + (cs[i] - cs[a]) * l, s + (cs[i + 1] - cs[a]) * l)) for i in range(a, b)]
caps = []
for a, p in enumerate(ph): q = [(W[i][0], round(tm[i][0] + off, 2), round(tm[i][1] + off, 2)) for i in range(N) if W[i][1] == a]; caps.append(dict(t0=round(q[0][1] - .06, 2), t1=round(q[-1][2] + .25, 2), w=[list(w) for w in q]))
for a, b in zip(caps, caps[1:]): a['t1'] = b['t0'] if b['t0'] - a['t1'] < .35 else a['t1']
TL['caps'] = caps; json.dump(TL, open(f'{D}/timeline.json', 'w'), ensure_ascii=False); print(f'voice {len(x) / SR:.2f} s, ends in the film at {len(x) / SR + off:.2f} s; pauses over .3 s (film time):', [f'{a[1] + off:.2f}-{b[0] + off:.2f}' for a, b in zip(seg, seg[1:]) if b[0] - a[1] > .3])
for c in caps: print(f"{c['t0']:6.2f} {c['t1']:6.2f}  {' '.join(w[0] for w in c['w'])}")
