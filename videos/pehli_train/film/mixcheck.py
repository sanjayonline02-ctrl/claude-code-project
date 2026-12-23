# transcribe the finished mix (voice + music + effects) in 60 s pieces to prove the words are audible and on time
import subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('wm/turbo',device='cpu',compute_type='int8',cpu_threads=1)
for b in range(0,661,60):
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(b),'-t','60','-i','film/mix.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    g,_=m.transcribe(np.frombuffer(raw,np.float32),language='hi',beam_size=1,temperature=0,condition_on_previous_text=False)
    for q in g: print(f'{b+q.start:.1f}-{b+q.end:.1f} ({q.avg_logprob:.2f}) {q.text}',flush=True)
