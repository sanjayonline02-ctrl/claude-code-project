#!/bin/sh
# New project folder from the starter: sh new_film.sh path/to/my-film
set -e; K=$(cd "$(dirname "$0")/.." && pwd); [ -n "$1" ] || { echo "usage: new_film.sh folder"; exit 2; }
[ ! -e "$1/film.js" ] || { echo "$1 already holds a film"; exit 1; }
mkdir -p "$1/voice" "$1/audio" "$1/out"; cp -R "$K/assets/template/." "$1/"; cp "$K"/assets/sfx/*.mp3 "$1/audio/"; cp "$K/assets/music/veer_ras_48s.mp3" "$1/audio/music.mp3"; cp "$K/scripts/sound.py" "$K/scripts/mix_starter.py" "$1/"; mv "$1/mix_starter.py" "$1/mix.py"
echo "$1 ready"
