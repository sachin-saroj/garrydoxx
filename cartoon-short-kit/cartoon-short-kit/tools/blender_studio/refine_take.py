"""Pass two on a packed Last Order v9 scene. Run once after coffee_test."""
from pathlib import Path
import sys,bpy,math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import *
from blender_studio.elbows import align
from blender_studio.silhouette import build
from blender_studio.timing import retime,toss_frame
from blender_studio.finishing import dress

def rig(sc,name):
    arm=sc.objects[name+'_Rig']
    return dict(arm=arm,pb=arm.pose.bones,root=arm.parent)

def animate(sc):
    waiter=rig(sc,'Waiter')
    # Fold forearm toward the body on impact. Recoil precedes the embarrassed exit.
    for f,hand,shift,sag,roll in [(101,(.014,-.085,.12),0,.029,1),
        (108,(.008,-.09,.195),.026,.018,-5),
        (111,(.004,-.09,.212),.044,.025,-7),
        (116,(-.042,-.135,.263),-.043,.095,8),
        (124,(-.069,-.18,.34),-.023,.041,6),
        (140,(-.029,-.145,.232),-.005,.024,2),
        (153,(.022,-.066,.08),0,.02,0)]:
        if f>109:
            pose_key(waiter,f,pelvis_loc=(shift,0,-sag),spine_rot=(0,1,roll),
                head_rot=(1,22,-roll),handR=hand,handL=(-.034,-.093,.13+sag))
        else:
            pb=waiter['pb']
            for name,value in [('IK_Hand.R',hand),('Pelvis',(shift,0,-sag))]:
                pb[name].location=value
                pb[name].keyframe_insert('location',frame=f)
    # Additional walk keys replace idle poses inside this interval.
    for fc in iter_fcurves(waiter['arm'].animation_data.action):
        for kp in list(fc.keyframe_points)[::-1]:
            if 153<kp.co.x<=449: fc.keyframe_points.remove(kp,fast=True)
        fc.update()
    key_root(waiter,109,(-1.313,.116,0),0)
    key_root(waiter,152,(-1.313,.116,0),0,'BEZIER')
    walk_world(waiter,173,272,(-1.313,.116,0),(-2.63,.47,0),-104,stride_frames=14)
    add_idle_life(waiter,277,449,step=17,base_head=(3,30,1))
    # Stagger the bystanders. First the eyes move, then a tilt, then a lean back.
    for i,name in enumerate(['Guest','Reader']):
        pb=rig(sc,name)['pb']
        for fc in iter_fcurves(sc.objects[name+'_Rig'].animation_data.action):
            if 'Head' in fc.data_path or 'IK_Hand.R' in fc.data_path:
                fc.mute=True
        sign=1 if i else -1
        for f,tilt,yaw,lift in [(0,7,4,.2),(72,13,0,.28),(110+i*12,9,8,.26),
                (132+i*9,-5,24,.24),(190,-14,35,.18),(248,6,18,.14),(279,-3,26,.25),
                (338,2,13,.25),(380,-5,25,.33),(408,6,20,.36),(427,-4,22,.28),(449,2,21,.2)]:
            bone=pb['Head']
            bone.rotation_euler=(math.radians(tilt),math.radians(sign*yaw),math.radians(sign*tilt*.5))
            bone.keyframe_insert('rotation_euler',frame=f)
            hand=pb['IK_Hand.R']
            hand.location=(-.065,-.26,lift)
            hand.keyframe_insert('location',frame=f)
        # Keep the authored head curves, remove old idle samples between beats.
        for fc in iter_fcurves(sc.objects[name+'_Rig'].animation_data.action):
            if 'Head' in fc.data_path or 'IK_Hand.R' in fc.data_path:
                for k in list(fc.keyframe_points)[::-1]:
                    if int(k.co.x) not in (0,72,110+i*12,132+i*9,190,248,279,338,380,408,427,449):
                        fc.keyframe_points.remove(k,fast=True)
                fc.mute=False
                fc.update()

def camera(sc):
    # Composed on the pickup and a closer final eyeline exchange.
    old=sc.camera
    aim=old.constraints[0].target
    keys=[]
    for f in (110,120,146,159,183,205,236,253,272,295,318,345,371,372,397):
        sc.frame_set(f)
        keys.append((f,old.location.copy(),aim.location.copy(),old.data.lens))
    new=portrait_camera(sc,[(0,(-.36,-1.56,1.025),(-.364,-.34,.934),54),
        (24,(-.38,-1.673,1.018),(-.382,-.337,.952),52),
        (38,(-.398,-1.72,1.068),(-.412,-.312,.973),50),
        (69,(-.79,-2.708,1.285),(-.726,-.08,1.17),36),
        (86,(-.86,-2.82,1.313),(-.778,-.062,1.128),35),
        *keys,
        (398,(.01,-3.68,1.29),(.05,-.088,1.037),32.4),
        (427,(.16,-3.62,1.254),(.085,-.103,1.03),32.8),
        (449,(.20,-3.58,1.227),(.09,-.118,1.02),33.1)],cuts=(372,398))
    old.hide_render=True
    new.name='Pickup to reaction'

def upgrade(sc):
    animate(sc)
    camera(sc)
    dress(sc)
    retime(sc,toss_frame)
    # Tilt the mouthpiece forward a few frames before the sip.
    straw=sc.objects['Flex straw']
    sc.frame_set(275)
    from mathutils import Quaternion
    straw.rotation_quaternion=Quaternion((1,0,0),.23)@straw.rotation_quaternion
    straw.keyframe_insert("rotation_quaternion",frame=275)
    sc.eevee.taa_render_samples=10
    profile=[(-.104,.061),(-.08,.066),(-.076,.068),(.068,.082),(.07,.081),(.097,.083)]
    for name in ('Chintu','Garry','Waiter','Guest','Reader'):
        who=rig(sc,name)
        for side in 'LR':
            if name in ('Chintu','Garry','Waiter'):
                align(sc,who['arm'],side,35 if name!='Garry' else 241)
            if name=='Garry' and side=='L':
                pose_elbow_arc(sc,who['arm'],side,[(166,0),(180,22),(190,44),(199,39),(217,17),(232,0)])
            interval={('Chintu','R'):(32,125),('Garry','L'):(190,389)}.get((name,side))
            build(sc,who,side,sc.objects['Iced coffee'],interval,profile)
    sc.frame_set(0)

if __name__=='__main__':
    sc=bpy.context.scene
    dest=Path(sys.argv[-1]).resolve()
    dest.mkdir(exist_ok=True)
    upgrade(sc)
    from blender_studio.settle import settle
    settle(sc)
    sc.render.resolution_x,sc.render.resolution_y=576,1024
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Catch.blend'))
    sc.render.resolution_x,sc.render.resolution_y=360,640
    for f in [34,111,190,241,275,296,353,388]:
        sc.frame_set(f)
        sc.render.filepath=str(dest/f'p{f}.jpg')
        bpy.ops.render.render(write_still=True)
