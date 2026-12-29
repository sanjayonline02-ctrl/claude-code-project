# रूपकुंड: 31 सेकंड का ट्रायल (ऑयल पेंटिंग, पैलेट नाइफ़ स्टाइल)

1080x1920, 24 fps. Every frame is painted in code from knife strokes; no AI pictures.

- `film/refs.js` lit 3D reference scenes, `film/plates.js` turns them into strokes, `film/film.js` the nine shots, `film/captions.js` words and buttons, `film/timeline.js` the shared clock, `film/mix.py` the sound.
- Elevation tiles go in `<work>/dem/{x}_{y}.png` (terrarium, zoom 5, x 17-24, y 10-15).
- `W=<work> node film/build.cjs lake0 lake1 storm night lake4 ice bed skull bones ranger pil1 pil2 trav map studio`
- `QS='?ss=2' node film/shoot.cjs <work> <work>/fr 4 f 0 743`, `python film/mix.py <work>/mix.wav`, then `../bombay_dhamaka/film/join.sh` with `FRAMES=744`.
