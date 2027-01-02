"""faces + shop signs (from ../battery/art.py) + play money, window view. usage: art.py <out dir>"""
import sys, os, random, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H+'/../battery')
import art as A
from PIL import Image, ImageDraw, ImageFilter
def note(path, a=(70, 165, 95), b=(205, 240, 200), ink=(18, 84, 48)):
    """made-up play money: a smiling sun, no real bank note is copied"""
    im = Image.new('RGBA', (900, 420), (*b, 255)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 899, 419], outline=(*ink, 255), width=26); d.rectangle([40, 40, 859, 379], outline=(*a, 255), width=12)
    for s in (150, 750): d.ellipse([s-74, 136, s+74, 284], fill=a); d.polygon([(s+(50 if k % 2 == 0 else 21)*math.sin(k*math.pi/5), 210-(50 if k % 2 == 0 else 21)*math.cos(k*math.pi/5)) for k in range(10)], fill=b)
    cx, cy = 450, 210
    for i in range(16): q = i*math.pi/8; d.line([(cx+120*math.cos(q), cy+120*math.sin(q)), (cx+158*math.cos(q), cy+158*math.sin(q))], fill=ink, width=14)
    d.ellipse([cx-112, cy-112, cx+112, cy+112], fill=(255, 214, 70), outline=ink, width=10); A.fit(d, '500', (cx-92, cy-50, cx+92, cy+50), ink); im.save(path)
def sign(path, txt, bg, fg, cross=False):
    im = Image.new('RGBA', (1400, 380), (*bg, 255)); d = ImageDraw.Draw(im); d.rounded_rectangle([16, 16, 1384, 364], 40, outline=fg, width=16)
    if cross: d.rectangle([150, 90, 210, 290], fill=fg); d.rectangle([80, 160, 280, 220], fill=fg)
    A.fit(d, txt, (320 if cross else 80, 60, 1330, 320), fg); im.save(path)
def view(path):
    W, Hh = 1400, 1000; im = Image.new('RGB', (W, Hh)); d = ImageDraw.Draw(im); rnd = random.Random(4)
    for y in range(Hh): u = y/Hh; d.line([(0, y), (W, y)], fill=tuple(int(p+(q-p)*u) for p, q in zip((80, 165, 250), (255, 214, 150))))
    for lay, (c, lo, hi) in enumerate((((205, 190, 205), 300, 640), ((180, 160, 185), 200, 470))):
        x = -20
        while x < W:
            w = rnd.randint(70, 130); h = rnd.randint(lo, hi); d.rectangle([x, Hh-h, x+w, Hh], fill=tuple(v+rnd.randint(-14, 14) for v in c))
            for yy in range(Hh-h+18, Hh, 30):
                for xx in range(x+12, x+w-14, 24): d.rectangle([xx, yy, xx+12, yy+16], fill=(255, 236, 190) if rnd.random() < .5 else (150, 175, 210))
            x += w+rnd.randint(14, 60)
    im.filter(ImageFilter.GaussianBlur(1.5)).save(path)
def bill(path):
    im = Image.new('RGBA', (560, 760), (255, 252, 240, 255)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 559, 759], outline=(30, 20, 18), width=16); d.rectangle([235, 50, 325, 230], fill=(20, 150, 70)); d.rectangle([190, 95, 370, 185], fill=(20, 150, 70)); A.fit(d, 'DAWAI', (60, 260, 500, 390), (30, 20, 18))
    for y in (420, 455): d.line([(80, y), (480, y)], fill=(170, 160, 150), width=10)
    A.fit(d, 'Rs 500', (50, 490, 510, 700), (215, 25, 25)); im.save(path)
if __name__ == '__main__':
    O = sys.argv[1]; A.make(O); note(O+'/note.png'); note(O+'/note2.png', (215, 90, 150), (250, 214, 232), (120, 24, 74)); sign(O+'/med.png', 'MEDICAL', (16, 140, 66), (255, 255, 255), True); view(O+'/view.png'); bill(O+'/bill.png')
