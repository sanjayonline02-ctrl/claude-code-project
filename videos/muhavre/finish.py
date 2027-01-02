"""Upscale + grade + captions + LIKE/SHARE/SUBSCRIBE end card; same look as ../note/finish.py with this video's times. usage: finish.py <frames dir> <mix.wav> <out.mp4> [step]"""
import os, re
ME = os.path.dirname(os.path.abspath(__file__)); s = open(ME+'/../note/finish.py').read(); main = s.index("if __name__ == '__main__'")
def R(a, b):
    global s; assert s.count(a) == 1, a; s = s.replace(a, b)
R("open(H+'/words.json')", "open(ME+'/words.json')"); R("H = os.path.dirname(os.path.abspath(__file__))", "H = ME+'/../note'")
R('39.55)', '41.05)'); R('39.78)', '41.28)'); R('40.02)', '41.52)'); R('NF = 1275', 'NF = 1320'); R("'42.5'", "'44'")
R('if t > 39.5: paste(im, PT, W_/2, 1285, pop(t-39.5)', 'if t > 41: paste(im, PT, W_/2, 1285, pop(t-41)')
R('(.79 if 13.0 < cur[-1][1] < 15.8 else .703)', 'CAP_Y(cur[-1][1])')
def CAP_Y(t): return next((y for a, y in YS if t >= a), .76)
YS = [(38.7, .745), (34.5, .79), (31.1, .77), (29.1, .80), (23.3, .815), (21.2, .84), (18.0, .80), (12.9, .785), (8.9, .785), (4.5, .765), (0, .78)]      # below the feet in every shot
exec(s)
