# Hook sample (46 s)

The opening of the 1853 film, drawn entirely in code (three.js in headless Chromium).

1. In an empty work folder: `npm i three@0.180 topojson-client world-atlas esbuild @fontsource/tiro-devanagari-hindi @fontsource/special-elite @fontsource/homemade-apple @fontsource/rozha-one`
2. `WORK=<folder> ./render.sh <folder>/full 1 4` renders 1104 JPEG frames at 24 fps (finished frames are skipped).
3. `python audio.py vo.wav mix.wav` builds the voice edit, effects and music (needs numpy, scipy, soundfile, pyloudnorm; `vo.wav` is `voice_kuber.mp3` as mono 44.1 kHz).
4. Join both with ffmpeg.

`sdf.js` people and hands, `models.js` engine, rope and street, `map.js` map (coastline only, no borders), `post.js` fog and film look, `scene.js` shots and timing.
