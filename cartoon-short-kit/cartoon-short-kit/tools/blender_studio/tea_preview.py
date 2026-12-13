"""Run with Blender -b -P tea_preview.py -- FACE_DIR OUTPUT_DIR [motion]."""
import sys
from pathlib import Path
import bpy

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import (build_chintu_v2,build_garry_capybara_v2,setup_eevee_scene,
    key_root,cam_key,pose_key,setup_multi_face_swaps,lift_and_return,check_contact,
    costume,add_idle_life)
from blender_studio.tea_house import tea_house,kulhad
from blender_studio.performance import startle


def build(faces):
    scene = setup_eevee_scene(total_frames=126,taa_samples=8,motion_blur=False,
                              sat_boost=1.05,world_energy=.43)
    tea_house(scene)
    g = build_garry_capybara_v2(scene,faces_dir=faces)
    cook = build_chintu_v2(scene,"Chef","#ba3a23",faces_dir=faces)
    student = build_chintu_v2(scene,"Guest","#f19322",faces_dir=faces)
    costume(scene,cook,"cook")
    costume(scene,student,"student")
    key_root(g,0,(0,0,0),0)
    key_root(cook,0,(.83,.42,0),-27)
    key_root(student,0,(-.86,.18,0),29)
    setup_multi_face_swaps(faces,[
        (g,[(0,"garry_deadpan"),(24,"garry_blink"),(28,"garry_deadpan"),
            (58,"garry_shock"),(90,"garry_blink"),(94,"garry_smirk")]),
        (cook,[(0,"bg_happy"),(62,"shock"),(100,"happy_talk1")]),
        (student,[(0,"bg_calm"),(65,"curious_gaze"),(94,"happy_talk1")])])
    for rig,beat in [(cook,62),(student,66)]:
        add_idle_life(rig,0,beat-6,base_handL=(0,-.17,.21),base_handR=(0,-.1,.16))
        startle(rig,beat,side=1 if rig is student else -1)
    cup = kulhad(scene,(.19,-.4,.78))
    path = [(0,.19,-.4,.78),(26,.19,-.4,.78),(32,.18,-.39,.79),
                    (48,.1,-.39,.97),(56,.09,-.4,1.012),(64,.19,-.41,.95),
                    (73,.22,-.395,.976),(89,.19,-.4,.78),(125,.19,-.4,.78)]
    # Fine animated wisps above hot tea, dissipating before the nose.
    from blender_studio.tea_house import steam
    steam(scene,cup)
    grip = lift_and_return(scene,g,"R",cup,(.028,.068,.064),path,reach=7,touch=23,release=92,clear=105)
    for f,tilt,yaw,bend,off,lift in [
        (0,0,18,0,0,.11),(10,-9,9,-3,.007,.12),(23,-11,6,-5,.021,.14),
        (36,-6,3,-3,.012,.19),(55,-3,1,0,0,.22),(60,13,-4,4,-.03,.37),
        (67,6,-8,2,-.018,.41),(82,-5,6,-3,.012,.23),(90,-8,8,-4,.015,.18),
        (101,1,24,0,0,.14),(113,0,37,0,0,.18),(125,0,31,0,0,.16)]:
        pose_key(g,f,pelvis_loc=(off,0,-.018-abs(off)),spine_rot=(bend,0,0),
            head_rot=(tilt,yaw,0),handL=(-lift*.3,-.15,lift+.11),handR=(0,-.115,.28))
    data = bpy.data.cameras.new("Portrait")
    cam = bpy.data.objects.new("Camera",data)
    target = bpy.data.objects.new("Focus",None)
    for obj in (cam,target):
        scene.collection.objects.link(obj)
    scene.camera = cam
    track = cam.constraints.new("TRACK_TO")
    track.target,track.track_axis,track.up_axis = target,"TRACK_NEGATIVE_Z","UP_Y"
    for f,loc,aim,lens in [
        (0,(1.2,-2.25,1.57),(.09,-.18,1.20),39),
        (27,(.56,-2.24,1.42),(.09,-.18,1.13),38),
        (55,(.68,-1.87,1.34),(.08,-.18,1.26),43),
        (63,(.8,-2.29,1.43),(.08,-.18,1.21),37),
        (92,(.08,-4.22,1.63),(0,0,1.21),32),
        (125,(-.14,-4.12,1.64),(0,0,1.22),32)]:
        cam_key(cam,target,data,f,loc,aim,lens=lens)
    scene.render.resolution_x,scene.render.resolution_y=432,768
    print("Grip error",check_contact(scene,g,"R",grip,23,92))
    return scene


if __name__=="__main__":
    args=sys.argv[sys.argv.index("--")+1:]
    dest=Path(args[1]).resolve()
    dest.mkdir(exist_ok=True,parents=True)
    sc=build(str(Path(args[0]).resolve()))
    sc.frame_set(0)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/"Chai.blend"))
    sc.render.image_settings.file_format="JPEG"
    sc.render.image_settings.quality=96
    for f in (range(126) if "motion" in args else [0,24,55,64,94,120]):
        sc.frame_set(f)
        sc.render.filepath=str(dest/f"{f:04}.jpg")
        bpy.ops.render.render(write_still=True)
