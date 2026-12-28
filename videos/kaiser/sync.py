#!/usr/bin/env python3
"""words.json + sanjay_take1.mp3 -> scene ka som/: legendas.tsv (captions), tempo.json (muh), mix.wav (awaaz + 3 s end card).
Awaaz ki timing nahi badalti, sirf level. Chalao: python3 videos/kaiser/sync.py"""
import json, pathlib, subprocess, struct, math
A = pathlib.Path(__file__).parent; O = A / '../../library/scenes/kaiser/som'; O.mkdir(parents=True, exist_ok=True); FPS, NQ, SR = 30, 1100, 48000
W = json.load(open(A / 'words.json'))
G = """Brazil,|1;1988:|3;ek footballer ko|3;maidan me|2;utarne se|2;pehle hi|2;red card|2;mila,|1;aur wo|2;yahi|1;chahta tha!|2;Carlos Kaiser ko|3;player|1;banna tha,|2;bas khelna|2;nahi.|1;Har club me|3;natak:|1;contract lo,|2;jaangh pakdo,|2;gir jao.|2;Par Rio ke|3;Bangu club ka|3;maalik|1;don tha.|2;Team haar|2;rahi thi,|2;hukm aaya:|2;Kaiser ko|2;utaro!|1;Kaiser|1;fence kooda|2;aur fans se|3;bhid gaya.|2;Red card!|2;Don bhadka.|2;Kaiser bola,|2;Wo aapko|2;chor|1;keh rahe the,|3;aap mere|2;pita jaise|2;hain.|1;Saza?|1;6 mahine ka|3;naya|1;contract!|1"""
G = [(a, int(b)) for a, b in (x.split('|') for x in G.split(';'))]; assert sum(n for _, n in G) == len(W), (sum(n for _, n in G), len(W))
k, L = 0, []
for t, n in G: L.append([W[k]['s'], W[k + n - 1]['e'], t]); k += n
out = []
for i, (a, b, t) in enumerate(L): f = min(b + .25, L[i + 1][0] if i + 1 < len(L) else 33.65); out.append((max(0, round(a * FPS)), round(f * FPS), t))
(O / 'legendas.tsv').write_text(''.join(f'{a}\t{b}\t{t}\n' for a, b, t in out))
pcm = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(A / 'sanjay_take1.mp3'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = struct.unpack(f'<{len(pcm) // 4}f', pcm); H = 16000 / FPS; r = []
for q in range(NQ): s = x[int(q * H):int((q + 1) * H)]; r.append(math.sqrt(sum(v * v for v in s) / len(s)) if s else 0)
p = sorted(v for v in r if v > .004); top = p[int(len(p) * .92)]; json.dump({'falas': [], 'palavras': [], 'boca': [round(min(1, v / top), 3) if v > .02 * top else 0 for v in r]}, open(O / 'tempo.json', 'w'))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(A / 'sanjay_take1.mp3'), '-af', f'volume=3dB,apad,atrim=end={NQ / FPS}', '-ar', str(SR), '-ac', '2', str(O / 'mix.wav')], check=True)
print(len(out), 'captions,', NQ / FPS, 's'); [print(*o, sep='\t') for o in out[:4] + out[-3:]]
