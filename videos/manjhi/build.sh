#!/bin/sh
# Rebuild the film: sh build.sh   (needs the Lemo-Opuscar library with its core and voice packages; LIB = its folder)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar folder"; exit 1; }
PY="$LIB/.venv/bin/python"
# ffmpeg 7+ (a private copy, only when the system one is older)
if [ "$(ffmpeg -version 2>/dev/null | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9]*\).*/\1/p')" -lt 7 ] 2>/dev/null; then
  [ -x "$HERE/.tools/bin/pip" ] || python3 -m venv "$HERE/.tools"
  "$HERE/.tools/bin/pip" -q install imageio-ffmpeg
  ln -sf "$("$HERE/.tools/bin/python" -c 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())')" "$HERE/.tools/bin/ffmpeg"; PATH="$HERE/.tools/bin:$PATH"; export PATH
fi
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
"$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice/raw"
"$PY" - "$HERE/voice/raw" <<'P'
import sys, soundfile as sf                     # the three counts are spoken as one line, then split at its pauses
d = sys.argv[1]; a, sr = sf.read(d + '/l6.wav')
for n, (x, y) in dict(l6a=(0, .67), l6b=(.67, 1.41), l6c=(1.41, 9)).items(): sf.write(f'{d}/{n}.wav', a[int(x * sr):int(y * sr)], sr)
P
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 2
ffmpeg -y -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset medium -crf 23 -tune grain -maxrate 12M -bufsize 24M -c:a copy -movflags +faststart "$HERE/manjhi.mp4"
ffmpeg -y -loglevel error -ss 29 -i "$HERE/manjhi.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
"$PY" - "$HERE" <<'P'
import json, sys
h = sys.argv[1]; T = json.load(open(h + '/timeline.json'))
json.dump([dict(t0=max(0, v['t'] + a), t1=v['t'] + b, text=x) for v in T['vo'] for a, b, x in v['caps']], open(h + '/out/cues.json', 'w'), ensure_ascii=False)
P
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_hi-Latn.srt"
echo "done: $HERE/manjhi.mp4"
