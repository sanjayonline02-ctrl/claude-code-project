#!/usr/bin/env python3
"""Cut the 3 ElevenLabs takes (all voice = Sanjay sahu) into lines, give each speaker his own pitch, lay them on the
timeline and write the mouth data. usage: make_voice.py <build_dir>   -> build/voice.wav, build/timeline.json"""
import subprocess, sys, json, os, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; os.makedirs(B, exist_ok=True)
SR = 48000; FPS = 30
# speaker: rubberband pitch factor (formants move with it), tempo
SP = {'N': ('narrator', 1.0, 1.08), 'G': ('gopal', 1.13, 1.07), 'S': ('seth', 0.82, 1.03)}
# id, speaker, start, end in the take (from the ElevenLabs word times), gap before the line on the timeline
LINES = [
 ('n1', 'N', 0.20, 3.60, 0.70), ('g1', 'G', 0.05, 4.30, 0.25), ('n2', 'N', 3.88, 7.30, 0.22),
 ('n3', 'N', 7.50, 10.85, 0.30), ('n4', 'N', 11.00, 13.95, 0.12),
 ('s1', 'S', 0.20, 3.85, 0.35), ('g2', 'G', 4.66, 9.70, 0.18), ('s2', 'S', 4.12, 7.55, 0.15),
 ('n5', 'N', 14.20, 16.45, 0.45), ('n6', 'N', 16.77, 20.45, 0.15), ('n7', 'N', 20.60, 23.80, 0.30),
 ('g3', 'G', 9.95, 14.45, 0.30), ('n8', 'N', 23.96, 29.10, 0.35),
 ('s3', 'S', 7.80, 10.33, 0.30), ('g4', 'G', 14.53, 18.10, 0.22), ('n9', 'N', 29.26, 33.40, 0.40)]
def load(name, pitch, tempo, a, b):
    f = f'atrim={a}:{b},asetpts=PTS-STARTPTS,highpass=f=70,rubberband=pitch={pitch}:tempo={tempo}:pitchq=quality'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/voice/{name}.mp3', '-af', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    w = int(.02 * SR); e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)]); on = np.where(e > .012)[0]
    i, j = max(0, on[0] * w - int(.03 * SR)), min(len(x), (on[-1] + 1) * w + int(.08 * SR)); x = x[i:j]
    n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    v = x[np.abs(x) > .02]; x *= .12 / np.sqrt((v ** 2).mean())          # same loudness for every line
    return x
def mouths(x):     # one mouth shape per video frame: 0 shut, 1 small, 2 mid, 3 wide, 4 round
    hop = SR // FPS; out = []
    for i in range(0, len(x), hop):
        s = x[i:i + hop * 2]; r = np.sqrt((s ** 2).mean() + 1e-12); S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 4096)); f = np.fft.rfftfreq(4096, 1 / SR)
        b = lambda lo, hi: S[(f >= lo) & (f < hi)].sum() + 1e-9
        rnd = b(250, 700) / b(1200, 3200)
        out.append(0 if r < .022 else 4 if rnd > 2.6 and r < .16 else 1 if r < .06 else 2 if r < .125 else 3)
    for i in range(1, len(out)):                                         # hold each shape for 2 frames or more
        if i % 2: out[i] = out[i - 1]
    return out
t = 0; L = []; tr = []
for id, sp, a, b, gap in LINES:
    x = load(*SP[sp], a, b); t += gap; L.append(dict(id=id, sp=sp, t0=round(t, 3), t1=round(t + len(x) / SR, 3), m=mouths(x))); tr.append((t, x)); t += len(x) / SR
story = t + .45; total = story + 3.0; y = np.zeros(int(total * SR) + 1, np.float32)
for s, x in tr: i = int(s * SR); y[i:i + len(x)] += x
y /= max(1, np.abs(y).max() / .97)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{B}/voice.wav'], input=y.tobytes(), check=True)
json.dump(dict(fps=FPS, story=round(story, 3), total=round(total, 3), lines=L), open(f'{B}/timeline.json', 'w'))
for l in L: print(l['id'], l['sp'], l['t0'], l['t1'], ''.join(map(str, l['m'][::2])))
print('story', story, 'total', total)
