# Soundtrack for "The one at the bottom". All synthesised, synced from cues.json (render.js writes it).
# usage: audio.py cues.json out.wav
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
C=json.load(open(sys.argv[1])); T=C['T']; DUR=C['DUR']; SR=48000; N=int(round(DUR*SR)); rng=np.random.default_rng(5)
fx=np.zeros((N,2)); mu=np.zeros((N,2)); t=np.arange(N)/SR
def flt(x,lo=None,hi=None,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos')
    return sosfilt(s,x)
ns=lambda d:rng.standard_normal(int(d*SR)); tt=lambda d:np.arange(int(d*SR))/SR; nm=lambda x:x/np.max(np.abs(x)); m=lambda k:440*2**((k-69)/12)
def put(bus,s,at,g=1.,pan=0.):
    i=int(round(at*SR))
    if i>=N: return
    if i<0: s=s[-i:]; i=0
    s=s[:N-i]; a=(pan+1)*np.pi/4; bus[i:i+len(s),0]+=s*g*np.cos(a)*1.3; bus[i:i+len(s),1]+=s*g*np.sin(a)*1.3
def swp(f0,f1,d,k=1.): x=tt(d); f=f0*(f1/f0)**((x/d)**k); return np.sin(2*np.pi*np.cumsum(f)/SR)
# ---- one-shots
def step(): x=tt(.14); return nm(flt(ns(.14),180,2400)*np.exp(-x/.02)+np.sin(2*np.pi*85*x)*np.exp(-x/.022)*.8)
def whoosh(d=.3,lo=350,hi=2600): x=tt(d); return nm(flt(ns(d),lo,hi)*np.sin(np.pi*x/d)**2.2)
def thud(f=62,d=.5): x=tt(d); return nm(np.sin(2*np.pi*(f*x+9*(1-np.exp(-x*32))))*np.exp(-x/(d/4.5))+flt(ns(d),150,1800)*np.exp(-x/.02)*.5)
def slap(): x=tt(.12); return nm(flt(ns(.12),700,6500)*np.exp(-x/.011)+np.sin(2*np.pi*190*x)*np.exp(-x/.02)*.6)
def stone(d=.4): x=tt(d); g=np.interp(x,np.linspace(0,d,int(d*70)+2),rng.random(int(d*70)+2)**2); return nm(flt(ns(d),250,3800)*g*np.sin(np.pi*x/d)**.6)
def peb(): x=tt(.07); f=rng.uniform(900,2600); return nm(np.sin(2*np.pi*f*x)*np.exp(-x/.009)+flt(ns(.07),1500,7000)*np.exp(-x/.006)*.6)
def cloth(d=.35): x=tt(d); fl=.55+.45*np.sin(2*np.pi*rng.uniform(13,19)*x+rng.uniform(0,6)); return nm(flt(ns(d),300,3000)*fl*np.sin(np.pi*x/d)**1.2)
def boom(d=2.4,f=38): x=tt(d); return nm(np.sin(2*np.pi*(f*x+24*(1-np.exp(-x*9))))*np.exp(-x/(d/3.6))+flt(ns(d),None,160)*np.exp(-x/(d/5))*2.2)
def bell(f,d=1.6): x=tt(d); return sum(a*np.sin(2*np.pi*f*q*x)*np.exp(-x/(d*k)) for q,a,k in((1,1,.32),(2.01,.45,.2),(2.99,.25,.13),(4.2,.12,.08)))
def spark(d=.5): x=tt(d); return nm(flt(ns(d),3500,12000)*np.exp(-x/.07)*(rng.random(len(x))>.4))
def vox(d,f,v='a',up=1.04): # one shouting voice
    x=tt(d); fr=f*(1+(up-1)*np.sin(np.pi*x/d))*(1+.012*np.sin(2*np.pi*rng.uniform(4,7)*x)); ph=np.cumsum(fr)/SR; s=2*(ph%1)-1+ns(d)*.10; F={'a':((760,1.),(1250,.6),(2700,.22)),'e':((520,1.),(1850,.6),(2600,.25)),'o':((480,1.),(880,.6),(2500,.12))}[v]
    return nm(sum(g*flt(s,q*.86,q*1.16) for q,g in F))*np.minimum(1,x/.05)*np.minimum(1,(d-x)/(d*.45))
def crowd(a,b,n,g,vs='aeo',lo=130,hi=300,env=None): # many voices between a and b
    for _ in range(n): d=rng.uniform(.35,.95); at=rng.uniform(a,max(a+.01,b-d*.8)); q=env(at) if env else 1; put(fx,vox(d,rng.uniform(lo,hi),rng.choice(list(vs)),rng.uniform(1.03,1.18)),at,g*rng.uniform(.4,1.)*q,rng.uniform(-.85,.85))
def heave(at,g):
    for _ in range(16): put(fx,vox(rng.uniform(.26,.38),rng.uniform(95,170),'e',1.12),at+rng.uniform(-.02,.03),g*rng.uniform(.5,1),rng.uniform(-.7,.7))
def grunt(at,g=.2,p=0,f=135): put(fx,vox(.2,f,'o',1.1),at,g,p)
# ---- wind bed (stronger at the top)
hgt=np.interp(t,[0,8,8.9,11.79,11.8,14.09,14.1,15.8,16.7,17.09,17.1,19.19,19.2,24.2,25.2,26.2,28.69,28.7,29.8,31,33.2,DUR],[.10,.10,.75,.8,.18,.22,.6,.7,.5,.18,.6,.6,.24,.22,.14,.6,.6,.16,.5,.6,.55,.65])
gu=np.interp(t,np.arange(0,DUR+1,.41),rng.uniform(.5,1.,len(np.arange(0,DUR+1,.41)))); w0=flt(ns(DUR+.1)[:N],180,900); w1=flt(ns(DUR+.1)[:N],1000,3000)
for ch,q in((0,1.),(1,.92)): fx[:,ch]+=(w0*1.3+w1*.35)*hgt*gu*.20*q
# ---- story
put(fx,whoosh(.26,500,3600),T['jump']-.08,.35,-.4); put(fx,step(),T['jump'],.5,-.4); grunt(T['jump']-.02,.22,-.4,170)
for k in range(3): put(fx,slap(),.60+k*.07,.30,-.45); put(fx,stone(.16),.62+k*.07,.18,-.45)
put(fx,thud(58,.55),T['land'],.95,-.35); put(fx,stone(.4),T['land']+.05,.22,-.35); grunt(T['land']+.05,.22,-.35,120); crowd(1.0,1.6,9,.05,'o',110,200)
for k in range(3): put(fx,step(),T['step']+.08+k*.15,.36,.3-.2*k)
put(fx,thud(70,.4),T['kneel']+.07,.70,0); put(fx,stone(.25),T['kneel']+.1,.2); put(fx,slap(),T['hands']-.06,.45,-.25); put(fx,slap(),T['hands']+.02,.4,-.2)
for k in range(3): put(fx,step(),3.98+k*.1,.3,.4-.15*k)
put(fx,slap(),4.44,.4,.05); put(fx,step(),4.70,.45,.1); put(fx,cloth(.25),4.75,.2); put(fx,thud(84,.35),5.04,.6); grunt(5.06,.28,0,110); put(fx,slap(),5.32,.35,-.2); put(fx,stone(.3),5.5,.14,-.2); put(fx,cloth(.3),5.7,.15); put(fx,slap(),6.0,.25,-.2)
for r in T['runs']:
    for k in range(4): put(fx,step(),r+.06+k*.13,.42,.6-.12*k)
    put(fx,whoosh(.25,400,3000),r+.42,.32,.2); put(fx,thud(88,.3),r+.72,.55); grunt(r+.74,.24,0,112)
    for k in range(6): put(fx,slap(),r+.85+k*.13,.24*.86**k,.1*(-1)**k)
for k in range(30): put(fx,slap(),6.3+k*.085,.07,rng.uniform(-.5,.5))
d=.95; x=tt(d); put(fx,nm(flt(ns(d),250,5200)*(x/d)**2.2),T['whip1']-.02,.60); put(fx,swp(130,620,d,1.3)*(x/d)**1.8,T['whip1'],.12)
put(fx,thud(48,.8),T['top'],.8)
for q in(8.95,9.35,9.75,10.1,11.4): put(fx,cloth(.45),q,.30,.45)
for q in(9.0,9.45): put(fx,stone(.2),q,.16,-.2)
grunt(9.02,.18,0,140); grunt(T['grab1']-.12,.24,0,150)
for g_,a in((T['grab1'],1.),(T['grab2'],.8)): put(fx,slap(),g_,.75*a); put(fx,boom(1.1,52),g_,.62*a); put(fx,spark(.6),g_,.35*a); put(fx,bell(m(86 if a==1 else 90),1.6),g_+.01,.13)
put(fx,stone(.4),11.25,.25); grunt(11.3,.28,0,135)
put(fx,cloth(.3),T['lift'],.2); put(fx,step(),T['lift']+.05,.35)
for k in range(5): put(fx,cloth(.3),12.2+k*.24,.16*(1-k*.15),.1)
put(fx,whoosh(.9,200,1500),12.35,.25)
crowd(14.1,15.75,70,.13,env=lambda a:1-.55*max(0,(a-15.1)/.6)); crowd(14.1,14.6,16,.12,'a',240,420)
for k in range(5): put(fx,step(),14.45+k*.23,.35,0)
for q in(14.3,15.0,15.5,17.2,17.8,18.4): put(fx,cloth(.45),q,.26,.3)
d=.95; x=tt(d); put(fx,nm(flt(ns(d),200,4200)*(x/d)**1.8),T['dive']-.05,.62); put(fx,swp(700,90,d,.8)*(x/d)**1.2*.5,T['dive'],.20); put(fx,boom(1.6,40),16.78,.75)
for k in range(8): put(fx,step(),T['turn']+.25+k*.21,.26*.88**k,.12*(-1)**k)
for k in range(30): put(fx,step(),18.2+rng.uniform(0,1.),.07,rng.uniform(-.9,.9))
put(fx,cloth(.4),T['drop']-.1,.10); put(fx,thud(64,.45),T['slump']+.02,.5); put(fx,stone(.25),T['slump']+.06,.14)
q=20.75; gp=.92                                           # heartbeat, slower then faster
while q<T['clasp']-.1: put(fx,boom(.5,50),q,.36); put(fx,boom(.4,45),q+.16,.24); gp=.92 if q<22.2 else .66; q+=gp
for k in range(9): put(fx,peb(),21.05+k*.09+rng.uniform(0,.05),.15,rng.uniform(-.3,.5))
put(fx,cloth(.5),T['hand']+.05,.14,.1); put(fx,bell(m(81),2.4),T['hand']+.7,.08); put(fx,cloth(.3),T['look']+.05,.10); put(fx,whoosh(.4,300,1700),T['reach'],.20)
K=T['clasp']; put(fx,slap(),K,1.0); put(fx,thud(60,.5),K,.85); put(fx,spark(.6),K,.3); put(fx,bell(m(86),2.),K,.18); put(fx,bell(m(93),1.8),K+.04,.10)
H=T['hit']; d=H-K-.02; x=tt(d); put(fx,nm(flt(ns(d),300,8000)*(x/d)**2.2),K+.02,.55); put(fx,swp(80,640,d,1.3)*(x/d)**1.5,K+.02,.20)
put(fx,boom(3.,34),H,1.4); put(fx,nm(flt(ns(1.3),900,9000)*np.exp(-tt(1.3)/.28)),H,.42); crowd(H,H+1.0,26,.09,'a')
for q in(24.4,24.85,28.8,29.2): put(fx,cloth(.4),q,.25,.3)
d=1.05; x=tt(d); put(fx,nm(flt(ns(d),250,5600)*(x/d)**2),T['whip2']-.02,.62); put(fx,thud(46,.9),26.17,.75)
for a in [26.45]+T['tug']: heave(a,.17); put(fx,stone(.4),a+.03,.32); put(fx,thud(55,.45),a+.05,.6); [put(fx,step(),a+rng.uniform(0,.12),.18,rng.uniform(-.8,.8)) for _ in range(7)]
put(fx,step(),T['rise']+.35,.3); put(fx,stone(.3),T['rise']+.2,.14); heave(T['rise'],.10)
d=T['crest']-T['fly']; x=tt(d); put(fx,nm(flt(ns(d),220,5200)*np.sin(np.pi*x/d)**1.1),T['fly'],.68); put(fx,swp(90,760,d,1.1)*np.sin(np.pi*x/d)*.6,T['fly'],.17); put(fx,cloth(.6),T['crest']-.2,.4,.2); put(fx,boom(1.4,44),T['crest'],.6)
heave(31.68,.12); put(fx,slap(),31.72,.35,-.3); put(fx,slap(),31.78,.35,.3); put(fx,stone(.4),T['over'],.25); put(fx,cloth(.4),T['over']+.3,.2); put(fx,thud(66,.45),T['feet'],.75); put(fx,step(),T['feet']+.04,.4)
put(fx,cloth(.4),T['cape0']-.1,.4,-.3); put(fx,whoosh(.55,250,2200),T['cape0']+.15,.36,-.1); put(fx,cloth(.5),T['cape1']-.25,.4); put(fx,boom(1.6,42),T['cape1'],.7); put(fx,bell(m(86),2.),T['cape1'],.13)
for k in range(26): put(fx,thud(rng.uniform(60,85),.3),T['kneelall']+.35+rng.uniform(0,.5),.13,rng.uniform(-.9,.9))
for q in(35.0,35.4,35.8): put(fx,cloth(.5),q,.30,.3)
crowd(35.1,36.35,46,.075)
# ---- music, 120 bpm; the drop is bar one at T.hit
B=.5
def pluck(f,d=.5,b=3.): x=tt(d); return sum(np.sin(2*np.pi*f*k*x+.3*k)*np.exp(-x*(4+b*k))/k for k in range(1,9))*np.minimum(1,x/.003)
def piano(f,d=2.4): x=tt(d); return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*x)*np.exp(-x*(1.3+.9*k))/k**1.3 for k in range(1,10))*np.minimum(1,x/.004)+flt(ns(d),300,2200)*np.exp(-x/.008)*.04
def stab_(ks,d=.34):
    x=tt(d); y=sum(sum(np.sin(2*np.pi*m(k+dt)*h*x+h)/h for h in range(1,12)) for k in ks for dt in(-.06,.07))/len(ks); return flt(y,None,3400)*np.exp(-x/(d*.42))*np.minimum(1,x/.006)
def taiko(f=66,d=.7): x=tt(d); return nm(np.sin(2*np.pi*(f*x+10*(1-np.exp(-x*24))))*np.exp(-x/.17)+flt(ns(d),200,1500)*np.exp(-x/.018)*.5)
def kick(): x=tt(.34); return np.sin(2*np.pi*(47*x+13*(1-np.exp(-x*30))))*np.exp(-x/.12)+flt(ns(.34),2000)*np.exp(-x/.002)*.12
def clap(): x=tt(.24); return nm(flt(ns(.24),900,5200)*(np.exp(-x/.055)+.8*np.exp(-np.abs(x-.012)/.004)))
def hat(): x=tt(.06); return nm(flt(ns(.06),7000)*np.exp(-x/.013))
def bass(f,d): x=tt(d); return np.tanh(1.7*(np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x)))*np.minimum(1,x/.006)*np.minimum(1,(d-x)/.03)
def pad(ks,a,b,g,att=.5,rel=.5,br=1400):
    d=b-a; x=tt(d); y=np.zeros((len(x),2))
    for k in ks:
        for j,dt in enumerate((-.08,.08)): f=m(k+dt); y[:,j]+=sum(np.sin(2*np.pi*f*h*x+h*j)/h**1.2 for h in range(1,10))
    e=np.minimum(1,x/att)*np.minimum(1,(d-x)/rel); i=int(a*SR); y=np.stack([flt(y[:,c],None,br) for c in(0,1)],1)*e[:,None]*g/len(ks); n=min(len(y),N-i); mu[i:i+n]+=y[:n]
def choir(ks,a,b,g):
    d=b-a; x=tt(d); e=np.minimum(1,x/.35)*np.minimum(1,(d-x)/.4)
    for k in ks:
        for p in(-.5,.5): f=m(k+rng.uniform(-.06,.06)); ph=np.cumsum(f*(1+.006*np.sin(2*np.pi*rng.uniform(4.6,5.8)*x+rng.uniform(0,6))))/SR; s=2*(ph%1)-1; put(mu,nm(flt(s,560,860)+.6*flt(s,980,1320)+.15*flt(s,2400,3000))*e,a,g/len(ks)*1.6,p)
def drive(a,z,ch,g=1.,dr=1.,lead=0):   # 8th-note string ostinato, bass, drums; one chord a bar
    q=a;k=0
    while q<z-.03:
        c=ch[(k//8)%len(ch)]; put(mu,stab_([c[(0,1,2,1,3,1,2,1)[k%8]%len(c)]+12],.26),q,.20*g,.35*(-1)**k); put(mu,bass(m(c[0]-12),B/2*.86),q,.25*g)
        if k%8==0: put(mu,stab_(c,.7),q,.34*g)
        if dr:
            if k%2==0: put(mu,kick(),q,.80*g*dr)
            if k%8 in(0,3,6): put(mu,taiko(62 if k%8==0 else 80),q,.50*g*dr,.2*(-1)**k)
            if k%4==2: put(mu,clap(),q,.30*g*dr)
            put(mu,hat(),q+(B/4 if k%2 else 0),.09*g*dr,.25)
        q+=B/2;k+=1
Dm=[50,53,57,62];Bb=[46,53,58,62];F=[53,57,60,65];Cc=[48,55,60,64];Gm=[43,55,58,62];A=[45,52,57,61]; D=[50,54,57,62];G=[43,55,59,62];A7=[45,52,57,61];Bm=[47,54,59,62]
drive(0,1.6,[Dm],.75,.8); pad([38,45,50],0,1.7,.30,.02,.1,700)
pad([50,57,62,65],1.6,4.2,.24,.4,.4,1500); [put(mu,piano(m(n)),1.72+k*B,.30,.2*(-1)**k) for k,n in enumerate((69,65,62,64,65))]; [put(mu,taiko(58),1.72+k*2*B,.4) for k in range(3)]
drive(4.2,8.05,[Dm,Bb],.95,.95); pad([38,50,57,62],4.2,8.1,.18,.3,.2,1700)
[put(mu,taiko(70+k*4),8.0+.9*(1-(1-k/9)**1.4),.40+.05*k) for k in range(9)]; pad([50,57,62,69],8.0,8.9,.28,.7,.03,3800)
drive(8.9,11.8,[Bb,F,Cc],1.0,1.0); pad([46,58,62,65,70],8.9,9.9,.26,.02,.1,3000); pad([53,57,65,69,72],9.9,10.9,.26,.05,.1,3000); pad([48,60,64,67,72],10.9,11.85,.28,.05,.1,3400)
pad([50,57,62],11.8,14.1,.30,.05,.4,1100); [put(mu,piano(m(n)),11.9+k*B*.9,.34*(.92**k),.2*(-1)**k) for k,n in enumerate((69,65,64,62,57))]
drive(14.1,15.85,[F,Cc],1.05,1.05); pad([53,60,65,69,72,77],14.1,15.9,.34,.02,.15,3800); choir([65,69,72],14.1,15.95,.20)
pad([38,44,50],15.85,17.15,.36,.3,.1,800)
pad([46,53,58,62],17.1,18.3,.28,.1,.5,1300); pad([45,52,57,60],18.1,19.6,.26,.4,.7,1000); [put(mu,piano(m(n)),17.15+k*.52,.30,.2*(-1)**k) for k,n in enumerate((74,70,69,65))]
for k,(n,h) in enumerate(((62,19.7),(57,20.25),(65,20.9),(64,21.5),(62,22.1),(69,22.6),(72,23.0),(74,23.3))): put(mu,piano(m(n),2.8),h,.34 if k<4 else .28+.02*k,.12*(-1)**k); put(mu,piano(m(n-12),2.8),h+.01,.13)
pad([38,50,53],19.3,22.6,.14,1.,1.,600); pad([46,58,62,65],22.3,K+.05,.22,.8,.1,1700); pad([57,61,64,69,73],K,H-.03,.30,.3,.02,4200)
drive(H,28.75,[D,A7,Bm,G],1.25,1.15); choir([66,69,74],H,H+2.05,.30); choir([69,73,76],H+2,H+3,.30); choir([66,71,74],H+3,H+4.6,.30); pad([38,50,57,62,66,69,74],H,H+2,.46,.01,.2,4000); pad([45,52,57,61,69,73],H+2,H+3.,.40,.05,.2,4000); pad([47,54,59,62,66,71],H+3,28.8,.40,.05,.2,4000)
ML=((74,0),(78,1),(81,2),(86,3),(85,4),(81,5),(78,6),(74,7),(78,8)); [put(mu,bell(m(n),1.4),H+k*B,.17,.35*(-1)**k) for n,k in ML]; [put(mu,stab_([n],.5),H+k*B,.18) for n,k in ML]
drive(28.7,T['crest'],[G,A7],1.0,.85); pad([43,55,59,62,67],28.7,29.75,.32,.1,.1,2200); pad([45,57,61,64,69,73],29.7,T['crest']+.05,.42,.7,.05,4600); choir([69,73,76],29.7,31.0,.30); [put(mu,taiko(74+k*3),30.2+.75*(1-(1-k/9)**1.4),.40+.05*k) for k in range(9)]
put(mu,kick(),T['crest'],1.1); pad([50,57,62,66,74],T['crest'],33.3,.32,.02,.6,2400); drive(31.6,33.2,[Bm,G],.75,.55); [put(mu,piano(m(n)),31.6+k*.4,.34,.2*(-1)**k) for k,n in enumerate((78,81,83,86))]
pad([43,55,59,62,67],33.2,34.5,.36,.2,.15,2200); [put(mu,piano(m(n)),33.25+k*.3,.32,.2*(-1)**k) for k,n in enumerate((74,78,81,86))]
E=T['cape1']; drive(E,35.95,[D],1.2,1.1); pad([38,50,57,62,66,69,74,78],E,DUR,.60,.02,.35,4400); choir([66,69,74,78],E,DUR,.42); [put(mu,bell(m(n),1.4),E+k*B/2,.16,.35*(-1)**k) for k,n in enumerate((74,78,81,86,90,86,93))]; put(mu,taiko(56,1.),35.95,.9); put(mu,kick(),35.95,1.1)
# ---- room, ducking, master
ir=ns(1.6)*np.exp(-tt(1.6)/.32); ir=flt(ir,220,5500); ir/=np.sqrt(np.sum(ir**2))
wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,c_],np.roll(ir,c_*331))[:N] for c_ in(0,1)],1)
fx=wet(fx,.18); mu=wet(mu,.17); dk=np.ones(N)
for h,d_,q in((T['land'],.45,.2),(T['grab1'],.4,.25),(K,.5,.25),(H,.35,.25),(T['crest'],.4,.25),(E,.3,.2)): i=int(h*SR); y=1-d_*np.exp(-tt(q*3)/q); y=y[:N-i]; dk[i:i+len(y)]*=y
mu*=(dk*np.interp(t,[0,1.6,1.7,15.8,15.95,17.05,17.2,19.2,19.5,23.6,H-.06,H-.02,H,DUR],[1,1,1,1,.8,.8,.9,.85,.75,.95,1.,.0,1.08,1.08]))[:,None]
out=fx*1.12+mu*.60; out=np.stack([flt(out[:,q],26) for q in(0,1)],1); lv=np.interp(t,[0,17.0,18.6,23.6,H-.01,H,DUR],[1,1,.80,.95,1,1.22,1.22]); out*=lv[:,None]
out*=1.6/np.percentile(np.abs(out),99.5); out=np.tanh(out); f=int(.18*SR); out[-f:]*=np.linspace(1,0,f)[:,None]
r=lambda z:20*np.log10(np.sqrt(np.mean(z**2))+1e-9); print('fx rms %.1f  music rms %.1f dB'%(r(fx*1.12),r(mu*.60)))
print('per second:',[int(r(out[k*SR:(k+1)*SR])) for k in range(int(DUR))])
wavfile.write(sys.argv[2],SR,(out/np.max(np.abs(out))*.89*32767).astype('int16'))
