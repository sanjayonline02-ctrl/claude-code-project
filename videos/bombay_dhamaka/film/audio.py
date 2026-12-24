"""Whole soundtrack of the 1944 film. The voice and the sounds in sfx/ come from ElevenLabs; the music and the small sounds are made here.
usage: audio.py <voice dir> <timeline.json> <out.wav>"""
import sys,json,numpy as np,soundfile as sf
VD,TJ,OUT=sys.argv[1:4]
from engine import *
from strings import section,tanpura
T=json.load(open(TJ));assert T['tempo']==TEMPO
INS={int(k):v for k,v in T['ins'].items()};LEN={int(k):v for k,v in T['len'].items()};GAP={int(k):v for k,v in T['gap'].items()}
ST={};q=T['start']
for n in range(1,11):ST[n]=q;q+=LEN[n]/TEMPO+sum(b for _,b in INS.get(n,[]))+GAP.get(n,0)
at=lambda n,x:ST[n]+x/TEMPO+sum(d for p,d in INS.get(n,[]) if x>p)
VEND=at(10,LEN[10]);DUR=round((VEND+T['tail'])*24)/24;N=int(SR*DUR);B1=at(6,83.92)+1.35;B2=at(7,26.35);TITLE=at(2,54.2)+.7
Z=lambda:np.zeros((N,2),np.float32)
def put(buf,x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=len(buf):return
    if i<0:x=x[-i:];i=0
    x=x[:len(buf)-i];a=(pan+1)*np.pi/4;s=np.array([np.cos(a),np.sin(a)])*1.414*g
    if x.ndim==1:buf[i:i+len(x)]+=(x[:,None]*s).astype(np.float32)
    else:buf[i:i+len(x)]+=(x*s).astype(np.float32)
# ---------- voice: a little quicker than spoken, with pauses only where the recording is silent
VO=Z()
for n in range(1,11):
    x=load(f'{VD}/s{n:02d}.mp3');cuts=[0]+[int(p/TEMPO*SR) for p,_ in INS.get(n,[])]+[len(x)];off=0
    for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
        put(VO,fade(x[a:b],.004 if i==0 else .012),ST[n]+a/SR+off,.7071)
        if i<len(cuts)-2:off+=INS[n][i][1];print('pause s%02d %.2f level %.1f dB'%(n,INS[n][i][0],20*np.log10(rms(x[b-1500:b+1500])+1e-9)))
v=VO[:,0].astype(float);v=bp(v,70,None);e=np.sqrt(bp(v**2,None,12,1).clip(1e-9));v*=np.minimum(1,(.10/e)**.35);v+=.18*bp(v,3000,9000,1);v/=np.abs(v).max();VO=wet(v*.8,STREET,.06);del v,e
# ---------- ambience
def seaf(L):return bp(noise(L),90,900)*(.25+.75*smooth(L,.28)**2)+bp(noise(L),1200,5000)*.16*smooth(L,.28)**3
def hosef(L):return bp(noise(L),700,6500)*(.7+.3*smooth(L,3))+bp(noise(L),150,700)*.5
def gullf(L):
    o=np.zeros(L)
    for _ in range(9):
        i=R.integers(0,L-3*SR)
        for k in range(R.integers(2,5)):n=int(.34*SR);t=np.arange(n)/n;f=(1500+700*np.sin(np.pi*t**.7))*(1+.05*np.sin(2*np.pi*26*t));o[i:i+n]+=(np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*t)*.5;i+=int(.42*SR)
    return bp(o,900,6000)
def motorf(L):t=np.arange(L)/SR;p=(np.cumsum(27*(1+.03*smooth(L,3)))/SR)%1;return bp(2*p-1,50,900)*(.8+.2*np.sin(2*np.pi*13.5*t))+bp(noise(L),200,1800)*.12
def pressf(L):
    o=bp(noise(L),70,500)*.4;t=0
    while t<L/SR-.4:
        for d,g in((0,1),(.11,.5),(.22,.8),(.33,.5)):n=int(.09*SR);q=np.arange(n)/SR;i=int((t+d)*SR);o[i:i+n]+=(bp(noise(n),400,4000)*np.exp(-q*60)+np.sin(2*np.pi*110*q)*np.exp(-q*40))*g
        t+=.44
    return o
A={'crowd':loop(lambda L:voices(L,40,95,230,5.5,.5)),'panic':loop(lambda L:voices(L,46,180,420,3.2,.10,(600,900),(1100,1700),3400)),'wind':loop(lambda L:np.stack([bp(noise(L),90,620)*(.35+.65*smooth(L,.45)) for _ in(0,1)],1)),
 'fire':loop(st(fire)),'night':loop(st(night)),'birds':loop(st(birds)),'water':loop(st(waterf)),'sea':loop(st(seaf)),'hose':loop(st(hosef)),'gulls':loop(st(gullf)),'motor':loop(st(motorf)),'press':loop(st(pressf)),'hush':loop(lambda L:voices(L,9,100,210,6.5,.3,(500,800),(1400,2200),4200)),'room':loop(st(lambda L:bp(noise(L),50,240)))}
# ---------- recorded-style effects (sfx/*.mp3), each brought to the level of the made sound it replaces
import os
SD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx')
def smp(name):
    x=load(f'{SD}/{name}.mp3',1.0);x=(x if x.ndim==1 else x.mean(1)).astype(float);i=int(np.argmax(np.abs(x)>.08*np.abs(x).max()));return x[max(0,i-220):]
S={k:smp(k) for k in('blast','glass','crash','debris','horn','firebell','groan','falling','steam','paper','toll','match','radio')}
def loud(x):
    y=bp(x if x.ndim==1 else x.mean(1),120,9000);w=SR//10;e=np.array([rms(y[i:i+w]) for i in range(0,max(1,len(y)-w),w)]);return np.sqrt(np.mean(np.sort(e)[-max(1,len(e)//3):]**2))+1e-9
def like(x,ref):return x*(loud(ref)/loud(x))
def speed(x,k):n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)
def cut(x,d,fo=.35):
    n=min(len(x),int(d*SR));x=x[:n].copy();f=min(n,int(fo*SR));x[-f:]*=np.linspace(1,0,f)**1.5;return x
def ring(x,f=.5):f=int(f*SR);w=np.linspace(0,1,f)**.5;y=x[:-f].copy();y[:f]=y[:f]*w+x[-f:]*w[::-1];return y
for k in('fire','sea','crowd','panic','hose','gulls','motor','press','wind','water'):
    x=load(f'{SD}/{k}.mp3',1.0);x=ring((x if x.ndim==1 else x.mean(1)).astype(float));x*=loud(A[k])/loud(x);p=int(.011*SR);A[k]=np.stack([x,.72*x+.28*np.roll(x,p)],1).astype(np.float32)
AM=Z()
def bed(name,a,b,g,fi=.3,fo=.3):
    a-=fi/2;b=min(b+fo/2,DUR);n=int((b-a)*SR);x=np.take(A[name],np.arange(n)+R.integers(0,Ln),axis=0,mode='wrap')*g;f,h=int(fi*SR),int(fo*SR);w=np.ones(n);w[:f]=np.linspace(0,1,f);w[-h:]*=np.linspace(1,0,h);k=int(a*SR)
    if k<0:x,w=x[-k:],w[-k:];k=0
    m=min(len(w),N-k);AM[k:k+m]+=(x[:m]*w[:m,None]).astype(np.float32)
s=at
bed('room',0,s(1,12.85),.5,.8);bed('birds',0,s(1,10.3),.2,.8);bed('crowd',s(1,3),s(1,5.55),.55);bed('crowd',s(1,13.75),s(1,16.75),.5);bed('panic',s(1,13.9),s(1,16.75),.25);bed('wind',s(1,20),s(1,34.3),.35,1);bed('fire',s(1,34.35),s(1,38.4),.7);bed('panic',s(1,34.35),s(1,38.4),.35);bed('wind',s(1,38.4),s(2,0),.35)
bed('wind',s(2,0),s(2,11.8),.4);bed('sea',s(2,4),s(2,8.3),.5);bed('gulls',s(2,3.8),s(2,8.3),.35);bed('birds',s(2,13.6),s(2,15.2),.35);bed('panic',s(2,16.5),s(2,20.8),.8);bed('crowd',s(2,16.5),s(2,24),.4);bed('fire',s(2,31.4),s(2,34.7),.8);bed('hose',s(2,36.7),s(2,39.4),.45);bed('room',s(2,39.45),s(2,48.5),.6);bed('sea',s(2,48.4),s(3,-.6),.5);bed('fire',s(2,48.4),s(3,-.6),.6)
bed('sea',s(3,-.6),s(3,7),.8,.8);bed('wind',s(3,-.6),s(3,7),.3);bed('room',s(3,11),s(3,30),.5);bed('sea',s(3,32),s(3,35),.6);bed('gulls',s(3,32),s(3,35),.4);bed('fire',s(3,38.8),s(3,47.5),.3,1);bed('sea',s(3,48.2),s(3,52),.5);bed('gulls',s(3,48.2),s(3,52),.3);bed('room',s(3,55),s(3,58.5),.6);bed('sea',s(3,61.8),s(4,0),.5);bed('crowd',s(3,61.8),s(3,67.5),.35)
bed('sea',s(4,0),s(4,24),.45);bed('gulls',s(4,0),s(4,24),.4);bed('crowd',s(4,13.4),s(4,23.5),.55);bed('sea',s(4,24.4),s(4,51),.4);bed('gulls',s(4,24.4),s(4,46),.25);bed('crowd',s(4,24.4),s(4,28),.5);bed('crowd',s(4,43),s(4,50),.45);bed('fire',s(4,50.5),s(4,62.5),.6,1.2);bed('wind',s(4,64),s(5,0),.45)
bed('birds',s(5,-.4),s(5,2.3),.2);bed('room',s(5,2.3),s(5,7),.5);bed('sea',s(5,7),s(5,10.4),.3);bed('crowd',s(5,7),s(5,10.4),.4);bed('room',s(5,10.5),s(5,17.4),.5);bed('room',s(5,19.3),s(5,33.5),.6);bed('motor',s(5,33.6),s(5,39.2),.8);bed('crowd',s(5,37),s(5,39.2),.3)
bed('hose',s(5,42.3),s(5,64.9),.55,.8);bed('fire',s(5,42.3),s(5,64.9),.35,.8);bed('crowd',s(5,42.3),s(5,50),.25)
bed('wind',s(6,-.5),s(6,45),.35);bed('fire',s(6,-.5),s(6,20.3),.35);bed('hose',s(6,13.5),s(6,20.3),.4);bed('water',s(6,21.5),s(6,29),.9);bed('fire',s(6,29),s(6,33),.35);bed('crowd',s(6,33),s(6,43.4),.7);bed('hose',s(6,46.9),s(6,49),.6);bed('fire',s(6,49),s(6,54.5),.9);bed('fire',s(6,56.8),s(6,79.6),1.1,.1);bed('panic',s(6,63),s(6,66.6),.6);bed('hose',s(6,66.6),s(6,72),.55);bed('wind',s(6,72),s(6,79.6),.4)
bed('fire',B1+3.4,s(7,5.6),.9,1.5);bed('wind',s(7,5.6),s(7,9.4),.4);bed('panic',s(7,11.5),s(7,20.5),1.0);bed('fire',s(7,14.9),s(7,22.6),1.0);bed('fire',B2+2.6,s(7,34.6),1.1,1.2);bed('wind',s(7,34.75),s(7,39.6),.5);bed('fire',s(7,39.7),s(7,45.8),.8);bed('panic',s(7,39.7),s(7,45.8),.4);bed('wind',s(7,45.9),s(7,51.2),.18,1,.3);bed('wind',s(7,53.3),s(7,71),.45,1.2);bed('hush',s(7,54.5),s(7,62),.45);bed('fire',s(7,58.6),s(7,71),.4)
bed('press',s(8,-1),s(8,5.1),.9,.4);bed('room',s(8,5.2),s(8,20),.5);bed('sea',s(8,30),s(8,34),.6);bed('gulls',s(8,30),s(8,34),.3);bed('room',s(8,34),s(8,47.3),.55);bed('fire',s(8,52.8),s(8,54.6),.6);bed('hush',s(8,59.5),s(8,62),.5);bed('fire',s(8,59.5),s(8,68),.5);bed('crowd',s(8,68),s(9,-1),.45);bed('wind',s(8,68),s(9,-1),.4)
bed('wind',s(9,-1),s(9,15.2),.35);bed('fire',s(9,15.3),s(9,22.5),.8);bed('panic',s(9,15.3),s(9,22.5),.3);bed('room',s(9,22.6),s(9,37.9),.45);bed('birds',s(9,24.4),s(9,37.9),.12);bed('sea',s(9,38),s(9,59.6),.7);bed('gulls',s(9,38),s(9,59.6),.35);bed('motor',s(9,41.3),s(9,45.3),.4);bed('wind',s(9,59.9),s(9,67),.3);bed('hose',s(9,67.1),s(9,70.9),.4);bed('night',s(9,71),s(10,-1.2),.18,1);bed('wind',s(10,-1.2),s(10,9.3),.25);bed('sea',s(10,9.35),DUR-.5,.75,.8,3);bed('gulls',s(10,9.35),DUR-3,.3,1,2)
# ---------- effects
FX=Z();P=lambda x,t,g=1,p=0:put(FX,x,t,g,p)
def feet(t0,t1,men,g,cyc=1.0,j=.09):
    t=t0
    while t<t1:
        for _ in range(men):P(STEP[R.integers(40)],max(0,t+R.normal(0,j)),g*R.uniform(.35,1),R.uniform(-.8,.8))
        t+=cyc/2
STEP=[step(R.uniform(.2,1)) for _ in range(40)]
def tick(f=2300,h=1):n=int(.07*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)*np.exp(-t*150)+.7*np.sin(2*np.pi*f*1.61*t)*np.exp(-t*220)+bp(noise(n),1500,7000)*np.exp(-t*420)*.8+.5*np.sin(2*np.pi*310*t)*np.exp(-t*90))*h
TK=[tick(2250),tick(1900)]
def clock(a,b,g,g2=None,ph=0):
    t=np.ceil(a)+ph;k=0
    while t<b:u=(t-a)/(b-a);P(TK[k%2],t,g+((g2 if g2 is not None else g)-g)*u,.1*(-1)**k);t+=1;k+=1
def rattle(d,g0=1):
    n=int((d+.2)*SR);o=np.zeros(n);t=0
    while t<d:
        m=int(.12*SR);q=np.arange(m)/SR;f=R.choice([2650,3120,3900,4700])*R.uniform(.98,1.02);i=int(t*SR);k=min(m,n-i);o[i:i+k]+=((np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*1.47*q))*np.exp(-q*55))[:k]*R.uniform(.3,1)*min(1,t/d*1.6+.25);t+=R.uniform(.035,.075)
    return o*g0
def rumble(d,up=1):n=int(d*SR);t=np.arange(n)/n;return bp(noise(n),24,110)*3*(t**1.3 if up else (1-t)**1.2)+bp(noise(n),110,300)*.4*(t**1.6 if up else (1-t)**2)
def falling(d):n=int(d*SR);t=np.arange(n)/n;f=1750*(1-t)**.8+420;return (np.sin(2*np.pi*np.cumsum(f)/SR)*.55+bp(noise(n),500,3800)*.5)*(.08+.92*t**1.6)*np.clip((1-t)/.02,0,1)
def debris(d,m,lo=300,hi=2600):
    n=int((d+.5)*SR);o=np.zeros(n)
    for _ in range(m):
        k=int(R.uniform(.04,.2)*SR);q=np.arange(k)/SR;i=int(d*R.beta(1.1,3)*SR);o[i:i+k]+=(bp(noise(k),lo*R.uniform(.8,2),hi*R.uniform(.8,2))*np.exp(-q*R.uniform(25,70))+.5*np.sin(2*np.pi*R.uniform(90,260)*q)*np.exp(-q*40))*R.uniform(.1,1)**2
    return o
def blast(d=9,big=1):
    """the light comes first; this is the sound that arrives after it"""
    n=int(d*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*(27*t+5.5*(1-np.exp(-t*9))))*np.exp(-t*.75)*1.7+bp(noise(n),22,160)*4.2*np.exp(-t*.55)*(.75+.5*smooth(n,9))+bp(noise(n),160,900)*1.5*np.exp(-t*1.25)*(.6+.8*smooth(n,16))+bp(noise(n),900,7000)*np.exp(-t*7)*1.3
    return np.tanh(x*1.7*big)*np.clip((d-t)/1.5,0,1)
def ringing(d):n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*3150*t)+.5*np.sin(2*np.pi*3171*t)+.35*np.sin(2*np.pi*4720*t))*np.clip(t/.25,0,1)*np.clip((d-t)/(d*.75),0,1)**1.5
def glass(m=60,d=1.3):
    n=int((d+.6)*SR);o=np.zeros(n);o[:int(.05*SR)]+=bp(noise(int(.05*SR)),1800,9000)*1.2
    for _ in range(m):k=int(.35*SR);q=np.arange(k)/SR;f=R.uniform(2300,7800);i=int(d*R.beta(1,2.6)*SR);k=min(k,n-i);o[i:i+k]+=((np.sin(2*np.pi*f*q)+.6*np.sin(2*np.pi*f*1.38*q))*np.exp(-q*R.uniform(18,60)))[:k]*R.uniform(.05,.6)
    return o
def horn(d,fs=(82,110,138.6)):
    n=int((d+.8)*SR);t=np.arange(n)/SR;e=np.clip(t/.25,0,1)*np.clip((d+.7-t)/.7,0,1);x=np.zeros(n)
    for f in fs:p=np.cumsum(f*(1+.002*np.sin(2*np.pi*4*t)))/SR;x+=sum(np.sin(2*np.pi*k*p+k)/k**.9 for k in range(1,9))
    return bp(x,60,1300)*e/6
def shimmer(root=74,d=3.2):n=int(d*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*hz(root+m)*t)*np.exp(-np.clip(t-i*.07,0,None)*1.6)*(t>i*.07)*np.clip((t-i*.07)/.01,0,1)/(1+i*.4) for i,m in enumerate((0,7,12,19,24)))/3
def line_tone(d):n=int(d*SR);t=np.arange(n)/SR;return bp(np.sign(np.sin(2*np.pi*400*t)),300,2600)*(np.sin(2*np.pi*16.7*t)>0)*np.clip(t/.02,0,1)*np.clip((d-t)/.02,0,1)
def handbell(d,f=1180,r=11.0):
    n=int((d+.9)*SR);o=np.zeros(n);u=0.;m=int(.8*SR);q=np.arange(m)/SR;h=sum(np.sin(2*np.pi*f*k*q)*np.exp(-q*z)*g for k,z,g in((1,5,.6),(1.51,8,.35),(2.36,12,.3),(3.4,20,.2)))
    while u<d:i=int(u*SR);k=min(m,n-i);o[i:i+k]+=h[:k]*R.uniform(.6,1);u+=1/r*R.uniform(.92,1.08)
    return o/3
def static(d,f0=600,f1=2600):n=int(d*SR);t=np.arange(n)/n;f=np.interp(smooth(n,2.6),[0,1],[f0,f1]);return bp(noise(n),500,5200)*.45*(.6+.4*smooth(n,8))+np.sin(2*np.pi*np.cumsum(f)/SR)*.20*(.4+.6*smooth(n,5))
def sizzle(d):n=int(d*SR);t=np.arange(n)/n;c=np.zeros(n);i=R.integers(0,n,int(d*60));c[i]=R.uniform(.1,1,len(i))**2;return (bp(noise(n),2600,9500)*.35+bp(c,1500,9000)*3)*np.sin(np.pi*t)**.5
def heart(d=.7):n=int(d*SR);t=np.arange(n)/SR;f=lambda a:np.sin(2*np.pi*46*np.clip(t-a,0,None))*np.exp(-np.clip(t-a,0,None)*16)*(t>=a);return f(0)+.7*f(.24)
def riser(d):n=int(d*SR);t=np.arange(n)/n;return (bp(noise(n),300,2500)*.4+bp(noise(n),2500,9000)*.35*t)*t**2.4+np.sin(2*np.pi*np.cumsum(60+130*t**2)/SR)*.5*t**2
def pop(t):P(thud(420),t,.5);P(bell(1318.5,1.0),t+.03,.14)
# the same calls as before, now with the recorded-style sounds
_blast,_glass,_fall,_debris,_horn,_hand,_static,_groan,_paper,_bell,_feet=blast,glass,falling,debris,horn,handbell,static,groan,paper,bell,feet
def lay(a,b):n=max(len(a),len(b));o=np.zeros(n);o[:len(a)]+=a;o[:len(b)]+=b;return o
def blast(d=9,big=1):r=_blast(d,big);return lay(.95*like(cut(S['blast'],d,1.5),r),.62*r)
def glass(m=60,d=1.3):return like(speed(S['glass'],R.uniform(.88,1.06)),_glass(m,d))
def falling(d):
    r=_fall(d);n=len(r);x=speed(S['falling'],len(S['falling'])/n if d>2 else 1.0)[:n];x=np.pad(x,(0,n-len(x)));t=np.arange(n)/n;return lay(like(x*(.15+.85*t**1.2)*np.clip((1-t)/.02,0,1),r)*.9,.35*r)
def debris(d,m,lo=300,hi=2600):r=_debris(d,m,lo,hi);return r if m<60 else lay(like(cut(speed(S['debris'],R.uniform(.92,1.08)),d+.5),r),.3*r)
def horn(d,fs=(82,110,138.6)):r=_horn(d,fs);return r if fs[0]>200 else like(speed(S['horn'],fs[0]/92*min(1.15,2.2/d)),r)
def handbell(d,f=1180,r=11.0):z=_hand(d,f,r);x=S['firebell'];return like(cut(np.concatenate([x[:int(4.4*SR)]]*2) if d>4.4 else x,d+.4,.5),z)
def static(d,f0=600,f1=2600):r=_static(d,f0,f1);x=ring(S['radio'][:int(5.4*SR)],.3);return like(cut(np.concatenate([x]*(int(d*SR)//len(x)+1)),d,.15),r)
def groan(d,f):return like(cut(speed(S['groan'],(f/46)**.5),d+.8,.8),_groan(d,f))
def paper(d):x=S['paper'];return like(cut(x[int(.95*SR):] if d<.5 else x[int(.55*SR):],max(d,.45),.12),_paper(d))
def bell(f,d):r=_bell(f,d);return lay(like(S['toll'],r),.35*r) if f==196 else r
BT=ring(load(f'{SD}/boots.mp3',1.0).reshape(-1,1).mean(1) if load(f'{SD}/boots.mp3',1.0).ndim==1 else load(f'{SD}/boots.mp3',1.0).mean(1));BT=BT/loud(BT)
def feet(t0,t1,men,g,cyc=1.0,j=.09):
    if men<6:return _feet(t0,t1,men,g,cyc,j)
    _feet(t0,t1,men,g*.6,cyc,j);n=int((t1-t0)*SR)
    for p in(-.5,.5):x=np.take(BT,np.arange(n)+R.integers(0,len(BT)),mode='wrap')*np.clip(np.minimum(np.arange(n),n-np.arange(n))/(.25*SR),0,1);P(x*loud(STEP[0])*.8,max(0,t0),g,p)
# 1. the falling gold
P(like(S['crash'],debris(2.4,170)),s(1,18.05),1.15)
for n_,x_ in((5,45.6),(5,51.3),(6,52.2)):P(like(S['steam'],hiss(2.4)),s(n_,x_),.45)
for x_ in(47.6,53.8):P(like(S['match'],sizzle(1.6)),s(8,x_),.9)
clock(.3,s(1,10.3),.16);P(rumble(2.4),s(1,10.6),.55);P(rattle(2.3),s(1,10.7),.34,.1);P(boom(34,3.4),s(1,12.7),.95);P(debris(1.4,40),s(1,13.2),.35);w1=s(1,18.05);P(falling(w1-s(1,13.8)),s(1,13.8),.62,.35);P(cannon(),w1-.02,1.15);P(boom(40,3),w1,1.0);P(debris(2.4,170),w1+.03,1.0,-.1);P(debris(2.6,60,900,4000),w1+.6,.35,.3);P(thud(120),w1+.33,.9,.3);P(ping(620),w1+.34,.55,.3)
P(rumble(2.2,0),s(1,20)+.2,.3);[P(thud(R.uniform(300,700)),s(1,20)+R.uniform(.3,3.4),.10,R.uniform(-.7,.7)) for _ in range(9)];P(shimmer(74),s(1,21.8)-.35,.26);P(shimmer(78,3.6),s(1,27.4),.42);P(whoosh(1.6),s(1,31.7)-.9,.35);P(boom(44,2.4),s(1,31.9),.7);P(shimmer(86,3),s(1,33.0),.20)
for i in range(6):P(falling(1.3),s(1,34.3)+i*.5,.20,R.uniform(-.8,.8));P(boom(R.uniform(38,60),1.6),s(1,34.3)+1.3+i*.5,.42,R.uniform(-.7,.7))
P(riser(2.2),s(2,0)-2.35,.5)
# 2. the big question
P(boom(38,3.2),s(2,0)-.12,.75);P(horn(2.0),s(2,5.4),.42,-.2);P(blast(4.2),s(2,8.55)+.35,.85);P(whoosh(1.8),s(2,10.9),.5)
for i in range(4):P(bell(98,1.6),s(2,11.9)+i*.5,.16,-.3+.2*i)
n_=int(1.5*SR);P(bp(noise(n_),1500,5200)*np.abs(np.sin(np.arange(n_)/SR*2*np.pi*3.2))**2*.8,s(2,15.3),.28);P(boom(36,2),s(2,15.6),.4);feet(s(2,16.6),s(2,23.5),9,.26,.62)
P(whoosh(1.2),s(2,24.6)-.9,.5);P(boom(44,2.2),s(2,24.7),.7)
for x in(27.5,28.45,29.15):P(thud(80),s(2,x)-.02,.7);P(boom(52,1.2),s(2,x)-.02,.4)
P(shimmer(78,2.4),s(2,29.2),.32);clock(s(2,34.7),s(2,36.7),.34);P(hiss(2.2),s(2,36.8),.22);P(line_tone(1.9),s(2,39.6),.07);P(line_tone(1.5),s(2,42.7),.05);P(heart(),s(2,44.2),.5);P(heart(),s(2,45.1),.55);P(heart(),s(2,46.0),.6);P(riser(2.6),TITLE-2.6,.6);P(boom(32,4.4),TITLE,1.0);P(cannon(),TITLE,.45);P(bell(146.8,7),TITLE,.4)
# 3. what the ship carried
P(horn(1.8,(92,116,147)),s(3,1.0),.30,-.3);P(whoosh(1.4),s(3,7.0)-.8,.4)
for i,x in enumerate((13.7,16.4,20.1)):P(whoosh(.9),s(3,x)-.6,.4);P(thud(70),s(3,x),.8);P(boom(50,1.6),s(3,x),.45)
P(creak(.9,18,30,1.0),s(3,23.1),.3);P(shimmer(74,2.6),s(3,23.7),.35);[P(ping(R.uniform(900,1300)),s(3,26.6)+i*.16,.13,-.5+i*.07) for i in range(16)];P(shimmer(81,2.6),s(3,27.0),.25);P(whoosh(1.3),s(3,30.3)-.5,.4);P(creak(1.7,12,26,.7),s(3,32.6),.4);P(thud(90),s(3,34.6),.7);[P(ping(R.uniform(300,460)),s(3,37.1)+i*.22,.28,-.4+.2*i) for i in range(4)];P(sizzle(2.6),s(3,39.4),.30)
P(whoosh(1.1),s(3,43.7),.5);P(thud(65),s(3,44.6),.9);P(thud(60),s(3,46.6),.9);P(boom(30,3.4),s(3,47.5)+.08,.95);P(horn(1.2),s(3,52.0),.22,.3);P(paper(.7),s(3,54.0)-.2,.45);P(groan(2.4,48),s(3,58.4),.4);P(boom(38,2.2),s(3,61.4),.6);feet(s(3,62),s(3,67),7,.25,1.0);P(groan(3,44),s(3,67.6),.5);P(boom(34,2.6),s(3,70.0),.6)
# 4. the first smoke
P(horn(2.0),s(4,.1),.42);feet(s(4,1.5),s(4,5.2),7,.25);n_=int(.5*SR)
for i in range(15):P(bp(noise(n_),180,1500)*np.sin(np.pi*np.arange(n_)/n_)**2,s(4,5.3)+i*.52,.30*R.uniform(.5,1),R.uniform(-.3,.5))
P(whoosh(.8),s(4,13.3)-.5,.5);P(boom(38,2.4),s(4,13.5),.75);feet(s(4,17),s(4,23.4),14,.32,.95);P(whoosh(1.2),s(4,24.4)-.8,.4);feet(s(4,28),s(4,31),2,.2)
for x in(31.8,38.7,62.9):P(bell(392,3),s(4,x),.28);clock(s(4,x),s(4,x)+2.4,.5)
P(hiss(2.6),s(4,33.4),.16,-.2);P(riser(1.6),s(4,38.5)-1.5,.25);feet(s(4,44),s(4,50.5),16,.36,.8);P(creak(1.2,14,26,.9),s(4,46.5),.25);P(thud(75),s(4,51.4),.6);P(riser(2),s(4,53.8)-1.9,.35);P(boom(40,2.4),s(4,53.9),.65);P(sizzle(3.4),s(4,54),.3);P(whoosh(1),s(4,59.4)-.7,.45);P(boom(34,3),s(4,59.6),.85)
clock(s(4,64.6),s(5,-.4),.34,.42);P(boom(36,3),s(4,68.83)+.12,.7);[P(heart(),s(4,64.6)+i,.4) for i in range(5)]
# 5. one word
P(whoosh(1),s(5,2.2)-.5,.3);feet(s(5,7),s(5,10.4),1,1.0,.52,.01);[P(thud(R.uniform(150,190)),s(5,7.2)+i*.26,.30,-.5+.09*i) for i in range(11)]
P(thud(300),s(5,10.8),.35);[P(clop(900),s(5,11.0)+i*.055,.10) for i in range(9)];P(line_tone(1.7),s(5,11.9),.10);P(thud(130),s(5,13.4),.4)
G=s(5,14.25)+2.62;P(whoosh(.5),G-.42,.5);P(glass(),G,.75);P(thud(200),G,.8);P(handbell(max(.5,s(5,19.2)-s(5,17.5))+.5),s(5,17.5),.42,.1);P(static(1.0),s(5,19.3),.07);P(thud(260),s(5,22.4),.3)
P(boom(42,2.6),s(5,24.1),.75);P(line_tone(1.2),s(5,26.3),.05);clock(s(5,24.5),s(5,30.6),.42);[P(heart(),s(5,24.6)+i*.95,.45) for i in range(6)];P(cannon(),s(5,30.85),.55);P(boom(30,3.6),s(5,30.85),1.0)
P(handbell(4.6,1320,9),s(5,33.9),.30,-.3);P(horn(.5,(311,392)),s(5,35.8),.10,.3);P(whoosh(2),s(5,37.2),.45);clock(s(5,39.2),s(5,42),.5);feet(s(5,42.3),s(5,46),9,.45,.6);P(hiss(3),s(5,45.6),.3);P(hiss(2.4),s(5,51.3),.22);pop(s(5,57.4));P(groan(2.8,42),s(5,61.4),.5);P(boom(34,2.8),s(5,64.5),.7)
# 6. three officers, one decision
P(boom(40,2),s(6,-.45),.5)
for x in(5.1,9.0,13.5):P(whoosh(.7),s(6,x)-.45,.35);P(thud(75),s(6,x),.6)
P(riser(1.4),s(6,22.4)-1.4,.4);P(boom(32,3.4),s(6,22.5),.95);P(groan(4,40),s(6,24),.55);P(boom(34,2.6),s(6,29.0),.6);clock(s(6,29.4),s(6,33),.42);P(whoosh(1),s(6,33)-.6,.3);feet(s(6,33),s(6,43),6,.2)
clock(s(6,43.4),s(6,46.9),.6);P(bell(392,3),s(6,44.2),.28);P(bell(392,3),s(6,45.6),.30);P(groan(3,60),s(6,51.9),.6);[P(ping(R.uniform(500,1100)),s(6,51.9)+R.uniform(.2,2.6),.18,R.uniform(-.6,.6)) for _ in range(9)];P(sizzle(2.4),s(6,52.2),.3)
P(bell(392,3),s(6,54.6),.32);clock(s(6,54.5),s(6,56.7),.7);P(riser(2),s(6,56.9)-2,.6);P(cannon(),s(6,57.0),1.0);P(blast(4),s(6,57.0),.7)
P(whoosh(.8),s(6,61.4)-.5,.35);P(horn(3.4,(98,131,156)),s(6,63.2),.42);feet(s(6,64.6),s(6,66.6),18,.5,.42);P(handbell(1.8,1180,8),s(6,64.6),.2);P(groan(3,46),s(6,69.4),.5);feet(s(6,72),s(6,77.2),1,.95,.92,.01);P(whoosh(2.4),s(6,77)-.6,.4)
STOP=s(6,83.75);P(rumble(STOP-s(6,77.3)),s(6,77.3),.55)
for i in range(int(STOP-s(6,79.6))+1):P(TK[i%2],STOP-i,1.15-.10*i);P(heart(),STOP-i+.06,.75-.08*i)
# 7. light, silence, sound
D1=1.05;P(blast(11,1.4),B1+D1,1.75);P(cannon(),B1+D1,1.1);P(debris(5,240,200,2400),B1+D1+1.0,.8);P(ringing(7.5),B1+D1+1.1,.10)
P(groan(3.6,38),s(7,2.4),.8);P(debris(2.4,70),s(7,2.6),.5);P(glass(120,2.0),s(7,6.0),.8,-.3);P(glass(90,1.8),s(7,6.9),.55,.4);P(boom(40,2.4),s(7,5.9),.7)
for i in range(9):P(falling(1.1),s(7,9.6)+i*.62,.30,R.uniform(-.8,.8));P(boom(R.uniform(40,64),1.4),s(7,9.6)+1.1+i*.62,.45,R.uniform(-.7,.7))
for x in(15.0,16.3,17.4):P(cannon(),s(7,x),.42,R.uniform(-.4,.4))
feet(s(7,14.9),s(7,19),16,.4,.42);clock(s(7,22.6),s(7,25.2),.8);P(bell(392,3),s(7,22.9),.3)
D2=.75;P(blast(10,1.5),B2+D2,1.85);P(cannon(),B2+D2,1.1);P(debris(4.5,220,200,2400),B2+D2+.8,.75);P(ringing(4.5),B2+D2+.9,.06)
P(groan(3.4,42),s(7,32),.55);P(groan(4,34),s(7,34.8),.75);P(creak(2,9,20,.6),s(7,36),.4)
for i in range(3):P(bell(196,8),s(7,45.9)+i*2.35,.50,-.1+.1*i)
P(boom(32,3.6),s(7,51.2)+.12,.6);P(boom(36,2.6),s(7,55.3),.45);P(sizzle(2.5),s(7,62.4),.2)
# 8. the hidden news
P(whoosh(1),s(8,-1.2),.3)
for x in(5.4,6.2,7.0,7.8,8.9,9.7):P(thud(110),s(8,x),.55);P(paper(.25),s(8,x)+.02,.3)
P(paper(.8),s(8,13.3)-.2,.5);P(static(s(8,27.5)-s(8,20.6)),s(8,20.6),.17);P(clop(700),s(8,20.7),.3);[P(np.sin(2*np.pi*f*np.arange(int(.16*SR))/SR)*np.hanning(int(.16*SR)),s(8,23.0)+i*.2,.10) for i,f in enumerate((880,660,880))];P(whoosh(1.5),s(8,27.3)-.4,.35);pop(s(8,33.3));P(paper(.8),s(8,37.6)-.1,.5);P(thud(80),s(8,38.1),.6);P(boom(44,2),s(8,40.9),.55);P(boom(40,2),s(8,42.0),.55);P(groan(2.4,46),s(8,44),.35)
P(sizzle(2.0),s(8,47.6),.30);P(boom(34,2.6),s(8,47.9),.6);clock(s(8,49.7),s(8,52.6),.30);P(whoosh(.8),s(8,53.0),.4);P(thud(190),s(8,53.9),.35);P(sizzle(1.6),s(8,53.6),.35)
for x in(55.4,57.4,60.4):P(whoosh(.7),s(8,x)-.5,.35);P(boom(46,1.8),s(8,x),.65)
P(riser(2.4),s(8,65.7)-2.2,.5);P(cannon(),s(8,65.9),.55);P(boom(32,3.4),s(8,65.9),.9);feet(s(8,68.2),s(9,-1.1),20,.40,1.0)
# 9. the real gold
P(whoosh(2),s(9,-1.0)-.9,.4);feet(s(9,3.4),s(9,5.4),1,.8,1.0,.01);P(shimmer(74,3.4),s(9,8.4),.38);[P(coin(),s(9,9.0)+i*.07,.10,R.uniform(-.4,.4)) for i in range(12)];P(debris(1,14),s(9,12.4),.2);P(boom(38,3),s(9,15.4),.5);P(debris(.6,10),s(9,22.8),.2);P(shimmer(79,2.6),s(9,23.4),.24);P(whoosh(1),s(9,24.4)-.5,.35);P(thud(95),s(9,25.2),.7);P(ping(640),s(9,25.2),.25);P(boom(42,2.6),s(9,26.4),.5)
P(paper(.6),s(9,28.8),.4);[P(coin(),s(9,29.3)+i*.08,.11,.3) for i in range(9)]
for i in range(9):P(paper(.35),s(9,33.8)+.9+i*.24,.25);P(thud(240),s(9,33.8)+1.1+i*.24,.14)
P(whoosh(1.6),s(9,38)-.7,.35);P(groan(2,60),s(9,42.5),.35);P(shimmer(76,3),s(9,48.6),.38);[P(thud(420),s(9,48.6)+i*.4,.12) for i in range(2)];P(whoosh(2.4),s(9,52.8)-1.2,.35);P(riser(2),s(9,59.85)-1.9,.4);P(boom(34,3.6),s(9,59.85)+.25,.75);P(shimmer(74,3.6),s(9,60.2),.22)
P(bell(293.7,5),s(9,64.2),.34);P(shimmer(69,3),s(9,65.4),.2);P(hiss(3),s(9,67.2),.25)
for i in range(3):P(bell(196,8),s(9,70.75)+1.3+i*2.2,.36,-.1+.1*i)
# 10. the last question
P(whoosh(1.6),s(10,-1.2)-.6,.35);P(shimmer(74,3),s(10,.2),.22);P(boom(38,3),s(10,5.3),.55);pop(s(10,6.8));pop(s(10,12.7));pop(s(10,16.0));pop(s(10,21.0));P(horn(2.2,(92,116,147)),s(10,24.4),.10,-.4)
FX=wet(FX,STREET,.40)
def hall(a,b,I,k):
    i,j=int(a*SR),min(N,int(b*SR));w=wet(FX[i:j].copy(),I,k);f=int(.05*SR);w[:f]*=np.linspace(0,1,f)[:,None];w[-f:]*=np.linspace(1,0,f)[:,None];FX[i:j]=w
hall(B1+D1-.06,s(7,5.5),HALL,.9);hall(B2+D2-.06,s(7,31.8),HALL,.9)
hush=(int((STOP+.10)*SR),int((B1+D1-.02)*SR));FX[hush[0]:hush[1]]*=.02;AM[hush[0]:hush[1]]*=.05
h2=(int((B2-.35)*SR),int((B2+D2-.02)*SR));FX[h2[0]:h2[1]]*=.15;AM[h2[0]:h2[1]]*=.15
# ---------- music
PC={};DH=[dhol(1),dhol(0)]
def pl(m):
    if m not in PC:PC[m]=pluck(m)
    return PC[m]
SPC={}
def spic(m):
    """a short, hard bow stroke by the low strings"""
    if m not in SPC:
        n=int(.34*SR);t=np.arange(n)/SR;f=hz(m);x=sum((2*((f*q*t+p)%1)-1) for q,p in((1,.1),(1.004,.4),(.996,.7)))/3;x=x*np.minimum(t/.008,1)*np.exp(-t*11)+.25*bp(noise(n),500,3500)*np.exp(-t*60);SPC[m]=bp(x+.5*res(x,300,4),90,2600)
    return SPC[m]
MU=Z();TN=Z();SEQ=[];CH={'Dm':(38,[50,53,57]),'Bb':(34,[50,53,58]),'F':(41,[53,57,60]),'C':(36,[52,55,60]),'Gm':(43,[50,55,58]),'A':(33,[49,52,57]),'D':(38,[50,54,57]),'G':(43,[50,55,59]),'Eb':(39,[51,55,58]),'D5':(38,[50,57]),'Bm':(35,[50,54,59]),'Am':(33,[48,52,57])}
def seq(items,end):
    """d drone  p chord  h high chord  s driving low strings  k pulse  o/O plucked figure  t slow pluck  b drum"""
    items=[(at(n,x) if n else x,*r) for n,x,*r in items]+[(end,)]
    for (t,c,pat,g),nx in zip(items[:-1],items[1:]):
        d=nx[0]-t;root,ns=CH[c];SEQ.append((t,d,c,pat,g))
        if 'd' in pat:put(MU,cello(root,d,.3,.7,.45),t-.12,g*.62)
        if 'p' in pat:[put(MU,cello(m,d,1,.6,.42),t-.1,g*.30,(-.45,.0,.45)[i%3]) for i,m in enumerate(ns)]
        if 'h' in pat:[put(MU,cello(m+12,d,1,.8,.36),t-.1,g*.17,(-.5,.5)[i]) for i,m in enumerate(ns[-2:])]
        if 't' in pat:
            u=t;k=0
            while u<t+d-.1:put(MU,pl([root+7 if root<40 else root-5,root+12,root+12,root][k%4]+(12 if root<36 else 0)),u,g*.26,(-.25,.1,.25,0)[k%4]);u+=.72;k+=1
        if 's' in pat:
            u=t;k=0;lo=root+12 if root<38 else root;ar=[lo,lo,lo+12,lo,lo,ns[1],lo,ns[0]]
            while u<t+d-.05:put(MU,spic(ar[k%8]),u,g*(.50 if k%4==0 else .29),-.25+.06*(k%8));u+=.18;k+=1
        if 'k' in pat:
            u=t
            while u<t+d-.1:put(MU,DH[0],u,g*.62);put(MU,DH[0],u+.27,g*.28);u+=1.44
        if 'o' in pat or 'O' in pat:
            z=.18 if 'O' in pat else .24;u=t;k=0;ar=[ns[0],ns[-1],ns[1%len(ns)],ns[-1],ns[0]+12,ns[-1],ns[1%len(ns)]+12,ns[-1]]
            while u<t+d-.05:put(MU,pl(ar[k%8]),u,g*(.27 if k%4==0 else .17),.35*(-1)**k);u+=z;k+=1
        if 'b' in pat:
            u=t;k=0
            while u<t+d-.1:
                if 'x..x..x.'[k%8]=='x':put(MU,DH[0],u,g*.75)
                else:put(MU,DH[1],u,g*.22,.2)
                u+=.36;k+=1
def tune(t,notes,g=.3,ins='f'):
    for dt,m,d in notes:put(MU,flute(m,d) if ins=='f' else pl(m) if ins=='p' else cello(m,d),t+dt,g,.12)
GOLD=[(0,62),(.36,69),(.72,67),(1.44,65),(1.80,64),(2.52,69)]
def gold(t,g=.3,maj=0,o=0,full=1):
    """the tune of the gold; its answer comes home only in the last part"""
    for dt,m in GOLD if full else GOLD[-4:]:m+=(1 if maj and m==65 else 0)+o;dt-=0 if full else GOLD[-4][0];put(MU,pl(m+12),t+dt,g,.12);put(MU,pl(m),t+dt+.012,g*.5,-.2)
seq([(0,.2,'Dm','t',.7),(1,5.6,'Bb','t',.7),(1,8.6,'Dm','ds',.75),(1,10.5,'Eb','ds',.95),(1,13.2,'Dm','dsk',1.1),(1,16.2,'A','dskh',1.25)],s(1,18.05)-.05)
seq([(1,21.9,'Dm','d',.7),(1,25.2,'Bb','dp',.8),(1,27.3,'F','dpho',1.1),(1,30.4,'C','dpo',.9)],s(1,31.4))
gold(s(1,27.5)-.1,.40);seq([(1,31.7,'Dm','dphk',1.2),(1,34.5,'Bb','dsk',1.15),(1,37.0,'A','dskp',1.1),(1,38.6,'Dm','ds',.85),(1,41.5,'Gm','dso',.85)],s(2,0)-.15)
seq([(2,-.1,'Dm','dsk',1.0),(2,5.8,'Bb','dskp',1.0),(2,8.5,'Eb','dskph',1.25),(2,11.6,'Gm','dso',.85),(2,14.2,'Dm','dso',.85),(2,17.0,'Bb','dskp',1.05),(2,20.8,'A','dskp',1.05),(2,24.6,'Dm','dk',.9),(2,27.4,'F','dsk',1.0),(2,28.4,'C','dsk',1.0),(2,29.1,'Bb','dskph',1.15),(2,31.5,'Gm','dsk',1.0),(2,35.6,'A','dskp',1.05),(2,39.3,'Dm','d',.8),(2,43.0,'Bb','ds',.8),(2,46.8,'Gm','dsp',.95),(2,48.5,'Bb','dskph',1.15),(2,51.6,'A','dskph',1.25)],TITLE-.12)
seq([(0,TITLE,'Dm','dphb',1.45)],s(3,-.5));gold(TITLE+.5,.46)
seq([(3,-.4,'Dm','dpo',.85),(3,3.6,'Gm','dpo',.8),(3,7.0,'Dm','so',.8),(3,10.4,'Bb','dso',.8),(3,13.5,'Dm','dsk',.9),(3,16.3,'Eb','dskp',1.0),(3,20.0,'F','dso',.95),(3,23.4,'Bb','dpho',1.0),(3,26.7,'F','dphok',1.1),(3,30.2,'Gm','so',.75),(3,32.6,'Dm','so',.75),(3,36.8,'Bb','ds',.75),(3,39.7,'A','ds',.85),(3,43.6,'Dm','dsk',1.0),(3,45.7,'Eb','dskp',1.1)],s(3,47.5))
seq([(3,48.2,'Dm','do',.7),(3,53.5,'Gm','so',.75),(3,58.2,'Bb','dsk',.9),(3,60.6,'A','dskp',1.0),(3,62.0,'Dm','so',.75),(3,67.3,'A','dsp',.95)],s(4,-.2))
seq([(4,-.1,'Dm','dso',.85),(4,5.2,'F','dop',.8),(4,9.6,'C','dop',.8),(4,13.3,'Dm','dk',.95),(4,17.0,'Gm','sko',.85),(4,20.8,'A','skp',.95),(4,24.4,'Dm','t',.7),(4,28.0,'Bb','t',.65),(4,31.6,'Dm','ds',.7),(4,36.0,'Eb','ds',.8),(4,38.6,'Dm','ds',.75),(4,44.4,'Gm','dso',.8),(4,47.5,'Dm','ds',.85),(4,51.2,'A','dsk',.95),(4,53.7,'Dm','dskp',1.05),(4,56.8,'Bb','dskp',1.05),(4,59.4,'Eb','dskph',1.2)],s(4,62.7))
seq([(4,64.8,'Dm','ds',.9),(4,67.0,'A','dsp',1.0)],s(4,68.9))
seq([(5,-.4,'Dm','so',.75),(5,4.0,'Gm','so',.75),(5,7.0,'Dm','dskb',1.05),(5,10.4,'A','ds',.8),(5,14.2,'Bb','dsk',1.0),(5,17.4,'Dm','dskb',1.0),(5,19.2,'Gm','ds',.75),(5,22.0,'A','ds',.8)],s(5,24.0))
seq([(5,24.6,'Dm','d',.7),(5,28.0,'Eb','d',.85)],s(5,30.65))
seq([(5,33.4,'Dm','dskb',1.05),(5,37.0,'Bb','dskb',1.05),(5,42.2,'Gm','dskb',1.0),(5,45.8,'Dm','dsk',.95),(5,50.4,'Bb','dsop',.9),(5,54.0,'F','dop',.85),(5,57.2,'Bb','dop',.85),(5,60.4,'A','dsp',.95)],s(5,64.9))
seq([(6,-.5,'Dm','ds',.85),(6,5.0,'Bb','dso',.8),(6,9.0,'Gm','dso',.8),(6,13.4,'F','dso',.85),(6,17.4,'A','dsp',.9),(6,20.4,'Dm','dsk',.95),(6,22.4,'Eb','dskph',1.2),(6,25.5,'Dm','dsk',.95)],s(6,28.9))
seq([(6,29.0,'A','d',.75),(6,33.0,'Dm','so',.75),(6,37.0,'Gm','so',.75),(6,40.4,'Bb','ds',.8),(6,43.4,'Dm','dsk',.95),(6,46.8,'Gm','dsk',1.0),(6,49.0,'Eb','dskp',1.05),(6,51.8,'Dm','dskp',1.1),(6,54.5,'A','dskph',1.2)],s(6,56.8))
seq([(6,57.0,'Dm','dskphb',1.4),(6,61.3,'Bb','dskphb',1.3),(6,64.7,'Gm','dskb',1.2),(6,66.5,'Dm','dskpb',1.2),(6,69.3,'Eb','dskpb',1.2),(6,71.9,'Dm','d',.8),(6,76.0,'A','d',.8)],s(6,79.7))
# nothing at all when it blows up; the strings come back one by one
seq([(7,5.8,'D5','d',.55),(7,9.4,'Dm','dsk',1.0),(7,12.0,'Eb','dskph',1.2),(7,14.9,'Dm','dskphb',1.35),(7,17.8,'Bb','dskphb',1.3),(7,20.6,'A','dskph',1.2)],s(7,22.6))
seq([(7,31.6,'Dm','dph',1.15),(7,34.6,'Gm','dph',1.0),(7,39.5,'Bb','dph',1.0),(7,43.0,'A','dp',.9)],s(7,45.8))
for x,m,d,g in[(46.0,50,2.4,.40),(48.6,53,2.0,.38),(50.6,57,3.6,.46)]:put(MU,cello(m,d),s(7,x),g,-.1);put(MU,cello(m-12,d),s(7,x),g*.55,.15)
seq([(7,53.5,'Bb','dp',.8),(7,58.6,'Gm','dp',.85),(7,62.4,'Dm','dpt',.8),(7,66.8,'A','dp',.9)],s(8,-1.0));tune(s(7,58.8),[(0,69,1.0),(1.05,67,.5),(1.6,65,.5),(2.15,62,2.0)],.13)
seq([(8,-1.0,'Dm','sko',.9),(8,5.0,'Gm','sk',.85),(8,9.4,'A','ds',.85),(8,13.3,'Bb','so',.75),(8,18.0,'Dm','so',.7),(8,20.6,'Dm','d',.6),(8,24.0,'Gm','ds',.75),(8,27.3,'F','dso',.85),(8,30.4,'Bb','dop',.9),(8,33.2,'C','dop',.9),(8,37.6,'Dm','dsk',.9),(8,40.6,'Bb','dskp',1.0),(8,43.6,'A','ds',.85),(8,47.4,'Dm','d',.75)],s(8,49.6))
seq([(8,51.2,'Dm','ds',.8),(8,53.0,'Eb','dsp',1.0),(8,55.3,'Dm','dskp',1.05),(8,57.4,'Bb','dskp',1.1),(8,60.4,'Gm','dskph',1.15),(8,63.4,'A','dskph',1.2),(8,65.8,'Dm','dphk',1.3),(8,68.2,'Bb','dpo',.9),(8,71.6,'A','dpo',.95)],s(9,-1.1))
gold(s(9,-.7),.36);seq([(9,-1.0,'Dm','d',.7),(9,3.3,'Bb','do',.8),(9,8.3,'F','dpho',1.0),(9,12.0,'C','dpo',.9),(9,15.3,'Dm','dskp',1.05),(9,19.2,'A','dskp',1.05),(9,22.7,'Bb','dp',.8)],s(9,24.6))
seq([(0,s(9,24.9),'F','dpho',1.1),(9,29.0,'C','dpo',.9),(9,33.4,'Bb','dpho',1.05),(9,36.4,'F','dpho',1.05),(9,38.0,'Gm','dso',.8),(9,41.4,'Dm','so',.8),(9,45.4,'Bb','so',.8),(9,48.2,'F','dpho',1.0),(9,52.8,'Gm','dp',.8),(9,55.8,'A','dsp',.95)],s(9,59.5))
gold(s(9,26.4)+.1,.40)
seq([(0,s(9,59.85)+.15,'F','dphO',1.2),(9,62.4,'C','dphO',1.15),(9,64.2,'Bb','dphob',1.2),(9,67.0,'F','dphOb',1.3),(9,69.3,'C','dphOb',1.35),(0,s(9,70.75)+1.3,'Dm','dph',1.0),(9,75.0,'Bb','dph',1.0)],s(10,-1.2))
gold(s(9,60.1),.46);gold(s(9,66.9),.44);gold(s(9,75.0),.34)
seq([(10,-1.1,'Gm','dp',.75),(10,2.6,'A','dp',.85),(10,5.3,'Dm','dpt',.85),(10,9.3,'D','dpo',.95),(10,13.0,'G','dpo',.95),(10,17.4,'D','dphob',1.1),(10,21.0,'G','dphob',1.1),(10,23.9,'D','dphO',1.15),(0,VEND+.5,'G','dphO',1.2),(0,VEND+3.6,'D','dph',1.25)],DUR-1.5)
gold(s(10,-.6),.30);gold(s(10,17.5),.36,1);gold(VEND+.5,.46,1);gold(VEND+4.4,.44,1,0,0)
for t,d,c,pat,g in SEQ:
    up=[m+12 for m in CH[c][1]];big='h' in pat;q=.30 if big else .22 if 'p' in pat else .13
    for m in up:put(MU,section(m,d,1.0 if big else .55,.45),t-.2,g*q)
    if big:put(MU,section(up[-1]+12,d,.8,.45),t-.15,g*.13)
u=.6;k=0
while u<DUR-5:
    c=next((c for t,d,c,_,_ in SEQ if t-.05<=u<t+d),None)
    if c in('Dm','D','Bb','F','Gm','G','D5'):put(TN,tanpura([57,62,62,50][k%4]),u,.5 if k%4 else .6,(-.3,.1,.3,-.1)[k%4])
    u+=.72 if k%4<3 else 1.08;k+=1
MU+=TN*(.14*rms(MU[np.abs(MU)>1e-4])/rms(TN[np.abs(TN)>1e-4])*2.2)
MU=wet(MU,HALL,.75)
def mute(a,b,f=.25):i,j,k=int(a*SR),int(b*SR),int(f*SR);MU[i-k:i]*=np.linspace(1,0,k)[:,None];MU[i:j]=0;MU[j:j+k]*=np.linspace(0,1,k)[:,None]
mute(s(6,80.4),s(7,5.4),1.2);mute(s(7,24.6),s(7,31.2),.8);mute(s(1,19.4),s(1,21.7));mute(s(5,30.72),s(5,33.0))
# ---------- mix
import pyloudnorm as pyl
Mt=pyl.Meter(SR);L=lambda x:Mt.integrated_loudness(x)
to=lambda x,l:x*np.float32(10**((l-L(x))/20))
VO=to(VO,-15.0);d=np.sqrt(bp((VO.mean(1))**2,None,3,1).clip(0));duck=(1-.38*np.clip(d/.08,0,1)).astype(np.float32)[:,None]
AM=to(AM,-29.5)*duck;FX=to(FX,-21.0)*(1-(1-duck)*.8)
sp=np.sqrt(bp((VO.mean(1))**2,None,1.6,1).clip(0));sp=np.clip(sp/.07,0,1).astype(np.float32)[:,None];MU=to(MU,-18.8);mid=np.stack([bp(MU[:,i],900,4200,1) for i in(0,1)],1).astype(np.float32);MU=(MU-.42*sp*mid)*(1-.40*sp)
for n,x in[('voice',VO),('ambience',AM),('effects',FX),('music',MU)]:print(f'{n:9s}{L(x):7.1f} LUFS  peak {20*np.log10(np.abs(x).max()):.1f} dB')
b=VO.mean(1);talk=np.repeat(np.sqrt((b[:N//4410*4410].reshape(-1,4410)**2).mean(1))>.02,4410);k=len(talk)
for n,x in[('music',MU),('effects',FX),('ambience',AM)]:print(n,'under the voice by',round(20*np.log10(rms(VO[:k][talk])/rms(x[:k][talk])),1),'dB')
mix=VO+AM+FX+MU;mix*=np.float32(10**((-14.4-L(mix))/20));c=.84;ab=np.abs(mix);mix=np.where(ab>.6,np.sign(mix)*(.6+(c-.6)*np.tanh((ab-.6)/(c-.6))),mix)
tt=np.arange(N)/SR;mix*=np.interp(tt,[0,.25,DUR-1.8,DUR-.05],[0,1,1,0])[:,None]
sf.write(OUT,mix,SR,subtype='PCM_24');print('mix',round(L(mix),1),'LUFS peak',round(20*np.log10(np.abs(mix).max()),1),'dur',N/SR)
r=lambda a,b:round(20*np.log10(rms(mix[int(a*SR):int(b*SR)])+1e-9),1);print('hush before the blast',r(STOP+.4,B1+D1-.1),'blast',r(B1+D1,B1+D1+2),'blast 2',r(B2+D2,B2+D2+2),'times',round(STOP,2),round(B1,2),round(B2,2))
w=SR*5;print('5 s levels',[int(20*np.log10(rms(mix[i:i+w])+1e-9)) for i in range(0,N-w,w)])
