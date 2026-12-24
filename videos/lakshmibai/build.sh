#!/bin/sh
# Rebuild the film: sh build.sh   (needs the Lemo-Opuscar library with its core packages; LIB = its folder; ffmpeg 7+ first on PATH)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; PY="$LIB/.venv/bin/python"
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar folder"; exit 1; }
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
"$PY" "$HERE/mix.py"
[ -n "$KEEP_PICTURE" ] || node "$LIB/core/render/video.mjs" "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
LEMO_COLOR=bt709 sh "$LIB/core/render/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 0
ffmpeg -y -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset medium -crf 19 -maxrate 14M -bufsize 28M -c:a copy -movflags +faststart "$HERE/rani_lakshmibai.mp4"
ffmpeg -y -loglevel error -ss 46.2 -i "$HERE/rani_lakshmibai.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
"$PY" - "$HERE" <<'P'
import json, sys
h = sys.argv[1]; T = json.load(open(h + '/timeline.json'))
json.dump([dict(t0=c['t0'], t1=c['t1'], text=' '.join(w[0] for w in c['w'])) for c in T['caps']], open(h + '/out/cues.json', 'w'), ensure_ascii=False)
P
"$PY" "$LIB/core/render/srt.py" "$HERE/out/cues.json" "$HERE/subtitles_hi.srt"
echo "done: $HERE/rani_lakshmibai.mp4"
