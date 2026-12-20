"""
1983 Rural Indian Kirana Bazaar Sets, Custom Foil Sachet/Board Props & Cast Styling
for GarryDox Video #25 (C.K. Ranganathan — Chik Shampoo / Empty Sachet Loophole).
"""
import math
import os
import random
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

from blender_studio import (
    add_box,
    make_std_mat,
)
from blender_studio.chintu_rig import add_ink_hull, get_or_make_ink_mat
from blender_studio.sets_pro import make_tile_mat, make_textured_wall_mat
from blender_studio.bazaar import Batch, pigment
from blender_studio.street_detail import canopy, sky
from blender_studio.direction import cast_shape


def _load_font(size, bold=True):
    candidates = (
        ["C:/Windows/Fonts/ariblk.ttf", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/calibrib.ttf"]
        if bold else
        ["C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/calibri.ttf"]
    )
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def _centered(draw, y, text, font, fill, cx=512):
    bb = draw.textbbox((0, 0), text, font=font)
    w = bb[2] - bb[0]
    draw.text((cx - w // 2, y), text, font=font, fill=fill)


def ensure_story_textures(tex_dir):
    """Generate crisp high-contrast 1024px printed signboards, labels & ledger pages."""
    from PIL import Image, ImageDraw, ImageFont
    os.makedirs(tex_dir, exist_ok=True)
    ink = (28, 19, 17, 255)

    # 1. REJECTED sign
    im = Image.new("RGBA", (1024, 640), (247, 239, 221, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([22, 22, 1002, 618], outline=ink, width=16)
    d.rectangle([60, 60, 964, 580], outline=(196, 36, 36, 255), width=20)
    _centered(d, 118, "CHIK SHAMPOO?", _load_font(68), ink)
    _centered(d, 255, "REJECTED!", _load_font(126), (196, 32, 32, 255))
    _centered(d, 445, "UNKNOWN LOCAL BRAND - NO ENTRY", _load_font(40), (75, 58, 52, 255))
    im.save(os.path.join(tex_dir, "board_rejected.png"))

    # 2. 5 KHAALI PACKET = 1 CHIK FREE!
    im = Image.new("RGBA", (1024, 640), (255, 226, 76, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 622], outline=ink, width=18)
    d.rectangle([42, 42, 982, 175], fill=(22, 74, 156, 255), outline=ink, width=8)
    _centered(d, 72, "MAHA OFFER! (1983)", _load_font(56), (255, 240, 140, 255))
    _centered(d, 205, "5 KHAALI PACKET LAAO", _load_font(68), ink)
    _centered(d, 300, "(KISI BHI BRAND KE!)", _load_font(44), (178, 30, 26, 255))
    d.rounded_rectangle([90, 385, 934, 575], radius=24, fill=(214, 42, 36, 255), outline=ink, width=12)
    _centered(d, 425, "1 CHIK BILKUL FREE!", _load_font(78), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "board_any5.png"))

    # 3. RULE FLIP: AB SIRF CHIK KE 5 PACKET!
    im = Image.new("RGBA", (1024, 640), (255, 226, 76, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 622], outline=ink, width=18)
    d.rectangle([42, 42, 982, 175], fill=(192, 28, 28, 255), outline=ink, width=8)
    _centered(d, 70, "NAYA NIYAM!", _load_font(60), (255, 255, 255, 255))
    _centered(d, 210, "5 KHAALI PACKET PAR", _load_font(62), ink)
    d.rounded_rectangle([72, 325, 952, 575], radius=24, fill=(18, 82, 172, 255), outline=(255, 214, 72, 255), width=12)
    _centered(d, 358, "AB SIRF CHIK KE", _load_font(72), (255, 226, 86, 255))
    _centered(d, 456, "1 CHIK BILKUL FREE!", _load_font(66), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "board_only_chik.png"))

    # 4. Kirana Fascia Signboard
    im = Image.new("RGBA", (1024, 256), (34, 92, 82, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 1014, 246], outline=(245, 210, 118, 255), width=12)
    _centered(d, 44, "GARRY KIRANA & GENERAL STORE", _load_font(52), (255, 246, 218, 255))
    _centered(d, 138, "THOK VA CHILLAR VIKRETA  •  EST. 1974", _load_font(34), (245, 210, 118, 255))
    im.save(os.path.join(tex_dir, "shop_sign.png"))

    # 5. Growth Tally Chart (₹35K -> ₹12L -> ₹2,000 Cr)
    im = Image.new("RGBA", (1024, 720), (252, 245, 225, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 702], outline=ink, width=14)
    d.rectangle([38, 38, 986, 138], fill=(22, 74, 156, 255))
    _centered(d, 58, "CHIK BIKRI HISAAB", _load_font(54), (255, 242, 160, 255))
    d.text((88, 195), "SHURUAT:", font=_load_font(48), fill=ink)
    d.text((520, 195), "Rs. 35,000 / maah", font=_load_font(48), fill=(180, 42, 32, 255))
    d.text((88, 325), "OFFER KE BAAD:", font=_load_font(48), fill=ink)
    d.text((520, 325), "Rs. 12 LAKH / maah", font=_load_font(48), fill=(26, 122, 54, 255))
    d.line([(72, 440), (952, 440)], fill=ink, width=8)
    _centered(d, 485, "EMPIRE VALUE TODAY", _load_font(44), (92, 72, 58, 255))
    _centered(d, 555, "Rs. 2,000 CRORE+", _load_font(86), (18, 98, 52, 255))
    im.save(os.path.join(tex_dir, "ledger_growth.png"))

    # 6. Chik Carton Box front texture
    im = Image.new("RGBA", (512, 512), (212, 166, 104, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([16, 16, 496, 496], outline=(110, 74, 38, 255), width=14)
    d.rectangle([40, 120, 472, 390], fill=(20, 84, 176, 255), outline=(255, 224, 92, 255), width=10)
    _centered(d, 155, "CHIK", _load_font(104), (255, 224, 92, 255), cx=256)
    _centered(d, 285, "SHAMPOO • 50p", _load_font(38), (255, 255, 255, 255), cx=256)
    im.save(os.path.join(tex_dir, "carton_chik.png"))

    # 7. Concept Payoff Sign (zero slides - diegetic street banner)
    im = Image.new("RGBA", (1024, 512), (20, 28, 42, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 494], outline=(245, 198, 66, 255), width=14)
    _centered(d, 72, "RANGANATHAN'S 1983 TRAP", _load_font(46), (160, 212, 255, 255))
    _centered(d, 170, "SWITCHING COST LOCK", _load_font(74), (255, 214, 72, 255))
    _centered(d, 305, "5 KHAALI CHIK = 1 NAYA CHIK FREE", _load_font(44), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "concept_lock.png"))

    return tex_dir


def make_image_mat(name, img_path, rough=0.55, emit=0.04):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = emit
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(img_path, check_existing=True)
    L(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        L(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    L(bsdf.outputs[0], out.inputs[0])
    return mat


def _plane_panel(scene, name, w, h, mat, loc=(0, 0, 0), rot_deg=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc)
    p = bpy.context.active_object
    p.name = name
    p.scale = (w, h, 1.0)
    p.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    p.data.materials.append(mat)
    return p


def build_signboard(scene, name, img_path, w=0.58, h=0.36, frame_hex="#5c3621", loc=(0, 0, 0)):
    """Framed wooden signboard with readable painted face facing -Y."""
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = loc
    wood = make_std_mat(name + "_Wood", frame_hex, rough=0.7)
    backing = add_box(scene, name + "_Frame", (w + 0.04, 0.026, h + 0.04), (0, 0, 0), wood, bevel=0.005, ink_t=0.0025)
    backing.parent = root
    face_mat = make_image_mat(name + "_Img", img_path, rough=0.5, emit=0.06)
    face = _plane_panel(scene, name + "_Face", w, h, face_mat, loc=(0, -0.015, 0), rot_deg=(90, 0, 0))
    face.parent = root
    return root


def build_sachet(scene, name, brand="chik", crumpled=False, loc=(0, 0, 0)):
    """Real pillow-pouch 3D foil shampoo sachet with crimped edge seam (no flat cube)."""
    col_map = {
        "chik": ("#1557b8", 0.28),
        "rival_red": ("#c92b28", 0.34),
        "rival_green": ("#218848", 0.34),
        "rival_purple": ("#6b3598", 0.34),
    }
    hex_c, rough = col_map.get(brand, ("#1557b8", 0.3))
    mat = make_std_mat(f"{name}_{brand}", hex_c, rough=rough, spec=0.65)
    gold = make_std_mat(f"{name}_Trim", "#f2c64b", rough=0.3, spec=0.7)
    bm = bmesh.new()
    # Pillow pouch 0.078 wide x 0.018 thick x 0.105 tall
    w, t, h = 0.042, 0.011, 0.055
    verts = []
    rows = 5
    cols = 4
    for r in range(rows):
        z = -h + 2 * h * (r / (rows - 1))
        pinch = 0.25 if r in (0, rows - 1) else 1.0
        for c in range(cols):
            x = -w + 2 * w * (c / (cols - 1))
            edge = 0.35 if c in (0, cols - 1) else 1.0
            bulge = t * pinch * edge * (0.35 if crumpled and (r + c) % 2 == 0 else 1.0)
            verts.append(bm.verts.new((x, -bulge, z)))
            verts.append(bm.verts.new((x, bulge, z)))
    bm.verts.ensure_lookup_table()
    # Build closed envelope via convex hull / clean grid hull box fallback
    bm.free()

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (0.088, 0.022 if not crumpled else 0.014, 0.114)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=2)
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in obj.data.vertices:
        # Crimp top & bottom seams thin; plump center pouch unless crumpled empty trash
        nz = abs(v.co.z) / 0.057
        nx = abs(v.co.x) / 0.044
        crimp = max(0.16, 1.0 - 0.85 * (nz ** 3)) * max(0.35, 1.0 - 0.55 * (nx ** 2))
        if crumpled:
            v.co.y *= crimp * 0.65
            v.co.x += 0.008 * math.sin(v.co.z * 70.0)
            v.co.z *= 0.82
        else:
            v.co.y *= crimp
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    add_ink_hull(obj, 0.0022)
    # Center label band
    band = add_box(scene, name + "_Band", (0.070, 0.024 if not crumpled else 0.014, 0.048), (0, 0, 0),
                   gold if brand == "chik" else make_std_mat(name + "_WhiteBand", "#f5efe6"), bevel=0.002)
    band.parent = obj
    obj.location = loc
    return obj


def build_carton(scene, name, tex_dir, loc=(0, 0, 0)):
    """Open cardboard carton filled with upright Chik sachets + front label."""
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = loc
    card = make_std_mat(name + "_Card", "#c9965c", rough=0.84)
    dark = make_std_mat(name + "_CardIn", "#966a3c", rough=0.88)
    box = add_box(scene, name + "_Body", (0.34, 0.24, 0.15), (0, 0, 0.075), card, bevel=0.006, ink_t=0.003)
    box.parent = root
    inner = add_box(scene, name + "_TopRim", (0.30, 0.20, 0.015), (0, 0, 0.148), dark, bevel=0.002)
    inner.parent = root
    lbl_mat = make_image_mat(name + "_LblMat", os.path.join(tex_dir, "carton_chik.png"), rough=0.65)
    lbl = _plane_panel(scene, name + "_Lbl", 0.30, 0.13, lbl_mat, loc=(0, -0.122, 0.075), rot_deg=(90, 0, 0))
    lbl.parent = root
    # Visible peeking sachets along open top
    for i in range(4):
        s = build_sachet(scene, f"{name}_S_{i}", "chik", crumpled=False, loc=(-0.095 + i * 0.065, -0.02 + (i % 2) * 0.04, 0.165))
        s.rotation_euler = (math.radians(-10 + i * 5), 0, math.radians(-8 + i * 6))
        s.parent = root
    return root


def build_rejected_stamp(scene, name, loc=(0, 0, 0)):
    """Turned wooden rubber stamp for slapping REJECTED on carton."""
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = loc
    wood = make_std_mat(name + "_Wood", "#734022", rough=0.45)
    red = make_std_mat(name + "_Pad", "#a32222", rough=0.75)
    base = add_box(scene, name + "_Base", (0.11, 0.065, 0.022), (0, 0, 0.011), red, bevel=0.003, ink_t=0.002)
    base.parent = root
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.018, depth=0.09, location=(0, 0, 0.065))
    handle = bpy.context.active_object
    handle.name = name + "_Handle"
    handle.data.materials.append(wood)
    add_ink_hull(handle, 0.002)
    handle.parent = root
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.026, location=(0, 0, 0.11))
    knob = bpy.context.active_object
    knob.name = name + "_Knob"
    knob.data.materials.append(wood)
    add_ink_hull(knob, 0.002)
    knob.parent = root
    return root


def build_bottle(scene, name, col_hex="#c6374b", h=0.22, loc=(0, 0, 0)):
    """Luxury 1980s foreign shampoo bottle silhouette for competitor shelves."""
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    root.location = loc
    mat = make_std_mat(name + "_Btl", col_hex, rough=0.22, spec=0.75)
    cap_m = make_std_mat(name + "_Cap", "#e6c368", rough=0.35, spec=0.7)
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.042, depth=h * 0.78, location=(0, 0, h * 0.39))
    b = bpy.context.active_object
    b.scale = (1.0, 0.65, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    b.data.materials.append(mat)
    add_ink_hull(b, 0.002)
    b.parent = root
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.018, depth=h * 0.24, location=(0, 0, h * 0.88))
    c = bpy.context.active_object
    c.data.materials.append(cap_m)
    add_ink_hull(c, 0.002)
    c.parent = root
    return root


def outfit_1983(scene, rig, kind, *, mustache=False, apron=False, shawl=False, cap=False):
    """Strip modern hoodie strings/pockets & headphones; add authentic 1983 Indian attire & distinct silhouettes."""
    prefix = rig["root"].name
    is_garry = any(c.name.endswith("_Muzzle") for c in rig["arm"].children)

    # Always hide modern hoodie drawcords, zip & kangaroo pocket
    for child in list(rig["arm"].children):
        if child.name.endswith(("_Pocket", "_Cord_L", "_Cord_R", "_Zip")):
            child.hide_viewport = child.hide_render = True
        elif not is_garry and kind in ("merchant", "elder", "shop_b", "kid") and child.name.endswith(("_HairTuft", "_Hair")):
            child.hide_viewport = child.hide_render = True

    cream = make_std_mat(prefix + "_Linen", "#f6ebd4")
    indigo = make_std_mat(prefix + "_Indigo", "#243b5e")
    maroon = make_std_mat(prefix + "_Maroon", "#8f2d28")
    brass = make_std_mat(prefix + "_Brass", "#d49a42", rough=0.32)
    umber = make_std_mat(prefix + "_HairDark", "#2b1c18")
    grey = make_std_mat(prefix + "_HairGrey", "#cfc9be")

    def add_piece(label, pos, size, mat, bone="Pelvis", angle=0, rounded=False):
        if rounded:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=pos)
            obj = bpy.context.active_object
            obj.name = prefix + label
            obj.scale = tuple(v / 2 for v in size)
            for p in obj.data.polygons:
                p.use_smooth = True
        else:
            obj = add_box(scene, prefix + label, size, pos, mat, bevel=min(size) * 0.2, ink_t=0)
        obj.rotation_euler.y = math.radians(angle)
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        add_ink_hull(obj, 0.0025)
        rig["bind"](obj, bone)
        return obj

    # Subtle curved cotton collar rim hugging neck (no floating chest squares!)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.108, minor_radius=0.016, location=(0, -0.008, 1.072))
    neck_band = bpy.context.active_object
    neck_band.name = prefix + "_CollarBand"
    neck_band.scale = (1.05, 0.88, 0.85)
    bpy.ops.object.transform_apply(location=True, scale=True)
    neck_band.data.materials.append(cream)
    for p in neck_band.data.polygons:
        p.use_smooth = True
    add_ink_hull(neck_band, 0.0022)
    rig["bind"](neck_band, "Pelvis")
    if kind != "merchant":
        for j in range(3):
            add_piece(f"_Btn_{j}", (0, -0.158, 0.745 + j * 0.072), (0.022, 0.012, 0.022), brass, rounded=True)

    if kind == "hero":
        # Young 1983 entrepreneur: pocket + pen + sharp black mustache
        add_piece("_ShirtPkt", (-0.085, -0.148, 0.92), (0.095, 0.018, 0.068), cream)
        add_piece("_FountainPen", (-0.105, -0.160, 0.962), (0.012, 0.012, 0.072), indigo)
    if mustache and not is_garry:
        hair_m = grey if kind == "elder" else umber
        for side in (-1, 1):
            add_piece(f"_Mustache_{side}", (side * 0.052, -0.264, 1.314), (0.122, 0.036, 0.036), hair_m, "Head", angle=side * 14, rounded=True)
    if kind == "elder" and not is_garry:
        # Smooth horseshoe hair rim instead of giant grey spheres
        for ang in (-75, -50, 50, 75):
            r = math.radians(ang)
            add_piece(f"_SideHair_{ang}", (0.215 * math.sin(r), 0.16 * math.cos(r) * 0.2, 1.43), (0.095, 0.18, 0.11), grey, "Head", rounded=True)
    if apron:
        add_piece("_KiranaApron", (0, -0.160, 0.755), (0.31, 0.024, 0.305), cream)
        add_piece("_ApronPocket", (0, -0.176, 0.705), (0.19, 0.012, 0.092), maroon)
    if shawl and not is_garry:
        add_piece("_GamchhaShawl", (0.132, -0.02, 0.92), (0.085, 0.25, 0.26), maroon, angle=8)
    if cap and not is_garry:
        add_piece("_GandhiCap", (0, -0.01, 1.62), (0.30, 0.42, 0.14), cream, "Head", rounded=True)
    if kind == "kid" and not is_garry:
        # Curly boy silhouette (zero headphones!)
        for i in range(6):
            add_piece(f"_KidCurl_{i}", ((i - 2.5) * 0.072, -0.068, 1.59 - 0.01 * (i - 2.5) ** 2), (0.135, 0.34, 0.145), umber, "Head", rounded=True)


def build_1983_kirana_plaza(scene, tex_dir, origin=(0.0, 0.0, 0.0)):
    """Location 1 (x=0): Lived-in 1983 Rural Indian Kirana Shop & Bazaar Street."""
    ox, oy, oz = origin
    refs = {}
    b = Batch(scene)
    rng = random.Random(1983)

    road_mat = make_tile_mat("Bazaar_Cobble", "#c78e67", "#b57a55", "#6a4734", scale=3.6, rough=0.82)
    add_box(scene, "Plaza_Street", (14.0, 18.0, 0.16), (ox, oy + 4.5, oz - 0.08), road_mat)

    plinth = make_std_mat("Kirana_Plinth", "#9c7b5c", rough=0.86)
    wall_cream = make_textured_wall_mat("Kirana_WallCream", "#f1dfb8", "#dfd0a8", rough=0.78)
    wall_sage = make_textured_wall_mat("Kirana_WallSage", "#6a9e82", "#57886d", rough=0.76)
    wall_ochre = make_textured_wall_mat("Kirana_WallOchre", "#d98f46", "#c47d38", rough=0.78)
    wood = make_std_mat("Kirana_Wood", "#5d341f", rough=0.68)
    wood_light = make_std_mat("Kirana_WoodLt", "#966039", rough=0.65)
    brass = make_std_mat("Kirana_Brass", "#d49b40", rough=0.30, spec=0.7)
    tin = make_std_mat("Kirana_TinRoof", "#8f989c", rough=0.45, spec=0.6)
    gunny = make_std_mat("Kirana_Gunny", "#a4865b", rough=0.92)
    leaves = [
        make_std_mat("Kirana_Leaf1", "#2b6f37", rough=0.68),
        make_std_mat("Kirana_Leaf2", "#3a843f", rough=0.68),
        make_std_mat("Kirana_Leaf3", "#4e974a", rough=0.68),
        make_std_mat("Kirana_Leaf4", "#62aa58", rough=0.68),
    ]

    # Raised shopfront platform BEHIND counter so customers stand cleanly at y=-0.85..0.0 and shop sits y=0.65..2.8
    b.box(plinth, ox + 0.0, oy + 1.95, oz + 0.06, 4.8, 2.5, 0.12)
    # Main Back & Side Store Walls
    b.box(wall_cream, ox + 0.0, oy + 3.15, oz + 1.80, 4.8, 0.22, 3.4)
    b.box(wall_sage, ox - 2.35, oy + 1.95, oz + 1.80, 0.20, 2.5, 3.4)
    b.box(wall_sage, ox + 2.35, oy + 1.95, oz + 1.80, 0.20, 2.5, 3.4)
    # Corrugated veranda roof over shopfront
    b.box(tin, ox + 0.0, oy + 1.65, oz + 2.75, 5.2, 2.6, 0.08)
    for sx in (-2.2, 2.2):
        b.box(wood, ox + sx, oy + 0.65, oz + 1.40, 0.12, 0.12, 2.75)

    # Wooden Serving Counter with fluted front panels & brass weighing scale
    b.box(wood, ox + 0.0, oy + 0.75, oz + 0.44, 3.4, 0.60, 0.82)
    for slat in range(-6, 7):
        b.box(wood_light, ox + slat * 0.25, oy + 0.445, oz + 0.43, 0.14, 0.025, 0.64)
    b.box(wood_light, ox + 0.0, oy + 0.75, oz + 0.87, 3.55, 0.64, 0.05)
    # Brass counter weighing balance on right side
    b.box(brass, ox + 1.05, oy + 0.72, oz + 0.91, 0.16, 0.10, 0.02)
    b.box(brass, ox + 1.05, oy + 0.72, oz + 1.01, 0.018, 0.018, 0.19)
    b.box(brass, ox + 1.05, oy + 0.72, oz + 1.11, 0.26, 0.014, 0.014)

    # Back Kirana Stock Shelves (jars, brass tins, spices — empty of Chik initially!)
    for row in range(3):
        sz = oz + 0.95 + row * 0.48
        b.box(wood, ox + 0.0, oy + 2.88, sz, 3.8, 0.34, 0.05)
        for j in range(9):
            jx = ox - 1.55 + j * 0.39
            col = [brass, wall_ochre, wall_sage][(j + row) % 3]
            b.ball(col, jx, oy + 2.86, sz + 0.14, 0.085, 0.085, 0.13, 12)
            b.box(wood, jx, oy + 2.86, sz + 0.26, 0.09, 0.09, 0.03)

    # Gunny Rice/Wheat Sacks flanking counter
    for gx, gy in [(ox - 1.95, oy + 0.75), (ox - 1.95, oy + 1.25), (ox + 1.95, oy + 0.95)]:
        b.ball(gunny, gx, gy, oz + 0.24, 0.24, 0.22, 0.26, 12)
        b.box(wood_light, gx, gy, oz + 0.48, 0.08, 0.08, 0.04)

    # Flanking Colorful Street Houses (Receding Perspective Depth)
    palette = [wall_ochre, wall_sage, wall_cream]
    for side in (-1, 1):
        for k in range(1, 5):
            bx = ox + side * (4.1 if k == 1 else 3.6)
            by = oy + 1.5 + k * 2.8
            bh = 3.5 + (k % 2) * 0.9
            b.box(palette[(k + (0 if side < 0 else 1)) % 3], bx, by, oz + bh / 2, 2.4, 2.5, bh)
            b.box(wood, bx - side * 0.9, by, oz + 2.1, 0.7, 1.4, 0.08)
            if k % 2 == 1:
                tx = ox + side * 2.6
                ty = by - 0.5
                b.box(wood, tx, ty, oz + 1.25, 0.15, 0.15, 2.5)
                canopy(b, rng, tx, ty, leaves)

    # Distant Village Clock/Water Tower at End of Road
    b.box(wall_ochre, ox + 0.2, oy + 13.5, oz + 2.6, 2.0, 2.0, 5.2)
    b.ball(wall_sage, ox + 0.2, oy + 13.5, oz + 5.6, 1.15, 1.15, 0.95, 16)
    b.finish(bevel=0.008)

    # Hanging Kirana Signboard sized cleanly inside 9:16 portrait frame
    sign = build_signboard(scene, "Kirana_Fascia", os.path.join(tex_dir, "shop_sign.png"), w=1.68, h=0.42, loc=(ox, oy + 0.36, oz + 2.34))
    refs["fascia"] = sign

    # Hanging Sachet Garlands along Kirana Veranda Eave (show empty rival strips at start + bloom Chik strips later)
    for sx in (-1.2, -0.7, 0.7, 1.2):
        for k in range(4):
            br = ["rival_red", "rival_green"][(k + int(abs(sx))) % 2]
            build_sachet(scene, f"Veranda_Rival_{sx:.1f}_{k}", br, loc=(ox + sx, oy + 0.45, oz + 2.02 - k * 0.13))

    # Hero Counter Props (spaced cleanly left/center-left so Garry on center-right & boards center never overlap!)
    refs["carton"] = build_carton(scene, "Hero_Chik_Carton", tex_dir, loc=(ox + 0.18, oy + 0.88, oz + 0.895))
    refs["stamp"] = build_rejected_stamp(scene, "Hero_Rejected_Stamp", loc=(ox + 0.38, oy + 0.96, oz + 0.895))
    refs["board_rej"] = build_signboard(scene, "Board_Rejected", os.path.join(tex_dir, "board_rejected.png"), w=0.54, h=0.34, loc=(ox - 0.12, oy + 0.50, oz + 1.16))
    refs["board_any5"] = build_signboard(scene, "Board_Any5", os.path.join(tex_dir, "board_any5.png"), w=0.62, h=0.39, loc=(ox - 0.08, oy + 0.48, oz + 1.11))
    refs["board_only"] = build_signboard(scene, "Board_OnlyChik", os.path.join(tex_dir, "board_only_chik.png"), w=0.64, h=0.40, loc=(ox - 0.08, oy + 0.47, oz + 1.11))
    refs["board_ledger"] = build_signboard(scene, "Board_Ledger", os.path.join(tex_dir, "ledger_growth.png"), w=0.68, h=0.46, loc=(ox - 0.08, oy + 0.48, oz + 1.13))
    refs["board_concept"] = build_signboard(scene, "Board_Concept", os.path.join(tex_dir, "concept_lock.png"), w=0.72, h=0.35, loc=(ox - 0.08, oy + 0.46, oz + 1.62))

    # Individual Foil Pouches (1 Chik gift + 5 Trash pouches for contact sequences!)
    refs["free_chik"] = build_sachet(scene, "Hero_Free_Chik", "chik", crumpled=False, loc=(ox - 0.12, oy + 0.62, oz + 0.955))
    refs["trash_pouch"] = []
    for i, b_name in enumerate(["rival_red", "rival_green", "rival_purple", "rival_red", "rival_green"]):
        p = build_sachet(scene, f"Hero_Trash_{i}", b_name, crumpled=True, loc=(ox + 0.06 + i * 0.032, oy + 0.60, oz + 0.94))
        p.rotation_euler = (math.radians(82), math.radians(-18 + i * 11), math.radians(15 * i))
        refs["trash_pouch"].append(p)

    # Secondary Boom Crates (hidden until forced-distribution / boom beat!)
    refs["boom_crates"] = []
    for cx, cy, cz in [(ox - 1.15, oy + 0.72, oz + 0.895), (ox + 1.05, oy + 0.72, oz + 0.895), (ox + 1.05, oy + 0.72, oz + 1.14)]:
        c_obj = build_carton(scene, f"Boom_Carton_{cx:.2f}_{cz:.2f}", tex_dir, loc=(cx, cy, cz))
        refs["boom_crates"].append(c_obj)
    # Boom Chik sachet strands placed cleanly along OUTER eave pillars (x=±1.08, ±1.42) so center Garry & signs stay 100% unobstructed!
    for bx in (-1.42, -1.08, 1.08, 1.42):
        for k in range(5):
            ch_str = build_sachet(scene, f"Boom_Strand_{bx:.2f}_{k}", "chik", loc=(ox + bx, oy + 0.43, oz + 2.02 - k * 0.13))
            refs["boom_crates"].append(ch_str)

    # Gently swaying upper-street kirana pennant bunting (three-layer world life!)
    bunt_cols = [make_std_mat("Bunt_Red", "#cc3328", rough=0.72), make_std_mat("Bunt_Yel", "#e8b32c", rough=0.72), make_std_mat("Bunt_Teal", "#247e7a", rough=0.72)]
    refs["bunting"] = []
    for k in range(11):
        px = ox - 1.35 + k * 0.27
        pz = oz + 2.12 - 0.14 * math.sin(math.pi * k / 10.0)
        flag = add_box(scene, f"Plaza_Bunt_{k}", (0.14, 0.02, 0.17), (px, oy + 0.42, pz), bunt_cols[k % 3], bevel=0.004)
        for f in range(0, 1520, 16):
            flag.rotation_euler = (math.radians(8.0 * math.sin(f * 0.18 + k * 0.7)), math.radians(4.0 * math.cos(f * 0.14 + k)), 0.0)
            flag.keyframe_insert("rotation_euler", frame=f)
        refs["bunting"].append(flag)

    return refs


def build_1983_gali_street(scene, tex_dir, origin=(18.0, 0.0, 0.0)):
    """Location 2 (x=18): Rival Shopkeepers' Gali Corner & Scattered Empty Trash Packets."""
    ox, oy, oz = origin
    refs = {}
    b = Batch(scene)
    rng = random.Random(8302)

    cobble = make_tile_mat("Gali_Cobble", "#b58b6a", "#a37858", "#5f4331", scale=4.0, rough=0.84)
    add_box(scene, "Gali_Floor", (12.0, 14.0, 0.14), (ox, oy + 3.0, oz - 0.07), cobble)

    brick = make_textured_wall_mat("Gali_Brick", "#ba5c43", "#a24c36", rough=0.80)
    cream = make_textured_wall_mat("Gali_Plaster", "#eddcb7", "#dac8a0", rough=0.78)
    wood = make_std_mat("Gali_Wood", "#5d341f", rough=0.68)
    leaves = [
        make_std_mat("Gali_Leaf1", "#2b6f37", rough=0.68),
        make_std_mat("Gali_Leaf2", "#3a843f", rough=0.68),
        make_std_mat("Gali_Leaf3", "#4e974a", rough=0.68),
        make_std_mat("Gali_Leaf4", "#62aa58", rough=0.68),
    ]

    # Rival Shop Showcase, Shelves & Counter on Right with Tree Trunk (no floating canopy!)
    b.box(brick, ox + 0.0, oy + 3.4, oz + 1.8, 7.0, 0.25, 3.6)
    b.box(cream, ox - 2.6, oy + 1.2, oz + 1.8, 0.25, 4.4, 3.6)
    b.box(cream, ox + 2.6, oy + 1.2, oz + 1.8, 0.25, 4.4, 3.6)
    # Detailed Rival Counter with wooden slats & back shelf + tin awning
    b.box(wood, ox + 1.15, oy + 0.70, oz + 0.45, 2.2, 0.62, 0.90)
    for slat in range(-3, 4):
        b.box(cream, ox + 1.15 + slat * 0.28, oy + 0.385, oz + 0.45, 0.14, 0.02, 0.70)
    b.box(wood, ox + 1.15, oy + 2.1, oz + 1.25, 2.2, 0.28, 0.05)
    b.box(wood, ox + 1.15, oy + 2.1, oz + 1.75, 2.2, 0.28, 0.05)
    # Street Wooden Notice Pole at Gali Corner + actual Tree Trunk beneath Canopy!
    b.box(wood, ox - 1.35, oy + 0.55, oz + 1.05, 0.11, 0.11, 2.1)
    b.box(wood, ox + 1.95, oy + 2.55, oz + 1.35, 0.20, 0.20, 2.7)
    canopy(b, rng, ox + 1.95, oy + 2.55, leaves)
    b.finish(bevel=0.008)

    # Towering Glossy Foreign Shampoo Bottles placed neatly along back edge of Rival Counter (clear of hand swings!)
    for i, col in enumerate(["#c9273b", "#1b8e60", "#762796", "#c9273b", "#1b8e60"]):
        build_bottle(scene, f"Rival_Btl_{i}", col, h=0.24, loc=(ox + 0.45 + i * 0.34, oy + 0.88, oz + 0.91))

    # Gali Notice Board + Scattered Empty Trash Packets along Lane
    refs["gali_board_any5"] = build_signboard(scene, "Gali_Board_Any5", os.path.join(tex_dir, "board_any5.png"), w=0.66, h=0.41, loc=(ox - 1.35, oy + 0.46, oz + 1.38))
    refs["gali_trash"] = []
    for k in range(14):
        tx = ox - 1.6 + rng.uniform(-0.4, 2.6)
        ty = oy - 0.3 + rng.uniform(-0.9, 1.4)
        br = ["rival_red", "rival_green", "rival_purple"][k % 3]
        t_obj = build_sachet(scene, f"Gali_Trash_{k}", br, crumpled=True, loc=(tx, ty, oz + 0.015))
        t_obj.rotation_euler = (math.radians(88), rng.uniform(-0.3, 0.3), rng.uniform(0, 6.2))
        refs["gali_trash"].append(t_obj)

    # Swaying street bunting across upper Gali lane (continuous ambient life!)
    g_cols = [make_std_mat("GBunt_Or", "#d95f27", rough=0.72), make_std_mat("GBunt_Wh", "#f0e4cc", rough=0.72), make_std_mat("GBunt_Gn", "#2e7f48", rough=0.72)]
    for k in range(10):
        px = ox - 1.35 + k * 0.30
        pz = oz + 2.18 - 0.12 * math.sin(math.pi * k / 9.0)
        flag = add_box(scene, f"Gali_Bunt_{k}", (0.14, 0.02, 0.17), (px, oy + 0.42, pz), g_cols[k % 3], bevel=0.004)
        for f in range(280, 920, 16):
            flag.rotation_euler = (math.radians(9.0 * math.sin(f * 0.18 + k * 0.8)), math.radians(5.0 * math.cos(f * 0.14 + k)), 0.0)
            flag.keyframe_insert("rotation_euler", frame=f)

    return refs
