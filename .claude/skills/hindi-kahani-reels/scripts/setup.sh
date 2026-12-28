#!/bin/sh
# setup.sh PROJECT : put library/ and skills/historias-em-codigo/ in a project if they are missing. Never overwrites.
set -e
S=$(cd "$(dirname "$0")/.." && pwd); P=${1:-.}; mkdir -p "$P"; P=$(cd "$P" && pwd)
for d in library skills/historias-em-codigo; do
  if [ -d "$P/$d" ]; then echo "ok      $d (already here, not touched)"
  elif [ -d "$S/assets/$(basename "$d")" ]; then mkdir -p "$P/$(dirname "$d")"; cp -R "$S/assets/$(basename "$d")" "$P/$d"; echo "copied  $d"
  else echo "MISSING $d: not in $P and not in this skill's assets/. Use the full .skill package or the original repo." >&2; exit 1; fi
done
sh "$P/skills/historias-em-codigo/historia.sh" verificar
