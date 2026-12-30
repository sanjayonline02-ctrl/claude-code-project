# KUAN: paani tak kaun pahunchega?

> **Update (v1 video):** bina voiceover ke bana hai, sirf action, chhote text, SFX aur music. Lambai 35.7 s (32.7 s kahani + 3 s end card).
> Neeche ka voiceover plan purana hai. Asli timing `anim/scene.js` mein hai. Badlav: paani Josh ke patthar par haar maante hi dikh jaata hai.
>
> **Dobara banana:** `anim/` mein `node render.js <frames> all`, phir `python3 audio.py <frames>/cues.json kuan_raw.wav` (numpy, scipy), phir ffmpeg se
> `volume=2.2dB,alimiter=limit=0.80:attack=3:release=60:level=false` lagakar jodna. Ek still: `node render.js <dir> 12.5`.
> Font: Oswald (OFL). Splash: freesound 415668 (Openverse par CC0). Baaki saari awaazein aur music code se bani hain.

**Ek line mein:** Chaar log kuan khodte hain. Sabse tez wala paani se sirf 1 haath pehle chhod deta hai, aur roz 1 haath khodne wala pahunch jaata hai.

- Lambai: lagbhag 36 s kahani + 3 s end card = **39 s** (andaza; asli timing voiceover se aayegi)
- 1080x1920, 30 fps, 2D code animation. Kahani, kirdaar aur design hamare apne hain; reference Short se sirf "4 log, 1 race" ka format liya hai.
- Voice: Sanjay sahu, eleven_v4, 1 take, kam pause, thoda tez. Text: `vo.txt`
- Storyboard: `storyboard/storyboard.png`

## Script (Roman Hindi, captions bhi yahi)

| # | Voiceover | Andazan time |
|---|---|---|
| 1 | Chaar log, chaar kuen. Paani tak kaun pahunchega? | 0.0-2.8 |
| 2 | Pehle din Josh ne 10 haath khod daale. Aadat ne sirf 1. | 2.8-6.9 |
| 3 | Josh hansa, "Itne mein to budhaapa aa jaayega!" | 6.9-9.7 |
| 4 | Paanchve din patthar aaya. Josh bola, "Yahan paani hai hi nahi." Aur chala gaya. | 9.7-14.5 |
| 5 | Junoon din-raat khodta raha, deewar nahi sambhali. Saatve din sab dhans gaya. | 14.5-18.6 |
| 6 | Gussa patthar se hi lad pada. Pehle kudaal tooti, phir himmat. | 18.6-22.4 |
| 7 | Aur Aadat? Roz 1 haath. Roz eent. Roz neend. | 22.4-25.5 |
| 8 | Chalisve din bhi usne bas 1 haath khoda. Aur paani aa gaya! | 25.5-29.7 |
| 9 | Josh paani se sirf 1 haath door tha. | 29.7-32.4 |
| 10 | Aur aaj wo kahin aur, naya kuan khod raha hai. | 32.4-35.9 |
| - | End card: LIKE / SHARE / SUBSCRIBE | 35.9-38.9 |

## Kirdaar (safed stickman, rangeen pagdi)

| Kirdaar | Rang | Chaal | Anjaam |
|---|---|---|---|
| Josh | Narangi | Bahut tez, uchhal-kood | Patthar par 3 vaar, phir chala jaata hai |
| Aadat | Firozi | Ek jaisi, shaant. Har haath par eent ki deewar | Paani |
| Junoon | Baingani | Din-raat, kabhi rukta nahi, eent nahi lagata | Mitti dhans jaati hai (kirdaar surakshit) |
| Gussa | Laal | Zor-zor se, bina taal | Kudaal toot-ti hai, thak kar baith jaata hai |

Khoon nahi dikhana hai. Gusse ke liye laal chamak aur screen shake kaafi hai.

## Gehraai ka hisaab (haath mein)

Zameen sabke liye ek jaisi: 0-39 mitti, 39-40 patthar, 40 ke neeche paani.

| Din | Josh | Aadat | Junoon | Gussa |
|---|---|---|---|---|
| 1 | 10 | 1 | 8 | 6 |
| 5 | **39, chhod diya** | 5 | 30 | 24 |
| 7 | 39 | 7 | **36, dhans kar 9** | 32 |
| 9 | 39 | 9 | 9 | **39, kudaal tooti** |
| 22 | 39 | 22 | 9 | 39 |
| 40 | 39 | **40, paani** | 9 | 39 |

## Screen layout

- y 185: sawaal "PAANI TAK KAUN PAHUNCHEGA?" (hamesha), y 262: din ka counter
- y 380-1290: 4 khadi patti, upar naam aur haath ka counter
- y 1375: captions, 1-3 shabd. y 1450 ke neeche khaali, kyunki wahan YouTube ke button aur title aate hain
- Josh aur Aadat saath-saath hain, taaki shot 9 mein dono ek frame mein aayein
- Paani shuru mein **nahi** dikhana: patthar ke neeche sirf "?"

## Shot plan

| Shot | Kya dikhega | Camera | Text / counter | Sound |
|---|---|---|---|---|
| 1 | Pehle frame se hi chaaron khod rahe hain | Poora view, halka push-in | Sawaal, DIN 1 | 4 kudaal, alag-alag taal |
| 2 | Josh 0 se 10 tak girta hai. Aadat 1 haath khod kar eent lagata hai | Josh par tez zoom, phir Aadat par | Josh 10, Aadat 1 | Tez khudai, eent ki "tak" |
| 3 | Josh apne kuen se jhaank kar hansta hai, Aadat khodta rehta hai | Josh aur Aadat, do patti | - | Josh ki hansi (voice mein) |
| 4 | Kudaal patthar par: 3 vaar, chingaari. Kudaal chhod kar bahar, frame se gayab. Patti dhundhli | Neeche close-up, phir upar tak saath | DIN 5, Josh 39 | 3 "tan", kudaal girna, kadam |
| 5 | Aasman din-raat badalta hai. Bina eent ki deewar mein daraar, phir mitti bhar jaati hai. Junoon upar 9 haath par | Junoon par zoom, dhansne par shake | DIN 7, Junoon 36 se 9 | Daraar, mitti girna |
| 6 | Laal chamak, patthar par lagataar vaar, kudaal ke 2 tukde, Gussa baith jaata hai | Tez zoom, har vaar par shake | DIN 9, Gussa 39 | Bhaari vaar, lakdi tootna |
| 7 | Baaki 3 patti dhundhli. Aadat ka 3 kadam ka loop: khodo, eent, so jao. Har baar tez | Aadat ke saath dheere neeche | DIN 10 se 39, Aadat 10 se 39 | Khodo-eent ki taal, din ki tick |
| 8 | Patthar par wahi roz wale vaar. Daraar, aadha pal sannata, phir paani phoot-ta hai | Close-up, paani par jhatke se poora view | DIN 40, Aadat 40 | Patthar tootna, paani, music khulta hai |
| 9 | Camera baayi taraf Josh ke khaali kuen par. X-ray: chhodi hui kudaal ke theek neeche neela paani | Dheema pan aur zoom | "1 haath" ka teer | Ek boond, music dheema |
| 10 | Door khet mein Josh naya kuan khod raha hai, 10 haath, wahi josh. Peechhe 5 aadhe kuen | Zoom out | DIN 41 | Shot 1 wali kudaal ki awaaz |
| End | LIKE / SHARE / SUBSCRIBE, sawaal: "Tum kaun ho? Comment karo" | - | - | Chhoti bell |

## Sound

- Har SFX voice ke 30 % par, usi frame par jahan cheez dikhe
- Music: dheemi dholak ki taal, shot 7 mein tez, shot 8 se pehle aadha pal sannata, paani par khulta hai. Voice ke neeche duck
- Repo mein pehle se: `videos/sindoor/el/drip.mp3` (boond), `well.mp3`, `whoosh_el.mp3`; sunkar tay karna hai ki jamte hain ya nahi
