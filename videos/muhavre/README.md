# Uncle Bole "Ullu Bana Diya"... Aur Sach Mein Ullu Ban Gaye (44 s, 1080x1920)

Every idiom said in this city comes true: an uncle becomes an owl, mice jump, a head turns into a curd pot, a mountain falls; a mother's loving idiom saves everyone. Open golden-hour city, drone camera, dark outline around every character.

- Voice: Bunty - Funny Best Friend (`7b9mYhmnp0y2qSH1FnBL`, ElevenLabs library), `eleven_v4`, 1 take: `bunty_take1.mp3`; pauses cut with `../note/tighten.py` (55.04 s -> 42.70 s), then 1.05x = 40.66 s. Script in `script.txt`, caption times in `words.json`.
- Sound effects: ElevenLabs, in `sfx/`. Music is synthesised in `make_audio.py`.
- `art.py`, `reel.py` and `finish.py` build on the files in `../note/` (same city, people and camera helpers).

```
W=work; python art.py $W/faces
python ../note/tighten.py bunty_take1.mp3 $W/voice_tight.wav .05 -26
ffmpeg -i $W/voice_tight.wav -af atempo=1.05 $W/voice_fast.wav
python reel.py $W $W/final 6 60 0-1319       # resumable; add w/total for parallel workers
python make_audio.py $W sfx $W/mix.wav
python finish.py $W/final $W/mix.wav out.mp4
python thumb.py $W $W/th 48 100 v,w && python thumb_text.py $W/th out
```
