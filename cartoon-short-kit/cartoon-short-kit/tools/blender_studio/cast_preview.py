"""Render a cast sheet in Blender using generated face PNGs and a new output path."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import (setup_eevee_scene, add_box, make_std_mat, add_light,
    build_chintu_v2, costume, pose_key, key_root, setup_multi_face_swaps)


def cast_sheet(faces, output):
    if Path(output).exists():
        raise FileExistsError(output)
    scene = setup_eevee_scene(total_frames=2,taa_samples=12,motion_blur=False,sat_boost=1)
    scene.render.resolution_x,scene.render.resolution_y=1680,720
    scene.render.filepath=output
    add_box(scene,"Stage",(11,5,.1),(0,0,-.05),make_std_mat("Floor","#416965"))
    add_box(scene,"Wall",(11,.1,4),(0,1.2,1.8),make_std_mat("Backdrop","#194148"))
    add_light(scene,"Softbox","AREA",(-2,-3,4),(0,0,.8),360,3,"#ffdfbb",True)
    add_light(scene,"Fill","AREA",(3,-1,3),(0,0,1),170,3,"#ddeaff")
    cam = bpy.data.objects.new("Cast camera",bpy.data.cameras.new("Ortho"))
    scene.collection.objects.link(cam)
    cam.data.type,cam.data.ortho_scale="ORTHO",5.63
    cam.location=(0,-6,1.95)
    cam.rotation_euler=(Vector((0,0,.94))-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.camera=cam
    cast = [
        ("driver","#92613e","cap","skeptical_closed"),
        ("student","#ee9615","swept","curious_gaze"),
        ("waiter","#143963","swept","bg_happy"),
        ("cook","#b53925","swept","bg_calm"),
        ("clerk","#466473","swept","skeptical_talk1"),
        ("traveller","#14796b","swept","sweat_panic")]
    for i,(role,colour,hair,expression) in enumerate(cast):
        actor=build_chintu_v2(scene,role,colour,hat_style=hair,faces_dir=faces)
        costume(scene,actor,role)
        setup_multi_face_swaps(faces,[(actor,[(0,expression)])])
        key_root(actor,0,((i-2.5)*.92,0,0),9-i*3)
        pose_key(actor,0,head_rot=(3,i*3-9,(i%3-1)*4),
                 handL=(-.03,-.14,.08+.065*(i%3)),handR=(.02,-.14,.23-.07*(i%3)))
    scene.frame_set(0)
    bpy.ops.render.render(write_still=True)


if __name__=="__main__":
    cast_sheet(*sys.argv[sys.argv.index("--")+1:])
