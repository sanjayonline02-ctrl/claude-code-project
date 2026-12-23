"""Shorten pauses in a voiceover and speed it up slightly (user asked: kam pause, thoda tez).
Usage: python3 tighten_voice.py in.mp3 out.wav [keep_gap_s=0.30] [tempo=1.06]"""
import subprocess, sys, re, numpy as np
src, out = sys.argv[1], sys.argv[2]
keep = float(sys.argv[3]) if len(sys.argv) > 3 else 0.30
tempo = float(sys.argv[4]) if len(sys.argv) > 4 else 1.06
SR = 44100
pcm = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(SR),'-f','f32le','-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.float32).copy()
log = subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=noise=-40dB:d=0.35','-f','null','-'],
                     capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([0-9.]+)', log)]
en = [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', log)]
fade = int(0.01 * SR)
pieces, pos = [], 0
for s, e in zip(st, en):
    if s <= 0.05:            # leading silence: trim to keep/2
        a, b = 0, int((e - keep / 2) * SR)
    else:
        a, b = int((s + keep / 2) * SR), int((e - keep / 2) * SR)
    if b - a <= 2 * fade: continue
    seg = x[pos:a].copy()
    seg[-fade:] *= np.linspace(1, 0, fade)
    pieces.append(seg)
    pos = b
    x[pos:pos + fade] *= np.linspace(0, 1, fade)
pieces.append(x[pos:])
y = np.concatenate(pieces)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',
                '-af',f'atempo={tempo}','-c:a','pcm_s16le',out], input=y.tobytes(), check=True)
print(f'in {len(x)/SR:.2f}s  gaps cut {len(st)}  after gaps {len(y)/SR:.2f}s  after tempo {len(y)/SR/tempo:.2f}s')
