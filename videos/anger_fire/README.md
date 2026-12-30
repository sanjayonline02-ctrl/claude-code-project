# In This Town: Every Time You Get Angry, You Catch Fire

59.8 s vertical short. Clips 1, 2, 3 and 6 are the user's own footage; clips 4 and 5 (29.4-48.8 s, 12 shots) are made here in Blender (Cycles, `pip install bpy`).

1. `python3 blender/textures.py tex` - faces, flames, cloth. Also save the mantel portrait from the source clip (30.0 s, crop) as `tex/mom.png`.
2. `TEX=tex bash blender/render_all.sh frames` - renders 540x960, resumable.
   `--patch` re-renders only the wall picture (used once to swap it in s09 and s11).
3. `ffmpeg -i source.mp4 -fps_mode passthrough src/%04d.png`
4. `python3 edit.py edl edl.json` - cut list, timed to the voice.
5. `python3 edit.py seg src frames seg` - 1080x1920 24 fps segments with snow, poofs, tears, glow; then concat `seg/*.mp4`.
6. `python3 audio/make_audio.py voice.mp3 source.mp4 edl.json <sfx dir> mix.wav` - voice, ducked music, effects.

No captions, on-screen text or end card (series rule). The voice and source clip are not in git.
