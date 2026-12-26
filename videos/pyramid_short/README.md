# पिरामिड Short (60 सेकंड, 1080x1920)

"40 डिग्री की गर्मी में भी पिरामिड अंदर से ठंडा क्यों?" आवाज़ (Sanjay Sahu की क्लोन की हुई आवाज़), संगीत और सारे साउंड इफ़ेक्ट ElevenLabs से; तस्वीरें three.js से कोड में।

- `film/shots.js` शॉट लिस्ट, `film/sets.js` सेट, `film/folk.js` लोग, `film/captions.js` बोले गए शब्द और बटन, `film/words.json` शब्दों का समय
- `film/build.sh <work>` पेज बनाता है, `film/sheet.sh` जाँच की तस्वीरें, `film/render.sh <work> <frames>` सारे फ्रेम, `film/mix.py film/sfx <mix.wav>` साउंड (`film/sfx/` में आवाज़, संगीत और इफ़ेक्ट)
- जोड़ना: `FRAMES=1440 BV=9M ../bombay_dhamaka/film/join.sh <work> <mix.wav> <out.mp4> <frames>`
