"""Screen-space elbow-wrist-prop angle for a single camera, in degrees."""
import math
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

def projected_turn(scene,arm,side,prop,frame):
    scene.frame_set(frame)
    r=scene.render
    def project(p):
        x,y,z=world_to_camera_view(scene,scene.camera,p)
        if z<=0:
            raise ValueError('Point behind camera')
        return Vector((x*r.resolution_x*r.pixel_aspect_x,y*r.resolution_y*r.pixel_aspect_y))
    bone=arm.pose.bones['FArm.'+side]
    e,w=[project(arm.matrix_world@p) for p in (bone.head,bone.tail)]
    target=project(prop.matrix_world.translation)
    if min((w-e).length,(target-w).length)<1:
        return None
    return math.degrees((w-e).angle(target-w))

if __name__=='__main__':
    import bpy,sys
    name,side,obj,*frames=sys.argv[sys.argv.index('--')+1:]
    sc=bpy.context.scene
    for f in frames:
        print('Projected',f,projected_turn(sc,sc.objects[name],side,sc.objects[obj],int(f)))
