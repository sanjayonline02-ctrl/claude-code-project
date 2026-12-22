# Original procedural background track for "Mumbai ke Dabbawale" (no samples, no third-party audio).
# Tanpura-style drone + tabla-like thekas (dha / na / ge) + a Karplus-Strong "sitar" pluck melody + shaker.
# 96 bpm, D tonic (Mixolydian flavour). Sections follow the video: busy morning relay, calmer office/proud middle, warm sunset ending.
import numpy as np, wave, sys
SR = 48000; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 94.0; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(7)
BPM = 96; BEAT = 60 / BPM
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > i: out[i:j] += sig[: j - i] * g
def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-t / d); return e
def pluck(f, dur=1.4, bright=0.5):     # Karplus-Strong string with a little "jawari" buzz
    n = int(SR * dur); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = 0.996 * (bright * buf[i % p] + (1 - bright) * buf[(i + 1) % p])
    y = np.tanh(2.2 * y) * 0.6 + y * 0.4
    return y * env(n, 0.002, dur * 0.5)
def dha(): n = int(SR * 0.45); t = np.arange(n) / SR; f = 95 * np.exp(-t * 6) + 60; b = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.16); h = na(); b[:len(h)] += h * 0.5; return b
def ge(): n = int(SR * 0.5); t = np.arange(n) / SR; f = 80 + 40 * np.exp(-t * 4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 0.22)
def na():
    n = int(SR * 0.22); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(620, 1), (1240, 0.5), (1860, 0.25)]) * env(n, 0.001, 0.05)
    return s + rng.normal(0, 1, n) * env(n, 0.001, 0.012) * 0.3
def shaker(): n = int(SR * 0.08); return rng.normal(0, 1, n) * env(n, 0.004, 0.025)
# ---- tanpura drone (Pa-Sa-Sa-Sa' cycle), whole length
D = 50  # D3
for k in range(int(DUR / (BEAT * 4)) + 1):
    for j, m in enumerate([D + 7 - 12, D, D, D - 12]):
        t0 = k * BEAT * 4 + j * BEAT
        add(pluck(midi(m), 3.2, 0.62), t0, 0.22)
# ---- sections (seconds) -> intensity
def inten(t):
    if t < 3.6: return 0.55          # hook: light
    if t < 58.5: return 1.0          # the relay: busy
    if t < 81.4: return 0.75         # office / hands / pride
    if t < 86.8: return 0.9          # 130 years
    return 0.5                       # sunset: soft
# ---- tabla theka (keherwa: dha ge na ti na ka dhi na) + shaker on 8ths
bols = ['dha', 'ge', 'na', 'na', 'na', 'ge', 'dha', 'na']
step = BEAT / 2; k = 0; t = 0.0
while t < DUR - 0.5:
    g = inten(t); b = bols[k % 8]
    if g >= 0.7 or k % 2 == 0:
        add({'dha': dha, 'ge': ge, 'na': na}[b](), t, 0.55 * g)
    if g >= 0.75: add(shaker(), t + step / 2, 0.08 * g)
    t += step; k += 1
# ---- melody: a cheerful 8-bar phrase in D Mixolydian, repeated with variations
scale = [0, 2, 4, 5, 7, 9, 10, 12, 14]
phrase = [(4, 1), (5, 0.5), (4, 0.5), (2, 1), (0, 1), (2, 0.5), (4, 0.5), (5, 1), (4, 2),
          (7, 1), (5, 0.5), (4, 0.5), (5, 1), (4, 0.5), (2, 0.5), (1, 1), (0, 2)]
t = 3.7; var = 0
while t < DUR - 2:
    for deg, ln in phrase:
        if t >= DUR - 2: break
        g = inten(t)
        if t < 58.5 or t > 81.4 or var % 2 == 0:
            m = D + 12 + scale[min(len(scale) - 1, deg + (2 if var % 3 == 2 and deg < 5 else 0))]
            add(pluck(midi(m), 1.6, 0.48), t, 0.32 * g)
        t += ln * BEAT
    var += 1
# ---- gentle fade in / out, normalise to -1 dBFS peak
fade = np.ones(N); fi = int(SR * 0.8); fo = int(SR * 3.0); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
out *= fade; out /= np.max(np.abs(out)) / 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], DUR, 's')
