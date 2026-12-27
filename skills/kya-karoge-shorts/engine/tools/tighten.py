#!/usr/bin/env python3
"""Tighten a voice take (shorter pauses, slightly faster) and move its word timings along with it.
usage: tighten.py take.mp3 words_raw.json voice.wav words.json [--keep 0.13] [--min 0.18] [--tempo 1.12] [--th -42]
words_raw.json = [{"w": "Raat", "s": 0.16, "e": 0.48}, ...]  (display spelling; seconds in the take)"""
import argparse, json, subprocess, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('raw'); ap.add_argument('wav'); ap.add_argument('out')
ap.add_argument('--keep', type=float, default=.13); ap.add_argument('--min', type=float, default=.18)
ap.add_argument('--tempo', type=float, default=1.12); ap.add_argument('--th', type=float, default=-42); a = ap.parse_args()
SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
w = SR // 100; n = len(x) // w
q = 20 * np.log10(np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9) < a.th
cuts, i = [], 0            # (start, end) seconds removed from the take
while i < n:
    if q[i]:
        j = i
        while j < n and q[j]: j += 1
        s, e = i / 100, j / 100; k = .05 if i == 0 else (.12 if j >= n else a.keep)
        if e - s > max(k, 0 if i == 0 or j >= n else a.min):
            cuts.append((0, e - k) if i == 0 else (s + k, len(x) / SR) if j >= n else (s + k / 2, e - k / 2))
        i = j
    else: i += 1
f = int(.008 * SR); parts, pos = [], 0
for s, e in cuts + [(len(x) / SR, 0)]:
    seg = x[int(pos * SR):int(s * SR)].copy(); pos = e
    if len(seg) > 2 * f: r = np.linspace(0, 1, f, dtype=np.float32); seg[:f] *= r; seg[-f:] *= r[::-1]; parts.append(seg)
y = np.concatenate(parts)
def move(t):               # take time -> tightened time
    d = 0
    for s, e in cuts:
        if t >= e: d += e - s
        elif t > s: d += t - s
    return round((t - d) / a.tempo, 3)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={a.tempo},loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), '-c:a', 'pcm_s16le', a.wav], input=y.tobytes(), check=True)
W = [{'w': k['w'], 's': move(k['s']), 'e': move(k['e'])} for k in json.load(open(a.raw))]
for p, k in zip(W, W[1:]): p['e'] = max(p['s'] + .04, min(p['e'], k['s']))
json.dump(W, open(a.out, 'w'), ensure_ascii=False, indent=0)
print(f'{len(x)/SR:.2f}s -> {len(y)/SR/a.tempo:.2f}s, {len(cuts)} pauses shortened, {len(W)} words')
