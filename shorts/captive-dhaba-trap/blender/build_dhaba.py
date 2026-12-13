"""
GarryDox Video #23 — The Captive Highway Dhaba Trap (`THE CAPTIVE FUNNEL`).
Upgraded v8.2 Blender 5.3 EEVEE production:
  - 30fps, 1127 frames (37.56s exact match to 1.35x paced mix.wav)
  - 3 Rich Pre-Dressed Worlds (2 AM Lit Highway Dhaba + Sleeper Bus + Khaat | Strategy War-Room | Cash Commission Office)
  - Story-Custom Faces (chintu_angry, driver_smug handlebar mustache, owner_greedy)
  - Continuous RicksClips Traveling Camera (`still_pct <= 14%`, `3 hard cuts`, KICK impacts, Infinite Loop -> Frame 0)

Usage:
  blender -b -P build_dhaba.py -- --stills
  blender -b -P build_dhaba.py -- --preview
  blender -b -P build_dhaba.py -- --final
"""
import math
import os
import sys
import bpy

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
SHORT_DIR = os.path.dirname(THIS_DIR)
REPO_ROOT = os.path.abspath(os.path.join(SHORT_DIR, "..", ".."))
TOOLS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "tools")
ASSETS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "assets")
CREPE_DIR = os.path.join(ASSETS_DIR, "textures", "crepe_satin")
FACES_DIR = os.path.join(SHORT_DIR, "work", "faces")

sys.path.insert(0, TOOLS_DIR)
sys.path.insert(0, THIS_DIR)

from blender_studio import (
    build_chintu_v2,
    build_garry_capybara_v2,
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
)
from dhaba_sets import (
    ensure_custom_faces,
    build_paani_bottle,
    build_dhaba_exterior_set,
    build_strategy_room_set,
    build_commission_office_set,
)

FPS = 30
TOTAL_FRAMES = 1127  # 37.56s @ 30fps


def _key_vis(obj, frame, visible=True):
    targets = [obj] + list(obj.children_recursive)
    for ob in targets:
        ob.hide_render = not visible
        ob.hide_viewport = not visible
        ob.keyframe_insert("hide_render", frame=frame)
        ob.keyframe_insert("hide_viewport", frame=frame)


def _walk_world(rig, f_start, f_end, p_start, p_end, rot_z_deg, step_len=0.36, stride_frames=12):
    r = rig["root"]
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
    animate_walk_cycle(rig, f_start, f_end, y_travel=0.0, step_len=step_len, step_h=0.10, stride_frames=stride_frames)


def build_scene():
    ensure_custom_faces(FACES_DIR)
    scene = setup_eevee_scene(
        fps=FPS,
        total_frames=TOTAL_FRAMES,
        taa_samples=24,
        motion_blur=True,
        exposure=-0.05,
        sat_boost=1.32,
        warm_lift=(1.05, 1.00, 0.92),
        world_hex="#3f5780",
        world_energy=0.82,
    )

    # ------------------------------------------------------------------
    # 1. Build 3 Rich Sets (Dhaba @ x=0, Strategy @ x=22, Office @ x=44)
    # ------------------------------------------------------------------
    dhaba_refs = build_dhaba_exterior_set(scene, ASSETS_DIR, origin=(0.0, 0.0, 0.0))
    strat_refs = build_strategy_room_set(scene, ASSETS_DIR, origin=(22.0, 0.0, 0.0))
    comm_refs = build_commission_office_set(scene, ASSETS_DIR, origin=(44.0, 0.0, 0.0))

    # Strictly <= 3 shadow casters across entire scene (1 key light per zone)!
    # Zone 1: Warm Edison Veranda Key + Cool Night Moonlight Rim + Counter & Khaat Fills
    add_light(scene, "Dha_WarmKey", "AREA", (0.2, -2.8, 3.0), (0.0, 0.1, 0.8), energy=265, size=3.6, col="#ffd58f", cast_shadow=True)
    add_light(scene, "Dha_FestoonFill", "AREA", (-1.1, -1.6, 2.3), (-1.1, 0.5, 0.8), energy=145, size=2.6, col="#ffcf78", cast_shadow=False)
    add_light(scene, "Dha_MoonRim", "AREA", (-3.5, 2.2, 4.0), (-1.5, -1.5, 1.0), energy=165, size=3.5, col="#87b2f5", cast_shadow=False)
    add_light(scene, "Dha_FrontFill", "AREA", (0.8, -4.4, 1.9), (0.4, -0.5, 1.1), energy=95, size=2.8, col="#ffe3b5", cast_shadow=False)

    # Zone 2: Strategy War-Room (x = 22)
    add_light(scene, "Str_Key", "AREA", (21.2, -2.5, 2.9), (22.0, 0.0, 0.9), energy=285, size=3.0, col="#ffe0ad", cast_shadow=True)
    add_light(scene, "Str_CyanFill", "AREA", (23.6, -1.8, 2.3), (22.0, 0.1, 1.1), energy=155, size=2.6, col="#85d7f2", cast_shadow=False)

    # Zone 3: Backroom Cash Office (x = 44)
    add_light(scene, "Com_Key", "AREA", (43.2, -2.4, 2.8), (44.0, 0.0, 0.9), energy=280, size=2.8, col="#ffd896", cast_shadow=True)
    add_light(scene, "Com_GreenFill", "AREA", (45.8, -1.6, 2.2), (44.0, 0.1, 1.0), energy=150, size=2.6, col="#8ef0be", cast_shadow=False)

    # ------------------------------------------------------------------
    # 2. Characters + Held Props
    # ------------------------------------------------------------------
    chintu = build_chintu_v2(
        scene, "Chintu", shirt_hex="#248985", hat_style="swept",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=True,
    )
    garry = build_garry_capybara_v2(
        scene, "Garry", shirt_hex="#1c5c59", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, role="casual",
    )
    driver = build_chintu_v2(
        scene, "Driver", shirt_hex="#8f754a", hat_style="cap", hat_col="#233759",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )
    owner = build_chintu_v2(
        scene, "Owner", shirt_hex="#c95a38", hat_style="swept", hat_col="#2e1e18",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )

    # Water Bottle locked to Chintu's right forearm grip (`₹20`)
    bottle = build_paani_bottle(scene, "Chintu_Bottle", scale=1.08)
    cb = bottle.constraints.new("COPY_LOCATION")
    cb.target = chintu["arm"]
    cb.subtarget = "FArm.R"
    cb.head_tail = 1.0
    bottle.rotation_euler = (math.radians(10), math.radians(-12), 0)

    # ------------------------------------------------------------------
    # 3. Choreographed Acting Along 1127 Frames (Synced to Voice Beats!)
    # ------------------------------------------------------------------
    cboard = dhaba_refs["concept_board"]
    _key_vis(cboard, 0, False)
    _key_vis(bottle, 0, True)

    # --- ACT 1 (f 0..555 | 0.00-18.52s): 2 AM Dhaba Hook, Bottle ₹40 vs Driver VIP Khaat, Yell & Garry Twist ---
    key_root(chintu, 0, (0.58, -0.92, 0.0), -18.0, "CONSTANT")
    key_root(garry,  0, (-0.28, -0.78, 0.0), 10.0, "CONSTANT")
    key_root(owner,  0, (1.42, 0.56, 0.0), 8.0, "CONSTANT")
    key_root(driver, 0, (-1.45, 0.68, 0.0), -16.0, "CONSTANT")

    # Driver seated comfortably on woven Khaat (arms outward cleanly — zero jacket clipping!)
    add_idle_life(
        driver, 0, 555, step=14, bob_amp=0.014, sway_deg=2.2,
        base_pelvis=(0, 0.08, -0.14),
        base_head=(-4, -8, 0),
        base_handL=(-0.05, -0.22, 0.14),
        base_handR=(0.04, -0.24, 0.18),
        base_footL=(-0.05, -0.36, 0.14),
        base_footR=(0.05, -0.36, 0.14),
    )

    # Owner behind counter gesturing toward rate board
    add_idle_life(
        owner, 0, 555, step=16, bob_amp=0.012,
        base_head=(2, -8, 0),
        base_handL=(-0.04, -0.18, 0.12),
        base_handR=(0.06, -0.28, 0.24),
    )

    # Chintu f 0..138: Squints confused at bus stop & ₹20 bottle
    add_idle_life(
        chintu, 0, 138, step=12, bob_amp=0.018,
        base_head=(4, -8, 0),
        base_handL=(-0.05, -0.16, 0.12),
        base_handR=(0.06, -0.28, 0.26),
    )
    # f 139..244: Holds bottle up toward counter in disbelief (`20 wali bottle 40 mein!`)
    pose_key(chintu, 155, spine_rot=(-4, -6, 0), head_rot=(-4, -10, 0), handL=(-0.06, -0.18, 0.16), handR=(0.06, -0.34, 0.36))
    add_idle_life(chintu, 165, 244, step=12, bob_amp=0.016, base_head=(-4, -10, 0), base_handL=(-0.06, -0.18, 0.16), base_handR=(0.06, -0.34, 0.36))

    # f 245..372: Chintu turns head left watching Driver get VIP thali!
    add_idle_life(chintu, 245, 372, step=14, bob_amp=0.014, base_head=(2, 24, 0), base_handL=(-0.05, -0.16, 0.12), base_handR=(0.05, -0.26, 0.22))

    # f 373..447: Chintu leans forward FURIOUS ("Bhaiya ye doglapan kyun?!")
    pose_key(chintu, 376, pelvis_loc=(0, 0, -0.02), spine_rot=(14, 0, 0), head_rot=(-6, -6, 0), handL=(-0.08, -0.26, 0.36), handR=(0.08, -0.32, 0.40))
    pose_key(chintu, 405, pelvis_loc=(0, 0, 0.02), spine_rot=(10, 5, 0), head_rot=(-8, -4, 0), handL=(-0.08, -0.28, 0.42), handR=(0.08, -0.34, 0.44))
    pose_key(chintu, 447, pelvis_loc=(0, 0, 0.0), spine_rot=(6, 0, 0), head_rot=(0, 0, 0), handL=(-0.05, -0.18, 0.18), handR=(0.05, -0.24, 0.24))

    # Garry casual idle f 0..447, then authority pose on Twist Drop (f 448..555)!
    add_idle_life(
        garry, 0, 444, step=15, bob_amp=0.012,
        base_head=(2, 10, 0),
        base_handL=(-0.05, -0.16, 0.12),
        base_handR=(0.05, -0.22, 0.18),
    )
    pose_key(garry, 452, spine_rot=(-4, 8, 0), head_rot=(-4, 8, 0), handL=(-0.06, -0.18, 0.16), handR=(0.06, -0.32, 0.34))
    add_idle_life(
        garry, 462, 555, step=12, bob_amp=0.015,
        base_head=(-4, 8, 0),
        base_handL=(-0.06, -0.18, 0.16),
        base_handR=(0.06, -0.32, 0.34),
    )

    # --- ACT 2 (f 556..745 | 18.52-24.86s): Strategy War-Room (`ADS ₹0` Red X + Toy Bus + Steering Wheel) ---
    key_root(garry,  556, (21.12, 0.56, 0.0), -16.0, "CONSTANT")
    key_root(chintu, 556, (22.88, 0.56, 0.0), 18.0, "CONSTANT")
    _key_vis(bottle, 556, False)

    add_idle_life(garry, 556, 745, step=14, bob_amp=0.014, base_head=(6, -10, 0), base_handL=(-0.05, -0.18, 0.16), base_handR=(0.06, -0.28, 0.30))
    add_idle_life(chintu, 556, 745, step=14, bob_amp=0.015, base_head=(8, 12, 0), base_handL=(-0.05, -0.16, 0.14), base_handR=(0.05, -0.18, 0.18))

    # Red X slam on Phone (f 560 -> 600)
    rx = strat_refs["red_x"]
    rx.scale = (0.01, 0.01, 0.01); rx.keyframe_insert("scale", frame=556)
    rx.scale = (1.22, 1.22, 1.22); rx.keyframe_insert("scale", frame=586)
    rx.scale = (1.00, 1.00, 1.00); rx.keyframe_insert("scale", frame=600)

    # Toy Bus rolling from left of track into Mini Dhaba Gate (`x: 21.84 -> 22.58`, f 620..745)
    tbus = strat_refs["toy_bus"]
    tbus.location = (21.84, -0.18, 0.83); tbus.keyframe_insert("location", frame=620)
    tbus.location = (22.24, -0.18, 0.83); tbus.keyframe_insert("location", frame=680)
    tbus.location = (22.56, -0.18, 0.83); tbus.keyframe_insert("location", frame=742)

    # Rotating Giant Steering Wheel (`jinki lagam driver ke haath mein hai`, f 685..745)
    whl = strat_refs["wheel"]
    whl.rotation_euler = (0, 0, 0); whl.keyframe_insert("rotation_euler", frame=675)
    whl.rotation_euler = (0, math.radians(-32), 0); whl.keyframe_insert("rotation_euler", frame=705)
    whl.rotation_euler = (0, math.radians(28), 0); whl.keyframe_insert("rotation_euler", frame=738)

    # 12 Mini Crowd Pawns hopping eagerly around track
    for pi, po in enumerate(strat_refs["pawns"]):
        bx, by, bz = po.location
        for fi in range(620, 746, 12):
            hop = 0.032 if ((fi // 12 + pi) % 2 == 0) else 0.0
            po.location = (bx, by, bz + hop)
            po.keyframe_insert("location", frame=fi)

    # --- ACT 3 (f 746..879 | 24.86-29.34s): Backroom Cash Commission (`Free Food + 10-20% Cash`) ---
    key_root(owner,  746, (43.38, 0.48, 0.0), -18.0, "CONSTANT")
    key_root(driver, 746, (44.62, 0.48, 0.0), 18.0, "CONSTANT")
    add_idle_life(owner, 746, 879, step=12, bob_amp=0.014, base_head=(4, -12, 0), base_handL=(0.04, -0.22, 0.16), base_handR=(-0.10, -0.32, 0.24))
    add_idle_life(driver, 746, 879, step=12, bob_amp=0.015, base_head=(-4, 12, 0), base_handL=(0.10, -0.32, 0.24), base_handR=(-0.04, -0.22, 0.16))

    # Slide Cash Stack + Free Thali toward Driver across desk (f 755 -> 818)
    c_stk = comm_refs["cash"]
    c_stk.location = (43.82, -0.10, 0.785); c_stk.keyframe_insert("location", frame=750)
    c_stk.location = (44.32, -0.10, 0.785); c_stk.keyframe_insert("location", frame=818)
    c_thali = comm_refs["thali"]
    c_thali.location = (43.58, -0.05, 0.785); c_thali.keyframe_insert("location", frame=750)
    c_thali.location = (44.05, -0.05, 0.785); c_thali.keyframe_insert("location", frame=805)

    # Slam PAID stamp on Ledger at f 836!
    stmp = comm_refs["stamp"]
    stmp.location = (44.24, -0.26, 0.81); stmp.keyframe_insert("location", frame=800)
    stmp.location = (44.02, -0.16, 1.14); stmp.keyframe_insert("location", frame=824)
    stmp.location = (44.02, -0.16, 0.825); stmp.keyframe_insert("location", frame=836)

    # --- ACT 4 (f 880..1126 | 29.34-37.56s): Concept Board Reveal (`THE CAPTIVE FUNNEL`) + Infinite Loop ---
    # Stage Garry LEFT-FRONT and Chintu RIGHT-FRONT during Concept Board Reveal so text stays 100% clear!
    key_root(chintu, 880, (0.85, -0.62, 0.0), -18.0, "CONSTANT")
    key_root(garry,  880, (-0.82, -0.62, 0.0), 16.0, "CONSTANT")
    key_root(owner,  880, (1.42, 0.56, 0.0), 8.0, "CONSTANT")
    key_root(driver, 880, (-1.45, 0.68, 0.0), -16.0, "CONSTANT")
    _key_vis(bottle, 880, True)

    add_idle_life(chintu, 880, 1080, step=12, bob_amp=0.016, base_head=(8, -8, 0), base_handL=(-0.05, -0.16, 0.14), base_handR=(0.05, -0.24, 0.24))
    add_idle_life(garry, 880, 1080, step=12, bob_amp=0.014, base_head=(-4, 10, 0), base_handL=(-0.06, -0.18, 0.16), base_handR=(0.06, -0.32, 0.34))
    add_idle_life(driver, 880, 1126, step=12, bob_amp=0.018, base_pelvis=(0, 0.08, -0.14), base_head=(-6, -8, 0), base_handL=(-0.05, -0.22, 0.14), base_handR=(0.04, -0.24, 0.18), base_footL=(-0.05, -0.36, 0.14), base_footR=(0.05, -0.36, 0.14))
    add_idle_life(owner, 880, 1126, step=16, bob_amp=0.012, base_head=(2, -8, 0), base_handL=(-0.04, -0.18, 0.12), base_handR=(0.06, -0.28, 0.24))

    # Concept Board Hero Pop at f 942..985!
    _key_vis(cboard, 940, True)
    cboard.scale = (0.05, 0.05, 0.05); cboard.keyframe_insert("scale", frame=940)
    cboard.scale = (1.06, 1.06, 1.06); cboard.keyframe_insert("scale", frame=972)
    cboard.scale = (1.00, 1.00, 1.00); cboard.keyframe_insert("scale", frame=988)
    _key_vis(cboard, 1072, False)

    # Walk/snap Garry & Chintu smoothly back to exact Frame 0 positions (f 1075..1126)!
    key_root(chintu, 1075, (0.85, -0.62, 0.0), -18.0, "LINEAR")
    key_root(chintu, 1126, (0.58, -0.92, 0.0), -18.0, "LINEAR")
    key_root(garry,  1075, (-0.82, -0.62, 0.0), 16.0, "LINEAR")
    key_root(garry,  1126, (-0.28, -0.78, 0.0), 10.0, "LINEAR")
    add_idle_life(chintu, 1081, 1126, step=10, bob_amp=0.016, base_head=(4, -8, 0), base_handL=(-0.05, -0.16, 0.12), base_handR=(0.06, -0.28, 0.26))
    add_idle_life(garry, 1081, 1126, step=10, bob_amp=0.012, base_head=(2, 10, 0), base_handL=(-0.05, -0.16, 0.12), base_handR=(0.05, -0.22, 0.18))

    # ------------------------------------------------------------------
    # 4. Synced Multi-Face Swaps (100% EEVEE Safe)
    # ------------------------------------------------------------------
    setup_multi_face_swaps(FACES_DIR, [
        (chintu, [
            (0,    "curious_gaze"),
            (45,   "skeptical_talk1"),
            (115,  "blink"),
            (120,  "curious_gaze"),
            (139,  "sweat_panic"),
            (165,  "sweat_talk2"),
            (220,  "sweat_panic"),
            (250,  "curious_gaze"),
            (373,  "chintu_angry"),
            (448,  "shock"),
            (556,  "curious_gaze"),
            (880,  "sweat_panic"),
            (1030, "sweat_talk1"),
            (1080, "blink"),
            (1086, "curious_gaze"),
        ]),
        (garry, [
            (0,    "garry_deadpan"),
            (448,  "garry_talk1"),
            (490,  "garry_smirk"),
            (535,  "garry_talk2"),
            (560,  "garry_deadpan"),
            (615,  "garry_talk1"),
            (695,  "garry_smirk"),
            (880,  "garry_deadpan"),
            (945,  "garry_talk2"),
            (1020, "garry_smirk"),
            (1090, "garry_deadpan"),
        ]),
        (driver, [
            (0,    "driver_smug"),
            (295,  "driver_laugh"),
            (335,  "driver_smug"),
            (746,  "driver_smug"),
            (880,  "driver_smug"),
            (1005, "driver_laugh"),
            (1065, "driver_smug"),
        ]),
        (owner, [
            (0,   "owner_greedy"),
            (746, "owner_greedy"),
            (880, "owner_greedy"),
        ]),
    ])

    # ------------------------------------------------------------------
    # 5. Continuous RicksClips Traveling Camera (`3 hard cuts`, `still_pct <= 14%`)
    # ------------------------------------------------------------------
    cam_t = bpy.data.objects.new("CamTarget", None)
    scene.collection.objects.link(cam_t)
    cam_d = bpy.data.cameras.new("MainCam")
    cam_d.clip_start = 0.05; cam_d.clip_end = 150.0
    cam_d.dof.use_dof = True; cam_d.dof.focus_object = cam_t; cam_d.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("MainCam", cam_d)
    scene.collection.objects.link(cam)
    trk = cam.constraints.new("TRACK_TO")
    trk.target = cam_t; trk.track_axis = "TRACK_NEGATIVE_Z"; trk.up_axis = "UP_Y"
    scene.camera = cam

    # ACT 1 (f 0..555): 2 AM Highway Bus + Dhaba Wide-to-MCU Hook -> Bottle Counter -> Pan to Khaat -> Chintu Rage -> Garry Reveal
    cam_key(cam, cam_t, cam_d, 0,   (-0.62, -4.75, 1.54), (-0.15, -0.55, 1.32), lens=26.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 55,  (0.05, -3.45, 1.44),  (0.35, -0.70, 1.28), lens=32.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 138, (0.35, -2.55, 1.36),  (0.72, -0.45, 1.24), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 238, (0.65, -2.40, 1.34),  (0.95, -0.40, 1.22), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 275, (-0.55, -2.15, 1.36), (-0.98, 0.45, 0.92), lens=32.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 368, (-0.95, -1.65, 1.28), (-1.15, 0.55, 0.88), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 385, (0.15, -2.40, 1.36),  (0.60, -0.82, 1.28), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 445, (0.28, -2.25, 1.34),  (0.62, -0.82, 1.28), lens=36.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 452, (-0.36, -2.35, 1.36), (-0.28, -0.78, 1.26), lens=38.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 555, (-0.26, -1.95, 1.34), (-0.28, -0.78, 1.28), lens=42.0, interp="BEZIER")

    # ACT 2 (f 556..745): Strategy War-Room (`ADS ₹0` -> Toy Bus + Pawns + Steering Wheel)
    cam_key(cam, cam_t, cam_d, 556, (21.95, -2.85, 1.50), (22.00, 0.00, 1.22), lens=26.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 615, (21.65, -2.10, 1.38), (21.65, -0.20, 1.05), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 680, (22.25, -1.85, 1.40), (22.20, -0.18, 1.00), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 745, (22.05, -1.75, 1.44), (22.15, -0.25, 1.12), lens=34.0, interp="BEZIER")

    # ACT 3 (f 746..879): Cash Commission Office (`Free Thali + 10-20% Cash` + PAID Stamp Slam)
    cam_key(cam, cam_t, cam_d, 746, (44.00, -2.75, 1.48), (44.00, 0.15, 1.20), lens=26.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 815, (44.05, -2.25, 1.38), (44.02, 0.05, 1.12), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 845, (44.02, -1.55, 1.34), (44.02, -0.16, 0.96), lens=38.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 879, (43.95, -2.25, 1.44), (44.00, 0.18, 1.20), lens=30.0, interp="BEZIER")

    # ACT 4 (f 880..1126): Dhaba Pullback -> "THE CAPTIVE FUNNEL" Board -> Driver Happy vs Chintu Broke -> Seamless Frame 0 Loop!
    cam_key(cam, cam_t, cam_d, 880,  (-0.20, -4.40, 1.75), (-0.05, -0.35, 1.24), lens=26.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 942,  (-0.05, -3.25, 1.50), (-0.02, 0.65, 1.38), lens=26.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 995,  (-0.02, -2.95, 1.46), (-0.02, 0.85, 1.38), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1035, (-0.75, -2.25, 1.36), (-1.15, 0.55, 0.92), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1075, (0.20, -2.65, 1.38), (0.50, -0.75, 1.24), lens=32.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1126, (-0.62, -4.75, 1.54), (-0.15, -0.55, 1.32), lens=26.0, interp="BEZIER")

    # Continuous Handheld Drift + Crisp Impact KICKs on conflict/twist/stamp/reveal!
    add_camera_kicks_and_drift(
        cam, cam_t, 0, TOTAL_FRAMES - 1,
        kick_frames=(139, 378, 452, 526, 586, 836, 972),
        step=10, drift_xy=0.036, drift_z=0.020,
    )
    return scene


def render_stills(scene, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.eevee.taa_render_samples = 16
    sample_frames = [0, 155, 310, 410, 495, 588, 690, 810, 838, 976, 1040, 1124]
    for f in sample_frames:
        scene.frame_set(f)
        scene.render.filepath = os.path.join(out_dir, f"still_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("Rendered still", f)


def render_animation(scene, frames_dir, width=1080, height=1920, samples=20):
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
        render_stills(sc, os.path.join(SHORT_DIR, "stills"))
    elif "--preview" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames_prev"), width=540, height=960, samples=12)
    elif "--final" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames"), width=1080, height=1920, samples=20)
    else:
        render_stills(sc, os.path.join(SHORT_DIR, "stills"))
