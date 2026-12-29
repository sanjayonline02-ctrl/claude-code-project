"""faces (from ../gussa/faces.py) + signs + dream pictures for the train story"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H+'/../gussa')
import faces as F
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FT = lambda s: ImageFont.truetype(H+'/fonts/ArchivoBlack-Regular.ttf', s); INK = (30, 20, 18)
def make(out):
    os.makedirs(out, exist_ok=True); F.STYLES['driver'] = dict(brow=3, old=1, mouth=.05)
    for n, st in F.STYLES.items():
        for e in F.EXPR: F.draw(e, st, f'{out}/{n}_{e}.png')
    im = Image.new('RGBA', (1200, 900), (255, 236, 190, 255)); d = ImageDraw.Draw(im); d.rounded_rectangle([25, 25, 1175, 875], 50, outline=(200, 40, 30), width=26)
    d.text((600, 165), 'SONA', font=FT(215), fill=(200, 34, 26), anchor='mm'); d.text((600, 780), 'MANA HAI', font=FT(150), fill=(40, 26, 22), anchor='mm')
    cx, cy, R = 600, 470, 180; d.ellipse([cx-155, cy-155, cx+155, cy+155], fill=(255, 196, 120), outline=INK, width=9)
    for s in (-1, 1): d.arc([cx+s*62-40, cy-45, cx+s*62+40, cy+15], 10, 170, fill=INK, width=14)
    d.ellipse([cx-24, cy+45, cx+24, cy+100], fill=(92, 18, 24), outline=INK, width=8)
    for k, (x, y) in enumerate(((790, 400), (880, 345), (985, 285))): d.text((x, y), 'Z', font=FT(70+k*22), fill=(40, 90, 200), anchor='mm')
    d.ellipse([cx-R, cy-R, cx+R, cy+R], outline=(215, 30, 26), width=30); d.line([(cx-122, cy+122), (cx+122, cy-122)], fill=(215, 30, 26), width=30); im.save(out+'/sign.png')
    im = Image.new('RGBA', (1600, 300), (255, 214, 60, 255)); d = ImageDraw.Draw(im); d.rounded_rectangle([14, 14, 1586, 286], 40, outline=(160, 20, 20), width=18); d.text((800, 152), 'SAPNA EXPRESS', font=FT(168), fill=(160, 20, 20), anchor='mm'); im.save(out+'/board.png')
    def pic(name, fn, bg):
        k = 1024; im = Image.new('RGBA', (k, k), bg); d = ImageDraw.Draw(im); fn(d); im.save(f'{out}/{name}.png')
    def sea(d):
        d.ellipse([690, 130, 860, 300], fill=(255, 205, 60)); 
        for r, c in ((560, (60, 170, 235)), (680, (30, 130, 215)), (810, (16, 96, 185))):
            for x in range(-60, 1100, 150): d.ellipse([x, r-55, x+190, r+95], fill=c)
            d.rectangle([0, r+20, 1024, 1024], fill=c)
        d.polygon([(300, 540), (680, 540), (600, 640), (380, 640)], fill=(150, 70, 30), outline=INK, width=9); d.line([(490, 540), (490, 250)], fill=INK, width=12); d.polygon([(505, 260), (505, 500), (690, 500)], fill=(250, 80, 60), outline=INK, width=9)
    def dino(d):
        g = (70, 185, 80); d.polygon([(60, 760), (430, 560), (520, 800)], fill=g); d.ellipse([330, 450, 680, 900], fill=g); d.rounded_rectangle([440, 190, 880, 480], 90, fill=g); d.rounded_rectangle([370, 800, 480, 960], 40, fill=g); d.rounded_rectangle([550, 800, 660, 960], 40, fill=g)
        for x, y in ((430, 230), (390, 340), (350, 450), (290, 560), (210, 640)): d.polygon([(x-60, y+30), (x-40, y-60), (x+40, y+30)], fill=(255, 150, 40))
        d.ellipse([560, 230, 670, 340], fill='white', outline=INK, width=8); d.ellipse([610, 270, 640, 300], fill=INK); d.rectangle([610, 400, 880, 420], fill=INK)
        for x in range(630, 870, 50): d.polygon([(x, 410), (x+40, 410), (x+20, 460)], fill='white')
    def ice(d):
        d.polygon([(340, 520), (690, 520), (515, 940)], fill=(225, 150, 70), outline=INK, width=9)
        for x, y, c in ((400, 430, (255, 130, 170)), (630, 430, (120, 70, 45)), (515, 290, (255, 240, 200))): d.ellipse([x-150, y-140, x+150, y+140], fill=c, outline=INK, width=9)
        d.ellipse([470, 90, 560, 180], fill=(220, 20, 40), outline=INK, width=9)
    def lad(d):
        import random; q = random.Random(2)
        for x, y in ((330, 640), (690, 640), (510, 380)):
            d.ellipse([x-190, y-190, x+190, y+190], fill=(255, 165, 30), outline=INK, width=11)
            for _ in range(34): a, b = q.uniform(-120, 120), q.uniform(-120, 120); d.ellipse([x+a-15, y+b-15, x+a+15, y+b+15], fill=(255, 205, 90))
    pic('lad', lad, (255, 215, 225, 255)); pic('sea', sea, (170, 225, 255, 255)); pic('dino', dino, (255, 226, 160, 255)); pic('ice', ice, (205, 190, 255, 255))
if __name__ == '__main__': make(sys.argv[1])
