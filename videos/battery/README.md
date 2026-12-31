# Is Sheher Mein Sabke Sir Par Battery Hai (51.8 s, 1080x1920)

Everybody in the city carries a battery; at 0 % you turn to stone, and only hugs charge it. Every shot is wide (whole street, full bodies).

- Voice: Bunty - Funny Best Friend (`7b9mYhmnp0y2qSH1FnBL`, ElevenLabs library), `eleven_v4`, 1 take: `bunty_take1.mp3`; script in `script.txt`, caption times in `words.json`.
- Sound effects: ElevenLabs `eleven_text_to_sound_v3` in `sfx/`. Music is synthesised in `make_audio.py`.
- Needs `bpy`, `numpy`, `pillow`, ffmpeg and `fonts/ArchivoBlack-Regular.ttf` (google/fonts, ofl/archivoblack); uses `../gussa/kit.py` and `../gussa/faces.py`.

```
W=work; python art.py $W/faces
ffmpeg -i bunty_take1.mp3 -af "highpass=f=70,atempo=1.06" -ar 48000 -ac 2 $W/voice_fast.wav
python reel.py $W $W/final 6 60 0-1553       # resumable; times inside scene() are seconds of the voice take
python make_audio.py $W sfx $W/mix.wav
python finish.py $W/final $W/mix.wav out.mp4
python thumb.py $W $W/th 48 100 v,w && python thumb_text.py $W/th out
```
