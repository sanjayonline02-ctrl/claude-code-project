"""Whole soundtrack from 45 s to the end: voice edit, ambience, effects and music. Only the voice is a recording.
usage: audio.py <voice dir> <shots.json> <hook mix.wav> <out.wav>"""
import sys,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,oaconvolve,lfilter
VD,SJ,HM,OUT=sys.argv[1:5]
from strings import section,tanpura
J=json.load(open(SJ));SHOT={s['id']:s for s in J['shots']};DUR=J['dur'];SR=44100;N=int(SR*DUR);R=np.random.default_rng(11);T0=45.0
TEMPO=1.05;LEN={2:61.04,3:69.63,4:69.68,5:61.52,6:94.4,7:59.12,8:95.84,9:61.52,10:26.16};GAP={2:5.9,3:1.3,4:1.3,5:1.7,6:1.7,7:2.3,8:3.2,9:4.6}
INS={4:[(26.6,.9),(56.5,1.5)],6:[(39.45,1.5),(41.6,1.6),(44.6,.8),(89.2,.7)],8:[(31.5,.5),(67.6,1.9),(74.55,1.5),(91.3,.4)]}
ST={};q=46.5
for n in range(2,11):ST[n]=q;q+=LEN[n]/TEMPO+sum(b for _,b in INS.get(n,[]))+GAP.get(n,0)
at=lambda n,x:ST[n]+x/TEMPO+sum(d for p,d in INS.get(n,[]) if x>p)
S=lambda i:SHOT[i]['t0'];E=lambda i:SHOT[i]['t1']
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
Z=lambda:np.zeros((N,2),np.float32)
def put(buf,x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=len(buf):return
    if i<0:x=x[-i:];i=0
    x=x[:len(buf)-i];a=(pan+1)*np.pi/4;s=np.array([np.cos(a),np.sin(a)])*1.414*g
    if x.ndim==1:buf[i:i+len(x)]+=(x[:,None]*s).astype(np.float32)
    else:buf[i:i+len(x)]+=(x*s).astype(np.float32)
# ---------- voice
def load(p,tempo=TEMPO):
    f=['-af',f'rubberband=tempo={tempo}:pitchq=quality:formant=preserved'] if tempo!=1 else []
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,*f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def fade(x,a=.012,b=.012):x=x.copy();n,m=int(a*SR),int(b*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
VO=Z();rms=lambda x:np.sqrt((x**2).mean())
for n in range(2,11):
    if n==3:
        a=load(f'{VD}/s03b.mp3');b=load(f'{VD}/s03.mp3');k=int(8.75/TEMPO*SR);m=int(10.3/TEMPO*SR);ref=b[:k];act=lambda x:rms(x[np.abs(x)>.02]);a=a*act(ref)/act(a);a=np.pad(a,(0,max(0,m-len(a))))[:m];x=np.concatenate([fade(a),fade(b[k:])])
    else:x=load(f'{VD}/s{n:02d}.mp3')
    cuts=[0]+[int(p/TEMPO*SR) for p,_ in INS.get(n,[])]+[len(x)];off=0
    for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
        put(VO,fade(x[a:b],.004 if i==0 else .012),ST[n]+a/SR+off,.7071);off+=INS[n][i][1] if i<len(cuts)-2 else 0
        if i<len(cuts)-2:print('pause s%02d %.2f level %.1f dB'%(n,INS[n][i][0],20*np.log10(rms(x[b-1500:b+1500])+1e-9)))
v=VO[:,0].astype(float);v=bp(v,70,None);e=np.sqrt(bp(v**2,None,12,1).clip(1e-9));v*=np.minimum(1,(.10/e)**.35);v+=.18*bp(v,3000,9000,1);v/=np.abs(v).max();VO=wet(v*.8,STREET,.07);del v,e
# ---------- loops for ambience
Ln=int(24*SR)
def loop(f):x=f(Ln+SR);w=np.linspace(0,1,SR)[:,None]**.5;x[:SR]=x[:SR]*w+x[Ln:]*(1-w**2)**.5;x=x[:Ln];return (x/np.abs(x).max()).astype(np.float32)
def voices(L,n,lo,hi,rate,dens,f1=(380,760),f2=(950,1700),top=2200):
    b=np.zeros((L,2))
    for k in range(n):
        f0=R.uniform(lo,hi)*(1+.12*(smooth(L,3)-.5));ph=np.cumsum(f0)/SR;s=2*(ph%1)-1;s*=np.clip(smooth(L,rate)*1.7-.55,0,1)*np.clip(smooth(L,.5)*2-dens,0,1)
        o=bp(res(s,R.uniform(*f1),7)+.6*res(s,R.uniform(*f2),9),150,top);p=(R.uniform(-1,1)+1)*np.pi/4;b[:,0]+=o*np.cos(p);b[:,1]+=o*np.sin(p)
    return wet(b,HALL,1.2)
def st(f):return lambda L:np.stack([f(L),f(L)],1)
def rainf(L):
    x=bp(noise(L),700,7000)*.35+bp(noise(L),200,900)*.2;d=np.zeros(L);i=R.integers(0,L,L//900);d[i]=R.uniform(.2,1,len(i));return x+bp(d,1200,6000)*5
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
def loomf(L):
    o=np.zeros(L)
    for k in range(7):
        p=R.uniform(.36,.48);t=R.uniform(0,p)
        while t<L/SR-.2:
            n=int(.09*SR);q=np.arange(n)/SR;i=int(t*SR);o[i:i+n]+=(bp(noise(n),300,2800)*np.exp(-q*55)+np.sin(2*np.pi*R.uniform(140,190)*q)*np.exp(-q*40))*R.uniform(.5,1);t+=p*R.uniform(.985,1.015)
    return o+bp(noise(L),60,300)*.6
def railf(L):
    o=bp(noise(L),60,420)*1.2+bp(noise(L),500,1800)*.12;t=0
    while t<L/SR-.5:
        for d in(0,.13,.42,.55):
            n=int(.10*SR);q=np.arange(n)/SR;i=int((t+d)*SR);o[i:i+n]+=(np.sin(2*np.pi*92*q)*np.exp(-q*30)*2.6+bp(noise(n),500,3000)*np.exp(-q*70)*1.0)
        t+=1.24
    return o
def waterf(L):return bp(noise(L),180,1400)*(.25+.75*smooth(L,.6)**2)
A={'crowd':loop(lambda L:voices(L,46,95,230,5.5,.5)),'cheer':loop(lambda L:voices(L,46,190,430,2.2,.05,(600,900),(1100,1500),3200)),
 'wind':loop(lambda L:np.stack([bp(noise(L),90,620)*(.35+.65*smooth(L,.45)) for _ in(0,1)],1)),'rain':loop(st(rainf)),'fire':loop(st(fire)),'night':loop(st(night)),'birds':loop(st(birds)),'loom':loop(st(loomf)),'rail':loop(st(railf)),'water':loop(st(waterf)),'hush':loop(lambda L:voices(L,9,100,210,6.5,.3,(500,800),(1400,2200),4200)),'room':loop(st(lambda L:bp(noise(L),50,240)))}
AM=Z()
def bed(name,ids,g,fi=.35,fo=.35):
    ids=ids.split()
    for i in ids:
        a,b=(S(i.split('-')[0]),E(i.split('-')[-1]));a-=fi/2;b+=fo/2;n=int((b-a)*SR);x=np.take(A[name],np.arange(n)+R.integers(0,Ln),axis=0,mode='wrap')*g;f,h=int(fi*SR),int(fo*SR);w=np.ones(n);w[:f]=np.linspace(0,1,f);w[-h:]*=np.linspace(1,0,h);k=int(a*SR);k=max(k,0);m=min(n,N-k);AM[k:k+m]+=(x[:m]*w[:m,None]).astype(np.float32)
bed('crowd','2.1',.55,.6);bed('crowd','2.3',.4);bed('crowd','2.12',.4);bed('crowd','2.13',.35);bed('rail','2.2',.5);bed('birds','2.4-2.5',.22);bed('wind','2.4-2.5 2.8 2.10-2.12 2.14 2.16-2.17',.45)
bed('wind','3.1',.4,.8);bed('loom','3.2-3.3',.62);bed('crowd','3.4',.25);bed('birds','3.5-3.6',.16);bed('wind','3.5-3.6 3.8-3.10',.35);bed('rain','3.7',.6);bed('crowd','3.13',.2);bed('room','3.14-3.15',.5);bed('crowd','3.16',.4)
bed('water','4.1',.7,.8);bed('crowd','4.1',.3);bed('crowd','4.2-4.3',.55);bed('room','4.4-4.5',.4);bed('fire','4.5',.5,.9);bed('crowd','4.6-4.7',.5);bed('wind','4.8-4.9',.3);bed('birds','4.10',.3);bed('wind','4.11',.35);bed('cheer','4.12',1.0,.12,.5);bed('crowd','4.13',.35);bed('wind','4.14',.4)
bed('night','5.1-5.2 5.5',.35);bed('crowd','5.3',.35);bed('wind','5.3-5.4',.35);bed('hush','5.6-5.7',.28);bed('fire','5.6-5.7',.45);bed('night','5.6',.25);bed('rail','5.8-5.9',.30);bed('hush','5.10',.6);bed('fire','5.10',.5);bed('night','5.10',.3)
bed('crowd','6.1',.75,1.0);bed('crowd','6.2-6.3 6.5-6.7',.5);bed('crowd','6.9',.5);bed('cheer','6.10',.75);bed('crowd','6.10',.5);bed('birds','6.11-6.12 6.18',.18);bed('wind','6.11-6.12 6.14-6.16',.3);bed('hush','6.14-6.16',.3);bed('cheer','6.19',.55);bed('crowd','6.19-6.21',.6);bed('cheer','6.20',.4,.3,1)
bed('crowd','7.1 7.5',.7);bed('room','7.3',.4);bed('rail','7.7',.45);bed('crowd','7.7',.45);bed('birds','7.8-7.9',.2);bed('rail','7.9',.4);bed('wind','7.10-7.12',.45)
bed('room','8.1-8.2',.6,.8);bed('wind','8.5',.35);bed('birds','8.5',.15);bed('wind','8.7',.7);bed('wind','8.9 8.11',.4);bed('crowd','8.9 8.11',.22);bed('room','8.10',.5);bed('crowd','8.12',.7);bed('cheer','8.12',.45);bed('fire','8.12',.4);bed('rain','8.13-8.14',.8,.6,1.4);bed('wind','8.13-8.14',.4);bed('wind','8.15-8.16',.22,1,2.0);bed('wind','8.19',.35,.5,.2) if '8.19' in SHOT else None
bed('crowd','9.2-9.4 9.6',.45);bed('wind','9.1-9.6',.3);bed('wind','9.7-9.8',.4);bed('rail','9.9 9.11',.6);bed('crowd','9.10',.6);bed('rail','9.12',.35);bed('wind','9.13',.3);bed('rail','9.13-9.14',.45);bed('room','9.15-9.16',.6)
bed('crowd','10.1',.35,1.2);bed('rail','10.1',.4,1.2);bed('rail','10.2',.22,.3,5);bed('birds','10.2-10.3',.10);bed('wind','10.2-10.3',.25,.5,2)
# dead quiet after the last question of section 8
quiet=at(8,95.84)+.05;k0,k1=int(quiet*SR),int((ST[9]-.75)*SR);AM[k0:k1]*=np.linspace(1,0,k1-k0)[:,None]**6
# ---------- single effects
FX=Z()
def step(h=1):n=int(R.uniform(.16,.34)*SR);t=np.arange(n)/SR;x=bp(noise(n),R.uniform(240,500),R.uniform(1700,3600))*(np.minimum(t/.03,1)*np.exp(-t*R.uniform(11,18)));return x*.6+np.sin(2*np.pi*(62-60*t)*t)*np.exp(-t*26)*.7*h
STEP=[step(R.uniform(.2,1)) for _ in range(40)]
def feet(t0,t1,men,g,cyc=1.52,j=.075):
    t=t0
    while t<t1:
        for _ in range(men):put(FX,STEP[R.integers(40)],max(0,t+R.normal(0,j)),g*R.uniform(.35,1),R.uniform(-.8,.8))
        t+=cyc/2
def creak(d,f0,f1,br):
    n=int(d*SR);t=np.arange(n)/n;rate=(f0+(f1-f0)*t**1.4)*(1+.22*(smooth(n,14)-.5));ph=np.cumsum(rate)/SR;x=np.diff(np.floor(ph),prepend=0)*(.5+.5*R.random(n));o=sum(res(x,f*br*R.uniform(.95,1.05),q)*g for f,q,g in[(310,16,1),(690,22,.9),(1130,26,.7),(1840,24,.4),(2900,18,.2)]);o*=np.sin(np.pi*t)**.6;return o/np.abs(o).max()
def groan(d,f):
    n=int(d*SR);t=np.arange(n)/SR;x=np.zeros(n);w=1+.035*np.cumsum(smooth(n,4)-.5)/SR*6
    for k,(m,a) in enumerate([(1,1),(1.51,.7),(2.23,.6),(3.17,.42),(4.41,.3),(6.03,.18)]):x+=a*np.sin(2*np.pi*np.cumsum(f*m*w)/SR+k)*(.4+.6*smooth(n,7))
    x*=(1+.6*bp(noise(n),None,30)*8).clip(0,2);return bp(x,50,1800)*np.sin(np.pi*t/d)**.8/4
def boom(f=44,d=2.6):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*16))/16*4))*np.exp(-t*2.1)+.25*bp(noise(n),60,300)*np.exp(-t*9)
def cannon():n=int(3.6*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*(38*t+3.2*(1-np.exp(-t*22))))*np.exp(-t*2.6)*1.2+bp(noise(n),40,900)*np.exp(-t*4.2)*1.1+bp(noise(n),900,6000)*np.exp(-t*38)*.9;return np.tanh(x*1.8)*.8
def chuff(d=.26):n=int(d*SR);t=np.arange(n)/SR;return bp(noise(n),110,1500)*np.minimum(t/.02,1)*np.exp(-t*(3.6/d))+.6*np.sin(2*np.pi*58*t)*np.exp(-t*18)
def chug(t0,t1,r0,r1,g,p0=0,p1=0,g1=None):# r = chuffs a second
    t=t0;k=0
    while t<t1:
        u=(t-t0)/(t1-t0);r=r0+(r1-r0)*u;put(FX,chuff(min(.42,.85/r)),t,(g+((g1 if g1 is not None else g)-g)*u)*(1.0 if k%4==0 else .72),p0+(p1-p0)*u);t+=1/r;k+=1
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
def chime():
    n=int(2.2*SR);o=np.zeros(n);t=np.arange(n)/SR
    for i,f in enumerate((659.3,523.3,392)):s=np.clip(t-i*.38,0,None);o+=(t>=i*.38)*np.sin(2*np.pi*f*s)*np.exp(-s*3.2)*(1+.3*np.sin(2*np.pi*2*f*s))
    return o*.5
P=lambda x,t,g=1,p=0:put(FX,x,t,g,p)
# 2
P(chime(),S('2.3')+.1,.32,.2);t=S('2.5')
while t<E('2.5')-.2:
    for d,f in((0,520),(.09,640),(.19,560)):P(clop(f),t+d,.75,-.4+.8*(t-S('2.5'))/4)
    t+=.476
chug(S('2.6'),E('2.6'),5.2,5.2,.55,-.9,.6);P(whoosh(2.4),S('2.6')+1.2,.5);feet;chug(S('2.7'),E('2.7'),5.5,5.5,.6,-.4,.5,.8);P(hiss(1.6),S('2.7')+.4,.3);P(groan(2.2,70),S('2.9'),.45);chug(S('2.9'),E('2.9'),3.2,3.2,.3)
P(bell(293.7,5),S('2.10')+.1,.20);P(boom(),S('2.11')+.05,.95);P(groan(2.6,48),S('2.11'),.55);P(hiss(2),S('2.11')+.4,.3)
for i in range(9):P(ping(R.uniform(1200,1900)),S('2.14')+.3+i*.62+R.uniform(-.06,.06),.16,R.uniform(-.7,.7))
P(boom(38,3.4),at(2,49.14),.95);P(whoosh(3),S('2.17')-2.4,.45);P(boom(),S('2.17')+.05,.7);chug(S('2.17')+.3,E('2.17'),4.4,4.8,.35,0,.2,.6);P(whistle(1.3),S('2.17')+.35,.13,-.3)
# 3
P(boom(50,2),S('3.1')+.2,.3)
for i in range(4):P(thud(110),S('3.4')+.25+i*.55,.28,R.uniform(-.5,.5))
feet(S('3.4'),E('3.4'),5,.25,1.1,.12)
for s,e,g in(('3.5','3.5',.4),('3.6','3.6',.25)):
    t=S(s)+.1
    while t<E(e)-.8:P(creak(R.uniform(.9,1.5),R.uniform(14,20),R.uniform(22,34),.95),t,g*R.uniform(.7,1),R.uniform(-.3,.3));P(bell(R.uniform(980,1040),.8),t+.4,.05,.4);t+=1.35
P(creak(1.8,10,40,.75),S('3.7')+.4,.5);P(creak(1.2,30,14,.7),S('3.7')+2.0,.4);P(thud(80),S('3.7')+2.4,.5)
feet(S('3.8'),E('3.8'),26,.42,1.0,.018);P(paper(1.2),S('3.9')+.05,.4);
for i in range(12):P(thud(200),S('3.9')+.6+i*.42,.10,.6-i*.1)
P(whoosh(3),S('3.10')+.3,.35);P(paper(.7),S('3.11'),.5);P(thud(70),S('3.11')+.42,.9);[P(coin(),S('3.11')+.5+i*.1,.10,.4) for i in range(3)];P(thud(95),S('3.14')+.1,.6);P(creak(.9,20,30,1.1),S('3.15')+.3,.12)
# 4
P(groan(4.5,62),S('4.1')+.3,.6);P(creak(2.2,12,26,.7),S('4.1')+1.0,.5,-.2);P(creak(2.0,24,12,.8),S('4.1')+3.8,.4,.3);P(boom(),E('4.1')-.12,.9);P(groan(3,58),S('4.2'),.55);feet(S('4.2'),E('4.2'),16,.42)
for i in range(3):P(creak(1.4,16,40,.8),S('4.2')+.6+i*1.9,.32,R.uniform(-.4,.4))
P(hiss(2.4),S('4.5')+.65,.35);P(boom(52,1.6),S('4.5')+.7,.6);P(creak(2.2,9,20,.62),S('4.6')-.6,.6);chug(S('4.6')+.3,E('4.6'),1.2,1.6,.5);P(whistle(.9),S('4.6')+.6,.13);feet(S('4.7')+.2,E('4.7'),6,.2,1.2,.1);P(groan(3.2,60),S('4.8'),.6);chug(S('4.8')+.3,E('4.8'),1.1,2.0,.55);chug(S('4.9'),E('4.9'),3.6,4.4,.55);feet(S('4.9'),E('4.9'),7,.2,.5,.08)
P(bell(1960,1.2),S('4.10')+.3,.16,.2);P(bell(1960,1.2),S('4.10')+.52,.16,.2);feet(S('4.13'),E('4.13'),16,.40);P(creak(1.8,14,40,.8),S('4.13')+.5,.3);P(creak(1.8,30,16,.8),S('4.13')+3.4,.3)
for i in range(26):P(thud(R.uniform(500,900)),S('4.12')+.15+R.uniform(0,1.7),.10,R.uniform(-.8,.8))
P(groan(3.6,45),S('4.14')+.2,.5);chug(S('4.14')+.4,E('4.14'),.8,.8,.35)
# 5
chug(S('5.1'),E('5.1'),2.2,2.8,.30,0,0,.7);P(whistle(1.7,1,(466,587,698)),S('5.1')+1.0,.16);P(boom(36,3.6),S('5.2')+.02,.95);P(groan(4.2,44),S('5.2')+.3,.65);P(hiss(3),S('5.2')+.1,.5);P(boom(36,3.6),at(5,7.71),.9);chug(S('5.2')+3.4,E('5.2'),1.0,1.0,.45)
P(bell(820,.9),S('5.4')+.4,.10,-.5);P(clop(480),S('5.4')+.9,.4,.3);P(clop(520),S('5.4')+1.3,.4,.3);chug(S('5.5'),E('5.5'),5,5.4,.75,-.9,.8);P(whoosh(2.2),S('5.5')+1.4,.6);[P(coin(),S('5.11')+.35+i*.05+R.uniform(0,.03),.10,.35+R.uniform(-.2,.2)) for i in range(46)];P(paper(.6),S('5.11'),.4)
P(whoosh(.5),at(5,53.3),.35);P(thud(90),at(5,53.3)+.3,.5);P(whoosh(.5),at(5,53.9),.35);P(thud(90),at(5,53.9)+.3,.5);P(boom(46,2.2),at(5,56.2)+.2,.65)
# 6
P(whoosh(2.4),S('6.1')-1.1,.35);feet(S('6.3'),E('6.3'),4,.22,1.05,.06);P(paper(.6),S('6.4'),.5)
n=int(.06*SR);[P(np.sin(2*np.pi*2100*np.arange(n)/SR)*np.exp(-np.arange(n)/SR*90),S('6.7')+.2+i*.5,.25) for i in range(6)];P(bell(392,3.4),S('6.7')+.4,.26)
for i in range(7):P(cannon(),S('6.8')+.15+i*.42,.95*(1-.07*i),-.6+.2*i)
P(whistle(2.6),S('6.9')+.35,.42);P(hiss(3.2),S('6.9')+.3,.3);P(groan(2.2,72),S('6.10')+.1,.5);chug(S('6.10')+.2,E('6.10'),1.0,2.4,.75);P(hiss(2.4),S('6.10')+.3,.3);chug(S('6.11'),E('6.11'),3.0,3.4,.42,-.2,.4);chug(S('6.11')+.11,E('6.11'),3.0,3.4,.32,-.6,0);chug(S('6.12'),E('6.12'),3.6,3.8,.3);P(paper(.8),S('6.13'),.5);chug(S('6.14'),E('6.14'),3.2,3.4,.45,-.6,.4);chug(S('6.15'),E('6.15'),1.4,1.4,.42);chug(S('6.16'),E('6.16'),.9,.9,.30);P(paper(.8),S('6.17'),.35);chug(S('6.18'),E('6.18'),5.4,5.6,.6,-.9,.7);P(creak(1.3,16,28,.95),S('6.18')+.3,.3,.3);P(whistle(1.1),S('6.18')+.9,.16,.2);chug(S('6.19'),E('6.19'),3.8,3.2,.32)
P(creak(1.5,60,20,1.5),S('6.20')+.1,.22);P(groan(1.7,95),S('6.20'),.5);P(boom(50,1.4),S('6.20')+1.3,.5);P(hiss(3),S('6.20')+1.35,.6);P(whistle(1.6),at(6,94.4)+.1,.10,-.2)
# 7
P(paper(.6),S('7.2'),.5);P(thud(75),S('7.2')+.5,.8);P(paper(.7),S('7.4'),.35);P(whistle(.9),S('7.5')+.2,.15,-.3);[P(thud(160+i*20),S('7.6')+.5+.5+i*.35,.4,-.2+.3*i) for i in range(3)];chug(S('7.8'),E('7.8'),4.6,4.8,.55,-.5,.5);P(whistle(1),S('7.8')+.3,.14);chug(S('7.10'),E('7.10'),4.2,3.6,.4,-.2,.5,.15);P(whoosh(2.2),S('7.12')+.6,.7);P(boom(40,3),S('7.12')+1.4,.8)
# 8
feet(S('8.2'),E('8.2'),4,.22,1.1,.1);P(paper(.8),S('8.3'),.45);[P(coin(),S('8.3')+.4+i*.09+R.uniform(0,.04),.10,-.4+R.uniform(-.2,.2)) for i in range(34)];[P(coin(),S('8.4')+.2+i*.06+R.uniform(0,.03),.08,.4) for i in range(60)];P(creak(1.3,14,24,.9),S('8.5')+.4,.25);P(creak(1.3,20,14,.9),S('8.5')+2.6,.25);P(boom(46,2.4),at(8,30.0),.7);P(boom(34,4),S('8.7')+.1,.6);P(paper(.8),S('8.8'),.35)
for i in range(13):P(ping(R.uniform(900,1900)),S('8.10')+.2+i*.27+R.uniform(-.05,.05),.42 if i%3==0 else .22,R.uniform(-.7,.7))
for k in('8.9','8.11'):
    for i in range(int((E(k)-S(k))/.22)):P(ping(R.uniform(1000,2100)),S(k)+.1+i*.22+R.uniform(-.08,.08),.055,R.uniform(-.9,.9))
    feet(S(k),E(k),8,.14,1.1,.2)
feet(S('8.12'),E('8.12'),10,.4,1.1,.05)
for t in np.arange(S('8.14')+3.6,S('8.14')+7,1.7):P(boom(33,1.6),t,.35)
P(bell(146.8,8),at(8,72.96)-.1,.55);P(boom(32,4.5),at(8,72.96)-.05,.95);P(paper(1.0),S('8.17'),.25)
for t in(88.3,89.3,90.1):P(thud(65),at(8,t)-.02,.8);P(ping(700),at(8,t)-.02,.12)
# 9: the first scene again
feet(S('9.1'),E('9.1'),4,.42);feet(S('9.2'),E('9.2'),15,.45);feet(S('9.4'),E('9.4'),12,.6);feet(S('9.6'),E('9.6'),16,.42)
for t,d,a,b,br,g,p in[(S('9.1')+.2,1.5,16,34,.85,.45,-.2),(S('9.1')+1.7,1.3,28,18,.95,.32,.3),(S('9.4')+.3,1.3,18,42,.8,.36,-.3),(S('9.4')+2.4,1.4,24,48,.9,.3,.3),(S('9.5')+.1,2.0,11,34,.74,.5,0),(S('9.5')+2.2,1.5,26,13,.78,.34,-.1),(S('9.6')+.4,1.5,15,34,.8,.28,.2),(S('9.7')+.2,2.6,9,44,.7,.42,.1)]:P(creak(d,a,b,br),t,g,p)
for t,d,f,g in[(S('9.2')+.4,3.4,60,.5),(S('9.3')+.2,3.4,50,.6),(S('9.6')+.3,3.2,58,.5)]:P(groan(d,f),t,g)
P(boom(),S('9.2'),.5);P(boom(),S('9.6'),.6);P(ping(520),S('9.8')+.02,.4);P(whoosh(2.4),S('9.8')+.2,.4);P(whistle(1.3,1,(311,370,466)),S('9.9')+.2,.10);P(whoosh(1.6),S('9.15')-1.0,.8);P(boom(38,3),S('9.15')-.35,.7)
for i in range(16):P(ping(R.uniform(800,1500)),S('9.15')+.9+i*.42+R.uniform(-.05,.05),.13*min(1,i/4),R.uniform(-.8,.8))
P(whoosh(3.4),S('10.1')-2.3,.7)
# 10
P(whistle(1.6,1,(311,370,466)),S('10.1')+1.6,.12,-.2);P(chime(),S('10.1')+4.5,.10,.3)
for n,x in((10,12.2),(10,15.8),(10,22.2),(4,61.3+.9*TEMPO),(7,51.4+.9*TEMPO)):P(thud(420),at(n,x),.5);P(bell(1318.5,1.0),at(n,x)+.03,.14)
P(whistle(1.4,1,(311,370,466)),S('10.3')+.8,.05,-.3)
FX=wet(FX,STREET,.45)
for a,b in((S('8.1')-.6,E('8.2')),(S('8.10'),E('8.10')),(S('9.15'),E('9.16'))):
    i,j=int(a*SR),int(b*SR);w=wet(FX[i:j].copy(),CAVE,1.6);f=int(.05*SR);w[:f]*=np.linspace(0,1,f)[:,None];w[-f:]*=np.linspace(1,0,f)[:,None];FX[i:j]=w
FX[k0:k1]*=np.linspace(1,0,k1-k0)[:,None]**6
# ---------- music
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
def pl(m):
    if m not in PC:PC[m]=pluck(m)
    return PC[m]
MU=Z();TN=Z();SEQ=[];CH={'Dm':(38,[50,53,57]),'Bb':(34,[50,53,58]),'F':(41,[53,57,60]),'C':(36,[52,55,60]),'Gm':(43,[50,55,58]),'A':(33,[49,52,57]),'D':(38,[50,54,57]),'G':(43,[50,55,59]),'Eb':(39,[51,55,58]),'D5':(38,[50,57]),'Am':(33,[48,52,57]),'Bm':(35,[50,54,59])}
def seq(items,end):
    items=[(at(n,x) if n else x,*r) for n,x,*r in items]+[(end,)]
    for (t,c,pat,g),nx in zip([i for i in items if len(i)>1],items[1:]):
        d=nx[0]-t;root,ns=CH[c];SEQ.append((t,d,c,pat,g))
        if 'd' in pat:put(MU,cello(root,d,.3,.9,.45),t-.15,g*.62)
        if 'p' in pat:
            for i,m in enumerate(ns):put(MU,cello(m,d,1,.8,.42),t-.1,g*.30,(-.45,.0,.45)[i%3])
        if 'h' in pat:
            for i,m in enumerate(ns[-2:]):put(MU,cello(m+12,d,1,1.0,.36),t-.1,g*.17,(-.5,.5)[i])
        if 't' in pat:
            u=t;k=0
            while u<t+d-.1:put(MU,pl([root+7 if root<40 else root-5,root+12,root+12,root][k%4]+(12 if root<36 else 0)),u,g*.26,(-.25,.1,.25,0)[k%4]);u+=.82;k+=1
        if 'o' in pat or 'O' in pat:
            s=.205 if 'O' in pat else .30;u=t;k=0;ar=[ns[0],ns[-1],ns[1%len(ns)],ns[-1],ns[0]+12,ns[-1],ns[1%len(ns)]+12,ns[-1]]
            while u<t+d-.05:put(MU,pl(ar[k%8]),u,g*(.27 if k%4==0 else .17),.35*(-1)**k);u+=s;k+=1
        if 'b' in pat or 'B' in pat:
            s=.41 if 'b' in pat else .3075;u=t;k=0
            while u<t+d-.1:
                lo='x..x..x.' if 'b' in pat else 'x.xx.xx.'
                if lo[k%8]=='x':put(MU,DH[0],u,g*.75)
                else:put(MU,DH[1],u,g*.22,.2)
                u+=s;k+=1
def tune(t,notes,g=.3,ins='f'):
    for dt,m,d in notes:put(MU,flute(m,d) if ins=='f' else pl(m) if ins=='p' else cello(m,d),t+dt,g,.12)
THEME=[(0,62),(.85,65),(1.7,64),(2.9,57)]
def theme(t,g=.3,maj=0,oct_=0):
    for dt,m in THEME:m=m+(1 if maj and m==65 else 0)+oct_;put(MU,pl(m),t+dt,g,.1);put(MU,pl(m-12),t+dt+.012,g*.4,-.2)
seq([(2,-.8,'D','o',.8),(2,4.7,'G','o',.8),(2,7.6,'D','o',.7),(2,11.6,'Dm','t',.9),(2,15.2,'Dm','tb',.9),(2,19.5,'Dm','dpb',.9),(2,23.9,'Bb','dpb',1.0),(2,27.0,'Gm','d',.8),(2,28.5,'Dm','dO',.8),(2,29.5,'F','dph',1.0),(2,30.8,'Dm','d',1.0),(2,33.2,'Gm','t',.7),(2,36.3,'Bb','do',.8),(2,40.3,'Gm','dp',.8),(2,43.4,'A','dp',.8),(2,46.0,'Dm','d',.7),(2,49.1,'Bb','dp',.95),(2,51.1,'Gm','dp',.9),(2,55.2,'A','dph',1.0),(2,58.6,'A','dphO',1.05),(2,61.3,'Dm','dphb',1.35)],S('3.1')-.1)
tune(at(2,11.9),[(0,69,1.0),(1.1,67,.4),(1.55,65,1.3)],.13);theme(S('2.17')+.9,.42)
seq([(3,-.3,'Gm','dp',.8),(3,5.1,'Dm','dO',.7),(3,10.5,'Dm','t',.8),(3,17.4,'Bb','td',.8),(3,20.0,'Gm','d',.8),(3,23.3,'Dm','db',.85),(3,26.5,'Dm','dO',.75),(3,30.2,'Bb','dO',.75),(3,33.9,'F','dph',.95),(3,36.6,'C','dph',.9),(3,39.4,'F','do',.75),(3,44.8,'Dm','do',.75),(3,47.8,'Bb','to',.75),(3,54.1,'Gm','dp',.8),(3,60.0,'Dm','d',.8),(3,65.4,'A','dp',.95)],S('4.1')-.1)
seq([(4,-.5,'Dm','dp',1.0),(4,4.0,'Bb','dp',.95),(4,6.6,'Dm','db',.95),(4,12.8,'Gm','to',.7),(4,19.6,'Dm','d',.9),(4,24.0,'Dm','dp',1.0),(4,27.0,'F','dpo',.9),(4,31.7,'Gm','ob',.7),(4,37.2,'Dm','dpb',.95),(4,41.2,'Dm','dOB',1.0),(4,43.5,'Bb','dOB',1.05),(4,46.4,'F','o',.7),(4,49.8,'Dm','d',.6),(4,54.7,'F','dphB',1.25),(4,56.7,'Dm','tb',.75),(4,60.3,'Bb','tb',.75),(4,63.7,'Gm','d',.9),(4,67.3,'A','dp',1.0)],S('5.1')-.1)
seq([(5,-.6,'Dm','d',1.1),(5,4.65,'Eb','dp',1.2),(5,9.6,'Dm','d',1.0),(5,12.4,'Dm','t',.75),(5,18.8,'Dm','dpB',1.0),(5,22.9,'Gm','t',.75),(5,30.0,'Dm','t',.7),(5,32.3,'Bb','do',.7),(5,36.4,'Gm','dp',.75),(5,40.7,'Dm','d',.8),(5,47.9,'Dm','dO',.75),(5,51.9,'Bb','dp',.8),(5,55.5,'A','dp',.95),(5,58.3,'Dm','dp',1.1)],S('6.1')-.6)
seq([(6,-1.2,'F','dph',1.1),(6,1.6,'Bb','dpho',1.05),(6,5.6,'F','dob',.9),(6,8.5,'C','dob',.9),(6,11.9,'Dm','to',.8),(6,15.0,'Bb','to',.8),(6,18.2,'F','o',.75),(6,22.7,'Gm','dp',.75),(6,28.7,'Dm','dt',.7),(6,34.4,'A','dO',.8),(0,S('6.10'),'F','dphB',1.3),(0,S('6.10')+3.0,'Bb','dphB',1.2),(6,45.6,'F','oB',.8),(6,49.2,'C','oB',.8),(6,52.2,'Bb','dphB',.95),(6,57.0,'Dm','to',.75),(6,61.3,'Gm','tp',.85),(6,64.5,'Dm','tp',.85),(6,68.6,'Bb','dph',1.0),(6,71.9,'A','dph',1.05),(6,75.4,'F','dO',.9),(6,79.0,'Bb','dOB',1.0),(6,82.7,'C','dphB',1.1),(0,at(6,89.6)-.5,'F','dph',1.2),(6,92,'C','dph',1.0)],S('7.1')-.3)
tune(at(6,64.7),[(0,74,.9),(1.0,72,.4),(1.45,70,.4),(1.9,69,1.8)],.12);theme(at(6,89.0)+.2,.3,0,12)
seq([(7,-.7,'F','oB',.85),(7,5.0,'Bb','o',.75),(7,9.3,'Gm','d',.7),(7,15.4,'F','oB',.85),(7,20.4,'C','oB',.9),(7,25.5,'Dm','dp',.8),(7,29.5,'Bb','oB',.95),(7,33.2,'F','oB',.95),(7,36.8,'F','dph',1.05),(7,39.4,'C','dph',.95),(7,42.0,'Bb','tp',.85),(7,46.6,'Gm','td',.85),(7,49.4,'Dm','to',.75),(7,53.4,'Bb','to',.75),(7,55.7,'A','dp',.95)],at(7,58.4))
seq([(0,at(7,58.7)+.4,'Dm','d',1.0),(8,5.2,'Dm','d',.8),(8,8.0,'Gm','do',.6),(8,14.0,'Dm','do',.6),(8,18.6,'Bb','dO',.65),(8,23.0,'Gm','t',.75),(8,29.0,'A','dp',.9),(8,31.8,'Dm','dp',1.1),(8,36.4,'Bb','dO',.8),(8,40.5,'Dm','dpb',.95),(8,45.4,'Gm','dpb',.95),(8,48.9,'Bb','dphb',1.05),(8,53.6,'Dm','dpB',1.05),(8,59.6,'Gm','dp',.75),(8,63.2,'Dm','d',.8)],at(8,68.3))
# the lamps: one slow cello, then almost nothing
for n,x,m,d,g in[(8,69.0,50,2.6,.42),(8,71.2,53,2.0,.40),(8,73.6,57,3.4,.50),(8,75.6,56,2.6,.42),(8,78.1,53,2.8,.42),(8,80.8,50,3.4,.44),(8,83.2,46,3.2,.40),(8,86.0,45,3.4,.36),(8,89.4,43,2.6,.32)]:put(MU,cello(m,d),at(n,x),g,-.1);put(MU,cello(m-12,d),at(n,x),g*.55,.15)
seq([(8,72.96,'Dm','p',.75),(8,78.0,'Bb','p',.7),(8,83.0,'Gm','p',.55),(8,86.0,'Dm','d',.5)],at(8,91.2))
seq([(9,2.0,'Dm','d',.7),(9,5.6,'Bb','d',.7),(9,9.1,'Gm','dp',.8),(9,13.0,'Dm','dp',.8),(9,15.9,'Bb','dp',.8),(9,18.7,'A','dp',.8),(9,22.7,'Dm','dph',1.05),(9,26.1,'Bb','dph',1.0),(9,29.6,'C','dph',1.1),(9,32.2,'F','dphO',1.15),(9,36.3,'C','dphO',1.05),(9,40.0,'Bb','dpo',.95),(9,44.1,'Gm','tp',.8),(9,49.6,'F','dpo',.9),(9,53.4,'Dm','d',.7),(9,56.2,'Gm','dp',.75),(9,58.7,'Bb','dph',.95),(0,at(9,61.52)+.1,'C','dph',1.15),(0,at(9,61.52)+2.0,'A','dphO',1.25),(10,-.9,'D','dph',1.35),(10,3.3,'G','dpo',.9),(10,9.0,'D','o',.8),(10,13.3,'G','o',.8),(10,16.8,'Bm','o',.8),(10,20.4,'G','po',.85),(10,23.5,'D','dph',1.0),(0,at(10,26.16)+.8,'G','dph',1.1),(0,at(10,26.16)+4.0,'D','dph',1.15)],DUR-1.6)
theme(S('9.1')+.5,.42);theme(at(9,18.8),.36);theme(at(9,56.3),.34);theme(at(10,26.16)+1.0,.42,1);theme(at(10,26.16)+4.6,.34,1,12)
tune(at(9,40.2),[(0,69,1.2),(1.3,72,.5),(1.85,70,.5),(2.4,69,1.8)],.12);tune(at(10,3.6),[(0,69,1.2),(1.3,71,.5),(1.85,74,1.8)],.11)
# string section on every chord, one octave above the cellos; tanpura (Pa Sa Sa Sa) where the harmony allows a D drone
for t,d,c,pat,g in SEQ:
    up=[m+12 for m in CH[c][1]];big='h' in pat;q=.30 if big else .22 if 'p' in pat else .15
    for m in up:put(MU,section(m,d,1.0 if big else .55),t-.25,g*q)
    if big:put(MU,section(up[-1]+12,d,.8),t-.2,g*.13)
u=T0+.6;k=0
while u<DUR-6:
    c=next((c for t,d,c,_,_ in SEQ if t-.05<=u<t+d),None)
    if c in('Dm','D','Bb','F','Gm','G'):put(TN,tanpura([57,62,62,50][k%4]),u,.5 if k%4 else .6,(-.3,.1,.3,-.1)[k%4])
    u+=.92 if k%4<3 else 1.25;k+=1
MU+=TN*(.16*rms(MU[np.abs(MU)>1e-4])/rms(TN[np.abs(TN)>1e-4])*2.2)
MU=wet(MU,HALL,1.0);MU[k0:k1]=0;f=int(.9*SR);MU[k0-f:k0]*=np.linspace(1,0,f)[:,None]
# ---------- mix
import pyloudnorm as pyl
Mt=pyl.Meter(SR);L=lambda x:Mt.integrated_loudness(x[int(46*SR):])
to=lambda x,l:x*np.float32(10**((l-L(x))/20))
VO=to(VO,-15.0);d=np.sqrt(bp((VO.mean(1))**2,None,3,1).clip(0));duck=(1-.38*np.clip(d/.08,0,1)).astype(np.float32)[:,None]
AM=to(AM,-33)*duck;FX=to(FX,-26)*(1-(1-duck)*.7)
# music: clearly audible, about 9 dB under the voice, stepping back mostly in the range that carries the words
sp=np.sqrt(bp((VO.mean(1))**2,None,1.6,1).clip(0));sp=np.clip(sp/.07,0,1).astype(np.float32)[:,None];MU=to(MU,-20.0);mid=np.stack([bp(MU[:,i],900,4200,1) for i in(0,1)],1).astype(np.float32);MU=(MU-.42*sp*mid)*(1-.40*sp)
for n,x in[('voice',VO),('ambience',AM),('effects',FX),('music',MU)]:print(f'{n:9s}{L(x):7.1f} LUFS  peak {20*np.log10(np.abs(x).max()):.1f} dB')
mix=VO+AM+FX+MU;mix*=np.float32(10**((-14.6-L(mix))/20));c=.84;ab=np.abs(mix);mix=np.where(ab>.6,np.sign(mix)*(.6+(c-.6)*np.tanh((ab-.6)/(c-.6))),mix)
tt=np.arange(N)/SR;mix*=np.interp(tt,[45.0,45.4,DUR-2.0,DUR-.05],[0,1,1,0])[:,None]
h,_=sf.read(HM);n=int(45.4*SR);h=h[:n].copy();f=int(.6*SR);h[-f:]*=np.linspace(1,0,f)[:,None];mix[:n]+=h
sf.write(OUT,mix,SR,subtype='PCM_24');print('mix',round(Mt.integrated_loudness(mix),1),'LUFS peak',round(20*np.log10(np.abs(mix).max()),1),'dur',N/SR)
print('silence after sec 8',round(20*np.log10(np.sqrt((mix[int((quiet+1.2)*SR):int((quiet+2.0)*SR)]**2).mean())+1e-9),1),'dB')
for k in range(45,int(DUR),1):
    pass
w=SR*5;print('5 s levels',[int(20*np.log10(rms(mix[i:i+w])+1e-9)) for i in range(0,N-w,w)])
