#!/bin/sh
# build_package.sh REPO OUT_DIR : full copy of this skill with library + engine inside assets/, ready to zip as a .skill
set -e
S=$(cd "$(dirname "$0")/.." && pwd); R=$(cd "$1" && pwd); mkdir -p "$2"; O="$(cd "$2" && pwd)/$(basename "$S")"; [ ! -e "$O" ] || { echo "$O already exists" >&2; exit 1; }
cp -R "$S" "$O"
cd "$R"; git ls-files library skills/historias-em-codigo | grep -vE '^library/previews/png/|/prova\.jpg$' | while IFS= read -r f; do
  t="$O/assets/${f#skills/}"; mkdir -p "$(dirname "$t")"; cp "$f" "$t"; done
# a package may hold only one SKILL.md
mv "$O/assets/historias-em-codigo/SKILL.md" "$O/assets/historias-em-codigo/ENGINE.md"
du -sh "$O"
