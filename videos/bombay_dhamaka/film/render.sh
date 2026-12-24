#!/bin/bash
# render.sh <workdir> <frames dir> [first last]: draws every missing frame with 4 browsers. Run it again to resume.
F=$(cd "$(dirname "$0")"; pwd); W=$1; O=$2; A=${3:-0}; B=${4:-14660}; mkdir -p $O $W/lists; find $W/lists -mindepth 1 -delete
python3 - $W $O $A $B <<'P'
import sys,json,os
W,O,A,B=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
sh=json.load(open(W+'/shots.json'))['shots'];n=0
for s in sh:
    f=[q for q in range(A,B+1) if s['t0']<=q/24<s['t1'] and not os.path.exists(f'{O}/{q:05d}.jpg')]
    for i in range(0,len(f),60):open(f'{W}/lists/{n:04d}','w').write(' '.join(map(str,f[i:i+60])));n+=1
print(n,'chunks')
P
worker(){ while :; do L=$(ls $W/lists | grep -v lock | head -40 | while read l; do mkdir $W/lists/$l.lock 2>/dev/null && { echo $l; break; }; done); [ -z "$L" ] && break; node $F/shoot.cjs $W/film/index.html $O 1 frames $W/lists/$L 2>&1 | grep ERR; rm -f $W/lists/$L; rmdir $W/lists/$L.lock; done; }
for k in 1 2 3 4; do worker & sleep 1; done; wait; echo "frames: $(ls $O | grep -c 'jpg$')"
