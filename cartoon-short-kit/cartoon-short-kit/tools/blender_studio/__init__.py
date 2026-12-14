"""
GarryDox Reusable Blender 5.3+ EEVEE Production Studio Kit.
Provides:
  - Chintu v2 hero & crowd character rigs (`build_chintu_v2`)
  - Garry Capybara mascot rig (`build_garry_capybara_v2`)
  - 1024px high-contrast face decal generators (`ensure_faces`)
  - Normalized CC0/PolyHaven GLB loaders, PBR shaders, garments, props & concept boards
  - Pose-to-pose BEZIER gait/acting helpers + selective EEVEE shadow budget manager
"""
try:
    from .face_generator import ensure_faces
except ImportError:
    ensure_faces = None
from .chintu_rig import build_chintu_v2, build_garry_capybara_v2, hex_to_linear
from .studio_props import (
    make_ink_mat,
    make_std_mat,
    make_pbr_mat,
    add_box,
    import_glb,
    build_shopping_bag,
    build_toothbrush_box,
    build_perfume_bottle,
    build_garment_on_hanger,
    build_mannequin,
    build_wristwatch,
    build_paper_receipt,
    build_concept_board,
)
from .anim_utils import (
    setup_eevee_scene,
    add_light,
    iter_fcurves,
    set_fcurve_interp,
    pose_key,
    key_root,
    animate_walk_cycle,
    setup_multi_face_swaps,
    cam_key,
    add_idle_life,
    add_camera_kicks_and_drift,
)
from .sets_pro import (
    build_apartment_set,
    build_lab_diorama_set,
    build_brain_clerk_office,
    build_detailed_fridge,
    build_water_bottle,
    build_thought_bulb,
    build_rubber_stamp,
    build_wall_art,
    build_wall_clock,
    build_window_with_sky,
)
from .performance import walk_world, look_beat, seated_pose, check_stance, startle
from .story_design import costume, dress_location
from .prop_acting import hold_prop, check_contact, lift_and_return
from .tea_house import tea_house, kulhad, steam

from .direction import cast_shape, perform, portrait_camera, socket, transfer, verify_transfer, contact_pool
from .bazaar import market, orange

from .articulation import glove, counterpose, applause
from .street_detail import balcony, shopfront, canopy, sky
from .surface_check import clearance

from .kinetics import ink_hand, action, impact, flight, wrist_angle, grip_surface, bend_straw
from .contact_audit import GripMeter, ArmMeter
from .atelier import sunroom, takeaway, lathe

from .silhouette import build as silhouette_hand
from .elbows import align as align_elbow_plane
from .elbows import pose_elbow_arc
