# Voice, word times, captions, lip sync

## Voice (saved defaults)
- ElevenLabs voice **Sanjay sahu**, id `ESOazfMbAFrLsEIzGETo`, cloned, Hindi, male. Another voice only if the user names one for that video.
- Model `eleven_v4` with inline tags where they help: `[tense]`, `[whispers]`, `[nervous]`, `[laughs]`.
- `generations_count: 1`. Never two takes. Never call again because a download or status check failed: that charges again. Poll the same run instead.
- Few pauses, slightly fast.
- If `elevenlabsusercontent.com` is blocked, download from `fallback_download_url`.
- If the user sends their own recording, use it as it is. Only its level may change.
- Save as `videos/NAME/sanjay_take1.mp3`.

## Word times
Transcribe the audio and write `videos/NAME/words.json`: `[{"w": "Brazil,", "s": 0.04, "e": 0.87}, ...]`, in seconds, one entry per spoken word. Read it against the script word by word. Check the biggest gaps against the real silences in the audio, because transcribers drift by about 0.1 s around pauses. Tell the user the length and the accuracy.

## Captions
Write `videos/NAME/captions.txt`, one caption per line: `text|number of spoken words it covers`.

```
Brazil,|1
1988:|3
ek footballer ko|3
```

- Roman Hindi as typed in comments: "maidan me", not "maidaan mein".
- Digits for numbers. "unnees sau atthaasi" is 3 spoken words, shown as `1988:`.
- 1-3 words, breaking where the speaker breathes. The last word of a line gets its own caption when it is the punch ("mila,", "contract!").
- Same words and order as the voice.

## Sync
```sh
python3 SKILL/scripts/sync.py videos/NAME library/scenes/NAME
```
It writes into the scene's `som/` folder: `legendas.tsv` (captions), `tempo.json` (mouth opening per frame, and phrases for the mixer), `voz.wav` (voice) and a voice-only `mix.wav`. It prints `nq`, the total number of frames (voice + 3 s end card); put that in `historia.cpp`. It stops if the caption word counts do not add up.

**All timing in scene code is in 30ths of a second** (`q = seconds * 30`), whatever the output frame rate. Word at 13.70 s is `q = 411`.

Lip sync: call `bole(p, q)` last on the pose of the character who is *speaking inside the story* (a quoted line). The narrator's voice does not move anyone's mouth.
