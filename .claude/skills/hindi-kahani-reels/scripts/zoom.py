#!/usr/bin/env python3
"""zoom.py SCENE_DIR OUT.png COLUMNS CLIP/frame:x:y:width ...
Enlarged square crops of already rendered frames, side by side. x, y, width are in 540x960 pixels."""
import subprocess, sys, pathlib
if len(sys.argv) < 5: sys.exit(__doc__)
R, out, cols = pathlib.Path(sys.argv[1]) / '_obra', sys.argv[2], int(sys.argv[3]); a, f, n = [], '', 0
for k in sys.argv[4:]:
    name, x, y, w = k.split(':'); c, q = name.split('/')
    g = [p for m in ('final', 'rascunho', 'prova') if (p := R / m / c / f'q{int(q):04d}.jpg').exists()]
    if not g: print('not rendered:', k); continue
    p = max(g, key=lambda p: p.stat().st_mtime); W = int(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width', '-of', 'csv=p=0', str(p)], capture_output=True, text=True).stdout); z = W / 540
    s = int(int(w) * z); a += ['-i', str(p)]; f += f'[{n}]crop={s}:{s}:{int(int(x) * z)}:{int(int(y) * z)},scale=600:600:flags=lanczos,setsar=1[c{n}];'; n += 1
if not n: sys.exit('nothing to show')
if n == 1: f = f.rstrip(';').replace('[c0]', '')
else: f += ''.join(f'[c{i}]' for i in range(n)) + f'xstack=inputs={n}:fill=black:layout=' + '|'.join(f'{i % cols * 600}_{i // cols * 600}' for i in range(n))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *a, '-filter_complex', f, '-frames:v', '1', out], check=True); print(out)
