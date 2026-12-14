"""Shared casting, blocking and object transfers for the studio rigs."""
import math
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from .anim_utils import pose_key, cam_key

def cast_shape(rig, *, height=1., build=1., face_width=1., taper=0.):
    """Once, at rest after costume and before expressions. Scale limbs uniformly for IK."""
    if not .5 <= height <= 1.6 or not .72 <= build <= 1.3 or not .8 <= face_width <= 1.2:
        raise ValueError("Outside supported silhouette range")
    if rig["root"].get("cast_height") is not None:
        raise ValueError("Apply cast_shape once")
    rig["root"].scale=(height,)*3
    rig["root"]["cast_height"]=height
    for ob in rig["arm"].children:
        if ob.type!="MESH":
            continue
        if ob.vertex_groups.get("Head") is not None:
            for v in ob.data.vertices:
                v.co.x*=face_width
        elif ob.vertex_groups.get("Pelvis") is not None:
            for v in ob.data.vertices:
                v.co.x*=build + taper*(v.co.z-.84)
    fit_strap(rig)
    return rig


def fit_strap(rig):
    """Drape the shoulder ribbon over the actual rest torso after silhouette changes."""
    import bmesh
    children=rig["arm"].children
    strap=next((o for o in children if o.name.endswith(" strap")),None)
    torso=next((o for o in children if o.name.endswith("_Torso")),None)
    if strap is None or torso is None:
        return
    bm=bmesh.new()
    bm.from_mesh(strap.data)
    bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.25],cuts=15)
    for v in bm.verts:
        x,y,z=v.co
        # Curve the upper end in toward the collar instead of leaving a floating tab.
        x+=.057*max(0,(z-.92)/.17)**1.4
        hit,point,_,_=torso.ray_cast((x,-.5,z),(0,1,0))
        if hit:
            v.co.x=x
            v.co.y=point.y-.009+(y+.166)*.65
    bm.to_mesh(strap.data)
    bm.free()
    strap.vertex_groups["Pelvis"].add(list(range(len(strap.data.vertices))),1.0,"REPLACE")

def perform(rig, beats, mirror=False):
    """Keys are frame, hand IK offset, other hand, pitch, gaze, lean, lateral shift, knee flex."""
    sign=-1 if mirror else 1
    for frame,active,free,pitch,gaze,lean,shift,flex in beats:
        hands=[(sign*x,y,z) for x,y,z in (free,active)]
        if mirror:
            hands.reverse()
        pose_key(rig,frame,pelvis_loc=(sign*shift,0,-flex),
                 spine_rot=(-lean,gaze*.15,-shift*sign*85),
                 head_rot=(-pitch,gaze,shift*sign*60),handL=hands[0],handR=hands[1])

def portrait_camera(scene, keys, *, cuts=(), max_travel=1.6):
    """Guard shot speed before keying. Cuts name the incoming frame.
    Travel is in subject distances per second, zoom in log focal length per second.
    This checks average segment speed. Always inspect eased motion in the render.
    """
    keys=list(keys)
    fps=scene.render.fps/scene.render.fps_base
    previous=None
    for frame,position,target,lens in keys:
        pos,aim=Vector(position),Vector(target)
        distance=(pos-aim).length
        if not (distance > .001 and lens > 0):
            raise ValueError(f"Invalid lens or focus at {frame}")
        if previous:
            last,origin,focus,old_lens,depth=previous
            span=frame-last
            if span <= 0:
                raise ValueError("Camera keys must increase in time")
            if frame in cuts:
                if span != 1:
                    raise ValueError("Bracket cuts with adjacent frames")
            else:
                travel=max((pos-origin).length,(aim-focus).length)/min(depth,distance)
                speed=max(travel,abs(math.log(lens/old_lens)))*fps/span
                if speed > max_travel:
                    raise ValueError(f"Camera too fast {last}-{frame}: {speed:.2f}/s. Reblock or extend move.")
        previous=frame,pos,aim,lens,distance

    data=bpy.data.cameras.new("Story lens")
    cam=bpy.data.objects.new("Dolly",data)
    focus=bpy.data.objects.new("Attention",None)
    for obj in (cam,focus):
        scene.collection.objects.link(obj)
    scene.camera=cam
    track=cam.constraints.new("TRACK_TO")
    track.target,track.track_axis,track.up_axis=focus,"TRACK_NEGATIVE_Z","UP_Y"
    for key in keys:
        cam_key(cam,focus,data,*key)
    return cam

def socket(rig, bone, offset=(0,0,0)):
    """Evaluate actual wrist tail or a local offset from a posed head bone."""
    def read():
        arm=rig["arm"]
        b=arm.pose.bones[bone]
        if bone=="Head":
            return arm.matrix_world @ (b.matrix @ Vector(offset))
        return arm.matrix_world @ b.tail + Vector(offset)
    return read

def transfer(scene, prop, holds, gravity=9.81):
    """Bake support intervals and free flight. Include release and arrival frames in holds."""
    fps=scene.render.fps/scene.render.fps_base
    if gravity<=0 or prop.parent or prop.constraints:
        raise ValueError("Use a free world object and positive gravity")
    last=None
    for a,b,read in holds:
        if b<a or (last is not None and a<=last):
            raise ValueError("Invalid or overlapping holds")
        for f in range(a,b+1):
            scene.frame_set(f)
            pos=read()
            if last is not None and f>last+1:
                for k in range(last+1,f):
                    u=(k-last)/(f-last)
                    lift=.5*gravity*((f-last)/fps)**2*u*(1-u)
                    prop.location=old.lerp(pos,u)+Vector((0,0,lift))
                    prop.keyframe_insert("location",frame=k)
            prop.location=pos
            prop.keyframe_insert("location",frame=f)
            last,old=f,pos.copy()

def verify_transfer(scene, prop, holds, radius, tolerance=.002):
    """Evaluate rendered positions including an approximate silhouette margin for a sphere."""
    worst=0
    margin=1
    cam=scene.camera
    for f in range(holds[0][0],holds[-1][1]+1):
        scene.frame_set(f)
        center=prop.matrix_world.translation
        for a,b,read in holds:
            if a<=f<=b:
                gap=(center-read()).length
                if gap>tolerance:
                    raise ValueError(f"Contact error {gap} at {f}")
                worst=max(worst,gap)
        for axis in (0,1):
            for sign in (-1,1):
                edge=center+cam.matrix_world.col[axis].xyz.normalized()*radius*sign
                x,y,z=world_to_camera_view(scene,cam,edge)
                if z<=0:
                    raise ValueError(f"Behind camera at {f}")
                edge_margin=min(x,y,1-x,1-y)
                if edge_margin<margin:
                    margin,at=edge_margin,f
    print("Support error (m)",worst,"Min screen margin",margin,"at",at,flush=True)
    if margin<0:
        raise ValueError(f"Hero prop clipped at {at}")
    return worst,margin


def contact_pool(scene,rig):
    """Soft stylized grounding on a level floor, centred on the support base."""
    bpy.ops.mesh.primitive_plane_add(size=2)
    plane=bpy.context.object
    plane.name=rig["root"].name+" ambient contact"
    plane.parent=rig["root"]
    plane.location=(0,0,.003)
    plane.scale=(.34,.16,1)
    plane.visible_shadow=False
    mat=bpy.data.materials.new("Ground contact")
    mat.use_nodes=True
    mat.surface_render_method="BLENDED"
    plane.data.materials.append(mat)
    tree=mat.node_tree
    bs=next(n for n in tree.nodes if n.type=="BSDF_PRINCIPLED")
    bs.inputs["Base Color"].default_value=(.025,.009,.004,1)
    bs.inputs["Specular IOR Level"].default_value=0
    dist=tree.nodes.new("ShaderNodeVectorMath")
    dist.operation="DISTANCE"
    dist.inputs[1].default_value=(.5,.5,0)
    tree.links.new(tree.nodes.new("ShaderNodeTexCoord").outputs["UV"],dist.inputs[0])
    ramp=tree.nodes.new("ShaderNodeMapRange")
    ramp.inputs[2].default_value=.5
    ramp.inputs[3].default_value=.49
    ramp.inputs[4].default_value=0
    tree.links.new(dist.outputs["Value"],ramp.inputs[0])
    tree.links.new(ramp.outputs[0],bs.inputs["Alpha"])
    return plane
