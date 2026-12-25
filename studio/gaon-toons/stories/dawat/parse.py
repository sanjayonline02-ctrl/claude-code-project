import re, os
def parse():
    H = os.path.dirname(os.path.abspath(__file__)); S = []; L = []; n = {}
    for r in open(f'{H}/script.txt', encoding='utf8'):
        r = r.strip()
        if not r or r[0] == '#': continue
        if r.startswith('=='): S.append(r[2:].strip()); continue
        sp, d, tx = r.split('|', 2); n[sp] = n.get(sp, 0) + 1; L.append(dict(id=f'{sp}{n[sp]}', sp=sp, sc=S[-1], dir=d.split(), text=tx))
    return S, L
if __name__ == '__main__':
    S, L = parse(); by = {}
    for l in L: by.setdefault(l['sp'], []).append(l['text'])
    for k, v in by.items(): print(k, len(v), sum(map(len, v)), sum(len(re.sub(r'\[.*?\]\s*', '', x)) for x in v))
    print(len(S), 'scenes', len(L), 'lines', sum(len(l['text']) + 2 for l in L), 'chars')
