"""Thumbnail pose, rendered fresh (not a video frame). usage: thumb.py <work dir> <out dir> <spp> <scale %> [v,w]   v = 1080x1920, w = 1920x1080"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); WHICH = sys.argv[5] if len(sys.argv) > 5 else 'v,w'
sys.argv = ['reel.py']+sys.argv[1:5]+['0-0']; __file__ = HERE+'/reel.py'; exec(open(__file__).read().split("if os.environ.get('TH')")[0])
def pose(kind):
    wide = kind == 'w'; t = 2.0
    for x in CAST: x.show(0); x.reset(); size(x, 1)
    for p in PROPS: p.show(0)
    for m in (RAIN, RAIN2, LIT1): m.o.hide_render = True
    town(t); dx = 1.35 if wide else 0
    stand(golu, -1.35-dx, -4.0, 14, 0, 'shock', hy=14, hp=6, hr=-4); golu.arm(0, 152, -12, 12); golu.arm(1, 84, 10, 8)
    sx = 1.55+dx; stand(seth, sx, -5.2, -10, 0, 'shock', k=.3); up(seth, .1); NOTE[1].put((sx, -5.2, 4.6*.3*1.04+.25), 1.5, (78, 6, -8)); arrow(sx, -5.2, 2.25, 0, .75); SACK.put((2.6+dx*1.5, -1.6, 0), 1.25)
    for ch, x, y, u in ((aunty, -4.2-dx, 4, 0), (unc, 4.6+dx*2, 5, 1), (gal, .8, 7.5, 2)): stand(ch, x, y, -x*4, 0, 'happy'); umb(u, ch, 0)
    if wide: r.resolution_x, r.resolution_y = 1920, 1080; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; look((0, -14.2, 2.2), (.1, 0, 3.1), 30)
    else: r.resolution_x, r.resolution_y = 1080, 1920; look((.1, -13.6, 2.3), (.1, 0, 3.9), 27)
    flush()
    for o in SICKO: o.hide_render = True
def both_sides(m):
    """print the note the right way round on its back too, so that no '500' reads mirrored"""
    nt = m.node_tree; n, l = nt.nodes, nt.links; tex = [x for x in n if x.type == 'TEX_IMAGE'][0]; uv = n.new('ShaderNodeTexCoord'); g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); q = n.new('ShaderNodeCombineXYZ'); d = n.new('ShaderNodeMath'); a = n.new('ShaderNodeMath'); d.operation, a.operation = 'SUBTRACT', 'ABSOLUTE'
    l.new(uv.outputs['UV'], s.inputs[0]); l.new(g.outputs['Backfacing'], d.inputs[0]); l.new(s.outputs[0], d.inputs[1]); l.new(d.outputs[0], a.inputs[0]); l.new(a.outputs[0], q.inputs[0]); l.new(s.outputs[1], q.inputs[1]); l.new(q.outputs[0], tex.inputs['Vector'])
for m in {x.mt.name: x.mt for x in (RAIN, RAIN2, LIT1)}.values(): both_sides(m)
c.adaptive_threshold = .015; r.image_settings.quality = 98
for k in WHICH.split(','): pose(k); r.filepath = f'{OUT}/raw_{k}.jpg'; bpy.ops.render.render(write_still=True); print(k, flush=True)
