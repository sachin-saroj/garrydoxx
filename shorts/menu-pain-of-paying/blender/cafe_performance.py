"""Cafe direction pass. Use build_menu.py -- --performance --stills or --preview."""
from pathlib import Path
import bpy
from blender_studio import pose_key, cam_key, costume, dress_location, make_std_mat
from blender_studio.anim_utils import iter_fcurves
from blender_studio.prop_acting import hold_prop, check_contact
from menu_sets import _add_cyl


def dress(scene):
    wood = make_std_mat("Espresso walnut", "#61331f")
    dress_location(scene, "cafe", (.68,2.47,0))
    teal = make_std_mat("Roaster teal", "#18615e")
    for x in (-1.03,1.08):
        _add_cyl(scene,"Pendant cable",.008,1.8,(x,.64,2.94),wood,verts=12)
        _add_cyl(scene,"Pendant shade",.135,.12,(x,.64,2.06),teal,verts=32)
        _add_cyl(scene,"Warm diffuser",.125,.016,(x,.64,1.997),
                 make_std_mat("Opal light","#ffd487",emit=3),verts=32)


def direct(scene, refs, customer, mascot, waiter, target):
    dress(scene)
    costume(scene, waiter, "waiter")
    # Leave a sightline from the lens to the price and the customer's wrist.
    from blender_studio import key_root
    key_root(waiter, 0, (-.46,.47,0), 10, "CONSTANT")
    key_root(waiter, 378, (-.46,.47,0), 10, "CONSTANT")
    cake = refs["cake"]
    # Customer notices dessert, reaches, draws the plate closer, then notices the bill.
    for rig in (customer, mascot, waiter):
        for curve in iter_fcurves(rig["arm"].animation_data.action):
            if any(b in curve.data_path for b in ('"Spine"', '"Pelvis"', '"Head"', '"IK_Hand.')):
                for point in reversed(list(curve.keyframe_points)):
                    if point.co.x < 379:
                        curve.keyframe_points.remove(point, fast=True)
                curve.update()
    for f, tilt, turn, lean, lift in [
        (0,7,-6,2,.10),(15,16,-12,5,.14),(32,22,-9,14,.21),
        (47,18,-12,20,.26),(67,13,-3,10,.16),(77,-6,3,-6,.31),
        (93,22,-12,12,.1),(121,16,-7,6,.12),(155,6,-11,4,.16),
        (200,17,-9,9,.13),(240,10,-13,5,.21),(273,8,-9,4,.16),
        (292,-8,-20,-4,.29),(316,2,-16,2,.20),(378,10,-12,5,.14)]:
        pose_key(customer,f,head_rot=(tilt,turn,-4),spine_rot=(lean,0,-4),
                 pelvis_loc=(-lean*.001,0,-abs(lean)*.0015),
                 handL=(-.06,-.14,lift),handR=(.07,-.21,.17))
    for rig,delay,sign in [(mascot,8,1),(waiter,0,-1)]:
        for f,angle,arm in [(0,3,.11),(26,12,.18),(56,16,.13),(78,-3,.21),
                            (113,7,.12),(163,13,.17),(220,3,.12),(277,9,.15),
                            (293,-5,.36),(324,3,.26),(368,7,.14)]:
            pose_key(rig,f+delay,head_rot=(angle,sign*11,sign*4),
                     spine_rot=(angle*.56,0,sign*3),handL=(-.08,-.20,.14),
                     handR=(.08,-.23,arm))
    for f,x,y in [(0,.275,-.72),(43,.275,-.72),(62,.405,-.68),(72,.395,-.68),
                  (378,.395,-.68),(379,.30,-.72)]:
        cake.location=(x,y,.76)
        cake.keyframe_insert("location",frame=f)
    grip = hold_prop(scene,customer,"L",cake,(.123,.013,.021),reach=26,touch=42,release=71,clear=80)
    cam=scene.camera
    for obj in (cam,cam.data,target):
        for curve in iter_fcurves(obj.animation_data.action):
            for point in reversed(list(curve.keyframe_points)):
                if point.co.x < 379:
                    curve.keyframe_points.remove(point,fast=True)
            curve.update()
    for f,eye,aim,lens in [
        (0,(.16,-2.02,1.27),(.12,-.51,1.00),36),
        (23,(.10,-1.75,1.16),(.075,-.53,.985),35),
        (42,(.41,-2.27,1.47),(.44,-.59,1.045),27),
        (64,(.68,-2.38,1.48),(.62,-.58,1.09),27),
        (83,(.86,-2.12,1.41),(.83,-.5,1.24),30),
        (119,(.83,-2.15,1.45),(.77,-.52,1.21),32),
        (162,(.34,-2.47,1.54),(.39,-.53,1.15),26),
        (215,(.01,-1.78,1.21),(.05,-.52,.955),36),
        (251,(.03,-1.81,1.23),(.05,-.52,.969),36),
        (287,(-.58,-2.29,1.53),(-.70,-.49,1.29),32),
        (335,(-.82,-2.11,1.52),(-.82,-.5,1.30),33),
        (378,(-.72,-2.38,1.47),(-.76,-.50,1.26),32)]:
        cam_key(cam,target,cam.data,f,eye,aim,lens=lens,interp="BEZIER")


    error = check_contact(scene, customer, "L", grip, 42, 71)
    print(f"Plate grip: maximum wrist error {error*1000:.2f} mm")


def export(scene, short_dir, argv):
    out=Path(short_dir)/"performance_review"
    out.mkdir(exist_ok=True)
    scene.render.resolution_x=540
    scene.render.resolution_y=960
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="JPEG"
    scene.render.image_settings.quality=96
    scene.eevee.taa_render_samples=8
    scene.render.use_motion_blur=False
    scene.frame_set(0)
    scene.render.fps = 30
    scene.render.use_sequencer = False
    source = Path(short_dir)/"audio"/"voice.mp3"
    if source.is_file():
        audio = scene.sequence_editor_create().strips.new_sound("Narration", str(source), 1, 0)
        audio.sound.pack()
    scene.render.filepath="//frames/"
    bpy.ops.wm.save_as_mainfile(filepath=str(out/"Cafe.blend"))
    if "--final" in argv:
        scene.render.resolution_x = 1080
        scene.render.resolution_y = 1920
        scene.eevee.taa_render_samples = 16
        out = out / "full"
        out.mkdir(exist_ok=True)
        frames = range(1136)
    elif "--preview" in argv:
        frames = range(240)
    else:
        frames = [0,23,43,61,83,116,165,215,310]
    for f in frames:
        scene.frame_set(f)
        scene.render.filepath=str(out/f"{f:04}.jpg")
        bpy.ops.render.render(write_still=True)
