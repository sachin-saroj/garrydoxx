"""
GarryDox Video #22 v2 (RicksClips Parity Rebuild) — The Doorway Effect.
Fixes every flaw from v1:
  - 30fps (clean EEVEE 24-sample denoised look, zero grain, 2x faster)
  - 3 pre-dressed rich sets (Apartment Kitchen+Doorway+Bedroom, University Lab, Brain Clerk Office)
  - Zero cylinder-pins (real articulated mini-Chintus on lab tracks)
  - Zero empty wall frames, open 3/4 front-facing Hook at 0.0s with real open fridge + bottle
  - Continuous traveling camera + idle breathing + KICKs (`still_pct <= 15%`, `hard_cuts <= 4`)

Usage:
  blender -b -P build_doorway_v2.py -- --stills
  blender -b -P build_doorway_v2.py -- --final
"""
import math
import os
import sys
import bpy
from mathutils import Vector

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
SHORT_DIR = os.path.dirname(THIS_DIR)
REPO_ROOT = os.path.abspath(os.path.join(SHORT_DIR, "..", ".."))
TOOLS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "tools")
ASSETS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "assets")
CREPE_DIR = os.path.join(ASSETS_DIR, "textures", "crepe_satin")
FACES_DIR = os.path.join(SHORT_DIR, "work", "faces")

sys.path.insert(0, TOOLS_DIR)

from blender_studio import (
    ensure_faces,
    build_chintu_v2,
    build_garry_capybara_v2,
    make_std_mat,
    add_box,
    setup_eevee_scene,
    add_light,
    set_fcurve_interp,
    pose_key,
    key_root,
    animate_walk_cycle,
    setup_multi_face_swaps,
    cam_key,
    add_idle_life,
    add_camera_kicks_and_drift,
    build_apartment_set,
    build_lab_diorama_set,
    build_brain_clerk_office,
    build_water_bottle,
    build_thought_bulb,
)

FPS = 30
TOTAL_FRAMES = 1140  # 38.0s @ 30fps (matches mix.wav 37.98s)


def _walk_world(rig, f_start, f_end, p_start, p_end, rot_z_deg, step_len=0.40, stride_frames=12):
    """Move rig root smoothly from p_start to p_end while running matching gait pose keys."""
    r = rig["root"]
    dist = math.hypot(p_end[0] - p_start[0], p_end[1] - p_start[1])
    r.location = p_start
    r.rotation_euler = (0, 0, math.radians(rot_z_deg))
    r.keyframe_insert("location", frame=f_start)
    r.keyframe_insert("rotation_euler", frame=f_start)
    r.location = p_end
    r.rotation_euler = (0, 0, math.radians(rot_z_deg))
    r.keyframe_insert("location", frame=f_end)
    r.keyframe_insert("rotation_euler", frame=f_end)
    if r.animation_data and r.animation_data.action:
        set_fcurve_interp(r.animation_data.action, "LINEAR")

    # Local Y leg/arm cycle without shifting Pelvis linearly (root handles world travel)
    animate_walk_cycle(rig, f_start, f_end, y_travel=0.0, step_len=step_len, step_h=0.10, stride_frames=stride_frames)


def _key_vis(obj, frame, visible=True):
    targets = [obj] + list(obj.children_recursive)
    for ob in targets:
        ob.hide_render = not visible
        ob.hide_viewport = not visible
        ob.keyframe_insert("hide_render", frame=frame)
        ob.keyframe_insert("hide_viewport", frame=frame)


def build_scene():
    if ensure_faces is not None:
        ensure_faces(FACES_DIR)
    scene = setup_eevee_scene(
        fps=FPS,
        total_frames=TOTAL_FRAMES,
        taa_samples=24,
        motion_blur=True,
        exposure=-0.12,
        sat_boost=1.28,
        warm_lift=(1.06, 1.00, 0.92),
        world_hex="#a68a74",
        world_energy=0.60,
    )

    # ------------------------------------------------------------------
    # 1. Build 3 Rich Reusable Sets (Apartment @ x=0, Lab @ x=18, Brain @ x=36)
    # ------------------------------------------------------------------
    build_apartment_set(scene, ASSETS_DIR, origin=(0.0, 0.0, 0.0))
    build_lab_diorama_set(scene, ASSETS_DIR, origin=(18.0, 0.0, 0.0))
    brain_refs = build_brain_clerk_office(scene, ASSETS_DIR, origin=(36.0, 0.0, 0.0))

    # Selective Shadow Pool: strictly 3 shadow-casting key lights total (1 per zone)!
    # Zone 1: Apartment (warm golden window key + soft cyan fridge accent + warm bedroom pool)
    add_light(scene, "Apt_SunKey", "AREA", (-2.2, -1.8, 2.7), (0.3, -1.5, 0.8), energy=195, size=2.4, col="#ffdba8", cast_shadow=True)
    add_light(scene, "Apt_KitFill", "AREA", (1.4, -2.6, 2.2), (0.2, -1.6, 1.1), energy=95, size=1.8, col="#9ed6f5", cast_shadow=False)
    add_light(scene, "Apt_BedFill", "AREA", (0.5, 2.6, 2.6), (0.0, 1.4, 0.9), energy=130, size=2.4, col="#ffcf96", cast_shadow=False)
    add_light(scene, "Apt_DoorRim", "SPOT", (0.0, -0.8, 2.6), (0.0, 0.2, 1.1), energy=105, col="#ffc87a", cast_shadow=False, spot_deg=65)

    # Zone 2: University Lab (x = 18)
    add_light(scene, "Lab_SunKey", "AREA", (16.2, -2.4, 2.9), (18.0, 0.0, 1.0), energy=205, size=2.6, col="#ffdfad", cast_shadow=True)
    add_light(scene, "Lab_CoolFill", "AREA", (20.4, -2.0, 2.4), (18.0, 0.2, 1.1), energy=105, size=2.4, col="#9ec7f5", cast_shadow=False)

    # Zone 3: Brain Clerk Office (x = 36)
    add_light(scene, "Brain_Key", "AREA", (37.6, -2.2, 2.8), (36.0, 0.0, 1.0), energy=190, size=2.2, col="#ffd499", cast_shadow=True)
    add_light(scene, "Brain_NeonFill", "AREA", (34.2, 0.5, 2.4), (36.0, 0.2, 1.2), energy=115, size=2.4, col="#78c4f0", cast_shadow=False)

    # ------------------------------------------------------------------
    # 2. Characters + Hero Props
    # ------------------------------------------------------------------
    chintu = build_chintu_v2(
        scene, "Chintu", shirt_hex="#248985", hat_style="swept",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )
    garry = build_garry_capybara_v2(
        scene, "Garry", shirt_hex="#1c5c59", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, role="casual",
    )
    garry_clerk = build_garry_capybara_v2(
        scene, "GarryClerk", shirt_hex="#263859", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, role="clerk",
    )

    # Water Bottle locked directly to Chintu's right forearm grip!
    bottle = build_water_bottle(scene, "Chintu_Bottle")
    c_bot = bottle.constraints.new("COPY_LOCATION")
    c_bot.target = chintu["arm"]
    c_bot.subtarget = "FArm.R"
    c_bot.head_tail = 1.0

    # Floating Lightbulb above Chintu (Bedroom & Reload moments)
    chintu_bulb = build_thought_bulb(scene, "Chintu_Bulb", loc=(0.0, 0.0, 1.92))
    chintu_bulb.parent = chintu["root"]
    _key_vis(chintu_bulb, 0, False)

    # Real Articulated Mini-Chintu Rigs on Lab Diorama Tracks (NO cylinder pins!)
    mini_a = build_chintu_v2(scene, "MiniA", shirt_hex="#22b573", hat_style="swept", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR)
    mini_a["root"].scale = (0.24, 0.24, 0.24)
    mini_b = build_chintu_v2(scene, "MiniB", shirt_hex="#eb5757", hat_style="cap", hat_col="#c93b2b", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR)
    mini_b["root"].scale = (0.24, 0.24, 0.24)

    bulb_a = build_thought_bulb(scene, "BulbA", loc=(0, 0, 2.10))
    bulb_a.parent = mini_a["root"]; bulb_a.scale = (1.6, 1.6, 1.6)
    bulb_b = build_thought_bulb(scene, "BulbB", loc=(0, 0, 2.10))
    bulb_b.parent = mini_b["root"]; bulb_b.scale = (1.6, 1.6, 1.6)

    # 3D Title Crash ("THE DOORWAY EFFECT!") at Apartment Doorway Threshold
    title_grp = bpy.data.objects.new("TitleReveal", None)
    scene.collection.objects.link(title_grp)
    title_grp.location = (0.0, -0.35, 1.95)
    t_gold = make_std_mat("Title_Gold", "#ffd447", rough=0.25, metal=0.45, emit=1.6)
    t_coral = make_std_mat("Title_Coral", "#ff6b6b", rough=0.25, emit=1.4)
    for txt, z_off, sz, mat in [
        ("THE DOORWAY", 0.20, 0.16, t_gold),
        ("EFFECT!", 0.0, 0.19, t_coral),
    ]:
        bpy.ops.object.text_add(location=(0.0, 0.0, z_off), rotation=(math.radians(90), 0, 0))
        to = bpy.context.active_object
        to.data.body = txt; to.data.align_x = "CENTER"; to.data.extrude = 0.025; to.data.size = sz
        to.data.materials.append(mat); to.parent = title_grp
    _key_vis(title_grp, 0, False)

    # Holographic glowing blue threshold ring for Reload beat (29.2s-34.5s)
    reload_ring_m = make_std_mat("Reload_RingM", "#3be8ff", rough=0.15, emit=3.2)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.82, minor_radius=0.032, location=(0.0, 0.0, 0.04))
    reload_ring = bpy.context.active_object; reload_ring.name = "Reload_Ring"
    reload_ring.data.materials.append(reload_ring_m)
    _key_vis(reload_ring, 0, False)

    # ------------------------------------------------------------------
    # 3. Beat-Synced Blocking & Acting (0..1139 frames @ 30fps)
    # ------------------------------------------------------------------

    # --- BEAT 1 (f 0..117 | 0.0-3.9s): Kitchen Fridge Hook (OPEN 3/4 FACE + OPEN FRIDGE + KITCHEN COUNTERS!) ---
    key_root(chintu, 0, (-0.05, -2.05, 0.0), 10.0, "BEZIER")
    pose_key(chintu, 0, pelvis_loc=(0, 0, 0), head_rot=(4, -4, 0),
             handL=(-0.22, -0.14, 0.16), handR=(0.14, -0.32, 0.30))
    add_idle_life(
        chintu, 0, 114, step=14, bob_amp=0.015, sway_deg=3.0, hand_drift=0.022,
        base_head=(4, -4, 0), base_handL=(-0.22, -0.14, 0.16), base_handR=(0.14, -0.32, 0.30),
    )

    # Garry initially waiting near Bedroom doorway (visible in background/later beat)
    key_root(garry, 0, (-1.10, 1.45, 0.0), -18.0, "CONSTANT")
    add_idle_life(garry, 0, 254, step=18, bob_amp=0.012, base_handL=(-0.05, -0.04, 0.0), base_handR=(0.05, -0.04, 0.0))

    # --- BEAT 2 (f 117..255 | 3.9-8.5s): Turns & Walks Back Through Doorway into Bedroom -> DING! ---
    key_root(chintu, 117, (-0.05, -2.05, 0.0), 10.0, "BEZIER")
    _walk_world(chintu, 126, 210, (-0.05, -2.05, 0.0), (0.0, 1.15, 0.0), rot_z_deg=165.0, stride_frames=12)
    # Turn smoothly toward camera in Bedroom at DING (f 220 = 7.35s)
    key_root(chintu, 210, (0.0, 1.15, 0.0), 165.0, "BEZIER")
    key_root(chintu, 224, (0.0, 1.15, 0.0), 15.0, "BEZIER")
    _key_vis(chintu_bulb, 218, True)
    chintu_bulb.scale = (0.1, 0.1, 0.1); chintu_bulb.keyframe_insert("scale", frame=218)
    chintu_bulb.scale = (1.15, 1.15, 1.15); chintu_bulb.keyframe_insert("scale", frame=226)
    chintu_bulb.scale = (1.0, 1.0, 1.0); chintu_bulb.keyframe_insert("scale", frame=232)
    add_idle_life(
        chintu, 224, 255, step=10, bob_amp=0.018, sway_deg=3.0,
        base_head=(-6, 4, 0), base_handL=(-0.18, -0.22, 0.34), base_handR=(0.18, -0.28, 0.36),
    )
    _key_vis(chintu_bulb, 255, False)

    # --- BEAT 3 (f 255..552 | 8.5-18.4s): University Lab Diorama (x = 18.0) ---
    # Garry Professor stands behind lab table at (18.0, 0.65, 0.0) facing camera (-Y)
    key_root(garry, 255, (18.0, 0.65, 0.0), 8.0, "CONSTANT")
    add_idle_life(
        garry, 255, 552, step=14, bob_amp=0.014, sway_deg=2.2, hand_drift=0.025,
        base_head=(8, -4, 0), base_handL=(-0.22, -0.22, 0.24), base_handR=(0.22, -0.22, 0.24),
    )

    # Mini-Chintus walk along Track B FRONT (y = -0.34, passes doorway at x = 18.05) & Track A BACK (y = -0.02)
    # Facing +X -> rot_z_deg = 90.0 (since -Y rotated +90 around Z points +X!)
    _walk_world(mini_b, 290, 520, (17.52, -0.34, 0.85), (18.48, -0.34, 0.85), rot_z_deg=90.0, step_len=0.35, stride_frames=14)
    _walk_world(mini_a, 290, 520, (17.52, -0.02, 0.85), (18.48, -0.02, 0.85), rot_z_deg=90.0, step_len=0.35, stride_frames=14)
    # Mini-A keeps lightbulb; Mini-B crosses doorway around f=430 -> lightbulb pops OFF at f=445!
    _key_vis(bulb_a, 255, True)
    _key_vis(bulb_b, 255, True)
    bulb_b.scale = (1.6, 1.6, 1.6); bulb_b.keyframe_insert("scale", frame=438)
    bulb_b.scale = (0.01, 0.01, 0.01); bulb_b.keyframe_insert("scale", frame=448)
    _key_vis(bulb_b, 450, False)

    # --- BEAT 4 (f 552..612 | 18.4-20.4s): "THE DOORWAY EFFECT!" Title Crash at Apartment Doorway ---
    key_root(chintu, 552, (0.48, 0.20, 0.0), -18.0, "CONSTANT")
    add_idle_life(
        chintu, 552, 612, step=10, bob_amp=0.020,
        base_head=(-8, 6, 0), base_handL=(-0.24, -0.26, 0.34), base_handR=(0.22, -0.26, 0.34),
    )
    _key_vis(title_grp, 555, True)
    title_grp.location = (0.0, -0.35, 2.75); title_grp.keyframe_insert("location", frame=555)
    title_grp.location = (0.0, -0.35, 1.98); title_grp.keyframe_insert("location", frame=568)
    title_grp.location = (0.0, -0.35, 2.02); title_grp.keyframe_insert("location", frame=576)
    _key_vis(title_grp, 612, False)

    # --- BEAT 5 (f 612..876 | 20.4-29.2s): Inside-Skull Brain Clerk Room (x = 36.0) ---
    key_root(garry_clerk, 612, (36.0, 0.55, 0.0), 6.0, "CONSTANT")
    add_idle_life(
        garry_clerk, 612, 740, step=14, bob_amp=0.014,
        base_head=(5, -5, 0), base_handL=(-0.18, -0.24, 0.24), base_handR=(0.24, -0.28, 0.34),
    )
    # Stamp slam on f 750..780 ("FILE CLOSED!")
    stamp = brain_refs["stamp"]
    stamp.location = (36.26, -0.28, 0.805); stamp.keyframe_insert("location", frame=730)
    stamp.location = (35.96, -0.22, 1.12);  stamp.keyframe_insert("location", frame=746)
    stamp.location = (35.96, -0.22, 0.815); stamp.keyframe_insert("location", frame=756)
    pose_key(garry_clerk, 746, spine_rot=(-8, 0, 0), handR=(0.04, -0.45, 0.42))
    pose_key(garry_clerk, 756, pelvis_loc=(0, 0, -0.04), spine_rot=(12, 0, 0), handR=(0.04, -0.45, 0.20))

    # Drawer slam shut f 785..835
    drawer = brain_refs["drawer"]
    drawer.location = (34.72, -0.18, 0.96); drawer.keyframe_insert("location", frame=780)
    drawer.location = (34.72,  0.22, 0.96); drawer.keyframe_insert("location", frame=812)
    key_root(garry_clerk, 775, (36.0, 0.55, 0.0), 6.0, "BEZIER")
    key_root(garry_clerk, 800, (35.65, 0.45, 0.0), 42.0, "BEZIER")
    add_idle_life(
        garry_clerk, 805, 876, step=14, bob_amp=0.015,
        base_head=(2, 8, 0), base_handL=(-0.22, -0.32, 0.30), base_handR=(0.18, -0.26, 0.28),
    )

    # --- BEAT 6 (f 876..1139 | 29.2-38.0s): Concrete Hack & Infinite Loop Back to Kitchen Fridge ---
    key_root(chintu, 876, (0.42, 0.55, 0.0), 8.0, "CONSTANT")
    key_root(garry,  876, (-0.48, 0.55, 0.0), -18.0, "CONSTANT")
    # Chintu attempts facepalm at f 895 -> Garry stops him & nudges him back across doorway (y = 0.55 -> -0.75)!
    pose_key(chintu, 895, head_rot=(12, 0, 0), handR=(0.08, -0.24, 0.72))
    pose_key(chintu, 930, head_rot=(-4, -8, 0), handR=(0.16, -0.26, 0.28))
    _key_vis(reload_ring, 950, True)
    reload_ring.scale = (0.2, 0.2, 1.0); reload_ring.keyframe_insert("scale", frame=950)
    reload_ring.scale = (1.1, 1.1, 1.0); reload_ring.keyframe_insert("scale", frame=990)

    _walk_world(chintu, 945, 1020, (0.38, 0.55, 0.0), (0.25, -0.75, 0.0), rot_z_deg=12.0, stride_frames=12)
    _key_vis(chintu_bulb, 1005, True)
    chintu_bulb.scale = (1.1, 1.1, 1.1); chintu_bulb.keyframe_insert("scale", frame=1015)

    # Walk cheerfully back to Fridge Hook pose (matches Frame 0!)
    _walk_world(chintu, 1030, 1110, (0.25, -0.75, 0.0), (-0.05, -2.05, 0.0), rot_z_deg=10.0, stride_frames=12)
    _key_vis(chintu_bulb, 1095, False)
    _key_vis(reload_ring, 1060, False)
    add_idle_life(
        chintu, 1110, 1139, step=10, bob_amp=0.015,
        base_head=(4, -4, 0), base_handL=(-0.22, -0.14, 0.16), base_handR=(0.14, -0.32, 0.30),
    )
    # Garry walks clearly separated on the LEFT & deadpan-points at Chintu
    _walk_world(garry, 975, 1095, (-0.48, 0.55, 0.0), (-0.88, -1.35, 0.0), rot_z_deg=-25.0, stride_frames=14)
    pose_key(garry, 1110, handR=(0.24, -0.36, 0.44))
    pose_key(garry, 1139, handR=(0.24, -0.36, 0.44))

    # ------------------------------------------------------------------
    # 4. Multi-Face Expression Swaps (Synced to Spoken Beats!)
    # ------------------------------------------------------------------
    setup_multi_face_swaps(FACES_DIR, [
        (chintu, [
            (0,    "hypnotized_talk"),
            (24,   "sweat_talk1"),
            (55,   "sweat_panic"),
            (92,   "sweat_talk2"),
            (130,  "curious_gaze"),
            (180,  "blink"),
            (185,  "curious_gaze"),
            (220,  "bg_happy"),
            (230,  "happy_talk1"),
            (552,  "shock"),
            (876,  "sweat_panic"),
            (945,  "curious_gaze"),
            (1005, "bg_happy"),
            (1055, "blink"),
            (1060, "bg_happy"),
            (1120, "hypnotized"),
        ]),
        (garry, [
            (0,    "garry_deadpan"),
            (265,  "garry_talk1"),
            (320,  "garry_smirk"),
            (380,  "garry_talk2"),
            (445,  "garry_shock"),
            (470,  "garry_deadpan"),
            (890,  "garry_smirk"),
            (960,  "garry_talk1"),
            (1080, "garry_deadpan"),
        ]),
        (garry_clerk, [
            (612, "garry_deadpan"),
            (670, "garry_talk1"),
            (748, "garry_smirk"),
            (805, "garry_talk2"),
            (850, "garry_deadpan"),
        ]),
        (mini_a, [(255, "bg_happy")]),
        (mini_b, [(255, "curious_gaze"), (445, "shock")]),
    ])

    # ------------------------------------------------------------------
    # 5. Continuous RicksClips Traveling Camera (`<= 4` cuts, `still_pct <= 15%`)
    # ------------------------------------------------------------------
    cam_t = bpy.data.objects.new("CamTarget", None)
    scene.collection.objects.link(cam_t)
    cam_d = bpy.data.cameras.new("MainCam")
    cam_d.clip_start = 0.05; cam_d.clip_end = 120.0
    cam_d.dof.use_dof = True; cam_d.dof.focus_object = cam_t; cam_d.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("MainCam", cam_d)
    scene.collection.objects.link(cam)
    trk = cam.constraints.new("TRACK_TO")
    trk.target = cam_t; trk.track_axis = "TRACK_NEGATIVE_Z"; trk.up_axis = "UP_Y"
    scene.camera = cam

    # Continuous Apartment Segment (f 0..254): Rich Kitchen Fridge Hook -> Pull-Back Through Doorway -> Cozy Bedroom DING!
    cam_key(cam, cam_t, cam_d, 0,   (-0.42, -3.65, 1.38), (0.15, -1.75, 1.24), lens=32.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 48,  (-0.28, -3.35, 1.40), (0.10, -1.80, 1.26), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 114, (-0.55, -3.50, 1.36), (0.05, -1.65, 1.20), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 165, (-0.58, -1.65, 1.34), (0.00, -0.25, 1.18), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 215, (-0.72, -0.55, 1.36), (-0.10, 1.35, 1.24), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 254, (-0.65, -0.35, 1.40), (-0.10, 1.35, 1.34), lens=32.0, interp="BEZIER")

    # Lab Diorama Segment (f 255..551): Shows Garry Professor + Diorama + Track B Front Doorway
    cam_key(cam, cam_t, cam_d, 255, (17.15, -2.65, 1.56), (18.00,  0.20, 1.25), lens=28.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 340, (18.65, -2.45, 1.54), (18.00,  0.15, 1.24), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 435, (18.22, -1.35, 1.30), (18.05, -0.34, 1.02), lens=42.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 505, (17.85, -1.25, 1.26), (18.05, -0.34, 1.00), lens=44.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 551, (17.55, -2.05, 1.44), (18.00,  0.20, 1.22), lens=34.0, interp="BEZIER")

    # Doorway Title Reveal (f 552..611): Wide enough to show full "THE DOORWAY EFFECT!" + Chintu
    cam_key(cam, cam_t, cam_d, 552, (-0.50, -2.85, 1.22), (0.12,  0.00, 1.42), lens=28.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 580, (-0.30, -2.55, 1.30), (0.10, -0.10, 1.46), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 611, (-0.22, -2.35, 1.36), (0.08, -0.15, 1.48), lens=32.0, interp="BEZIER")

    # Brain Clerk Office (f 612..875): Orbit -> Stamp Slam ECU -> Cabinet Slam
    cam_key(cam, cam_t, cam_d, 612, (36.85, -2.15, 1.48), (36.00,  0.25, 1.28), lens=32.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 700, (35.35, -1.85, 1.44), (36.00,  0.15, 1.20), lens=36.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 756, (36.18, -1.18, 1.26), (35.96, -0.18, 0.96), lens=44.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 815, (35.65, -1.55, 1.32), (35.15,  0.25, 1.05), lens=38.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 875, (36.20, -2.05, 1.46), (35.95,  0.40, 1.35), lens=34.0, interp="BEZIER")

    # Concrete Hack & Seamless Loop Wrap Back to Kitchen Fridge (f 876..1139)
    cam_key(cam, cam_t, cam_d, 876,  (-0.55, -1.85, 1.34), (-0.15,  0.50, 1.22), lens=28.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 960,  (-0.85, -2.25, 1.36), (-0.20, -0.20, 1.18), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1025, (-0.75, -2.95, 1.36), (-0.15, -1.10, 1.22), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1139, (-0.42, -3.65, 1.38), (0.15, -1.75, 1.24), lens=32.0, interp="BEZIER")

    # Inject continuous handheld Steadicam life + crisp KICK impacts on twist/stamp beats!
    add_camera_kicks_and_drift(
        cam, cam_t, 0, TOTAL_FRAMES - 1,
        kick_frames=(220, 445, 568, 756, 812, 1005),
        step=12, drift_xy=0.036, drift_z=0.020,
    )
    return scene


def render_stills(scene, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.eevee.taa_render_samples = 16
    sample_frames = [0, 30, 150, 226, 330, 440, 575, 680, 758, 920, 1015, 1135]
    for f in sample_frames:
        scene.frame_set(f)
        scene.render.filepath = os.path.join(out_dir, f"still_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("Rendered still", f)


def render_animation(scene, frames_dir, width=1080, height=1920, samples=24):
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.eevee.taa_render_samples = samples
    scene.render.image_settings.file_format = "PNG"
    for f in range(TOTAL_FRAMES):
        fp = os.path.join(frames_dir, f"f{f:04d}.png")
        scene.frame_set(f)
        scene.render.filepath = fp
        bpy.ops.render.render(write_still=True)
        if f % 120 == 0:
            print(f"Rendered {f}/{TOTAL_FRAMES}")


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = build_scene()
    if "--stills" in argv:
        render_stills(sc, os.path.join(SHORT_DIR, "stills_v2"))
    elif "--preview" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames_v2_prev"), width=540, height=960, samples=12)
    elif "--final" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames_v2"), width=1080, height=1920, samples=16)
    else:
        render_stills(sc, os.path.join(SHORT_DIR, "stills_v2"))
