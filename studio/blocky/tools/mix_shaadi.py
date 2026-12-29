# python3 mix_shaadi.py song.mp3 out.wav - song untouched, a few synthesised effects at about 30 % of its level
import numpy as np, sys, subprocess, wave
SR=44100; raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-map','0:a','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
song=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); N=len(song); R=np.sqrt((song**2).mean()); rng=np.random.default_rng(5); fx=np.zeros((N,2)); tt=lambda d:np.arange(int(SR*d))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def add(t,x,lvl,pan=0):
    a=np.abs(x)>.05*np.abs(x).max(); x=x/np.sqrt((x[a]**2).mean())*R*lvl; i=int(t*SR); n=min(len(x),N-i); fx[i:i+n,0]+=x[:n]*(1-max(0,pan)); fx[i:i+n,1]+=x[:n]*(1+min(0,pan))
noise=lambda n:rng.normal(size=n)
def bell(f=2100,d=.5,k=9): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t) for r,a in ((1,1),(1.51,.6),(2.76,.35)))*np.exp(-t*k)
def thud(f=90,d=.32): t=tt(d); return np.sin(2*np.pi*(f*t-f*.9*t*t))*np.exp(-t*14)+.8*band(noise(len(t)),250,2600)*np.exp(-t*45)
def clop(f): t=tt(.09); return band(noise(len(t)),f*.8,f*1.3)*np.exp(-t*60)
def whoosh(d): t=tt(d); return band(noise(len(t)),300,2400)*np.sin(np.pi*t/d)**2
def scratch(): t=tt(.3); return band(noise(len(t)),700,4200)*np.abs(np.sin(2*np.pi*(9*t-10*t*t)))*(1-t/.3)
def whistle(): t=tt(.42); return np.sin(2*np.pi*2350*t+9*np.sin(2*np.pi*32*t))*np.minimum(1,t/.02)*np.minimum(1,(.42-t)/.05)
def boom(): t=tt(.7); return np.sin(2*np.pi*(70*t-30*t*t))*np.exp(-t*7)+.5*band(noise(len(t)),1500,7000)*np.exp(-t*6)*(rng.random(len(t))<.2)
add(.36,bell(1900,.6,7),.24,-.2)
for i,t in enumerate((2.27,2.67,3.07,3.47)): add(t,bell(2300+260*i,.3,16),.26,.1)
add(3.95,bell(1650,.22,14),.26,-.3); add(4.08,bell(1650,.4,9),.26,-.3)
add(6.33,thud(150,.2),.3,.2); add(17.68,thud(150,.2),.3,.2)
add(11.45,whoosh(1.0),.2,.2); add(15.2,whoosh(1.2),.2,.1)
for i in range(7): add(13.35+i*.22,bell(2600+190*(i*3%5),.3,14),.17,-.4+.13*i)
add(22.66,scratch(),.3); add(26.32,thud(85),.5,.2); add(27.59,bell(620,.5,10)+.6*np.pad(thud(100,.32),(0,len(tt(.5))-len(tt(.32)))),.36)
for i in range(9): add(28.36+i*.115,clop(900 if i%2 else 1250),.24,-.6+.08*i)
add(32.3,thud(80),.32); add(39.88,thud(75),.45); add(42.56,whistle(),.2,.4); add(45.38,thud(70),.5)
add(54.42,bell(1760,.9,5),.24); add(54.6,boom(),.24,-.4); add(54.85,boom(),.24,.4)
out=song+fx; pk=np.abs(out).max(); L=.97; out=np.where(np.abs(out)>.9,np.sign(out)*(.9+(L-.9)*np.tanh((np.abs(out)-.9)/(L-.9))),out) if pk>L else out
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close(); print('len',N/SR,'rms',R,'song peak',np.abs(song).max(),'mix peak',pk)
