"""Polish impact and the lead into the sip on a v9.1 shoot."""
from pathlib import Path
import sys,bpy
from mathutils import Quaternion
def settle(sc):
    head=sc.objects['Waiter_Rig'].pose.bones['Head']
    for f,side in [(106,0),(111,-.052),(116,0)]:
        head.location.x=side
        head.keyframe_insert('location',frame=f)
    straw=sc.objects['Flex straw']
    sc.frame_set(274)
    straw.rotation_quaternion=Quaternion((1,0,0),.17)@straw.rotation_quaternion
    straw.keyframe_insert('rotation_quaternion',frame=274)
    for f,l in [(338,30.5),(367,31.1),(389,31.3)]:
        sc.camera.data.lens=l
        sc.camera.data.keyframe_insert('lens',frame=f)
    sc.frame_set(0)
if __name__=='__main__':
    settle(bpy.context.scene)
    bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
