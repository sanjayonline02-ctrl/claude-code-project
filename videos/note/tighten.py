"""Cut the pauses of a voice take to almost nothing. usage: tighten.py <in.mp3> <out.wav> [keep seconds] [threshold dB] [min pause]"""
import sys, subprocess, numpy as np
I, O = sys.argv[1:3]; KEEP = float(sys.argv[3]) if len(sys.argv) > 3 else .06; TH = float(sys.argv[4]) if len(sys.argv) > 4 else -36; MIN = float(sys.argv[5]) if len(sys.argv) > 5 else .1; SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', I, '-af', 'highpass=f=70', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
h = 240; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); e = np.sqrt(np.convolve(e**2, np.ones(3)/3, 'same')); q = e < np.percentile(e, 95)*10**(TH/20)   # level relative to the loud speech
runs, i = [], 0
while i < n:
    if q[i]:
        j = i
        while j < n and q[j]: j += 1
        if (j-i)*h/SR >= MIN: runs.append((i*h, j*h))
        i = j
    else: i += 1
k = int(KEEP*SR); f = int(.008*SR); out, pos = [], 0; cut = 0
for a, b in runs:
    L = 0 if a == 0 else int(k*.45); Rr = int(k*.55)
    if b >= n*h-h: L, Rr = int(.08*SR), 0
    out.append(x[pos:a+L]); cut += (b-Rr)-(a+L); pos = b-Rr if Rr else len(x)
out.append(x[pos:]); y = out[0]
for p in out[1:]:
    if len(p) < f or len(y) < f: y = np.concatenate([y, p]); continue
    w = np.linspace(0, 1, f); y = np.concatenate([y[:-f], y[-f:]*(1-w)+p[:f]*w, p[f:]])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-c:a', 'pcm_s16le', O], input=y.astype(np.float32).tobytes(), check=True)
print(f'{len(x)/SR:.2f}s -> {len(y)/SR:.2f}s, {len(runs)} pauses, removed {cut/SR:.2f}s')
