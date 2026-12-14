"""Pole control for forward reaching and smooth ink limb contours."""
import math
from mathutils import Vector
from .anim_utils import iter_fcurves

def align(sc,arm,side,sample,depth=.24,lower=.39):
    # Adjust the actual IK plane; keep the existing wrist end target.
    p='Pole_Elb.'+side
    pole=arm.pose.bones[p]
    for fc in iter_fcurves(arm.animation_data.action):
        if fc.data_path==pole.path_from_id('location'): fc.mute=True
    sign=1 if side=='R' else -1
    pole.location=(sign*(-.34),depth-.35,-lower)
    upper=arm.pose.bones['UArm.'+side]
    lowerbone=arm.pose.bones['FArm.'+side]
    con=next(c for c in lowerbone.constraints if c.type=='IK')
    sc.frame_set(sample)
    def plane():
        axis=(lowerbone.tail-upper.head).normalized()
        cur=upper.tail-upper.head
        goal=pole.head-upper.head
        return math.atan2(axis.dot(cur.cross(goal)),cur.dot(goal)-cur.dot(axis)*goal.dot(axis))
    initial=con.pole_angle
    diff=plane()
    best=(abs(diff),initial)
    for direction in (1,-1):
        con.pole_angle=(initial+direction*diff+math.pi)%(math.pi*2)-math.pi
        sc.frame_set(sample)
        best=min(best,(abs(plane()),con.pole_angle))
    con.pole_angle=best[1]
    sc.frame_set(sample)
    print(arm.name,side,'pole error',math.degrees(best[0]),'elbow',tuple(upper.tail),flush=True)
    for ob in arm.children:
        if '_UArm.'+side in ob.name:
            mod=ob.modifiers.new('Curved joint','SMOOTH')
            mod.factor=.92
            mod.iterations=20
            start=arm.data.bones['UArm.'+side].head_local
            span=arm.data.bones['FArm.'+side].tail_local-start
            group=ob.vertex_groups.new(name='Elbow falloff')
            for v in ob.data.vertices:
                u=(v.co-start).dot(span)/span.length_squared
                group.add([v.index],max(0,min(1,(.35-abs(.50-u))*8)),'REPLACE')
            mod.vertex_group=group.name


def pose_elbow_arc(sc,arm,side,beats):
    """Offset IK around the shoulder-to-wrist axis before baking the grip."""
    con=next(c for c in arm.pose.bones['FArm.'+side].constraints if c.type=='IK')
    base=con.pole_angle
    if not beats or beats[0][1] or beats[-1][1] or any(a[0]>=b[0] for a,b in zip(beats,beats[1:])):
        raise ValueError('Use ordered beats with neutral endpoints')
    vals=[base+math.radians(deg) for _,deg in beats]
    if any(abs(v)>math.pi for v in vals):
        raise ValueError('Arc crosses IK angle boundary')
    for (f,_),v in zip(beats,vals):
        con.pole_angle=v
        con.keyframe_insert('pole_angle',frame=f)
    for fc in iter_fcurves(arm.animation_data.action):
        if fc.data_path==con.path_from_id('pole_angle'):
            for k in fc.keyframe_points:
                k.interpolation='BEZIER'
                k.handle_left_type=k.handle_right_type='AUTO_CLAMPED'
            fc.update()
    sc.frame_set(sc.frame_current)
