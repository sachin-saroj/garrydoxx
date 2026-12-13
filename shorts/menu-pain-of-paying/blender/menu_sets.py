"""Rich RicksClips-grade Cafe Luxe, Cornell Split Lab & Inside-Skull Neural Control sets for GarryDox #24."""
import math
import os
import bpy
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
    build_paper_receipt,
    build_concept_board,
)
from blender_studio.sets_pro import (
    make_tile_mat,
    make_textured_wall_mat,
    build_wall_art,
    build_wall_clock,
    build_window_with_sky,
)
try:
    from blender_studio.face_generator import ensure_faces
except ImportError:
    ensure_faces = None


def ensure_custom_faces(faces_dir: str) -> str:
    """Ensure base v2 Chintu/Garry decals + add Waiter Sly & Guest Chill story decals."""
    if os.path.exists(os.path.join(faces_dir, "waiter_sly.png")) and os.path.exists(os.path.join(faces_dir, "guest_chill.png")):
        return faces_dir
    if Image is None:
        raise RuntimeError("Run ensure_custom_faces with Python + PIL before Blender if missing.")
    ensure_faces(faces_dir)
    INK = (40, 24, 20, 255)
    CLEAR = (252, 250, 245, 0)
    cx, cy = 512, 530
    ex1, ex2 = cx - 120, cx + 120
    ey = cy - 22
    my = cy + 140

    # 1. waiter_sly.png (groomed bistro mustache, raised knowing eyebrow, calm sly smirk)
    im = Image.new("RGBA", (1024, 1024), CLEAR)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 46, ey - 84), (ex1 + 42, ey - 98)], fill=INK, width=22)
    d.line([(ex2 - 42, ey - 108), (ex2 + 48, ey - 84)], fill=INK, width=22)
    for ex in (ex1, ex2):
        d.ellipse([ex - 42, ey - 40, ex + 42, ey + 40], fill=(255, 255, 255, 255), outline=INK, width=16)
        d.ellipse([ex - 16, ey - 14, ex + 16, ey + 18], fill=INK)
        d.rectangle([ex - 48, ey - 52, ex + 48, ey - 12], fill=(252, 250, 245, 255))
        d.line([(ex - 48, ey - 12), (ex + 48, ey - 12)], fill=INK, width=18)
    d.chord([cx - 105, my - 46, cx + 4, my + 8], 185, 360, fill=INK)
    d.chord([cx - 4, my - 46, cx + 105, my + 8], 180, 355, fill=INK)
    d.arc([cx - 64, my - 10, cx + 68, my + 58], 10, 165, fill=INK, width=18)
    im.save(os.path.join(faces_dir, "waiter_sly.png"))

    # 2. guest_chill.png (happy relaxed half-eyes + carefree blush + wide open smile)
    im = Image.new("RGBA", (1024, 1024), CLEAR)
    d = ImageDraw.Draw(im)
    d.arc([ex1 - 44, ey - 104, ex1 + 44, ey - 60], 185, 355, fill=INK, width=22)
    d.arc([ex2 - 44, ey - 104, ex2 + 44, ey - 60], 185, 355, fill=INK, width=22)
    for ex in (ex1, ex2):
        d.arc([ex - 42, ey - 28, ex + 42, ey + 28], 185, 355, fill=INK, width=22)
    d.ellipse([ex1 - 68, ey + 44, ex1 + 22, ey + 92], fill=(255, 172, 165, 130))
    d.ellipse([ex2 - 22, ey + 44, ex2 + 68, ey + 92], fill=(255, 172, 165, 130))
    d.chord([cx - 62, my - 6, cx + 62, my + 66], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(faces_dir, "guest_chill.png"))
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


def _add_text(scene, name, body, loc, size, col_hex, rot_deg=(90, 0, 0), align_x="CENTER", emit=1.6, extrude=0.008):
    bpy.ops.object.text_add(location=loc, rotation=tuple(math.radians(a) for a in rot_deg))
    t = bpy.context.active_object
    t.name = name
    t.data.body = body
    t.data.align_x = align_x
    t.data.size = size
    t.data.extrude = extrude
    t.data.materials.append(make_std_mat(f"{name}_M", col_hex, rough=0.30, emit=emit))
    return t


def build_gourmet_plate(scene, name="PastaPlate", loc=(0, 0, 0), food_hex="#e86f38", extra_cake=False):
    """Porcelain rimmed cafe plate with stylized pasta/food dome & fork accent."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    porc_m = make_std_mat(f"{name}_Porc", "#fcfaf5", rough=0.22, emit=0.08)
    food_m = make_std_mat(f"{name}_Food", food_hex, rough=0.52, emit=0.14)
    herb_m = make_std_mat(f"{name}_Herb", "#3ba854", rough=0.45, emit=0.12)

    _add_cyl(scene, f"{name}_Dish", 0.135, 0.016, (0, 0, 0.008), porc_m, verts=24, ink_t=0.003).parent = holder
    bpy.ops.mesh.primitive_torus_add(major_radius=0.130, minor_radius=0.010, location=(0, 0, 0.016))
    r = bpy.context.active_object; r.data.materials.append(porc_m); r.parent = holder

    if not extra_cake:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.072, location=(0, 0, 0.025))
        fd = bpy.context.active_object; fd.scale = (1.15, 1.0, 0.55); bpy.ops.object.transform_apply(scale=True)
        fd.data.materials.append(food_m); fd.parent = holder
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.018, location=(0.01, -0.01, 0.064))
        hb = bpy.context.active_object; hb.data.materials.append(herb_m); hb.parent = holder
    else:
        # Layered tall tiramisu / dessert cake slice
        add_box(scene, f"{name}_CakeB", (0.11, 0.09, 0.065), (0, 0, 0.048),
                make_std_mat(f"{name}_CakeC", "#593524", rough=0.65, emit=0.08), bevel=0.006, ink_t=0.002).parent = holder
        add_box(scene, f"{name}_Cream", (0.112, 0.092, 0.024), (0, 0, 0.086), porc_m, bevel=0.004).parent = holder
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.018, location=(0, 0, 0.112))
        ch = bpy.context.active_object; ch.data.materials.append(make_std_mat(f"{name}_Ch", "#e03b2b", emit=0.25)); ch.parent = holder
    return holder


def build_latte_cup(scene, name="LatteCup", loc=(0, 0, 0)):
    """Ceramic artisan coffee cup on saucer with cream foam art."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    cup_m = make_std_mat(f"{name}_CupM", "#2e6b68", rough=0.28, emit=0.06)
    foam_m = make_std_mat(f"{name}_Foam", "#fff6e5", rough=0.55, emit=0.14)
    sau_m = make_std_mat(f"{name}_Sauc", "#fcfaf5", rough=0.25, emit=0.08)

    _add_cyl(scene, f"{name}_Saucer", 0.072, 0.012, (0, 0, 0.006), sau_m, verts=20, ink_t=0.002).parent = holder
    _add_cyl(scene, f"{name}_Mug", 0.044, 0.082, (0, 0, 0.052), cup_m, verts=20, bevel=0.004, ink_t=0.003).parent = holder
    _add_cyl(scene, f"{name}_FoamTop", 0.039, 0.010, (0, 0, 0.092), foam_m, verts=18).parent = holder
    bpy.ops.mesh.primitive_torus_add(major_radius=0.022, minor_radius=0.006, location=(0.048, 0, 0.052), rotation=(math.radians(90), 0, 0))
    hd = bpy.context.active_object; hd.data.materials.append(cup_m); hd.parent = holder
    return holder


def build_coin_stack(scene, name="CoinStack", loc=(0, 0, 0), coins=6, col_hex="#f7b928"):
    """Polished cartoon gold coin stack."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    coin_m = make_std_mat(f"{name}_Gold", col_hex, rough=0.22, metal=0.88, emit=0.24)
    for i in range(coins):
        jx = math.sin(i * 1.9) * 0.005
        jy = math.cos(i * 1.3) * 0.005
        _add_cyl(scene, f"{name}_C{i}", 0.042, 0.016, (jx, jy, 0.008 + i * 0.017), coin_m, verts=18, ink_t=0.002).parent = holder
    return holder


def build_hero_menu_card(scene, name="HeroMenu", loc=(0, 0, 0), rot_deg=(0, 0, 0), show_fixed_rupee=False):
    """Big legible Cafe Menu Tent Card with animated ₹ symbol badge (`450` vs `₹450`)."""
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc
    holder.rotation_euler = tuple(math.radians(a) for a in rot_deg)

    leather_m = make_std_mat(f"{name}_Leather", "#241d1c", rough=0.45)
    cream_m = make_std_mat(f"{name}_Page", "#fbf6ea", rough=0.50, emit=0.14)
    brass_m = make_std_mat(f"{name}_Brass", "#e0b351", rough=0.28, metal=0.88, emit=0.12)
    ink_txt = "#241c18"

    # Outer frame + cream page facing -Y (front camera)
    add_box(scene, f"{name}_Back", (0.38, 0.030, 0.48), (0, 0, 0.24), leather_m, bevel=0.010, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_Paper", (0.33, 0.036, 0.43), (0, -0.004, 0.24), cream_m, bevel=0.004).parent = holder
    add_box(scene, f"{name}_Header", (0.29, 0.040, 0.055), (0, -0.008, 0.40),
            make_std_mat(f"{name}_Hdr", "#1c524f", emit=0.22), bevel=0.003).parent = holder

    _add_text(scene, f"{name}_Title", "CAFE MENU", (0, -0.030, 0.385), 0.034, "#fff2cc", emit=1.4).parent = holder
    _add_text(scene, f"{name}_Item1", "LATTE ....... 280", (-0.135, -0.026, 0.31), 0.025, ink_txt, align_x="LEFT", emit=0.2).parent = holder
    _add_text(scene, f"{name}_Item2", "CAKE ........ 350", (-0.135, -0.026, 0.245), 0.025, ink_txt, align_x="LEFT", emit=0.2).parent = holder
    _add_text(scene, f"{name}_Item3", "PASTA", (-0.135, -0.026, 0.135), 0.042, ink_txt, align_x="LEFT", emit=0.25).parent = holder
    _add_text(scene, f"{name}_PriceNum", "450", (0.095, -0.028, 0.125), 0.068, "#c93b2b", align_x="CENTER", emit=0.55).parent = holder

    # Animated Detachable Red-Gold ₹ Symbol right in front of 450!
    rupee_badge = bpy.data.objects.new(f"{name}_RupeeBadge", None)
    scene.collection.objects.link(rupee_badge)
    rupee_badge.parent = holder
    rupee_badge.location = (0.015, -0.034, 0.138)
    _add_text(scene, f"{name}_RupeeTxt", "₹", (0, 0, -0.015), 0.072, "#ff3b3b", align_x="CENTER", emit=1.9, extrude=0.012).parent = rupee_badge

    return {"holder": holder, "rupee": rupee_badge}


def build_cafe_set(scene, assets_dir, origin=(0.0, 0.0, 0.0)):
    """Set 1 (x=0): Warm Upscale Cafe Luxe — Espresso Bar, Window, Pendant Lamp, Round Table, Menu & Concept Board."""
    ox, oy, oz = origin
    floor_m = make_tile_mat("Cafe_Floor", "#c29c76", "#b08963", "#4e3c2f", scale=3.8, rough=0.72)
    wall_m = make_textured_wall_mat("Cafe_Wall", "#bf946a", "#ad8158", rough=0.78)
    wain_m = make_std_mat("Cafe_Wainscot", "#1d4240", rough=0.60)
    trim_m = make_std_mat("Cafe_WoodTrim", "#3b2314", rough=0.52)

    add_box(scene, "Cafe_Floor", (8.6, 8.2, 0.12), (ox, oy, oz - 0.06), floor_m, bevel=0.0)
    add_box(scene, "Cafe_WallBack", (8.6, 0.20, 7.0), (ox, oy + 2.6, oz + 3.5), wall_m, bevel=0.0)
    add_box(scene, "Cafe_WallL", (0.20, 8.2, 7.0), (ox - 3.6, oy, oz + 3.5), wall_m, bevel=0.0)
    add_box(scene, "Cafe_WallR", (0.20, 8.2, 7.0), (ox + 3.6, oy, oz + 3.5), wall_m, bevel=0.0)
    add_box(scene, "Cafe_WainBack", (7.6, 0.06, 1.02), (ox, oy + 2.48, oz + 0.51), wain_m, bevel=0.005, ink_t=0.004)
    add_box(scene, "Cafe_RailBack", (7.6, 0.08, 0.08), (ox, oy + 2.47, oz + 1.04), trim_m, bevel=0.005, ink_t=0.004)

    # Espresso Bar + Coffee Machine + Stools + Chandelier + Window + Plants + Background Cozy Table
    import_glb(scene, "cafe-retail/kitchenBar.glb", assets_dir, "Cafe_Bar", (ox + 1.55, oy + 1.48, oz), target_height=0.92, rot_deg=(0, 0, 180))
    import_glb(scene, "cafe-retail/kitchenCoffeeMachine.glb", assets_dir, "Cafe_Espresso", (ox + 1.62, oy + 1.48, oz + 0.92), target_height=0.42, rot_deg=(0, 0, 180))
    import_glb(scene, "cafe-retail/stoolBar.glb", assets_dir, "Cafe_Stool1", (ox + 1.15, oy + 0.88, oz), target_height=0.66)
    import_glb(scene, "cafe-retail/stoolBar.glb", assets_dir, "Cafe_Stool2", (ox + 1.95, oy + 0.88, oz), target_height=0.66)
    import_glb(scene, "mint-cc0/potted-monstera-plant.glb", assets_dir, "Cafe_Monstera", (ox - 2.45, oy + 1.75, oz), target_height=1.42)
    import_glb(scene, "cafe-retail/pottedPlant.glb", assets_dir, "Cafe_PlantR", (ox + 2.65, oy + 1.85, oz), target_height=1.18)
    import_glb(scene, "polyhaven/lantern_chandelier_01.glb", assets_dir, "Cafe_Chandelier", (ox, oy - 0.55, oz + 2.52), target_height=0.48)

    # Decorative background bistro table & chairs (left corner, clear of hero characters!)
    import_glb(scene, "mint-cc0/round-coffee-table.glb", assets_dir, "Cafe_BgTable", (ox - 1.95, oy + 0.72, oz), target_height=0.74)
    import_glb(scene, "furniture/chair.glb", assets_dir, "Cafe_ChairL", (ox - 2.55, oy + 0.75, oz), target_height=0.86, rot_deg=(0, 0, 82))
    import_glb(scene, "furniture/chair.glb", assets_dir, "Cafe_ChairR", (ox - 1.35, oy + 0.82, oz), target_height=0.86, rot_deg=(0, 0, -95))

    build_window_with_sky(scene, "Cafe_Window", (ox - 1.35, oy + 2.45, oz + 1.85), rot_deg=(0, 0, 180), w=1.45, h=1.25)
    # Tone down window sky glow so highlights never blow out!
    if "Cafe_Window_Sky" in bpy.data.materials:
        bs = bpy.data.materials["Cafe_Window_Sky"].node_tree.nodes.get("Principled BSDF")
        if bs:
            bs.inputs["Base Color"].default_value = (1.0, 0.82, 0.50, 1.0)
            bs.inputs["Emission Strength"].default_value = 0.75

    build_wall_clock(scene, "Cafe_Clock", (ox + 0.05, oy + 2.46, oz + 2.15), rot_deg=(0, 0, 0), radius=0.22)
    build_wall_art(scene, "Cafe_Art", (ox + 1.65, oy + 2.46, oz + 1.92), rot_deg=(0, 0, 0), art_hex="#235c59", accent_hex="#ffc954")

    # Menu Signboard above espresso bar (`CAFE LUXE`)
    add_box(scene, "Cafe_SignBg", (1.65, 0.07, 0.42), (ox + 1.60, oy + 2.44, oz + 2.62),
            make_std_mat("Cafe_Sbg", "#1a2028", emit=0.14), bevel=0.012, ink_t=0.005)
    _add_text(scene, "Cafe_SignTxt", "CAFE LUXE", (ox + 1.60, oy + 2.39, oz + 2.54), 0.145, "#ffd466", emit=1.6)

    # Central Round Cafe Hero Table + Latte + Gourmet Plates + Hero Menu + Receipt
    hero_tbl = import_glb(scene, "mint-cc0/round-coffee-table.glb", assets_dir, "Cafe_HeroTable", (ox, oy - 0.65, oz), target_height=0.76)
    for ch in hero_tbl.children_recursive:
        if ch.type == "MESH":
            ch.data.materials.append(make_ink_mat("#261812"))
            sl = ch.modifiers.new("Ink", "SOLIDIFY"); sl.thickness = 0.004; sl.offset = 1.0; sl.use_flip_normals = True
            sl.material_offset = len(ch.data.materials) - 1

    build_latte_cup(scene, "Cafe_LatteL", loc=(ox - 0.28, oy - 0.72, oz + 0.76))
    pasta = build_gourmet_plate(scene, "Cafe_Pasta", loc=(ox - 0.02, oy - 0.86, oz + 0.76), food_hex="#e86f38", extra_cake=False)
    cake = build_gourmet_plate(scene, "Cafe_ExtraCake", loc=(ox + 0.30, oy - 0.72, oz + 0.76), extra_cake=True)
    menu = build_hero_menu_card(scene, "Cafe_HeroMenu", loc=(ox + 0.02, oy - 0.50, oz + 0.76), rot_deg=(8, 0, 8))

    # Long Unfurling Receipt hanging over right edge of table
    rcpt = build_paper_receipt(scene, "Cafe_BillReceipt", length=0.62)
    rcpt.location = (ox + 0.24, oy - 0.94, oz + 0.77)

    # Raised Concept Board (100% readable in Act 5!)
    cboard = build_concept_board(scene, "Cafe_ConceptBoard", title="THE PAIN OF PAYING", sub="CORNELL STUDY · +8% SPEND", loc=(ox, oy + 0.45, oz + 0.35))

    return {"menu": menu, "cake": cake, "pasta": pasta, "receipt": rcpt, "concept_board": cboard}


def build_cornell_set(scene, assets_dir, origin=(22.0, 0.0, 0.0)):
    """Set 2 (x=22): Cornell University Split Restaurant Experiment ($ MENU vs NO SYMBOL MENU + +8% Stack)."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    floor_m = make_pbr_mat("Cor_Floor", os.path.join(tex_dir, "american_walnut_veneer"), scale=(2.4, 2.4, 2.4), rough_bias=0.14)
    wall_m = make_textured_wall_mat("Cor_Wall", "#234e50", "#1b3f41", rough=0.76)
    red_m = make_std_mat("Cor_Red", "#e84545", rough=0.35, emit=1.1)
    teal_m = make_std_mat("Cor_Teal", "#38cfa8", rough=0.35, emit=0.9)

    add_box(scene, "Cor_Floor", (8.6, 7.6, 0.12), (ox, oy, oz - 0.06), floor_m, bevel=0.0)
    add_box(scene, "Cor_WallBack", (8.6, 0.20, 5.4), (ox, oy + 2.5, oz + 2.7), wall_m, bevel=0.0)
    add_box(scene, "Cor_WallL", (0.20, 7.6, 5.4), (ox - 3.6, oy, oz + 2.7), wall_m, bevel=0.0)
    add_box(scene, "Cor_WallR", (0.20, 7.6, 5.4), (ox + 3.6, oy, oz + 2.7), wall_m, bevel=0.0)
    add_box(scene, "Cor_Base", (8.0, 0.08, 0.22), (ox, oy + 2.38, oz + 0.11), make_std_mat("Cor_BM", "#3a2518"), ink_t=0.004)

    # Academic Banner (`CORNELL LAB STUDY` cleanly ABOVE table tags!) + Short Divider (clear of Waiter!)
    add_box(scene, "Cor_BannerBg", (3.2, 0.08, 0.56), (ox, oy + 2.36, oz + 2.66),
            make_std_mat("Cor_BBg", "#142029", emit=0.15), bevel=0.015, ink_t=0.005)
    _add_text(scene, "Cor_BannerTxt", "CORNELL LAB STUDY", (ox, oy + 2.30, oz + 2.58), 0.145, "#ffd466", emit=1.7)
    add_box(scene, "Cor_Divider", (0.07, 1.05, 1.35), (ox, oy - 0.45, oz + 0.68),
            make_std_mat("Cor_DivM", "#3b261b", rough=0.5), bevel=0.01, ink_t=0.004)

    import_glb(scene, "mint-cc0/fiddle-leaf-fig-in-pot.glb", assets_dir, "Cor_PlantL", (ox - 2.65, oy + 1.7, oz), target_height=1.48)
    import_glb(scene, "mint-cc0/wooden-bookshelf.glb", assets_dir, "Cor_BooksR", (ox + 2.35, oy + 1.9, oz), target_height=1.82, rot_deg=(0, 0, 180))

    # LEFT TABLE (x - 1.18): "$ SIGN MENU" -> 1 dish, modest check
    import_glb(scene, "mint-cc0/round-coffee-table.glb", assets_dir, "Cor_TableL", (ox - 1.18, oy - 0.52, oz), target_height=0.76)
    add_box(scene, "Cor_TagL", (1.02, 0.05, 0.30), (ox - 1.18, oy + 0.45, oz + 1.88),
            make_std_mat("Cor_TLBg", "#172333", emit=0.18), bevel=0.008, ink_t=0.004)
    _add_text(scene, "Cor_TagLTxt", "$ SIGN MENU", (ox - 1.18, oy + 0.41, oz + 1.82), 0.088, "#5ce1e6", emit=1.6)
    add_box(scene, "Cor_MenuL", (0.24, 0.03, 0.30), (ox - 1.18, oy - 0.34, oz + 0.91),
            make_std_mat("Cor_MLCard", "#f5f0e2", emit=0.14), bevel=0.004, ink_t=0.004)
    _add_text(scene, "Cor_MenuLTxt", "$ 20", (ox - 1.18, oy - 0.36, oz + 0.88), 0.068, "#186650", emit=0.6)
    build_gourmet_plate(scene, "Cor_PlateL", loc=(ox - 1.22, oy - 0.68, oz + 0.76), food_hex="#e86f38")
    coins_l = build_coin_stack(scene, "Cor_CoinsL", loc=(ox - 0.88, oy - 0.62, oz + 0.76), coins=4, col_hex="#5ce1e6")

    # RIGHT TABLE (x + 1.18): "NO SYMBOL MENU" -> overflowing dishes + +8% taller stack!
    import_glb(scene, "mint-cc0/round-coffee-table.glb", assets_dir, "Cor_TableR", (ox + 1.18, oy - 0.52, oz), target_height=0.76)
    add_box(scene, "Cor_TagR", (1.18, 0.05, 0.30), (ox + 1.18, oy + 0.45, oz + 1.88),
            make_std_mat("Cor_TRBg", "#291418", emit=0.18), bevel=0.008, ink_t=0.004)
    _add_text(scene, "Cor_TagRTxt", "NO SYMBOL: +8%", (ox + 1.18, oy + 0.41, oz + 1.82), 0.082, "#ff6b6b", emit=1.6)
    add_box(scene, "Cor_MenuR", (0.24, 0.03, 0.30), (ox + 1.18, oy - 0.34, oz + 0.91),
            make_std_mat("Cor_MRCard", "#f5f0e2", emit=0.14), bevel=0.004, ink_t=0.004)
    _add_text(scene, "Cor_MenuRTxt", "20", (ox + 1.18, oy - 0.36, oz + 0.88), 0.074, "#e03b2b", emit=0.7)
    build_gourmet_plate(scene, "Cor_PlateR1", loc=(ox + 1.05, oy - 0.68, oz + 0.76), food_hex="#e86f38")
    build_gourmet_plate(scene, "Cor_PlateR2", loc=(ox + 1.35, oy - 0.66, oz + 0.76), extra_cake=True)
    build_latte_cup(scene, "Cor_LatteR", loc=(ox + 1.18, oy - 0.84, oz + 0.76))
    coins_r = build_coin_stack(scene, "Cor_CoinsR", loc=(ox + 0.88, oy - 0.58, oz + 0.76), coins=10, col_hex="#f7b928")

    # Animatable "+8% SPEND" Comparison Pillar
    bar_r = add_box(scene, "Cor_BarPlus8", (0.26, 0.22, 0.95), (ox + 0.52, oy + 0.15, oz + 0.48), red_m, bevel=0.01, ink_t=0.004)
    bar_l = add_box(scene, "Cor_BarBase", (0.26, 0.22, 0.62), (ox - 0.52, oy + 0.15, oz + 0.31), teal_m, bevel=0.01, ink_t=0.004)
    return {"coins_r": coins_r, "coins_l": coins_l, "bar_r": bar_r, "bar_l": bar_l}


def build_neural_set(scene, assets_dir, origin=(44.0, 0.0, 0.0)):
    """Set 3 (x=44): Inside-Skull Neural Alarm Room (`anatomical-human-brain.glb` + Red Siren + Giant ₹ vs SCORE: 450)."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    floor_m = make_tile_mat("Neu_Floor", "#252040", "#1c1833", "#4c4375", scale=3.2, rough=0.52)
    wall_m = make_pbr_mat("Neu_Wall", os.path.join(tex_dir, "medieval_blocks_02"), scale=(1.8, 1.8, 1.8), tint_hex="#312854", rough_bias=0.18)
    rib_m = make_std_mat("Neu_Rib", "#d9a248", rough=0.32, metal=0.60, emit=0.20)
    cyan_m = make_std_mat("Neu_Cyan", "#45deb8", rough=0.25, emit=1.8)
    pink_m = make_std_mat("Neu_Pink", "#eb466f", rough=0.25, emit=1.6)

    add_box(scene, "Neu_Floor", (8.4, 7.8, 0.12), (ox, oy, oz - 0.06), floor_m, bevel=0.0)
    add_box(scene, "Neu_WallBack", (8.4, 0.20, 5.4), (ox, oy + 2.5, oz + 2.7), wall_m, bevel=0.0)
    add_box(scene, "Neu_WallL", (0.20, 7.8, 5.4), (ox - 3.6, oy, oz + 2.7), wall_m, bevel=0.0)
    add_box(scene, "Neu_WallR", (0.20, 7.8, 5.4), (ox + 3.6, oy, oz + 2.7), wall_m, bevel=0.0)
    for rx in (-2.2, -1.1, 0.0, 1.1, 2.2):
        add_box(scene, f"Neu_Rib_{rx:.1f}", (0.12, 0.14, 4.6), (ox + rx, oy + 2.38, oz + 2.3), rib_m, bevel=0.01, ink_t=0.003)
    add_box(scene, "Neu_Cond1", (6.4, 0.05, 0.05), (ox, oy + 2.34, oz + 3.10), cyan_m)
    add_box(scene, "Neu_Cond2", (6.4, 0.05, 0.05), (ox, oy + 2.34, oz + 1.12), pink_m)

    # Center Pedestal + Stylised Pink-Coral Anatomical Brain GLB with Crisp Ink Outline!
    add_box(scene, "Neu_Pedestal", (1.28, 0.86, 0.72), (ox, oy + 0.15, oz + 0.36),
            make_std_mat("Neu_PedM", "#1a2033", rough=0.45, metal=0.35), bevel=0.015, ink_t=0.005)
    brain = import_glb(scene, "mint-cc0/anatomical-human-brain.glb", assets_dir, "Neu_Brain",
                       (ox, oy + 0.15, oz + 0.84), target_height=0.86, rot_deg=(8, 0, 180))
    brain_pink = make_std_mat("Neu_BrainSkin", "#f09ead", rough=0.48, emit=0.14)
    brain_ink = make_ink_mat("#26121b")
    for ch in brain.children_recursive:
        if ch.type == "MESH":
            ch.data.materials.clear()
            ch.data.materials.append(brain_pink)
            ch.data.materials.append(brain_ink)
            sl = ch.modifiers.new("Ink", "SOLIDIFY"); sl.thickness = 0.006; sl.offset = 1.0; sl.use_flip_normals = True
            sl.material_offset = 1

    # Pulsing Red Alarm Siren Beacon CLEANLY ABOVE brain (z = 2.38 -> zero brain overlap!)
    alarm = bpy.data.objects.new("Neu_Alarm", None); scene.collection.objects.link(alarm)
    alarm.location = (ox, oy + 0.15, oz + 2.38)
    siren_m = make_std_mat("Neu_SirenM", "#ff2a2a", rough=0.22, emit=2.4)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.15, location=(0, 0, 0))
    sr = bpy.context.active_object; sr.data.materials.append(siren_m); sr.parent = alarm
    for ang in (25, -25, 0):
        add_box(scene, f"Neu_Ray_{ang}", (0.04, 0.04, 0.20), (math.sin(math.radians(ang))*0.26, -0.02, 0.14),
                siren_m, rot=(0, math.radians(-ang), 0)).parent = alarm
    add_box(scene, "Neu_AlarmBg", (1.25, 0.06, 0.32), (0, -0.06, -0.34), make_std_mat("Neu_AlBg", "#291016", emit=0.25), bevel=0.008, ink_t=0.004).parent = alarm
    _add_text(scene, "Neu_AlarmTxt", "PAIN ALARM!", (0, -0.10, -0.39), 0.112, "#ff6868", emit=2.0).parent = alarm

    # Floating Giant ₹ Orb (clean gap LEFT-ABOVE Garry's shoulder, never occluded!)
    giant_rupee = bpy.data.objects.new("Neu_GiantRupee", None); scene.collection.objects.link(giant_rupee)
    giant_rupee.location = (ox - 0.45, oy - 0.25, oz + 1.56)
    add_box(scene, "Neu_RupeeDisc", (0.36, 0.08, 0.36), (0, 0, 0),
            make_std_mat("Neu_RD", "#e83535", emit=1.2), bevel=0.02, ink_t=0.005).parent = giant_rupee
    _add_text(scene, "Neu_RTxt", "₹", (0, -0.055, -0.07), 0.23, "#ffffff", emit=2.0, extrude=0.016).parent = giant_rupee

    # Floating Calm Emerald Game-Score Display CLEANLY ABOVE brain (z = 2.15!)
    score_board = bpy.data.objects.new("Neu_ScoreBoard", None); scene.collection.objects.link(score_board)
    score_board.location = (ox, oy + 0.10, oz + 2.15)
    add_box(scene, "Neu_ScBg", (1.36, 0.08, 0.44), (0, 0, 0),
            make_std_mat("Neu_SBg", "#102826", emit=0.28), bevel=0.012, ink_t=0.005).parent = score_board
    _add_text(scene, "Neu_ScTxt", "GAME SCORE: 450", (0, -0.055, -0.055), 0.115, "#4ef29c", emit=2.0).parent = score_board

    return {"brain": brain, "alarm": alarm, "giant_rupee": giant_rupee, "score_board": score_board}
