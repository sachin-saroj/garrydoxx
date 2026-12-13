"""Object-relative hand animation for the studio IK rigs."""
import bpy


def hold_prop(scene, rig, side, prop, offset, *, reach, touch, release, clear):
    """Follow a local grip point from contact to release, blending at both ends."""
    if not reach < touch <= release < clear:
        raise ValueError("Expected reach < touch <= release < clear")
    hand = rig["pb"]["IK_Hand." + side]
    marker = bpy.data.objects.new(prop.name + " grip", None)
    scene.collection.objects.link(marker)
    marker.parent = prop
    marker.location = offset
    marker.empty_display_size = 0.015
    constraint = hand.constraints.new("COPY_LOCATION")
    constraint.target = marker
    constraint.owner_space = constraint.target_space = "WORLD"
    for frame, value in [(reach, 0), (touch, 1), (release, 1), (clear, 0)]:
        constraint.influence = value
        constraint.keyframe_insert("influence", frame=frame)
    return marker

def check_contact(scene, rig, side, marker, first, last, tolerance=.008):
    """Check the evaluated arm endpoint, not just its IK target, on every contact frame."""
    from bpy_extras.object_utils import world_to_camera_view
    before = scene.frame_current
    arm = rig["arm"]
    worst = 0.0
    try:
        for frame in range(first, last + 1):
            scene.frame_set(frame)
            wrist = arm.matrix_world @ arm.pose.bones["FArm." + side].tail
            target = marker.matrix_world.translation
            gap = (wrist - target).length
            worst = max(worst, gap)
            point = world_to_camera_view(scene, scene.camera, target)
            if gap > tolerance:
                raise ValueError(f"{marker.name} unreachable at {frame}: {gap:.4f} m")
            if point.z <= 0 or not (0 < point.x < 1 and 0 < point.y < 1):
                raise ValueError(f"{marker.name} is outside the camera at frame {frame}")
    finally:
        scene.frame_set(before)
    return worst


def lift_and_return(scene, rig, side, prop, offset, path, *, reach, touch, release, clear):
    """Animate an unparented prop with a stationary pickup and landing before release.

    Supply (frame,x,y,z) keys in world metres, including rest keys at both ends.
    The origin is the support point. Validate contact after camera and body animation.
    """
    keys = list(path)
    if len(keys) < 5 or any(a[0] >= b[0] for a,b in zip(keys, keys[1:])):
        raise ValueError("Supply increasing rest, pickup, lift, landing and rest keys")
    if side not in ("L","R") or prop.parent or prop.constraints:
        raise ValueError("Use an independent prop and a valid hand")
    if not (keys[0][0] <= reach < touch <= keys[1][0] < keys[-2][0]
            <= release < clear <= keys[-1][0]):
        raise ValueError("Hand contact must cover all prop movement")
    if keys[0][1:] != keys[1][1:] or keys[-2][1:] != keys[-1][1:]:
        raise ValueError("Prop moves before pickup or after landing")
    floor = keys[0][3]
    if any(z < floor for _,x,y,z in keys) or keys[-1][3] != floor:
        raise ValueError("Keep the prop on or above its original support surface")
    for frame,x,y,z in keys:
        prop.location = (x,y,z)
        prop.keyframe_insert("location",frame=frame)
    return hold_prop(scene,rig,side,prop,offset,reach=reach,touch=touch,
                     release=release,clear=clear)
