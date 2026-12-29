"""2D cartoon faces (transparent PNGs) that get projected on the front of the blocky 3D heads. Original drawings."""
import os
from PIL import Image, ImageDraw
S = 2048; INK = (24, 16, 14, 255); W = (255, 255, 255, 255)
EXPR = ['happy', 'talk1', 'talk2', 'blink', 'angry', 'yell', 'yell2', 'shock', 'worry', 'love', 'proud', 'sly', 'sleep']

def draw(expr, st, path):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = S // 2; ey = int(S * .47); ex = int(S * .195); r = int(S * .118); lw = int(S * .013)
    def line(p, w=lw, col=INK):
        d.line([tuple(q) for q in p], fill=col, width=w, joint='curve')
        for q in (p[0], p[-1]): d.ellipse([q[0]-w/2, q[1]-w/2, q[0]+w/2, q[1]+w/2], fill=col)
    def arc(cx, cy, rx, ry, a0, a1, w=lw, col=INK):
        import math
        line([(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/40)), cy+ry*math.sin(math.radians(a0+(a1-a0)*i/40))) for i in range(41)], w, col)
    # cheeks
    if st.get('blush'):
        for s in (-1, 1):
            lay = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
            for k in range(30):
                q = 1 - k/30; ld.ellipse([c+s*ex*1.45-r*.95*q, ey+r*1.35-r*.6*q, c+s*ex*1.45+r*.95*q, ey+r*1.35+r*.6*q], fill=(235, 84, 70, int(4+k*3.6)))
            im.alpha_composite(lay)
        d = ImageDraw.Draw(im)
    # eyes
    big = {'shock': 1.22, 'yell': 1.05, 'yell2': 1.05, 'worry': 1.08}.get(expr, 1.0)
    pr = {'shock': .16, 'yell': .2, 'yell2': .2, 'angry': .26}.get(expr, .36)
    for s in (-1, 1):
        x = c + s*ex; R = r*big
        if expr in ('blink', 'sleep'): arc(x, ey, R*.85, R*.35, 10, 170)
        elif expr in ('love', 'proud'): arc(x, ey+R*.35, R*.85, R*.75, 195, 345, int(lw*1.3))
        else:
            d.ellipse([x-R, ey-R, x+R, ey+R], fill=W, outline=INK, width=lw)
            px = x + (-s*R*.12 if expr not in ('sly',) else R*.35); py = ey + (R*.08 if expr != 'worry' else -R*.15); p = R*pr
            d.ellipse([px-p, py-p, px+p, py+p], fill=INK)
            if pr > .3: d.ellipse([px-p*.55, py-p*.65, px-p*.05, py-p*.15], fill=W)
            lid = {'angry': .55, 'yell': .4, 'yell2': .4, 'sly': .45}.get(expr)
            if lid:   # slanted skin-coloured lid cut out of the eye
                m = [(x-s*R*1.15, ey-R*1.25+R*lid*1.9), (x+s*R*1.15, ey-R*1.25+R*lid*.55), (x+s*R*1.15, ey-R*1.4), (x-s*R*1.15, ey-R*1.4)]
                if expr == 'sly': m[0], m[1] = (m[0][0], ey-R*.35), (m[1][0], ey-R*.35)
                d.polygon(m, fill=(0, 0, 0, 0)); line(m[:2], int(lw*1.4))
        if st.get('lash') and expr not in ('love',):
            for k in (0, 1, 2): line([(x+s*R*(.72+.1*k), ey-R*(.72-.25*k)), (x+s*R*(1.05+.12*k), ey-R*(1.05-.3*k))], int(lw*.9))
        bw = int(lw*st.get('brow', 1.6)); by = ey - R*1.42
        if expr in ('angry', 'yell', 'yell2'): line([(x-s*R*.85, by+R*.42), (x+s*R*.9, by-R*.22)], bw)
        elif expr in ('worry',): line([(x-s*R*.8, by-R*.3), (x+s*R*.8, by+R*.22)], bw)
        elif expr == 'shock': arc(x, by-R*.05, R*.8, R*.35, 200, 340, bw)
        elif expr == 'sly' and s == 1: arc(x, by-R*.1, R*.85, R*.4, 200, 340, bw)
        else: arc(x, by+R*.22, R*.85, R*.35, 205, 335, bw)
        if st.get('old'): arc(x, ey+R*1.12, R*.6, R*.22, 20, 160, int(lw*.7), (90, 50, 35, 200))
    # mouth
    my = int(S*(.745 + st.get('mouth', 0)))
    def openm(w, h, teeth=True, tongue=True):
        d.ellipse([c-w, my-h, c+w, my+h], fill=(92, 18, 24, 255), outline=INK, width=lw)
        if tongue: d.chord([c-w*.6, my+h*.1, c+w*.6, my+h*1.35], 180, 360, fill=(232, 92, 96, 255))
        if teeth: d.chord([c-w*.86, my-h*.93, c+w*.86, my+h*.55], 200, 340, fill=W)
        d.ellipse([c-w, my-h, c+w, my+h], outline=INK, width=lw)
    def smile(w, h):
        d.chord([c-w, my-h, c+w, my+h], 0, 180, fill=(92, 18, 24, 255), outline=INK, width=lw)
        d.chord([c-w*.6, my+h*.25, c+w*.6, my+h*1.3], 180, 360, fill=(232, 92, 96, 255)); d.rectangle([c-w*.8, my+lw*.6, c+w*.8, my+h*.26], fill=W)
        d.arc([c-w, my-h, c+w, my+h], 0, 180, fill=INK, width=lw); line([(c-w, my), (c+w, my)])
    if expr == 'sleep': openm(S*.05, S*.035, teeth=False); d.ellipse([c+S*.045, my+S*.01, c+S*.075, my+S*.075], fill=(150, 215, 255, 255), outline=INK, width=int(lw*.7))
    elif expr in ('happy', 'blink'): arc(c, my-S*.05, S*.1, S*.065, 15, 165, int(lw*1.2))
    elif expr == 'proud': arc(c, my-S*.05, S*.12, S*.08, 10, 170, int(lw*1.2))
    elif expr == 'talk1': openm(S*.065, S*.05)
    elif expr == 'talk2': smile(S*.125, S*.12)
    elif expr == 'love': smile(S*.14, S*.14)
    elif expr == 'angry':
        w, h = S*.125, S*.045; d.rounded_rectangle([c-w, my-h, c+w, my+h], h*.6, fill=W, outline=INK, width=lw); line([(c-w, my), (c+w, my)], int(lw*.8))
        for k in (-2, -1, 0, 1, 2): line([(c+k*w*.36, my-h), (c+k*w*.36, my+h)], int(lw*.8))
    elif expr == 'yell': openm(S*.15, S*.125)
    elif expr == 'yell2': openm(S*.13, S*.085)
    elif expr == 'shock': openm(S*.075, S*.11, teeth=False)
    elif expr == 'worry': arc(c, my+S*.05, S*.09, S*.055, 200, 340, int(lw*1.2))
    elif expr == 'sly': arc(c+S*.02, my-S*.04, S*.1, S*.05, 20, 130, int(lw*1.2))
    im.resize((1024, 1024), Image.LANCZOS).save(path)

STYLES = {'golu': dict(blush=1), 'woman': dict(blush=1, lash=1), 'chacha': dict(brow=2.6, mouth=.035), 'milk': dict(brow=2.0, blush=1),
          'boss': dict(brow=3.4, old=1, mouth=.05), 'kid': dict(blush=1)}

def sign(path):
    from PIL import ImageFont
    here = os.path.dirname(os.path.abspath(__file__)); W_, H_ = 1200, 900
    im = Image.new('RGBA', (W_, H_), (255, 236, 190, 255)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([25, 25, W_-25, H_-25], 50, outline=(200, 40, 30), width=26)
    f = ImageFont.truetype(here+'/fonts/ArchivoBlack-Regular.ttf', 205); g = ImageFont.truetype(here+'/fonts/ArchivoBlack-Regular.ttf', 150)
    d.text((W_/2, 170), 'GUSSA', font=f, fill=(200, 34, 26), anchor='mm'); d.text((W_/2, 775), 'MANA HAI', font=g, fill=(40, 26, 22), anchor='mm')
    cx, cy, R = W_//2, 475, 180
    d.ellipse([cx-R+25, cy-R+25, cx+R-25, cy+R-25], fill=(255, 150, 90), outline=(40, 26, 22), width=9)
    for s in (-1, 1):
        d.ellipse([cx+s*62-34, cy-42, cx+s*62+34, cy+26], fill='white', outline=(30, 20, 18), width=8); d.ellipse([cx+s*56-10, cy-14, cx+s*56+10, cy+6], fill=(30, 20, 18))
        d.line([(cx+s*18, cy-42), (cx+s*108, cy-84)], fill=(30, 20, 18), width=16)
    d.arc([cx-60, cy+50, cx+60, cy+130], 200, 340, fill=(30, 20, 18), width=14)
    d.ellipse([cx-R, cy-R, cx+R, cy+R], outline=(215, 30, 26), width=30); d.line([(cx-R*.68, cy+R*.68), (cx+R*.68, cy-R*.68)], fill=(215, 30, 26), width=30)
    im.save(path)

def make(out):
    os.makedirs(out, exist_ok=True)
    for n, st in STYLES.items():
        for e in EXPR:
            p = f'{out}/{n}_{e}.png'
            draw(e, st, p)
    sign(out + '/sign.png')
if __name__ == '__main__':
    import sys; make(sys.argv[1])
