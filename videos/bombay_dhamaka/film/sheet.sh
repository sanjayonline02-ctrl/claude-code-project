#!/bin/bash
# sheet.sh <work> <name> <fraction of each shot> [id prefix regex] [scale]: one still of each shot, on contact sheets
F=$(cd "$(dirname "$0")"; pwd); W=$1; N=$2; U=$3; RX=${4:-.}; SC=${5:-.4}; O=$W/$N; rm -rf $O; mkdir -p $O
python3 - $W $O $U "$RX" <<'P'
import sys,json,re
W,O,U,RX=sys.argv[1:];U=float(U);sh=[s for s in json.load(open(W+'/shots.json'))['shots'] if re.match(RX,s['id'])]
ts=[(s['id'],round(s['t0']+(s['t1']-s['t0'])*U,2)) for s in sh]
json.dump(ts,open(O+'/ts.json','w'));k=4;n=len(ts)
for i in range(k):open(f'{O}/l{i}','w').write(','.join('%.4f'%t for _,t in ts[i*n//k:(i+1)*n//k]))
P
for i in 0 1 2 3; do [ -s $O/l$i ] && node $F/shoot.cjs $W/film/index.html $O $SC $(cat $O/l$i) > $O/log$i 2>&1 & done; wait; grep -h "ERR\|rror\|WARN" $O/log* | sort | uniq -c | head -20
python3 - $O <<'P'
import sys,json
from PIL import Image,ImageDraw
O=sys.argv[1];ts=json.load(open(O+'/ts.json'));c=4;r=5
for p in range(0,len(ts),c*r):
    im=Image.new('RGB',(c*480,r*270));d=ImageDraw.Draw(im)
    for j,(i,t) in enumerate(ts[p:p+c*r]):
        try:a=Image.open(f'{O}/t{t:.2f}.jpg').resize((480,270))
        except Exception as e:continue
        x,y=j%c*480,j//c*270;im.paste(a,(x,y));d.rectangle((x,y,x+44,y+13),fill=0);d.text((x+3,y+1),i,fill='yellow')
    im.save(f'{O}/sheet{p//(c*r)}.jpg',quality=88)
P
awk '{print $3}' $O/log? | sort -n | tail -3
