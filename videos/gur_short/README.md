# गुड़ का आविष्कार? (Short, 70 सेकंड)

1080x1920, 24 fps. चार बोलते किरदार (दादा, बिरजू, काकी, मुनिया) और एक narrator. Everything on screen is drawn in code; no AI pictures or video.

- `film/voice.py <work>` cuts the five voice takes into `lines.json` + `vo_*.wav`; `film/timeline.js` is the shared clock.
- `W=<work> node film/build.cjs day dusk warm` paints the backdrops; `film/cast.js` the people and props; `film/film.js` the shots; `film/captions.js` words, step cards and buttons.
- `node film/shoot.cjs <work> <work>/fr 4 f 0 1686`, `python film/mix.py <work> <work>/mix.wav`, then `../bombay_dhamaka/film/join.sh` with `FRAMES=1687 BV=8M`.
- Fonts (Baloo 2, Rozha One) go in `film/fonts/`.
- Cover: `node film/thumb.cjs <work> <out.jpg>` (page `film/thumb.html`), saved as `../thumbs/thumb_gud_short.jpg`.
