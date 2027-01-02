"""Thumbnail pose, rendered fresh (not a video frame). usage: thumb.py <work dir> <out dir> <spp> <scale %> [v,w]   v = 1080x1920, w = 1920x1080"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); WHICH = sys.argv[5] if len(sys.argv) > 5 else 'v,w'
sys.argv = ['reel.py']+sys.argv[1:5]+['0-0']; __file__ = HERE+'/reel.py'; exec(open(__file__).read().split("if os.environ.get('TH')")[0])
def pose(kind):
    wide = kind == 'w'; t = 7.62
    for x in CAST: x.show(0); x.reset(); size(x, 1)
    for p in PROPS: p.show(0)
    for m in (RAIN, RAIN2, LIT1): m.o.hide_render = True
    place_(t); dx = 1.5 if wide else 0
    OWL.at(1.25+dx, -4.0, -12, t, 1.28, 0, .9, hr=-6); OWL.b.location.z = .13; stand(golu, -2.0-dx*1.7, -4.3, 24, 0, 'shock', hy=10, hp=4, hr=-5); golu.arm(0, 152, -12, 12); golu.arm(1, 84, 10, 8)
    for i, (x, y, rz) in enumerate(((-.7, -5.9, 14), (.5, -6.3, -10), (-1.7, -6.5, 20))): MICE[i].put(((-1.35, .3, -.5)[i] if wide else x, (-2.2, -2.6, -2.0)[i] if wide else y, (.5, .75, 1.15)[i] if wide else .25*(i % 2)), .85, (0, 0, rz))
    for ch, x, y in ((aunty, -5.0-dx, 4), (gal, 5.2+dx*2, 4.6), (kid, .4, 7.5)): stand(ch, x, y, -x*4, 0, 'shock'); up(ch, .1)
    if wide: HILL.put((4, 110, 42), (.36, .36, .36), (5, 4, 20)); r.resolution_x, r.resolution_y = 1920, 1080; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; look((0, -15.2, 2.0), (.1, 0, 4.0), 29)
    else: HILL.put((-26, 186, 112), (1.1, 1.0, 1.0), (5, 4, 20)); r.resolution_x, r.resolution_y = 1080, 1920; look((.1, -15.0, 2.3), (.1, 0, 4.4), 25)
    flush()
    for o in SICKO: o.hide_render = True
c.adaptive_threshold = .015; r.image_settings.quality = 98
for k in WHICH.split(','): pose(k); r.filepath = f'{OUT}/raw_{k}.jpg'; bpy.ops.render.render(write_still=True); print(k, flush=True)
