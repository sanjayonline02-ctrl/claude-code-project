# python3 mix_bhoot.py song.mp3 out.wav - song untouched, sparse synthesised effects at 30 % or less of its level
import numpy as np, sys, subprocess, wave
SR=44100; raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-map','0:a','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
song=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); N=len(song); R=np.sqrt((song**2).mean()); rng=np.random.default_rng(5); fx=np.zeros((N,2)); tt=lambda d:np.arange(int(SR*d))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def add(t,x,lvl,pan=0):
    a=np.abs(x)>.05*np.abs(x).max(); x=x/np.sqrt((x[a]**2).mean())*R*lvl; i=int(t*SR); n=min(len(x),N-i); fx[i:i+n,0]+=x[:n]*(1-max(0,pan)); fx[i:i+n,1]+=x[:n]*(1+min(0,pan))
noise=lambda n:rng.normal(size=n)
def bell(f,d=.5,k=9): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t) for r,a in ((1,1),(1.51,.6),(2.76,.35)))*np.exp(-t*k)
def thud(f=90,d=.32): t=tt(d); return np.sin(2*np.pi*(f*t-f*.9*t*t))*np.exp(-t*14)+.8*band(noise(len(t)),250,2600)*np.exp(-t*45)
def whoosh(d): t=tt(d); return band(noise(len(t)),300,2400)*np.sin(np.pi*t/d)**2
def crumble(d=.5): t=tt(d); return band(noise(len(t)),180,1900)*np.exp(-t*7)*(.35+(rng.random(len(t)//900+1)[np.arange(len(t))//900]))
def thunder(d=1.3): t=tt(d); return band(noise(len(t)),35,420)*np.minimum(1,t/.02)*np.exp(-t*3)
def crack(): t=tt(.16); return band(noise(len(t)),900,5200)*(np.exp(-t*70)+.7*np.exp(-np.abs(t-.06)*140))
def boom(): t=tt(.7); return np.sin(2*np.pi*(70*t-30*t*t))*np.exp(-t*7)+.5*band(noise(len(t)),1500,7000)*np.exp(-t*6)*(rng.random(len(t))<.2)
for t in (2.12,4.52,6.2,8.64): add(t-.17,whoosh(.34),.18,rng.uniform(-.4,.4))
for t,p in ((4.57,-.5),(5.11,.5),(7.29,-.5),(7.85,.5),(8.94,-.5),(9.47,.5),(11.12,.5)): add(t,boom(),.17,p)
add(6.8,crumble(.6),.28); add(11.66,crack(),.42); add(11.66+.02,bell(1500,.3,14),.16)
out=song+fx; pk=np.abs(out).max(); L=.97; out=np.where(np.abs(out)>.9,np.sign(out)*(.9+(L-.9)*np.tanh((np.abs(out)-.9)/(L-.9))),out) if pk>L else out
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close(); print('len',N/SR,'rms',R,'song peak',np.abs(song).max(),'mix peak',pk)
