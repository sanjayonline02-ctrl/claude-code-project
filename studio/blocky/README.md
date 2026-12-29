# blocky - Roblox / voxel style music-video studio

Everything (people, train, rain, sky face) is code: three.js, no models, no footage. Every frame is a pure function of time.

- `src/engine.js` - voxel builder (hidden faces culled, corner AO), Roblox-style characters with drawn faces, lip-sync, cloth, tears, rain, wet reflections, post (depth of field, bloom, grade).
- `src/sets.js` - village halt + train, courtyard with swing, train window, viaduct with the cloud face, the photo.
- `src/lyrics.js` - word timings (Roman) and kick times. `env.json` - vocal loudness at 30 fps for the lip-sync.
- `src/main.js` - shots, captions, LIKE / SHARE / SUBSCRIBE end card.

```bash
npm install
python3 tools/make_env.py song.wav env.json                      # needs librosa
node render.mjs stills /tmp/st 0.4 1.2 14.2 29.9                  # quick looks
node render.mjs frames /tmp/fr 1 0 1010 3                         # first, last, workers; resumable
python3 tools/mix_audio.py song.mp3 mix.wav
ffmpeg -framerate 30 -i /tmp/fr/f%05d.jpg -i mix.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 320k -shortest out.mp4
```

New song: change `lyrics.js`, regenerate `env.json`, then edit the `SHOTS` list in `main.js`.
The song itself is not in git (it is not ours to redistribute); keep the MP3 outside the repo.
