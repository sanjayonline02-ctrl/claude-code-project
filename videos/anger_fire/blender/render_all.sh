#!/bin/bash
# resumable: finished frames (those with a .json) are skipped.
# s05 s07 s08 s12 are slow camera moves: every 2nd frame is rendered, edit.py fills the gaps with optical flow.
OUT=${1:-frames}; HERE=$(cd "$(dirname "$0")"; pwd); PY=${PY:-python3}; SPP=${SPP:-4}
for j in "s10 0/2" "s10 1/2" "s06 0/2" "s06 1/2" "s01 0/2" "s01 1/2" "s09 0/2" "s09 1/2" "s05 0/2" "s07 0/2" "s12 0/2" "s08 0/2" "s04 0/2" "s04 1/2" "s03 0/2" "s03 1/2" "s11 0/2" "s11 1/2" "s02 0/2" "s02 1/2"; do echo $j; done |
 xargs -P 4 -L1 bash -c "$PY $HERE/render.py $OUT \$0 --part \$1 --threads 1 --spp $SPP 2>&1 | grep --line-buffered -E '^F|^build|Error|line'"
