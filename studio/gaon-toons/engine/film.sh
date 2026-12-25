#!/bin/bash
# renders a story in one-minute chunks: film.sh <story> <build> [first_chunk] [last_chunk]  -> build/seg/NN.mp4 (frames are removed after each chunk)
cd "$(dirname "$0")/.."; B=$2; N=$(python3 -c "import json;t=json.load(open('$B/timeline.json'));print(round(t['total']*t['fps']))"); mkdir -p $B/seg; L=$(( (N-1)/1800 ))
for k in $(seq ${3:-0} ${4:-$L}); do a=$((k*1800)); z=$((a+1799)); [ $z -ge $N ] && z=$((N-1)); n=$(printf %02d $k); rm -rf $B/f$k; 
  STORY=$1 FRAMES=f$k node engine/render.js $B $a $z 4 && ffmpeg -v error -y -framerate 30 -start_number $a -i $B/f$k/%05d.jpg -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -g 60 $B/seg/$n.mp4 && rm -rf $B/f$k && echo "chunk $n ok"; done
