"""Grade + big text for the thumbnails (helpers from ../note/thumb_text.py). usage: thumb_text.py <raw dir> <out prefix>"""
import os
ME = os.path.dirname(os.path.abspath(__file__)); __file__ = ME+'/../note/thumb_text.py'; exec(open(__file__).read().split('\nv = grade(')[0])
v = grade(Image.open(RD+'/raw_v.jpg'), (1080, 1920)); put(v, line('"ULLU BANA DIYA!"', 960, W), 540, 165); put(v, line('SACH MEIN ULLU!', 980, Y), 540, 335)
put(v, line('MUHAVARE SACH HO GAYE!', 960, W, RED, 2), 540, 1700); v.save(OUT+'.jpg', quality=93)
if os.path.exists(RD+'/raw_w.jpg'): w = grade(Image.open(RD+'/raw_w.jpg'), (1920, 1080)); put(w, line('SACH MEIN ULLU BAN GAYA!', 1620, Y), 960, 118); put(w, line('MUHAVARE SACH HO GAYE!', 700, W, RED, 2), 800, 1005); w.save(OUT+'_wide.jpg', quality=93)
