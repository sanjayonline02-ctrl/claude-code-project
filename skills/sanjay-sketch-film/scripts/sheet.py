"""Contact sheet: python sheet.py out.jpg pictures... | python sheet.py out.jpg film.mp4 [from] [length] [pictures per second]"""
import subprocess, sys
from PIL import Image, ImageDraw
out, a = sys.argv[1], sys.argv[2:]
if a[0].endswith('.mp4'):
    s, l, r = (a[1:] + ['0', '12', '4'][len(a) - 1:])[:3]; n = max(1, round(float(l) * float(r))); c = min(12, n); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', s, '-t', l, '-i', a[0], '-vf', f'fps={r},scale=200:-1,tile={c}x{-(-n // c)}:padding=4', '-frames:v', '1', '-q:v', '3', out], check=True)
else:
    n = len(a); c = min(8, n); w = min(440, 2400 // c); h = w * 16 // 9; S = Image.new('RGB', (c * w, -(-n // c) * (h + 20)), '#141418'); d = ImageDraw.Draw(S)
    for i, f in enumerate(a): S.paste(Image.open(f).resize((w - 4, h), Image.LANCZOS), (i % c * w, i // c * (h + 20) + 20)); d.text((i % c * w + 4, i // c * (h + 20) + 4), f.split('/')[-1][:-4], fill='white')
    S.save(out, quality=88)
print(out)
