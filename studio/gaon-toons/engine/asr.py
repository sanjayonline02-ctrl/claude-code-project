# word times of the takes: python asr.py <out_dir> file...
import json, os, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', compute_type='int8', cpu_threads=2)
for p in sys.argv[2:]:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    w = [[x.word.strip(), round(x.start, 2), round(x.end, 2)] for s in m.transcribe(a, language='hi', beam_size=1, word_timestamps=True, condition_on_previous_text=False)[0] for x in s.words]
    json.dump(w, open(f"{sys.argv[1]}/{os.path.basename(p)[:-4]}.json", 'w'), ensure_ascii=False); print(p, len(w), flush=True)
