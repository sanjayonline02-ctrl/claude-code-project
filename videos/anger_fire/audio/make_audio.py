"""Music + sound effects for "Anger Fire", all synthesised here except the studio's own sfx/*.wav.
python3 make_audio.py <voice.mp3> <source_clip.mp4> <edl.json> <sfx_dir> <out.wav>"""
import sys,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
import soundfile as sf
VO,SRC,EDL,SFX,OUT=sys.argv[1:6]; SR=48000; edl=json.load(open(EDL)); DUR=edl['dur']; N=int(DUR*SR); rng=np.random.default_rng(4)
def load(p,ch=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
def filt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x,axis=0)
db=lambda d:10**(d/20)
mus=np.zeros((N,2)); fx=np.zeros((N,2))
def add(b,s,t,g=1,pan=0):
    i=int(t*SR); s=np.asarray(s)
    if s.ndim==1: s=np.stack([s*np.sqrt((1-pan)/2)*1.41,s*np.sqrt((1+pan)/2)*1.41],1)
    j=min(N,i+len(s)); 
    if i<N: b[i:j]+=s[:j-i]*g
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.9,br=1.): t=np.arange(int(d*SR))/SR; f=hz(m); return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(4+h*3.2)/br)/h**1.5 for h in range(1,6))*np.minimum(1,t/.003)
def bell(m,d=2.2): t=np.arange(int(d*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*2.2)+.35*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*3.5)+.12*np.sin(2*np.pi*f*4.1*t)*np.exp(-t*8))*np.minimum(1,t/.004)
def pad(ms,d,a=.7,r=.9): 
    t=np.arange(int(d*SR))/SR; e=np.clip(np.minimum(t/a,(d-t)/r),0,1); return e*sum(np.sin(2*np.pi*hz(m)*2**(q/1200)*t+i)+.3*np.sin(4*np.pi*hz(m)*t) for i,m in enumerate(ms) for q in (-4,4))/len(ms)/2
# 1) 0-20.6 playful pizzicato in C, 114 bpm
b=60/114; prog=[(48,(60,64,67)),(53,(60,65,69)),(55,(59,62,67)),(48,(60,64,67))]; t=0.;k=0
while t<20.3:
    r,c=prog[(k//4)%4]; beat=k%4; add(mus,pluck(r-(5 if beat==2 else 0),.6),t,.30)
    if beat in (1,3): [add(mus,pluck(m,.35),t,.10,.2) for m in c]
    mel=[72,None,76,79,77,None,74,72,71,74,None,79,76,None,72,None]; m=mel[(k)%16]
    if m: add(mus,pluck(m,.5),t+b/2,.13,-.3)
    t+=b;k+=1
# 2) 20.6-39.2 lonely: slow bells + pad in A minor
ch=[(20.7,(57,60,64)),(24.2,(53,57,60)),(27.2,(50,57,62)),(29.5,(57,60,64)),(32.5,(53,57,60)),(35.7,(50,53,57)),(37.4,(52,56,59))]
for i,(t0,c) in enumerate(ch):
    t1=ch[i+1][0] if i+1<len(ch) else 39.4; add(mus,pad([c[0]-12,*c],t1-t0+.6),t0,.17)
    for j,m in enumerate((c[0]+12,c[2]+12,c[1]+24,c[2]+12)):
        q=t0+j*(t1-t0)/4
        if q<39: add(mus,bell(m),q,.12,(-1)**j*.25)
# 3) 39.2-48.8 storm then resolve
t=np.arange(int(5.2*SR))/SR; add(mus,(np.sin(2*np.pi*hz(33)*t)+.6*np.sin(2*np.pi*hz(40)*t+.5*np.sin(2*np.pi*5*t)))*np.clip(np.minimum(t/.5,(5.2-t)/1),0,1),39.2,.17)
for i in range(9): add(mus,pluck(45,.5,1.4),39.3+i*.53,.22)
prog3=[(44.2,(57,60,64)),(45.6,(53,57,60)),(46.9,(55,59,62)),(47.9,(55,60,64))]
for i,(t0,c) in enumerate(prog3):
    t1=prog3[i+1][0] if i<3 else 48.95; add(mus,pad([c[0]-12,*c,c[0]+12],t1-t0+.4,.25,.4),t0,.20+.035*i)
    q=t0
    while q<t1-.05: add(mus,pluck([*c,c[1]+12][int((q-t0)/.17)%4]+12,.5),q,.09+.015*i,.3); q+=.17
# 4) 48.9-end warm C major
ch=[(48.9,(60,64,67)),(50.6,(57,60,64)),(52.2,(53,57,60)),(54.4,(55,59,62)),(56.05,(48,55,64)),(57.4,(53,60,69)),(58.2,(48,60,64))]
for i,(t0,c) in enumerate(ch):
    t1=ch[i+1][0] if i+1<len(ch) else DUR; add(mus,pad([c[0]-12,*c],t1-t0+.5,.3,.8),t0,.18)
    for j,m in enumerate((c[0]+12,c[1]+12,c[2]+12,c[1]+24)): 
        q=t0+j*(t1-t0)/4; add(mus,bell(m),q,.13,(-1)**j*.25)
for j,m in enumerate((72,76,79,84)): add(mus,bell(m),57.6+j*.14,.12)
ir=rng.normal(size=(int(1.4*SR),2))*np.exp(-np.arange(int(1.4*SR))/SR*4.2)[:,None]; ir=filt(ir,3500,'low'); n2=2**int(np.ceil(np.log2(N+len(ir)))); wet=np.fft.irfft(np.fft.rfft(mus,n2,0)*np.fft.rfft(ir,n2,0),n2,0)[:N]; mus+=wet/np.abs(wet).max()*np.abs(mus).max()*.25
# effects for the new shots
S=lambda n:load(f'{SFX}/{n}.wav',1)[:,0]
def nz(d,lo,hi,a=.05,r=.2): n=int(d*SR); x=filt(filt(rng.normal(size=n),lo,'high'),hi,'low'); t=np.arange(n)/SR; x/=np.abs(x).max(); return x*np.clip(np.minimum(t/a,(d-t)/r),0,1)
def poof(): t=np.arange(int(.5*SR))/SR; x=filt(rng.normal(size=len(t)),900,'low'); return x/np.abs(x).max()*np.exp(-t*9)*np.minimum(1,t/.006)+.5*np.sin(2*np.pi*(90*t-40*t*t))*np.exp(-t*12)
def steps(t0,t1,dt,g,snow=False):
    q=t0
    while q<t1: add(fx,nz(.13 if snow else .06,700 if snow else 120,4200 if snow else 900,.01,.08),q,g); q+=dt
def murmur(d): n=int(d*SR); t=np.arange(n)/SR; x=sum(filt(rng.normal(size=n),[c*.8,c*1.25],'band')*(.5+.5*np.sin(2*np.pi*r*t+p))**2 for c,r,p in ((300,3.1,0),(520,4.3,1),(900,3.7,2),(420,5.1,4))); return x/np.abs(x).max()*np.clip(np.minimum(t/.15,(d-t)/.2),0,1)
add(fx,murmur(1.9),29.4,.16); steps(29.45,31.15,.385,.35)
for q in (29.75,30.15,30.55): add(fx,S('whoosh_soft'),q,.25)
add(fx,S('thud'),31.22,.5); add(fx,nz(.9,1500,6000,.2,.4),31.4,.03)
steps(32.42,33.9,.24,.4); add(fx,nz(1.5,300,1800,.3,.4),32.4,.05)
add(fx,murmur(3.2),34.0,.14); add(fx,S('slide'),34.33,.4); add(fx,S('swish'),34.55,.35); steps(34.65,35.5,.2,.3)
add(fx,nz(3.4,250,1100,.8,.8),35.7,.06); add(fx,S('drip'),38.50,.9)
n=int(5.1*SR); t=np.arange(n)/SR; w=np.zeros(n)
for c,r in ((380,.31),(700,.47),(1150,.23)): w+=filt(rng.normal(size=n),[c*.86,c*1.16],'band')*(.55+.45*np.sin(2*np.pi*r*t+c))
w=w/np.abs(w).max(); env=np.interp(np.arange(int(7.1*SR))/SR,[0,.25,2.55,2.75,4.75,4.9,7.0,7.1],[0,1,1,.28,.28,1,.7,0]); w=np.resize(w,len(env))*env; add(fx,w,39.2,.75)
for q in (41.10,41.37,41.62): add(fx,S('flicker'),q-.05,.5)
add(fx,S('chime_down'),41.45,.25); add(fx,poof()*.4,42.55,.35); add(fx,nz(.5,2500,7000,.01,.45),42.95,.28)
add(fx,S('latch'),44.07,.7); steps(44.6,46.15,.43,.5,True); add(fx,nz(.8,200,2600,.25,.4),45.15,.45)
add(fx,poof(),46.52,.9); add(fx,nz(.9,150,2200,.05,.6),46.5,.5); add(fx,S('chime_up'),46.75,.3)
for i in range(8): add(fx,bell(76+[0,3,5,7,12,15,17,19][i],.9),47.56+.13*i,.16,(-1)**i*.5); add(fx,poof()*.5,47.56+.13*i,.22,(-1)**i*.5)
# the clip's own sound, moved with each picture cut
src=load(SRC,2)
for c in edl['clips']:
    if 'src' not in c: continue
    a,b=c['src']; d=c['out'][1]-c['out'][0]; s=src[int(a*SR):int(min(b,a+d)*SR)]; f=int(.03*SR); r=np.linspace(0,1,f)[:,None]
    if len(s)<2*f: continue
    s[:f]*=r; s[-f:]*=r[::-1]; add(fx,s,c['out'][0],1.15)
# voice: clean-up + level
import tempfile,os
tmp=tempfile.mktemp('.wav'); subprocess.run(['ffmpeg','-v','error','-y','-i',VO,'-af','highpass=f=75,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=120:makeup=2','-ar',str(SR),'-ac','1','-c:a','pcm_f32le',tmp],check=True)
import pyloudnorm as pl; M=pl.Meter(SR); lufs=M.integrated_loudness
v=sf.read(tmp)[0]; os.remove(tmp); v=v*db(-15.2-lufs(v)); V=np.zeros(N); V[:min(N,len(v))]=v[:N]
e=uniform_filter1d(maximum_filter1d(np.abs(V),int(.25*SR)),int(.18*SR)); act=np.clip(e/(.12*np.abs(V).max()),0,1)[:,None]
mus*=db(-25.-lufs(mus)); fx*=db(-24.5-lufs(fx)); fx=np.tanh(fx/.5)*.5
mix=V[:,None]+mus*(1-.42*act)+fx*(1-.30*act); fo=int(.7*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]
mix*=db(-14.3-lufs(mix)); sf.write(OUT+'.f.wav',mix,SR,subtype='FLOAT'); subprocess.run(['ffmpeg','-v','error','-y','-i',OUT+'.f.wav','-af','alimiter=limit=0.84:attack=3:release=60:level=disabled',OUT],check=True); os.remove(OUT+'.f.wav')
z=sf.read(OUT)[0]; print('LUFS',round(lufs(z),2),'peak',round(20*np.log10(np.abs(z).max()),2),'voice',round(lufs(V),1),'music',round(lufs(mus),1),'fx',round(lufs(fx),1))
