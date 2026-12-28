#!/usr/bin/env python3
"""openverse.py: real recordings from Openverse, only ones allowed in a monetised video.
  search DIR            one search per line of DIR/sounds.tsv (name<TAB>query[<TAB>max seconds]); results saved in DIR/ov/
  list DIR [name]       candidates with number, length, licence, title (no network)
  get DIR name=3 ...    download candidate 3 for that name -> DIR/ov/name.wav (48 kHz) and a line in DIR/sound_credits.tsv
Without an account Openverse allows about 10 searches a day per internet address, and answers are saved, so nothing is searched twice.
When the limit is used up the script says how long to wait and stops. An account token in OPENVERSE_TOKEN raises the limit.
Licences: cc0 and pdm need no credit; by needs the credit line in the video description. nc, nd and sa are never asked for."""
import json, os, pathlib, re, subprocess, sys, urllib.error, urllib.parse, urllib.request
if len(sys.argv) < 3 or sys.argv[1] not in ('search', 'list', 'get'): sys.exit(__doc__)
cmd, D, rest = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3:]; O = D / 'ov'; OK = {'cc0', 'pdm', 'by'}
def fetch(u, token=None):
    h = {'User-Agent': 'audio-search/1.0'}
    if token: h['Authorization'] = 'Bearer ' + token
    return urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=40).read()
rows = [l.split('\t') for l in (D / 'sounds.tsv').read_text().splitlines() if l.strip() and l[0] != '#']
bad = [r[0] for r in rows if len(r) < 2 or not re.fullmatch(r'[a-z0-9_]+', r[0])]
if bad: sys.exit(f'sounds.tsv: write name<TAB>query, name in a-z 0-9 _ : {bad}')
if cmd == 'search':
    O.mkdir(exist_ok=True); tok = os.environ.get('OPENVERSE_TOKEN')
    for r in rows:
        f = O / f'{r[0]}.json'
        if f.exists(): print('saved  ', r[0]); continue
        try: j = json.loads(fetch('https://api.openverse.org/v1/audio/?' + urllib.parse.urlencode({'q': r[1], 'license': 'cc0,pdm,by', 'page_size': 20}), tok))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            s = int(e.headers.get('Retry-After') or 0); sys.exit(f'limit used up at "{r[0]}". Try again in {s // 3600} h {s % 3600 // 60} min. Do not work around it.')
        keep = [{k: x.get(k) for k in ('id', 'title', 'creator', 'license', 'license_version', 'license_url', 'foreign_landing_url', 'url', 'duration', 'source')} for x in j['results'] if x.get('license') in OK and x.get('url')]
        f.write_text(json.dumps(keep, indent=1, ensure_ascii=False)); print('found  ', r[0], len(keep))
elif cmd == 'list':
    for r in rows:
        f = O / f'{r[0]}.json'
        if rest and r[0] not in rest or not f.exists(): continue
        m = float(r[2]) if len(r) > 2 and r[2] else 1e9; print(f'## {r[0]} [{r[1]}]')
        for i, x in enumerate(json.loads(f.read_text())):
            s = (x['duration'] or 0) / 1000
            if s <= m: print(f"  {i:2} {s:6.1f}s {x['license']:4} {x['title'][:70]}")
else:
    C = D / 'sound_credits.tsv'; have = {l.split('\t')[0]: l for l in C.read_text().splitlines()[1:]} if C.exists() else {}
    for a in rest:
        n, _, i = a.partition('='); x = json.loads((O / f'{n}.json').read_text())[int(i)]; assert x['license'] in OK and x['url'].startswith('https://')
        raw = O / f'{n}.src'; raw.write_bytes(fetch(x['url']))
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(raw), '-t', '60', '-ar', '48000', '-c:a', 'pcm_s16le', str(O / f'{n}.wav')], check=True); raw.unlink()
        have[n] = '\t'.join(str(v or '').replace('\t', ' ') for v in (n, x['title'], x['creator'], x['license'], x['license_url'], x['foreign_landing_url'])); print('got', n, x['title'], x['license'])
    C.write_text('name\ttitle\tcreator\tlicence\tlicence_url\tpage\n' + '\n'.join(have.values()) + '\n')
    by = [l.split('\t') for l in have.values() if l.split('\t')[3] == 'by']
    if by: print('\nPut in the video description:'); [print(f'"{b[1]}" by {b[2]} (CC BY) {b[5]}') for b in by]
