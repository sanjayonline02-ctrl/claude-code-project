#!/bin/sh
# new_scene.sh NAME [PROJECT] : a small working scene in PROJECT/library/scenes/NAME
set -e
S=$(cd "$(dirname "$0")/.." && pwd); N=${1:?name of the scene, for example camel-chor}; P=${2:-.}; D="$P/library/scenes/$N"
[ -d "$P/library/base" ] || { echo "no library/ in $P. Run setup.sh first" >&2; exit 1; }
[ ! -e "$D" ] || { echo "$D already exists" >&2; exit 1; }
mkdir -p "$D/som"; cp "$S"/assets/template/* "$D/"; : > "$D/som/legendas.tsv"
echo "made $D"; echo "try: sh library/render.sh prova $N A:20,60 B:90,140"
