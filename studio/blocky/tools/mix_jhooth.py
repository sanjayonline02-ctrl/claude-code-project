# python3 mix_jhooth.py song.mp3 out.wav - song untouched, a few synthesised effects at about 30 % of its level
import numpy as np, sys, subprocess, wave
SR=44100; raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-map','0:a','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
song=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); N=len(song); R=np.sqrt((song**2).mean()); rng=np.random.default_rng(3); fx=np.zeros((N,2)); tt=lambda d:np.arange(int(SR*d))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def add(t,x,lvl,pan=0):
    a=np.abs(x)>.05*np.abs(x).max(); x=x/np.sqrt((x[a]**2).mean())*R*lvl; i=int(t*SR); n=min(len(x),N-i); fx[i:i+n,0]+=x[:n]*(1-max(0,pan)); fx[i:i+n,1]+=x[:n]*(1+min(0,pan))
noise=lambda n:rng.normal(size=n)
def buzz(d): t=tt(d); return np.sign(np.sin(2*np.pi*155*t))*(np.sin(2*np.pi*7*t)>-.2)*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.02)
def puff(d): t=tt(d); return band(noise(len(t)),900,5200)*(1+.5*np.sin(2*np.pi*(34*t-14*t*t)))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12)
def ting(): t=tt(.5); return (np.sin(2*np.pi*2637*t)+.6*np.sin(2*np.pi*3951*t))*np.exp(-t*11)
def thud(f=95): t=tt(.3); return np.sin(2*np.pi*(f*t-f*.9*t*t))*np.exp(-t*15)+band(noise(len(t)),300,3000)*np.exp(-t*55)
add(2.36,band(buzz(.4),120,2500),.3,-.3); add(2.88,band(buzz(.4),120,2500),.3,-.3)
add(5.8,puff(.62),.26,.2); add(6.69,ting(),.3)
add(10.44,thud(120),.45,.1)
for i,t in enumerate((11.28,11.36,11.42,11.5,11.58,11.64)): add(t,thud(80+17*i),.4,.3)
add(14.42,ting(),.26)
out=song+fx; pk=np.abs(out).max(); L=.97; out=np.where(np.abs(out)>.9,np.sign(out)*(.9+(L-.9)*np.tanh((np.abs(out)-.9)/(L-.9))),out) if pk>L else out
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close(); print('len',N/SR,'rms',R,'song peak',np.abs(song).max(),'mix peak',pk)
