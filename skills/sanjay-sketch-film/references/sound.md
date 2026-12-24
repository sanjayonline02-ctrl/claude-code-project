# Sound: ElevenLabs voice, music, effects, and the mix

## 1. Voice: "Sanjay sahu"

- voice_id `@@VOICE_ID@@`. It is the user's own cloned voice and lives in their ElevenLabs account. If the id fails, find it by name with `voices_list_mine` (search `sahu`). If it is not there, the wrong account is connected: tell the user, do not pick another voice silently.
- Tool `creative_generate_speech`, model `eleven_v4`, `generations_count: 1`. The whole script in one call: one take sounds like one person telling one story.
- Then poll `creative_get_flow_run_status` until complete and download the mp3. If `elevenlabsusercontent.com` is blocked, use the `storage.googleapis.com` link the tool also gives.
- About 16 characters a second; 720 characters gave 44 s and cost about 360 credits.
- Tags in square brackets steer the feeling, one at the start of a line: `[dramatically] [serious] [softly] [angry] [tense] [whispers] [excited] [proud] [sad] [warmly] [short pause]`. Commas and `…` make breaths. Years and numbers in words.

The Rani text as it was sent, as a model:

```
[dramatically] क्या होगा, अगर कोई आपसे आपका पूरा राज्य छीन ले? [short pause]
[serious] अठारह सौ तिरेपन। झाँसी के राजा नहीं रहे। अंग्रेज़ों ने उनके गोद लिए बेटे को वारिस नहीं माना, और झाँसी पर कब्ज़ा कर लिया।
[softly] कहते हैं, रानी ने बस इतना कहा… [angry] मैं अपनी झाँसी नहीं दूँगी! [short pause]
[tense] मार्च, अठारह सौ अट्ठावन। अंग्रेज़ी तोपों ने किले को घेर लिया।
[whispers] फिर एक रात, रानी घोड़े पर सवार हुईं… [excited] और घेरा तोड़कर निकल गईं।
[proud] दो महीने बाद, उन्होंने साथियों के साथ, ग्वालियर जीत लिया!
[sad] पर जून में, लड़ते-लड़ते, रानी शहीद हो गईं। [short pause]
[serious] जिस अंग्रेज़ जनरल से वो लड़ीं, उसी ने उन्हें, सबसे खतरनाक नेता कहा।
[warmly] झाँसी छिन गई। पर रानी… आज भी झाँसी की ही हैं।
```

## 2. Music

Tool `creative_generate_in_flow`, node type `music`, model `eleven_music_v2_5`, parameters `{"duration_seconds": 48, "instrumental": true, "lyrics_type": "instrumental"}`, about 360 credits for 48 s. Generate it **after** the voice, with the real section times in the prompt. The Rani prompt:

> Epic cinematic Indian historical score, instrumental, no vocals, D minor, around 100 bpm, rich film-orchestra production with sarangi, bansuri, tanpura, low strings, brass, dhol, nagada and taiko drums. 0-5s: dark tanpura drone with one lonely sarangi phrase, tense. 5-14s: sorrowful bansuri and slow low strings. 14-19s: drops to near silence, then one huge defiant drum and brass hit at 17s. 19-23s: ominous marching war drums and low brass. 23-32s: racing galloping dhol and nagada rhythm with fast string ostinato, heroic theme rising to a triumphant brass climax at 31s. 32-36s: sudden drop, solo mournful sarangi. 36-41s: slow noble build with strings and soft drums. 41-48s: warm majestic full-orchestra finale, ending on one final ringing chord.

Other moods: say the key, speed, instruments and what happens second by second. Science or invention: "curious pizzicato strings, soft marimba, santoor". Sad biography: "solo sarangi, piano, tanpura". The model does not hit the seconds exactly, so measure the result (`measure.py`) and move it with `src`, `repeat` and `level`.

Bundled for free: `audio/music.mp3` in every new film (this score, 48 s).

## 3. Effects

Node type `sfx`, model `eleven_text_to_sound_v3`, parameters `{"prompt_influence": 0.3, "loop": false}`, about 10 credits each. Bundled (name, prompt used, where the hit sits in the file):

| File | Prompt | Hit at |
|---|---|---|
| cannon | Single old black-powder cannon blast, deep heavy boom with sharp attack and long rolling echo across open land | .04 |
| wall | Cannonball smashing into a stone wall, heavy impact, crumbling rocks and falling debris | .42 |
| gallop (8 s) | One horse galloping fast on dry dirt, close, steady powerful hoofbeats | steady from 1.8 |
| neigh | Single horse neigh, loud, strong whinny, outdoors | 1.18 |
| draw | Sword drawn from metal scabbard, sharp ringing steel shing, long tail | .2 |
| clash | Two steel swords clashing several times, crisp metallic hits, sword fight, close | .22 .94 1.76 2.58 3.58 |
| battle (10 s) | Distant old battlefield, men shouting, muskets cracking and faraway cannons, wordless | bed |
| pencil (8 s) | Pencil sketching fast strokes on rough paper, close-mic, dry scratching | quiet, bed |
| stamp | Heavy wooden rubber stamp slammed once on paper on a desk, hard thud | .36 |
| cheer | Large crowd of soldiers roaring in victory, wordless cheer, outdoors | bed |
| bell | Single strike of a large bronze temple bell, warm deep tone, long decay | .2 |
| night (8 s) | Quiet Indian countryside at night, crickets and soft wind | quiet, bed |
| whoosh | Fast deep airy whoosh passing by with low sub tail | .58 |

A good prompt names one sound, its material, distance and tail; add "wordless" for crowds. Run `measure.py` on new files and add the hit time to `ATTACK` in the film's `sound.py`, so the sound lands exactly on the picture.

## 4. Mix (`mix.py`)

`M.voice(file)`, `M.music(file, level=[(t, dB)...], cuts=[(from, to)], src=, repeat=(beat, length))`, `M.fx(name, t, dB, pan, a=, b=, k=)`, `M.low(name, t, dB)`, `M.whoosh(t)`, `M.pencil(t0, t1)`, `M.bed(name, t0, t1, dB)`, `M.finish()`. Take all times from `M.H` and `M.TL['shots']`.

What worked:
- Everything ducks under the voice (music by 7.5 dB); final loudness -14 LUFS, peaks under -1.5 dB. `finish` does this.
- Every blow has two layers: the effect, and `M.low` of cannon or stamp for weight. The rage line and the title deserve the biggest.
- **Silence is an effect.** Stop the music (`cuts`) half a second before the loudest line and at a death.
- A bed under every scene (battle, night, cheer) at -18 to -24 dB, whoosh on fast cuts at about -13, pencil where things draw themselves.
- Not every cut needs a sound. Leave the emotional lines clean.
- To end the music with the film, repeat one bar (`repeat`, the loop length printed by `measure.py`) at a strong beat where the voice is speaking, or start it later with `src`.
- If speech recognition is available, run it on the finished mix. A word it no longer hears is a word people miss on a phone.
