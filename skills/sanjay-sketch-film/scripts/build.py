"""Whole film: sound, picture, join, checks.   python build.py film-folder [name] [--only shotA,shotB] [--keep-picture]
Makes name.mp4, poster.jpg, subtitles.srt in the film folder and prints checks."""
import json, os, re, subprocess, sys, threading
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = sys.argv; only = o[o.index('--only') + 1] if '--only' in o else ''; a = [x for x in a if x != only]; D = os.path.abspath(a[0]); name = a[1] if len(a) > 1 else 'film'; HERE = os.path.dirname(os.path.abspath(__file__)); F = f'{D}/{name}.mp4'; TL = json.load(open(f'{D}/timeline.json'))
run = lambda *c, **k: subprocess.run(c, check=True, **k)
run(sys.executable, 'mix.py', cwd=D)
if '--keep-picture' not in o: run('node', f'{HERE}/render.cjs', D, *(['--only', only] if only else []))
run('ffmpeg', '-y', '-loglevel', 'error', '-i', f'{D}/out/video.mp4', '-i', f'{D}/out/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', F)
run('ffmpeg', '-y', '-loglevel', 'error', '-ss', str(TL.get('poster', max(0, TL['dur'] - 1.6))), '-i', F, '-frames:v', '1', '-q:v', '2', f'{D}/poster.jpg')
f = lambda s: '%02d:%02d:%02d,%03d' % ((m := round(max(0, s) * 1000)) // 3600000, m // 60000 % 60, m // 1000 % 60, m % 1000); C = TL.get('caps', []); open(f'{D}/subtitles.srt', 'w', encoding='utf-8').write('\n'.join(f"{i + 1}\n{f(c['t0'])} --> {f(c['t1'])}\n{' '.join(w[0] for w in c['w'])}\n" for i, c in enumerate(C)))
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', F, '-vf', 'blackdetect=d=0.3:pix_th=0.03', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; n = re.findall(r'frame=\s*(\d+)', r); I = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); P = re.findall(r'Peak:\s+(-?[\d.]+)', r)
print(f"{F}: {os.path.getsize(F) / 1e6:.1f} MB, frames {n[-1] if n else '?'} (want {round(TL['dur'] * 24)}), {I[-1]} LUFS, peak {P[-1]} dB, black stretches: {re.findall(r'black_start:([0-9.]+)', r) or 'none'}")
