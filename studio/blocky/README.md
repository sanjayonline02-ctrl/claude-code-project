# blocky - Roblox / voxel style music-video studio

Everything (people, train, rain, sky face) is code: three.js, no models, no footage. Every frame is a pure function of time.

- `src/engine.js` - voxel builder (hidden faces culled, corner AO), Roblox-style characters with drawn faces, lip-sync, cloth, tears, rain, wet reflections, post (depth of field, bloom, grade).
- `src/sets.js` - village halt + train, courtyard with swing, train window, viaduct with the cloud face, the photo.
- `src/mela.js` - night fair: ferris wheel, light-up dance floor, crowd, beams, confetti, fireworks, balloon, phone, promise tower.
- `src/haveli.js` - haveli with a balcony, moon, sun, horse, palanquin, cart, hoarding, garland, instanced crowd.
- `src/moves.js` - dance steps driven by a beat counter.
- `src/player.js` - shared by all songs: canvas, lip-sync envelope (`env/<song>.json`), captions, frame loop.
- `src/barsaat.js` (+ `lyrics.js`), `src/jhooth.js`, `src/shaadi.js` - one file per song: word timings and shots. No end cards.

`SONG=<file name>` picks the song (default `barsaat`).

```bash
npm install
python3 tools/make_env.py song.wav env/barsaat.json                   # needs librosa
SONG=barsaat node render.mjs stills /tmp/st 0.4 1.2 14.2 29.9                  # quick looks
SONG=barsaat node render.mjs frames /tmp/fr 1 0 917 3                          # first, last, workers; resumable
python3 tools/mix_audio.py song.mp3 mix.wav                       # mix_jhooth.py (frames 0-442), mix_shaadi.py (0-1672)
ffmpeg -framerate 30 -i /tmp/fr/f%05d.jpg -i mix.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 320k -shortest out.mp4
```

New song: make `env/<song>.json`, copy the closest song file in `src/`, change its words, kicks and `SHOTS`.
The songs are not in git (not ours to redistribute); keep the MP3s outside the repo.
