# mix.py <raw folder> <out.wav>: ElevenLabs voice, music and effects, 59 seconds, 48 kHz stereo
import sys,json,subprocess,os,numpy as np,pyloudnorm as pyln
from scipy.signal import butter,sosfiltfilt
R,OUT=sys.argv[1:3];SR=48000;N=59*SR;HERE=os.path.dirname(os.path.abspath(__file__));SFX=HERE+'/../../pyramid_short/film/sfx/'
def load(p,af='anull'):
    p=p if os.path.exists(p) else R+'/'+p+'.mp3';b=subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def fade(x,a,b):
    x=x.copy();a=min(int(a*SR),len(x));b=min(int(b*SR),len(x))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(bus,x,t,g=1):
    i=int(t*SR);j=0
    if i<0:j=-i;i=0
    n=min(len(x)-j,N-i)
    if n>0:bus[i:i+n]+=x[j:j+n]*g
db=lambda d:10**(d/20);M=pyln.Meter(SR);lufs=M.integrated_loudness
# --- voice, one take
V0,T=.15,1.03;vo=np.zeros((N,2));put(vo,fade(load('voice',f'atempo={T}'),0,.05),V0)
vo=vo.mean(1,keepdims=True).repeat(2,1);vo=sosfiltfilt(butter(2,75,'high',fs=SR,output='sos'),vo,axis=0);vo*=db(-15.0-lufs(vo))
# --- music: its last hit comes at 48 s, so some bars are repeated until that hit sits on the "subscribe" button
HIT=57.1;m=load('music');mono=np.abs(m.mean(1));h=SR//200;e=mono[:len(mono)//h*h].reshape(-1,h).mean(1);d=np.maximum(np.diff(e),0);s=d[int(22*200):int(44*200)]
lag=range(int(8.6*200),int(11*200));k=max(lag,key=lambda L:np.dot(s[:-L],s[L:])/len(s[:-L]));L=k/200;q=np.convolve(d,np.ones(6),'same');hit=47+np.argmax(q[47*200:int(48.9*200)])/200
p0=int(39*200);p=(p0+np.argmax(q[p0:p0+500]))/200;A=hit+L-HIT;print('repeat',L,'from',p,'last hit',hit,'start',A)
z=int(.03*SR);p=int((p-.02)*SR);l=int(L*SR);w=np.linspace(0,1,z)[:,None];mu=np.concatenate([m[:p],m[p:p+z]*(1-w)+m[p-l:p-l+z]*w,m[p-l+z:]])[int(A*SR):];mu=np.pad(mu[:N],((0,max(0,N-len(mu))),(0,0)));mu=fade(mu,.02,.4);mu*=db(-17.0-lufs(mu))
env=np.sqrt(np.convolve(vo[:,0]**2,np.ones(int(.05*SR))/int(.05*SR),'same'));on=np.clip(env/db(-34),0,1);hld=int(.18*SR);g=np.zeros(N);st=480;o=on[::st];y=0
for i,vv in enumerate(o):
    y=vv if vv>y else y+(vv-y)*(1-np.exp(-st/SR/.30));g[i*st:(i+1)*st]=y
g=np.convolve(g,np.ones(2400)/2400,'same');mu*=db(-9.5*g)[:,None]
# --- effects, each on its picture (film seconds)
fx=np.zeros((N,2));C={}
def s(n,t,g,a=0,dur=None,fi=.01,fo=.15,af='anull'):
    if (n,af) not in C:
        y=load(n if n in os.listdir(R) or os.path.exists(R+'/'+n+'.mp3') else SFX+n+'.mp3',af);C[n,af]=y/np.abs(y).max()
    y=C[n,af][int(a*SR):]
    while dur and len(y)<dur*SR:y=np.concatenate([y,C[n,af]])
    y=y[:int(dur*SR)] if dur else y;put(fx,fade(y,fi,fo),t,db(g))
s('vnight',0,-8,0,3.1,.02,.2);s('wind',0,-16,1,3.0,.05,.2)
for t in(3.66,4.58):s('thud',t,-5)
s('vnight',5.1,-15,2,3.2,.1,.2);s('boom',7.75,-9);s('whoosh',8.0,-12);s('boom',9.47,-6);s('straw',9.0,-14,1,1.1);s('field',10.05,-8,0,4.7,.1,.3);s('click',12.64,-12);s('click',13.82,-12)
s('straw',14.55,-9,0,1.8,.05,.2);s('field',14.6,-15,1,1.8);s('straw',16.3,-5,.4,2.2,.05,.25);s('flap',18.5,-3);s('boom',20.72,-10);s('vnight',20.2,-17,3,1.5,.1,.2);s('whoosh',21.55,-8)
s('straw',21.8,-14,2,1.4);s('air',23.35,-9,0,9.1,.2,.5);s('spark',32.95,-13,0,.9,.02,.12);s('thud',33.80,-4);s('air',34.4,-16,1,2.1,.1,.2);s('whoosh',36.2,-11);s('wind',36.5,-12,2,2.3,.1,.3)
s('whoosh',38.45,-8);s('whoosh',39.6,-13);s('wind',40.75,-13,0,2.2,.1,.3);s('tomb',42.6,-10,0,3.0,.2,.3);s('boom',44.72,-7);s('straw',45.55,-13,2,1.2);s('click',45.5,-11)
s('straw',46.85,-9,0,2.4,.05,.2);s('field',46.8,-15,0,2.4);s('click',48.45,-9);s('spark',49.28,-3,0,1.65,.02,.2);s('thud',49.93,-5);s('vnight',50.8,-13,3,1.9,.1,.2);s('whoosh',52.35,-10);s('vnight',52.6,-16,0,6.3,.3,.5)
for t in(53.28,55.34,57.17):s('click',t,-7)
fx*=db(-3);y=vo+mu+fx;y*=db(-14.3-lufs(y));y=fade(y,0,.12)
print('voice',round(lufs(vo),1),'music under voice',round(lufs(mu),1),'effects',round(lufs(fx),1),'peak',round(20*np.log10(np.abs(y).max()),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=-2.2dB:level=false:attack=3:release=60','-c:a','pcm_s24le',OUT],input=y.astype(np.float32).tobytes(),check=True)
