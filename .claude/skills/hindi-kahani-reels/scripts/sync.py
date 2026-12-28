#!/usr/bin/env python3
"""sync.py STORY_DIR SCENE_DIR [--audio FILE] [--card 3]
STORY_DIR/words.json   [{"w","s","e"}] in seconds
STORY_DIR/captions.txt one caption per line: text|number of spoken words
Writes SCENE_DIR/som/: legendas.tsv, tempo.json, voz.wav and a voice-only mix.wav. Voice timing is never changed.
All frames are 30ths of a second, whatever the output frame rate."""
import argparse, array, json, math, pathlib, subprocess, sys
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('story', type=pathlib.Path); p.add_argument('scene', type=pathlib.Path); p.add_argument('--audio', type=pathlib.Path); p.add_argument('--card', type=float, default=3)
a = p.parse_args(); FPS = 30
W = json.loads((a.story / 'words.json').read_text()); C = []
for i, l in enumerate((a.story / 'captions.txt').read_text().splitlines(), 1):
    if not l.strip(): continue
    t, _, n = l.rpartition('|')
    if not t or not n.strip().isdigit() or int(n) < 1: sys.exit(f'captions.txt line {i}: write text|number, got {l!r}')
    C.append((t.strip(), int(n)))
tot = sum(n for _, n in C)
if tot != len(W): sys.exit(f'captions cover {tot} words but words.json has {len(W)}. Fix the counts in captions.txt.')
bad = [w['w'] for x, w in zip(W, W[1:]) if w['s'] < x['s']]
if bad: sys.exit(f'words.json goes back in time at: {bad[:5]}')
audio = a.audio or next(iter(sorted(a.story.glob('*take1*')) or sorted(a.story.glob('*.mp3')) or sorted(a.story.glob('*.wav'))), None)
if not audio: sys.exit('no audio found: pass --audio FILE')
ff = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(audio)]
pcm = subprocess.run(ff + ['-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = array.array('f'); x.frombytes(pcm[:len(pcm) // 4 * 4]); dur = len(x) / 16000; NQ = round((dur + a.card) * FPS)
out, k = [], 0; L = []
for t, n in C: L.append((W[k]['s'], W[k + n - 1]['e'], t)); k += n
for i, (s, e, t) in enumerate(L):
    end = min(e + .25, L[i + 1][0] if i + 1 < len(L) else dur); out.append((max(0, round(s * FPS)), max(round(end * FPS), round(s * FPS) + 1), t))
H = 16000 / FPS; r = []
for q in range(NQ): s = x[int(q * H):int((q + 1) * H)]; r.append(math.sqrt(sum(v * v for v in s) / len(s)) if s else 0)
loud = sorted(v for v in r if v > .004) or [1]; top = loud[int(len(loud) * .92)]
falas, palavras, b = [], [], 0
for i in range(1, len(W) + 1):
    if i == len(W) or W[i]['s'] - W[i - 1]['e'] > .12: falas.append([W[b]['s'], W[i - 1]['e'], 'n', ' '.join(w['w'] for w in W[b:i])]); palavras.append([[w['w'], w['s']] for w in W[b:i]]); b = i
O = a.scene / 'som'; O.mkdir(parents=True, exist_ok=True)
(O / 'legendas.tsv').write_text(''.join(f'{s}\t{e}\t{t}\n' for s, e, t in out))
(O / 'tempo.json').write_text(json.dumps({'falas': falas, 'palavras': palavras, 'boca': [round(min(1, v / top), 3) if v > .02 * top else 0 for v in r]}, ensure_ascii=False))
mono = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', str(audio)], capture_output=True, text=True).stdout.strip() == '1'
af = 'volume=3dB,' if mono else ''   # ffmpeg takes 3 dB off when it spreads mono to two channels
for n in ('voz.wav', 'mix.wav'): subprocess.run(ff + ['-af', f'{af}apad,atrim=end={NQ / FPS}', '-ar', '48000', '-ac', '2', str(O / n)], check=True)
for k in ('el', 'ov'):   # recorded sound effects, read by library/base/asli.hpp
    for f in (a.story / k).glob('*.mp3'): (O / 'el').mkdir(exist_ok=True); (O / 'el' / f.name).write_bytes(f.read_bytes())
print(f'{len(out)} captions, voice {dur:.2f} s, nq = {NQ} ({NQ / FPS:.2f} s with the end card). Put nq in historia.cpp.')
