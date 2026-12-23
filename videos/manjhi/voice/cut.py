"""Cut the ElevenLabs takes into the film's lines (l2 and l3 from take 1, where they are clearest; the rest from take 2) -> voice/raw/<id>.wav (48 kHz). Phrases are (start, end) in the take; the number between them is the pause kept."""
import os, subprocess
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{H}/raw', exist_ok=True)
T = {}
for n in (1, 2):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{H}/viraj/take{n}.mp3', '-ac', '1', '-ar', '48000', f'{H}/raw/take{n}.wav'], check=True); T[n], sr = sf.read(f'{H}/raw/take{n}.wav')
CUT = dict(l1=[(.05, 1.0), .12, (1.14, 1.76), .22, (2.29, 3.38), .16, (3.73, 4.86)], l2=[(5.84, 6.56), .06, (6.72, 7.95)], l3=[(8.58, 9.58), .4, (10.33, 11.2)], l4=[(11.9, 14.56)],
           l5=[(15.06, 15.96), .3, (16.29, 17.05)], l6a=[(17.52, 18.5)], l6b=[(18.71, 19.72)], l6c=[(19.86, 21.0)], l7=[(21.93, 22.78), .3, (23.13, 24.32)], l8=[(25.1, 25.86), .12, (25.98, 26.88)])
for k, parts in CUT.items():
    out = []; a = T[1 if k in ('l2', 'l3') else 2]
    for p in parts:
        if isinstance(p, tuple):
            x = a[int(p[0] * sr):int(p[1] * sr)].copy(); i, o = int(.015 * sr), int(.05 * sr); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o); out.append(x)
        else: out.append(np.zeros(int(p * sr)))
    x = np.concatenate(out); sf.write(f'{H}/raw/{k}.wav', x, sr); print(k, round(len(x) / sr, 2))
