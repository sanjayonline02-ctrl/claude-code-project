#!/bin/bash
# join.sh <work> <mix.wav> <out.mp4> <frame folders, later ones win>: links all frames in order and encodes 1080p24 for sending
set -e; W=$1; M=$2; O=$3; shift 3; L=$W/all; mkdir -p $L; find $L -type l -delete
for i in $(seq 0 1084); do ln -s $W/full/$(printf %05d $i).jpg $L/$(printf %05d $i).jpg; done
for d in "$@"; do for f in $d/*.jpg; do ln -sf $f $L/${f##*/}; done; done
n=$(ls $L | wc -l); [ $n = 15845 ] || { echo "have $n frames, need 15845"; exit 1; }
ffmpeg -v error -stats -y -framerate 24 -i $L/%05d.jpg -i $M -map 0:v -map 1:a -vf "hqdn3d=2:1.5:5:5,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
 -c:v libx264 -preset medium -b:v ${BV:-5M} -maxrate 9M -bufsize 18M -c:a aac -b:a 192k -shortest -movflags +faststart $O
