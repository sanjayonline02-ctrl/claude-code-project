"""Sound tools shared by audio.py (taken from the first film): filters, rooms, ambience loops, effects, instruments."""
import subprocess,numpy as np
from scipy.signal import butter,sosfilt,oaconvolve,lfilter
SR=44100;R=np.random.default_rng(29);TEMPO=1.13
def bp(x,lo,hi,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif hi:s=butter(o,hi,'low',fs=SR,output='sos')
    else:s=butter(o,lo,'high',fs=SR,output='sos')
    return sosfilt(s,x)
def res(x,f,q):w=2*np.pi*f/SR;r=np.exp(-w/(2*q));return lfilter([(1-r)],[1,-2*r*np.cos(w),r*r],x)
noise=lambda n:R.standard_normal(n)
def smooth(n,rate):k=max(2,int(n/SR*rate)+3);return np.interp(np.linspace(0,k-1,n),np.arange(k),R.uniform(0,1,k))
def ir(sec,lo,hi,seed):r=np.random.default_rng(seed);n=int(sec*SR);t=np.arange(n)/SR;return np.stack([bp(r.standard_normal(n)*np.exp(-5.5*t/sec),lo,hi) for _ in(0,1)],1)*.05
HALL=ir(3.2,120,4200,1);STREET=ir(.9,200,3500,2);CAVE=ir(2.4,150,2600,3)
def wet(x,I,k):
    if x.ndim==1:x=np.stack([x,x],1)
    return (x+k*np.stack([oaconvolve(x[:,i],I[:,i])[:len(x)] for i in(0,1)],1)).astype(np.float32)
def load(p,tempo=TEMPO):
    f=['-af',f'rubberband=tempo={tempo}:pitchq=quality:formant=preserved'] if tempo!=1 else []
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,*f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def fade(x,a=.012,b=.012):x=x.copy();n,m=int(a*SR),int(b*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
rms=lambda x:np.sqrt((x**2).mean())
Ln=int(24*SR)
def loop(f):x=f(Ln+SR);w=np.linspace(0,1,SR)[:,None]**.5;x[:SR]=x[:SR]*w+x[Ln:]*(1-w**2)**.5;x=x[:Ln];return (x/np.abs(x).max()).astype(np.float32)
def voices(L,n,lo,hi,rate,dens,f1=(380,760),f2=(950,1700),top=2200):
    b=np.zeros((L,2))
    for k in range(n):
        f0=R.uniform(lo,hi)*(1+.12*(smooth(L,3)-.5));ph=np.cumsum(f0)/SR;s=2*(ph%1)-1;s*=np.clip(smooth(L,rate)*1.7-.55,0,1)*np.clip(smooth(L,.5)*2-dens,0,1)
        o=bp(res(s,R.uniform(*f1),7)+.6*res(s,R.uniform(*f2),9),150,top);p=(R.uniform(-1,1)+1)*np.pi/4;b[:,0]+=o*np.cos(p);b[:,1]+=o*np.sin(p)
    return wet(b,HALL,1.2)
def st(f):return lambda L:np.stack([f(L),f(L)],1)
def fire(L):
    d=np.zeros(L);i=R.integers(0,L,int(L/SR*9));d[i]=R.uniform(.2,1,len(i))**2;return res(d,1700,3)*3+bp(d,900,6000)*3+bp(noise(L),80,500)*.35*(.5+.5*smooth(L,5))
def night(L):
    t=np.arange(L)/SR;o=np.zeros(L)
    for f,r in((4150,15.5),(3680,13),(4620,17.2)):o+=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*t),0,1)**2*np.clip(smooth(L,.7)*2-.5,0,1)
    return o*.5+bp(noise(L),2500,6000)*.05
def birds(L):
    o=np.zeros(L)
    for _ in range(34):
        n=int(R.uniform(.06,.16)*SR);t=np.arange(n)/n;f=R.uniform(2300,4300);i=R.integers(0,L-6*n)
        for k in range(R.integers(2,5)):o[i+int(k*n*1.3):i+int(k*n*1.3)+n]+=np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*t*(1+k%2))))/SR)*np.sin(np.pi*t)**2*R.uniform(.2,.8)
    return o
def waterf(L):return bp(noise(L),180,1400)*(.25+.75*smooth(L,.6)**2)
def step(h=1):n=int(R.uniform(.16,.34)*SR);t=np.arange(n)/SR;x=bp(noise(n),R.uniform(240,500),R.uniform(1700,3600))*(np.minimum(t/.03,1)*np.exp(-t*R.uniform(11,18)));return x*.6+np.sin(2*np.pi*(62-60*t)*t)*np.exp(-t*26)*.7*h
def creak(d,f0,f1,br):
    n=int(d*SR);t=np.arange(n)/n;rate=(f0+(f1-f0)*t**1.4)*(1+.22*(smooth(n,14)-.5));ph=np.cumsum(rate)/SR;x=np.diff(np.floor(ph),prepend=0)*(.5+.5*R.random(n));o=sum(res(x,f*br*R.uniform(.95,1.05),q)*g for f,q,g in[(310,16,1),(690,22,.9),(1130,26,.7),(1840,24,.4),(2900,18,.2)]);o*=np.sin(np.pi*t)**.6;return o/np.abs(o).max()
def groan(d,f):
    n=int(d*SR);t=np.arange(n)/SR;x=np.zeros(n);w=1+.035*np.cumsum(smooth(n,4)-.5)/SR*6
    for k,(m,a) in enumerate([(1,1),(1.51,.7),(2.23,.6),(3.17,.42),(4.41,.3),(6.03,.18)]):x+=a*np.sin(2*np.pi*np.cumsum(f*m*w)/SR+k)*(.4+.6*smooth(n,7))
    x*=(1+.6*bp(noise(n),None,30)*8).clip(0,2);return bp(x,50,1800)*np.sin(np.pi*t/d)**.8/4
def boom(f=44,d=2.6):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*16))/16*4))*np.exp(-t*2.1)+.25*bp(noise(n),60,300)*np.exp(-t*9)
def cannon():n=int(3.6*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*(38*t+3.2*(1-np.exp(-t*22))))*np.exp(-t*2.6)*1.2+bp(noise(n),40,900)*np.exp(-t*4.2)*1.1+bp(noise(n),900,6000)*np.exp(-t*38)*.9;return np.tanh(x*1.8)*.8
def whistle(d,g0=1,fs=(622,784,932)):
    n=int((d+.5)*SR);t=np.arange(n)/SR;e=np.clip(t/.09,0,1)*np.clip((d+.4-t)/.4,0,1);sc=1-.09*np.exp(-t*9)-.10*np.clip((t-d)/.4,0,1);x=np.zeros(n)
    for f in fs:ph=2*np.pi*np.cumsum(f*sc*(1+.004*np.sin(2*np.pi*6.3*t)))/SR;x+=np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph)
    return (x/4+bp(noise(n),900,5200)*.30)*e*g0
def hiss(d,g0=1):n=int(d*SR);t=np.arange(n)/n;return bp(noise(n),900,8000)*np.clip(t/.05,0,1)*(1-t)**1.6*.6*g0
def ping(f=1500):n=int(.7*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*d)*g for m,d,g in[(1,9,.6),(1.63,13,.4),(2.41,20,.3),(3.3,30,.2)])+bp(noise(n),500,5000)*np.exp(-t*120)*.8+np.sin(2*np.pi*120*t)*np.exp(-t*35)*.6
def coin():n=int(.35*SR);t=np.arange(n)/SR;f=R.uniform(3300,4600);return(np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.52*t)+.4*np.sin(2*np.pi*f*2.3*t))*np.exp(-t*24)*.4
def paper(d=.5):n=int(d*SR);t=np.arange(n)/n;return bp(noise(n),900,5200)*(.3+.7*smooth(n,22))*np.sin(np.pi*t)**.7
def thud(f=150):n=int(.2*SR);t=np.arange(n)/SR;return bp(noise(n),300,2600)*np.exp(-t*60)+np.sin(2*np.pi*f*t)*np.exp(-t*32)*.8
def bell(f=220,d=6):n=int(d*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*q)*g for m,q,g in[(.5,.7,.6),(1,.9,.7),(1.19,1.3,.5),(1.5,1.6,.3),(2,2.2,.4),(2.74,3.5,.2),(3.76,5,.12)])/2
def clop(f):n=int(.12*SR);t=np.arange(n)/SR;return res(noise(n)*np.exp(-t*140),f,5)*3+np.sin(2*np.pi*75*t)*np.exp(-t*40)*.5
def whoosh(d=1.2):n=int(d*SR);t=np.arange(n)/n;x=noise(n);return (bp(x,200,900)*np.sin(np.pi*t)**2+bp(x,900,4200)*np.sin(np.pi*t)**5*.6)
# ---------- instruments
hz=lambda m:440*2**((m-69)/12)
def cello(m,d,vib=1,at_=.38,br0=.55):
    n=int((d+1.2)*SR);t=np.arange(n)/SR;f=hz(m)*(1+.0045*vib*np.sin(2*np.pi*5.1*t+R.uniform(0,6))*np.clip(t/1.2-.2,0,1)+.002*(smooth(n,3)-.5));ph=2*np.pi*np.cumsum(f)/SR;x=np.zeros(n);br=br0+.4*np.sin(np.pi*np.clip(t/d,0,1))
    for k in range(1,13):
        if hz(m)*k<6000:x+=np.sin(k*ph+k*k*.7)/k**1.05*br**(k*.22)
    x+=.05*bp(noise(n),600,3500);x=.6*x+.5*res(x,230,4)+.5*res(x,480,5)+.35*res(x,1100,6);return bp(x*np.clip(t/at_,0,1)**1.3*np.clip((d+.9-t)/.9,0,1)**1.5,None,2600)/3.2
def pluck(m,d=3.5):
    f=hz(m);n=int(d*SR);p=int(SR/f);b=bp(R.uniform(-1,1,p*4),None,3800)[p*2:p*3];x=np.zeros(n);x[:p]=b-b.mean();c=np.zeros(p+2);c[0]=1;c[p]=-.4985;c[p+1]=-.4985;y=lfilter([1.0],c,x);y=y+.4*res(y,190,3);return y/np.abs(y).max()*np.clip((n-np.arange(n))/(.4*SR),0,1)
def flute(m,d,sl=-1.0):
    n=int((d+.4)*SR);t=np.arange(n)/SR;f=hz(m+sl*np.exp(-t*9))*(1+.006*np.sin(2*np.pi*5.4*t)*np.clip(t/.7-.4,0,1));ph=2*np.pi*np.cumsum(f)/SR;e=np.clip(t/.12,0,1)*np.clip((d+.3-t)/.3,0,1)*(.8+.2*np.sin(np.pi*np.clip(t/d,0,1)));return(np.sin(ph)+.30*np.sin(2*ph)+.10*np.sin(3*ph)+bp(noise(n),hz(m)*.9,hz(m)*3)*.22)*e*.5
def dhol(low=1):n=int(.5*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(62*t+2.2*(1-np.exp(-t*30))))*np.exp(-t*8)*low+(bp(noise(n),900,3600)*np.exp(-t*70)+np.sin(2*np.pi*310*t)*np.exp(-t*38)*.6)*(1-low)
PC={};DH=[dhol(1),dhol(0)]
