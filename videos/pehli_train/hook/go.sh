#!/bin/bash
# go.sh <out.jpg> <cols> t1,t2,...  : test frames, four at a time, on one sheet
D=$(cd "$(dirname "$0")"; pwd); H=${WORK:-/tmp/claude-0/s/666470143401/scratchpad/hook}; bash $D/build.sh $H || exit 1; cd $H; rm -rf t; IFS=, read -ra T <<< "$3"; n=$(( (${#T[@]}+3)/4 ))
for((i=0;i<${#T[@]};i+=n)); do l=$(IFS=,; echo "${T[*]:i:n}"); PAGE=$H/page/index.html node $D/shoot.cjs t ${SC:-0.5} $l | grep -v load & done; wait
F=(); for t in "${T[@]}"; do F+=(t/t$(printf %.2f $t).jpg); done; ../v/bin/python sheet.py $1 $2 "${F[@]}"
