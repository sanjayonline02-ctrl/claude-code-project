#!/bin/bash
# join.sh <work> <mix.wav> <out.mp4> <frame folders, later ones win>: links all frames in order and encodes 1080p24 for sending
set -e; W=$1; M=$2; O=$3; shift 3; L=$W/all; mkdir -p $L; find $L -type l -delete
for d in "$@"; do for f in $d/*.jpg; do ln -sf $f $L/${f##*/}; done; done
n=$(ls $L | wc -l); [ $n = ${FRAMES:-14661} ] || { echo "have $n frames, need ${FRAMES:-14661}"; exit 1; }
ffmpeg -v error -stats -y -framerate 24 -i $L/%05d.jpg -i $M -map 0:v -map 1:a -vf "hqdn3d=2:1.5:5:5,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
 -c:v libx264 -preset medium -b:v ${BV:-5M} -maxrate 9M -bufsize 18M -af "aresample=176400,alimiter=limit=0.70:attack=3:release=60:level=disabled,aresample=44100" -c:a aac -b:a 192k -shortest -movflags +faststart $O
