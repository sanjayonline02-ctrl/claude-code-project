# mix.py <raw folder> <out.wav>: ElevenLabs voice, music and effects, one minute, 48 kHz stereo
import sys,json,subprocess,os,numpy as np,pyloudnorm as pyln
from scipy.signal import butter,sosfiltfilt
R,OUT=sys.argv[1:3];SR=48000;N=60*SR;HERE=os.path.dirname(os.path.abspath(__file__));SFX=HERE+'/../../bombay_dhamaka/film/sfx/'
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
# --- voice: the main take, then the new ending with like, comment, subscribe
V0,T=.15,1.03;vo=np.zeros((N,2));main=load('voice',f'atempo={T}');cut=int(53.90/T*SR);put(vo,fade(main[:cut],0,.05),V0)
c=load('cta');a,b=int(.03*SR),int(3.38*SR);q=int(.15*SR);x=np.concatenate([fade(c[a:b],.02,.02),fade(c[b+q:int(7.75*SR)],.02,.06)]);import wave
tmp=OUT+'.cta.f32';x.astype(np.float32).tofile(tmp);b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i',tmp,'-af','atempo=1.08','-f','f32le','-'],capture_output=True,check=True).stdout;os.remove(tmp)
x=np.frombuffer(b,np.float32).reshape(-1,2).astype(float);x*=db(lufs(main[:cut])-lufs(x));put(vo,x,52.6-.05/1.08)
vo=vo.mean(1,keepdims=True).repeat(2,1);vo=sosfiltfilt(butter(2,75,'high',fs=SR,output='sos'),vo,axis=0);vo*=db(-15.0-lufs(vo))
# --- music: a repeat of two bars in the second half moves the last hit onto the word "subscribe"
m=load('music');mono=np.abs(m.mean(1));h=SR//200;e=mono[:len(mono)//h*h].reshape(-1,h).mean(1);d=np.maximum(np.diff(e),0);s=d[int(38*200):int(54*200)]
lag=range(int(4.0*200),int(5.4*200));k=max(lag,key=lambda L:np.dot(s[:-L],s[L:])/len(s[:-L]));L=k/200;hit=(50+np.argmax(np.convolve(e,np.ones(20),'same')[50*200:58*200])/200);print('loop',L,'last hit',hit)
A=1.1;z=int(.03*SR);p=int(48.0*SR);l=int(L*SR);w=np.linspace(0,1,z)[:,None];mu=np.concatenate([m[:p],m[p:p+z]*(1-w)+m[p-l:p-l+z]*w,m[p-l+z:]])[int(A*SR):];mu=np.pad(mu[:N],((0,max(0,N-len(mu))),(0,0)));mu=fade(mu,.02,.5);mu*=db(-17.0-lufs(mu))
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
s('wind',0,-9,0,2.3,.02,.4);s('whoosh',1.55,-9);s('boom',3.95,-9);s('tomb',4.0,-13,0,4.9,.2,.3);s('boom',8.80,-6);s('wind',8.85,-15,2,3.0,.1,.3)
s('drag',9.7,-15,1,2.1,.1,.2);t0=11.752
for i in range(9):s('thud',t0+.20+i*.235,-8-(i%3)*2.5,af='asetrate=44100*%s,aresample=48000'%[1,.9,1.1][i%3])
s('thud',16.05,-5);s('thud',16.12,-9,af='asetrate=44100*0.8,aresample=48000');s('boat',17.95,-9,0,2.8,.1,.3);s('paper',20.62,-8);s('drag',23.45,-9,0,4.2,.08,.3);s('pour',25.45,-9)
s('drag',27.65,-13,2,4.9,.1,.3);s('wind',30.3,-15,3,5.4,.2,.4)
for t in(32.50,33.57,34.54):s('whoosh',t-.35,-14)
s('whoosh',35.45,-10);s('boom',35.78,-6);s('tomb',37.8,-19,1,4.0,.3,.4);s('night',43.2,-11,0,2.6,.5,.3);s('crowd',45.7,-9,0,6.9,.15,.4);s('tomb',52.5,-11,2,2.1,.15,.3);s('whoosh',54.05,-10);s('wind',54.4,-16,4,5.5,.3,.6)
for t in(55.23,57.25,59.07):s('click',t,-7)
fx*=db(-3);y=vo+mu+fx;y*=db(-14.3-lufs(y));y=fade(y,0,.12)
print('voice',round(lufs(vo),1),'music under voice',round(lufs(mu),1),'effects',round(lufs(fx),1),'peak',round(20*np.log10(np.abs(y).max()),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=-2.2dB:level=false:attack=3:release=60','-c:a','pcm_s24le',OUT],input=y.astype(np.float32).tobytes(),check=True)
