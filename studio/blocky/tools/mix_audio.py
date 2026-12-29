# python3 mix_audio.py song.mp3 out.wav  - song stays untouched; sparse synthesised effects sit at about 30 % of its level, rain carries the end card
import numpy as np, sys, subprocess, wave
SR=44100; T=33.7; N=int(SR*T); raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-map','0:a','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
song=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); mix=np.zeros((N,2)); mix[:len(song)]=song[:N]; R=np.sqrt((song**2).mean()); rng=np.random.default_rng(5); fx=np.zeros((N,2))
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def add(t,x,lvl,pan=0,buf=fx): # lvl = active RMS relative to the song
    a=np.abs(x)>.05*np.abs(x).max(); x=x/np.sqrt((x[a]**2).mean())*R*lvl; i=int(t*SR); n=min(len(x),N-i); buf[i:i+n,0]+=x[:n]*(1-max(0,pan)); buf[i:i+n,1]+=x[:n]*(1+min(0,pan))
tt=lambda d:np.arange(int(SR*d))/SR
def whistle(d):
    t=tt(d); e=np.minimum(1,t/.12)*np.minimum(1,(d-t)/.45); v=1+.004*np.sin(2*np.pi*5.5*t); s=sum(a*np.sin(2*np.pi*f*np.cumsum(v)/SR) for f,a in((622,1),(740,.8),(932,.55),(1244,.2))); return (s+band(rng.normal(size=len(t)),900,5000)*.5)*e
def thunder(d,cr=1):
    t=tt(d); r=band(rng.normal(size=len(t)),30,170)*8*np.exp(-t*1.3)*(1+.7*np.sin(2*np.pi*2.7*t+1)*np.exp(-t)); c=band(rng.normal(size=len(t)),300,5000)*np.exp(-t*13)*cr; return (r+c)*np.minimum(1,t/.006)
def crunch():
    x=np.zeros(int(SR*1.7)); 
    for k in range(90):
        a=rng.random()**2.2*1.4; n=int(SR*.05); i=int(a*SR); q=band(rng.normal(size=n),500+3500*rng.random(),9000)*np.exp(-np.arange(n)/(SR*.007)); x[i:i+n]+=q*(1.1-a*.7)*(2.5 if k<6 else 1)
    t=np.arange(len(x))/SR; return x+np.sin(2*np.pi*(70*t-14*t*t))*np.exp(-t*7)*1.1
def drip(f): t=tt(.22); return np.sin(2*np.pi*(f*t+f*1.6*t*t))*np.exp(-t*26)
def pop(f): t=tt(.12); return np.sin(2*np.pi*f*t*(1+t*3))*np.exp(-t*38)
def chug(): t=tt(.2); return band(rng.normal(size=len(t)),200,2600)*np.exp(-t*20)*np.minimum(1,t/.01)
add(5.5,whistle(1.15),.26,-.3)
c=6.1; g=.42
while c<9.4: add(c,chug(),.16,.2*np.sin(c)); c+=g; g=max(.17,g*.9)
for d in(0,.42,.7,.95): add(11.72+d+.34,drip(900+300*d),.22,.2)
add(13.97,crunch(),.36)
add(20.5,thunder(2.6),.42); add(22.42,thunder(1.6,.5),.24,.4); add(27.33,thunder(2.2,.7),.34,-.3); add(28.72,thunder(2,.8),.3,.3); add(32.1,thunder(1.5,.3),.3)
ra=np.stack([band(rng.normal(size=N),700,7500)+band(rng.normal(size=N),150,600)*.4 for _ in(0,1)],1); ra/=np.sqrt((ra**2).mean()); t=np.arange(N)/SR
e=np.interp(t,[0,20.45,20.8,23.83,23.87,27.28,27.35,30.2,30.7,33.2,33.65],[0,0,.13,.13,.08,.08,.13,.13,.36,.33,0]); fx+=ra*(e*R)[:,None]
for i,d in enumerate((.15,.4,.65)): add(30.6+d,pop(520+130*i),.6)
for i in range(3): add(32.1+.22*i,pop(900),.35)
fx*=np.interp(t,[0,33.3,33.68],[1,1,0])[:,None]; out=mix+fx; pk=np.abs(out).max(); 
if pk>.98: out=np.where(np.abs(out)>.9,np.sign(out)*(.9+.08*np.tanh((np.abs(out)-.9)/.08)),out)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close(); print('song rms',R,'fx/song during song',np.sqrt((fx[:len(song)]**2).mean())/R,'peak before limit',pk)
