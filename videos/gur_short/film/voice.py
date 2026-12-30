# voice.py <work>: cuts every line out of the five takes, places it on the film clock, measures the mouth (24 per second) -> lines.json, vo_*.wav
import sys,subprocess,json,os,numpy as np,soundfile as sf
W=sys.argv[1];SR=48000;H=os.path.dirname(os.path.abspath(__file__));V=H+'/sfx/' if os.path.exists(H+'/sfx/dada.mp3') else W+'/raw/'
C,N=1.12,1.17
# id, who, take, from, to, film start, tempo
L=[('hook','san','sanjay',.05,3.78,.15,N),('start','dada','dada',0,4.25,3.75,C),('dirty','birju','birju',.08,2.70,7.70,C),('okra','kaki','kaki',.02,2.78,10.50,C),('foam','muniya','muniya',0,3.48,13.45,C),
('watch','dada','dada',5.42,9.12,16.85,C),('lazy','birju','birju',5.42,9.86,20.35,C),('wake','kaki','kaki',4.36,8.52,27.15,C),('ruin','dada','dada',10.30,13.80,31.0,C),('idea','muniya','muniya',4.60,7.52,34.55,C),
('taste','dada','dada',15.08,17.90,40.15,C),('proud','birju','birju',10.98,14.0,42.85,C),('name','muniya','muniya',8.68,12.55,45.70,C),('tell','san','sanjay',4.42,18.98,50.15,N),('cta','san','sanjay',19.88,26.3,62.85,N)]
O=[]
for i,w,k,a,b,t,T in L:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{V}{k}.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={T}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n*3:]*=np.linspace(1,0,n*3);sf.write(f'{W}/vo_{i}.wav',x,SR,subtype='FLOAT')
    h=SR//24;f=len(x)//h+1;x=np.pad(x,(0,h*2));e=[];c=[]
    for j in range(f):
        s=x[j*h:j*h+h*3//2];e.append(np.sqrt((s**2).mean()));q=np.abs(np.fft.rfft(s*np.hanning(len(s))));fr=np.fft.rfftfreq(len(s),1/SR);m=(fr>200)&(fr<5000);c.append((q[m]*fr[m]).sum()/(q[m].sum()+1e-9))
    e=np.array(e);e/=np.percentile(e,92)+1e-9;c=np.array(c);on=e>.15;lo,hi=(np.percentile(c[on],10),np.percentile(c[on],90)) if on.sum()>3 else (0,1)
    O.append(dict(id=i,who=w,t=t,end=round(t+(b-a)/T,3),a=a,T=T,env=[round(float(min(1.15,v)),2) for v in e],wid=[round(float(np.clip((v-lo)/(hi-lo+1e-9),0,1)),2) for v in c]))
for p,q in zip(O,O[1:]):print(p['id'],p['t'],p['end'],'gap',round(q['t']-p['end'],2))
print(O[-1]['id'],O[-1]['t'],O[-1]['end'])
json.dump(O,open(H+'/lines.json','w'))
