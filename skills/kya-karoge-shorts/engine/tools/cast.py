#!/usr/bin/env python3
"""Several voices -> one voice.wav + words.json. usage: cast.py <story dir>
<story>/cast.json = {"tempo": 1.13, "keep": 0.1, "lines": [{"who": "maa", "take": "takes/2_maa.mp3", "gap": 0.1, "cut": [[a, b], ...] (seconds of the take to drop),
  "tempo": 1.1, "phone": true (telephone sound), "gain": 0 (dB), "words": [["Beta!", 0.32, 0.96], ...] (display spelling, seconds in the take)}]}
Every line is cut to its words, pauses shortened, set to the same loudness, then laid one after the other. words.json also carries "who"."""
import sys, json, subprocess, wave, os, numpy as np
d = sys.argv[1]; C = json.load(open(f'{d}/cast.json')); SR = 48000
def ff(args, x=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *args, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=None if x is None else x.astype('<f4').tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float)
RAW = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-']
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / hi) ** 8) / (1 + (lo / np.maximum(f, 1e-6)) ** 6), len(x))
def rms(x): a = np.abs(x); a = x[a > a.max() * .08]; return np.sqrt((a ** 2).mean())
out, words, t = [], [], 0.
for L in C['lines']:
    x = ff(['-i', f"{d}/{L['take']}"]); W = L['words']; keep = L.get('keep', C.get('keep', .1)); tempo = L.get('tempo', C.get('tempo', 1.13))
    cuts = [[0, max(0, L.get('from', W[0][1]) - .03)], *L.get('cut', []), [min(len(x) / SR, L.get('to', W[-1][2]) + .06), len(x) / SR]]
    n = len(x) // 480; q = 20 * np.log10(np.sqrt((x[:n * 480].reshape(n, 480) ** 2).mean(1)) + 1e-9) < 20 * np.log10(rms(x)) + L.get('th', -24); i = 0
    while i < n:                          # shorten quiet stretches
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            a, b = i / 100, j / 100
            if b - a > keep + .04 and not any(a < v and b > u for u, v in cuts): cuts.append([a + keep / 2, b - keep / 2])
            i = j
        else: i += 1
    cuts.sort(); seg, pos, f = [], 0, 240
    for a, b in cuts + [[len(x) / SR, 0]]:
        s = x[int(pos * SR):int(a * SR)].copy(); pos = max(pos, b)
        if len(s) > 2 * f: r = np.linspace(0, 1, f); s[:f] *= r; s[-f:] *= r[::-1]; seg.append(s)
    y = ff([*RAW, '-af', f'atempo={tempo}'], np.concatenate(seg))
    if L.get('phone'): y = band(y, 330, 3200); y = np.tanh(y / rms(y) * .55)
    y *= .11 / rms(y) * 10 ** (L.get('gain', 0) / 20); y = np.tanh(y / .75) * .75
    mv = lambda s: (s - sum(max(0, min(s, b) - a) for a, b in cuts if s > a)) / tempo
    t += L.get('gap', .06); k0 = len(words)
    for w, a, b in W: words.append({'w': w, 's': round(t + mv(a), 3), 'e': round(t + mv(b), 3), 'who': L['who']})
    for p, k in zip(words[k0:], words[k0 + 1:]): p['e'] = max(p['s'] + .04, min(p['e'], k['s']))
    out.append((t, y)); print(f"{L['who']:8} {t:6.2f} - {t + len(y) / SR:6.2f}  words {k0}-{len(words) - 1}"); t += len(y) / SR
V = np.zeros(int((t + .05) * SR))
for a, y in out: i = int(a * SR); V[i:i + len(y)] += y
with wave.open(f'{d}/voice.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((V * 32767).clip(-32767, 32767).astype('<i2').tobytes())
json.dump(words, open(f'{d}/words.json', 'w'), ensure_ascii=False, indent=0); print(f'{t:.2f} s, {len(words)} words')
