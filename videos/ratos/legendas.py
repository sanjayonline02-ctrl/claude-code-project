"""Roman Hindi captions + mouth data from the ElevenLabs word times. python3 legendas.py"""
import json, re, subprocess, os
import array, math
D=os.path.dirname(os.path.abspath(__file__)); FPS=30; NQ=1170
# word starts (s) exactly as ElevenLabs returned them; '|' groups = one caption
CAP=[  # start, caption
(.16,"Yeh aadmi"),(.96,"bigul"),(1.28,"bajakar"),(1.92,"gali-gali"),(2.60,"chuhe"),(2.88,"khareed"),(3.20,"raha hai!"),
(4.10,"Saal"),(4.52,"1904,"),(5.60,"Rio,"),(6.187,"Brazil."),(7.31,"Shehar mein"),(7.86,"plague"),(8.16,"faila hai."),
(9.14,"Ek doctor"),(9.64,"bola:"),(10.28,"\"Chuhe"),(10.60,"lao,"),(11.08,"paise"),(11.40,"lo!\""),
(12.20,"Logon ne"),(13.08,"mazaak"),(13.467,"udaya."),
(14.22,"Par"),(14.56,"jald hi"),(15.20,"chuhe"),(15.60,"bechna"),(16.16,"dhandha"),(16.56,"ban gaya."),
(17.48,"Kisi ne"),(17.92,"mom ke"),(18.32,"chuhe"),(18.60,"thamaye,"),(19.24,"kisi ne"),(19.60,"gatte ke!"),
(20.50,"Aur kuch"),(21.04,"toh"),(21.36,"ghar mein"),(21.76,"chuhe"),(22.04,"paalne"),(22.36,"lage!"),
(23.07,"Shaq"),(23.44,"hua,"),(23.96,"toh sarkar ne"),(24.76,"kuch samay"),(25.28,"khareed"),(25.64,"rok di."),
(26.55,"Lekin"),(26.92,"plague"),(27.36,"chuhon ke"),(27.92,"pissuon se"),(28.48,"failta hai."),
(29.46,"Chuhe"),(29.84,"ghate,"),(30.52,"pissu"),(30.88,"ghate."),
(31.38,"Aur woh"),(31.80,"mazaak?"),(32.65,"6 saal mein"),(33.64,"plague ki"),(34.16,"mautein"),(34.68,"20 guna"),(35.20,"ghati!")]
# phrase ends measured on the audio: the caption leaves with the voice
FIM=[3.75,6.75,8.75,11.75,13.95,17.15,20.3,22.8,26.15,29.05,31.2,35.75]
out=[]
for i,(s,t) in enumerate(CAP):
    nx=CAP[i+1][0] if i+1<len(CAP) else 99
    e=min([nx]+[f for f in FIM if f>s])
    if nx-e<.30: e=min(nx,99)
    out.append((round(s*FPS),round(min(e,36.2)*FPS),t))
os.makedirs(D+'/som',exist_ok=True)
open(D+'/som/legendas.tsv','w').write(''.join(f'{a}\t{b}\t{t}\n' for a,b,t in out))
# voice = master: format change only, no trimming or processing
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/sanjay_take1.mp3','-ar','48000','-ac','1','-c:a','pcm_s24le',D+'/som/voz.wav'],check=True)
raw=subprocess.run(['ffmpeg','-v','error','-i',D+'/som/voz.wav','-f','f32le','-'],capture_output=True,check=True).stdout
x=array.array('f');x.frombytes(raw)
b=[math.sqrt(sum(v*v for v in x[i:i+1600])/1600) for i in range(0,len(x),1600)]
r=sorted(v for v in b if v>.01);ref=r[int(len(r)*.9)]
b=[min(1,v/ref) for v in b]+[0]*NQ
FALAS=[(.16,3.75),(4.10,6.75),(7.3,8.7),(9.14,11.7),(12.2,13.9),(14.2,17.1),(17.4,20.2),(20.5,22.7),(23.07,26.1),(26.55,29.0),(29.46,31.2),(31.38,35.7)]
json.dump({'falas':[[a,c,'n',f'frase {i+1}'] for i,(a,c) in enumerate(FALAS)],'palavras':[],'boca':[round(v,3) for v in b[:NQ]]},open(D+'/som/tempo.json','w'))
print(len(out),'captions; voice',len(x)/48000,'s; frames',NQ)
