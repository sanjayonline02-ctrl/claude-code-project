"""Roman Hindi captions + mouth data from the ElevenLabs word times. python3 legendas.py"""
import json, subprocess, os, array, math
D=os.path.dirname(os.path.abspath(__file__)); FPS=30; NQ=2510
# each phrase: (start, text) ... and the second the voice stops
F=[
([(.137,"Choron ne"),(.64,"poora ka poora"),(1.60,"pul"),(1.84,"chura liya!"),(2.72,"Woh bhi"),(3.12,"din-dahade!")],3.85),
([(4.32,"April"),(5.0,"2022."),(6.80,"Bihar ka"),(7.36,"Rohtas"),(7.86,"zila,"),(8.44,"Amiyawar"),(8.96,"gaon.")],9.35),
([(9.76,"Yahan"),(10.04,"nahar par"),(10.48,"khada tha"),(11.20,"60 foot"),(11.84,"lamba"),(12.24,"lohe ka"),(12.72,"pul."),(13.32,"Umar,"),(13.96,"kareeb"),(14.32,"50 saal.")],15.0),
([(15.48,"Pul itna"),(16.0,"jarjar tha"),(16.64,"ki jaanwar"),(17.253,"usmein"),(17.56,"phans"),(17.76,"jaate the.")],18.4),
([(18.8,"Bagal mein"),(19.32,"naya pul"),(19.76,"ban chuka tha,"),(20.64,"toh gaon"),(21.04,"walon ne"),(21.387,"arzi di,")],21.95),
([(22.267,"\"Sahab,"),(22.84,"ise"),(23.08,"hatwa do!\"")],23.6),
([(24.0,"Aur ek din,"),(25.04,"sahab"),(25.40,"aa gaye!")],25.85),
([(26.24,"Saath mein"),(26.72,"JCB,"),(27.60,"gas cutter"),(28.28,"aur gaadiyan.")],28.95),
([(29.24,"Bole,"),(29.88,"\"Hum"),(30.16,"sinchai"),(30.48,"vibhag se"),(30.96,"hain.\"")],31.3),
([(31.6,"Gaon wale"),(32.32,"khush!"),(33.04,"Aakhir"),(33.40,"sarkar ne"),(34.04,"sun li!")],34.5),
([(35.413,"Kisi ne"),(35.84,"kagaz"),(36.20,"nahi maanga."),(37.0,"Ulta,"),(37.56,"kuch ne"),(38.0,"haath bhi"),(38.40,"bantaya!")],38.95),
([(39.28,"1 din"),(39.76,"kata.")],40.05),
([(40.40,"2 din"),(40.88,"kata.")],41.15),
([(41.493,"Teesre"),(41.88,"din,"),(42.36,"pul hi"),(42.72,"gayab!")],43.1),
([(43.44,"Phir ek"),(43.76,"gaon wale ne"),(44.32,"poochha,"),(45.08,"\"Bhai,"),(45.653,"iska"),(46.0,"order"),(46.24,"kahan hai?\"")],46.65),
([(47.04,"Vibhag se"),(47.52,"jawab"),(47.813,"mila,"),(48.427,"\"Kaun sa"),(48.76,"order?"),(49.36,"Humne toh"),(49.76,"diya hi"),(50.0,"nahi!\"")],50.25),
([(50.56,"Poore desh"),(51.44,"mein"),(51.60,"halla!"),(52.32,"Akhbaron"),(52.74,"mein chhapa,"),(53.60,"500"),(54.24,"tan ka"),(54.747,"pul"),(55.04,"chori!")],55.5),
([(55.84,"Police ne"),(56.36,"kabadiyon ko"),(56.96,"pakda,"),(57.60,"aur asli"),(58.16,"jhatka"),(58.68,"ab laga!")],59.15),
([(59.52,"Pakde gaye"),(60.24,"8 logon"),(60.747,"mein"),(61.04,"ek,"),(61.52,"usi"),(61.813,"vibhag ka"),(62.28,"afsar tha!")],62.85),
([(63.2,"Police ka"),(63.64,"aarop hai"),(64.24,"ki chori"),(64.88,"usi ki"),(65.36,"mili-bhagat"),(65.92,"se hui.")],66.25),
([(66.72,"Aur woh"),(67.08,"500 tan?"),(68.16,"Baad ki"),(68.613,"ek report"),(69.093,"mein"),(69.20,"nikla,"),(69.84,"sirf"),(70.24,"8.5"),(71.04,"tan loha."),(71.92,"Keemat,"),(72.587,"kareeb"),(73.0,"3 lakh.")],73.6),
([(73.91,"Toh agli baar"),(74.587,"koi"),(74.80,"sahab"),(75.12,"bankar aaye,"),(75.973,"pehle"),(76.44,"kagaz"),(76.88,"maangna!")],77.35),
([(77.653,"Warna"),(78.08,"agla"),(78.44,"number"),(79.04,"aapki"),(79.60,"sadak ka hai!")],80.5)]
os.makedirs(D+'/som',exist_ok=True); out=[]
for i,(w,fim) in enumerate(F):
    prox=F[i+1][0][0][0] if i+1<len(F) else 99
    if prox-fim<.30: fim=prox
    for k,(s,t) in enumerate(w):
        e=w[k+1][0] if k+1<len(w) else fim
        out.append((round(s*FPS),round(e*FPS),t))
open(D+'/som/legendas.tsv','w').write(''.join(f'{a}\t{b}\t{t}\n' for a,b,t in out))
# voice = master: format change only, no trimming or processing
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/sanjay_take1.mp3','-ar','48000','-ac','1','-c:a','pcm_s24le',D+'/som/voz.wav'],check=True)
raw=subprocess.run(['ffmpeg','-v','error','-i',D+'/som/voz.wav','-f','f32le','-'],capture_output=True,check=True).stdout
x=array.array('f');x.frombytes(raw)
b=[math.sqrt(sum(v*v for v in x[i:i+1600])/1600) for i in range(0,len(x),1600)]
r=sorted(v for v in b if v>.01);ref=r[int(len(r)*.9)]
b=[min(1,v/ref) for v in b]+[0]*NQ
json.dump({'falas':[[w[0][0],f,'n',f'frase {i+1}'] for i,(w,f) in enumerate(F)],'palavras':[],'boca':[round(v,3) for v in b[:NQ]]},open(D+'/som/tempo.json','w'))
print(len(out),'captions; voice',len(x)/48000,'s; frames',NQ,'; bad',[o for o in out if o[1]-o[0]<4])
