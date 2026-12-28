#!/bin/sh
# render.sh : library ke scene render karo.
#   sh library/render.sh prova chai-tapri S3:125 S8:345    kuch frames, jaldi (prova.jpg)
#   sh library/render.sh rascunho chai-tapri                poora scene, aadha size
#   sh library/render.sh final chai-tapri                   1080 x 1920
#   sh library/render.sh sheets                             character sheets aur transparent PNG
#   sh library/render.sh sheets-objects                     har object ki photo
set -e
L=$(cd "$(dirname "$0")" && pwd); E="$L/../skills/historias-em-codigo"
case "$1" in
  sheets) O="$L/sheets/_obra"; mkdir -p "$O"; ${CXX:-c++} -std=c++20 -O2 -ffp-contract=fast -fno-math-errno -pthread -I "$E/cpp" "$L/sheets/characters.cpp" -o "$O/sheets"; SKILL="$E" exec "$O/sheets" "$L/previews";;
  sheets-objects) C="$L/scenes/objects-catalog/_obra"; sh "$L/render.sh" final objects-catalog --limpo --saida "$C/catalog.mp4"; mkdir -p "$L/previews/objects"
    find "$C/final" -name 'q0000.jpg' | while read -r f; do n=$(basename "$(dirname "$f")"); ffmpeg -nostdin -v error -y -i "$f" -vf "crop=1080:1080:0:420,scale=540:540" -q:v 3 "$L/previews/objects/$n.jpg"; done; exit 0;;
esac
[ $# -ge 2 ] || { sed -n '2,8p' "$0"; exit 1; }
A=$1; P="$L/scenes/$2"; [ -f "$P/historia.cpp" ] || { echo "scene nahi mila: $2" >&2; exit 1; }; shift 2
# engine sirf scene ka folder dekhta hai, isliye library badli ho to dobara compile karao
[ -x "$P/_obra/filme" ] && [ -n "$(find "$L" -name '*.hpp' -newer "$P/_obra/filme" | head -1)" ] && rm -f "$P/_obra/filme"
exec sh "$E/historia.sh" "$A" "$P" "$@"
