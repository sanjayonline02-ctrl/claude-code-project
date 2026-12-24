"""What is inside a sound file: length, level every half second, strong beats, and the loop length of music.   python measure.py file.mp3 ..."""
import subprocess, sys, numpy as np
from scipy.ndimage import uniform_filter1d
SR = 44100
for f in sys.argv[1:]:
    m = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32); d = len(m) / SR; pk = np.abs(m).max() + 1e-9; print(f'\n{f}: {d:.2f} s, peak {pk:.2f}, starts at {np.argmax(np.abs(m) > .1 * pk) / SR:.2f} s, loudest at {np.abs(m).argmax() / SR:.2f} s')
    print(' dB:', ' '.join(f'{t:.1f}:{20 * np.log10(np.sqrt((m[int(t * SR):int((t + .5) * SR)] ** 2).mean()) + 1e-6):.0f}' for t in np.arange(0, d - .2, .5)))
    w = np.hanning(2048); h = 220; F = np.log1p(40 * np.array([np.abs(np.fft.rfft(m[i:i + 2048] * w))[:400] for i in range(0, len(m) - 2048, h)])); fl = np.maximum(np.diff(F, axis=0), 0).sum(1)
    if len(fl) < 80: continue
    fl = fl - uniform_filter1d(fl, 100); s = fl.std(); print(' beats:', ' '.join(f'{i * h / SR + .02:.2f}' for i in range(20, len(fl) - 20) if fl[i] == fl[i - 20:i + 21].max() and fl[i] > 2 * s))
    if d > 15: a = fl[-int(9 * SR / h):-int(3 * SR / h)]; c = sorted(((float(np.corrcoef(a[:-k], a[k:])[0, 1]), round(k * h / SR, 3)) for k in range(100, 700)), reverse=True)[:3]; print(' near the end it repeats every (fit, seconds):', [(round(p, 2), q) for p, q in c])
