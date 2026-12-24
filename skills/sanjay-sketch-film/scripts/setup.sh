#!/bin/sh
# Checks and installs what the film needs. Prints the Python to use. sh scripts/setup.sh
V=${SKETCH_VENV:-$HOME/.sketch-film-venv}
if [ ! -x "$V/bin/python" ]; then python3 -m venv "$V" || { echo "python3 with venv is needed"; exit 1; }; fi
"$V/bin/python" -c 'import numpy, scipy, PIL, imageio_ffmpeg' 2>/dev/null || "$V/bin/pip" -q install numpy scipy pillow imageio-ffmpeg || exit 1
command -v ffmpeg >/dev/null || { ln -sf "$("$V/bin/python" -c 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())')" "$V/bin/ffmpeg"; echo "ffmpeg: private copy in $V/bin (put that folder first on PATH)"; }
command -v node >/dev/null || { echo "MISSING node 18+"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd)
(cd "$D" && node -e "require('playwright')" 2>/dev/null) || { echo "Playwright not found. Run: (cd $D && npm i --no-save playwright && npx playwright install chromium)"; exit 1; }
echo "ready. python: $V/bin/python"
