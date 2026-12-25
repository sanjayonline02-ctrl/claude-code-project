# fill spans the first pass skipped: python asr_fill.py <words_dir> take.mp3...
import json, os, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', compute_type='int8', cpu_threads=4)
for p in sys.argv[2:]:
    j = f"{sys.argv[1]}/{os.path.basename(p)[:-4]}.json"; W = [w for w in json.load(open(j)) if w[2] - w[1] < 3]
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); D = len(a) / 16000
    q = [0] + [x for w in W for x in w[1:]] + [D]; gaps = [(q[i], q[i + 1]) for i in range(0, len(q), 2) if q[i + 1] - q[i] > 2.2]; n = 0
    for s, e in gaps:
        x = a[int(s * 16000):int(e * 16000)]; k = 320; en = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); cuts = [0]
        while e - s - cuts[-1] > 20: lo = int((cuts[-1] + 9) / .02); seg = np.convolve(en, np.ones(15) / 15, 'same')[lo:lo + 500]; cuts.append((lo + int(seg.argmin())) * .02)
        for u, v in zip(cuts, cuts[1:] + [e - s]):
            for sg in m.transcribe(x[int(u * 16000):int(v * 16000)], language='hi', beam_size=1, word_timestamps=True, condition_on_previous_text=False, no_speech_threshold=None, log_prob_threshold=None)[0]:
                for w in sg.words: W.append([w.word.strip(), round(s + u + w.start, 2), round(s + u + w.end, 2)]); n += 1
    W.sort(key=lambda w: w[1]); json.dump(W, open(j, 'w'), ensure_ascii=False); print(p, [(round(s, 1), round(e, 1)) for s, e in gaps], '+', n, flush=True)
