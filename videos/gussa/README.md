# Gussa Mana Hai - 20 s Roblox-style trial reel (Blender Cycles, all code)
`ANALYSIS.md` = @DrizoBlox study, `script.txt` = voiceover, `words.json` = captions.
```bash
python3 -m venv v && v/bin/pip install bpy pillow numpy          # Blender 5.3 as a Python module (Python 3.13)
# put ArchivoBlack-Regular.ttf (google/fonts, ofl/archivoblack) in fonts/
v/bin/python faces.py WORK/faces
ffmpeg -i sanjay_take1.mp3 -af atempo=1.15,highpass=f=70 -ar 48000 -ac 2 WORK/voice_fast.wav
for k in 0 1 2; do v/bin/python reel.py WORK WORK/final 6 67 0-599 $k/3 & done   # about 65 min on 4 cores, resumable
v/bin/python make_audio.py WORK ../../studio/ricks-clips/code/public/sfx WORK/mix.wav
v/bin/python finish.py WORK/final WORK/mix.wav Gussa_Mana_Hai_v1.mp4
```
`kit.py` holds the reusable blocky characters, village set and balloon-head rig.
