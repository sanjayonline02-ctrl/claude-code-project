"""Captions (Roman Hindi), mouth data and sound mix from the user's audio. python3 preparo.py
The audio is the master: never cut, stretched or processed. Effects sit far below it."""
import json, subprocess, os, numpy as np, wave
D=os.path.dirname(os.path.abspath(__file__)); FPS=30; NQ=1782; SR=48000
F=[ # who, captions (second, text), end
('R',[(1.90,"Ajnabiyon se"),(3.12,"haath"),(3.36,"nahi milate.")],3.95),
('R',[(4.04,"Dil milta hai"),(4.84,"toh haath"),(5.16,"milana"),(5.56,"achha lagta hai.")],6.8),
('G',[(8.0,"Mera naam"),(8.70,"Gangadhar"),(9.44,"Chaudhary hai.")],10.18),
('R',[(10.25,"Aur"),(10.90,"hamara")],12.0),
('R',[(13.30,"naam"),(13.72,"Rajpal"),(15.55,"Chauhan hai.")],16.4),
('G',[(16.45,"Main"),(17.08,"yahan ke"),(17.62,"mashhoor"),(18.18,"Chaudhary"),(18.70,"khandaan se"),(19.46,"taalluk"),(19.88,"rakhta hoon.")],20.35),
('R',[(20.38,"Aur hamara"),(20.98,"khandaani"),(21.56,"silsila"),(22.10,"Ajmer ke"),(22.84,"mashhoor"),(23.26,"Prithviraj"),(23.72,"Chauhan se"),(24.32,"milta hai.")],24.95),
('G',[(25.0,"Main"),(25.35,"Shikarpur ka"),(26.32,"sabse bada"),(27.08,"zamindar hoon.")],27.75),
('R',[(27.78,"Tumhari"),(28.22,"haisiyat ke"),(28.82,"zamindar"),(29.42,"har subah"),(29.96,"hamein salaam"),(30.58,"karne"),(30.98,"hamari haveli par"),(32.16,"aate rehte hain.")],33.05),
('S',[(33.12,"Collector saahab,")],34.2),
('S',[(34.95,"aap jaise"),(35.92,"bahut se"),(36.44,"collector"),(36.92,"yahan"),(37.20,"aaye bhi,"),(37.74,"aur"),(38.34,"chale bhi gaye.")],38.85),
('R',[(38.88,"Hum"),(39.82,"woh collector"),(40.44,"nahi."),(40.80,"Collectory toh"),(41.80,"hum shauk se"),(42.34,"karte hain,"),(42.90,"rozi-roti"),(43.86,"ke liye nahi.")],44.42),
('S',[(44.46,"Mujhe"),(45.18,"tumhari"),(45.96,"naseehat"),(46.44,"yaad rahegi,"),(47.10,"Collector saahab.")],47.72),
('R',[(47.74,"Naseehat hi nahi,"),(48.78,"yeh"),(49.28,"mulaqaat bhi"),(50.0,"yaad rakhna!")],51.0)]
out=[]
for i,(who,w,fim) in enumerate(F):
    prox=F[i+1][1][0][0] if i+1<len(F) else 99
    if prox-fim<.30: fim=prox
    for k,(s,t) in enumerate(w): out.append((round(s*FPS),round((w[k+1][0] if k+1<len(w) else fim)*FPS),t))
open(D+'/som/legendas.tsv','w').write(''.join(f'{a}\t{b}\t{t}\n' for a,b,t in out))
def dec(af,ch):
    c=['ffmpeg','-v','error','-i',D+'/som/audio_user.mp3','-vn']+(['-af',af] if af else [])+['-ar',str(SR),'-ac',str(ch),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).astype(float)
# mouth: speech band only, open only inside a spoken line
v=dec('highpass=f=1100,lowpass=f=4500',1)[:,0]; b=np.array([np.sqrt((v[i*1600:(i+1)*1600]**2).mean()) if (i+1)*1600<=len(v) else 0 for i in range(NQ)])
dentro=np.zeros(NQ,bool); [dentro.__setitem__(slice(round(w[0][0]*FPS),round(f*FPS)),True) for _,w,f in F]
lo,hi=np.percentile(b[dentro],12),np.percentile(b[dentro],88); boca=np.clip((b-lo)/(hi-lo),0,1)*dentro
json.dump({'falas':[[w[0][0],f,'n',f'{n} {i+1}'] for i,(n,w,f) in enumerate(F)],'palavras':[],'boca':[round(float(x),3) for x in boca]},open(D+'/som/tempo.json','w'))
# mix: user's audio untouched + quiet effects (about -26.5 dBFS RMS while they sound)
n=NQ*1600; x=dec('',2); m=np.zeros((n,2)); k=min(n,len(x)); m[:k]=x[:k]; fx=np.zeros((n,2)); R=np.random.default_rng(3)
def poe(s,q,db,pan=0):
    i=int(q*1600); s=s/np.sqrt((s**2).mean())*10**(db/20); j=min(n,i+len(s)); fx[i:j,0]+=s[:j-i]*(1-max(0,pan)); fx[i:j,1]+=s[:j-i]*(1+min(0,pan))
def sopro(d=.5,f0=500,f1=2600):
    t=np.arange(int(d*SR))/SR; e=np.sin(np.pi*t/d)**2; f=f0*(f1/f0)**np.sin(np.pi*t/d); w=R.normal(size=len(t)); y=np.zeros_like(w); a=c=0.
    for i in range(len(t)):
        g=2*np.sin(np.pi*f[i]/SR); h=w[i]-c-.9*a; a+=g*h; c+=g*a; y[i]=a
    return y*e
def pop(f0=420,f1=1200): t=np.arange(int(.12*SR))/SR; f=f0+(f1-f0)*(t/.12)**.5; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.035)
def baque(f=55): t=np.arange(int(.45*SR))/SR; return np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-t/.03)))/SR)*np.exp(-t/.13)
def tin(f=2700): t=np.arange(int(.7*SR))/SR; return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/d) for r,a,d in((1,1,.18),(1.51,.6,.12),(2.26,.4,.07)))
for i,q in enumerate(CORTES:=[56,118,225,304,490,612,746,832,992,1160,1328,1426,1530]): poe(sopro(),q-8,-27,.3*(-1)**i)
for q in (262,412,467,907,1254,1662): poe(baque(),q,-20)
for q in (132,1503): poe(tin(),q,-27)
for i,q in enumerate((1692,1707,1722)): poe(pop(380+90*i,1100+200*i),q+1,-24)
y=m+fx; pk=np.abs(y).max(); y*=min(1,.891/pk)
w=wave.open(D+'/som/mix.wav','wb'); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); z=np.clip(y*8388607,-8388608,8388607).astype('<i4'); w.writeframes(z.view(np.uint8).reshape(-1,4)[:,:3].tobytes()); w.close()
print(len(out),'captions; audio',round(len(x)/SR,3),'s; frames',NQ,'; peak before',round(pk,3),'gain',round(min(1,.891/pk),3),'; short',[o for o in out if o[1]-o[0]<5])
