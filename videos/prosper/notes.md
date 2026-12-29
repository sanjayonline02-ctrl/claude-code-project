# Prosper home-tour reel (talking head + b-roll edit)
40.0 s, 1080x1920, 30 fps, 90 BPM (1 beat = 20 frames, every cut on a beat). The voice keeps its timing; only the silent tour is shortened by one music cycle (10.667 s).

Work dir `$W` holds: `src/` (60 fps JPEGs of the source, 00000.jpg...), `matte/`, `base/`, `fg/`, `web/` (Fraunces + Manrope woff2 from fontsource, `ph/`), `out/`.
1. `matte.py $W/src $W/matte 0 692 rvm.onnx` and `... 2620 2879 ...` (RobustVideoMatting v1.0.0 mobilenetv3 onnx, GitHub release)
2. `assets.py $W states-10m.json` (npm us-atlas), `track.py $W` (call-out anchors)
3. `base.py $W <k> 1112 4` for k = 0..3 (retime, camera, motion blur, grade)
4. `node render.js $W $W/out 0-1200` (graphics + captions from `scene.html`)
5. `audio.py source.mp4 <kit>/public/sfx mix.wav 1.2`, then mux with ffmpeg
