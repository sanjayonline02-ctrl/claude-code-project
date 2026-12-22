# Original procedural background track for "Black box" (no samples, no third-party audio - every sound is synthesised here).
# Investigative / science-explainer mood: soft minor pad + pulsing bass + mallet arpeggio + light electronic kit.
# 100 bpm, A minor. Sections follow the video: mystery at the wreck, pulse in the cockpit, driving lab tests, dark seabed,
# lift for "safer flights", playful twist at the end.
import numpy as np, wave, sys
SR = 48000; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 84.2; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(32)
BPM = 100; BEAT = 60 / BPM; BAR = BEAT * 4
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > i: out[i:j] += sig[: j - i] * g
def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def adsr(n, a, r):
    e = np.ones(n); ia = min(n, int(a * SR)); ir = min(n, int(r * SR))
    e[:ia] = np.linspace(0, 1, ia); e[n - ir:] *= np.linspace(1, 0, ir); return e
def pad(fs, dur):       # detuned soft "saw" (6 harmonics) per note, slow attack
    n = int(SR * dur); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            s += sum(np.sin(2 * np.pi * ff * h * t + h) / h ** 1.6 for h in range(1, 7))
    return s / (len(fs) * 3) * adsr(n, 0.9, 1.2)
def mallet(f, dur=0.9):  # marimba-ish: sine + 4x partial, fast decay
    n = int(SR * dur); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 18)) * env(n, 0.002, 0.28)
def bass(f, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * env(n, 0.006, dur * 0.6)
def kick():
    n = int(SR * 0.35); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)
def hat(): n = int(SR * 0.05); return rng.normal(0, 1, n) * env(n, 0.001, 0.012)
def snare():
    n = int(SR * 0.2); t = np.arange(n) / SR
    return (rng.normal(0, 1, n) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.5) * env(n, 0.001, 0.06)
# ---- sections (seconds, from the voice timeline) -> (intensity, mode)
def sec(t):
    if t < 10.8: return 0.5, 'mystery'     # wreck, "ek dibba", BLACK BOX
    if t < 26.8: return 0.8, 'pulse'       # two boxes, cockpit CVR / FDR, the tail
    if t < 53.0: return 1.0, 'drive'       # chip, armour, cannon, fire, pressure
    if t < 67.5: return 0.6, 'deep'        # seabed, beacon, search ship
    if t < 75.3: return 0.85, 'lift'       # read-out, the lesson, safer flights
    return 0.9, 'play'                     # not black - ORANGE!
# chords per bar (A minor; 'lift' borrows the relative major)
MINOR = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]      # Am F G Em
MAJOR = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]      # C G Am F
nb = int(DUR / BAR) + 1
for b in range(nb):
    t0 = b * BAR; g, mode = sec(t0 + 0.01)
    ch = (MAJOR if mode in ('lift', 'play') else MINOR)[b % 4]
    add(pad([midi(m - 12) for m in ch], BAR + 1.0), t0, 0.16 * (0.7 + 0.3 * g))
    # bass: pulsing 8ths in pulse/drive/lift/play, long notes in mystery/deep
    root = midi(ch[0] - 24)
    if mode in ('mystery', 'deep'): add(bass(root, BAR), t0, 0.35)
    else:
        for k in range(8): add(bass(root, BEAT / 2), t0 + k * BEAT / 2, 0.26 * g * (1.0 if k % 2 == 0 else 0.7))
    # mallet arpeggio
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
    step = BEAT / 2 if mode in ('drive', 'play', 'lift') else BEAT
    for k in range(int(BAR / step)):
        if mode == 'mystery' and k % 2: continue
        if mode == 'deep' and k % 4 not in (0, 3): continue
        add(mallet(midi(arp[k % 8] + (12 if mode == 'deep' else 0))), t0 + k * step, 0.2 * g)
    # drums
    if mode in ('pulse', 'drive', 'lift', 'play'):
        for k in range(4):
            if mode != 'pulse' or k % 2 == 0: add(kick(), t0 + k * BEAT, 0.5 * g)
            if mode in ('drive', 'play') and k in (1, 3): add(snare(), t0 + k * BEAT, 0.16 * g)
        for k in range(8): add(hat(), t0 + k * BEAT / 2 + (BEAT / 4 if mode == 'pulse' else 0), 0.07 * g)
    elif mode == 'deep' and b % 2 == 0:   # a sonar-like soft ping in the deep section
        n = int(SR * 1.4); tt = np.arange(n) / SR
        add(np.sin(2 * np.pi * 1320 * tt) * env(n, 0.003, 0.35), t0, 0.06)
# ---- gentle fade in / out, normalise to -1 dBFS peak
fade = np.ones(N); fi = int(SR * 0.8); fo = int(SR * 3.0); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
out *= fade; out /= np.max(np.abs(out)) / 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], DUR, 's')
