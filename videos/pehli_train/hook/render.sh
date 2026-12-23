#!/bin/bash
# render.sh <outdir> <scale> <workers> [first last]  : renders in chunks of ${CH:-69} frames, skips finished frames
D=$(cd "$(dirname "$0")"; pwd); export D O=$1 SCL=$2; H=${WORK:-/tmp/claude-0/s/666470143401/scratchpad/hook}; export H; A=${4:-0}; B=${5:-1104}; export B; bash $D/build.sh $H
export CH=${CH:-69}; seq $A $CH $((B-1)) | xargs -P $3 -I{} bash -c 'e=$(({}+CH)); [ $e -gt $B ] && e=$B; PAGE=$H/page/index.html node $D/shoot.cjs $O $SCL frames {} $e'
