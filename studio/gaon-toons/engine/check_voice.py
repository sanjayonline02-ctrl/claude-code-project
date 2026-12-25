# reads the finished voice back and compares it with the script: check_voice.py <build> <part> <parts>
import difflib, json, os, re, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
B, k, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); T = json.load(open(B + '/timeline.json'))['lines']; D = {x.split()[1] for x in open(B + '/old/first.log')} if os.path.exists(B + '/old/first.log') else set(); ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None; T = [l for l in T if (l['id'] in ONLY if ONLY else l['id'] not in D)]; T = T[len(T) * k // n:len(T) * (k + 1) // n]
m = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', compute_type='int8', cpu_threads=2); nm = lambda s: re.sub(r'[^\u0905-\u0939]', '', s)
for l in T:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(max(0, l['t0'] - .1)), '-t', str(l['t1'] - l['t0'] + .2), '-i', B + '/voice.wav', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    h = ' '.join(s.text for s in m.transcribe(a, language='hi', beam_size=1, no_speech_threshold=None)[0]); r = difflib.SequenceMatcher(None, nm(l['text']), nm(h), autojunk=False).ratio()
    print(f"{r:.2f} {l['id']} {l['t0']:.1f} | {l['text']} | {h.strip()}", flush=True)
