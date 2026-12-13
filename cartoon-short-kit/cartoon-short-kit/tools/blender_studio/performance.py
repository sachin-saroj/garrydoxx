"""Distance-matched locomotion and staggered attention beats."""
import math
from mathutils import Vector, Matrix
from .anim_utils import pose_key, key_root


def walk_world(rig, f_start, f_end, p_start, p_end, rot_z_deg, step_len=.36,
               stride_frames=12, carry=None, step_height=.075):
    """Place each foot in world space through stance, then swing along a low arc."""
    start, end = Vector(p_start), Vector(p_end)
    duration = f_end-f_start
    scale = rig["root"].scale.x
    if duration < 1 or min(step_len, stride_frames, scale) <= 0:
        raise ValueError("Walk requires positive scale, step length, cadence and time")
    delta = end-start
    if abs(delta.z) > .001:
        raise ValueError("walk_world requires level ground")
    travel = Matrix.Rotation(math.radians(-rot_z_deg),3,'Z') @ delta / scale
    distance = travel.length
    if distance < .0001:
        key_root(rig,f_start,start,rot_z_deg)
        key_root(rig,f_end,end,rot_z_deg)
        return
    steps = max(2, round(duration/stride_frames), math.ceil(distance/min(step_len,.32))+1)
    if steps*2 > duration:
        raise ValueError("Walk is too fast for a planted stride. Allow more frames.")
    stride = travel/(steps-1)
    key_root(rig,f_start,start,rot_z_deg,"LINEAR")
    key_root(rig,f_end,end,rot_z_deg,"CONSTANT")
    feet = [Vector((0,0,0)),Vector((0,0,0))]
    for k in range(steps):
        a,b = round(duration*k/steps),round(duration*(k+1)/steps)
        swing = k%2
        landing = stride*min(k+1,steps-1)
        for t in range(a,b+1):
            u=(t-a)/(b-a)
            mix=u*u*(3-2*u)
            arc=math.sin(math.pi*u)**2
            local=[foot-travel*(t/duration) for foot in feet]
            local[swing]=feet[swing].lerp(landing,mix)-travel*(t/duration)
            local[swing].z=step_height*arc
            reach=max(v.xy.length for v in local)
            sag=.018+.574-math.sqrt(max(.01,.574**2-reach**2))
            sway=(1 if swing==0 else -1)*arc
            hands=[(-.025,-.09-local[0].y*.45,.045),(.025,-.09-local[1].y*.45,.045)]
            for side,offset in (carry or {}).items():
                hands[{"L":0,"R":1}[side]]=offset
            pose_key(rig,f_start+t,pelvis_loc=(.027*sway,0,-sag),
                     pelvis_rot=(0,2*sway,0),spine_rot=(4,-2*sway,0),
                     head_rot=(-2,sway,0),footL=local[0],footR=local[1],
                     handL=hands[0],handR=hands[1])
        feet[swing]=landing


def look_beat(rig, start, focus, settle, angles, follow=.32):
    """Turn from neutral in a gap between idle keys. Shoulders arrive after the head."""
    if not start < focus < settle:
        raise ValueError("Attention keys must increase")
    for name, delay, strength in (("Head",0,1),("Spine",min(3,focus-start-1),follow)):
        bone=rig["pb"][name]
        bone.rotation_mode="XYZ"
        for f, amount in [(start+delay,0),(focus+delay,1),(settle+delay,.68)]:
            bone.rotation_euler=tuple(math.radians(a*amount*strength) for a in angles)
            bone.keyframe_insert("rotation_euler",frame=f)


def seated_pose(rig, first, last, *, seat_height, reach=.27, head=(0,0,0)):
    """Seat the base of the costume on the cushion with both feet below the knees."""
    drop = seat_height - .58
    if not 0 < seat_height < .58:
        raise ValueError("Seat height must be in local rig units below the standing hip")
    for frame in range(first, last+1, 12):
        phase=(frame-first)/24
        pose_key(rig,frame,pelvis_loc=(0,0,drop), spine_rot=(4+math.sin(phase)*2,0,0),
                 head_rot=(head[0]+2*math.sin(phase-.4),head[1],head[2]),
                 footL=(-.035,-reach,0), footR=(.035,-reach+.04,0),
                 handL=(-.03,-.18,.11),handR=(-.05,-.29,.18+.045*math.sin(phase)))

def check_stance(scene, rig, first, last, tolerance=.002):
    """Check evaluated ankles during a level walk, relative to each planted position."""
    arm = rig["arm"]
    before = scene.frame_current
    worst = {}
    try:
        for side in ("L", "R"):
            anchor = None
            errors = []
            for frame in range(first, last+1):
                scene.frame_set(frame)
                target = arm.matrix_world @ arm.pose.bones["IK_Foot."+side].head
                ankle = arm.matrix_world @ arm.pose.bones["Shin."+side].tail
                if frame == first:
                    ground = target.z
                if abs(target.z-ground) > .00001:
                    anchor = None
                elif anchor is None:
                    anchor = target.copy()
                else:
                    errors.append((ankle-anchor).length)
                    if errors[-1] > tolerance:
                        raise ValueError(f"{arm.name} {side} planted ankle drift at {frame}: {errors[-1]:.5f} m")
            if not errors:
                raise ValueError(f"No measurable {side} stance")
            worst[side] = max(errors)
    finally:
        scene.frame_set(before)
    return worst


def startle(rig, cue, side=1):
    """A planted witness reacts, first with the head, then shoulders and open hands."""
    for dt, yaw, lean, compression, hands in [
        (-3, 0, 0, .01, .18), (1, 12, 0, .022, .18),
        (5, 20, 7, .012, .34), (9, 16, 4, .046, .39),
        (17, 12, -3, .018, .27), (29, 9, -5, .025, .23),
        (42, 14, -2, .012, .19), (58, 10, -3, .018, .22)]:
        pose_key(rig, cue+dt, pelvis_loc=(-side*compression*.48,0,-compression),
                 spine_rot=(lean,side*yaw*.26,0),head_rot=(lean*.68,side*yaw,-side*lean),
                 handL=(-hands*.31,-.19,hands),handR=(hands*.28,-.17,hands*.88))
