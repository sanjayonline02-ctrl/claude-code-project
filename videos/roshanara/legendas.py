"""Roman Bhojpuri captions + mouth data from the ElevenLabs word times. python3 legendas.py"""
import json, subprocess, os, array, math
D=os.path.dirname(os.path.abspath(__file__)); FPS=30; NQ=2775
# each phrase: (start, text) ... and the second the voice stops
F=[
([(.16,"Shahi"),(.56,"biyah rahe,"),(1.52,"poora raaj"),(2.24,"mein chhutti"),(2.80,"rahe..."),(3.36,"aa dulhin"),(4.04,"rahe ego"),(4.56,"kutiya!")],5.24),
([(5.51,"Kareeb"),(5.92,"sau saal"),(6.52,"pahile ke"),(7.00,"baat ha.")],7.6),
([(7.72,"Gujarat ke"),(8.52,"Junagadh"),(9.04,"riyasat.")],9.7),
([(9.84,"Uhan ke"),(10.24,"Nawab"),(10.96,"Mahabat Khan"),(11.72,"ke kukur"),(12.28,"paale ke"),(12.88,"aisan"),(13.28,"sawakh rahe"),(14.16,"ki mahal mein"),(15.04,"saikdan"),(15.547,"kukur"),(15.84,"rahat"),(16.08,"rahlan sa!")],16.8),
([(16.88,"Aa sabse"),(17.52,"dulari rahe..."),(18.48,"Roshanara.")],19.36),
([(19.52,"Ek din"),(19.92,"nawab"),(20.24,"kahlan,"),(21.0,"\"Babuni ke"),(21.64,"biyah"),(21.96,"kare ke ba!\"")],22.72),
([(22.864,"Darbari"),(23.28,"log sochal,"),(24.16,"kawno"),(24.48,"rajkumari"),(25.04,"hoi.")],25.5),
([(25.56,"Tale"),(25.88,"peechhe se"),(26.36,"aawaj"),(26.72,"aail..."),(27.28,"\"Bhaun!\"")],28.24),
([(29.32,"Ab"),(29.547,"dulha"),(29.88,"khojail.")],30.5),
([(30.64,"Naam..."),(31.28,"Bobby.")],31.9),
([(32.0,"Nasal..."),(32.64,"Golden"),(33.04,"Retriever.")],33.76),
([(33.987,"Nevta gail"),(34.72,"raja-maharaja"),(35.44,"log ke.")],36.0),
([(36.16,"Ego nevta"),(36.88,"ta seedhe"),(37.60,"angrej"),(38.08,"Viceroy ke!")],39.04),
([(39.12,"Viceroy"),(39.72,"card"),(40.04,"padhlan..."),(40.72,"pher se"),(41.16,"padhlan..."),(41.76,"aa aawe se"),(42.56,"mana ka"),(42.96,"dihlan!")],43.5),
([(43.60,"Baakir"),(44.08,"nawab"),(44.44,"kahan"),(44.64,"ruke wala"),(45.12,"rahlan!")],45.77),
([(45.84,"Bobby"),(46.24,"train se"),(46.68,"utral,"),(47.28,"ta tesan par"),(48.24,"fauji band"),(49.0,"baajat rahe!")],49.8),
([(49.84,"Saamne"),(50.44,"guard of"),(50.96,"honour..."),(51.52,"aa jari ke"),(52.20,"kapda"),(52.56,"pahinle"),(53.12,"adhai sau"),(53.88,"kukur!")],54.44),
([(54.48,"One"),(54.76,"Roshanara"),(55.40,"gahna se"),(55.92,"ladail,"),(56.56,"dulhin"),(56.96,"ban ke"),(57.28,"baithal rahe.")],58.1),
([(58.16,"Biyah bhail,"),(59.12,"bhoj bhail.")],60.0),
([(60.08,"Log kahela,"),(61.04,"kharcha"),(61.60,"lakhan mein"),(62.16,"gail!")],62.73),
([(62.80,"Ab rauwa"),(63.40,"sochat"),(63.80,"hokhab,"),(64.48,"ee kaisan"),(65.12,"ajeeb"),(65.52,"nawab"),(65.84,"rahlan!")],66.5),
([(66.624,"Baakir"),(66.96,"rukin..."),(67.68,"asli baat"),(68.44,"ta ab aai.")],69.37),
([(69.44,"Oh ghari"),(70.0,"shikar ke"),(70.56,"chalte"),(71.12,"Asiatic"),(71.68,"sher"),(72.0,"khatam hokhe"),(72.48,"wala"),(72.72,"rahlan sa.")],73.45),
([(73.52,"Tab ihe"),(74.08,"nawab"),(74.72,"apna Gir"),(75.32,"ke jungle mein"),(76.24,"sheran ke"),(76.72,"bachawlan,"),(77.44,"shikari"),(77.92,"log ke"),(78.36,"mana ka"),(78.76,"dihlan!")],79.39),
([(79.60,"Aaj jungle"),(80.08,"mein"),(80.40,"Asiatic"),(80.96,"sher"),(81.32,"poora"),(81.72,"duniya mein"),(82.44,"khali"),(82.80,"Gujarat mein"),(83.40,"baadan sa.")],84.13),
([(84.187,"Ta jawan"),(84.64,"nawab"),(85.04,"sanki"),(85.40,"laagat"),(85.733,"rahlan,"),(86.293,"unkaro"),(86.72,"haath ba"),(87.36,"ki aajo"),(88.027,"Gir mein"),(88.48,"sher"),(88.76,"dahadela!")],89.44)]
os.makedirs(D+'/som',exist_ok=True); out=[]
for i,(w,fim) in enumerate(F):
    prox=F[i+1][0][0][0] if i+1<len(F) else 99
    if prox-fim<.30: fim=prox
    for k,(s,t) in enumerate(w):
        e=w[k+1][0] if k+1<len(w) else fim
        out.append((round(s*FPS),round(e*FPS),t))
open(D+'/som/legendas.tsv','w').write(''.join(f'{a}\t{b}\t{t}\n' for a,b,t in out))
# voice = master: format change only, no trimming or processing
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/ratan_take1.mp3','-ar','48000','-ac','1','-c:a','pcm_s24le',D+'/som/voz.wav'],check=True)
raw=subprocess.run(['ffmpeg','-v','error','-i',D+'/som/voz.wav','-f','f32le','-'],capture_output=True,check=True).stdout
x=array.array('f');x.frombytes(raw)
b=[math.sqrt(sum(v*v for v in x[i:i+1600])/1600) for i in range(0,len(x),1600)]
r=sorted(v for v in b if v>.01);ref=r[int(len(r)*.9)]
b=[min(1,v/ref) for v in b]+[0]*NQ
json.dump({'falas':[[w[0][0],f,'n',f'frase {i+1}'] for i,(w,f) in enumerate(F)],'palavras':[],'boca':[round(v,3) for v in b[:NQ]]},open(D+'/som/tempo.json','w'))
print(len(out),'captions; voice',len(x)/48000,'s; frames',NQ,'; bad',[o for o in out if o[1]-o[0]<4])
