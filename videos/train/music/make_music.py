# Original procedural horror score for "Aakhri local train" (no samples, no third-party audio - every sound is synthesised here).
# A low D-minor drone, the train itself (rumble + the da-dum of the rail joints, faster when the train will not stop, silent
# when it is parked in the morning), a dissonant pad that swells as the man comes closer, a heartbeat, total silence each time
# the lights go out and a sting when they come back. Track runs 3 s past the voice for the end card.
# usage: make_music.py out.wav times.json [duration]
import numpy as np, wave, sys, json
TM = json.load(open(sys.argv[2]))
SR = 48000; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 83.4; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(11)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > i: out[i:j] += sig[: j - i] * g
def env(n, a=0.005, d=0.3): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, fc):   # one-pole low-pass (vectorised per block with scipy-free recursion)
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def curve(pts):
    t = np.arange(N) / SR; ts, gs = zip(*pts); return np.interp(t, ts, gs)
t = np.arange(N) / SR
O1, B1, O2, B2, O3, B3 = TM['out1'], TM['back1'], TM['out2'], TM['back2'], TM['out3'], TM['back3']
END = TM['seat'] + 4.5
def gap(a, b, k=0.0):   # silence while the lights are out (quick dip in, quick back)
    return [(a - 0.04, None), (a, k), (b - 0.02, k), (b, None)]
def mk(base, gaps):     # merge a base curve with silent gaps
    g = curve(base)
    for a, b in gaps: g[int(a * SR):int(b * SR)] *= 0.0
    return g
GAPS = [(O1, B1), (O2, B2), (O3, B3)]

# 1) drone: D1 + A1 + D2, slow beating detune
drone = np.zeros(N)
for f, g in ((midi(26), 0.5), (midi(33), 0.3), (midi(38), 0.2)):
    for det in (-0.09, 0.08):
        ff = f * 2 ** (det / 12); drone += g * (np.sin(2 * np.pi * ff * t) + 0.3 * np.sin(2 * np.pi * 2 * ff * t + 1.0))
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 7.0)
drone *= mk([(0, 0), (1.5, 0.7), (TM['aadmi'], 0.8), (TM['light1'], 0.9), (TM['saamne'], 1.05), (TM['tasveer'], 1.15), (TM['utha'], 1.2),
             (TM['subah'] - 0.1, 1.1), (TM['subah'] + 0.6, 0.3), (TM['harraat'], 0.8), (TM['seat'], 1.1), (DUR, 1.0)], GAPS)
out += 0.2 * drone

# 2) the train: low rumble (filtered noise) + rail-joint clacks; rate follows the story's speed, gone in the morning
speed = curve([(0, 0), (TM['dibba'], 12), (TM['station1'], 12), (TM['station1'] + 0.8, 3), (TM['station1'] + 2.4, 3), (TM['station1'] + 3.2, 12),
               (TM['station2'], 12), (TM['station2'] + 0.8, 3), (TM['station2'] + 2.4, 3), (TM['station2'] + 3.2, 12), (TM['rukna'], 24),
               (TM['stations'], 34), (TM['aakhri'], 18), (TM['subah'] - 0.01, 18), (TM['subah'], 0), (TM['harraat'] - 0.01, 0), (TM['harraat'], 2),
               (TM['seat'], 12), (DUR, 12)])
inside = curve([(0, 0.25), (TM['dibba'] - 0.01, 0.25), (TM['dibba'], 1), (TM['chadha'] - 0.01, 1), (TM['chadha'], 0.3), (TM['aadmi'] - 0.01, 0.3), (TM['aadmi'], 1),
                (TM['subah'] - 0.01, 1), (TM['subah'], 0), (TM['harraat'] - 0.01, 0), (TM['harraat'], 0.3), (TM['seat'] - 0.01, 0.3), (TM['seat'], 1), (DUR, 1)])
noise = rng.normal(0, 1, N)
rumble = lp(lp(noise, 140), 140) * 6
rumble *= (0.35 + 0.65 * np.clip(speed / 20, 0, 1.4)) * inside
out += 0.22 * rumble
def clack(f0=180, d=0.05):
    n = int(SR * 0.12); tt = np.arange(n) / SR
    return (rng.normal(0, 1, n) * np.exp(-tt / 0.012) * 0.6 + np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / d)) * env(n, 0.001, 0.05)
pos, x = 0.0, 0.0   # wheels hit a joint every 13 m (two bogies: da-dum)
while x < DUR:
    i = int(x * SR); v = speed[min(N - 1, i)]
    pos += v * 0.005; x += 0.005
    if pos >= 13.0 and v > 0.5:
        pos -= 13.0; g = 0.28 * inside[min(N - 1, i)]
        silent = any(a <= x < b for a, b in GAPS)
        if not silent: add(clack(), x, g); add(clack(160), x + 2.2 / max(v, 2), g * 0.8)

# 3) dissonant pad cluster (D, Eb, A, Ab) swelling as he comes closer
def cluster(notes, dur, att=2.0, rel=1.5):
    n = int(SR * dur); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for det in (-0.1, 0.1):
            ff = midi(m) * 2 ** (det / 12); s += sum(np.sin(2 * np.pi * ff * h * tt + h) / h ** 2 for h in range(1, 5))
    e = np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / rel); return s / (len(notes) * 2) * np.clip(e, 0, 1)
pad = np.zeros(N); _o = out; out = pad
for t0, t1, g in ((TM['paas1'], O2, 0.1), (B2, TM['utha'], 0.15), (TM['rukna'], O3, 0.14), (B3, TM['subah'], 0.18), (TM['seat'], DUR, 0.16)):
    add(cluster([50, 51, 57, 56], t1 - t0), t0, g)
out = _o + pad * mk([(0, 1), (DUR, 1)], GAPS)

# 4) heartbeat while the paper is right in front of him, and at the door
def thump(f0=55, d=0.16):
    n = int(SR * 0.4); tt = np.arange(n) / SR; f = f0 + 40 * np.exp(-tt * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, d)
def heart(t0, t1, bpm0, bpm1, g):
    x = t0
    while x < t1:
        k = (x - t0) / max(0.01, t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * k
        if not any(a <= x < b for a, b in GAPS): add(thump(), x, g); add(thump(48, 0.12), x + 0.28, g * 0.7)
        x += 60 / bpm
heart(B2 + 0.2, TM['utha'], 64, 104, 0.5)
heart(TM['rukna'], O3, 96, 120, 0.45)

# 5) stings: low boom + glassy scrape when the lights come back / on the reveals
def boom(d=2.2):
    n = int(SR * d); tt = np.arange(n) / SR; f = 38 + 30 * np.exp(-tt * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.8)
def scrape(d=2.5):
    n = int(SR * d); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in (1760, 1864.7, 2489): s += np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 5.5 * tt))
    return s / 3 * np.minimum(1, tt / 0.05) * np.exp(-tt / 0.9)
add(boom(), B1, 0.35)
add(boom(), B2, 0.45); add(scrape(), B2 + 0.02, 0.04)
add(boom(), TM['photo_push'], 0.5); add(scrape(), TM['photo_push'] + 0.02, 0.05)
add(boom(3.0), B3, 0.6); add(scrape(3.0), B3 + 0.02, 0.06)
add(boom(3.0), TM['smile'], 0.55); add(scrape(3.0), TM['smile'] + 0.02, 0.06)
add(boom(3.2), TM['seat'] + 3.2, 0.5)

# ---- cheap room reverb, fades, normalise to -1 dBFS
ir_n = int(SR * 1.4); ir = rng.normal(0, 1, ir_n) * np.exp(-np.arange(ir_n) / SR / 0.4); ir[0] = 0; ir /= np.sqrt(np.sum(ir ** 2)) * 4
L = 1 << int(np.ceil(np.log2(N + ir_n)))
wet = np.fft.irfft(np.fft.rfft(out, L) * np.fft.rfft(ir, L), L)[:N]
out = out + 0.5 * wet
fade = np.ones(N); fi = int(SR * 1.0); fo = int(SR * 2.4); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
out *= fade; out /= np.max(np.abs(out)) / 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], DUR, 's')
