# mix.py <out.wav>: voice, music and effects, 31 seconds, 48 kHz stereo. Times follow timeline.js.
import sys,subprocess,os,numpy as np,pyloudnorm as pyln
from scipy.signal import butter,sosfiltfilt
OUT=sys.argv[1];SR=48000;N=31*SR;H=os.path.dirname(os.path.abspath(__file__));DIRS=[H+'/sfx/',H+'/../../pyramid_short/film/sfx/',H+'/../../bombay_dhamaka/film/sfx/']
V0,T=.10,1.10;at=lambda v:V0+v/T
def load(n,af='anull'):
    p=next(d+n+'.mp3' for d in DIRS if os.path.exists(d+n+'.mp3'));b=subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def fade(x,a,b):
    x=x.copy();a=min(int(a*SR),len(x));b=min(int(b*SR),len(x))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(bus,x,t,g=1):
    i=int(t*SR);j=max(0,-i);i=max(0,i);n=min(len(x)-j,N-i)
    if n>0:bus[i:i+n]+=x[j:j+n]*g
db=lambda d:10**(d/20);lufs=pyln.Meter(SR).integrated_loudness
vo=np.zeros((N,2));put(vo,fade(load('voice',f'atempo={T}'),0,.05),V0);vo=vo.mean(1,keepdims=True).repeat(2,1);vo=sosfiltfilt(butter(2,75,'high',fs=SR,output='sos'),vo,axis=0);vo*=db(-15.0-lufs(vo))
# music: two big hits must land on the storm and on "चौंका"; whole beats are cut or repeated between them
m=load('music');h=SR//200;e=np.abs(m.mean(1));e=e[:len(e)//h*h].reshape(-1,h).mean(1);q=np.convolve(np.maximum(np.diff(e),0),np.ones(8),'same');pk=lambda a,b:(int(a*200)+np.argmax(q[int(a*200):int(b*200)]))/200
b1,b2=pk(9.7,11.2),pk(20.8,22.6);BT=60/90;t1,t2=at(11.62),at(20.76);k=round(((b2-b1)-(t2-t1))/BT);L=k*BT;A=b2-L-t2
def splice(x,p,q0,z=.04):
    p,q0,z=int(p*SR),int(q0*SR),int(z*SR);w=np.linspace(0,1,z)[:,None];return np.concatenate([x[:p],x[p:p+z]*(1-w)+x[q0:q0+z]*w,x[q0+z:]])
c=b1+4*BT;mu=splice(m,c-.02,c+L-.02);r=b2-L+9*BT;mu=splice(mu,r+4*BT-.02,r-.02)
print('hits',b1,b2,'beats cut',k,'first hit at',round(b1-A,2),'wanted',round(t1,2),'start',round(A,2))
mu=mu[int(A*SR):] if A>0 else np.pad(mu,((int(-A*SR),0),(0,0)));mu=np.pad(mu[:N],((0,max(0,N-len(mu))),(0,0)));mu=fade(mu,.05,.5);mu*=db(-17.5-lufs(mu))
env=np.sqrt(np.convolve(vo[:,0]**2,np.ones(2400)/2400,'same'));on=np.clip(env/db(-34),0,1);g=np.zeros(N);st=480;y=0
for i,v in enumerate(on[::st]):y=v if v>y else y+(v-y)*(1-np.exp(-st/SR/.30));g[i*st:(i+1)*st]=y
mu*=db(-8.5*np.convolve(g,np.ones(2400)/2400,'same'))[:,None]
fx=np.zeros((N,2));C={}
def s(n,t,g,a=0,dur=None,fi=.01,fo=.15,af='anull'):
    if (n,af) not in C:
        y=load(n,af);C[n,af]=y/np.abs(y).max()
    y=C[n,af][int(a*SR):]
    y=y[:int(dur*SR)] if dur else y;put(fx,fade(y,fi,fo),t,db(g))
c=dict(ice=at(2.62),ranger=at(7.04),storm=at(11.62),skull=at(16.54),dna=at(19.86),map=at(21.74),night=at(24.98),dawn=at(28.30))
s('wind',0,-11,0,3.2,.05,.4);s('scrape',c['ice']-.05,-10,0,.7,.02,.2);s('ice',c['ice']+.25,-5);s('boom',at(4.68)-.05,-8);s('water',at(3.2),-13,0,3.2,.2,.4)
s('scrape',c['ranger']-.05,-8,.2,.8,.02,.2);s('wind',c['ranger'],-13,3,4.2,.2,.4);s('boots',c['ranger']+.15,-9,0,2.0,.05,.2);s('thud',at(10.52),-8)
s('boom',c['storm'],-5);s('wind',c['storm'],-7,1,4.5,.1,.3);s('blast',at(13.34),-5,0,1.4,.005,.6);s('whoosh',at(13.34)-.1,-9);s('blast',at(13.34)+.62,-10,0,1.0,.005,.5);s('hail',at(14.45),-8,0,3.9,.15,.4);s('blast',at(14.55)+.35,-11,0,1.0,.005,.5)
s('whoosh',at(19.06)-.32,-9,0,.4);s('thud',at(19.06),0);s('crash',at(19.06),-7,0,.9,.003,.4);s('hail',at(18.35),-15,1,1.4,.1,.4)
s('scrape',c['dna']-.05,-10,0,.7,.02,.2);s('scrape',c['map']-.05,-10,.4,.7,.02,.2);s('click',at(22.24),-9);s('whoosh',at(23.30)-.05,-6);s('boom',at(24.62),-7)
s('night',c['night'],-10,0,3.1,.2,.4);s('match',c['night']+.2,-10,0,.9,.02,.2);s('scrape',c['dawn']-.05,-12,0,.7,.02,.2);s('wind',c['dawn'],-17,2,2.6,.2,.4)
for t in(29.56,30.52,32.24):s('click',at(t)-.02,-6)
s('boom',at(32.24),-6);s('cta',at(32.24)-.02,-8,0,1.4,.01,.4)
fx*=db(-3);y=vo+mu+fx;y*=db(-14.2-lufs(y));y=fade(y,0,.15)
print('voice',round(lufs(vo),1),'music under voice',round(lufs(mu),1),'effects',round(lufs(fx),1),'peak',round(20*np.log10(np.abs(y).max()),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=-2.2dB:level=false:attack=3:release=60','-c:a','pcm_s24le',OUT],input=y.astype(np.float32).tobytes(),check=True)
