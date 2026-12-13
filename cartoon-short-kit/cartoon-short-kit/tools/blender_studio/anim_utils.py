"""Animation curve, pose-to-pose gait, camera, face swap & selective EEVEE shadow helpers."""
import os
import math
import bpy
from mathutils import Vector

def _h2l(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    def s2l(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), 1.0)

def setup_eevee_scene(fps=30, total_frames=240, taa_samples=24, motion_blur=True,
                      exposure=-0.04, sat_boost=1.18, warm_lift=(1.03, 1.00, 0.96),
                      world_hex="#8da4bd", world_energy=0.68):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.frame_start = 0
    scene.frame_end = total_frames - 1
    scene.render.use_persistent_data = False
    scene.render.image_settings.file_format = "PNG"

    scene.eevee.taa_render_samples = taa_samples
    scene.eevee.use_shadows = True
    scene.eevee.use_raytracing = False
    scene.render.use_motion_blur = motion_blur
    scene.render.motion_blur_shutter = 0.28
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = exposure

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world; world.use_nodes = True
    wn = world.node_tree.nodes; wl = world.node_tree.links; wn.clear()
    w_out = wn.new("ShaderNodeOutputWorld"); w_bg = wn.new("ShaderNodeBackground")
    w_bg.inputs[0].default_value = _h2l(world_hex); w_bg.inputs[1].default_value = world_energy
    wl.new(w_bg.outputs[0], w_out.inputs[0])

    scene.use_nodes = True
    nt = getattr(scene, "node_tree", None)
    if nt is not None:
        nt.nodes.clear()
        rl = nt.nodes.new("CompositorNodeRLayers")
        # Subtle RicksClips-calibrated warmth + colourfulness punch
        cb = nt.nodes.new("CompositorNodeColorBalance")
        cb.correction_method = "LIFT_GAMMA_GAIN"
        cb.lift = (0.985, 0.992, 1.015)   # cool subtle shadows
        cb.gamma = (1.015, 1.000, 0.975)  # warm midtones (Cr+)
        cb.gain = warm_lift
        hsv = nt.nodes.new("CompositorNodeHueSat")
        hsv.inputs["Saturation"].default_value = sat_boost
        gl = nt.nodes.new("CompositorNodeGlare")
        gl.glare_type = "FOG_GLOW"; gl.quality = "MEDIUM"; gl.threshold = 1.28; gl.size = 6; gl.mix = -0.68
        co = nt.nodes.new("CompositorNodeComposite")
        nt.links.new(rl.outputs["Image"], cb.inputs["Image"])
        nt.links.new(cb.outputs["Image"], hsv.inputs["Image"])
        nt.links.new(hsv.outputs["Image"], gl.inputs["Image"])
        nt.links.new(gl.outputs["Image"], co.inputs["Image"])
    return scene

def add_light(scene, name, ltype, loc, target, energy, size=2.0, col="#fff4e0",
              cast_shadow=False, spot_deg=55):
    """Create light with explicit shadow flag (`keep cast_shadow=True on <= 3 key lights/zone to prevent EEVEE shadow pool overflow!`)."""
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy
    ld.color = _h2l(col)[:3]
    ld.use_shadow = cast_shadow
    if ltype == "AREA":
        ld.size = size
    elif ltype == "SPOT":
        ld.spot_size = math.radians(spot_deg); ld.spot_blend = 0.45
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(lo)
    return lo

def iter_fcurves(action):
    if action is None: return []
    if hasattr(action, "fcurves"): return list(action.fcurves)
    out = []
    for layer in getattr(action, "layers", []):
        for strip in getattr(layer, "strips", []):
            for cb in getattr(strip, "channelbags", []): out.extend(cb.fcurves)
    return out

def set_fcurve_interp(action, mode="BEZIER"):
    for fc in iter_fcurves(action):
        for kf in fc.keyframe_points:
            kf.interpolation = mode
            if mode == "BEZIER":
                kf.handle_left_type = "AUTO_CLAMPED"
                kf.handle_right_type = "AUTO_CLAMPED"

def pose_key(rig, f, pelvis_loc=(0, 0, 0), pelvis_rot=(0, 0, 0),
             spine_rot=(0, 0, 0), head_rot=(0, 0, 0),
             footL=(0, 0, 0), footR=(0, 0, 0),
             handL=(0, 0, 0), handR=(0, 0, 0),
             kneeL=(0, 0, 0), kneeR=(0, 0, 0),
             elbL=(0, 0, 0), elbR=(0, 0, 0)):
    pb = rig["pb"]
    mapping = {
        "Pelvis": (pelvis_loc, pelvis_rot), "Spine": (None, spine_rot), "Head": (None, head_rot),
        "IK_Foot.L": (footL, None), "IK_Foot.R": (footR, None),
        "IK_Hand.L": (handL, None), "IK_Hand.R": (handR, None),
        "Pole_Knee.L": (kneeL, None), "Pole_Knee.R": (kneeR, None),
        "Pole_Elb.L": (elbL, None), "Pole_Elb.R": (elbR, None),
    }
    for bname, (loc, rot) in mapping.items():
        b = pb[bname]; b.rotation_mode = "XYZ"
        if loc is not None: b.location = loc; b.keyframe_insert("location", frame=f)
        if rot is not None:
            b.rotation_euler = tuple(math.radians(a) for a in rot)
            b.keyframe_insert("rotation_euler", frame=f)

def key_root(rig, f, loc, rot_z_deg, mode="CONSTANT"):
    r = rig["root"]
    r.location = loc; r.rotation_euler = (0, 0, math.radians(rot_z_deg))
    r.keyframe_insert("location", frame=f); r.keyframe_insert("rotation_euler", frame=f)
    if r.animation_data and r.animation_data.action:
        for fc in iter_fcurves(r.animation_data.action):
            for kf in fc.keyframe_points:
                if abs(kf.co.x - f) < 0.01: kf.interpolation = mode

def animate_walk_cycle(rig, f_start, f_end, y_travel, step_len=0.44, step_h=0.11,
                       stride_frames=14, carry_heavy=False, custom_handL=None, custom_handR=None):
    half_f = stride_frames // 2
    dist_per_f = y_travel / max(1, f_end - f_start)
    sag_z = -0.045 if carry_heavy else 0.0
    pitch_fw = 7.0 if carry_heavy else 4.0
    arm_h = -0.055 if carry_heavy else 0.0

    f = f_start; phase = 0
    while f <= f_end:
        t_cur = min(f_end, f)
        prog_y = -(t_cur - f_start) * dist_per_f
        sub = phase % 4
        if sub in (0, 2):
            l_off = -step_len * 0.45 * (1 if sub == 0 else -1)
            r_off = -step_len * 0.45 * (-1 if sub == 0 else 1)
            pz = -0.015 + sag_z; l_z, r_z = 0.0, 0.0
            sw_a = 0.16 * (1 if sub == 0 else -1) * (0.28 if carry_heavy else 1.0)
        else:
            l_z = step_h if sub == 3 else 0.0; r_z = step_h if sub == 1 else 0.0
            l_off, r_off = 0.0, 0.0; pz = 0.025 + sag_z; sw_a = 0.0
        yaw_pel = 4.5 * (1 if sub == 0 else -1 if sub == 2 else 0)
        hL = (custom_handL[0], prog_y + custom_handL[1], custom_handL[2]) if custom_handL else (-0.03, prog_y - sw_a, arm_h)
        hR = (custom_handR[0], prog_y + custom_handR[1], custom_handR[2]) if custom_handR else ( 0.03, prog_y + sw_a, arm_h)
        pose_key(
            rig, t_cur, pelvis_loc=(0, prog_y, pz), pelvis_rot=(pitch_fw, yaw_pel, 0),
            spine_rot=(-pitch_fw * 0.4, -yaw_pel * 0.8, 0), head_rot=(2.0, -yaw_pel * 0.3, 0),
            footL=(0.0, prog_y + l_off, l_z), footR=(0.0, prog_y + r_off, r_z),
            handL=hL, handR=hR,
            kneeL=(0.0, prog_y - 0.15, 0.0), kneeR=(0.0, prog_y - 0.15, 0.0),
            elbL=(-0.08, prog_y + 0.12, 0.0), elbR=(0.08, prog_y + 0.12, 0.0),
        )
        if f == f_end: break
        f = min(f_end, f + max(3, half_f // 2))
        phase += 1

def setup_multi_face_swaps(faces_dir, schedules_by_rig):
    """Switch face decals natively via per-expression plane visibility keyframes (`100% EEVEE-safe`)."""
    sc = bpy.context.scene
    for rig, sched in schedules_by_rig:
        beats = sorted([(bf, fn if fn.lower().endswith(".png") else f"{fn}.png") for bf, fn in sched], key=lambda x: x[0])
        base_obj = rig.get("face_obj")
        if base_obj is None:
            continue
        unique_fns = []
        for _, fn in beats:
            if fn not in unique_fns:
                unique_fns.append(fn)

        # Build one dedicated face mesh/material per unique expression (keeps Armature binding intact)
        expr_objs = {}
        for idx, fn in enumerate(unique_fns):
            p = os.path.join(faces_dir, fn)
            if not os.path.isfile(p):
                raise FileNotFoundError(f"Missing expression for {base_obj.name}: {p}")
            if idx == 0:
                ob = base_obj
                mat = rig["face_mat"]
                rig["face_img"].image = bpy.data.images.load(p, check_existing=True)
            else:
                ob = base_obj.copy()
                ob.data = base_obj.data.copy()
                ob.name = f"{base_obj.name}_{fn[:-4]}"
                sc.collection.objects.link(ob)
                mat = rig["face_mat"].copy()
                mat.name = f"{rig['face_mat'].name}_{fn[:-4]}"
                for nd in mat.node_tree.nodes:
                    if nd.type == "TEX_IMAGE":
                        nd.image = bpy.data.images.load(p, check_existing=True)
                ob.data.materials[0] = mat
            expr_objs[fn] = ob

        # Keyframe exact visibility transitions along timeline
        for bi, (bf, active_fn) in enumerate(beats):
            kf_frame = bf
            for fn, ob in expr_objs.items():
                vis = (fn == active_fn)
                ob.hide_render = not vis
                ob.hide_viewport = not vis
                ob.keyframe_insert("hide_render", frame=kf_frame)
                ob.keyframe_insert("hide_viewport", frame=kf_frame)

def cam_key(cam, cam_t, cam_d, f, c_pos, t_pos, lens=40.0, interp="BEZIER"):
    cam.location = c_pos; cam.keyframe_insert("location", frame=f)
    cam_t.location = t_pos; cam_t.keyframe_insert("location", frame=f)
    cam_d.lens = lens; cam_d.keyframe_insert("lens", frame=f)
    for ob in (cam, cam_t, cam_d):
        if ob.animation_data and ob.animation_data.action:
            for fc in iter_fcurves(ob.animation_data.action):
                for kf in fc.keyframe_points:
                    if abs(kf.co.x - f) < 0.01:
                        kf.interpolation = interp
                        if interp == "BEZIER":
                            kf.handle_left_type = "AUTO_CLAMPED"
                            kf.handle_right_type = "AUTO_CLAMPED"

def add_idle_life(rig, f_start, f_end, step=15, bob_amp=0.014, sway_deg=2.4, hand_drift=0.024,
                  base_pelvis=(0, 0, 0), base_head=(0, 0, 0),
                  base_handL=None, base_handR=None, base_footL=(0, 0, 0), base_footR=(0, 0, 0)):
    """Inject continuous organic breathing, head micro-bob, and loose REST hand drift (`kills dead static frames`)."""
    pb = rig["pb"]
    f = f_start
    if step <= 0:
        raise ValueError("Idle key interval must be positive")
    # Reproducible offsets keep an ensemble from breathing in unison.
    phase = sum((i+1)*ord(c) for i,c in enumerate(rig["arm"].name)) % 101 * math.tau / 101
    idx = 0
    while f <= f_end:
        t = min(f_end, f)
        ph = phase + idx * 1.15
        bob = math.sin(ph) * bob_amp
        if base_pelvis[2] == 0:
            bob = (bob - abs(bob_amp)) * .5
        sway = math.sin(ph * 0.65) * sway_deg
        hbob = math.cos(ph * 0.9) * 2.2
        pel = pb["Pelvis"]; pel.rotation_mode = "XYZ"
        pel.location = (base_pelvis[0] + math.sin(ph * 0.5) * 0.008, base_pelvis[1], base_pelvis[2] + bob)
        pel.rotation_euler = (math.radians(sway * 0.35), math.radians(sway), 0)
        pel.keyframe_insert("location", frame=t); pel.keyframe_insert("rotation_euler", frame=t)

        sp = pb["Spine"]; sp.rotation_mode = "XYZ"
        sp.rotation_euler = (math.radians(math.sin(ph) * 1.6), math.radians(-sway * 0.5), 0)
        sp.keyframe_insert("rotation_euler", frame=t)

        hd = pb["Head"]; hd.rotation_mode = "XYZ"
        hd.rotation_euler = (
            math.radians(base_head[0] + hbob),
            math.radians(base_head[1] + math.sin(ph * 0.45) * 2.5),
            math.radians(base_head[2] + math.cos(ph * 0.55) * 2.8),
        )
        hd.keyframe_insert("rotation_euler", frame=t)

        if base_handL is not None:
            hl = pb["IK_Hand.L"]
            hl.location = (base_handL[0], base_handL[1] + math.sin(ph) * hand_drift * 0.5, base_handL[2] + math.cos(ph) * hand_drift)
            hl.keyframe_insert("location", frame=t)
        if base_handR is not None:
            hr = pb["IK_Hand.R"]
            hr.location = (base_handR[0], base_handR[1] - math.sin(ph) * hand_drift * 0.5, base_handR[2] - math.cos(ph) * hand_drift)
            hr.keyframe_insert("location", frame=t)

        for bname, bval in (("IK_Foot.L", base_footL), ("IK_Foot.R", base_footR)):
            fb = pb[bname]; fb.location = bval; fb.keyframe_insert("location", frame=t)

        if f == f_end: break
        f = min(f_end, f + step)
        idx += 1

def add_camera_kicks_and_drift(cam, cam_t, f_start, f_end, kick_frames=(), step=12, drift_xy=0.032, drift_z=0.018):
    """Apply subtle continuous handheld camera breath + crisp KICK impact shakes (`RicksClips flow`)."""
    # Sample existing curve values before overriding keys
    sc = bpy.context.scene
    sampled = []
    f = f_start
    while f <= f_end:
        t = min(f_end, f)
        sc.frame_set(t)
        sampled.append((t, cam.location.copy(), cam_t.location.copy()))
        if f == f_end: break
        f = min(f_end, f + step)

    for idx, (t, cp, tp) in enumerate(sampled):
        ph = idx * 0.95
        dx = math.sin(ph) * drift_xy
        dy = math.cos(ph * 0.72) * (drift_xy * 0.65)
        dz = math.sin(ph * 1.15) * drift_z
        cam.location = (cp.x + dx, cp.y + dy, cp.z + dz)
        cam_t.location = (tp.x + dx * 0.35, tp.y, tp.z + dz * 0.45)
        cam.keyframe_insert("location", frame=t)
        cam_t.keyframe_insert("location", frame=t)

    for kf_f in kick_frames:
        for off, ax, az in [(0, 0.045, -0.055), (3, -0.035, 0.040), (6, 0.015, -0.018), (9, 0.0, 0.0)]:
            tf = min(f_end, max(f_start, kf_f + off))
            sc.frame_set(tf)
            cp = cam.location.copy(); tp = cam_t.location.copy()
            cam.location = (cp.x + ax, cp.y, cp.z + az)
            cam_t.location = (tp.x + ax * 0.5, tp.y, tp.z + az * 0.5)
            cam.keyframe_insert("location", frame=tf); cam_t.keyframe_insert("location", frame=tf)


