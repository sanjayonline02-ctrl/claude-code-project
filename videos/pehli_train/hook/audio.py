"""Voice edit, sound effects and music for the hook, all synthesised here except the voice.
usage: audio.py vo.wav out.wav"""
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=44100;DUR=46.0;N=int(SR*DUR);R=np.random.default_rng(7);T=np.arange(N)/SR
def bp(x,lo,hi,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif hi:s=butter(o,hi,'low',fs=SR,output='sos')
    else:s=butter(o,lo,'high',fs=SR,output='sos')
    return sosfilt(s,x)
def res(x,f,q):
    w=2*np.pi*f/SR;r=np.exp(-w/(2*q));return lfilter([(1-r)],[1,-2*r*np.cos(w),r*r],x)
def env(pts):t,v=zip(*pts);return np.interp(T,t,v)
def noise(n):return R.standard_normal(n)
def smooth(n,rate):k=max(2,int(n/SR*rate)+3);return np.interp(np.linspace(0,k-1,n),np.arange(k),R.uniform(0,1,k))
def ir(sec,lo,hi,seed):
    r=np.random.default_rng(seed);n=int(sec*SR);t=np.arange(n)/SR;return np.stack([bp(r.standard_normal(n)*np.exp(-5.5*t/sec),lo,hi) for _ in(0,1)],1)*.05
HALL=ir(3.2,120,4200,1);STREET=ir(.9,200,3500,2)
def wet(x,I,k):
    if x.ndim==1:x=np.stack([x,x],1)
    return x+k*np.stack([fftconvolve(x[:,i],I[:,i])[:len(x)] for i in(0,1)],1)
def put(buf,x,t,g=1,pan=0):
    i=int(t*SR);
    if i>=len(buf):return
    x=x[:len(buf)-i];a=(pan+1)*np.pi/4;buf[i:i+len(x),0]+=x*g*np.cos(a)*1.414;buf[i:i+len(x),1]+=x*g*np.sin(a)*1.414
Z=lambda:np.zeros((N,2))
# ---------- voice: 1.2 s lead-in, extra silence after "na koi awaaz"
v,_=sf.read(sys.argv[1]);cut=int(16.95*SR);f=int(.02*SR);a=v[:cut].copy();b=v[cut:].copy();a[-f:]*=np.linspace(1,0,f);b[:f]*=np.linspace(0,1,f)
vo=np.zeros(N);i=int(1.2*SR);vo[i:i+len(a)]+=a;i=int((1.2+16.95+1.1)*SR);b=b[:N-i];vo[i:i+len(b)]+=b
vo=bp(vo,70,None);e=np.sqrt(bp(vo**2,None,12,1).clip(1e-9));g=np.minimum(1,(.10/e)**.35);vo=vo*g;vo+=.18*bp(vo,3000,9000,1);vo/=np.abs(vo).max();VO=wet(vo*.8,STREET,.10)
# ---------- street
def murmur(n=46):
    b=Z()
    for k in range(n):
        f0=R.uniform(95,230)*(1+.10*(smooth(N,3)-.5));ph=np.cumsum(f0)/SR;s=2*(ph%1)-1;am=np.clip(smooth(N,5.5)*1.7-.55,0,1)*np.clip(smooth(N,.5)*2-.5,0,1);s*=am
        o=res(s,R.uniform(380,760),7)+.6*res(s,R.uniform(950,1700),9);o=bp(o,150,2200);p=R.uniform(-1,1);aa=(p+1)*np.pi/4;b[:,0]+=o*np.cos(aa);b[:,1]+=o*np.sin(aa)
    b=wet(b,HALL,1.6);return b/np.abs(b).max()
street=murmur()*env([(0,.10),(5.6,.12),(6.3,.62),(9,.6),(11,.38),(13.5,.30),(16.7,.2),(17.75,.16),(17.86,0),(19.32,0),(19.5,.35),(21.3,.5),(24.6,.5),(27.9,.35),(28.1,.0),(32.8,0),(33.0,.42),(36.9,.30),(37.3,.04),(46,0)])[:,None]
wind=np.stack([bp(noise(N),90,620)*(.35+.65*smooth(N,.45)) for _ in(0,1)],1);wind/=np.abs(wind).max();wind*=env([(0,.32),(9,.30),(15.2,.35),(15.5,.6),(16.7,.35),(17.75,.3),(17.86,0),(19.32,0),(19.5,.2),(27.9,.2),(28.1,.05),(32.9,.2),(37,.30),(43,.42),(45.9,0)])[:,None]
def step(h=1):
    n=int(R.uniform(.16,.34)*SR);t=np.arange(n)/SR;x=bp(noise(n),R.uniform(240,500),R.uniform(1700,3600))*(np.minimum(t/.03,1)*np.exp(-t*R.uniform(11,18)));th=np.sin(2*np.pi*(62-60*t)*t)*np.exp(-t*26)*.7;return (x*.6+th*h)
def feet(b,t0,t1,men,g,cyc=1.52):
    t=t0
    while t<t1:
        for _ in range(men):put(b,step(R.uniform(.2,1)),max(0,t+R.normal(0,.075)),g*R.uniform(.35,1),R.uniform(-.8,.8))
        t+=cyc/2
fx=Z();feet(fx,.15,6.0,4,.42);feet(fx,19.38,21.3,13,.55);feet(fx,21.3,24.7,17,.40);feet(fx,24.8,27.8,8,.16);feet(fx,32.95,36.9,16,.46)
def creak(d,f0,f1,br,seed=0): # stick-slip pulses through a woody body
    n=int(d*SR);t=np.arange(n)/n;rate=(f0+(f1-f0)*t**1.4)*(1+.22*(smooth(n,14)-.5));ph=np.cumsum(rate)/SR;x=np.diff(np.floor(ph),prepend=0)*(.5+.5*R.random(n));o=sum(res(x,f*br*R.uniform(.95,1.05),q)*g for f,q,g in[(310,16,1),(690,22,.9),(1130,26,.7),(1840,24,.4),(2900,18,.2)]);o*=np.sin(np.pi*t)**.6;return o/np.abs(o).max()
for t,d,a,b,br,g,p in[(.25,1.5,16,34,.85,.40,-.2),(2.4,1.1,28,18,.95,.28,.3),(4.3,1.5,14,40,.8,.34,0),(19.4,1.1,20,46,.8,.40,-.3),(20.6,1.0,40,22,1.0,.26,.4),(22.6,1.5,15,30,.8,.20,0),(33.1,1.3,18,42,.8,.32,-.4),(34.9,1.4,24,50,.9,.26,.4),(37.0,2.1,11,30,.72,.42,0),(39.6,1.7,26,13,.78,.24,-.15),(41.6,2.6,9,44,.7,.34,.1)]:put(fx,creak(d,a,b,br),t,g,p)
def groan(d,f,seed): # strained iron
    n=int(d*SR);t=np.arange(n)/SR;x=np.zeros(n);w=1+.035*np.cumsum(smooth(n,4)-.5)/SR*6
    for k,(m,a) in enumerate([(1,1),(1.51,.7),(2.23,.6),(3.17,.42),(4.41,.3),(6.03,.18)]):x+=a*np.sin(2*np.pi*np.cumsum(f*m*w)/SR+k)*(.4+.6*smooth(n,7))
    x*=(1+.6*bp(noise(n),None,30)*8).clip(0,2);return bp(x,50,1800)*np.sin(np.pi*t/d)**.8/4
for t,d,f0,g,p in[(9.1,4.2,58,.75,0),(11.0,2.4,87,.40,.2),(16.75,1.15,132,.45,-.2),(21.4,3.0,64,.38,-.5),(24.8,3.0,73,.42,.1),(33.2,3.4,55,.5,0)]:put(fx,groan(d,f0,1),t,g,p)
def boom(f=44,d=2.6):
    n=int(d*SR);t=np.arange(n)/SR;return(np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*16))/16*4))*np.exp(-t*2.1)+.25*bp(noise(n),60,300)*np.exp(-t*9))
for t,g in[(9.05,.42),(11.12,.55),(19.36,.62),(24.7,.40),(34.24,.85),(36.98,.35)]:put(fx,boom(),t,g)
# iron door, ticking as the wheel turns, wings, paper and rope on the map
n=int(1.4*SR);t=np.arange(n)/SR;door=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*g for f,d,g in[(212,5,1),(347,7,.7),(561,9,.6),(913,13,.4),(1480,19,.3)])+bp(noise(n),200,3000)*np.exp(-t*60);put(fx,door,13.55,.13,.2)
for t in(16.95,17.38,17.7):n=int(.25*SR);q=np.arange(n)/SR;put(fx,(np.sin(2*np.pi*1310*q)+.6*np.sin(2*np.pi*2017*q))*np.exp(-q*42),t,.05,-.2)
for k in range(7):n=int(.09*SR);q=np.arange(n)/n;put(fx,bp(noise(n),500,2400)*np.sin(np.pi*q)**2,15.55+k*.135,.07*(1-k*.08),.4-k*.12)
n=int(4.6*SR);q=np.arange(n)/n;put(fx,bp(noise(n),900,4200)*(.3+.7*smooth(n,16))*np.sin(np.pi*q)**.5,28.1,.035);
for t,p in[(28.0,-.3),(30.1,.4),(30.2,.3),(30.75,.3),(31.3,-.2)]:n=int(.12*SR);q=np.arange(n)/SR;put(fx,bp(noise(n),300,2600)*np.exp(-q*70)+np.sin(2*np.pi*150*q)*np.exp(-q*45)*.6,t,.16,p)
mute=env([(0,1),(17.76,1),(17.85,0),(19.33,0),(19.35,1),(46,1)])[:,None]
FX=wet(fx,STREET,.5)*mute
# ---------- music in D minor
hz=lambda m:440*2**((m-69)/12)
def cello(m,d,g=1,vib=1):
    n=int((d+1.2)*SR);t=np.arange(n)/SR;f=hz(m)*(1+.0045*vib*np.sin(2*np.pi*5.1*t+R.uniform(0,6))*np.clip(t/1.2-.2,0,1)+.002*(smooth(n,3)-.5));ph=2*np.pi*np.cumsum(f)/SR;x=np.zeros(n);br=.55+.45*np.sin(np.pi*np.clip(t/d,0,1))
    for k in range(1,17):
        if hz(m)*k<7000:x+=np.sin(k*ph+k*k*.7)/k**1.05*br**(k*.22)
    x+=.05*bp(noise(n),600,3500);x=.6*x+.5*res(x,230,4)+.5*res(x,480,5)+.35*res(x,1100,6);e=np.clip(t/.38,0,1)**1.3*np.clip((d+.9-t)/.9,0,1)**1.5;x=bp(x,None,2600);return g*x*e/3.2
def pluck(m,d=3.5):
    f=hz(m);n=int(d*SR);P=int(SR/f);b=bp(R.uniform(-1,1,P*4),None,3800)[P*2:P*3];x=np.zeros(n);x[:P]=b-b.mean();c=np.zeros(P+2);c[0]=1;c[P]=-.4985;c[P+1]=-.4985;y=lfilter([1.0],c,np.concatenate([x[:P],np.zeros(n-P)]));y=y+.4*res(y,190,3);return y/np.abs(y).max()*np.clip((n-np.arange(n))/(.4*SR),0,1)
mu=Z()
drone=np.zeros(N)
for m,a in[(26,1),(38,.7),(45,.34),(50,.16)]:
    for dt in(-.05,.06):drone+=a*sum(np.sin(2*np.pi*hz(m+dt)*k*T+k)/k**1.5 for k in range(1,7))*(.7+.3*smooth(N,.4))
drone=drone/np.abs(drone).max()*env([(0,.0),(1.0,.34),(6,.40),(9,.5),(13.3,.60),(17.75,.5),(17.86,0),(19.33,0),(19.6,.46),(24.7,.45),(28,.38),(32.8,.62),(34.1,.35),(36.9,.32),(44,.34),(45.8,0)]);mu+=np.stack([drone,drone],1)*.9
for t,m,d,g,p in[(3.2,57,3.0,.16,.2),(6.2,53,2.7,.17,-.2),(9.0,50,4.4,.24,0),(9.1,51,4.2,.13,.3),(13.4,49,1.9,.15,-.2),(15.3,50,2.0,.13,.2),
  (19.4,38,2.0,.34,0),(21.3,41,1.8,.32,0),(21.3,57,1.7,.17,.3),(23.0,45,1.7,.32,0),(23.0,60,1.7,.18,-.3),(24.7,46,3.0,.32,0),(24.7,62,1.6,.20,.2),(26.3,65,1.6,.20,-.2),
  (28.0,43,1.7,.26,0),(28.0,58,1.7,.17,.3),(29.7,45,1.6,.28,0),(29.7,61,1.6,.18,-.3),(31.3,46,1.7,.32,0),(31.3,62,.9,.22,.3),(32.1,64,.8,.24,-.3),(32.9,38,1.3,.42,0),(32.9,65,1.25,.27,0),
  (34.25,38,2.6,.34,0),(34.3,53,2.6,.14,-.2),(37.1,38,4.0,.20,0),(40.9,36,2.0,.18,0),(42.8,38,2.0,.20,0)]:put(mu,cello(m,d),t,g,p)
t=28.0;k=0  # ostinato grows with the map
while t<32.85:put(mu,pluck([50,57,53,57,50,58,55,58][k%8]-12*(k%2==0),.9),t,.10+.13*(t-28)/4.9,.35*(-1)**k);t+=.205;k+=1
# the rope theme, the same four notes should return at the end of the film
for t,m,g in[(1.0,62,.20),(1.75,65,.18),(2.5,64,.17),(3.6,57,.20),(37.15,62,.30),(38.05,65,.28),(38.95,64,.28),(40.1,57,.32),(41.5,62,.30),(42.3,65,.28),(43.1,69,.30),(44.0,62,.26)]:put(mu,pluck(m),t,g,.1);put(mu,pluck(m-12),t+.012,g*.4,-.2)
sys.path.insert(0,__file__.rsplit('/',2)[0]+'/film' if '/' in __file__ else '../film')
from strings import section,tanpura
def put2(x,t,g):i=int(t*SR);x=x[:N-i];mu[i:i+len(x)]+=x*g
for t,d,ns,g in[(2.6,6.2,(62,65,69),.13),(9.0,4.3,(62,65,70),.17),(13.4,4.2,(61,64,69),.15),(19.4,1.9,(62,65,69),.20),(21.3,1.7,(65,69,72),.21),(23.0,1.7,(64,69,72),.21),(24.7,3.2,(62,65,70),.20),(28.0,1.7,(62,67,70),.19),(29.7,1.6,(61,64,69),.21),(31.3,1.5,(62,65,70),.25),(32.9,1.3,(62,69,74),.34),(34.3,2.7,(62,65,69),.18),(37.1,3.7,(62,65,69),.20),(40.9,1.9,(60,64,67),.19),(42.8,2.6,(62,65,69),.20)]:
    for m in ns:put2(section(m,d,.7),max(0,t-.25),g)
t=.6;k=0
while t<41.5:
    if not 13.2<t<19.3 and not 29.3<t<31.2:put(mu,tanpura([57,62,62,50][k%4]),t,.075,(-.3,.1,.3,-.1)[k%4])
    t+=.92 if k%4<3 else 1.25;k+=1
MU=wet(mu,HALL,1.1)*mute
import pyloudnorm as pl
M=pl.Meter(SR);L=lambda x:M.integrated_loudness(x)
def to(x,l):return x*10**((l-L(x))/20)
VO=to(VO,-15.0);duck=np.sqrt(bp((VO.mean(1))**2,None,3,1).clip(0));duck=1-.38*np.clip(duck/.08,0,1)
bed=to(street+wind*.6,-34)*duck[:,None];FX=to(FX,-27)*(1-(1-duck)*.7)[:,None];sp=np.clip(np.sqrt(bp((VO.mean(1))**2,None,1.6,1).clip(0))/.07,0,1)[:,None];MU=to(MU,-20.5);mid=np.stack([bp(MU[:,i],900,4200,1) for i in(0,1)],1);MU=(MU-.42*sp*mid)*(1-.40*sp)
mix=VO+bed+FX+MU;mix*=env([(0,0),(.05,1),(44.6,1),(46,0)])[:,None]
mix*=10**((-14.6-L(mix))/20);c=.84;ab=np.abs(mix);mix=np.where(ab>.6,np.sign(mix)*(.6+(c-.6)*np.tanh((ab-.6)/(c-.6))),mix)
sf.write(sys.argv[2],mix,SR,subtype='PCM_24')
for n,x in[('voice',VO),('ambience',bed),('effects',FX),('music',MU),('mix',mix)]:print(f'{n:9s}{L(x):7.1f} LUFS  peak {20*np.log10(np.abs(x).max()):.1f} dB')
i=slice(int(18.0*SR),int(19.25*SR));print('silence',round(20*np.log10(np.sqrt((mix[i]**2).mean())+1e-9),1),'dB rms')
