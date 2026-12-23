# Original procedural horror score for "CCTV ki ladki" (no samples, no third-party audio - every sound is synthesised here).
# C minor drone, the guard room's electric hum, heartbeat that speeds up as she comes closer, silence when he turns round,
# stings on every reveal, a music-box in the morning. Track runs 3 s past the voice for the end card.
import numpy as np, wave, sys
SR = 48000; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 98.8; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(6)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > i: out[i:j] += sig[: j - i] * g
def env(n, a=0.005, d=0.3): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, fc):   # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(0, len(x), 4096):
        blk = x[i:i + 4096]; o = np.empty_like(blk)
        for k in range(len(blk)): s = (1 - a) * blk[k] + a * s; o[k] = s
        y[i:i + 4096] = o
    return y
def curve(pts):   # piecewise-linear gain curve over the whole track: [(t, g), ...]
    t = np.arange(N) / SR; ts, gs = zip(*pts); return np.interp(t, ts, gs)

# ---- section times (seconds, from the CCTV voice timeline: 08_cctv/timeline.ts) ----
T_GUARD, T_HILA, T_LADKI, T_KHAR, T_KHAALI, T_CAM3, T_SAANS, T_KUNDI, T_CAM8, T_SEEN, T_JHATKE, T_KAMRA, T_DHEERE, T_CHEHRA, T_MUSK, \
    T_KURSI, T_SUBAH, T_MILA, T_HARRAAT, T_DO, T_END = \
    4.77, 13.29, 15.52, 23.32, 26.78, 28.44, 38.27, 42.86, 46.75, 52.46, 55.07, 56.15, 57.25, 59.8, 62.82, 66.7, 67.63, 73.58, 75.5, 79.59, 83.4
t = np.arange(N) / SR

# 1) drone: C1 + G1 + C2, slow beating detune
drone = np.zeros(N)
for f, g in ((midi(24), 0.5), (midi(31), 0.32), (midi(36), 0.22)):
    for det in (-0.09, 0.08):
        ff = f * 2 ** (det / 12); drone += g * (np.sin(2 * np.pi * ff * t) + 0.3 * np.sin(2 * np.pi * 2 * ff * t + 1.0))
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 6.5)
drone *= curve([(0, 0), (1.5, 0.7), (T_HILA, 0.85), (T_LADKI, 1.0), (T_SAANS, 1.1), (T_JHATKE - 0.05, 1.15), (T_JHATKE + 0.2, 0.0), (T_KAMRA + 0.3, 0.0),
                (T_DHEERE, 0.6), (T_MUSK, 1.15), (T_KURSI + 0.7, 1.1), (T_SUBAH, 0.35), (T_MILA, 0.5), (T_HARRAAT, 0.9), (T_DO, 1.2), (T_END, 1.0), (DUR - 0.2, 0)])
out += 0.22 * drone

# 2) electric hum of the guard room (50 Hz mains + harmonics), thin and constant at night, gone in the morning
hum = sum(np.sin(2 * np.pi * 50 * k * t + k) / k for k in (1, 2, 3, 4, 6)) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 3.1))
hum *= curve([(0, 0), (T_GUARD - 0.2, 0), (T_GUARD + 0.3, 1), (T_JHATKE, 1), (T_JHATKE + 0.2, 0.2), (T_DHEERE, 1), (T_SUBAH - 0.1, 1), (T_SUBAH, 0), (T_HARRAAT, 0), (T_HARRAAT + 0.5, 1), (DUR, 0.6)])
out += 0.05 * hum

# 3) dissonant pad cluster (C, Db, G, Gb) swelling at the tense moments
def cluster(notes, dur, att=2.0, rel=1.5):
    n = int(SR * dur); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for det in (-0.1, 0.1):
            ff = midi(m) * 2 ** (det / 12); s += sum(np.sin(2 * np.pi * ff * h * tt + h) / h ** 2 for h in range(1, 5))
    e = np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / rel); return s / (len(notes) * 2) * np.clip(e, 0, 1)
for t0, dur, g in ((T_LADKI, 7.5, 0.1), (T_CAM3, 9.5, 0.12), (T_CAM8, 8.0, 0.15), (T_CHEHRA, 7.6, 0.17), (T_HARRAAT, DUR - T_HARRAAT, 0.15)):
    add(cluster([48, 49, 55, 54], dur), t0, g)

# 4) heartbeat: lub-dub thumps, faster as she comes closer
def thump(f0=55, d=0.16):
    n = int(SR * 0.4); tt = np.arange(n) / SR; f = f0 + 40 * np.exp(-tt * 25)
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, d), 300)
def heart(t0, t1, bpm0, bpm1, g):
    x = t0
    while x < t1:
        k = (x - t0) / max(0.01, t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * k
        add(thump(), x, g); add(thump(48, 0.12), x + 0.28, g * 0.7); x += 60 / bpm
heart(T_CAM3 + 0.3, T_JHATKE - 0.1, 58, 100, 0.55)
heart(T_DHEERE + 0.6, T_KURSI + 0.5, 62, 92, 0.5)
heart(T_HARRAAT + 1.5, T_DO - 0.2, 56, 72, 0.45)

# 5) a detuned music-box: a few notes in the opening and when the morning comes
def mbox(f, dur=1.6):
    n = int(SR * dur); tt = np.arange(n) / SR; ff = f * 2 ** (rng.normal(0, 0.07) / 12)
    return (np.sin(2 * np.pi * ff * tt) + 0.35 * np.sin(2 * np.pi * ff * 4.2 * tt) * np.exp(-tt * 9) + 0.15 * np.sin(2 * np.pi * ff * 2 * tt)) * env(n, 0.002, 0.55)
MEL = [72, 75, 74, 72, 70, 72, 67, -1, 68, 72, 70, 68, 67, 65, 67, -1]
def lullaby(t0, t1, step, g):
    x, i = t0, 0
    while x < t1:
        m = MEL[i % len(MEL)]
        if m > 0: add(mbox(midi(m)), x, g)
        x += step; i += 1
for x, m in ((0.5, 72), (1.9, 75), (3.3, 74), (4.9, 67)): add(mbox(midi(m), 2.4), x, 0.08)
lullaby(T_SUBAH + 0.3, T_HARRAAT - 0.3, 0.6, 0.07)

# 6) stings: low boom + glassy scrape on the reveals
def boom(d=2.2):
    n = int(SR * d); tt = np.arange(n) / SR; f = 38 + 30 * np.exp(-tt * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.8)
def scrape(d=2.5):
    n = int(SR * d); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in (1760, 1864.7, 2489):
        s += np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 5.5 * tt))
    return s / 3 * np.minimum(1, tt / 0.05) * np.exp(-tt / 0.9)
add(boom(), T_LADKI, 0.35)
add(boom(), T_KHAALI, 0.45); add(scrape(), T_KHAALI + 0.02, 0.04)
add(boom(), T_SEEN, 0.55); add(scrape(), T_SEEN + 0.02, 0.05)
add(boom(3.0), T_MUSK, 0.5); add(scrape(3.0), T_MUSK + 0.02, 0.06)
add(boom(3.0), T_KURSI, 0.6)
add(boom(3.2), T_DO, 0.6); add(scrape(3.0), T_DO + 0.02, 0.06)

# ---- cheap room: a short decaying-noise reverb, then fade in / out and normalise to -1 dBFS
ir_n = int(SR * 1.6); ir = rng.normal(0, 1, ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir[0] = 0; ir /= np.sqrt(np.sum(ir ** 2)) * 4
L = 1 << int(np.ceil(np.log2(N + ir_n)))
wet = np.fft.irfft(np.fft.rfft(out, L) * np.fft.rfft(ir, L), L)[:N]
out = out + 0.6 * wet
fade = np.ones(N); fi = int(SR * 1.0); fo = int(SR * 2.4); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
out *= fade; out /= np.max(np.abs(out)) / 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], DUR, 's')
