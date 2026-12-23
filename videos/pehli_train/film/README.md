# Full film (11 min 0 s)

Everything on screen is drawn in code (three.js in headless Chromium). The first 45.2 s are the hook from `../hook`.

1. Work folder with the packages listed in `../hook/README.md`; render the hook there first (`full/00000.jpg` ...) and build its `mix.wav`.
2. `./build.sh <work>` bundles the page. `node shoot.cjs <work>/film/index.html <out> .5 list > <work>/shots.json` writes the shot list.
3. `./render.sh <work> <work>/film_frames` draws frames 1085-15844 (24 fps, 1080p) with four browsers. Run it again to resume.
4. `python audio.py vo <work>/shots.json <work>/mix.wav <out.wav>` builds the soundtrack.
5. `./join.sh <work> <out.wav> film.mp4 <work>/film_frames` adds the hook frames and encodes the video. `redo.sh` redraws single shots into another folder, which can be added after `film_frames`.

To look at single moments: `node shoot.cjs <work>/film/index.html <out> .5 356,434` (seconds).

`timeline.js` section starts, `shots.js` the 130 shots, `film.js` the moving things, `captions.js` on-screen text,
`pieces.js` sets, `people.js` figures, `paper.js` maps and documents, `kit.js` crowd drawing, `post.js` fog and film look,
`vo/` the ElevenLabs voice takes, `mixcheck.py` transcribes the mix to check the words.
