# Is Train Mein Sona Mana Hai - 45 s Roblox-style reel (Blender Cycles, all code)
Uses the characters and shapes of `../gussa/kit.py` and `../gussa/faces.py`. `script.txt` = voiceover (Sanjay sahu, 1 take), `words.json` = captions.
```bash
# venv with bpy, pillow, numpy and fonts/ArchivoBlack-Regular.ttf: see ../gussa/README.md
v/bin/python art.py WORK/faces && cp dream/*.png WORK/faces/     # faces, signs, dream pictures (dream1-3 are frames of this reel)
ffmpeg -i sanjay_take1.mp3 -af atempo=1.05,highpass=f=70 -ar 48000 -ac 2 WORK/voice_fast.wav
v/bin/python reel.py WORK WORK/final 6 60 0-1349                 # about 1 h 45 min on 4 cores, resumable; one process is fastest
v/bin/python make_audio.py WORK sfx WORK/mix.wav                  # sfx/ = 24 ElevenLabs sound effects (1 take each)
v/bin/python finish.py WORK/final WORK/mix.wav Sona_Mana_Hai_v1.mp4
```
`dream/` is not in git: dream1-3 are square crops of frames t1.20, t33.95 and t39.20 (render those three first with any picture as placeholder).
`props.py` = train carriage, engine cab, passing scenery, dream bubble, sea, boat, fish, dinosaur, ice cream.
Thumbnail: `python thumb.py WORK WORK/th 20 100 v,w && python thumb_text.py WORK/th OUT_PREFIX`. Title, description and tags: `TITLE.md`.
