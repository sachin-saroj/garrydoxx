"""Hold the toss in a low two-shot and let the actors move through the composition."""
from .direction import portrait_camera
from .anim_utils import set_fcurve_interp

def stage(sc):
    # Preserve existing close-up and sip curves outside these ranges.
    hero=sc.camera
    focus=hero.constraints[0].target
    def sample(camera,aim,f):
        sc.frame_set(f)
        return f,tuple(camera.location),tuple(aim.location),camera.data.lens
    keys=[sample(hero,focus,f) for f in range(450)]
    path=portrait_camera(sc,[
        keys[110],(120,(-1.04,-3,1.18),(-.756,-.09,1.065),32),
        (146,(-.4,-3.52,.82),(-.224,-.10,1.37),31),
        (159,(-.37,-3.56,.78),(-.185,-.10,1.42),31),
        (183,(-.29,-3.47,.76),(-.078,-.11,1.49),31),
        (205,(-.22,-3.43,.77),(.052,-.1,1.47),31),
        (236,(.03,-3.1,1.09),(.514,-.13,1.16),33),
        (253,(.085,-3.06,1.105),(.542,-.14,1.119),33),
        (272,(.166,-2.91,1.142),(.562,-.167,1.08),34),
        keys[295],keys[372],
        (397,(-.234,-1.948,1.285),(-.655,-.01,1.24),44),
        (398,(.115,-4.06,1.35),(.025,-.06,1.083),29),
        (420,(.188,-4.024,1.316),(.042,-.06,1.07),29),
        (449,(.273,-3.934,1.274),(.084,-.06,1.06),29.5)
    ],cuts=(398,))
    aim=path.constraints[0].target
    for f in [*range(111,295),*range(373,450)]:
        keys[f]=sample(path,aim,f)
    import bpy
    sc.camera=hero
    data=path.data
    for ob in [path,aim]: bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.cameras.remove(data)
    for ob in (hero,hero.data,focus): ob.animation_data_clear()
    for f,loc,target,lens in keys:
        hero.location=loc
        focus.location=target
        hero.data.lens=lens
        for ob,attr in [(hero,"location"),(focus,"location"),(hero.data,"lens")]:
            ob.keyframe_insert(attr,frame=f)
    for ob in (hero,hero.data,focus): set_fcurve_interp(ob.animation_data.action,'LINEAR')
    sc.frame_set(0)
