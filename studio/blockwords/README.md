# blockwords
Scenes for the `jx-block-songs-reels` skill (install: `npx skills add jxngrx/jx-block-songs-reels -g`), drawn by `render.mjs` on a machine without a GPU.

- `aura.js` + `cast.js` + `aura_env.json`: "Vintage Attitude" dialogue duel, 59.4 s. `mix_aura.py song.mp3 mix.wav` adds quiet effects.
- Stills: `AUDIT=1 node render.mjs aura.js stills out .3 .13 1 2 3`
- Frames (resumable): `CAP=16 node render.mjs aura.js frames out 1 .5 0 1781 4`, then ffmpeg with the mix.
