# synthesise the train story's extra SFX into public/sfx: horn (distant train horn), flicker (tube light stutter + buzz)
import numpy as np, wave, sys
SR = int(sys.argv[2]); out = sys.argv[1]
def save(name, x, ch):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9; x = (x * 32767).astype(np.int16)
    if ch == 2: x = np.repeat(x[:, None], 2, axis=1)
    w = wave.open(f'{out}/{name}.wav', 'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
CH = int(sys.argv[3]); rng = np.random.default_rng(7)
# horn: two detuned reed tones (a minor third), slow attack, long fade; band-limited by a soft low-pass
t = np.arange(int(SR * 1.8)) / SR
env = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 1.0) * 3.2)
tone = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in [(277, 1), (330, 0.8), (279.5, 0.5), (332.5, 0.4)])
k = np.exp(-np.arange(64) / 9.0); k /= k.sum(); tone = np.convolve(tone, k, 'same')
save('horn', tone * env, CH)
# flicker: 50 Hz hum + crackly clicks in bursts, then a dead stop
t = np.arange(int(SR * 0.55)) / SR
hum = 0.35 * np.sign(np.sin(2 * np.pi * 100 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 50 * t))
gate = np.zeros_like(t)
for a, b in [(0.0, 0.07), (0.12, 0.16), (0.22, 0.3), (0.36, 0.4), (0.45, 0.5)]: gate[(t >= a) & (t < b)] = 1
clicks = np.zeros_like(t)
for a in [0.0, 0.12, 0.22, 0.36, 0.45, 0.5]: i = int(a * SR); n = int(0.006 * SR); clicks[i:i + n] += rng.normal(0, 1, n) * np.exp(-np.arange(n) / (0.0015 * SR))
save('flicker', hum * gate + clicks * 1.4, CH)
