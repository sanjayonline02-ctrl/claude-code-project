"""faces, signs (../note/art.py) + speech-bubble icons and petals. usage: art.py <out dir>"""
import sys, os, subprocess, math
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; subprocess.run([sys.executable, H+'/../note/art.py', O], check=True)
from PIL import Image, ImageDraw
INK = (28, 18, 18, 255); W = (255, 255, 255, 255)
def icon(name, f):
    im = Image.new('RGBA', (1200, 900), W); d = ImageDraw.Draw(im); E = lambda x, y, a, b, c, w=14: d.ellipse([x-a, y-b, x+a, y+b], fill=c, outline=INK, width=w); f(d, E); im.resize((800, 600), Image.LANCZOS).save(f'{O}/ic_{name}.png')
def poly(d, P, c, w=16): d.polygon(P, fill=c); d.line(P+[P[0], P[1]], fill=INK, width=w, joint='curve')
def owl(d, E):
    for s in (-1, 1): poly(d, [(600+s*130, 210), (600+s*260, 90), (600+s*250, 300)], (150, 92, 45, 255))
    E(600, 500, 270, 330, (150, 92, 45, 255)); E(600, 610, 170, 200, (246, 220, 170, 255))
    for s in (-1, 1): E(600+s*115, 360, 118, 118, W); E(600+s*100, 365, 48, 48, INK); d.ellipse([600+s*100-30, 330, 600+s*100-4, 356], fill=W)
    poly(d, [(560, 440), (640, 440), (600, 530)], (255, 160, 30, 255))
def mouse(d, E):
    d.arc([760, 380, 1100, 760], 250, 80, fill=(240, 150, 165, 255), width=34)
    for s in (-1, 1): E(560+s*210, 270, 140, 140, (165, 165, 178, 255)); E(560+s*210, 270, 80, 80, (250, 175, 190, 255), 8)
    E(560, 500, 290, 270, (165, 165, 178, 255))
    for s in (-1, 1): E(560+s*105, 440, 42, 52, INK); d.line([(560+s*90, 590), (560+s*330, 560+20)], fill=INK, width=10); d.line([(560+s*90, 610), (560+s*320, 660)], fill=INK, width=10)
    E(560, 560, 44, 34, (250, 120, 150, 255)); d.rectangle([530, 640, 590, 710], fill=W, outline=INK, width=10); d.line([(560, 640), (560, 710)], fill=INK, width=8)
def pot(d, E):
    E(600, 560, 330, 270, (200, 95, 45, 255)); d.arc([290, 430, 910, 690], 20, 160, fill=(255, 235, 205, 255), width=26); E(600, 300, 250, 85, (175, 78, 36, 255)); E(600, 275, 205, 90, W)
    for x, h in ((450, 130), (600, 190), (730, 110)): d.rounded_rectangle([x-36, 280, x+36, 280+h], 36, fill=W, outline=INK, width=12); d.rectangle([x-50, 262, x+50, 300], fill=W)
def hill(d, E):
    poly(d, [(110, 790), (430, 230), (560, 400), (700, 120), (1090, 790)], (140, 105, 84, 255)); poly(d, [(700, 120), (585, 360), (650, 420), (710, 340), (770, 430), (838, 357)], W); poly(d, [(430, 230), (350, 370), (425, 440), (520, 347)], W)
def star(d, E): poly(d, [(600+(390 if k % 2 == 0 else 180)*math.sin(k*math.pi/5), 470-(390 if k % 2 == 0 else 180)*math.cos(k*math.pi/5)) for k in range(10)], (255, 205, 40, 255), 22); E(530, 450, 26, 38, INK); E(670, 450, 26, 38, INK); d.arc([530, 460, 670, 580], 20, 160, fill=INK, width=16)
def hrt(d, E): P = [(600+22*16*math.sin(a)**3, 430-22*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in [i*math.pi/60 for i in range(120)]]; poly(d, P, (238, 40, 70, 255), 20); E(430, 300, 46, 34, (255, 190, 200, 255), 1)
for n, f in dict(owl=owl, mouse=mouse, pot=pot, hill=hill, star=star, heart=hrt).items(): icon(n, f)
for n, a, b in (('petal', (255, 150, 20), (235, 95, 5)), ('petal2', (255, 120, 165), (225, 60, 115))):
    im = Image.new('RGB', (128, 64), a); d = ImageDraw.Draw(im); [d.line([(0, y), (127, 32+(y-32)//3)], fill=b, width=2) for y in range(6, 64, 13)]; im.save(f'{O}/{n}.png')
