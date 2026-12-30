"""Thumbnail pose for the train reel, rendered fresh (not a video frame). usage: thumb.py <work dir> <out dir> <spp> <scale %> [v,w]   v = 1080x1920, w = 1920x1080"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); WHICH = sys.argv[5] if len(sys.argv) > 5 else 'v,w'
sys.argv = ['reel.py']+sys.argv[1:5]+['0-0']; __file__ = HERE+'/reel.py'; exec(open(__file__).read().split("if os.environ.get('TH')")[0])
g = empty(); ST = mat((.95, .4, .05), rough=.6); puff((1.9, 1.5, .55), ST, g, (0, 0, .95), n=6); puff((1.9, .5, 2.2), ST, g, (0, .85, 1.9), n=6); puff((1.7, 1.3, .8), mat((.05, .32, .4)), g, (0, .05, .4), n=8); SEAT = Prop(g)
def pose(kind):
    t = 23.3; wide = kind == 'w'
    for x in CAST: x.show(0); x.reset()
    for p in PROPS: p.show(0)
    BUB.hide(); train(t, torn=True, hand=False)
    DINO.at((.1 if not wide else .95, 4.2, 0), 1.62 if not wide else 1.32, 0, 4, jaw=40, hp=20, hy=-4, hr=-7, tup=14)
    golu.show(1); golu.at(-1.12 if not wide else -2.1, -2.7, 12); golu.pose(0, hp=-5, hr=-7, lean=-3); golu.face('shock')
    for i in (0, 1): golu.arm(i, 150, -14, 14)          # both hands up in panic
    bx = 1.6 if not wide else 2.75; sit(bhai, bx, -2.2, -8); SEAT.put((bx, -1.75, 0), .92, (0, 0, -8)); bhai.pose(0, hp=9, hr=13); bhai.face('sleep')
    p = headpos(bhai, .45, .5, .45)
    for i, (dx, dz, k, a) in enumerate(((.0, .15, .75, -12), (.25, .85, 1.05, 10), (-.05, 1.7, 1.35, -8))): ZZ[i].put(Vector(p)+Vector((dx, -.2, dz)), k, (0, a, 0))
    for i, P in enumerate(SHARD[:9]): q = random.Random(i+4); P.put((q.choice((-1, 1))*q.uniform(2.5, 3.6), q.uniform(1, 6), q.uniform(5.6, 8.6)), 1.0, (i*47, i*71, i*33))
    if wide: r.resolution_x, r.resolution_y = 1920, 1080; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; look((0, -11.0, 2.7), (.1, 0, 4.1), 30, (0, -2.6, 3), 9)
    else: r.resolution_x, r.resolution_y = 1080, 1920; look((.05, -11.4, 2.3), (.05, 0, 4.35), 29, (0, -2.6, 3), 9)
c.adaptive_threshold = .015; r.image_settings.quality = 98
for k in WHICH.split(','): pose(k); r.filepath = f'{OUT}/raw_{k}.jpg'; bpy.ops.render.render(write_still=True); print(k, flush=True)
