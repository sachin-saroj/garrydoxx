"""Rich RicksClips-grade Highway Dhaba, Strategy War-Room & Cash Commission Office sets + custom hero props."""
import math
import os
import bpy
import bmesh
from mathutils import Vector

try:
    from PIL import Image, ImageDraw
except ImportError:
    Image = ImageDraw = None

from blender_studio.studio_props import (
    make_ink_mat,
    make_std_mat,
    make_pbr_mat,
    add_box,
    import_glb,
    build_concept_board,
)
from blender_studio.sets_pro import (
    make_tile_mat,
    make_textured_wall_mat,
    build_wall_art,
    build_wall_clock,
    build_window_with_sky,
    build_rubber_stamp,
)
try:
    from blender_studio.face_generator import ensure_faces
except ImportError:
    ensure_faces = None


def ensure_custom_faces(faces_dir: str) -> str:
    """Ensure base v2 Chintu/Garry decals + add 3 story-specific 1024px comic expressions."""
    if os.path.exists(os.path.join(faces_dir, "owner_greedy.png")) and os.path.exists(os.path.join(faces_dir, "chintu_angry.png")):
        return faces_dir
    if Image is None:
        raise RuntimeError("Run ensure_custom_faces with system Python (PIL required) before Blender.")
    ensure_faces(faces_dir)
    INK = (40, 24, 20, 255)
    CLEAR_WHITE = (252, 250, 245, 0)
    cx, cy = 512, 530
    ex1, ex2 = cx - 120, cx + 120
    ey = cy - 22

    # 1. chintu_angry.png (V-brows, flaring eyes, furious open yell mouth, anger tic!)
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 52, ey - 122), (ex1 + 48, ey - 78)], fill=INK, width=28)
    d.line([(ex2 + 52, ey - 122), (ex2 - 48, ey - 78)], fill=INK, width=28)
    for ex in (ex1, ex2):
        d.ellipse([ex - 54, ey - 58, ex + 54, ey + 58], fill=(255, 255, 255, 255), outline=INK, width=18)
        d.ellipse([ex - 19, ey - 16, ex + 19, ey + 22], fill=INK)
    # Reddish frustration blush + comic anger mark at temple
    d.ellipse([ex1 - 68, ey + 48, ex1 + 26, ey + 96], fill=(245, 118, 105, 130))
    d.ellipse([ex2 - 26, ey + 48, ex2 + 68, ey + 96], fill=(245, 118, 105, 130))
    d.arc([748, 330, 818, 400], 110, 250, fill=(224, 59, 43, 255), width=16)
    d.arc([785, 365, 855, 435], 200, 340, fill=(224, 59, 43, 255), width=16)
    my = cy + 148
    d.chord([cx - 64, my - 40, cx + 64, my + 60], 180, 360, fill=(158, 34, 34, 255), outline=INK, width=18)
    d.polygon([(cx - 48, my + 12), (cx + 48, my + 12), (cx + 42, my + 32), (cx - 42, my + 32)], fill=(255, 255, 255, 255), outline=INK)
    im.save(os.path.join(faces_dir, "chintu_angry.png"))

    # 2. driver_smug.png (Thick curled handlebar mustache + half-lidded cool smirk + chewing toothpick grin)
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 48, ey - 84), (ex1 + 42, ey - 94)], fill=INK, width=24)
    d.line([(ex2 - 42, ey - 94), (ex2 + 48, ey - 84)], fill=INK, width=24)
    for ex in (ex1, ex2):
        d.ellipse([ex - 36, ey - 32, ex + 36, ey + 34], fill=INK)
        d.rectangle([ex - 46, ey - 50, ex + 46, ey - 10], fill=(252, 250, 245, 255))
        d.line([(ex - 46, ey - 10), (ex + 46, ey - 10)], fill=INK, width=20)
    d.ellipse([ex1 - 68, ey + 48, ex1 + 22, ey + 96], fill=(255, 178, 178, 115))
    d.ellipse([ex2 - 22, ey + 48, ex2 + 68, ey + 96], fill=(255, 178, 178, 115))
    my = cy + 135
    # Bold handlebar mustache
    d.chord([cx - 125, my - 56, cx + 6, my + 12], 190, 360, fill=INK)
    d.chord([cx - 6, my - 56, cx + 125, my + 12], 180, 350, fill=INK)
    d.arc([cx - 148, my - 64, cx - 86, my - 10], 70, 260, fill=INK, width=18)
    d.arc([cx + 86, my - 64, cx + 148, my - 10], 280, 110, fill=INK, width=18)
    # Smug toothy grin beneath mustache
    d.chord([cx - 56, my - 6, cx + 56, my + 58], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(faces_dir, "driver_smug.png"))

    # 3. owner_greedy.png (Wide rupee-happy eyebrows + curly mustache + big sly grin)
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 48, ey - 110), (ex1 + 44, ey - 122)], fill=INK, width=24)
    d.line([(ex2 - 44, ey - 122), (ex2 + 48, ey - 110)], fill=INK, width=24)
    for ex in (ex1, ex2):
        d.ellipse([ex - 48, ey - 50, ex + 48, ey + 50], fill=(255, 255, 255, 255), outline=INK, width=18)
        d.ellipse([ex - 18, ey - 18, ex + 18, ey + 18], fill=INK)
    my = cy + 135
    d.chord([cx - 108, my - 50, cx + 4, my + 6], 185, 360, fill=INK)
    d.chord([cx - 4, my - 50, cx + 108, my + 6], 180, 355, fill=INK)
    d.chord([cx - 60, my - 4, cx + 60, my + 64], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(faces_dir, "owner_greedy.png"))
    return faces_dir


def _add_cyl(scene, name, r, depth, loc, mat, verts=20, rot=(0, 0, 0), bevel=0.0, ink_t=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    if bevel > 0:
        bv = o.modifiers.new("Bevel", "BEVEL")
        bv.width = bevel
        bv.segments = 2
    if ink_t > 0:
        o.data.materials.append(make_ink_mat())
        s = o.modifiers.new("Ink", "SOLIDIFY")
        s.thickness = ink_t
        s.offset = 1.0
        s.use_flip_normals = True
        s.material_offset = len(o.data.materials) - 1
    return o


def build_paani_bottle(scene, name="PaaniBottle", scale=1.0):
    """Translucent cyan water bottle with bold red ₹20 price collar & white twist cap."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.scale = (scale, scale, scale)
    water_m = make_std_mat(f"{name}_Water", "#4ecdf5", rough=0.14, emit=0.20, alpha=0.82)
    cap_m = make_std_mat(f"{name}_Cap", "#fcfaf5", rough=0.35, emit=0.15)
    lbl_m = make_std_mat(f"{name}_Label", "#e63946", rough=0.45, emit=0.35)
    txt_m = make_std_mat(f"{name}_Txt", "#fff8dc", rough=0.3, emit=0.9)

    _add_cyl(scene, f"{name}_Body", 0.044, 0.165, (0, 0, 0.085), water_m, verts=18, bevel=0.008, ink_t=0.003).parent = holder
    _add_cyl(scene, f"{name}_Band", 0.046, 0.056, (0, 0, 0.095), lbl_m, verts=18).parent = holder
    _add_cyl(scene, f"{name}_Neck", 0.020, 0.036, (0, 0, 0.180), water_m, verts=14).parent = holder
    _add_cyl(scene, f"{name}_CapObj", 0.023, 0.026, (0, 0, 0.204), cap_m, verts=14, ink_t=0.002).parent = holder
    bpy.ops.object.text_add(location=(0, -0.048, 0.082), rotation=(math.radians(90), 0, 0))
    t = bpy.context.active_object
    t.data.body = "₹20"
    t.data.align_x = "CENTER"
    t.data.size = 0.040
    t.data.extrude = 0.003
    t.data.materials.append(txt_m)
    t.parent = holder
    return holder


def build_indian_khaat(scene, name="DhabaKhaat", loc=(0, 0, 0), rot_z_deg=0.0):
    """Authentic bamboo/teakwood Indian Charpoy (Khaat) with crisscrossing woven rope webbing."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    holder.rotation_euler = (0, 0, math.radians(rot_z_deg))

    wood_m = make_std_mat(f"{name}_Wood", "#6b4226", rough=0.55)
    rope_a = make_std_mat(f"{name}_RopeA", "#dfca9f", rough=0.78, emit=0.06)
    rope_b = make_std_mat(f"{name}_RopeB", "#c7ab76", rough=0.80, emit=0.05)

    kw, kd, kh = 1.68, 0.88, 0.42
    # 4 turned corner legs
    for sx in (-kw * 0.45, kw * 0.45):
        for sy in (-kd * 0.43, kd * 0.43):
            _add_cyl(scene, f"{name}_Leg_{sx:.2f}_{sy:.2f}", 0.042, kh, (sx, sy, kh * 0.5), wood_m, verts=12, ink_t=0.003).parent = holder
    # 4 perimeter rails
    add_box(scene, f"{name}_RailF", (kw, 0.065, 0.075), (0, -kd * 0.43, kh - 0.02), wood_m, bevel=0.012, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_RailB", (kw, 0.065, 0.075), (0,  kd * 0.43, kh - 0.02), wood_m, bevel=0.012, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_RailL", (0.065, kd, 0.075), (-kw * 0.45, 0, kh - 0.02), wood_m, bevel=0.012, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_RailR", (0.065, kd, 0.075), ( kw * 0.45, 0, kh - 0.02), wood_m, bevel=0.012, ink_t=0.003).parent = holder

    # Woven crisscrossed rope straps
    for i in range(13):
        x = -kw * 0.41 + (kw * 0.82) * (i / 12.0)
        add_box(scene, f"{name}_Warp_{i}", (0.026, kd * 0.84, 0.014), (x, 0, kh - 0.005), rope_a if i % 2 == 0 else rope_b, bevel=0.003).parent = holder
    for j in range(7):
        y = -kd * 0.37 + (kd * 0.74) * (j / 6.0)
        add_box(scene, f"{name}_Weft_{j}", (kw * 0.88, 0.028, 0.014), (0, y, kh + 0.004), rope_b if j % 2 == 0 else rope_a, bevel=0.003).parent = holder

    # Cozy folded red-check pillow/gadda on left side of khaat
    add_box(scene, f"{name}_Pillow", (0.32, 0.44, 0.095), (-0.56, 0.02, kh + 0.052),
            make_std_mat(f"{name}_PilM", "#c94a38", rough=0.75, emit=0.08), bevel=0.028, ink_t=0.003).parent = holder
    return holder


def build_vip_thali(scene, name="VIPThali", loc=(0, 0, 0)):
    """Overflowing Steel VIP Maharaja Thali (pulao, dal, paneer, naan, gulab jamun & kulhad chai)."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc

    steel = make_std_mat(f"{name}_Steel", "#d2dbe3", rough=0.22, metal=0.88, emit=0.08)
    rice = make_std_mat(f"{name}_Rice", "#fff7d6", rough=0.72, emit=0.14)
    dal = make_std_mat(f"{name}_Dal", "#f5a623", rough=0.38, emit=0.18)
    curry = make_std_mat(f"{name}_Paneer", "#d94f26", rough=0.38, emit=0.14)
    naan = make_std_mat(f"{name}_Naan", "#e6b97a", rough=0.75, emit=0.10)
    kulhad = make_std_mat(f"{name}_Kulhad", "#b55a35", rough=0.78, emit=0.06)
    chai = make_std_mat(f"{name}_Chai", "#c98349", rough=0.35, emit=0.15)

    # Outer rimmed plate
    _add_cyl(scene, f"{name}_Plate", 0.22, 0.016, (0, 0, 0.008), steel, verts=28, ink_t=0.003).parent = holder
    bpy.ops.mesh.primitive_torus_add(major_radius=0.215, minor_radius=0.012, location=(0, 0, 0.018))
    rim = bpy.context.active_object; rim.data.materials.append(steel); rim.parent = holder

    # Rice mound
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.075, location=(-0.03, -0.04, 0.024))
    r_m = bpy.context.active_object; r_m.scale = (1.15, 1.0, 0.58); bpy.ops.object.transform_apply(scale=True)
    r_m.data.materials.append(rice); r_m.parent = holder

    # 3 Katori bowls filled with Dal, Paneer, Sweets
    for ki, (kx, ky, km) in enumerate([(-0.08, 0.08, dal), (0.04, 0.09, curry), (0.11, 0.01, naan)]):
        _add_cyl(scene, f"{name}_Kat_{ki}", 0.045, 0.038, (kx, ky, 0.028), steel, verts=16, ink_t=0.002).parent = holder
        _add_cyl(scene, f"{name}_Food_{ki}", 0.039, 0.012, (kx, ky, 0.044), km, verts=16).parent = holder

    # Warm Kulhad Chai right next to thali!
    _add_cyl(scene, f"{name}_Cup", 0.040, 0.090, (0.26, -0.06, 0.045), kulhad, verts=14, ink_t=0.003).parent = holder
    _add_cyl(scene, f"{name}_ChaiTop", 0.034, 0.010, (0.26, -0.06, 0.086), chai, verts=14).parent = holder
    return holder


def build_sleeper_bus(scene, name="SleeperBus", loc=(0, 0, 0), rot_z_deg=0.0):
    """Stylized Highway Sleeper Bus with glowing warm headlights, passenger windows & roof luggage."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    holder.rotation_euler = (0, 0, math.radians(rot_z_deg))

    body_m = make_std_mat(f"{name}_Blue", "#1f5a8c", rough=0.38, emit=0.08)
    cream_m = make_std_mat(f"{name}_Cream", "#f5efe0", rough=0.42, emit=0.10)
    stripe_m = make_std_mat(f"{name}_Stripe", "#f28f27", rough=0.40, emit=0.20)
    win_m = make_std_mat(f"{name}_Win", "#1c2d42", rough=0.15, emit=0.28)
    glow_m = make_std_mat(f"{name}_HeadGlow", "#fff0a8", rough=0.1, emit=4.2)
    beam_m = make_std_mat(f"{name}_Beam", "#ffe694", rough=0.4, emit=0.32, alpha=0.09)
    tire_m = make_std_mat(f"{name}_Tire", "#1e1f24", rough=0.82)
    steel_m = make_std_mat(f"{name}_Chrome", "#cfd8e0", rough=0.22, metal=0.85)

    # Main bus chassis & upper cabin (length 5.6m along X, width 2.15m along Y, height 2.95m)
    add_box(scene, f"{name}_LowerBody", (5.6, 2.16, 1.05), (0, 0, 0.90), body_m, bevel=0.06, ink_t=0.008).parent = holder
    add_box(scene, f"{name}_UpperBody", (5.5, 2.12, 1.38), (0, 0, 2.08), cream_m, bevel=0.06, ink_t=0.008).parent = holder
    add_box(scene, f"{name}_StripeB", (5.58, 2.19, 0.20), (0, 0, 1.38), stripe_m, bevel=0.02).parent = holder

    # Roof luggage carrier + travel bags
    add_box(scene, f"{name}_Rack", (3.6, 1.75, 0.12), (-0.4, 0, 2.82), steel_m, bevel=0.015, ink_t=0.004).parent = holder
    for bi, (bx, bcol) in enumerate([(-1.2, "#c94a38"), (-0.3, "#2b8a6b"), (0.5, "#d4942a")]):
        add_box(scene, f"{name}_Bag_{bi}", (0.72, 0.95, 0.36), (bx, 0, 3.04),
                make_std_mat(f"{name}_Lug_{bi}", bcol, rough=0.65), bevel=0.05, ink_t=0.004).parent = holder

    # Side sleeper windows + Front windshield + glowing "DELHI -> JAIPUR" board
    for wi in range(5):
        wx = -1.9 + wi * 0.96
        add_box(scene, f"{name}_WinS_{wi}", (0.74, 2.16, 0.62), (wx, 0, 2.12), win_m, bevel=0.02).parent = holder
    add_box(scene, f"{name}_Windshield", (0.10, 1.78, 0.88), (2.75, 0, 2.02), win_m, bevel=0.03).parent = holder
    add_box(scene, f"{name}_RouteSign", (0.08, 1.25, 0.24), (2.76, 0, 2.62),
            make_std_mat(f"{name}_RouteBg", "#141822", emit=0.2), bevel=0.01).parent = holder
    bpy.ops.object.text_add(location=(2.82, 0, 2.55), rotation=(math.radians(90), 0, math.radians(90)))
    rt = bpy.context.active_object
    rt.data.body = "DELHI -> JAIPUR"
    rt.data.align_x = "CENTER"
    rt.data.size = 0.14
    rt.data.materials.append(make_std_mat(f"{name}_RouteTxt", "#ffb732", emit=2.4))
    rt.parent = holder

    # Glowing Dual Headlights + soft light beam cones projecting ahead (+X local)
    for hy in (-0.72, 0.72):
        _add_cyl(scene, f"{name}_HL_{hy:.2f}", 0.14, 0.08, (2.79, hy, 0.74), glow_m, verts=16,
                 rot=(0, math.radians(90), 0)).parent = holder
        bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=0.48, radius2=0.14, depth=1.9,
                                        location=(3.75, hy, 0.54), rotation=(0, math.radians(-86), 0))
        bm_o = bpy.context.active_object
        bm_o.data.materials.append(beam_m)
        bm_o.parent = holder

    # 4 Wheels
    for wx in (-1.65, 1.65):
        for wy in (-1.02, 1.02):
            _add_cyl(scene, f"{name}_Whl_{wx:.1f}_{wy:.1f}", 0.42, 0.26, (wx, wy, 0.42), tire_m, verts=20,
                     rot=(math.radians(90), 0, 0), bevel=0.03, ink_t=0.005).parent = holder
            _add_cyl(scene, f"{name}_Hub_{wx:.1f}_{wy:.1f}", 0.20, 0.28, (wx, wy, 0.42), steel_m, verts=14,
                     rot=(math.radians(90), 0, 0)).parent = holder
    return holder


def build_cash_stack(scene, name="CashBundle", loc=(0, 0, 0), rot_z_deg=0.0):
    """Vibrant crisp stack of green/gold ₹500 cash notes + stacked brass coins."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    holder.rotation_euler = (0, 0, math.radians(rot_z_deg))

    note_m = make_std_mat(f"{name}_Note", "#59b36b", rough=0.48, emit=0.22)
    band_m = make_std_mat(f"{name}_Band", "#f5e396", rough=0.45, emit=0.18)
    coin_m = make_std_mat(f"{name}_Coin", "#f5c242", rough=0.25, metal=0.88, emit=0.25)

    for ni in range(4):
        add_box(scene, f"{name}_Stk_{ni}", (0.16, 0.082, 0.018), (0, 0, 0.01 + ni * 0.019),
                note_m, bevel=0.003, rot=(0, 0, math.radians((ni - 1.5) * 3.0)), ink_t=0.002).parent = holder
    add_box(scene, f"{name}_Strap", (0.038, 0.088, 0.082), (0, 0, 0.042), band_m, bevel=0.003).parent = holder
    for ci in range(5):
        _add_cyl(scene, f"{name}_Coin_{ci}", 0.028, 0.012, (0.15, (ci % 2) * 0.02 - 0.01, 0.006 + ci * 0.013),
                 coin_m, verts=16, ink_t=0.002).parent = holder
    return holder


def build_dhaba_exterior_set(scene, assets_dir, origin=(0.0, 0.0, 0.0)):
    """Set 1 (x=0): 2 AM Highway Asphalt + Parked Sleeper Bus + Warm Lit Dhaba Veranda + Bamboo Khaat."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")

    road_m = make_tile_mat("Dha_Road", "#2a3140", "#242a37", "#363e4f", scale=2.2, rough=0.72)
    gravel_m = make_textured_wall_mat("Dha_Gravel", "#5c4d3e", "#4a3d31", rough=0.88, noise_scale=12.0)
    stripe_m = make_std_mat("Dha_RoadLine", "#f2b830", rough=0.5, emit=0.28)
    brick_m = make_pbr_mat("Dha_Brick", os.path.join(tex_dir, "medieval_blocks_02"), scale=(2.2, 2.2, 2.2), tint_hex="#b85d43", rough_bias=0.1)
    wood_m = make_std_mat("Dha_Timber", "#5e3b22", rough=0.58)
    tin_m = make_std_mat("Dha_TinRoof", "#4e6173", rough=0.45, metal=0.55)
    bulb_m = make_std_mat("Dha_FestoonBulb", "#ffd875", rough=0.15, emit=4.8)
    sign_bg = make_std_mat("Dha_SignBg", "#c93b2b", rough=0.42, emit=0.25)
    sign_txt = make_std_mat("Dha_SignTxt", "#ffe47a", rough=0.2, emit=2.6)
    chalk_m = make_std_mat("Dha_Chalk", "#1c2a24", rough=0.75, emit=0.08)

    # Highway tarmac (left/front) + Dhaba raised courtyard apron (right/back)
    add_box(scene, "Dha_RoadSlab", (14.0, 12.0, 0.14), (ox - 2.0, oy - 3.6, oz - 0.07), road_m, bevel=0.0)
    add_box(scene, "Dha_Courtyard", (9.2, 6.2, 0.16), (ox + 0.5, oy + 0.3, oz - 0.06), gravel_m, bevel=0.02)
    for lx in range(-6, 5, 2):
        add_box(scene, f"Dha_YellowDash_{lx}", (1.1, 0.14, 0.02), (ox + lx, oy - 3.4, oz + 0.005), stripe_m, bevel=0.0)

    # Night Backdrop Sky Wall & Highway Trees + Highway Signpost + Sleeper Bus
    sky_backdrop = make_std_mat("Dha_NightSky", "#192642", rough=0.95, emit=0.45)
    add_box(scene, "Dha_SkyWall", (18.0, 0.25, 9.0), (ox - 1.0, oy + 4.8, oz + 4.2), sky_backdrop, bevel=0.0)
    # Soft crescent moon glow disc
    _add_cyl(scene, "Dha_Moon", 0.58, 0.06, (ox - 4.2, oy + 4.5, oz + 4.3),
             make_std_mat("Dha_MoonM", "#fff4c9", emit=2.2), verts=28, rot=(math.radians(90), 0, 0))

    import_glb(scene, "nature/tree_oak.glb", assets_dir, "Dha_TreeL", (ox - 5.2, oy + 2.1, oz), target_height=4.4)
    import_glb(scene, "nature/tree_detailed.glb", assets_dir, "Dha_TreeR", (ox + 4.3, oy + 2.2, oz), target_height=4.1)
    import_glb(scene, "city-roads/sign-highway-detailed.glb", assets_dir, "Dha_SignPost", (ox - 2.6, oy - 1.9, oz), target_height=2.3, rot_deg=(0, 0, -25))
    import_glb(scene, "mint-cc0/orange-traffic-cone.glb", assets_dir, "Dha_Cone1", (ox - 1.65, oy - 2.35, oz), target_height=0.58)

    # Parked Sleeper Bus clearly staged on left shoulder (`never blocking veranda center`)
    bus = build_sleeper_bus(scene, "Dha_Bus", loc=(ox - 4.10, oy - 1.35, oz), rot_z_deg=-22.0)
    bus.scale = (0.82, 0.82, 0.82)

    # Covered Highway Dhaba Building (pillars strictly at edges so characters NEVER clip a post!)
    add_box(scene, "Dha_BackWall", (7.4, 0.24, 3.2), (ox + 0.5, oy + 2.6, oz + 1.60), brick_m, bevel=0.01)
    add_box(scene, "Dha_SideWallR", (0.24, 4.4, 3.2), (ox + 4.1, oy + 0.5, oz + 1.60), brick_m, bevel=0.01)
    for px, py in [(-2.65, -0.85), (2.75, -0.85), (3.95, -0.85)]:
        _add_cyl(scene, f"Dha_Pillar_{px:.1f}", 0.085, 2.75, (ox + px, oy + py, oz + 1.38), wood_m, verts=12, ink_t=0.004)
    add_box(scene, "Dha_Roof", (7.6, 4.1, 0.12), (ox + 0.65, oy + 0.85, oz + 2.86), tin_m, bevel=0.02, rot=(math.radians(7), 0, 0), ink_t=0.005)

    # 11 Glowing Warm Edison Festoon Bulbs strung under eaves!
    for bi in range(11):
        bx = ox - 2.2 + bi * 0.56
        sag = -0.10 * math.sin((bi % 5) / 4.0 * math.pi)
        _add_cyl(scene, f"Dha_Cord_{bi}", 0.008, 0.14 + abs(sag), (bx, oy - 0.85, oz + 2.58 + sag * 0.5), wood_m, verts=8)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.068, location=(bx, oy - 0.85, oz + 2.48 + sag))
        bo = bpy.context.active_object; bo.name = f"Dha_Bulb_{bi}"; bo.data.materials.append(bulb_m)

    # Bold "SHARMA DHABA 24x7" Signboard on fascia
    add_box(scene, "Dha_SignBox", (3.6, 0.14, 0.66), (ox + 0.6, oy - 0.92, oz + 3.12), sign_bg, bevel=0.02, ink_t=0.005)
    bpy.ops.object.text_add(location=(ox + 0.6, oy - 1.00, oz + 2.98), rotation=(math.radians(90), 0, 0))
    st = bpy.context.active_object
    st.data.body = "SHARMA DHABA 24x7"
    st.data.align_x = "CENTER"
    st.data.size = 0.25
    st.data.extrude = 0.015
    st.data.materials.append(sign_txt)

    # Dhaba Tea & Food Counter (RIGHT side x=+1.45, y=-0.05) + Brass Kettle + Steel Pan + ₹40 Sign!
    import_glb(scene, "cafe-retail/kitchenBar.glb", assets_dir, "Dha_Counter", (ox + 1.45, oy - 0.05, oz), target_height=0.95, rot_deg=(0, 0, 0))
    import_glb(scene, "polyhaven/vintage_electric_kettle/vintage_electric_kettle.gltf", assets_dir, "Dha_Kettle", (ox + 1.92, oy + 0.02, oz + 0.95), target_height=0.30, rot_deg=(0, 0, -35))
    import_glb(scene, "polyhaven/brass_pan_01/brass_pan_01.gltf", assets_dir, "Dha_BrassPan", (ox + 0.98, oy + 0.02, oz + 0.96), target_height=0.11, rot_deg=(0, 0, 25))
    import_glb(scene, "polyhaven/brass_diya_lantern.glb", assets_dir, "Dha_Lantern", (ox + 0.35, oy - 0.85, oz + 2.15), target_height=0.45)

    # Chalkboard Rate Card (`WATER: ₹40 | THALI: 2X RATE`) cleanly right of Owner
    rate_bg = add_box(scene, "Dha_RateBoard", (0.86, 0.05, 0.56), (ox + 2.12, oy - 0.36, oz + 1.24), chalk_m, bevel=0.01, ink_t=0.003)
    bpy.ops.object.text_add(location=(ox + 2.12, oy - 0.395, oz + 1.15), rotation=(math.radians(90), 0, 0))
    rt2 = bpy.context.active_object
    rt2.data.body = "WATER ₹40\nTHALI 2X RATE"
    rt2.data.align_x = "CENTER"
    rt2.data.size = 0.088
    rt2.data.extrude = 0.004
    rt2.data.materials.append(make_std_mat("Dha_RateTxt", "#ffdf6b", emit=1.6))

    # VIP Driver Charpoy (Khaat) clearly framed on LEFT side of veranda (x=-1.15, y=+0.55) + Overflowing VIP Thali!
    khaat = build_indian_khaat(scene, "Dha_DriverKhaat", loc=(ox - 1.15, oy + 0.65, oz), rot_z_deg=12.0)
    thali = build_vip_thali(scene, "Dha_VIPThali", loc=(ox - 0.88, oy + 0.45, oz + 0.435))

    # Stack of crates + water dispenser barrel on back wall (lived-in clutter!)
    import_glb(scene, "polyhaven/Barrel_01.glb", assets_dir, "Dha_Barrel", (ox + 3.05, oy + 1.65, oz), target_height=0.88)
    import_glb(scene, "cafe-retail/stoolBar.glb", assets_dir, "Dha_Stool1", (ox + 0.55, oy + 0.65, oz), target_height=0.62)

    # Hero Floating Concept Board centered clearly behind Characters for Reveal (`f 940..1075`)
    cboard = build_concept_board(scene, "Dha_ConceptBoard", title="THE CAPTIVE FUNNEL", sub="DRIVER FREE THALI  ·  PASSENGER 2X BILL", loc=(ox - 0.02, oy + 1.15, oz + 0.14))
    return {"bus": bus, "khaat": khaat, "thali": thali, "rate_board": rate_bg, "concept_board": cboard}


def build_strategy_room_set(scene, assets_dir, origin=(22.0, 0.0, 0.0)):
    """Set 2 (x=22): Business Funnel War-Room (NO ADS phone + Animated Toy Bus + 12 Passenger Pawns + Steering Wheel)."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    walnut_m = make_pbr_mat("Str_Floor", os.path.join(tex_dir, "american_walnut_veneer"), scale=(2.5, 2.5, 2.5))
    wall_m = make_textured_wall_mat("Str_Wall", "#204754", "#183742", rough=0.72)
    wood_m = make_std_mat("Str_Trim", "#634128", rough=0.50)

    add_box(scene, "Str_Floor", (7.4, 7.4, 0.12), (ox, oy, oz - 0.06), walnut_m, bevel=0.0)
    add_box(scene, "Str_WallB", (7.4, 0.18, 3.6), (ox, oy + 2.6, oz + 1.8), wall_m, bevel=0.0)
    add_box(scene, "Str_WallL", (0.18, 7.4, 3.6), (ox - 3.5, oy, oz + 1.8), wall_m, bevel=0.0)
    add_box(scene, "Str_WallR", (0.18, 7.4, 3.6), (ox + 3.5, oy, oz + 1.8), wall_m, bevel=0.0)
    add_box(scene, "Str_Base", (7.0, 0.06, 0.20), (ox, oy + 2.48, oz + 0.10), wood_m, bevel=0.005)

    build_window_with_sky(scene, "Str_Win", (ox - 2.1, oy + 2.46, oz + 1.85), rot_deg=(0, 0, 180))
    build_wall_art(scene, "Str_Chart", (ox + 2.1, oy + 2.46, oz + 1.85), rot_deg=(0, 0, 180), size=(0.95, 0.65),
                   art_hex="#1c3547", accent_hex="#5ce1e6")
    import_glb(scene, "mint-cc0/wooden-bookshelf.glb", assets_dir, "Str_Books", (ox + 2.4, oy + 1.9, oz), target_height=1.90, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/wooden-office-desk.glb", assets_dir, "Str_Desk", (ox, oy - 0.15, oz), target_height=0.78, rot_deg=(0, 0, 180))

    # Big Glowing Wall Screen raised high so neither characters nor steering wheel block text!
    scr = add_box(scene, "Str_Screen", (2.25, 0.08, 0.78), (ox + 0.0, oy + 2.38, oz + 2.18),
                  make_std_mat("Str_ScrBg", "#141d29", rough=0.35, emit=0.25), bevel=0.015, ink_t=0.004)
    bpy.ops.object.text_add(location=(ox + 0.0, oy + 2.33, oz + 2.12), rotation=(math.radians(90), 0, 0))
    st = bpy.context.active_object; st.data.body = "ADS SPEND: ₹0\n1 BUS = 30-40 LOG"; st.data.align_x = "CENTER"
    st.data.size = 0.135; st.data.extrude = 0.008
    st.data.materials.append(make_std_mat("Str_ScrTxt", "#5ce1e6", emit=2.4))

    # Table LEFT: Giant Smartphone showing Ad + Red "X" Strike
    import_glb(scene, "mint-cc0/modern-smartphone.glb", assets_dir, "Str_Phone", (ox - 0.68, oy - 0.25, oz + 0.78), target_height=0.36, rot_deg=(0, 0, 18))
    x_mat = make_std_mat("Str_RedX", "#ff3b3b", rough=0.30, emit=2.4)
    red_x = bpy.data.objects.new("Str_NoAdX", None); scene.collection.objects.link(red_x)
    red_x.location = (ox - 0.68, oy - 0.30, oz + 0.98)
    for ang in (45, -45):
        add_box(scene, f"Str_XBar_{ang}", (0.34, 0.04, 0.055), (0, 0, 0), x_mat, bevel=0.004, rot=(0, math.radians(ang), 0), ink_t=0.002).parent = red_x

    # Table RIGHT: Curved Toy Road Diorama + Toy Bus + Mini Dhaba Arch + 12 Crowd Pawns + Steering Wheel!
    road_m = make_std_mat("Str_ToyRoad", "#303644", rough=0.65)
    add_box(scene, "Str_DioPad", (1.20, 0.66, 0.035), (ox + 0.26, oy - 0.18, oz + 0.80),
            make_std_mat("Str_DioWood", "#4d3320", rough=0.5), bevel=0.008, ink_t=0.003)
    add_box(scene, "Str_RoadStrip", (1.06, 0.24, 0.016), (ox + 0.26, oy - 0.18, oz + 0.822), road_m, bevel=0.003)
    # Mini Dhaba Gate on right end of diorama
    dh_gold = make_std_mat("Str_GateGold", "#f5a623", rough=0.35, emit=0.35)
    add_box(scene, "Str_MiniArchL", (0.04, 0.04, 0.28), (ox + 0.72, oy - 0.29, oz + 0.96), dh_gold, bevel=0.003, ink_t=0.002)
    add_box(scene, "Str_MiniArchR", (0.04, 0.04, 0.28), (ox + 0.72, oy - 0.07, oz + 0.96), dh_gold, bevel=0.003, ink_t=0.002)
    add_box(scene, "Str_MiniArchTop", (0.06, 0.32, 0.08), (ox + 0.72, oy - 0.18, oz + 1.12),
            make_std_mat("Str_MiniSign", "#e03b2b", emit=0.4), bevel=0.004, ink_t=0.002)

    # Toy Miniature Bus with side windows, headlights & rubber tires!
    toy_bus = bpy.data.objects.new("Str_ToyBus", None); scene.collection.objects.link(toy_bus)
    toy_bus.location = (ox - 0.16, oy - 0.18, oz + 0.83)
    add_box(scene, "Str_TB_Body", (0.30, 0.13, 0.09), (0, 0, 0.065),
            make_std_mat("Str_TB_Col", "#1f5a8c", rough=0.35, emit=0.18), bevel=0.010, ink_t=0.003).parent = toy_bus
    add_box(scene, "Str_TB_Top", (0.29, 0.125, 0.065), (0, 0, 0.138),
            make_std_mat("Str_TB_Cream", "#fcfaf5", rough=0.40), bevel=0.008, ink_t=0.002).parent = toy_bus
    add_box(scene, "Str_TB_WinStrip", (0.24, 0.132, 0.032), (-0.01, 0, 0.140),
            make_std_mat("Str_TB_Win", "#1c2d42", emit=0.35), bevel=0.002).parent = toy_bus
    add_box(scene, "Str_TB_Stripe", (0.304, 0.134, 0.018), (0, 0, 0.095),
            make_std_mat("Str_TB_Str", "#f28f27", emit=0.25), bevel=0.002).parent = toy_bus
    for wx in (-0.09, 0.09):
        for wy in (-0.062, 0.062):
            _add_cyl(scene, f"Str_TB_Wh_{wx:.2f}_{wy:.2f}", 0.025, 0.022, (wx, wy, 0.025),
                     make_std_mat("Str_TB_Tire", "#1a1b20"), verts=14, rot=(math.radians(90), 0, 0)).parent = toy_bus

    # 12 Colorful Tiny Passenger Pawns waiting / spilling toward mini dhaba
    pawn_cols = ["#ff6b6b", "#4ecdc4", "#ffe66d", "#6c5ce7", "#ff9f43", "#2ecc71"]
    pawns = []
    for pi in range(12):
        px = ox + 0.06 + (pi % 4) * 0.12
        py = oy - 0.36 + (pi // 4) * 0.16
        pm = make_std_mat(f"Str_PawnM_{pi%6}", pawn_cols[pi % 6], rough=0.45, emit=0.15)
        po = bpy.data.objects.new(f"Str_Pawn_{pi}", None); scene.collection.objects.link(po)
        po.location = (px, py, oz + 0.82)
        _add_cyl(scene, f"Str_PwB_{pi}", 0.020, 0.075, (0, 0, 0.038), pm, verts=10, ink_t=0.002).parent = po
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.022, location=(0, 0, 0.092))
        hd = bpy.context.active_object; hd.data.materials.append(make_std_mat("Str_PwH", "#fcfaf5", emit=0.2)); hd.parent = po
        pawns.append(po)

    # Giant Rotating Steering Wheel Rig ("Driver's Hand")!
    wheel = bpy.data.objects.new("Str_Wheel", None); scene.collection.objects.link(wheel)
    wheel.location = (ox + 0.08, oy - 0.42, oz + 1.24)
    whl_m = make_std_mat("Str_WhlMat", "#222630", rough=0.35, metal=0.4)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.18, minor_radius=0.024, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    w_rim = bpy.context.active_object; w_rim.data.materials.append(whl_m); w_rim.parent = wheel
    for ang in (0, 120, 240):
        add_box(scene, f"Str_Spoke_{ang}", (0.32, 0.02, 0.028), (0, 0, 0), whl_m, rot=(0, math.radians(ang), 0)).parent = wheel
    _add_cyl(scene, "Str_WhlHub", 0.055, 0.045, (0, 0, 0), dh_gold, verts=16, rot=(math.radians(90), 0, 0)).parent = wheel

    return {"red_x": red_x, "toy_bus": toy_bus, "pawns": pawns, "wheel": wheel}


def build_commission_office_set(scene, assets_dir, origin=(44.0, 0.0, 0.0)):
    """Set 3 (x=44): Backroom Dhaba Ledger Desk (`10%-20% Cash Commission` + Stamp + VIP Thali + Notes)."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    floor_m = make_tile_mat("Com_Floor", "#3d2a20", "#2f2018", "#5c4336", scale=3.2, rough=0.45)
    wall_m = make_pbr_mat("Com_Brick", os.path.join(tex_dir, "medieval_blocks_02"), scale=(2.0, 2.0, 2.0), tint_hex="#694538", rough_bias=0.12)

    add_box(scene, "Com_Floor", (7.2, 7.2, 0.12), (ox, oy, oz - 0.06), floor_m, bevel=0.0)
    add_box(scene, "Com_WallB", (7.2, 0.20, 3.8), (ox, oy + 2.4, oz + 1.9), wall_m, bevel=0.0)
    add_box(scene, "Com_WallL", (0.20, 7.2, 3.8), (ox - 3.4, oy, oz + 1.9), wall_m, bevel=0.0)
    add_box(scene, "Com_WallR", (0.20, 7.2, 3.8), (ox + 3.4, oy, oz + 1.9), wall_m, bevel=0.0)

    build_wall_clock(scene, "Com_Clock", (ox - 1.5, oy + 2.26, oz + 2.0), rot_deg=(0, 0, 0))
    import_glb(scene, "mint-cc0/office-filing-cabinet.glb", assets_dir, "Com_Cab", (ox - 1.75, oy + 1.5, oz), target_height=1.35, rot_deg=(0, 0, 18))
    import_glb(scene, "mint-cc0/wooden-office-desk.glb", assets_dir, "Com_Desk", (ox, oy - 0.10, oz), target_height=0.78, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/desk-lamp.glb", assets_dir, "Com_Lamp", (ox - 0.82, oy + 0.15, oz + 0.78), target_height=0.42, rot_deg=(0, 0, 28))

    # Neon Sign `CASH COMMISSION: 10% - 20%`
    add_box(scene, "Com_NeonBg", (2.35, 0.08, 0.56), (ox + 0.1, oy + 2.24, oz + 1.95),
            make_std_mat("Com_NBg", "#141d1c", emit=0.2), bevel=0.015, ink_t=0.004)
    bpy.ops.object.text_add(location=(ox + 0.1, oy + 2.18, oz + 1.88), rotation=(math.radians(90), 0, 0))
    nt = bpy.context.active_object; nt.data.body = "CASH COMMISSION: 10% - 20%"; nt.data.align_x = "CENTER"
    nt.data.size = 0.125; nt.data.extrude = 0.008
    nt.data.materials.append(make_std_mat("Com_NTxt", "#4ef29c", emit=2.6))

    # Cash Ledger Folder + Ink Pad + Stamp + Animated Cash Bundle + Sliding VIP Thali
    add_box(scene, "Com_Ledger", (0.40, 0.30, 0.03), (ox + 0.02, oy - 0.16, oz + 0.795),
            make_std_mat("Com_LedgM", "#f5e3b0", rough=0.6, emit=0.14), bevel=0.004, ink_t=0.003)
    stamp = build_rubber_stamp(scene, "Com_Stamp", loc=(ox + 0.24, oy - 0.26, oz + 0.81))
    cash = build_cash_stack(scene, "Com_CashStack", loc=(ox + 0.36, oy - 0.05, oz + 0.785), rot_z_deg=15.0)
    thali = build_vip_thali(scene, "Com_FreeThali", loc=(ox - 0.42, oy - 0.06, oz + 0.785))
    return {"stamp": stamp, "cash": cash, "thali": thali}
