"""One take -> tighter and a little faster: voice_raw.mp3 -> voice.mp3. The take left out the word "mat" (don't) in the first line, so that line comes from hook_raw.mp3. Pauses are shortened (never inside a word), then tempo x1.06 with the pitch kept."""
import subprocess, sys, numpy as np
from scipy.io import wavfile
SR = 44100; TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.06; KEEP = .2
load = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
x = np.concatenate([load('voice/hook_raw.mp3')[:int(2.48 * SR)] * 1.12, load('voice/voice_raw.mp3')[int(2.3 * SR):]])      # joined in silence
h = SR // 100; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); on = e > max(np.percentile(e, 95) * .03, 1e-4); keep, i = [], 0
while i < len(on):
    j = i
    while j < len(on) and on[j] == on[i]: j += 1
    n = (j - i) / 100; lim = KEEP if n < .55 else KEEP + .1           # a breath between thoughts stays a little longer
    if on[i] or n <= lim: keep.append(x[i * h:j * h])
    elif i > 0 and j < len(on): a = int(lim * SR / 2); s = np.concatenate([x[i * h:i * h + a], x[j * h - a:j * h]]); f = 200; s[a - f:a] *= np.linspace(1, 0, f); s[a:a + f] *= np.linspace(0, 1, f); keep.append(s)
    i = j
y = np.concatenate(keep); wavfile.write('out/v.wav', SR, y.astype('float32')); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'out/v.wav', '-af', f'atempo={TEMPO}', '-b:a', '192k', 'voice/voice.mp3'], check=True); print(f'{len(x) / SR:.2f} s -> {len(y) / SR:.2f} s -> {len(y) / SR / TEMPO:.2f} s')
