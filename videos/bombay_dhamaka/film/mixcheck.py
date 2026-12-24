"""Transcribes the finished mix to prove the words stay audible and on time. usage: mixcheck.py <mix.wav> <model dir> <from s> <to s>"""
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
F,M,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
m=WhisperModel(M,device='cpu',compute_type='int8',cpu_threads=1)
for t in range(a,b,30):
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-t',str(min(30,b-t)),'-i',F,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    g,_=m.transcribe(np.frombuffer(raw,np.float32),language='hi',beam_size=1,temperature=0,condition_on_previous_text=False)
    for q in g:print(f'{t+q.start:.1f}-{t+q.end:.1f} ({q.avg_logprob:.2f}) {q.text}',flush=True)
