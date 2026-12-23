# Original procedural background track for "Agar 1 din internet band ho jaye" (no samples, no third-party audio - every
# sound is synthesised here). Curious, light "what if" explainer feel: soft electric-piano chords, a marimba arpeggio,
# a gentle kick/hat groove at 96 bpm, bells for the "maze ki baat" turn, a warm golden-hour section, and a playful return.
# F major (Fmaj7 - Am7 - Dm7 - Bbmaj7). Section times come from the voice timeline. Runs 3 s past the voice for the end card.
# usage: python3 make_music.py <out.wav> <duration_s>
import numpy as np, wave, sys
SR = 48000; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 97.2; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(19); t = np.arange(N) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: out[i:j] += sig[: j - i] * g
def env(n, a=0.005, d=0.3): tt = np.arange(n) / SR; return np.minimum(1, tt / a) * np.exp(-tt / d)
def curve(pts): ts, gs = zip(*pts); return np.interp(t, ts, gs)
def lp1(x, fc):   # fast one-pole low-pass via FFT-free recursion on decimated blocks is slow in numpy; use a simple FIR moving average
    k = max(1, int(SR / fc / 2)); return np.convolve(x, np.ones(k) / k, 'same')

# ---- timeline (voice seconds) ----
HOOK, DUNIYA, YAAD, KALPANA, BAND, SUBAH, GPS, SHAAM, NUKSAAN, SUKOON, AGLI, MAZA, END = \
    0.0, 5.37, 8.26, 14.82, 18.98, 19.67, 57.46, 71.03, 79.78, 83.14, 86.42, 91.69, 94.16
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
CHORDS = [[53, 57, 60, 64], [57, 60, 64, 67], [50, 53, 57, 60], [46, 50, 53, 57]]   # Fmaj7 Am7 Dm7 Bbmaj7
BASS = [41, 45, 38, 46]

# 1) electric-piano pad: chord per bar, soft attack, tremolo; level by section
def epiano(notes, dur):
    n = int(SR * dur); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        f = midi(m); s += (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 3) + 0.1 * np.sin(2 * np.pi * 3 * f * tt) * np.exp(-tt * 6))
    e = np.minimum(1, tt / 0.04) * np.exp(-tt / 1.8) * np.minimum(1, (dur - tt) / 0.2)
    return s / len(notes) * np.clip(e, 0, 1) * (0.85 + 0.15 * np.sin(2 * np.pi * 4.5 * tt))
pad = np.zeros(N); x, i = 0.0, 0
while x < DUR:
    s = epiano(CHORDS[i % 4], BAR + 0.3); j = int(x * SR); k = min(N, j + len(s)); pad[j:k] += s[:k - j]; x += BAR; i += 1
pad *= curve([(0, 0), (0.8, 0.7), (DUNIYA, 0.7), (YAAD, 0.45), (KALPANA, 0.7), (BAND - 0.05, 0.9), (BAND + 0.05, 0.0), (SUBAH - 0.3, 0.0), (SUBAH, 0.75),
              (GPS, 0.8), (SHAAM, 0.95), (SUKOON, 1.0), (AGLI, 0.8), (END, 0.8), (DUR - 0.2, 0)])
out += 0.32 * pad

# 2) bass: round sine with a soft pluck, one note per half bar (groove sections + golden hour)
bass = np.zeros(N); x, i = 0.0, 0
while x < DUR:
    m = BASS[(i // 2) % 4]; n = int(SR * BEAT * 2); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * midi(m) * tt) + 0.2 * np.sin(2 * np.pi * 2 * midi(m) * tt)) * env(n, 0.01, 0.6)
    j = int(x * SR); k = min(N, j + n); bass[j:k] += s[:k - j]; x += BEAT * 2; i += 1
bass *= curve([(0, 0), (SUBAH - 0.1, 0), (SUBAH + 0.2, 0.8), (GPS, 0.8), (SHAAM - 0.3, 0.8), (SHAAM, 0.5), (SUKOON + 2, 0.5), (AGLI - 0.3, 0.3), (AGLI, 0.85), (END, 0.85), (DUR - 0.2, 0)])
out += 0.3 * bass

# 3) marimba arpeggio (8ths): curious in the hook, busy in the "day without internet" stretch
def marimba(f, dur=0.5):
    n = int(SR * dur); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt * 40) + 0.2 * np.sin(2 * np.pi * f * 10 * tt) * np.exp(-tt * 80)) * env(n, 0.002, 0.16)
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
mg = curve([(0, 0.0), (0.3, 0.7), (DUNIYA, 0.5), (YAAD, 0.0), (KALPANA, 0.4), (BAND - 0.05, 0.5), (BAND + 0.05, 0), (SUBAH, 0), (SUBAH + 0.1, 0.8),
            (GPS - 0.2, 0.8), (GPS, 0.55), (SHAAM - 0.3, 0.55), (SHAAM, 0.0), (AGLI, 0.0), (AGLI + 0.1, 0.9), (END, 0.9), (DUR, 0.5)])
x, i = 0.0, 0
while x < DUR:
    g = mg[min(N - 1, int(x * SR))]
    if g > 0.01: ch = CHORDS[int(x / BAR) % 4]; add(marimba(midi(ch[ARP[i % 8]] + 12)), x + rng.normal(0, 0.004), 0.16 * g)
    x += BEAT / 2; i += 1

# 4) drums: soft kick on 1 & 3, closed hat on 8ths, a light clap on 2 & 4 (groove sections only)
def kick():
    n = int(SR * 0.3); tt = np.arange(n) / SR; f = 50 + 70 * np.exp(-tt * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)
def hat():
    n = int(SR * 0.06); s = rng.normal(0, 1, n); s = s - lp1(s, 3000); return s * env(n, 0.001, 0.018)
def clap():
    n = int(SR * 0.15); s = rng.normal(0, 1, n); s = s - lp1(s, 900); return s * env(n, 0.002, 0.05)
dg = curve([(0, 0), (SUBAH, 0), (SUBAH + 0.05, 1), (GPS - 0.3, 1), (GPS, 0.7), (SHAAM - 0.4, 0.7), (SHAAM, 0), (AGLI, 0), (AGLI + 0.05, 1), (END + 1.5, 1), (DUR - 0.3, 0)])
x, i = SUBAH, 0
while x < DUR:
    g = dg[min(N - 1, int(x * SR))]
    if g > 0.01:
        if i % 4 == 0: add(kick(), x, 0.55 * g)
        if i % 4 == 2: add(clap(), x, 0.16 * g)
        add(hat(), x, (0.12 if i % 2 == 0 else 0.07) * g)
    x += BEAT / 2; i += 1

# 5) bells for "lekin maze ki baat" (GPS / map / calls) and twinkles in space
def bell(f, dur=1.8):
    n = int(SR * dur); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 6)) * env(n, 0.002, 0.7)
for k, m in enumerate([81, 84, 88, 86, 84, 81, 79, 81]): add(bell(midi(m)), GPS + 0.1 + k * BEAT, 0.07)
for k, m in enumerate([84, 88, 91]): add(bell(midi(m), 2.4), DUNIYA + 0.2 + k * 0.9, 0.05)
# the "band" drop: a short downward glide into silence
n = int(SR * 0.7); tt = np.arange(n) / SR; f = 880 * np.exp(-tt * 3.2)
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.01) * np.exp(-tt / 0.35), BAND - 0.6, 0.08)

# 6) golden hour: a slow plucked-string melody (Karplus-Strong) over the pad
def pluck(f, dur=1.6):
    n = int(SR * dur); p = int(SR / f); buf = rng.uniform(-1, 1, p); o = np.zeros(n)
    for q in range(n): o[q] = buf[q % p]; buf[q % p] = 0.5 * (buf[q % p] + buf[(q + 1) % p]) * 0.996
    return o * env(n, 0.002, 0.9)
MEL = [72, 74, 76, 72, 69, -1, 72, 74, 77, 76, 74, -1, 72, 69, 67, 69]
x, i = SHAAM + 0.3, 0
while x < AGLI - 0.4:
    m = MEL[i % len(MEL)]
    if m > 0: add(pluck(midi(m)), x, 0.13)
    x += BEAT; i += 1

# 7) memory (yaad): an old-radio style filtered version of the pad, a touch of vinyl crackle
crack = (rng.random(N) < 0.0006) * rng.normal(0, 1, N)
out += 0.25 * crack * curve([(0, 0), (YAAD, 0), (YAAD + 0.3, 1), (KALPANA - 0.3, 1), (KALPANA, 0)])

# ---- cheap room reverb, fades, normalise to -1 dBFS
ir_n = int(SR * 1.2); ir = rng.normal(0, 1, ir_n) * np.exp(-np.arange(ir_n) / SR / 0.3); ir[0] = 0; ir /= np.sqrt(np.sum(ir ** 2)) * 4
L = 1 << int(np.ceil(np.log2(N + ir_n)))
wet = np.fft.irfft(np.fft.rfft(out, L) * np.fft.rfft(ir, L), L)[:N]
out = out + 0.5 * wet
fade = np.ones(N); fi = int(SR * 0.5); fo = int(SR * 2.0); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
out *= fade; out /= np.max(np.abs(out)) / 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], DUR, 's')
