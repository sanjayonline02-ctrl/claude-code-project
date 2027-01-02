# Is Sheher Mein Note Ki Baarish Hoti Hai (42.5 s, 1080x1920)

Money rains over the city; whoever picks up a note shrinks, whoever shares grows. Open golden-hour city, drone camera, dark outline around every character.

- Voice: Bunty - Funny Best Friend (`7b9mYhmnp0y2qSH1FnBL`, ElevenLabs library), `eleven_v4`, 1 take: `bunty_take1.mp3`; pauses cut with `tighten.py` (49.8 s -> 39.1 s). Script in `script.txt`, caption times in `words.json`.
- Sound effects: ElevenLabs, in `sfx/`. Music is synthesised in `make_audio.py`. The notes are made-up play money.
- Needs `bpy`, `numpy`, `pillow`, ffmpeg and `fonts/ArchivoBlack-Regular.ttf`; uses `../gussa/` and `../battery/city.py`, `../battery/art.py`.

```
W=work; python art.py $W/faces
python tighten.py bunty_take1.mp3 $W/voice_fast.wav .05 -26
python reel.py $W $W/final 6 60 0-1274       # resumable
python make_audio.py $W sfx $W/mix.wav
python finish.py $W/final $W/mix.wav out.mp4
python thumb.py $W $W/th 48 100 v,w && python thumb_text.py $W/th out
```
