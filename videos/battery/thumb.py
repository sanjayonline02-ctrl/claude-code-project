"""Thumbnail pose for the battery reel, rendered fresh (not a video frame). usage: thumb.py <work dir> <out dir> <spp> <scale %> [v,w]   v = 1080x1920, w = 1920x1080"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); WHICH = sys.argv[5] if len(sys.argv) > 5 else 'v,w'
sys.argv = ['reel.py']+sys.argv[1:5]+['0-0']; __file__ = HERE+'/reel.py'; exec(open(__file__).read().split("if os.environ.get('TH')")[0])
def pose(kind):
    wide = kind == 'w'; BQ.clear(); t = 1.0
    for x in CAST: x.show(0); x.reset(); stone(x, 0)
    for p in PROPS: p.show(0)
    case_.scale = (.001,)*3; CITY.show(1); gx = -1.15 if not wide else -2.3
    stand(golu, gx, -4.6, 10, 0, 'shock', hp=-4, hr=-5); [golu.arm(i, 150, -14, 14) for i in (0, 1)]; bat(golu, 1, 1.0)
    ux = 1.45 if not wide else 2.6; stand(unc, ux, -3.6, -14, 0, 'shock', hp=-6); unc.arm(0, 40, 30, 60); unc.arm(1, 150, -14, 20); stone(unc, .72); bat(unc, 0, 1.0, tilt=8)
    for ch, x, y, q in ((s1, -3.9, 1.6, 1), (s3, 4.2, 2.6, 2), (s2, -1.4, 4.6, 3), (bro, 1.6, 6.5, 0)): statue(ch, x, y, -x*4, 0, q, .72)
    if wide: r.resolution_x, r.resolution_y = 1920, 1080; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; look((0, -13.2, 2.4), (.1, 0, 3.9), 30, (0, -4.4, 3), 14)
    else: r.resolution_x, r.resolution_y = 1080, 1920; look((.1, -14.0, 2.6), (.1, 0, 3.75), 28, (0, -4.4, 3), 14)
c.adaptive_threshold = .015; r.image_settings.quality = 98
for k in WHICH.split(','): pose(k); r.filepath = f'{OUT}/raw_{k}.jpg'; bpy.ops.render.render(write_still=True); print(k, flush=True)
