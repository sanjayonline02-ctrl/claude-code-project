# Soundtrack for "Who grows it?". Every effect sits on the frame of its action (cues.json from render.js). All synthesised.
# usage: audio.py cues.json out.wav
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
C=json.load(open(sys.argv[1])); T=C['T']; SR=48000; N=int(C['dur']*SR); rng=np.random.default_rng(11)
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
def stab(big=1.):
    x=tt(.4); th=np.sin(2*np.pi*(62*x+16*(1-np.exp(-x*42))))*np.exp(-x/(.07*big)); me=sum(a*np.sin(2*np.pi*f*rng.uniform(.97,1.03)*x)*np.exp(-x/q) for f,a,q in((2150,.5,.05),(3380,.45,.07),(5200,.25,.04)))
    return nm(th*1.1+me*.32+flt(ns(.4),700,5200)*np.exp(-x/.022)*.7)
def scoop():
    x=tt(.34); e=np.minimum(1,x/.05)*np.exp(-x/.09); return nm(flt(ns(.34),700,5200)*e*(.6+.4*(rng.random(len(x))>.5)))
def whoosh(d=.28,lo=350,hi=2600): x=tt(d); return nm(flt(ns(d),lo,hi)*np.sin(np.pi*x/d)**2.2)
def clod(): x=tt(.12); return nm(np.sin(2*np.pi*(rng.uniform(95,170)*x))*np.exp(-x/.02)+flt(ns(.12),500,3200)*np.exp(-x/.014)*.6)
def step(): x=tt(.13); return nm(flt(ns(.13),180,2200)*np.exp(-x/.02)+np.sin(2*np.pi*90*x)*np.exp(-x/.02)*.7)
def pat(): x=tt(.16); return nm(np.sin(2*np.pi*(105*x+5*(1-np.exp(-x*50))))*np.exp(-x/.03)+flt(ns(.16),300,1800)*np.exp(-x/.02)*.4)
def pop(f=520): x=tt(.14); return np.sin(2*np.pi*(f*x+f*.5*x*x*7))*np.exp(-x/.035)
def tick(): x=tt(.04); return nm(flt(ns(.04),3000,8000)*np.exp(-x/.003)+np.sin(2*np.pi*1900*x)*np.exp(-x/.006)*.6)
def bell(f,d=1.6): x=tt(d); return sum(a*np.sin(2*np.pi*f*q*x)*np.exp(-x/(d*k)) for q,a,k in((1,1,.32),(2.01,.45,.2),(2.99,.25,.13),(4.2,.12,.08)))
def drip(f=900): x=tt(.4); return np.sin(2*np.pi*(f*x+f*2.4*x*x))*np.exp(-x/.05)*np.minimum(1,x/.002)
def boom(d=2.4,f=38): x=tt(d); return nm(np.sin(2*np.pi*(f*x+24*(1-np.exp(-x*9))))*np.exp(-x/(d/3.6))+flt(ns(d),None,160)*np.exp(-x/(d/5))*2.2)
def thunder(d=2.6,crack=1.):
    x=tt(d); c=flt(ns(d),1200,9000)*np.exp(-x/.035)*crack; 
    for q in(.03,.075,.12,.2): i=int(q*SR); c[i:]+=(flt(ns(d),900,7000)*np.exp(-x/.03))[:len(x)-i]*crack*rng.uniform(.4,.9)
    return nm(c*.9+flt(ns(d),None,240,3)*np.exp(-x/(d/3.2))*5*(1+.5*np.sin(2*np.pi*5*x)*np.exp(-x)))
def water(d):
    x=tt(d); y=flt(ns(d),900,6500)*.35
    for _ in range(int(d*60)):
        q=rng.uniform(0,max(.01,d-.09)); i=int(q*SR); f=rng.uniform(500,1700); z=tt(.08); y[i:i+len(z)]+=np.sin(2*np.pi*(f*z+f*3*z*z))*np.exp(-z/.02)*rng.uniform(.2,.8)
    return nm(y*np.minimum(1,x/.05)*np.minimum(1,(d-x)/.08))
def rustle(d=.5): x=tt(d); return nm(flt(ns(d),2200,9500)*(np.interp(x,np.linspace(0,d,int(d*42)+2),rng.random(int(d*42)+2)))**2*np.minimum(1,x/.03)*np.exp(-x/(d*.45)))
def creak(d=.6,f=130): x=tt(d); fr=f*(1+.5*x/d+.06*np.sin(2*np.pi*7*x)); y=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))*np.exp(-((np.cumsum(fr)/SR)%1)*9); return nm(flt(y,250,2600)*np.sin(np.pi*x/d)**.7)
def snap(): x=tt(.4); y=np.zeros_like(x); 
def bonk(f=300): x=tt(.25); return np.sin(2*np.pi*(f*x-f*.9*x*x))*np.exp(-x/.06)
# ---- story, in order
for i,p in enumerate(T['pat']): put(fx,pat(),p,.5,-.35); put(fx,pat(),p,.4,.35)
put(fx,water(T['pourI'][1]-T['pourI'][0]+.2),T['pourI'][0]+.1,.20,-.35)
for a,b in T['pourP']: put(fx,water(b-a+.2),a+.1,.30 if a>11 else .22,.3)
for k in range(5): put(fx,step(),2.0+(k+.75)/5.5,.22,-.35) if 2.0+(k+.75)/5.5<2.4 else None
put(fx,whoosh(.2,500,3500),T['scoop0']-.16,.25,-.2)
for k in range(5): put(fx,scoop(),T['scoop0']+.02+k*.085,.5,-.2+.08*(-1)**k); put(fx,pat(),T['scoop0']+.02+k*.085,.3,-.2)
put(fx,whoosh(.18,600,4000),T['scoop1'],.3,-.15); put(fx,pop(620),T['scoop1']+.08,.3,-.15); put(fx,bonk(260),3.5,.34,-.15); put(fx,bonk(190),3.68,.34,-.15)
put(fx,whoosh(.32,500,3800),T['toss']-.1,.4,-.3); put(fx,clod(),T['toss']+.98,.2,-.5)
for d in C['digs']:
    big=d['d']>.5; fast=d['d']<.3; g=.95 if big else .5 if fast else .66; pan=-.15 if big else -.25
    if not fast: put(fx,whoosh(.16,500,3600),d['hit']-.13,.3,pan)
    put(fx,stab(1.8 if big else 1),d['hit'],g,pan); put(fx,scoop(),d['thr']-.04,g*.5,pan)
    for k in range(2 if fast else 5): put(fx,clod(),d['thr']+.3+rng.uniform(0,.35),.12,pan-.2)
c=T['cut']; x=tt(.5); sq=nm(flt(ns(.5),1200,5200)*np.exp(-x/.05)); put(fx,sq,c,.4); put(fx,swp(900,230,.45)*np.exp(-tt(.45)/.2),c+.06,.16)
put(fx,boom(1.4,46),c,.55); put(fx,clod(),c+.95,.3,-.3)
for s,w in C['steps']: put(fx,step(),s,.24 if w=='P' else .22,.3 if w=='P' else -.3)
for k in range(5): put(fx,sum(np.sin(2*np.pi*(q*tt(.13)-q*.7*tt(.13)**2))/n for n,q in((1,330),(2,660),(3,990)))*np.exp(-tt(.13)/.045),12.42+k/6.4,.15,-.3)  # his laugh
sp=T['sprout']; put(fx,pop(300),sp,.6,.15); put(fx,nm(flt(ns(.2),800,6000)*np.exp(-tt(.2)/.02)),sp,.4,.15); put(fx,rustle(.35),sp+.03,.25,.15)
for k,n in enumerate((74,78,81,86,90)): put(fx,bell(m(n),1.6),sp+.04+k*.06,.17,.1*k-.1)
put(fx,bonk(420),13.95,.25,-.3); put(fx,step(),14.72,.35,.2); put(fx,step(),15.08,.35,.2)
# storm bed
def env(p): a,b=zip(*p); return np.interp(t,a,b)
w=env([(0,.03),(9.5,.03),(10,.07),(13.3,.07),(14,.02),(16.7,.02),(17.9,1),(20.42,1.05),(20.72,.10),(21,.06),(21.6,.10),(23.8,.09),(24.2,0),(29.4,0),(30,.04),(35,.04)])
gust=np.interp(t,np.arange(0,36,.37),rng.uniform(.55,1.,98)); n0=ns(C['dur'])[:N]; n1=ns(C['dur'])[:N]
low=flt(n0,110,700); hi=flt(n1,1400,3600); wh=sum(np.sin(2*np.pi*np.cumsum(f*(1+.16*(gust-.75)))/SR) for f in(430,612))*.05
for ch,q in((0,1.),(1,.93)): fx[:,ch]+=(low*1.6+hi*.55+wh*2)*w*gust*.30*q
for k in range(12): put(fx,rustle(.4),17.3+k*.27,.16,.2)
for k in range(6): put(fx,whoosh(.45,300,2400),17.35+k*.55+rng.uniform(0,.2),.24,rng.uniform(-.6,.6))
put(fx,whoosh(.7,300,3000),18.5,.4,-.5); put(fx,swp(520,1300,.7)*np.sin(np.pi*tt(.7)/.7)*.5,18.5,.12,-.5)
put(fx,stab(1.5),T['rock'],.6,.3); put(fx,bonk(150),T['rock'],.5,.3); put(fx,clod(),T['rock']+.55,.35,.45)
put(fx,thunder(2.4,.7),T['bolts'][0]+.02,.55,-.6); put(fx,thunder(2.4,1),T['bolts'][1],.75,.6)
S=T['strike']; put(fx,thunder(2.8,1.5),S,1.25,0); put(fx,boom(2.6,36),S+.01,1.15); put(fx,nm(flt(ns(.5),2500,11000)*np.exp(-tt(.5)/.03)),S,.9)
put(fx,nm(sum(np.sin(2*np.pi*f*tt(1.7)) for f in(3150,)))*np.exp(-tt(1.7)/.55),S+.12,.035)
for k in range(26): put(fx,nm(flt(ns(.05),1500,7000)*np.exp(-tt(.05)/.004)),S+.15+rng.uniform(0,1.8)**1.2,rng.uniform(.05,.2),rng.uniform(-.2,.2))
put(fx,pat(),21.55,.6,.45); put(fx,step(),21.6,.4,.45)
for k in range(4): put(fx,scoop(),22.2+k*.18,.14,.3)
D=T['land']; put(fx,drip(760),D,.75,.1); put(fx,bell(m(86),2.2),D+.02,.10,.1); put(fx,creak(.3,90),23.05,.12,.3)
# down the root: heartbeat speeds up, water shimmer
q=24.1; gp=.42
while q<25.6: put(fx,boom(.5,52),q,.32); put(fx,boom(.4,46),q+.12,.2); q+=gp; gp*=.86
x=tt(1.75); put(fx,nm(flt(ns(1.75),500,2600))*np.minimum(1,x/.4)*.5+swp(200,90,1.75)*.12,24.0,.16)
for k in range(12): put(fx,drip(700+90*k),24.05+k*.13,.09,.5*(-1)**k)
for k in range(5): put(fx,nm(flt(ns(.08),900,6000)*np.exp(-tt(.08)/.008)),T['tip']+k*.055,.28,rng.uniform(-.2,.2))
W=T['touch']; put(fx,boom(1.6,44),W,.95); put(fx,water(.9),W,.42); put(fx,bell(m(74),2.),W,.22); put(fx,bell(m(81),2.),W+.05,.16)
E=T['erupt']; d=E-W-.05; x=tt(d); put(fx,nm(flt(ns(d),300,7000)*(x/d)**2.4),W+.05,.5); put(fx,(swp(70,560,d,1.4)+.5*swp(140,1120,d,1.4))*(x/d)**1.6,W+.05,.22); put(fx,nm(flt(ns(d),None,150,3)*(x/d)**1.5),W+.05,.55)
put(fx,boom(3.2,34),E,1.45); put(fx,thunder(2.6,.9),E,.85); put(fx,nm(flt(ns(1.2),900,9000)*np.exp(-tt(1.2)/.25)),E,.5)
for k in range(4): put(fx,creak(.55,95+25*k),E+.12+k*.22,.24,.3*(-1)**k)
for k in range(34): put(fx,rustle(rng.uniform(.2,.5)),E+.45+k*.031,.20,rng.uniform(-.7,.7))
for k in range(30): put(fx,clod(),E+.55+rng.uniform(0,1.1),rng.uniform(.08,.25),rng.uniform(-.8,.8))
for k in range(9): f=rng.uniform(2600,3900); z=tt(.09); put(fx,np.sin(2*np.pi*(f*z+f*rng.uniform(-1.5,2)*z*z))*np.sin(np.pi*z/.09),28.6+k*.11+(k//3)*.25,.05,rng.uniform(-.7,.7))
put(fx,whoosh(.4,250,1800),29.35,.35); put(fx,whoosh(.7,200,1200),T['shade'],.18)
for k,n in enumerate((81,86)): put(fx,bell(m(n),1.8),T['seed']+k*.09,.2)
put(fx,pat(),T['plant'],.55,-.1); put(fx,bell(m(74),2.),T['plant']+.02,.2); put(fx,whoosh(.9,200,1800),32.4,.3)
for i,h in enumerate(T['txt']): put(fx,pop(300+70*i),h,.4); put(fx,boom(.8,58),h,.5 if i<2 else .7)
for dd in C['days']: put(fx,tick(),dd,.10 if dd<24 else .14,0)
for w_,s in C['say']: put(fx,pop(360),s,.16,-.2)
# ---- music, 124 bpm
B=60/124
def pluck(f,d=.5,b=3.): x=tt(d); return sum(np.sin(2*np.pi*f*k*x+.3*k)*np.exp(-x*(4+b*k))/k for k in range(1,9))*np.minimum(1,x/.003)
def kick(): x=tt(.34); return np.sin(2*np.pi*(48*x+13*(1-np.exp(-x*30))))*np.exp(-x/.11)+flt(ns(.34),2000)*np.exp(-x/.002)*.12
def clap(): x=tt(.22); return nm(flt(ns(.22),900,5200)*(np.exp(-x/.05)+.8*np.exp(-np.abs(x-.012)/.004)))
def hat(): x=tt(.06); return nm(flt(ns(.06),7000)*np.exp(-x/.013))
def tom(f=90): x=tt(.5); return np.sin(2*np.pi*(f*x+7*(1-np.exp(-x*20))))*np.exp(-x/.13)
def bass(f,d): x=tt(d); return np.tanh(1.6*(np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x)))*np.minimum(1,x/.006)*np.minimum(1,(d-x)/.03)
def pad(ks,a,b,g,att=.5,rel=.5,br=1400):
    d=b-a; x=tt(d); y=np.zeros((len(x),2))
    for k in ks:
        for j,dt in enumerate((-.08,.08)): f=m(k+dt); y[:,j]+=sum(np.sin(2*np.pi*f*h*x+h*j)/h**1.25 for h in range(1,9))
    e=np.minimum(1,x/att)*np.minimum(1,(d-x)/rel); i=int(a*SR); y=np.stack([flt(y[:,c],None,br) for c in(0,1)],1)*e[:,None]*g/len(ks); n=min(len(y),N-i); mu[i:i+n]+=y[:n]
def groove(a,z,ch,g=1.,dr=1.,ar=1.,up=0,four=True):  # eighth-note arpeggio over a chord list, one chord a bar
    q=a;k=0
    while q<z-.03:
        c=ch[(k//8)%len(ch)]
        put(mu,pluck(m(c[(0,2,1,2,3%len(c),2,1,2)[k%8]%len(c)]+12+up),.32),q,.22*g*ar,.35*(-1)**k)
        if k%2==0: put(mu,pluck(m(c[(k//2)%len(c)]+up),.45),q,.16*g*ar,-.2)
        put(mu,bass(m(c[0]-12),B/2*.86),q,.24*g)
        if dr:
            if k%2==0 and (four or k%4==0): put(mu,kick(),q,.85*g*dr)
            if k%4==2: put(mu,clap(),q,.30*g*dr)
            put(mu,hat(),q+(B/4 if k%2 else 0),.10*g*dr,.25)
        q+=B/2;k+=1
Dm=[50,53,57,62];Bb=[46,50,53,58];F=[53,57,60,65];Cc=[48,52,55,60];Gm=[43,50,55,58];A=[45,49,52,57]
groove(0,T['scoop0']-.05,[Dm,Bb],.8,.75)
groove(4.36,7.3,[Dm,Dm,Bb,A],1.,1.); pad([38,50,57],4.36,7.5,.20,.1,.3)
pad([38,45,51],7.35,c,.34,.4,.05,700); [put(mu,tom(80),7.4+k*B,.4) for k in range(3)]
pad([38,45],9.5,13.7,.30,.6,.3,600); pad([62,68,69],9.8,13.6,.05,1.,.5,2600)
for k,n in enumerate((62,65,64,60,62,57)): put(mu,pluck(m(n),1.2,1.5),9.9+k*B*1.25,.30,.15*(-1)**k)
for k in range(8): put(mu,tom(62),9.75+k*B,.32)
groove(14.2,16.75,[F,Cc,Dm],1.05,1.); pad([53,60,65,69],14.0,16.9,.22,.1,.3,2400)
q=16.9;k=0   # storm: toms, low ostinato, rising
while q<20.45:
    p=(q-16.9)/3.55; put(mu,tom(74 if k%3 else 58),q,.62+.35*p,.3*(-1)**k); put(mu,bass(m((26,26,27,26,29,27)[k//2%6]),B/2*.9),q,.26+.1*p)
    if k%4==0: put(mu,kick(),q,.8)
    put(mu,pluck(m((62,63,68,63)[k%4]+(12 if p>.5 else 0)),.25),q,.10+.14*p,.4*(-1)**k); q+=B/2;k+=1
pad([38,44,50,56],17.,20.5,.34,1.5,.08,1700)
for k,(n,h) in enumerate(((62,21.95),(57,22.55),(53,23.15))): put(mu,pluck(m(n),2.2,1.),h,.30)
pad([38,45],21.9,24.,.12,.8,.4,500)
pad([50,57,62],24.,W,.16,1.2,.1,1600); pad([57,62,69,74],W,E-.04,.26,.5,.02,4200)
q=W;k=0
while q<E-.05: put(mu,tom(80+k*5),q,.35+.05*k); q+=max(.05,.16*(1-(q-W)/(E-W))+.045);k+=1
FM=[[50,54,57,62],[43,50,55,59],[45,52,57,61],[43,50,55,62]]      # D major: the tree
groove(E,29.35,FM,1.3,1.15,1.1,0); pad([38,50,57,62,66,69,74],E,29.7,.55,.02,.6,4200)
for k,n in enumerate((74,78,81,86,85,81,78,81,83,86,90,86)): put(mu,bell(m(n),1.4),E+.02+k*B/2,.16,.4*(-1)**k)
pad([43,50,59,62],29.5,31.0,.24,.3,.5,1500); pad([45,52,57,61],30.8,32.4,.24,.4,.4,1500)
for k,n in enumerate((66,69,74,73,69,71,74)): put(mu,pluck(m(n),1.1,1.4),29.75+k*B*.8,.30,.2*(-1)**k)
F0=T['plant']+.2; groove(F0,34.1,[FM[0],FM[2],FM[1]],1.2,1.1); pad([38,50,57,62,66,74],F0,34.2,.40,.2,.2,3600)
put(mu,kick(),34.1,1.2); pad([38,50,57,62,66,69,74],34.1,35,.62,.01,.75,3800); put(mu,bell(m(86),1.),34.1,.25); put(mu,bell(m(78),1.),34.1,.2)
# ---- room, ducking, master
ir=ns(1.3)*np.exp(-tt(1.3)/.25); ir=flt(ir,250,5500); ir/=np.sqrt(np.sum(ir**2))
def wet(b,g): return b+g*np.stack([fftconvolve(b[:,c_],np.roll(ir,c_*331))[:N] for c_ in(0,1)],1)
fx=wet(fx,.15); mu=wet(mu,.13)
dk=np.ones(N)
for h,d_,q in((c,.7,.35),(S,.95,.6),(W,.5,.3),(E,.45,.35)): i=int(h*SR); y=1-d_*np.exp(-tt(q*3)/q); y=y[:N-i]; dk[i:i+len(y)]*=y
dk*=np.interp(t,[0,T['scoop0']-.06,T['scoop0']-.02,4.3,4.35,c-.03,c,c+.4,9.6,20.5,20.6,20.95,21.05,21.9,35],[1,1,0,0,1,1,0,0,1,1,.0,0,0,1,1])
mu*=dk[:,None]; out=fx*.95+mu*.62; out=np.stack([flt(out[:,q],26) for q in(0,1)],1)
out*=1.55/np.percentile(np.abs(out),99.7); out=np.tanh(out)                      # loud, soft-clipped like the reference shorts
f=int(.22*SR); out[-f:]*=np.linspace(1,0,f)[:,None]
r=lambda z:20*np.log10(np.sqrt(np.mean(z**2))+1e-9); print('fx rms %.1f  music rms %.1f dB'%(r(fx),r(mu*.62)))
print('per second:',[int(r(out[k*SR:(k+1)*SR])) for k in range(35)])
wavfile.write(sys.argv[2],SR,(out/np.max(np.abs(out))*.89*32767).astype('int16'))
