#!/usr/bin/env python3
"""Voice + sound effects + self-made music -> mix.wav, and (with --video) the finished MP4.
usage: mix.py <story dir> out.wav [--video silent.mp4 out.mp4]
Reads <story>/voice.wav and <story>/cues.json (written by `render.mjs <story> info`). Every sound is synthesised or from engine/sfx (own library).
Levels: effects = 30 % of the voice level x cue gain, music about 16 dB under the voice and ducked while it speaks, master -14 LUFS."""
import sys, json, os, subprocess, wave, numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); d, out = sys.argv[1], sys.argv[2]
J = json.load(open(f'{d}/cues.json')); N = int(J['duration'] * SR); rng = np.random.default_rng(5)
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def rms(x): a = np.abs(x); a = x[a > a.max() * .05]; return np.sqrt((a ** 2).mean() + 1e-12)
def band(x, lo, hi):                    # FFT band filter with soft edges
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (f / hi) ** 6) * (1 if lo <= 0 else 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 6)); return np.fft.irfft(X * g, len(x))
def put(b, x, t, g=1.): i = int(t * SR); j = min(len(b), i + len(x)); b[i:j] += x[:max(0, j - i)] * g if j > i else 0
tt = lambda s: np.arange(int(s * SR)) / SR
def doorbell():                         # ding-dong
    y = np.zeros(int(1.5 * SR))
    for t0, f in ((0, 784.), (.34, 622.3)):
        t = tt(1.1); put(y, sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dd) for k, a, dd in ((1, 1, 4), (2, .45, 6), (3.01, .25, 9), (5.4, .12, 16))) * np.minimum(1, t / .002), t0)
    return y
def run():                              # three pairs of shoes on tiles, getting further away
    y = np.zeros(int(1.3 * SR))
    for p in range(3):
        t0 = .02 + .035 * p
        while t0 < 1.15:
            t = tt(.09); k = rng.uniform(.7, 1) * np.exp(-t0 * 1.1); put(y, (band(rng.normal(0, 1, len(t)), 300, 2600) * np.exp(-t / .012) * 1.2 + np.sin(2 * np.pi * (105 + 12 * p) * t) * np.exp(-t / .025)) * k, t0); t0 += .175 + .012 * p
    return y
SYN = {'doorbell': doorbell, 'run': run}
v = rd(f'{d}/voice.wav')[:N]; V = np.zeros(N); V[:len(v)] = v; vr = rms(v)
for a, b in J['muffle']:                # lines spoken from the other side of the door
    i, j = int(a * SR), int(b * SR); s = V[i:j].copy(); m = band(s, 180, 1500); m *= rms(s) / rms(m) * .92; f = int(.012 * SR); r = np.ones(j - i); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f); V[i:j] = s * (1 - r) + (m * .88 + s * .12) * r
S = np.zeros(N)
for c in J['cues']:
    own = [p for p in (f"{d}/sfx/{c['name']}.{x}" for x in ('mp3', 'wav')) if os.path.exists(p)]      # the story's own effects win over the library
    x = rd(own[0]) if own else SYN[c['name']]() if c['name'] in SYN else rd(f"{HERE}/../sfx/{c['name']}.wav")
    if own and not c.get('bed'): h = np.flatnonzero(np.abs(x) > np.abs(x).max() * .04); x = x[max(0, h[0] - 96):]     # generated effects can start with silence
    if c.get('bed'): f = int(.25 * SR); y = np.zeros(N + len(x)); r = np.linspace(0, 1, f); x[:f] *= r; x[-f:] *= r[::-1]; [put(y, x, k * (len(x) - f) / SR) for k in range(N // (len(x) - f) + 1)]; x = y[:N]     # room tone, whole length
    if c.get('dur'): x = x[:int(c['dur'] * SR)]; f = min(len(x), int(.15 * SR)); x[-f:] *= np.linspace(1, 0, f)
    put(S, x / rms(x) * vr * .30 * c['gain'], c['t'])
# music: low pulse + ticking 16ths in D minor, silence when the hole goes black, hit on the reveal, driving after the turn
M = J['music']; T = np.arange(N) / SR; mus = np.zeros(N); note = lambda m: 440 * 2 ** ((m - 69) / 12); q = 60 / 112 / 2
curve = lambda P: np.interp(T, *zip(*P)); a, b = M['silence']
lvl = curve([(0, .8), (4, .7), (a - 1.6, 1.0), (a - .01, 1.25), (a, 0), (b, 0), (b + .3, .6), (M['sting'] - .05, .8), (M['sting'], 1.2), (M['turn'], 1.0), (M['run'], 1.3), (M['run'] + 1.0, .4), (M['end'] - .1, .45), (M['end'], 1.0), (J['duration'] - .5, .8), (J['duration'], 0)])
for f, g in ((26, .5), (38, .35), (45, .16), (50, .1)):
    for det in (-.07, .07): p = 2 * np.pi * note(f + det) * T; mus += g * .55 * (np.sin(p) + .35 * np.sin(2 * p) + .15 * np.sin(3 * p)) * (.8 + .2 * np.sin(2 * np.pi * T / 3.7 + f))
diss = np.sin(2 * np.pi * note(62) * T) + np.sin(2 * np.pi * note(63) * T + .5) + .6 * np.sin(2 * np.pi * note(68) * T); mus += .09 * diss * curve([(0, 0), (M['silence'][0] - 5, 0), (a, 1), (a + .01, 0), (M['sting'] - .01, 0), (M['sting'], 1.4), (M['turn'], .3), (M['turn'] + .3, 0), (J['duration'], 0)])
k = 0
while k * q < J['duration'] - .1:
    t0, hot = k * q, M['turn'] <= k * q < M['run'] + 1 or k * q >= M['end']; n = [38, 38, 41, 38, 45, 38, 44, 41][k % 8] + (12 if hot else 0)
    t = tt(.22); put(mus, np.sign(np.sin(2 * np.pi * note(n) * t)) * .1 * np.exp(-t / (.07 if hot else .05)) + .22 * np.sin(2 * np.pi * note(n) * t) * np.exp(-t / .09), t0, 1.2 if hot else .8)
    if k % 4 == 0 or (hot and k % 2 == 0): t = tt(.3); put(mus, np.sin(2 * np.pi * (48 * t + 40 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .09), t0, 1.0 if hot else .7)
    if k % 2 and hot: t = tt(.05); put(mus, band(rng.normal(0, 1, len(t)), 5000, 14000) * np.exp(-t / .012), t0, .35)
    k += 1
mus = band(mus * lvl, 30, 7000); env = np.sqrt(np.convolve(V ** 2, np.ones(4800) / 4800, 'same')); duck = 1 - .5 * np.clip(env / (vr * .6), 0, 1)
duck = np.convolve(duck, np.ones(7200) / 7200, 'same'); mus *= vr / rms(mus) * .27 * duck; mus[int(M['end'] * SR):] *= 1.5
mix = V + S + mus; mix *= .7 / np.abs(mix).max(); raw = out + '.raw.wav'
with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
def lufs(p): o = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(json.loads(o[o.rindex('{'):o.rindex('}') + 1])['input_i'])
gain = -14 - lufs(raw)
for _ in range(3):                      # the limiter takes a little off, so measure again and correct
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain}dB,alimiter=limit=.84:attack=3:release=60:level=disabled', '-ar', str(SR), '-ac', '2', out], check=True); I = lufs(out); gain += -14 - I
print('master %.1f LUFS' % I); os.remove(raw)
print('voice rms %.4f  sfx peak %.3f  music/voice %.1f dB' % (vr, np.abs(S).max(), 20 * np.log10(rms(mus[:int(M['voiceEnd'] * SR)]) / vr)))
if '--video' in sys.argv:
    i = sys.argv.index('--video'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[i + 1], '-i', out, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', sys.argv[i + 2]], check=True); print('->', sys.argv[i + 2])
