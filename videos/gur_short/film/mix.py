# mix.py <work> <out.wav>: five voices, music cut to the story, effects. 48 kHz stereo. Times are film seconds.
import sys,subprocess,os,json,numpy as np,soundfile as sf,pyloudnorm as pyln
from scipy.signal import butter,sosfiltfilt
W,OUT=sys.argv[1:3];SR=48000;N=int(70.3*SR);H=os.path.dirname(os.path.abspath(__file__));DIRS=[H+'/sfx/',H+'/../../pyramid_short/film/sfx/',H+'/../../bombay_dhamaka/film/sfx/',H+'/../../roopkund_trial/film/sfx/']
LN={l['id']:l for l in json.load(open(H+'/lines.json'))};at=lambda i,v:LN[i]['t']+(v-LN[i]['a'])/LN[i]['T']
def load(n,af='anull'):
    p=next(d+n+'.mp3' for d in DIRS if os.path.exists(d+n+'.mp3'));return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def fade(x,a,b):
    x=x.copy();a=min(int(a*SR),len(x));b=min(int(b*SR),len(x))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(bus,x,t,g=1):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:bus[i:i+n]+=x[:n]*g
db=lambda d:10**(d/20);lufs=pyln.Meter(SR).integrated_loudness
vo=np.zeros((N,2));PAN=dict(san=0,dada=-.16,birju=.14,kaki=.18,muniya=-.04)
for l in LN.values():
    x,_=sf.read(f"{W}/vo_{l['id']}.wav");x=sosfiltfilt(butter(2,85,'high',fs=SR,output='sos'),x);y=np.stack([x,x],1);y*=db(-15.0-lufs(y));p=PAN[l['who']];y*=np.array([1-max(0,p),1+min(0,p)]);put(vo,y,l['t'])
m=load('music');mu=np.zeros((N,2));cut=lambda a,b:m[int(a*SR):int(b*SR)]
put(mu,fade(cut(.54,24.95),.02,.5),0);put(mu,fade(cut(39.25,41.95),.15,.3),24.35,db(8))       # groove, then the sleepy flute
put(mu,fade(cut(29.98,37.35),.01,.25),26.97);put(mu,fade(cut(43.6,46.02),.02,.02),34.73,db(5))   # panic, then the idea
B=.575;c=50.12;L=16*B;z=int(.03*SR);w=np.linspace(0,1,z)[:,None];a=cut(46.0,c+L);b=cut(c,72);cel=np.concatenate([a[:-z],a[-z:]*(1-w)+b[:z]*w,b[z:]]);put(mu,fade(cel,.02,.05),37.13)
mu*=db(-17.0-lufs(mu))
env=np.sqrt(np.convolve(vo.mean(1)**2,np.ones(2400)/2400,'same'));on=np.clip(env/db(-34),0,1);g=np.zeros(N);st=480;y=0
for i,v in enumerate(on[::st]):y=v if v>y else y+(v-y)*(1-np.exp(-st/SR/.30));g[i*st:(i+1)*st]=y
mu*=db(-9*np.convolve(g,np.ones(2400)/2400,'same'))[:,None]
fx=np.zeros((N,2));C={}
def s(n,t,g,a=0,dur=None,fi=.01,fo=.15,af='anull'):
    if (n,af) not in C:q=load(n,af);C[n,af]=q/np.abs(q).max()
    q=C[n,af][int(a*SR):];q=q[:int(dur*SR)] if dur else q;put(fx,fade(q,fi,fo),t,db(g))
def bed(n,a,b,g):
    q=load(n);q/=np.abs(q).max();L=len(q)-SR//2;t=a
    while t<b:s(n,t,g,0,min(len(q)/SR,b-t+.3),.25,.35);t+=L/SR
bed('village',3.5,24.4,-17);bed('village',50.0,57.0,-19);bed('village',62.7,70.0,-19);bed('boil',3.5,10.2,-19);bed('boil',10.3,34.1,-17);bed('boil',50.0,57.9,-18)
s('thud',.14,-3);s('whoosh',0,-14,0,.3);s('click',at('hook',1.86),-8);s('whoosh',3.42,-13);s('water',8.0,-13,0,1.6,.1,.4);s('whoosh',10.35,-13);s('drag',10.35,-14,0,.5,.02,.2)
s('whoosh',at('okra',1.1),-9);s('plop',12.0,-3);s('water',12.15,-11,0,1.3,.02,.6);s('whoosh',14.22,-12);s('boil',14.4,-9,0,2.4,.2,.4,'highpass=f=1200');s('scrape',15.6,-14,0,1.0,.05,.3);s('whoosh',16.75,-14)
s('snore',24.4,-3,0,2.55,.05,.2);s('whoosh',26.85,-7);s('crash',26.97,-12,0,.7,.003,.4);s('thud',at('wake',5.36),-6);s('water',at('wake',7.1),-11,0,1.6,.05,.4,'asetrate=33600,aresample=48000');s('boom',30.93,-8)
s('idea',34.28,-2);s('pour',37.2,-8,0,.95,.05,.2);s('scrape',38.95,-11,0,.4,.02,.1);s('thud',39.15,-4);s('idea',39.2,-9);s('bite',39.74,-2);s('idea',at('taste',15.05),-12);s('whoosh',42.66,-14);s('whoosh',45.56,-13)
s('boom',at('name',11.86),-5);s('idea',at('name',11.86),-7);s('crowd',at('name',11.9),-13,0,2.0,.1,.6)
s('whoosh',49.95,-14);s('click',at('tell',5.2),-10);s('click',at('tell',7.1),-8);s('whoosh',at('tell',8.6),-13);s('plop',at('tell',10.4),-10);s('whoosh',at('tell',11.95),-13);s('boil',at('tell',12.02),-10,0,1.0,.05,.3,'highpass=f=1200');s('pour',at('tell',14.32),-10,0,.6,.03,.2);s('thud',at('tell',14.95),-9);s('thud',at('tell',15.12),-9);s('thud',at('tell',15.27),-7);s('whoosh',at('tell',15.4),-13);s('boom',at('tell',17.8),-9)
s('whoosh',62.68,-13);s('click',at('cta',20.76),-10);s('click',at('cta',21.62),-10)
for v in(22.08,23.14,25.28):s('click',at('cta',v)-.03,-5)
s('cta',at('cta',25.28)-.02,-8,0,1.4,.01,.4)
fx*=db(-3);y=vo+mu+fx;y*=db(-14.2-lufs(y));y=fade(y,0,.25)
print('voice',round(lufs(vo),1),'music',round(lufs(mu),1),'effects',round(lufs(fx),1),'peak',round(20*np.log10(np.abs(y).max()),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=-2.2dB:level=false:attack=3:release=60','-c:a','pcm_s24le',OUT],input=y.astype(np.float32).tobytes(),check=True)
