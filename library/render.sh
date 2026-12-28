#!/bin/sh
# render.sh : library ke scene render karo.
#   sh library/render.sh prova chai-tapri S3:125 S8:345    kuch frames, jaldi (prova.jpg)
#   sh library/render.sh rascunho chai-tapri                poora scene, aadha size
#   sh library/render.sh final chai-tapri                   1080 x 1920
#   sh library/render.sh rascunho kaiser --so F,H         sirf ye scenes dobara, baaki pehle wale
#   rascunho/final: saare core, aur har scene ki alag file bhi scenes/<naam>/alag/ me
#   sh library/render.sh sheets                             character sheets aur transparent PNG
#   sh library/render.sh sheets-objects                     har object ki photo
set -e
L=$(cd "$(dirname "$0")" && pwd); E="$L/../skills/historias-em-codigo"
case "$1" in
  sheets) O="$L/sheets/_obra"; mkdir -p "$O"; ${CXX:-c++} -std=c++20 -O2 -ffp-contract=fast -fno-math-errno -pthread -I "$E/cpp" "$L/sheets/characters.cpp" -o "$O/sheets"; SKILL="$E" exec "$O/sheets" "$L/previews";;
  sheets-objects) C="$L/scenes/objects-catalog/_obra"; sh "$L/render.sh" final objects-catalog --limpo --saida "$C/catalog.mp4"; mkdir -p "$L/previews/objects"
    find "$C/final" -name 'q0000.jpg' | while read -r f; do n=$(basename "$(dirname "$f")"); ffmpeg -nostdin -v error -y -i "$f" -vf "crop=1080:1080:0:420,scale=540:540" -q:v 3 "$L/previews/objects/$n.jpg"; done; exit 0;;
esac
[ $# -ge 2 ] || { sed -n '2,10p' "$0"; exit 1; }
A=$1; P="$L/scenes/$2"; [ -f "$P/historia.cpp" ] || { echo "scene nahi mila: $2" >&2; exit 1; }; shift 2
# engine sirf scene ka folder dekhta hai, isliye library badli ho to dobara compile karao
[ -x "$P/_obra/filme" ] && [ -n "$(find "$L" -name '*.hpp' -newer "$P/_obra/filme" | head -1)" ] && rm -f "$P/_obra/filme"
case "$A" in rascunho|final) ;; *) exec sh "$E/historia.sh" "$A" "$P" "$@";; esac
# engine ek saath core/3 frame banata hai: 3 guna batane par har core par ek frame, koi core khaali nahi
C=$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 4); NUCLEOS=${NUCLEOS:-$((C * 3))}; export NUCLEOS
sh "$E/historia.sh" "$A" "$P" "$@"
# har scene alag file me. scenes.tsv: naam, pehla frame, aakhri ke baad wala frame (30 fps)
[ -f "$P/scenes.tsv" ] || exit 0
N=$(basename "$P"); V="$P/$N.mp4"; [ "$A" = rascunho ] && V="$P/$N-rascunho.mp4"; [ -f "$V" ] || exit 0; O="$P/alag/$A"; mkdir -p "$O"
while read -r n a b; do [ -n "$n" ] || continue
  ffmpeg -nostdin -v error -y -i "$V" -filter_complex "[0:v]trim=start_frame=$a:end_frame=$b,setpts=PTS-STARTPTS[v];[0:a]atrim=start_sample=$((a * 1600)):end_sample=$((b * 1600)),asetpts=PTS-STARTPTS[s]" -map "[v]" -map "[s]" -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "$O/$n.mp4"
done < "$P/scenes.tsv"
echo "alag scenes: $O"
