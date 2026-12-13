"""
GarryDox Video #24 — Why Luxury Cafes Hide the ₹ Symbol (`THE PAIN OF PAYING`).
Upgraded v8.4 Blender 5.3 EEVEE production:
  - 30fps, 1136 frames (37.87s exact match to 1.40x paced mix.wav)
  - 3 Rich Pre-Dressed Worlds (Cafe Luxe | Cornell University Split Lab | Inside-Skull Neural Alarm Room)
  - Custom 1024px Expressions (waiter_sly, guest_chill) + Anatomical Brain GLB + Hero Menu ₹ Detach/Reattach
  - Continuous RicksClips Traveling Camera + Seamless Frame-0 Infinite Loop

Usage:
  blender -b -P build_menu.py -- --stills
  blender -b -P build_menu.py -- --preview
  blender -b -P build_menu.py -- --final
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
    setup_multi_face_swaps,
    cam_key,
    add_idle_life,
    add_camera_kicks_and_drift,
)
from menu_sets import (
    ensure_custom_faces,
    build_cafe_set,
    build_cornell_set,
    build_neural_set,
)

FPS = 30
TOTAL_FRAMES = 1136  # 37.869s @ 30fps


def _key_vis(obj, frame, visible=True):
    targets = [obj] + list(obj.children_recursive)
    for ob in targets:
        ob.hide_render = not visible
        ob.hide_viewport = not visible
        ob.keyframe_insert("hide_render", frame=frame)
        ob.keyframe_insert("hide_viewport", frame=frame)


def build_scene(*, performance=True):
    ensure_custom_faces(FACES_DIR)
    scene = setup_eevee_scene(
        fps=FPS,
        total_frames=TOTAL_FRAMES,
        taa_samples=20,
        motion_blur=True,
        exposure=-0.15,
        sat_boost=1.24,
        warm_lift=(1.03, 1.00, 0.94),
        world_hex="#4e627a",
        world_energy=0.68,
    )
    nt = getattr(scene, "node_tree", None)
    if nt is not None:
        for nd in nt.nodes:
            if nd.type == "GLARE":
                nd.threshold = 1.65
                nd.mix = -0.82

    # ------------------------------------------------------------------
    # 1. Build 3 Rich Pre-Dressed Worlds (Cafe @ x=0, Cornell @ x=22, Neural @ x=44)
    # ------------------------------------------------------------------
    cafe_refs = build_cafe_set(scene, ASSETS_DIR, origin=(0.0, 0.0, 0.0))
    cornell_refs = build_cornell_set(scene, ASSETS_DIR, origin=(22.0, 0.0, 0.0))
    neural_refs = build_neural_set(scene, ASSETS_DIR, origin=(44.0, 0.0, 0.0))

    # Strictly <= 3 shadow casters across whole scene (1 per world zone)!
    # Zone 1: Warm Trendy Cafe (calibrated to L* 48-56 & <5% blowout)
    add_light(scene, "Cafe_Key", "AREA", (-0.8, -2.6, 2.9), (0.0, -0.3, 0.9), energy=215, size=3.4, col="#ffe0ad", cast_shadow=True)
    add_light(scene, "Cafe_SunWin", "AREA", (-2.2, 2.0, 2.2), (-0.4, -0.5, 1.0), energy=95, size=2.4, col="#ffedd0", cast_shadow=False)
    add_light(scene, "Cafe_TealRim", "AREA", (2.4, -1.8, 2.1), (0.0, -0.5, 1.1), energy=85, size=2.6, col="#8fe3db", cast_shadow=False)

    # Zone 2: Cornell University Split Restaurant Study (x = 22)
    add_light(scene, "Cor_Key", "AREA", (21.6, -2.8, 3.0), (22.0, -0.2, 1.0), energy=235, size=3.6, col="#fff0d4", cast_shadow=True)
    add_light(scene, "Cor_CoolL", "AREA", (19.6, -1.6, 2.3), (20.8, -0.4, 1.0), energy=105, size=2.4, col="#92d8f7", cast_shadow=False)
    add_light(scene, "Cor_WarmR", "AREA", (24.4, -1.6, 2.3), (23.2, -0.4, 1.0), energy=110, size=2.4, col="#ffc891", cast_shadow=False)

    # Zone 3: Inside-Skull Neural Control Room (x = 44)
    add_light(scene, "Neu_Key", "AREA", (43.5, -2.5, 2.9), (44.0, 0.1, 1.1), energy=205, size=3.2, col="#e8e2ff", cast_shadow=True)
    add_light(scene, "Neu_CyanRim", "AREA", (45.8, -1.2, 2.2), (44.0, 0.1, 1.1), energy=115, size=2.6, col="#6ef5dc", cast_shadow=False)
    add_light(scene, "Neu_RedFill", "AREA", (42.5, -1.5, 2.0), (44.0, 0.1, 1.2), energy=95, size=2.4, col="#ff788e", cast_shadow=False)

    # ------------------------------------------------------------------
    # 2. Characters (Chintu, Garry Capybara, Bistro Waiter, Cornell Guests)
    # ------------------------------------------------------------------
    chintu = build_chintu_v2(
        scene, "Chintu", shirt_hex="#248985", hat_style="swept",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=True,
    )
    garry = build_garry_capybara_v2(
        scene, "Garry", shirt_hex="#1c5c59", faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, role="casual",
    )
    waiter = build_chintu_v2(
        scene, "Waiter", shirt_hex="#262a36", hat_style="swept", hat_col="#1a1c24",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )
    guest_a = build_chintu_v2(
        scene, "GuestA", shirt_hex="#3a6b8c", hat_style="cap", hat_col="#233759",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )
    guest_b = build_chintu_v2(
        scene, "GuestB", shirt_hex="#c95a38", hat_style="swept", hat_col="#3b2316",
        faces_dir=FACES_DIR, crepe_dir=CREPE_DIR, with_anim_face=False,
    )

    # ------------------------------------------------------------------
    # 3. Choreographed Acting & Prop Motion Synced to 1136 Frames
    # ------------------------------------------------------------------
    cboard = cafe_refs["concept_board"]
    menu_holder = cafe_refs["menu"]["holder"]
    rupee_badge = cafe_refs["menu"]["rupee"]
    receipt = cafe_refs["receipt"]
    extra_cake = cafe_refs["cake"]

    _key_vis(cboard, 0, False)
    _key_vis(menu_holder, 0, True)
    _key_vis(rupee_badge, 0, True)

    # --- ACT 1 & ACT 2 (f 0..378 | 0.00-12.60s): Cafe Hook -> ₹ Peels Off -> Chintu Minimalist Illusion -> Trap! ---
    # Frame 0: Garry LEFT-FRONT, Chintu RIGHT-FRONT cleanly outside Cafe Table rim, Waiter behind bar/table
    key_root(garry,  0, (-0.88, -0.52, 0.0), 18.0, "CONSTANT")
    key_root(chintu, 0, (0.90, -0.52, 0.0), -20.0, "CONSTANT")
    key_root(waiter, 0, (0.12, 0.42, 0.0), 4.0, "CONSTANT")

    # Menu ₹ Badge pops upward and vanishes cleanly at f 32..68 ("Sirf ek ₹ symbol hata ke!")
    rupee_badge.location = (0.015, -0.034, 0.138); rupee_badge.scale = (1.0, 1.0, 1.0)
    rupee_badge.keyframe_insert("location", frame=10); rupee_badge.keyframe_insert("scale", frame=10)
    rupee_badge.location = (0.015, -0.08, 0.24); rupee_badge.scale = (1.28, 1.28, 1.28)
    rupee_badge.keyframe_insert("location", frame=36); rupee_badge.keyframe_insert("scale", frame=36)
    rupee_badge.location = (0.015, -0.14, 0.38); rupee_badge.scale = (0.02, 0.02, 0.02)
    rupee_badge.keyframe_insert("location", frame=64); rupee_badge.keyframe_insert("scale", frame=64)
    _key_vis(rupee_badge, 65, False)

    # Unfurling Bill Receipt (`scale Z` grows smoothly f 52..118: "tumhara bill zyada kaise kar dete hain?")
    receipt.scale = (1.0, 1.0, 0.08); receipt.keyframe_insert("scale", frame=38)
    receipt.scale = (1.0, 1.0, 1.15); receipt.keyframe_insert("scale", frame=110)

    # Characters Acting in Cafe (f 0..378)
    add_idle_life(garry, 0, 285, step=12, bob_amp=0.014, base_head=(2, 12, 0), base_handL=(-0.05, -0.18, 0.16), base_handR=(0.06, -0.30, 0.32))
    # Garry leans forward deadpan warning on "Par yeh design nahi — dimaag ko chill karne ka trap hai!" (f 288..378)
    pose_key(garry, 292, spine_rot=(-5, 10, 0), head_rot=(-4, 8, 0), handL=(-0.06, -0.18, 0.18), handR=(0.08, -0.34, 0.36))
    add_idle_life(garry, 302, 378, step=11, bob_amp=0.016, base_head=(-4, 8, 0), base_handL=(-0.06, -0.18, 0.18), base_handR=(0.08, -0.34, 0.36))

    # Chintu admiring menu chill (f 0..275), then startled when Garry reveals trap (f 288..378)
    add_idle_life(chintu, 0, 275, step=12, bob_amp=0.015, base_head=(4, -12, 0), base_handL=(-0.06, -0.22, 0.20), base_handR=(0.06, -0.26, 0.24))
    pose_key(chintu, 290, spine_rot=(-6, -8, 0), head_rot=(-8, -6, 0), handL=(-0.08, -0.24, 0.28), handR=(0.08, -0.28, 0.30))
    add_idle_life(chintu, 300, 378, step=12, bob_amp=0.014, base_head=(-6, -6, 0), base_handL=(-0.08, -0.22, 0.24), base_handR=(0.08, -0.24, 0.26))

    # Waiter hovering politely with sly smirk behind table
    add_idle_life(waiter, 0, 378, step=16, bob_amp=0.012, base_head=(2, -6, 0), base_handL=(-0.06, -0.16, 0.16), base_handR=(0.08, -0.28, 0.30))

    # --- ACT 3 (f 379..675 | 12.66-22.50s): Cornell Split Restaurant Experiment ($ vs NO SYMBOL + 8% Lift) ---
    key_root(guest_a, 379, (20.12, -0.25, 0.0), 20.0, "CONSTANT")
    key_root(guest_b, 379, (23.88, -0.25, 0.0), -20.0, "CONSTANT")
    key_root(waiter,  379, (22.00, 1.08, 0.0), 0.0, "CONSTANT")

    add_idle_life(guest_a, 379, 675, step=14, bob_amp=0.013, base_head=(4, 14, 0), base_handL=(-0.04, -0.18, 0.18), base_handR=(0.06, -0.26, 0.24))
    add_idle_life(guest_b, 379, 675, step=12, bob_amp=0.018, base_head=(-4, -14, 0), base_handL=(-0.08, -0.24, 0.28), base_handR=(0.08, -0.32, 0.34))
    add_idle_life(waiter,  379, 675, step=16, bob_amp=0.012, base_head=(2, -6, 0), base_handL=(-0.05, -0.18, 0.18), base_handR=(0.05, -0.18, 0.18))

    # "+8% SPEND" Pillar & Coin Stack shoot up on f 540..625 ("bina symbol wale guests ne 8% zyada kharcha kiya!")
    bar_r = cornell_refs["bar_r"]
    coins_r = cornell_refs["coins_r"]
    bar_r.scale = (1.0, 1.0, 0.25); bar_r.keyframe_insert("scale", frame=495)
    bar_r.scale = (1.0, 1.0, 1.18); bar_r.keyframe_insert("scale", frame=572)
    bar_r.scale = (1.0, 1.0, 1.00); bar_r.keyframe_insert("scale", frame=605)
    coins_r.scale = (1.0, 1.0, 0.45); coins_r.keyframe_insert("scale", frame=520)
    coins_r.scale = (1.0, 1.0, 1.12); coins_r.keyframe_insert("scale", frame=585)
    coins_r.scale = (1.0, 1.0, 1.00); coins_r.keyframe_insert("scale", frame=615)

    # --- ACT 4 (f 676..918 | 22.53-30.60s): Inside-Skull Neural Alarm (`PAIN OF PAYING`) -> Score `450` ---
    key_root(garry,  676, (43.24, -0.45, 0.0), 16.0, "CONSTANT")
    key_root(chintu, 676, (44.76, -0.45, 0.0), -16.0, "CONSTANT")

    add_idle_life(garry,  676, 918, step=12, bob_amp=0.014, base_head=(-4, 12, 0), base_handL=(-0.05, -0.18, 0.18), base_handR=(0.08, -0.32, 0.34))
    add_idle_life(chintu, 676, 918, step=12, bob_amp=0.016, base_head=(-6, -12, 0), base_handL=(-0.06, -0.22, 0.24), base_handR=(0.06, -0.26, 0.28))

    # Giant ₹ pulses Alarm Siren during f 676..800, then poofs -> Game Score `450` pops UP on f 802..918!
    alarm = neural_refs["alarm"]
    giant_rupee = neural_refs["giant_rupee"]
    score_board = neural_refs["score_board"]

    _key_vis(alarm, 676, True)
    _key_vis(giant_rupee, 676, True)
    _key_vis(score_board, 676, False)

    # Siren pulsing f 676..798
    for pf in range(676, 798, 12):
        s = 1.18 if ((pf // 12) % 2 == 0) else 0.92
        alarm.scale = (s, s, s); alarm.keyframe_insert("scale", frame=pf)
    giant_rupee.location = (43.55, -0.25, 1.56); giant_rupee.keyframe_insert("location", frame=676)
    giant_rupee.location = (43.62, -0.22, 1.62); giant_rupee.keyframe_insert("location", frame=735)
    giant_rupee.scale = (1.0, 1.0, 1.0); giant_rupee.keyframe_insert("scale", frame=790)
    giant_rupee.scale = (0.02, 0.02, 0.02); giant_rupee.keyframe_insert("scale", frame=806)
    _key_vis(alarm, 804, False)
    _key_vis(giant_rupee, 807, False)

    # Calm Emerald Game Score pops at f 806..845!
    _key_vis(score_board, 806, True)
    score_board.scale = (0.04, 0.04, 0.04); score_board.keyframe_insert("scale", frame=806)
    score_board.scale = (1.08, 1.08, 1.08); score_board.keyframe_insert("scale", frame=838)
    score_board.scale = (1.00, 1.00, 1.00); score_board.keyframe_insert("scale", frame=856)

    # --- ACT 5 (f 919..1135 | 30.63-37.87s): Solution (`₹` Back + Cake Push Away) -> Concept Board -> Loop! ---
    key_root(garry,  919, (-0.92, -0.52, 0.0), 16.0, "CONSTANT")
    key_root(chintu, 919, (0.92, -0.52, 0.0), -18.0, "CONSTANT")
    key_root(waiter, 919, (0.12, 0.55, 0.0), 4.0, "CONSTANT")
    key_root(waiter, 1012, (-1.65, 0.90, 0.0), 12.0, "CONSTANT")
    key_root(waiter, 1090, (0.12, 0.42, 0.0), 4.0, "LINEAR")

    # Slam ₹ BACK onto Menu (`har number ke aage man mein rupaye bol ke dekhna`, f 950..985)
    _key_vis(rupee_badge, 948, True)
    rupee_badge.location = (0.015, -0.14, 0.36); rupee_badge.scale = (1.35, 1.35, 1.35)
    rupee_badge.keyframe_insert("location", frame=948); rupee_badge.keyframe_insert("scale", frame=948)
    rupee_badge.location = (0.015, -0.034, 0.138); rupee_badge.scale = (1.0, 1.0, 1.0)
    rupee_badge.keyframe_insert("location", frame=980); rupee_badge.keyframe_insert("scale", frame=980)

    # Push extra dessert plate away (`Over-order turant rukega`, f 995..1030)
    extra_cake.location = (0.30, -0.72, 0.76); extra_cake.keyframe_insert("location", frame=990)
    extra_cake.location = (0.58, -0.46, 0.76); extra_cake.keyframe_insert("location", frame=1030)
    # Reset extra cake & receipt cleanly by Loop Frame 1135!
    extra_cake.location = (0.30, -0.72, 0.76); extra_cake.keyframe_insert("location", frame=1135)
    receipt.scale = (1.0, 1.0, 0.08); receipt.keyframe_insert("scale", frame=1135)

    add_idle_life(garry,  919, 1088, step=12, bob_amp=0.014, base_head=(-4, 10, 0), base_handL=(-0.06, -0.18, 0.16), base_handR=(0.06, -0.32, 0.34))
    add_idle_life(chintu, 919, 1088, step=12, bob_amp=0.015, base_head=(4, -10, 0), base_handL=(-0.05, -0.18, 0.16), base_handR=(0.08, -0.30, 0.30))
    add_idle_life(waiter, 919, 1135, step=16, bob_amp=0.012, base_head=(2, -6, 0), base_handL=(-0.05, -0.16, 0.16), base_handR=(0.06, -0.24, 0.24))

    # Hero Concept Board Pop (`THE PAIN OF PAYING`, f 1015..1085) — temporarily lower Menu card so text is 100% clear!
    _key_vis(menu_holder, 1014, False)
    _key_vis(rupee_badge, 1014, False)
    _key_vis(cboard, 1015, True)
    cboard.scale = (0.04, 0.04, 0.04); cboard.keyframe_insert("scale", frame=1015)
    cboard.scale = (1.06, 1.06, 1.06); cboard.keyframe_insert("scale", frame=1042)
    cboard.scale = (1.00, 1.00, 1.00); cboard.keyframe_insert("scale", frame=1058)
    _key_vis(cboard, 1088, False)
    _key_vis(menu_holder, 1089, True)
    _key_vis(rupee_badge, 1089, True)

    # Smooth Return to Exact Frame 0 Pose for Infinite Loop (`f 1090..1135`)!
    key_root(garry,  1090, (-0.92, -0.52, 0.0), 16.0, "LINEAR")
    key_root(garry,  1135, (-0.88, -0.52, 0.0), 18.0, "LINEAR")
    key_root(chintu, 1090, (0.92, -0.52, 0.0), -18.0, "LINEAR")
    key_root(chintu, 1135, (0.90, -0.52, 0.0), -20.0, "LINEAR")
    add_idle_life(garry,  1090, 1135, step=10, bob_amp=0.014, base_head=(2, 12, 0), base_handL=(-0.05, -0.18, 0.16), base_handR=(0.06, -0.30, 0.32))
    add_idle_life(chintu, 1090, 1135, step=10, bob_amp=0.015, base_head=(4, -12, 0), base_handL=(-0.06, -0.22, 0.20), base_handR=(0.06, -0.26, 0.24))

    # ------------------------------------------------------------------
    # 4. Synced Multi-Face Swaps (100% EEVEE Safe)
    # ------------------------------------------------------------------
    setup_multi_face_swaps(FACES_DIR, [
        (chintu, [
            (0,    "curious_gaze"),
            (72,   "sweat_panic"),
            (132,  "guest_chill"),
            (245,  "blink"),
            (250,  "guest_chill"),
            (290,  "shock"),
            (325,  "skeptical_talk1"),
            (676,  "shock"),
            (810,  "curious_gaze"),
            (919,  "skeptical_talk1"),
            (980,  "happy_talk1"),
            (1088, "blink"),
            (1094, "curious_gaze"),
        ]),
        (garry, [
            (0,    "garry_deadpan"),
            (32,   "garry_talk1"),
            (95,   "garry_smirk"),
            (145,  "garry_deadpan"),
            (290,  "garry_talk2"),
            (340,  "garry_smirk"),
            (676,  "garry_shock"),
            (730,  "garry_talk1"),
            (806,  "garry_smirk"),
            (919,  "garry_deadpan"),
            (1015, "garry_talk2"),
            (1090, "garry_deadpan"),
        ]),
        (waiter, [
            (0,   "waiter_sly"),
            (379, "waiter_sly"),
            (919, "waiter_sly"),
        ]),
        (guest_a, [
            (379, "curious_gaze"),
            (460, "skeptical_talk1"),
        ]),
        (guest_b, [
            (379, "guest_chill"),
            (540, "happy_talk1"),
            (610, "guest_chill"),
        ]),
    ])

    # ------------------------------------------------------------------
    # 5. Continuous RicksClips Traveling Camera (`3 hard cuts`, `0-2s >= 16.0` motion, Seamless Loop)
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

    # ACT 1 & 2 (f 0..378): MCU Hook -> Fast push-in onto vanishing ₹ + Unfurling Bill -> Chintu chill -> Garry Trap
    cam_key(cam, cam_t, cam_d, 0,   (-0.18, -3.55, 1.48), (0.04, -0.52, 1.15), lens=28.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 48,  (0.02, -2.05, 1.24),  (0.04, -0.52, 0.96), lens=36.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 130, (0.28, -2.42, 1.32),  (0.32, -0.58, 1.06), lens=32.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 250, (0.48, -2.25, 1.32),  (0.56, -0.52, 1.18), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 290, (-0.32, -2.55, 1.42), (-0.18, -0.40, 1.20), lens=30.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 378, (-0.45, -2.20, 1.38), (-0.38, -0.38, 1.22), lens=34.0, interp="BEZIER")

    # ACT 3 (f 379..675): Cornell University Split Study — Left ($ MENU) -> Glide RIGHT (NO SYMBOL: +8%)
    cam_key(cam, cam_t, cam_d, 379, (20.88, -3.15, 1.54), (20.88, -0.25, 1.18), lens=25.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 485, (21.35, -2.90, 1.50), (21.65, -0.25, 1.18), lens=26.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 560, (22.95, -2.95, 1.50), (22.95, -0.25, 1.20), lens=25.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 675, (23.08, -2.75, 1.48), (23.08, -0.20, 1.22), lens=27.0, interp="BEZIER")

    # ACT 4 (f 676..918): Inside-Skull Neural Alarm (`PAIN ALARM` -> `SCORE: 450`)
    cam_key(cam, cam_t, cam_d, 676, (44.00, -3.45, 1.62), (44.00, 0.12, 1.36), lens=24.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 745, (43.92, -3.10, 1.58), (43.95, 0.12, 1.38), lens=25.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 806, (44.08, -3.15, 1.58), (44.02, 0.12, 1.42), lens=25.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 918, (44.00, -3.35, 1.60), (44.00, 0.12, 1.38), lens=24.0, interp="BEZIER")

    # ACT 5 (f 919..1135): Cafe Solution (`₹` Back + Cake Push + `THE PAIN OF PAYING` Board) -> Exact Frame 0 Loop!
    cam_key(cam, cam_t, cam_d, 919,  (0.22, -2.95, 1.48), (0.30, -0.52, 1.14), lens=27.0, interp="CONSTANT")
    cam_key(cam, cam_t, cam_d, 982,  (0.10, -2.18, 1.26), (0.12, -0.56, 0.96), lens=34.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1020, (-0.02, -3.55, 1.58), (0.00, 0.35, 1.44), lens=25.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1086, (-0.02, -3.28, 1.54), (0.00, 0.35, 1.42), lens=26.0, interp="BEZIER")
    cam_key(cam, cam_t, cam_d, 1135, (-0.18, -3.55, 1.48), (0.04, -0.52, 1.15), lens=28.0, interp="BEZIER")

    # Continuous Handheld Drift + Impact KICKs on ₹ vanish, Trap turn, +8% climb, Brain Alarm, Game Score, Concept Board
    add_camera_kicks_and_drift(
        cam, cam_t, 0, TOTAL_FRAMES - 1,
        kick_frames=(36, 290, 565, 676, 806, 980, 1042),
        step=10, drift_xy=0.036, drift_z=0.020,
    )
    if performance:
        from cafe_performance import direct
        direct(scene, cafe_refs, chintu, garry, waiter, cam_t)
    return scene


def render_stills(scene, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.eevee.taa_render_samples = 16
    sample_frames = [0, 38, 160, 315, 420, 585, 705, 835, 965, 1045, 1134]
    for f in sample_frames:
        scene.frame_set(f)
        scene.render.filepath = os.path.join(out_dir, f"still_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("Rendered still", f)


def render_animation(scene, frames_dir, width=1080, height=1920, samples=20, step=1):
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.eevee.taa_render_samples = samples
    scene.render.image_settings.file_format = "PNG"
    for f in range(0, TOTAL_FRAMES, step):
        fp = os.path.join(frames_dir, f"f{f // step:04d}.png")
        if step == 1 and os.path.exists(fp) and os.path.getsize(fp) > 50000:
            continue
        scene.frame_set(f)
        scene.render.filepath = fp
        bpy.ops.render.render(write_still=True)
        if f % 120 == 0:
            print(f"Rendered {f}/{TOTAL_FRAMES}")


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = build_scene(performance="--legacy" not in argv or "--performance" in argv)
    if "--performance" in argv:
        from cafe_performance import export
        export(sc, SHORT_DIR, argv)
    elif "--stills" in argv:
        render_stills(sc, os.path.join(SHORT_DIR, "stills"))
    elif "--preview" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames_prev"), width=540, height=960, samples=10, step=2)
    elif "--final" in argv:
        render_animation(sc, os.path.join(SHORT_DIR, "frames"), width=1080, height=1920, samples=16, step=1)
    else:
        render_stills(sc, os.path.join(SHORT_DIR, "stills"))
