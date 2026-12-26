#!/bin/bash
# sheet.sh <work> <out.jpg> <columns> t1 t2 ...: draws those moments at half size with 4 browsers and tiles them in order
F=$(cd "$(dirname "$0")"; pwd); W=$1; O=$2; C=$3; shift 3; D=$W/sh_$$; mkdir -p $D; i=0; declare -a L; for t in "$@"; do k=$((i%4)); L[$k]="${L[$k]:+${L[$k]},}$t"; i=$((i+1)); done
for k in 0 1 2 3; do [ -n "${L[$k]}" ] && (node $F/shoot.cjs $W/film/index.html $D .5 ${L[$k]} 2>&1 | grep -v "^P[0-9]" ) & done; wait
n=0; for t in "$@"; do ln -s $D/t$(printf %.2f $t).jpg $D/s$(printf %03d $n).jpg; n=$((n+1)); done; ffmpeg -v error -y -i $D/s%03d.jpg -vf "scale=${SW:-420}:-1,tile=${C}x$(( (n+C-1)/C ))" -frames:v 1 $O
