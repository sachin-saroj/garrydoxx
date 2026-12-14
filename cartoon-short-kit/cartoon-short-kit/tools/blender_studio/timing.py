"""Piecewise tempo edits in Blender, with matching audio cue times."""
def toss_frame(f):
    return f if f<=125 else 125+(f-125)*.5 if f<245 else f-60

def retime(sc,mapper):
    import bpy
    from .anim_utils import iter_fcurves
    seen=set()
    for obj in [*sc.objects,*bpy.data.shape_keys,sc.camera.data]:
        ad=obj.animation_data
        if not ad or not ad.action or ad.action.name in seen: continue
        seen.add(ad.action.name)
        for curve in iter_fcurves(ad.action):
            for key in curve.keyframe_points:
                x,l,r=key.co.x,key.handle_left.x,key.handle_right.x
                key.co.x=mapper(x)
                key.handle_left.x=mapper(l)
                key.handle_right.x=mapper(r)
            curve.update()
    sc.frame_end=int(mapper(sc.frame_end))
    sc.frame_set(0)
