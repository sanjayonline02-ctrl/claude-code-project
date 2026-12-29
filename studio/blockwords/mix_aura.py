# python3 mix_aura.py song.mp3 out.wav - dialogue track untouched, sparse synthesised effects at 30 % or less of its level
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
for t in (7.75,10.3,16.65,20.25,24.9,27.8,33.1,35.0,39.1,44.6): add(t-.17,whoosh(.36),.2,rng.uniform(-.4,.4))
for t in (8.35,9.15,9.85,18.6): add(t-.15,thud(75,.3),.28)
for t in (10.85,11.42,12.0,12.57,13.7,14.27): add(t,thud(120,.14),.2,.15)
add(14.92,thunder(),.3); add(15.74,thunder(),.3); add(22.1,crumble(.6),.26); add(30.2,whoosh(.4),.18)
for i in range(5): add(38.24+i*.09,whoosh(.3),.18,-.4+.2*i)
add(40.4,thud(65,.4),.3); add(41,bell(2500,.5,8),.2,-.3); add(42.72,bell(2100,.3,14),.2,-.3)
for i in range(12): add(43.0+i*.12,bell(2300+rng.uniform(0,1500),.25,16),.1,rng.uniform(-.6,.6))
for t in (45.9,46.42,47.08,47.88): add(t,crumble(.5),.26,-.3)
add(48.34,crumble(1.0),.3,-.3); add(48.36,thunder(),.28); add(50.4,thunder(1.6),.3)
out=song+fx; pk=np.abs(out).max(); L=.97; out=np.where(np.abs(out)>.9,np.sign(out)*(.9+(L-.9)*np.tanh((np.abs(out)-.9)/(L-.9))),out) if pk>L else out
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close(); print('len',N/SR,'rms',R,'song peak',np.abs(song).max(),'mix peak',pk)
