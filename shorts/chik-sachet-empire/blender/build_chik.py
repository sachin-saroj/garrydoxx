"""
GarryDox Video #25 — ₹0 Ke Kachre Se ₹2,000 CRORE Ka Empire (C.K. Ranganathan / Chik Shampoo 1983).
Built cleanly on GarryDox v9.1 Blender 5.3 EEVEE Studio (commit ae1a991f):
  - Exact 1367 frames (45.57s @ 30fps) synced to user-requested 1.1x pitch-preserving Bunty voiceover
  - Cast variation (`cast_shape` + bespoke 1983 attire, zero modern hoodie clones/headphones)
  - v9.1 Hand, Elbow & Projection stack:
      * `ink_hand` (unified palm + opposing thumb + 3 articulated finger chains, wrist/twist limits)
      * `align_elbow_plane` + `pose_elbow_arc` (smooth curved elbow contours, no sharp bends)
      * `counterpose` torso overlap, `expression_pack` directional gaze & blinks
      * `ArmMeter`, `GripMeter`, `wrist_angle`, `arm_projection.projected_turn`, `check_stance`, `check_contact`, BVHTree `clearance`
  - Speed-guarded `portrait_camera(cuts=...)` with <= 2 hard cuts & continuous RicksClips framing

Usage:
  blender -b -P build_chik.py -- --stills
  blender -b -P build_chik.py -- --preview   # renders f=0..269 (9.0s) @ 576x1024 for approval/audit
  blender -b -P build_chik.py -- --final     # renders full 0..1366 @ 1080x1920 checkpoints
"""
import math
import sys
from pathlib import Path
import bpy

THIS_DIR = Path(__file__).resolve().parent
SHORT_DIR = THIS_DIR.parent
REPO_ROOT = SHORT_DIR.parents[1]
TOOLS_DIR = REPO_ROOT / "cartoon-short-kit" / "cartoon-short-kit" / "tools"
WORK_DIR = SHORT_DIR / "work"
FACES_DIR = WORK_DIR / "faces"
TEX_DIR = WORK_DIR / "tex"

sys.path.insert(0, str(TOOLS_DIR))
sys.path.insert(0, str(THIS_DIR))

from blender_studio import (
    setup_eevee_scene,
    build_chintu_v2,
    build_garry_capybara_v2,
    setup_multi_face_swaps,
    walk_world,
    key_root,
    check_stance,
    add_idle_life,
    add_light,
    ink_hand,
    wrist_angle,
    GripMeter,
    ArmMeter,
    align_elbow_plane,
    pose_elbow_arc,
)
from blender_studio.direction import (
    cast_shape,
    perform,
    portrait_camera,
    socket,
    transfer,
    verify_transfer,
    contact_pool,
)
from blender_studio.articulation import counterpose, applause
from blender_studio.prop_acting import hold_prop, check_contact
from blender_studio.surface_check import clearance
from blender_studio.arm_projection import projected_turn
from kirana_sets import (
    outfit_1983,
    build_1983_kirana_plaza,
    build_1983_gali_street,
)

FPS = 30
TEMPO = 1.1
TOTAL_FRAMES = 1367  # 45.5698s @ 30fps (1.1x Bunty narration)


def S(f):
    """Map base 1.0x storyboard frame number onto the 1.1x 1367-frame timeline."""
    return min(TOTAL_FRAMES - 1, max(0, int(round(f / TEMPO))))


def _key_vis(obj, frame, visible=True):
    for ob in [obj] + list(obj.children_recursive):
        ob.hide_render = not visible
        ob.hide_viewport = not visible
        ob.keyframe_insert("hide_render", frame=frame)
        ob.keyframe_insert("hide_viewport", frame=frame)


def _dedup_ordered(rows):
    """Collapse any duplicate rounded frame timestamps safely while preserving strictly ascending frames."""
    out = []
    for row in rows:
        f = row[0]
        if out and f <= out[-1][0]:
            f = out[-1][0] + 1
            row = (f,) + row[1:]
        if f < TOTAL_FRAMES:
            out.append(row)
    return out


def build_scene():
    if not FACES_DIR.exists() or not TEX_DIR.exists():
        raise FileNotFoundError("Generate faces and tex first via system Python")

    sc = setup_eevee_scene(
        fps=FPS,
        total_frames=TOTAL_FRAMES,
        taa_samples=16,
        motion_blur=True,
        world_hex="#73bef5",
        world_energy=0.58,
        sat_boost=1.14,
        exposure=-0.18,
    )
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920

    # 1. Two Lived-in 1983 Indian Worlds (Kirana Plaza @ x=0, Gali Street @ x=18)
    plaza = build_1983_kirana_plaza(sc, str(TEX_DIR), origin=(0.0, 0.0, 0.0))
    gali = build_1983_gali_street(sc, str(TEX_DIR), origin=(18.0, 0.0, 0.0))

    # Calibrated 3-point lighting per zone (<= 3 shadow-casting lights total across entire scene!)
    sun = add_light(sc, "AfternoonSun", "SUN", (-5.5, -3.5, 6.8), (0, 0, 0), energy=3.8, size=1.0, col="#ffe0a8", cast_shadow=True)
    sun.data.angle = 0.09
    add_light(sc, "PlazaFill", "AREA", (0.8, -3.2, 3.6), (0.0, 0.4, 1.0), energy=145, size=3.4, col="#ffecd1", cast_shadow=False)
    add_light(sc, "PlazaRim", "AREA", (2.6, 2.2, 3.0), (0.0, 0.5, 1.0), energy=155, size=2.4, col="#ffd085", cast_shadow=False)
    add_light(sc, "GaliFill", "AREA", (17.2, -3.2, 3.6), (18.0, 0.5, 1.0), energy=155, size=3.4, col="#ffe8c8", cast_shadow=False)
    add_light(sc, "GaliRim", "AREA", (20.4, 2.0, 2.9), (18.0, 0.5, 1.0), energy=150, size=2.4, col="#9bd1ff", cast_shadow=False)

    # 2. Story-Specific 1983 Cast (6 Distinct Silhouettes, Zero Clones!)
    def make_actor(name, shirt_hex, role_kind, *, h=1.0, w=1.0, fw=1.0, taper=0.0,
                   mustache=False, apron=False, shawl=False, cap=False, hat="swept"):
        rig = build_chintu_v2(sc, name, shirt_hex=shirt_hex, hat_style=hat, faces_dir=str(FACES_DIR))
        outfit_1983(sc, rig, role_kind, mustache=mustache, apron=apron, shawl=shawl, cap=cap)
        return cast_shape(rig, height=h, build=w, face_width=fw, taper=taper)

    hero = make_actor("Ranganathan", "#f0e3c4", "hero", h=0.98, w=0.96, fw=0.96, taper=-0.04, mustache=True)
    garry = build_garry_capybara_v2(sc, "Garry", shirt_hex="#2d4c73", faces_dir=str(FACES_DIR), tailored=True)
    outfit_1983(sc, garry, "merchant", apron=False)

    lala = make_actor("Lala", "#b5492b", "elder", h=1.10, w=1.15, fw=1.08, taper=-0.18, mustache=True, shawl=True)
    shop_b = make_actor("RetailerB", "#526e58", "shop_b", h=0.90, w=1.04, fw=0.94, taper=0.08, cap=True)
    villager = make_actor("Villager", "#d69232", "villager", h=1.02, w=0.92, fw=1.0, taper=0.04, mustache=True)
    kid = make_actor("Kid", "#3f7d8a", "kid", h=0.76, w=0.92, fw=0.96, taper=0.18)

    for actor in (hero, garry, lala, shop_b, villager, kid):
        contact_pool(sc, actor)

    CUT1 = S(333)   # f=303 (10.10s)
    CUT2 = S(903)   # f=821 (27.37s)

    # 3. Directional Gaze & Emotional Arcs (expression_pack + face_generator synced to 1.1x)
    setup_multi_face_swaps(str(FACES_DIR), [
        (hero, [
            (0, "actor_pleased"), (S(18), "actor_half"), (S(36), "actor_anticipate"), (S(68), "actor_pleased"),
            (S(130), "actor_laugh"), (S(265), "actor_half"), (CUT1, "actor_check"), (S(385), "sweat_panic"),
            (S(468), "actor_side"), (S(480), "blink"), (S(492), "actor_anticipate"), (S(565), "actor_pleased"),
            (S(780), "actor_check"), (S(840), "actor_half"), (S(870), "actor_pleased"),
            (CUT2, "actor_laugh"), (S(1087), "actor_anticipate"), (S(1160), "blink"), (S(1195), "actor_pleased"),
            (S(1320), "actor_laugh"),
        ]),
        (garry, [
            (0, "cap_anticipate"), (S(18), "cap_half"), (S(44), "cap_check"), (S(78), "cap_wow"),
            (S(110), "garry_blink"), (S(116), "cap_wow"), (S(250), "garry_deadpan"),
            (S(660), "cap_pleased"), (S(740), "cap_side"), (CUT2, "cap_wow"),
            (S(1000), "garry_blink"), (S(1006), "cap_wow"), (S(1210), "cap_check"),
            (S(1310), "garry_deadpan"), (S(1440), "garry_blink"), (S(1465), "cap_half"),
        ]),
        (lala, [
            (0, "bg_calm"), (CUT1, "skeptical_closed"), (S(385), "shock"), (S(450), "actor_side"),
            (S(658), "actor_laugh"), (S(780), "actor_side"), (CUT2, "shock"), (S(1010), "actor_wow"), (S(1320), "actor_pleased"),
        ]),
        (shop_b, [
            (0, "bg_calm"), (CUT1, "actor_half"), (S(395), "skeptical_closed"), (S(665), "actor_laugh"),
            (CUT2, "actor_wow"), (S(1025), "actor_pleased"),
        ]),
        (villager, [
            (0, "actor_anticipate"), (S(74), "actor_pleased"), (S(120), "actor_laugh"),
            (CUT2, "actor_laugh"), (S(1140), "actor_check"), (S(1195), "actor_half"), (S(1250), "actor_wow"), (S(1310), "actor_laugh"),
        ]),
        (kid, [
            (0, "bg_calm"), (S(180), "actor_laugh"), (S(785), "actor_check"), (CUT2, "actor_laugh"),
            (S(1150), "actor_wow"), (S(1300), "actor_laugh"),
        ]),
    ])

    # 4. Initial Visibility of State Props (toggle cleanly across hard cuts or inside hand swap!)
    for obj in plaza["boom_crates"]:
        _key_vis(obj, 0, False)
        _key_vis(obj, CUT2, True)
    _key_vis(plaza["board_rej"], 0, True)
    _key_vis(plaza["board_rej"], S(68), False)
    _key_vis(plaza["board_any5"], 0, False)
    _key_vis(plaza["board_any5"], S(38), True)
    _key_vis(plaza["board_any5"], S(132), False)
    _key_vis(plaza["board_any5"], CUT2, True)
    _key_vis(plaza["board_any5"], S(1195), False)
    _key_vis(plaza["board_only"], 0, False)
    _key_vis(plaza["board_only"], S(1195), True)
    _key_vis(plaza["board_only"], S(1310), False)
    _key_vis(plaza["board_ledger"], 0, False)
    _key_vis(plaza["board_ledger"], S(132), True)
    _key_vis(plaza["board_ledger"], CUT1, False)
    _key_vis(plaza["board_ledger"], S(1310), True)
    _key_vis(plaza["board_concept"], 0, False)
    _key_vis(plaza["board_concept"], S(1350), True)

    # ------------------------------------------------------------------
    # ACT 1 (Frames 0..302 | 0.00-10.10s @ 1.1x): Hook + ₹15K -> ₹2,000 Cr Flash
    # ------------------------------------------------------------------
    key_root(hero, 0, (-0.56, -0.18, 0.0), 30, "CONSTANT")
    key_root(garry, 0, (0.36, 1.16, 0.12), -16, "CONSTANT")
    key_root(lala, 0, (1.42, 1.52, 0.12), -32, "CONSTANT")
    key_root(shop_b, 0, (-1.35, 1.55, 0.12), 28, "CONSTANT")
    key_root(kid, 0, (1.85, 0.10, 0.0), -30, "CONSTANT")

    # Villager approaches cleanly to FRONT-RIGHT of counter
    walk_world(villager, 0, S(68), (1.68, -0.55, 0.0), (0.56, -0.26, 0.0), -26, stride_frames=10)
    # Kid rushes onto veranda edge behind Villager (`y=+0.16`, zero arm overlap AND inside 9:16 frame!)
    walk_world(kid, S(105), S(188), (1.85, 0.10, 0.0), (1.04, 0.22, 0.0), -28, stride_frames=10)
    applause(kid, S(190), 3, 12)
    walk_world(kid, S(238), S(310), (1.04, 0.22, 0.0), (1.88, -0.45, 0.0), 40, stride_frames=10)

    # Garry lifts Rejected Stamp & slams onto carton cleanly (0..S(42))
    stamp = plaza["stamp"]
    for f, loc in [
        (0, (0.38, 0.96, 0.895)),
        (S(5), (0.38, 0.96, 0.895)),
        (S(12), (0.28, 0.92, 1.09)),
        (S(19), (0.18, 0.88, 1.04)),
        (S(27), (0.18, 0.88, 1.04)),
        (S(35), (0.38, 0.96, 0.895)),
        (S(42), (0.38, 0.96, 0.895)),
    ]:
        stamp.location = loc
        stamp.keyframe_insert("location", frame=f)
    stamp_grip = hold_prop(sc, garry, "R", stamp, (0.0, 0.0, 0.085), reach=1, touch=S(5), release=S(35), clear=S(42))

    perform(garry, [
        (0, (0.04, -0.18, 0.24), (-0.06, -0.14, 0.18), 2, -16, -2, 0.0, 0.0),
        (S(12), (0.06, -0.22, 0.36), (-0.06, -0.14, 0.18), 6, -22, -12, -0.02, 0.0),
        (S(19), (0.08, -0.20, 0.24), (-0.06, -0.14, 0.20), 12, -24, -14, -0.02, 0.02),
        (S(40), (0.02, -0.18, 0.24), (-0.06, -0.14, 0.18), 4, -20, -4, 0.0, 0.01),
        (S(68), (0.08, -0.22, 0.36), (-0.08, -0.20, 0.30), -10, -14, -10, 0.02, 0.05),
        (S(98), (0.10, -0.22, 0.40), (-0.10, -0.22, 0.36), -12, -8, -8, 0.03, 0.04),
        (S(134), (0.06, -0.18, 0.28), (-0.06, -0.16, 0.22), -6, -18, 4, -0.02, 0.02),
        (S(170), (0.08, -0.22, 0.36), (-0.08, -0.20, 0.30), -14, -10, -8, 0.02, 0.04),
        (S(210), (0.04, -0.16, 0.22), (-0.06, -0.14, 0.18), 4, -22, 4, -0.02, 0.02),
        (S(250), (0.08, -0.20, 0.32), (-0.08, -0.18, 0.26), -8, -14, -4, 0.02, 0.03),
        (S(295), (0.02, -0.16, 0.20), (-0.04, -0.12, 0.14), 0, -16, 0, 0.0, 0.01),
    ], mirror=True)
    counterpose(garry, [(0, -4), (S(12), -14), (S(19), 10), (S(42), 0), (S(72), -16), (S(110), 8), (S(168), -12), (S(225), 10), (S(295), 0)])

    b_rej = plaza["board_rej"]
    for f, loc, rz in [
        (0, (-0.12, 0.50, 1.16), 0.0),
        (S(36), (-0.12, 0.50, 1.16), 0.0),
        (S(50), (-0.85, 0.35, 1.75), 1.4),
        (S(66), (-1.80, 0.10, 2.75), 3.4),
    ]:
        b_rej.location = loc
        b_rej.rotation_euler.z = rz
        b_rej.keyframe_insert("location", frame=f)
        b_rej.keyframe_insert("rotation_euler", frame=f)

    b_any = plaza["board_any5"]
    for f, loc in [(S(36), (-0.25, 0.35, 0.75)), (S(52), (-0.08, 0.48, 1.15)), (S(60), (-0.08, 0.48, 1.11))]:
        b_any.location = loc
        b_any.keyframe_insert("location", frame=f)

    chik = plaza["free_chik"]
    _key_vis(chik, 0, True)
    _key_vis(chik, CUT1, False)

    perform(hero, [
        (0, (0.04, -0.20, 0.32), (-0.04, -0.14, 0.16), 6, 20, 4, -0.02, 0.04),
        (S(18), (0.04, -0.22, 0.34), (-0.08, -0.20, 0.28), -8, 28, -8, -0.03, 0.05),
        (S(40), (0.10, -0.24, 0.44), (-0.06, -0.18, 0.38), 4, 18, 10, 0.03, 0.02),
        (S(72), (0.18, -0.22, 0.42), (-0.04, -0.14, 0.22), 6, 32, 12, 0.04, 0.03),
        (S(105), (0.08, -0.18, 0.32), (-0.06, -0.16, 0.24), 4, 24, 4, 0.02, 0.02),
        (S(140), (0.04, -0.22, 0.34), (-0.12, -0.22, 0.38), -6, 16, 8, 0.02, 0.04),
        (S(172), (0.04, -0.18, 0.30), (-0.12, -0.22, 0.42), 2, 24, 6, -0.02, 0.02),
        (S(205), (0.05, -0.22, 0.32), (-0.10, -0.18, 0.34), -4, 28, 10, 0.02, 0.04),
        (S(240), (0.04, -0.18, 0.28), (-0.06, -0.14, 0.20), 6, 18, -4, -0.02, 0.02),
        (S(280), (0.06, -0.20, 0.32), (-0.10, -0.18, 0.32), 0, 22, 4, 0.02, 0.02),
        (S(320), (0.06, -0.18, 0.28), (-0.04, -0.14, 0.18), 0, 14, 0, 0.0, 0.01),
    ])
    counterpose(hero, [(0, 4), (S(18), -12), (S(40), 16), (S(72), 18), (S(110), 4), (S(140), 14), (S(180), -8), (S(215), 14), (S(260), -4), (S(315), 4)])

    perform(villager, [
        (S(69), (0.04, -0.16, 0.22), (-0.04, -0.14, 0.20), 4, 20, 2, 0.0, 0.01),
        (S(74), (0.08, -0.22, 0.34), (-0.08, -0.20, 0.34), 4, 22, 4, 0.0, 0.02),
        (S(94), (0.10, -0.24, 0.42), (-0.08, -0.20, 0.34), 2, 16, 6, 0.02, 0.02),
        (S(135), (0.14, -0.24, 0.46), (-0.04, -0.16, 0.24), -6, 10, 6, 0.02, 0.03),
        (S(168), (0.16, -0.24, 0.42), (-0.06, -0.18, 0.28), -10, -14, -6, 0.01, 0.05),
        (S(202), (0.12, -0.20, 0.38), (-0.04, -0.16, 0.26), 4, 18, 6, -0.02, 0.02),
        (S(238), (0.16, -0.24, 0.44), (-0.04, -0.16, 0.24), -4, -10, -6, 0.01, 0.04),
        (S(278), (0.08, -0.20, 0.32), (-0.04, -0.14, 0.20), 2, 16, 2, 0.0, 0.02),
    ])
    counterpose(villager, [(S(72), 4), (S(110), -10), (S(168), 14), (S(205), -12), (S(242), 10), (S(290), 0)])

    add_idle_life(lala, 0, CUT1 - 5, step=10, base_head=(4, -22, 0))
    add_idle_life(shop_b, 0, CUT1 - 5, step=11, base_head=(2, 20, 0))

    # ------------------------------------------------------------------
    # ACT 2 (Frames CUT1..CUT2-1 | 10.10-27.37s @ 1.1x): Gali Rejection, Crazy Board & Laugh
    # ------------------------------------------------------------------
    key_root(hero, CUT1 - 1, (-0.56, -0.18, 0.0), 30, "CONSTANT")
    key_root(lala, CUT1 - 1, (1.42, 1.52, 0.12), -32, "CONSTANT")
    key_root(shop_b, CUT1 - 1, (-1.35, 1.55, 0.12), 28, "CONSTANT")
    key_root(garry, CUT1 - 1, (0.36, 1.16, 0.12), -16, "CONSTANT")

    walk_world(hero, CUT1, S(390), (16.95, -0.35, 0.0), (17.55, -0.05, 0.0), 28, stride_frames=10)
    key_root(lala, CUT1, (18.65, 1.25, 0.0), -28, "CONSTANT")
    key_root(shop_b, CUT1, (19.45, 1.15, 0.0), -35, "CONSTANT")
    key_root(garry, CUT1, (17.95, 1.38, 0.0), -18, "CONSTANT")

    perform(lala, [
        (S(345), (0.04, -0.16, 0.24), (-0.06, -0.14, 0.18), 4, -22, 0, 0.0, 0.02),
        (S(388), (0.18, -0.26, 0.44), (-0.08, -0.16, 0.24), -8, -32, -8, -0.03, 0.04),
        (S(445), (0.14, -0.22, 0.36), (-0.06, -0.14, 0.20), 6, 18, 4, 0.02, 0.02),
        (S(540), (0.06, -0.18, 0.26), (-0.06, -0.14, 0.16), 2, -26, 0, 0.0, 0.01),
        (S(665), (0.14, -0.24, 0.38), (-0.14, -0.22, 0.36), -14, -18, -12, 0.02, 0.06),
        (S(715), (0.12, -0.22, 0.32), (-0.12, -0.20, 0.30), -10, -24, -8, -0.02, 0.04),
        (S(775), (0.06, -0.16, 0.24), (-0.06, -0.14, 0.18), 2, -20, 0, 0.0, 0.02),
    ])
    perform(shop_b, [
        (S(345), (0.04, -0.16, 0.22), (-0.04, -0.14, 0.16), 2, -28, 2, 0.0, 0.01),
        (S(405), (0.16, -0.24, 0.42), (-0.04, -0.14, 0.18), -6, -34, -6, 0.02, 0.03),
        (S(672), (0.14, -0.24, 0.38), (-0.12, -0.22, 0.34), -12, -20, -10, 0.0, 0.05),
        (S(725), (0.10, -0.20, 0.30), (-0.10, -0.18, 0.28), -8, -24, -6, 0.0, 0.03),
        (S(775), (0.04, -0.14, 0.20), (-0.04, -0.12, 0.14), 0, -18, 0, 0.0, 0.01),
    ])

    gb = gali["gali_board_any5"]
    for f, z in [(CUT1, 0.55), (S(485), 0.55), (S(520), 1.44), (S(535), 1.38)]:
        gb.location.z = z
        gb.keyframe_insert("location", index=2, frame=f)

    perform(hero, [
        (S(395), (0.12, -0.22, 0.42), (-0.06, -0.16, 0.26), 4, 24, 4, 0.0, 0.02),
        (S(465), (0.06, -0.16, 0.28), (-0.04, -0.14, 0.18), 10, 12, 6, -0.02, 0.04),
        (S(515), (0.18, -0.24, 0.56), (-0.12, -0.22, 0.48), -6, -18, 4, 0.0, 0.02),
        (S(580), (0.10, -0.20, 0.36), (-0.04, -0.14, 0.22), 2, 16, 2, 0.02, 0.02),
        (S(680), (0.04, -0.16, 0.22), (-0.04, -0.14, 0.18), 4, 28, 0, 0.0, 0.02),
        (S(785), (0.12, -0.22, 0.32), (-0.06, -0.14, 0.18), 18, -12, 8, 0.02, 0.05),
        (S(845), (0.14, -0.24, 0.38), (-0.06, -0.14, 0.18), 14, 8, 4, 0.0, 0.04),
        (S(898), (0.08, -0.18, 0.28), (-0.04, -0.12, 0.16), 6, 16, 0, 0.0, 0.02),
    ])
    counterpose(hero, [(S(395), 4), (S(515), -10), (S(785), 14), (S(860), 6)])

    key_root(kid, CUT1, (16.0, -0.75, 0.0), 35, "CONSTANT")
    walk_world(kid, S(770), S(895), (16.0, -0.75, 0.0), (17.85, -0.25, 0.0), 35, stride_frames=10)
    key_root(kid, CUT2 - 1, (17.85, -0.25, 0.0), 35, "CONSTANT")
    add_idle_life(garry, CUT1, CUT2 - 6, step=12, base_head=(2, 24, 0))

    # ------------------------------------------------------------------
    # ACT 3 (Frames CUT2..1366 | 27.37-45.57s @ 1.1x): Plaza Rush, Rule Flip & Loop
    # ------------------------------------------------------------------
    key_root(garry, CUT2, (0.46, 1.16, 0.12), -20, "CONSTANT")
    key_root(lala, CUT2, (1.42, 1.52, 0.12), -32, "CONSTANT")
    key_root(shop_b, CUT2, (-1.35, 1.55, 0.12), 28, "CONSTANT")
    key_root(hero, CUT2, (-0.60, -0.18, 0.0), 30, "CONSTANT")

    walk_world(villager, CUT2, S(985), (1.70, -0.55, 0.0), (0.58, -0.24, 0.0), -26, stride_frames=10)
    walk_world(kid, CUT2, S(995), (1.80, 0.08, 0.0), (1.04, 0.22, 0.0), -28, stride_frames=10)
    applause(kid, S(1005), 4, 13)

    perform(garry, [
        (CUT2, (0.08, -0.22, 0.36), (-0.08, -0.20, 0.34), -12, -16, -8, 0.0, 0.05),
        (S(970), (0.14, -0.24, 0.44), (-0.12, -0.22, 0.40), -8, -24, -10, -0.02, 0.04),
        (S(1060), (0.10, -0.20, 0.32), (-0.08, -0.18, 0.28), 4, -18, 4, 0.02, 0.03),
        (S(1195), (0.08, -0.20, 0.28), (-0.06, -0.14, 0.18), -6, -24, 4, 0.02, 0.03),
        (S(1310), (0.12, -0.22, 0.34), (-0.08, -0.18, 0.28), 6, -14, -6, -0.02, 0.04),
        (1320, (0.08, -0.18, 0.26), (-0.06, -0.14, 0.20), -4, -20, 4, 0.02, 0.02),
        (1366, (0.04, -0.18, 0.24), (-0.06, -0.14, 0.18), 2, -16, -2, 0.0, 0.0),
    ], mirror=True)
    counterpose(garry, [(CUT2, -12), (S(980), 10), (S(1100), -4), (1180, 10), (1285, -10), (1366, -4)])

    b_only = plaza["board_only"]
    for f, loc in [(S(1150), (-0.30, 0.30, 1.35)), (S(1195), (-0.08, 0.47, 1.11)), (1366, (-0.08, 0.47, 1.11))]:
        b_only.location = loc
        b_only.keyframe_insert("location", frame=f)

    b_led = plaza["board_ledger"]
    for f, loc in [(S(132), (-0.08, 0.48, 0.95)), (S(160), (-0.08, 0.48, 1.13)), (S(1310), (-0.08, 0.48, 0.98)), (S(1345), (-0.08, 0.48, 1.13))]:
        b_led.location = loc
        b_led.keyframe_insert("location", frame=f)

    b_con = plaza["board_concept"]
    for f, loc in [(S(1350), (-0.02, 0.46, 1.96)), (S(1380), (-0.02, 0.46, 1.72))]:
        b_con.location = loc
        b_con.keyframe_insert("location", frame=f)

    perform(hero, [
        (CUT2, (0.06, -0.20, 0.30), (-0.04, -0.14, 0.20), 2, 22, 2, 0.0, 0.02),
        (S(1087), (0.06, -0.22, 0.34), (-0.08, -0.18, 0.32), 4, 20, 4, 0.02, 0.02),
        (S(1195), (0.06, -0.20, 0.36), (-0.12, -0.20, 0.40), 8, 28, 12, 0.03, 0.03),
        (S(1290), (0.04, -0.18, 0.30), (-0.10, -0.18, 0.32), 2, 18, 4, 0.0, 0.02),
        (1245, (0.05, -0.18, 0.28), (-0.14, -0.22, 0.44), -6, 16, 4, -0.02, 0.03),
        (1300, (0.06, -0.20, 0.34), (-0.10, -0.18, 0.36), 4, 24, 10, 0.02, 0.02),
        (1335, (0.04, -0.18, 0.28), (-0.08, -0.16, 0.26), -4, 18, -2, -0.02, 0.03),
        (1366, (0.04, -0.20, 0.32), (-0.04, -0.14, 0.16), 2, 22, 2, 0.0, 0.02),
    ])
    counterpose(hero, [(CUT2, 6), (S(1195), 16), (1245, -6), (1305, 12), (1366, 4)])

    perform(villager, [
        (S(990), (0.14, -0.24, 0.44), (-0.08, -0.20, 0.32), -6, 12, 6, 0.0, 0.02),
        (S(1140), (0.08, -0.18, 0.28), (-0.04, -0.14, 0.18), 6, -18, 2, -0.02, 0.02),
        (S(1205), (0.16, -0.24, 0.42), (-0.10, -0.22, 0.38), -10, 20, -6, 0.02, 0.04),
        (1195, (0.12, -0.20, 0.38), (-0.04, -0.14, 0.22), -2, 18, 2, 0.0, 0.02),
        (1255, (0.16, -0.24, 0.44), (-0.08, -0.18, 0.34), -8, 10, 8, -0.02, 0.04),
        (1310, (0.10, -0.20, 0.36), (-0.06, -0.16, 0.26), 4, 22, -4, 0.02, 0.02),
        (1366, (0.08, -0.18, 0.30), (-0.04, -0.14, 0.20), 0, 16, 2, 0.0, 0.01),
    ])
    counterpose(villager, [(S(990), 4), (S(1205), 14), (1260, -10), (1320, 8), (1366, 0)])

    add_idle_life(lala, CUT2, TOTAL_FRAMES - 6, step=11, base_head=(2, -24, 0))
    add_idle_life(shop_b, CUT2, TOTAL_FRAMES - 6, step=12, base_head=(2, 22, 0))

    # ------------------------------------------------------------------
    # 5. v9.1 Elbow Plane Alignment, Elbow Arcs & Articulated ink_hand!
    #    Applied AFTER all actor pose_key / perform / counterpose / walk_world keys!
    # ------------------------------------------------------------------
    for actor, sample_f in [(hero, S(38)), (villager, S(96)), (lala, S(388)), (shop_b, S(405))]:
        for side in ("L", "R"):
            align_elbow_plane(sc, actor["arm"], side, sample_f)
    align_elbow_plane(sc, garry["arm"], "L", S(20))
    align_elbow_plane(sc, garry["arm"], "R", S(19), depth=-0.04, lower=0.14)

    # Organic elbow plane arcs for stamp slam, Chik toss, and Villager catch
    pose_elbow_arc(sc, garry["arm"], "R", [(0, 0), (S(12), -22), (S(20), -14), (S(40), 0)])
    pose_elbow_arc(sc, hero["arm"], "R", [(S(36), 0), (S(56), -14), (S(72), 20), (S(94), 0)])
    pose_elbow_arc(sc, villager["arm"], "L", [(S(72), 0), (S(96), 18), (S(124), 8), (S(152), 0)])

    # Forearm-local ink_hand on Hero, Garry, Villager (bend within +-40 deg, twist within +-75 deg)
    garry_r_hand = ink_hand(sc, garry, "R", _dedup_ordered([
        (0, 0.20, 0, 0), (S(5), 0.85, 8, -10), (S(35), 0.82, 12, -10),
        (S(46), 0.16, -14, 10), (S(90), 0.10, -8, 12), (S(170), 0.44, 0, 28),
        (S(260), 0.38, 0, 25), (S(970), 0.18, -12, 16), (1366, 0.25, 0, 0),
    ]))
    garry_l_hand = ink_hand(sc, garry, "L", _dedup_ordered([
        (0, 0.42, 0, 30), (S(82), 0.08, -12, 0), (S(150), 0.35, 0, 25),
        (S(260), 0.44, 0, 35), (S(1195), 0.22, -10, 10), (1366, 0.40, 0, 25),
    ]))
    hero_r_hand = ink_hand(sc, hero, "R", _dedup_ordered([
        (0, 0.72, 10, 0), (S(40), 0.28, -16, 12), (S(72), 0.14, -20, 18),
        (S(96), 0.08, -18, 8), (S(160), 0.40, 0, 24), (S(220), 0.16, -12, 10),
        (S(280), 0.35, 0, 20), (S(515), 0.72, 12, 0), (S(1195), 0.76, 15, 0), (1366, 0.65, 8, 0),
    ]))
    hero_l_hand = ink_hand(sc, hero, "L", _dedup_ordered([
        (0, 0.46, 0, 32), (S(42), 0.80, 8, 0), (S(70), 0.18, -10, 0),
        (S(160), 0.44, 0, 28), (S(220), 0.18, -8, 12), (S(280), 0.42, 0, 28),
        (S(515), 0.72, 10, 0), (1366, 0.45, 0, 28),
    ]))
    villager_l_hand = ink_hand(sc, villager, "L", _dedup_ordered([
        (0, 0.68, 0, 0), (S(96), 0.76, 12, 12), (S(155), 0.66, 6, 10),
        (CUT2, 0.48, 0, 16), (S(1205), 0.72, 10, 12), (1366, 0.65, 0, 0),
    ]))
    villager_r_hand = ink_hand(sc, villager, "R", _dedup_ordered([
        (0, 0.52, 0, 28), (S(78), 0.16, -14, 10), (S(140), 0.44, 0, 25), (1366, 0.48, 0, 24),
    ]))

    # ------------------------------------------------------------------
    # 6. Speed-Guarded RicksClips Camera (`max_travel=1.55`, ONLY 2 Hard Cuts!)
    # ------------------------------------------------------------------
    cam = portrait_camera(sc, [
        # Act 1 (Plaza): Purposeful dolly + height variation
        (0, (-0.08, -2.98, 1.18), (-0.02, 0.55, 1.12), 27.5),
        (S(18), (0.14, -3.38, 1.44), (0.04, 0.58, 1.10), 25.5),
        (S(44), (-0.12, -3.02, 1.18), (-0.04, 0.52, 1.12), 28.0),
        (S(74), (0.16, -3.40, 1.46), (0.06, 0.55, 1.08), 25.5),
        (S(106), (0.12, -2.98, 1.16), (0.08, 0.50, 1.10), 28.0),
        (S(138), (-0.10, -3.36, 1.44), (-0.02, 0.50, 1.14), 26.0),
        (S(172), (0.04, -2.96, 1.16), (0.02, 0.50, 1.14), 28.0),
        (S(206), (0.18, -3.42, 1.46), (0.10, 0.58, 1.12), 25.5),
        (S(242), (-0.08, -3.02, 1.18), (0.02, 0.54, 1.14), 28.0),
        (S(274), (0.12, -3.38, 1.42), (0.04, 0.60, 1.12), 25.5),
        (276, (-0.10, -2.98, 1.16), (0.00, 0.54, 1.12), 27.5),
        (CUT1 - 1, (0.08, -3.34, 1.42), (0.02, 0.62, 1.12), 25.5),
        # Hard Cut #1 -> Act 2 (x=18 Gali Street: ~28-32f dolly & height rhythm!)
        (CUT1, (17.75, -3.05, 1.24), (18.25, 0.65, 1.12), 28.0),
        (334, (18.14, -3.40, 1.46), (18.42, 0.72, 1.14), 25.5),
        (366, (17.76, -2.96, 1.20), (18.25, 0.68, 1.14), 28.5),
        (398, (17.32, -3.34, 1.44), (17.60, 0.55, 1.16), 26.0),
        (430, (17.08, -2.92, 1.18), (17.35, 0.45, 1.16), 28.5),
        (462, (17.36, -3.36, 1.46), (17.65, 0.58, 1.16), 26.0),
        (494, (17.92, -2.98, 1.20), (18.25, 0.72, 1.16), 28.5),
        (526, (18.44, -3.34, 1.44), (18.70, 0.85, 1.18), 26.5),
        (558, (18.56, -2.86, 1.18), (18.85, 0.90, 1.18), 29.0),
        (590, (18.26, -3.32, 1.44), (18.55, 0.82, 1.16), 26.5),
        (622, (18.52, -2.84, 1.18), (18.78, 0.88, 1.16), 29.0),
        (654, (18.10, -3.26, 1.42), (18.40, 0.72, 1.10), 26.5),
        (686, (17.82, -2.88, 1.18), (18.02, 0.55, 0.98), 28.5),
        (718, (17.56, -3.14, 1.38), (17.88, 0.42, 0.92), 26.5),
        (752, (17.55, -2.66, 1.12), (17.85, 0.35, 0.86), 29.0),
        (786, (17.78, -3.12, 1.38), (17.95, 0.45, 0.96), 26.5),
        (CUT2 - 1, (17.62, -2.86, 1.22), (17.90, 0.38, 0.88), 28.5),
        # Hard Cut #2 -> Act 3 (x=0 Plaza Rush, Rule Flip & Loop: ~28-32f rhythm!)
        (CUT2, (0.02, -3.48, 1.46), (0.04, 0.55, 1.12), 24.5),
        (852, (0.20, -3.12, 1.20), (0.08, 0.60, 1.14), 27.0),
        (884, (-0.08, -3.48, 1.44), (0.04, 0.60, 1.14), 25.0),
        (916, (0.18, -3.10, 1.18), (0.06, 0.62, 1.14), 27.0),
        (948, (0.00, -3.46, 1.44), (0.02, 0.58, 1.12), 25.0),
        (980, (0.18, -3.12, 1.20), (0.04, 0.60, 1.12), 27.0),
        (1012, (-0.06, -3.46, 1.44), (0.00, 0.52, 1.12), 25.0),
        (1046, (0.14, -3.10, 1.18), (0.04, 0.55, 1.12), 27.0),
        (1086, (-0.06, -3.44, 1.44), (0.00, 0.48, 1.10), 25.0),
        (1120, (0.12, -3.10, 1.18), (0.02, 0.52, 1.12), 27.0),
        (1154, (-0.06, -3.46, 1.44), (0.02, 0.54, 1.14), 25.0),
        (1188, (0.12, -3.14, 1.20), (0.04, 0.56, 1.14), 27.0),
        (1224, (-0.08, -3.48, 1.46), (0.02, 0.58, 1.18), 24.5),
        (1260, (0.10, -3.12, 1.20), (0.02, 0.56, 1.18), 26.5),
        (1296, (-0.06, -3.46, 1.44), (0.04, 0.56, 1.14), 25.0),
        (1332, (0.08, -3.08, 1.18), (0.02, 0.56, 1.14), 27.0),
        (1366, (-0.08, -2.98, 1.18), (-0.02, 0.55, 1.12), 27.5),
    ], cuts=(CUT1, CUT2), max_travel=1.55)

    # 7. Bake Prop Transfer + Full v9.1 Physical & Screen-Space Arm Audit!
    transfer(sc, chik, [(0, S(72), socket(hero, "FArm.R", (0, 0, 0.08))), (S(96), S(150), socket(villager, "FArm.L", (0, 0, 0.08)))], gravity=7.5)
    print("Stance Villager 0-cut:", check_stance(sc, villager, 0, S(68)), flush=True)
    print("Stance Kid 1:", check_stance(sc, kid, S(105), S(188)), flush=True)
    print("Stance Kid 2:", check_stance(sc, kid, S(238), S(310)), flush=True)
    print("Stance Hero Act2:", check_stance(sc, hero, CUT1, S(390)), flush=True)
    print("Stance Villager Act3:", check_stance(sc, villager, CUT2, S(985)), flush=True)
    print("Stamp contact err:", check_contact(sc, garry, "R", stamp_grip, S(5), S(35), tolerance=0.002), flush=True)
    verify_transfer(sc, chik, [(0, S(72), socket(hero, "FArm.R", (0, 0, 0.08))), (S(96), S(150), socket(villager, "FArm.L", (0, 0, 0.08)))], 0.055)
    for k, (dist, at_f) in clearance(sc, chik, 0.055, [bpy.data.objects[n] for n in ("Ranganathan_Head", "Garry_Head", "Villager_Head")], 0, S(150)).items():
        print(f"Clearance {k}: {dist*1000:.2f} mm at {at_f}", flush=True)

    # v9.1 ArmMeter, wrist_angle, and GripMeter checks across Act 1 hero actions
    meters = {
        "Hero.R": ArmMeter(hero["arm"], "R"),
        "Garry.R": ArmMeter(garry["arm"], "R"),
        "Villager.L": ArmMeter(villager["arm"], "L"),
    }
    hand_objs = [
        (hero, hero_r_hand, "R"), (hero, hero_l_hand, "L"),
        (garry, garry_r_hand, "R"), (garry, garry_l_hand, "L"),
        (villager, villager_l_hand, "L"), (villager, villager_r_hand, "R"),
    ]
    def _mesh_of(ob):
        return ob if ob.type == "MESH" else next(c for c in ob.children_recursive if c.type == "MESH")

    gm_stamp = GripMeter(garry_r_hand, _mesh_of(stamp))
    gm_hero = GripMeter(hero_r_hand, _mesh_of(chik))
    gm_vil = GripMeter(villager_l_hand, _mesh_of(chik))
    peak_wrist = [0.0, 0, ""]
    min_stamp = 999.0
    min_hero_chik = 999.0
    min_vil_chik = 999.0
    for f in range(TOTAL_FRAMES):
        sc.frame_set(f)
        for m in meters.values():
            m.sample(f)
        for r, h, s in hand_objs:
            wa = wrist_angle(r, h, s)
            if wa > peak_wrist[0]:
                peak_wrist = [wa, f, h.name]
        if S(5) <= f <= S(35):
            min_stamp = min(min_stamp, gm_stamp.measure())
        if 0 <= f <= S(72):
            min_hero_chik = min(min_hero_chik, gm_hero.measure())
        if S(96) <= f <= S(150):
            min_vil_chik = min(min_vil_chik, gm_vil.measure())
    print("v9.1 Wrist peak (deg <=42):", peak_wrist, flush=True)
    print("v9.1 ArmMeters:", {k: v.report() for k, v in meters.items()}, flush=True)
    print("v9.1 GripMeter min dist (m): stamp=", round(min_stamp, 4), "hero_chik=", round(min_hero_chik, 4), "vil_chik=", round(min_vil_chik, 4), flush=True)
    for tag, arm_obj, side, prop_obj, fr in [
        ("Garry.R stamp", garry["arm"], "R", stamp, S(19)),
        ("Hero.R chik", hero["arm"], "R", chik, S(68)),
        ("Villager.L chik", villager["arm"], "L", chik, S(96)),
    ]:
        print("v9.1 projected_turn", tag, f"f={fr}:", projected_turn(sc, arm_obj, side, prop_obj, fr), flush=True)

    sc.frame_set(0)
    return sc


def render_stills(sc):
    out = SHORT_DIR / "work" / "stills"
    out.mkdir(parents=True, exist_ok=True)
    sc.render.resolution_x = 576
    sc.render.resolution_y = 1024
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 95
    for f, tag in [
        (0, "00_hook_start"),
        (S(19), "01_stamp_slam"),
        (S(64), "02_any5_board"),
        (S(105), "03_garry_shock_chik"),
        (S(185), "04_ledger_2000cr"),
        (S(388), "05_gali_rejection"),
        (S(535), "06_gali_board"),
        (S(680), "07_shopkeepers_laugh"),
        (S(820), "08_counting_trash"),
        (S(960), "09_crowd_rush"),
        (S(1195), "10_rule_flip"),
        (1260, "11_empire_payoff"),
    ]:
        sc.frame_set(f)
        sc.render.filepath = str(out / f"{tag}.jpg")
        bpy.ops.render.render(write_still=True)


def render_frames(sc, first, last, folder_name, res=(1080, 1920)):
    out = SHORT_DIR / "work" / folder_name
    out.mkdir(parents=True, exist_ok=True)
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 95
    for f in range(first, last + 1):
        path = out / f"f{f:04d}.jpg"
        if path.exists() and path.read_bytes().endswith(b"\xff\xd9"):
            continue
        sc.frame_set(f)
        sc.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = build_scene()
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(WORK_DIR / "chik_sachet.blend"))
    if "--stills" in argv:
        render_stills(sc)
    elif "--preview" in argv:
        render_frames(sc, 0, 269, "frames_preview", res=(576, 1024))
    elif "--final" in argv:
        first = int(argv[argv.index("--first") + 1]) if "--first" in argv else 0
        last = int(argv[argv.index("--last") + 1]) if "--last" in argv else TOTAL_FRAMES - 1
        render_frames(sc, first, last, "frames_final", res=(1080, 1920))
    else:
        render_stills(sc)
