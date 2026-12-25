# Thumbnails (1080x1920 vertical covers for Shorts / Reels) from caption-free stills of the videos.
# Big bold Roman-Hindi text with a thick black outline, kept inside the safe zone (top 9-30 %, middle-low 62-76 %;
# the bottom ~20 % and the right edge are covered by the app UI).
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
import sys
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
W, H = 1080, 1920
YEL, WHT, RED, ORG = '#ffd21a', '#ffffff', '#ff3b30', '#ff8a1a'

def font_fit(text, maxw, size):
    while size > 40:
        f = ImageFont.truetype(FONT, size)
        if f.getbbox(text)[2] - f.getbbox(text)[0] <= maxw: return f
        size -= 4
    return ImageFont.truetype(FONT, size)

def line(d, y, text, fill, size, box=None, stroke=14):
    f = font_fit(text, W - 110, size)
    l, t, r, b = d.textbbox((0, 0), text, font=f, stroke_width=stroke)
    x = (W - (r - l)) // 2 - l
    if box:   # solid colour band behind the words
        pad = 22; d.rounded_rectangle([x + l - pad, y + t - pad + 6, x + r + pad, y + b + pad - 6], radius=26, fill=box)
    d.text((x, y), text, font=f, fill=fill, stroke_width=stroke, stroke_fill='#000000')
    return y + (b - t) + 18

def shade(img, top=True, bottom=True):   # soft dark gradients so the text reads on any background
    g = Image.new('L', (1, H))
    for y in range(H):
        a = 0
        if top and y < 620: a = int(150 * (1 - y / 620) ** 1.4)
        if bottom and abs(y - 1450) < 330: a = max(a, int(130 * (1 - abs(y - 1450) / 330) ** 1.2))
        g.putpixel((0, y), a)
    g = g.resize((W, H)); black = Image.new('RGB', (W, H), 'black')
    return Image.composite(black, img, g)

def base(path):
    im = Image.open(path).convert('RGB').resize((W, H))
    im = ImageEnhance.Contrast(im).enhance(1.08); im = ImageEnhance.Color(im).enhance(1.15)
    return im

def make(src, out, top, bottom, yb=1230, yt=150):
    im = shade(base(src)); d = ImageDraw.Draw(im)
    y = yt
    for t, c, s, bx in top: y = line(d, y, t, c, s, bx)
    y = yb
    for t, c, s, bx in bottom: y = line(d, y, t, c, s, bx)
    im.save(out, quality=95); print('wrote', out)

make('raw_03_onoda_150.png', 'thumb_1_onoda.jpg',
     [('29 SAAL', YEL, 230, None), ('JUNGLE MEIN JUNG', WHT, 110, None)],
     [('JO KHATM HO', WHT, 104, None), ('CHUKI THI!', WHT, 120, RED)])
make('raw_04_dabba_90.png', 'thumb_2_dabba.jpg',
     [('NA APP', WHT, 150, None), ('NA GPS', YEL, 150, None)],
     [('PHIR BHI LAAKHON MEIN', WHT, 96, None), ('SIRF 1 GALTI!', WHT, 124, RED)], yb=1350)
make('raw_05_blackbox_200.png', 'thumb_3_blackbox.jpg',
     [('PLANE TUKDON MEIN', WHT, 120, None), ('YE DIBBA SAFE?!', YEL, 130, None)],
     [('BLACK BOX KA', WHT, 104, None), ('ASLI RAAZ', WHT, 124, ORG)], yb=1390)
make('raw_06_highway_470.png', 'thumb_4_highway.jpg',
     [('RAAT 2 BAJE', YEL, 170, None), ('HIGHWAY PAR LIFT', WHT, 110, None)],
     [('MAT DENA!', WHT, 140, RED), ('SEAT KHAALI THI...', WHT, 96, None)], yb=1300)
make('raw_08_cctv_1905.png', 'thumb_5_cctv.jpg',
     [('RAAT 3 BAJE', YEL, 170, None)],
     [('CCTV MEIN DIKHI', WHT, 110, None), ('WO LADKI...', WHT, 140, RED)], yb=1250, yt=215)
make('raw_09_train_1890.png', 'thumb_6_train.jpg',
     [('RAAT 12:40', YEL, 170, None)],
     [('AKHBAAR MEIN', WHT, 110, None), ('MERI HI MAUT!', WHT, 130, RED)], yb=1250, yt=130)
make('raw_10_sindoor_1065.png', 'thumb_7_sindoor.jpg',
     [('SINDOOR', YEL, 190, None), ('MAT LAGAANA!', WHT, 120, None)],
     [('WO AA', WHT, 120, None), ('JAAYEGI...', WHT, 140, RED)], yb=1260, yt=110)
