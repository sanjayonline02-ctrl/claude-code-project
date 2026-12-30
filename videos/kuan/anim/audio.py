# Soundtrack for "Kuan": every effect sits on the frame of its action (times come from cues.json written by render.js).
# All synthesised here, except one CC0 water splash (freesound 415668). usage: audio.py cues.json out.wav
import sys, json, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
C=json.load(open(sys.argv[1])); T=C['T']; SR=48000; N=int(C['dur']*SR); rng=np.random.default_rng(7)
fx=np.zeros((N,2)); mu=np.zeros((N,2)); t=np.arange(N)/SR
def flt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
def ns(d): return rng.standard_normal(int(d*SR))
def tt(d): return np.arange(int(d*SR))/SR
def ex(d,a,q): x=tt(d); return np.minimum(1,x/a)*np.exp(-x/q)
def put(bus,s,at,g=1.,pan=0.):
    i=int(round(at*SR)); 
    if i<0 or i>=N: return
    s=s[:N-i]; a=(pan+1)*np.pi/4; bus[i:i+len(s),0]+=s*g*np.cos(a)*1.3; bus[i:i+len(s),1]+=s*g*np.sin(a)*1.3
nm=lambda x:x/np.max(np.abs(x))
def crv(p): a,b=zip(*p); return np.interp(t,a,b)
m=lambda k:440*2**((k-69)/12)
# ---- one-shots
def dirt():
    x=tt(.26); f=rng.uniform(85,120); th=np.sin(2*np.pi*(f*x+18*(1-np.exp(-x*40))))*np.exp(-x/.045)
    gr=flt(ns(.26),900,rng.uniform(3800,5600))*(rng.random(len(x))>.55)*np.exp(-x/rng.uniform(.035,.06))
    tk=flt(ns(.26),2500)*np.exp(-x/.004)
    return nm(th*.9+gr*.5+tk*.35)
def rock(big=1.):
    x=tt(.9); y=np.zeros_like(x); b=rng.uniform(.96,1.05)
    for f,a,d in((1420,.5,.10),(2310,.8,.20),(3170,.7,.16),(4480,.5,.24),(6120,.35,.13),(7900,.2,.08)): y+=a*np.sin(2*np.pi*f*b*x+rng.uniform(0,6))*np.exp(-x/d)
    y=nm(y)*.55+nm(flt(ns(.9),1500,9000)*np.exp(-x/.012))*.6+np.sin(2*np.pi*(72*x+12*(1-np.exp(-x*30))))*np.exp(-x/.09)*.8*big
    return nm(y)
def clat(f=1.):
    x=tt(.5); y=sum(a*np.sin(2*np.pi*q*f*x+rng.uniform(0,6))*np.exp(-x/d) for q,a,d in((1150,.6,.07),(2740,.8,.12),(3960,.5,.09),(5230,.3,.06)))
    return nm(y+flt(ns(.5),2000)*np.exp(-x/.006)*.6)
def snap():
    x=tt(.5); y=np.zeros_like(x)
    for q in(0,.012,.03,.055): i=int(q*SR); z=flt(ns(.2),700,6500)*np.exp(-tt(.2)/.012); y[i:i+len(z)]+=z*rng.uniform(.6,1)
    return nm(y+.6*np.sin(2*np.pi*190*x)*np.exp(-x/.04)*np.max(np.abs(y)))
def punch(): x=tt(.3); return nm(np.sin(2*np.pi*(58*x+14*(1-np.exp(-x*35))))*np.exp(-x/.07)+flt(ns(.3),300,2200)*np.exp(-x/.02)*.5)
def boom(d=2.4,f=38): x=tt(d); return nm(np.sin(2*np.pi*(f*x+22*(1-np.exp(-x*9))))*np.exp(-x/(d/3.6))+flt(ns(d),None,160)*np.exp(-x/(d/5))*2.2)
def step(): x=tt(.12); return nm(flt(ns(.12),200,1800)*np.exp(-x/.018))
def pop(f=520): x=tt(.12); return np.sin(2*np.pi*(f*x+f*.5*x*x*6))*np.exp(-x/.03)
def tick(): x=tt(.05); return nm(flt(ns(.05),3500,9000)*np.exp(-x/.004))
def bell(f,d=1.6): x=tt(d); return sum(a*np.sin(2*np.pi*f*q*x)*np.exp(-x/(d*k)) for q,a,k in((1,1,.32),(2.01,.45,.2),(2.99,.25,.13),(4.2,.12,.08)))
def drip(f=900): x=tt(.35); return np.sin(2*np.pi*(f*x+f*2.6*x*x))*np.exp(-x/.045)*np.minimum(1,x/.003)
# ---- who is in focus -> how loud each digger is
sp=C['sp']; v=lambda a:a/sp
FOC=[[(0,.8),(v(6.4),.8),(v(6.9),1),(v(12),1)],
     [(0,.5),(v(6.4),.4),(v(6.9),.12),(v(12),.25),(v(12.6),.12),(v(21.6),.12),(v(21.9),.85),(40,1)],
     [(0,.55),(v(6.4),.5),(v(6.9),.12),(v(12),.3),(v(12.5),.95),(v(15),1)],
     [(0,.55),(v(6.4),.5),(v(6.9),.12),(v(12),.25),(v(12.5),.1),(v(16.8),.5),(v(17.8),.95),(40,1)]]
PAN=[-.45,-.15,.15,.45]
for i,L in enumerate(C['hits']):
    a,b=zip(*FOC[i])
    for h,rk in L:
        if abs(h-T['burst'])<.01: continue
        f=np.interp(h,a,b); pan=PAN[i]*(1 if f<.7 else .3)
        put(fx,rock() if rk else dirt(),h,(.62 if rk else .5)*f*rng.uniform(.85,1.05),pan)
for h in C['wide']: put(fx,dirt(),h,.5,.25)
# Josh: drops the pickaxe, climbs, leaves; the water glows under him
put(fx,clat(.9),T['joshDrop']+.24,.3,-.2); put(fx,clat(1.1),T['joshDrop']+.40,.14,-.2)
for k in range(5): put(fx,step(),T['joshClimb']+.1+k*.21,.16,-.2)
for k in range(5): put(fx,step(),T['joshTop']+.2+k*.13,.2-.02*k,-.4)
x=tt(1.6); put(fx,flt(ns(1.6),300,1400)*np.sin(np.pi*np.minimum(1,x/1.6))**2*.25+.10*np.sin(np.pi*x/1.6)*(np.sin(2*np.pi*m(74)*x)+np.sin(2*np.pi*m(81)*x)),v(8.6),.55,-.1)
# Junoon: cracks, collapse, rubble
q=v(12.8)
while q<T['coll']: put(fx,snap()*.7+0,q,.05+.15*(q-v(12.8))/2,rng.uniform(-.2,.5)); q+=rng.uniform(.10,.30)
x=tt(3.0); rum=flt(ns(3.0),None,220,3)*np.minimum(1,x/.08)*np.exp(-x/.75); put(fx,nm(rum),T['coll'],.75,.1); put(fx,boom(2.6,34),T['coll']+.02,.65)
gr=flt(ns(2.2),500,4200)*(rng.random(int(2.2*SR))>.7); y=tt(2.2); put(fx,nm(gr*np.minimum(1,y/.05)*np.exp(-y/.5)),T['coll'],.38,.1)
for k in range(16): put(fx,dirt(),T['coll']+.08+rng.uniform(0,.75),rng.uniform(.15,.4),rng.uniform(-.3,.5))
put(fx,nm(flt(ns(.4),500,3000)*ex(.4,.05,.12)),T['pop'],.22,.1); put(fx,step(),v(16.75),.3,.1)
# Gussa: pickaxe breaks, fists, gives up
put(fx,snap(),T['gBreak'],.8,.1); put(fx,boom(1.2,48),T['gBreak'],.45); put(fx,clat(1.2),T['gBreak']+.62,.28,.4); put(fx,clat(.8),T['gBreak']+.78,.24,-.1); put(fx,clat(1.35),T['gBreak']+.9,.12,.2)
for f in C['fist']: put(fx,punch(),f,.62,.12)
put(fx,step(),T['gEnd']+.45,.4,.1)
# day counter ticks, text pops
for d in C['days']: put(fx,tick(),d,.10)
for i,s in C['say']: put(fx,pop(430+i*40),s,.07,PAN[i]*.5)
# water: burst, splash, spray
B=T['burst']; put(fx,rock(1.2),B,.7); put(fx,boom(2.8,40),B+.01,.85)
sr,w=wavfile.read(os.path.join(os.path.dirname(os.path.abspath(__file__)),'splash_cc0_freesound415668.wav')); w=w/32768.; pk=int(np.argmax(np.abs(w))); w=w[max(0,pk-int(.12*SR)):]; w=w/np.percentile(np.abs(w[:SR]),99.5); w=np.tanh(w)
put(fx,w[:4*SR]*np.minimum(1,(4-tt(4)[:len(w[:4*SR])])/1.),B+.02,.5); 
x=tt(2.6); put(fx,nm(flt(ns(2.6),400,6000)*np.minimum(1,x/.04)*np.exp(-x/.7)),B,.34)
q=B+.5
while q<T['reveal']-.2: put(fx,drip(rng.uniform(600,1500)),q,.10,rng.uniform(-.5,.3)); q+=rng.uniform(.05,.16)
# reveal: whoosh, drip, ping on "1 HAATH"
R0=T['reveal']; x=tt(1.0); put(fx,nm(flt(ns(1.0),300,1800)*np.sin(np.pi*x)**2),R0-.15,.16,-.2)
put(fx,bell(m(81)),v(31.0),.13,-.1); put(fx,drip(820),v(31.6),.3,-.1); put(fx,drip(700),v(32.4),.24,-.1)
put(fx,boom(.9,55),T['wide'],.3)
E0=C['story']
for k,f in enumerate((62,65,69)): put(fx,pop(330+80*k),E0+.45+.3*k,.3); put(fx,bell(m(f+12),.9),E0+.47+.3*k,.10)
put(fx,bell(m(86),1.4),E0+1.6,.16)
# ---- music: dark D-minor pulse, dholak-like low drum, build in the montage, silence, then an open F-major lift
def pluck(f,d=.5): x=tt(d); return sum(np.sin(2*np.pi*f*k*x+.3*k)*np.exp(-x*(5+3*k))/k for k in range(1,7))*np.minimum(1,x/.004)
def ge(g=1): x=tt(.4); return np.sin(2*np.pi*(62*x+9*(1-np.exp(-x*22))))*np.exp(-x/.12)*g
def na(): x=tt(.12); return nm(flt(ns(.12),700,2600)*np.exp(-x/.018)+.6*np.sin(2*np.pi*420*x)*np.exp(-x/.03))
def pad(ks,a,b,g,att=1.,rel=1.,br=900):
    d=b-a; x=tt(d); y=np.zeros((len(x),2))
    for k in ks:
        for j,dt in enumerate((-.07,.07)):
            f=m(k+dt); s=sum(np.sin(2*np.pi*f*h*x+h*j)/h**1.4 for h in range(1,7)); y[:,j]+=s
    e=np.minimum(1,x/att)*np.minimum(1,(d-x)/rel); i=int(a*SR); y=np.stack([flt(y[:,c],None,br) for c in(0,1)],1)*e[:,None]*g/len(ks); n=min(len(y),N-i); mu[i:i+n]+=y[:n]
BPM=112; b=60/BPM
def groove(a,z,g0,g1,notes,hat=True):
    q=a;k=0
    while q<z-.02:
        g=g0+(g1-g0)*(q-a)/(z-a); put(mu,pluck(m(notes[(k//8)%len(notes)]),.35),q,.30*g)
        if k%8 in(0,3,6): put(mu,ge(),q,.62*g)
        if hat and k%8 in(2,4,7): put(mu,na(),q,.10*g,.2)
        q+=b/2;k+=1
groove(0,v(6.75),.75,1.,[38,38,34,36]); pad([26,38,45],0,v(7.2),.30,.05,.4)
pad([26,33,38],v(7.0),v(12.6),.30,.2,.8,500); pad([62,65,69],v(8.7),v(12.0),.07,.8,1.2,2000)      # Josh: empty, water shimmer
groove(v(12.4),T['coll'],.6,1.25,[38,39],True)                                                       # Junoon: too fast, too tense
x=tt(T['coll']-v(12.4)); L=x[-1]; ris=flt(ns(len(x)/SR),600,5000)[:len(x)]*(x/L)**3; put(mu,nm(ris),v(12.4),.22)
pad([26,27],T['coll']+.2,v(17.6),.26,.3,.8,400)
groove(v(17.4),T['gEnd'],.9,1.3,[38,38,41,39]); pad([38,44,50],v(17.4),T['gEnd']+.4,.26,.4,.5,1500)  # Gussa
pad([38,45],T['gEnd'],v(22.4),.22,.3,.6,600)
M0,M1=T['montage'],v(27.5); prog=[[50,57,62,65],[46,53,58,62],[41,48,53,57],[48,55,60,64]]; q=M0;k=0         # Aadat: steady climb
while q<M1:
    p=(q-M0)/(M1-M0); ch=prog[int(p*8)%4]; put(mu,pluck(m(ch[k%4]+12*(p>.5 and k%8>3)),.6),q,.16+.14*p,.35*(-1)**k)
    if k%4==0: put(mu,ge(),q,.45+.3*p); put(mu,pluck(m(ch[0]-12),.5),q,.3)
    if k%4==2 and p>.3: put(mu,na(),q,.08+.08*p)
    q+=b/2 if p<.55 else b/4;k+=1
for a in range(4): s=M0+(M1-M0)*a/4; pad([c for c in prog[a]],s,min(M1,s+(M1-M0)/4+.25),.16+.05*a,.25,.25,1200+400*a)
pad([53,57,60,65,69,72],B,v(31.0),.50,.05,1.2,3200); pad([29,41],B,v(31.0),.34,.05,1.2,700)            # water: F major opens
for k,n in enumerate((65,69,72,77,81,84,81,77)): put(mu,bell(m(n),1.8),B+.12+k*b/2,.13,.4*(-1)**k)
pad([26,38,46,53],v(30.8),v(33.0),.26,.5,.3,700)
for k,n in enumerate((69,65,62)): put(mu,bell(m(n),2.),v(30.9)+k*.55,.15)
groove(T['wide'],E0,.8,.9,[38,38,34,36]); pad([26,38,45],T['wide'],E0+.2,.28,.05,.3)
pad([38,45,50,57],E0,C['dur'],.34,.05,1.2,1200); put(mu,ge(),E0,.9); put(mu,boom(1.6,40),E0,.25)
mu[int(v(27.5)*SR):int(B*SR)]*=np.linspace(1,0,int(B*SR)-int(v(27.5)*SR))[:,None]**4
# ---- short room, duck music under the big hits, master
ir=ns(1.1)*np.exp(-tt(1.1)/.22); ir=flt(ir,250,4500); ir/=np.sqrt(np.sum(ir**2))
def wet(b,g): return b+g*np.stack([fftconvolve(b[:,c],np.roll(ir,c*331))[:N] for c in(0,1)],1)
fx=wet(fx,.16); mu=wet(mu,.14)
dk=np.ones(N)
for h,d,q in((T['coll'],.55,1.3),(T['gBreak'],.4,.5),(B,.35,.6)): i=int(h*SR); y=tt(q*3); y=1-d*np.exp(-y/q); y=y[:N-i]; dk[i:i+len(y)]*=y
out=fx*1.0+mu*dk[:,None]*.50
out=np.stack([flt(out[:,c],28) for c in(0,1)],1); out*=.9/np.percentile(np.abs(out),99.9); out=np.tanh(out*1.05)
f=int(.6*SR); out[-f:]*=np.linspace(1,0,f)[:,None]
r=lambda z:20*np.log10(np.sqrt(np.mean(z**2))+1e-9); print('fx rms %.1f  music rms %.1f dB'%(r(fx),r(mu*.5)))
wavfile.write(sys.argv[2],SR,(out/np.max(np.abs(out))*.89*32767).astype('int16'))
