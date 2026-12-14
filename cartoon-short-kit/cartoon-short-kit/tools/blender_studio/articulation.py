"""Art-directed joint skinning and palm-up cartoon grip controls for the shared v2 rigs."""
import bpy
import bmesh
import math
from mathutils import Vector
from .chintu_rig import add_ink_hull

def joint_skin(mesh,arm,upper,lower):
    """Fit each ring to its rest segment. Blend only within ~4 cm of the hinge."""
    a=arm.data.bones[upper]
    b=arm.data.bones[lower]
    start,joint,end=a.head_local,a.tail_local,b.tail_local
    span=end-start
    axis=span.normalized()
    ga,gb=mesh.vertex_groups[upper],mesh.vertex_groups[lower]
    split=a.length/(a.length+b.length)
    for vert in mesh.data.vertices:
        u=(vert.co-start).dot(axis)/span.length
        radial=vert.co-start-span*u
        centre=start.lerp(joint,u/split) if u<split else joint.lerp(end,(u-split)/(1-split))
        vert.co=centre+radial*(1.11-.22*u)
        w=max(0,min(1,.5+(u-split)/.19))
        w=w*w*(3-2*w)
        ga.add([vert.index],1-w,"REPLACE")
        gb.add([vert.index],w,"REPLACE")
    mesh.modifiers["Arm"].use_deform_preserve_volume=True

def _oval(scene,parent,name,material,loc,radii):
    data=bpy.data.meshes.new(name)
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)
    for v in bm.verts:
        v.co=Vector([v.co[i]*radii[i] for i in range(3)])
    bm.to_mesh(data)
    bm.free()
    for poly in data.polygons:
        poly.use_smooth=True
    data.materials.append(material)
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.parent=parent
    obj.location=loc
    add_ink_hull(obj,.0021)
    return obj

def glove(scene,rig,side,keys):
    """Keys: frame, curl [0,1], palm roll degrees, wrist pitch degrees. World upright."""
    if side not in ("L","R") or not keys:
        raise ValueError("Choose hand and grip keys")
    if any(a[0]>=b[0] for a,b in zip(keys,keys[1:])) or any(not 0<=k[1]<=1 for k in keys):
        raise ValueError("Use increasing frames and normalized curl")
    bone="FArm."+side
    arm=rig["arm"]
    label=arm.name+"."+side
    old=[o for o in arm.children if "_Hand_"+bone in o.name or "_Thumb_"+bone in o.name]
    if len(old)!=2 or any(o.hide_render for o in old):
        raise ValueError("Expected unmodified hand and thumb")
    mat=old[0].data.materials[0]
    for ob in old:
        ob.hide_render=ob.hide_viewport=True
    def pivot(name,parent,loc):
        obj=bpy.data.objects.new(label+name,None)
        scene.collection.objects.link(obj)
        obj.empty_display_size=.01
        obj.parent=parent
        obj.location=loc
        return obj
    palm=pivot(" palm",None,(0,0,0))
    follow=palm.constraints.new("COPY_LOCATION")
    follow.target=arm
    follow.subtarget=bone
    follow.head_tail=1
    palm.scale=rig["root"].scale
    sign=1 if side=="R" else -1
    _oval(scene,palm,"Palm",mat,(0,0,0),(.052,.046,.025))
    fingers=[]
    for i in (-1,0,1):
        base=pivot(" proximal "+str(i),palm,(i*.029,-.028,0))
        _oval(scene,base,"Finger",mat,(0,-.022,0),(.016,.031,.015))
        tip=pivot(" distal "+str(i),base,(0,-.044,0))
        _oval(scene,tip,"Tip",mat,(0,-.015,0),(.015,.024,.015))
        fingers.append((base,tip))
    thumb=pivot(" thumb",palm,(-sign*.032,.012,0))
    _oval(scene,thumb,"Thumb",mat,(-sign*.021,.015,0),(.036,.02,.018))
    for f,curl,roll,pitch in keys:
        palm.rotation_euler=(math.radians(pitch),math.radians(roll),0)
        thumb.rotation_euler.y=sign*(.1+.63*curl)
        for part in (palm,thumb):
            part.keyframe_insert("rotation_euler",frame=f)
        for i,(a,b) in enumerate(fingers):
            a.rotation_euler.z=(i-1)*(.19-.11*curl)
            a.rotation_euler.x=-.08-.27*curl
            b.rotation_euler.x=-.1-.64*curl
            for part in (a,b):
                part.keyframe_insert("rotation_euler",frame=f)
    return palm

def counterpose(rig,keys):
    """Layer clavicle-like shoulder rotation and opposite pelvic twist over IK."""
    for name,factor in (("Spine",1),("Pelvis",-.42)):
        bone=rig["pb"][name]
        bone.rotation_mode="XYZ"
        for frame,twist in keys:
            bone.rotation_euler.y=math.radians(twist*factor)
            bone.keyframe_insert("rotation_euler",index=1,frame=frame)


def applause(rig, start, cycles, interval=14):
    """Hands meet at the chest with an easing rebound on each beat."""
    if interval < 8 or cycles < 1:
        raise ValueError("Allow time to separate the hands")
    for i in range(cycles):
        for dt,x,z in [(0,.077,.37),(interval//2,.215,.422),(interval-3,.132,.395)]:
            for side,sign in (("L",1),("R",-1)):
                hand=rig["pb"]["IK_Hand."+side]
                hand.location=(sign*x,-.237,z)
                hand.keyframe_insert("location",frame=start+i*interval+dt)
