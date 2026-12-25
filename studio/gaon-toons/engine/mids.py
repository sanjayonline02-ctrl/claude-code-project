# times at the middle of every line of a scene range:  python3 engine/mids.py <build> <from_line> <to_line>
import json, sys
T = json.load(open(sys.argv[1] + '/timeline.json')); L = T['lines'][int(sys.argv[2]):int(sys.argv[3])]; print(','.join('%.2f' % (l['t0'] + (l['t1'] - l['t0']) * float(sys.argv[4] if len(sys.argv) > 4 else .7)) for l in L))
