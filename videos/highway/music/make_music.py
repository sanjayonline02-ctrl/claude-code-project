# Original procedural horror score for "Highway ki lift" (no samples, no third-party audio - every sound is synthesised here).
# D minor. Low drone + night wind under everything; a slow heartbeat when she appears and in the cab; near-silence when
# "koi jawaab nahi"; a sting on the empty seat; a detuned music-box lullaby at the dhaba and in the flashback; a swell to the
# last line. Section times come from the voice timeline. The track runs 3 s past the voice for the end card.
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

# ---- section gains (seconds from the voice timeline) ----
T_PICK, T_CAB, T_MIRROR, T_THAND, T_BOARD, T_JAWAB, T_KHAALI, T_DHABA, T_FB, T_HIT, T_HARSAAL, T_KOI_REVEAL, T_END = \
    11.99, 31.01, 35.94, 41.35, 45.89, 52.94, 57.42, 63.5, 71.6, 76.82, 83.42, 94.16, 95.76
t = np.arange(N) / SR

# 1) drone: D1 + A1 + D2, slow beating detune, breathing level
drone = np.zeros(N)
for f, g in ((midi(26), 0.5), (midi(33), 0.32), (midi(38), 0.22)):
    for det in (-0.08, 0.07):
        ff = f * 2 ** (det / 12); drone += g * (np.sin(2 * np.pi * ff * t) + 0.3 * np.sin(2 * np.pi * 2 * ff * t + 1.0))
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 7.0)
drone *= curve([(0, 0), (1.5, 0.8), (T_PICK, 0.9), (T_JAWAB, 1.0), (T_JAWAB + 0.6, 0.55), (T_KHAALI, 0.55), (T_KHAALI + 0.3, 1.0),
                (T_DHABA, 0.7), (T_HIT - 0.05, 0.8), (T_HIT, 0.0), (T_HIT + 0.9, 0.0), (T_HIT + 2.5, 0.7), (T_HARSAAL, 0.9), (T_KOI_REVEAL, 1.15), (T_END, 0.9), (DUR - 0.2, 0)])
out += 0.22 * drone

# 2) night wind: filtered noise with slow gusts (roads / outside only)
wind = lp(rng.normal(0, 1, N), 380) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 5.3 + 1) * np.sin(2 * np.pi * t / 2.1))
wind *= curve([(0, 0), (1.0, 1), (T_CAB - 0.5, 1), (T_CAB, 0.25), (T_BOARD, 0.8), (T_BOARD + 4.6, 0.8), (50.5, 0.25), (T_DHABA, 0.5), (T_FB, 0.9), (T_HIT, 0), (T_HIT + 1.5, 0.6), (T_HARSAAL, 1), (DUR - 0.3, 0.3), (DUR, 0)])
out += 1.4 * wind

# 3) dissonant pad cluster (D, Eb, A, Ab) swelling at the tense moments
def cluster(notes, dur, att=2.0, rel=1.5):
    n = int(SR * dur); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for det in (-0.1, 0.1):
            ff = midi(m) * 2 ** (det / 12); s += sum(np.sin(2 * np.pi * ff * h * tt + h) / h ** 2 for h in range(1, 5))
    e = np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / rel); return s / (len(notes) * 2) * np.clip(e, 0, 1)
for t0, dur, g in ((T_PICK + 2.0, 8.5, 0.1), (T_MIRROR, 9.0, 0.13), (T_KHAALI, 6.0, 0.16), (T_HARSAAL, 9.0, 0.11), (92.4, DUR - 92.4, 0.17)):
    add(cluster([50, 51, 57, 56], dur), t0, g)

# 4) heartbeat: lub-dub thumps
def thump(f0=55, d=0.16):
    n = int(SR * 0.4); tt = np.arange(n) / SR; f = f0 + 40 * np.exp(-tt * 25)
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, d), 300)
def heart(t0, t1, bpm0, bpm1, g):
    x = t0
    while x < t1:
        k = (x - t0) / max(0.01, t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * k
        add(thump(), x, g); add(thump(48, 0.12), x + 0.28, g * 0.7); x += 60 / bpm
heart(T_PICK + 1.0, 30.6, 56, 64, 0.55)
heart(T_MIRROR + 0.5, T_BOARD - 0.4, 66, 84, 0.6)
heart(T_HARSAAL + 1.0, 92.2, 60, 78, 0.5)
heart(92.5, T_END - 0.3, 82, 96, 0.62)

# 5) music-box lullaby (D minor), slightly detuned, at the dhaba and in the flashback; a few notes in the opening
def mbox(f, dur=1.6):
    n = int(SR * dur); tt = np.arange(n) / SR; ff = f * 2 ** (rng.normal(0, 0.06) / 12)
    return (np.sin(2 * np.pi * ff * tt) + 0.35 * np.sin(2 * np.pi * ff * 4.2 * tt) * np.exp(-tt * 9) + 0.15 * np.sin(2 * np.pi * ff * 2 * tt)) * env(n, 0.002, 0.55)
MEL = [74, 77, 76, 74, 72, 74, 69, -1, 70, 74, 72, 70, 69, 67, 69, -1]   # D F E D C D A . Bb D C Bb A G A .
def lullaby(t0, t1, step, g):
    x, i = t0, 0
    while x < t1:
        m = MEL[i % len(MEL)]
        if m > 0: add(mbox(midi(m)), x, g)
        x += step; i += 1
for x, m in ((0.6, 74), (2.0, 77), (3.4, 76), (5.0, 69)): add(mbox(midi(m), 2.4), x, 0.08)
lullaby(T_DHABA + 0.4, T_FB - 0.3, 0.55, 0.075)
lullaby(T_FB, T_HIT - 0.1, 0.62, 0.09)
lullaby(T_HIT + 2.0, T_HARSAAL - 0.4, 0.7, 0.07)

# 6) stings: a low boom + a high glassy scrape on the empty seat and on the last reveal; a dull boom after the flash
def boom(d=2.2):
    n = int(SR * d); tt = np.arange(n) / SR; f = 38 + 30 * np.exp(-tt * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.8)
def scrape(d=2.5):
    n = int(SR * d); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in (1760, 1864.7, 2489):
        s += np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 5.5 * tt))
    return s / 3 * np.minimum(1, tt / 0.05) * np.exp(-tt / 0.9)
add(boom(), T_KHAALI, 0.55); add(scrape(), T_KHAALI + 0.02, 0.05)
add(boom(3.0), T_HIT + 0.9, 0.35)
add(boom(3.0), T_KOI_REVEAL, 0.6); add(scrape(3.0), T_KOI_REVEAL + 0.02, 0.06)

# 7) a high eerie tone sliding down when the radio dies
n = int(SR * 3.0); tt = np.arange(n) / SR; f = 1200 * np.exp(-tt * 0.35)
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.3) * np.exp(-tt / 1.2), 44.79, 0.04)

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
