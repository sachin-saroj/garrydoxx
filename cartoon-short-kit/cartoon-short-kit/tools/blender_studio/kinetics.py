"""Forearm-local acting controls. Extend v2 rigs without changing existing scenes."""
from math import radians, degrees, pi
import bpy
import numpy as np
from mathutils import Vector
from .articulation import _oval
from .studio_props import make_std_mat
from .anim_utils import pose_key

def pivot(sc,name,parent=None,pos=(0,0,0)):
    p=bpy.data.objects.new(name,None)
    sc.collection.objects.link(p)
    p.empty_display_size=.018
    p.parent=parent
    p.location=pos
    return p

def ink_hand(sc,rig,side,beats):
    """Small unified silhouette. Frame, closure, wrist flex, axial twist.
    Palm -Y extends the live forearm. Keep slider keys inside an authored range."""
    arm=rig['arm']
    bone='FArm.'+side
    label=arm.name+'.'+side
    old=[o for o in arm.children if o.name.endswith(('_Hand_'+bone,'_Thumb_'+bone))]
    if len(old)!=2 or side not in ('L','R') or not beats:
        raise ValueError(label)
    if any(a[0]>=b[0] for a,b in zip(beats,beats[1:])):
        raise ValueError('Out of order grip')
    for o in old: o.hide_render=o.hide_viewport=True
    root=pivot(sc,label+' wrist')
    root.scale=rig['root'].scale
    for mode,t in [('COPY_LOCATION',1.),('DAMPED_TRACK',0.)]:
        con=root.constraints.new(mode)
        con.target=arm
        con.subtarget=bone
        con.head_tail=t
        if mode=='DAMPED_TRACK': con.track_axis='TRACK_Y'
    hand=pivot(sc,label+' palm',root)
    m=make_std_mat(label+' ink','#321f2b',rough=.86,spec=.18)
    sign=1 if side=='R' else -1
    _oval(sc,hand,label+' pad',m,(0,-.006,0),(.045,.050,.039))
    thumb=pivot(sc,label+' opposition',hand,(-sign*.029,-.006,.014))
    _oval(sc,thumb,label+' thumb',m,(0,-.019,0),(.018,.032,.018))
    fingers=[]
    for j in range(3):
        base=pivot(sc,label+' knuckle'+str(j),hand,((j-1)*.022,-.031,0))
        _oval(sc,base,label+' digit',m,(0,-.014,0),(.014,.025,.014))
        tip=pivot(sc,label+' curl'+str(j),base,(0,-.029,0))
        _oval(sc,tip,label+' tip',m,(0,-.009,0),(.013,.018,.013))
        fingers.append((base,tip))
    for f,c,bend,twist in beats:
        if not 0<=c<=1 or abs(bend)>42 or abs(twist)>82:
            raise ValueError(f'{label} grip limits at {f}')
        hand.rotation_euler=(radians(bend),radians(twist),0)
        thumb.rotation_euler=(-.18-.31*c,0,sign*(-.65+c*1.22))
        for obj in [hand,thumb]: obj.keyframe_insert('rotation_euler',frame=f)
        for j,(base,tip) in enumerate(fingers):
            base.rotation_euler=(-.12-c*(1.02+.12*j),0,(j-1)*.22*(1-c))
            tip.rotation_euler.x=-.17-c*(1.5-.1*j)
            for obj in (base,tip): obj.keyframe_insert('rotation_euler',frame=f)
    return hand

def action(rig,poses,side='R'):
    """Pose list: frame, active and free IK offsets, gaze pitch/yaw, lean, shift, squat.
    Local positive X means outward on the active side. Shift in stage coordinates."""
    for f,act,free,pitch,yaw,lean,shift,sag in poses:
        if side=='L':
            left,right=[(-x,y,z) for x,y,z in (act,free)]
        else:
            left,right=free,act
        pose_key(rig,f,pelvis_loc=(shift,0,-sag),pelvis_rot=(0,-yaw*.09,0),
                 spine_rot=(-lean,yaw*.21,-shift*74),head_rot=(-pitch,yaw,shift*38),
                 handL=left,handR=right,elbL=(-.06,-.06,-.16),elbR=(.06,-.06,-.16))

def impact(rig,f,amount=1):
    """Damped recoil on a supporting actor with the feet still planted."""
    for dt,u in [(0,0),(4,1),(10,.62),(20,-.18),(31,0)]:
        t=u*amount
        pose_key(rig,f+dt,pelvis_loc=(-.038*t,0,-.023-.066*t),
                 spine_rot=(.14*57*t,0,7*t),head_rot=(-8*t,18,-5*t),
                 handR=(.05+.12*t,-.14,.14+.24*t),handL=(-.06,-.13,.12+.22*t))

def flight(sc,obj,release,catch,start,end,seconds,spin=1):
    """Physical flight in seconds, optionally stretched on screen for slow motion."""
    if not release<catch or seconds<=0: raise ValueError('Invalid flight')
    for f in range(release,catch+1):
        u=(f-release)/(catch-release)
        obj.location=start.lerp(end,u)+Vector((0,0,4.905*seconds**2*u*(1-u)))
        obj.rotation_euler.y=2*pi*spin*u
        obj.keyframe_insert('location',frame=f)
        obj.keyframe_insert('rotation_euler',frame=f)

def wrist_angle(rig,hand,side):
    arm=rig['arm']
    axis=arm.matrix_world.to_3x3()@arm.pose.bones['FArm.'+side].vector
    return degrees(axis.angle(hand.matrix_world.to_3x3()@Vector((0,-1,0))))


def grip_surface(hand,sign,profile,depth=-.012,*,half_depth=None):
    """Solve lateral contact with a lathed prop from the posed skin, excluding ink.
    Supply increasing (height, radius) pairs covering the gripping region.
    For a slab (phone or book), use half-width as radius and set half_depth."""
    if half_depth is not None and half_depth<=0: raise ValueError("Slab must have depth")
    if sign not in (-1,1): raise ValueError('Invalid grip side')
    if len(profile)<2 or any(b[0]<=a[0] for a,b in zip(profile,profile[1:])):
        raise ValueError("Increasing profile heights required")
    skin=[]
    for o in hand.children_recursive:
        if o.type!='MESH': continue
        vertices=np.empty(len(o.data.vertices)*3,dtype='f')
        o.data.vertices.foreach_get('co',vertices)
        skin.append((o,vertices.reshape(-1,3)))
    height,radius=np.asarray(profile).T
    def solve():
        wrist=hand.matrix_world.translation
        support=[]
        for o,verts in skin:
            m=np.asarray(o.matrix_world)
            x,y,z=(verts@m[:3,:3].T+(m[:3,3]-tuple(wrist))).T
            r=np.interp(z,height,radius)
            if half_depth is None:
                r2=r*r-(y-depth)**2
            else:
                r2=np.where(abs(y-depth)<=half_depth,r*r,-1.)
            valid=(r2>=0)&(z>=height[0])&(z<=height[-1])
            if valid.any():
                support.append(np.max(sign*x[valid]+np.sqrt(r2[valid])))
        if not support: raise ValueError('Grip misses prop')
        return wrist+Vector((sign*max(support),depth,0))
    return solve

def offset_target(sc,rig,name,beats):
    """Local additive corrections between zero endpoints. Preserve adjacent poses."""
    bone=rig['arm'].pose.bones[name]
    if any(Vector(v).length for _,v in [beats[0],beats[-1]]):
        raise ValueError("Return offsets to zero")
    base={}
    for f in range(sc.frame_start,sc.frame_end+1):
        sc.frame_set(f)
        base[f]=bone.location.copy()
    for (a,x),(b,y) in zip(beats,beats[1:]):
        for f in range(a,b):
            u=(f-a)/(b-a)
            base[f]+=Vector(x).lerp(Vector(y),u*u*(3-2*u))
    for f,pos in base.items():
        bone.location=pos
        bone.keyframe_insert('location',frame=f)

def bend_straw(sc,cup,tip,lip,keys,base=.149):
    """Join a flexible drinking tube to a point on the posed face."""
    for f,weight in keys:
        sc.frame_set(f)
        origin=Vector((0,-.061*weight,base))
        end=Vector((0,0,.30)).lerp(cup.matrix_world.inverted()@lip(),weight)
        end.y-=.076*4*weight*(1-weight)
        delta=end-origin
        tip.location=origin
        tip.rotation_mode='QUATERNION'
        tip.rotation_quaternion=delta.to_track_quat('Z','Y')
        tip.scale.z=delta.length/.151
        for path in ('location','rotation_quaternion','scale'): tip.keyframe_insert(path,frame=f)

def pin_tube_base(sc,tube,first,last,at=(0,0,.149)):
    """Anchor a striped flexible tube at the lid using local-space shape offsets."""
    import bmesh
    curves=[]
    for part in tube.children:
        if part.type!='MESH': continue
        mesh=part.data
        bm=bmesh.new()
        bm.from_mesh(mesh)
        long=[e for e in bm.edges if e.calc_length()>.1]
        if long:
            bmesh.ops.subdivide_edges(bm,edges=long,cuts=23)
            bm.to_mesh(mesh)
        bm.free()
        part.shape_key_add(name='Rest')
        for axis in range(3):
            shape=part.shape_key_add(name='Bend'+str(axis))
            shape.slider_min=-1.
            for v in shape.data:
                t=min(1.,max(0.,(v.co.z+part.location.z)/.071))
                v.co[axis]+=.20*(1-t*t*(3-2*t))
            curves.append((shape,axis))
    for frame in range(first,last+1):
        sc.frame_set(frame)
        shift=tube.matrix_basis.inverted()@Vector(at)
        for shape,axis in curves:
            shape.value=shift[axis]/.2
            shape.keyframe_insert('value',frame=frame)
