"""faces (from ../gussa/faces.py) + shop signs, billboard and family photo for the battery city"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H+'/../gussa')
import faces as F
from PIL import Image, ImageDraw, ImageFont
FT = lambda s: ImageFont.truetype(H+'/fonts/ArchivoBlack-Regular.ttf', s); INK = (30, 20, 18)
SHOPS = [('CHAI', (190, 40, 30), (255, 236, 190)), ('MOBILE', (20, 70, 180), (255, 255, 255)), ('KITAB', (250, 190, 30), (60, 20, 20)), ('BAKERY', (225, 70, 130), (255, 250, 230)), ('SALON', (15, 130, 120), (255, 255, 255)), ('TOYS', (110, 50, 180), (255, 225, 60)), ('MEDICAL', (20, 140, 60), (255, 255, 255)), ('JUICE', (240, 110, 20), (255, 255, 255)), ('SAMOSA', (215, 25, 25), (255, 215, 40))]
def fit(d, txt, box, col, big=300):
    x0, y0, x1, y1 = box; s = big
    while FT(s).getlength(txt) > x1-x0 or s > (y1-y0)*1.25: s -= 4
    d.text(((x0+x1)/2, (y0+y1)/2), txt, font=FT(s), fill=col, anchor='mm')
def battery(d, x, y, w, h, p, col):
    d.rounded_rectangle([x, y, x+w, y+h], h//5, fill=(255, 255, 255), outline=INK, width=10); d.rounded_rectangle([x+w+2, y+h*.3, x+w+h*.16, y+h*.7], 8, fill=INK); m = h*.14; d.rounded_rectangle([x+m, y+m, x+m+(w-2*m)*p, y+h-m], h//9, fill=col)
def make(out):
    os.makedirs(out, exist_ok=True)
    for n, st in F.STYLES.items():
        for e in F.EXPR: F.draw(e, st, f'{out}/{n}_{e}.png')
    for n, bg, fg in SHOPS:
        im = Image.new('RGBA', (900, 340), (*bg, 255)); d = ImageDraw.Draw(im); d.rounded_rectangle([14, 14, 886, 326], 36, outline=fg, width=14); fit(d, n, (60, 50, 840, 290), fg); im.save(f'{out}/shop_{n}.png')
    im = Image.new('RGBA', (1200, 760), (255, 224, 70, 255)); d = ImageDraw.Draw(im); d.rounded_rectangle([18, 18, 1182, 742], 40, outline=(200, 30, 30), width=22); fit(d, 'BATTERY', (90, 60, 1110, 270), (200, 30, 30)); battery(d, 310, 300, 540, 210, .22, (225, 30, 30)); fit(d, 'BACHAO!', (120, 530, 1080, 715), INK); im.save(out+'/billboard.png')
    im = Image.new('RGBA', (800, 640), (255, 226, 200, 255)); d = ImageDraw.Draw(im); d.rectangle([0, 470, 800, 640], fill=(120, 190, 90))
    for cx, r, sk, hair, sh in ((300, 105, (232, 170, 120), (30, 18, 14), (225, 70, 130)), (510, 82, (220, 155, 105), (20, 14, 12), (245, 150, 20))):
        cy = 300+(105-r); d.rounded_rectangle([cx-r, cy+r*.9, cx+r, 640], 40, fill=sh); d.ellipse([cx-r*1.12, cy-r*1.2, cx+r*1.12, cy+r*.9], fill=hair); d.rounded_rectangle([cx-r*.9, cy-r*.7, cx+r*.9, cy+r], 44, fill=sk)
        for s in (-1, 1): d.arc([cx+s*r*.42-20, cy-14, cx+s*r*.42+20, cy+26], 195, 345, fill=INK, width=9)
        d.chord([cx-34, cy+16, cx+34, cy+70], 0, 180, fill=(140, 30, 40))
    d.polygon([(405, 175), (360, 130), (372, 100), (405, 118), (438, 100), (450, 130)], fill=(230, 20, 50)); im.save(out+'/photo.png')
if __name__ == '__main__': make(sys.argv[1])
