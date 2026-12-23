#!/bin/bash
# redo.sh <workdir holding the new build> <shots.json> <out dir> <shot ids, comma separated>: redraws only those shots, 4 browsers, resumable
F=$(cd "$(dirname "$0")"; pwd); W=$1; O=$3; mkdir -p $O
python3 - $2 $4 $W <<'P'
import json,sys
S={s['id']:s for s in json.load(open(sys.argv[1]))['shots']};f=[]
for k in sys.argv[2].split(','):
    s=S[k];f+=[q for q in range(1085,15845) if s['t0']<=q/24<s['t1']]
n=-(-len(f)//4)
for i in range(4):open(f'{sys.argv[3]}/redo{i}','w').write(' '.join(map(str,f[i*n:i*n+n])))
print(len(f),'frames')
P
for i in 0 1 2 3; do node $F/shoot.cjs $W/film/index.html $O 1 frames $W/redo$i 2>&1 | grep ERR & done; wait; echo "done: $(ls $O | grep -c 'jpg$')"
