"""Reusable RicksClips-grade high-detail Blender 5.3 EEVEE sets and hero props."""
import math
import os
import bpy
import bmesh
from mathutils import Vector

from .studio_props import (
    make_ink_mat,
    make_std_mat,
    make_pbr_mat,
    add_box,
    import_glb,
    _h2l,
)


def make_tile_mat(name, col_a="#ebe3d5", col_b="#d8cbb8", mortar="#7d7265", scale=4.5, rough=0.45):
    """Procedural ceramic/kitchen tile material with crisp mortar lines (eliminates flat empty floors)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.5
    brick.inputs["Scale"].default_value = scale
    brick.inputs["Mortar Size"].default_value = 0.025
    brick.inputs["Mortar Smooth"].default_value = 0.25
    brick.inputs["Color1"].default_value = _h2l(col_a)
    brick.inputs["Color2"].default_value = _h2l(col_b)
    brick.inputs["Mortar"].default_value = _h2l(mortar)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.18
    L(tc.outputs["Object"], brick.inputs["Vector"])
    L(brick.outputs["Color"], bsdf.inputs["Base Color"])
    L(brick.outputs["Fac"], bump.inputs["Height"])
    L(bump.outputs["Normal"], bsdf.inputs["Normal"])
    L(bsdf.outputs[0], out.inputs[0])
    return m


def make_textured_wall_mat(name, col_a="#d9ceb8", col_b="#c9bca4", rough=0.72, noise_scale=8.0):
    """Subtle plaster/textured painted wall shader so walls never read as flat digital fill."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ns = nt.nodes.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = noise_scale
    ns.inputs["Detail"].default_value = 4.0
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = _h2l(col_a)
    mix.inputs["B"].default_value = _h2l(col_b)
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.08
    L(tc.outputs["Object"], ns.inputs["Vector"])
    L(ns.outputs["Fac"], mix.inputs["Factor"])
    L(mix.outputs["Result"], bsdf.inputs["Base Color"])
    L(ns.outputs["Fac"], bump.inputs["Height"])
    L(bump.outputs["Normal"], bsdf.inputs["Normal"])
    L(bsdf.outputs[0], out.inputs[0])
    return m


def build_wall_art(scene, name, loc, rot_deg=(0, 0, 0), size=(0.68, 0.52),
                   frame_hex="#5c3d28", art_hex="#3b7a8c", accent_hex="#f2b84b"):
    """Framed wall painting / poster with geometric cartoon art to break up blank walls."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc
    holder.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    fm = make_std_mat(f"{name}_Frame", frame_hex, rough=0.45)
    bg = make_std_mat(f"{name}_Bg", art_hex, rough=0.75, emit=0.08)
    ac = make_std_mat(f"{name}_Ac", accent_hex, rough=0.50, emit=0.18)
    w, h = size
    add_box(scene, f"{name}_Border", (w, 0.04, h), (0, 0, 0), fm, bevel=0.008, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_Canvas", (w * 0.84, 0.048, h * 0.82), (0, -0.004, 0), bg, bevel=0.002).parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=min(w, h) * 0.22, depth=0.014,
                                   location=(w * 0.12, -0.028, h * 0.10), rotation=(math.radians(90), 0, 0))
    sun = bpy.context.active_object; sun.data.materials.append(ac); sun.parent = holder
    add_box(scene, f"{name}_Hill", (w * 0.65, 0.016, h * 0.20), (-w * 0.06, -0.026, -h * 0.18),
            make_std_mat(f"{name}_HillM", "#234a52", rough=0.75), bevel=0.004).parent = holder
    return holder


def build_wall_clock(scene, name, loc, rot_deg=(0, 0, 0), radius=0.22):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc; holder.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    rim_m = make_std_mat(f"{name}_Rim", "#2b2420", rough=0.35, metal=0.4)
    face_m = make_std_mat(f"{name}_Face", "#fcfaf5", rough=0.45, emit=0.20)
    hand_m = make_std_mat(f"{name}_Hand", "#c93b2b", rough=0.40)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=radius, depth=0.045, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    c = bpy.context.active_object; c.data.materials.append(rim_m); c.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=radius * 0.86, depth=0.052, location=(0, -0.004, 0), rotation=(math.radians(90), 0, 0))
    f = bpy.context.active_object; f.data.materials.append(face_m); f.parent = holder
    add_box(scene, f"{name}_H1", (0.016, 0.014, radius * 0.56), (0, -0.032, radius * 0.22), hand_m, bevel=0.002).parent = holder
    add_box(scene, f"{name}_H2", (radius * 0.44, 0.014, 0.014), (radius * 0.18, -0.034, 0), rim_m, bevel=0.002).parent = holder
    return holder


def build_window_with_sky(scene, name, loc, rot_deg=(0, 0, 0), w=1.45, h=1.35):
    """Sunlit cartoon window with wooden mullions, sill, curtains & warm sky backdrop."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc; holder.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    wood_m = make_std_mat(f"{name}_Wood", "#5c3b24", rough=0.52)
    sky_m = make_std_mat(f"{name}_Sky", "#ffe9b8", rough=0.3, emit=1.6)
    curt_m = make_std_mat(f"{name}_Curt", "#e08e5a", rough=0.82)
    add_box(scene, f"{name}_SkyPane", (w, 0.03, h), (0, 0.02, 0), sky_m, bevel=0.0).parent = holder
    for sx in (-w * 0.5, 0.0, w * 0.5):
        add_box(scene, f"{name}_VBar_{sx:.2f}", (0.06, 0.08, h + 0.06), (sx, 0, 0), wood_m, bevel=0.006, ink_t=0.003).parent = holder
    for sz in (-h * 0.5, 0.06, h * 0.5):
        add_box(scene, f"{name}_HBar_{sz:.2f}", (w + 0.12, 0.08, 0.06), (0, 0, sz), wood_m, bevel=0.006, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_Sill", (w + 0.24, 0.18, 0.055), (0, -0.04, -h * 0.5 - 0.02), wood_m, bevel=0.008, ink_t=0.003).parent = holder
    for sx in (-w * 0.44, w * 0.44):
        add_box(scene, f"{name}_Curt_{sx:.2f}", (0.24, 0.09, h + 0.14), (sx, -0.05, 0.02), curt_m, bevel=0.025, ink_t=0.003).parent = holder
    return holder


def build_detailed_fridge(scene, name="Fridge", loc=(0, 0, 0), rot_z_deg=0.0, door_open_deg=105.0):
    """Hero openable 3D refrigerator filled with milk, juice, apples, egg tray & glowing shelves."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc; holder.rotation_euler = (0, 0, math.radians(rot_z_deg))

    shell_m = make_std_mat(f"{name}_Shell", "#cfd8e0", rough=0.32, metal=0.45)
    steel_m = make_std_mat(f"{name}_Steel", "#8e9ba6", rough=0.25, metal=0.80)
    glow_m = make_std_mat(f"{name}_Glow", "#dff8ff", rough=0.25, emit=1.15)
    shelf_m = make_std_mat(f"{name}_Glass", "#a5e8f7", rough=0.15, alpha=0.65)
    milk_m = make_std_mat(f"{name}_Milk", "#f8f6ef", rough=0.55, emit=0.10)
    oj_m = make_std_mat(f"{name}_OJ", "#f58a1f", rough=0.45, emit=0.12)
    red_m = make_std_mat(f"{name}_Apple", "#d93b2b", rough=0.40)
    green_m = make_std_mat(f"{name}_Bottle", "#2ba86d", rough=0.25, emit=0.10)

    # Outer carcass (back + sides + top + bottom + freezer top door)
    add_box(scene, f"{name}_Back", (0.94, 0.08, 1.92), (0, 0.34, 0.96), shell_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_SideL", (0.08, 0.72, 1.92), (-0.43, 0.0, 0.96), shell_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_SideR", (0.08, 0.72, 1.92), (0.43, 0.0, 0.96), shell_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_Top", (0.94, 0.74, 0.10), (0, 0.0, 1.87), shell_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_Mid", (0.86, 0.70, 0.07), (0, 0.0, 1.38), shell_m, bevel=0.010).parent = holder
    add_box(scene, f"{name}_Bot", (0.94, 0.74, 0.14), (0, 0.0, 0.07), shell_m, bevel=0.015).parent = holder
    # Glowing back cavity panel + top freezer door
    add_box(scene, f"{name}_LightBack", (0.76, 0.03, 1.24), (0, 0.29, 0.76), glow_m, bevel=0.005).parent = holder
    add_box(scene, f"{name}_FreezerDoor", (0.92, 0.07, 0.44), (0, -0.37, 1.66), shell_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_FreezerHnd", (0.38, 0.04, 0.035), (0, -0.43, 1.54), steel_m, bevel=0.008).parent = holder

    # 3 shelves inside fridge populated with colorful groceries
    for sz in (0.45, 0.78, 1.10):
        add_box(scene, f"{name}_Shelf_{sz:.2f}", (0.78, 0.56, 0.022), (0, 0.02, sz), shelf_m, bevel=0.004).parent = holder

    # Milk carton + OJ carton + green bottles + apples on shelves
    add_box(scene, f"{name}_Milk", (0.11, 0.11, 0.22), (-0.22, -0.02, 1.22), milk_m, bevel=0.008, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_MilkCap", (0.04, 0.04, 0.03), (-0.22, -0.02, 1.34), make_std_mat(f"{name}_Blue", "#2563eb"), bevel=0.003).parent = holder
    add_box(scene, f"{name}_OJ", (0.10, 0.10, 0.21), (-0.06, 0.02, 1.215), oj_m, bevel=0.008, ink_t=0.003).parent = holder
    for ix, rx in enumerate((0.14, 0.24)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.042, depth=0.22, location=(rx, 0.0, 0.90))
        bt = bpy.context.active_object; bt.data.materials.append(green_m); bt.parent = holder
    for ax, ay in ((-0.20, -0.02), (-0.11, 0.04), (-0.02, -0.03)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.045, location=(ax, ay, 0.84))
        ap = bpy.context.active_object; ap.data.materials.append(red_m); ap.parent = holder
    add_box(scene, f"{name}_VegBin", (0.68, 0.46, 0.22), (0, 0.02, 0.26), shelf_m, bevel=0.012).parent = holder

    # Open swinging door pivoted at RIGHT edge (+0.45, -0.35) so it swings open cleanly to the RIGHT without blocking subject!
    hinge = bpy.data.objects.new(f"{name}_DoorHinge", None); scene.collection.objects.link(hinge)
    hinge.parent = holder; hinge.location = (0.45, -0.35, 0.0)
    hinge.rotation_euler = (0, 0, math.radians(abs(door_open_deg)))
    add_box(scene, f"{name}_MainDoor", (0.90, 0.07, 1.24), (-0.45, 0.0, 0.76), shell_m, bevel=0.015, ink_t=0.004).parent = hinge
    add_box(scene, f"{name}_DoorHandle", (0.04, 0.05, 0.46), (-0.82, -0.06, 0.90), steel_m, bevel=0.008).parent = hinge
    for rz in (0.50, 0.95):
        add_box(scene, f"{name}_Rack_{rz:.2f}", (0.76, 0.12, 0.08), (-0.45, 0.09, rz), shelf_m, bevel=0.005).parent = hinge
        add_box(scene, f"{name}_DoorOJ_{rz:.2f}", (0.09, 0.09, 0.19), (-0.28, 0.09, rz + 0.12), oj_m, bevel=0.006, ink_t=0.003).parent = hinge
        add_box(scene, f"{name}_DoorMilk_{rz:.2f}", (0.09, 0.09, 0.20), (-0.56, 0.09, rz + 0.12), milk_m, bevel=0.006, ink_t=0.003).parent = hinge
    return holder


def build_water_bottle(scene, name="WaterBottle"):
    """Detailed cartoon water bottle with blue cap, water fill, label band & ink outline."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    glass_m = make_std_mat(f"{name}_Plastic", "#bceeff", rough=0.14, alpha=0.72, spec=0.8)
    water_m = make_std_mat(f"{name}_Water", "#43b7f0", rough=0.18, emit=0.22, alpha=0.88)
    cap_m = make_std_mat(f"{name}_Cap", "#1d4ed8", rough=0.35)
    lbl_m = make_std_mat(f"{name}_Label", "#ffffff", rough=0.45, emit=0.15)
    ink_m = make_ink_mat("#281814")

    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.042, depth=0.175, location=(0, 0, 0.09))
    body = bpy.context.active_object; bpy.ops.object.shade_smooth()
    body.data.materials.append(glass_m); body.data.materials.append(ink_m)
    s = body.modifiers.new("Ink", "SOLIDIFY"); s.thickness = 0.0032; s.offset = 1.0; s.use_flip_normals = True; s.material_offset = 1
    body.parent = holder

    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.036, depth=0.115, location=(0, 0, 0.065))
    wat = bpy.context.active_object; wat.data.materials.append(water_m); wat.parent = holder

    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.0435, depth=0.045, location=(0, 0, 0.095))
    lbl = bpy.context.active_object; lbl.data.materials.append(lbl_m); lbl.parent = holder

    bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=0.042, radius2=0.017, depth=0.042, location=(0, 0, 0.198))
    neck = bpy.context.active_object; neck.data.materials.append(glass_m); neck.parent = holder

    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.019, depth=0.026, location=(0, 0, 0.228))
    cap = bpy.context.active_object; cap.data.materials.append(cap_m); cap.parent = holder
    return holder


def build_thought_bulb(scene, name="ThoughtBulb", loc=(0, 0, 0)):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc
    bulb_m = make_std_mat(f"{name}_Glow", "#ffe055", rough=0.20, emit=3.2)
    base_m = make_std_mat(f"{name}_Base", "#8c7450", rough=0.35, metal=0.85)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.11, location=(0, 0, 0.06))
    b = bpy.context.active_object; bpy.ops.object.shade_smooth(); b.data.materials.append(bulb_m); b.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.048, depth=0.075, location=(0, 0, -0.055))
    bs = bpy.context.active_object; bs.data.materials.append(base_m); bs.parent = holder
    return holder


def build_rubber_stamp(scene, name="RubberStamp", loc=(0, 0, 0)):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc
    wood_m = make_std_mat(f"{name}_Wood", "#8c4b27", rough=0.45)
    brass_m = make_std_mat(f"{name}_Brass", "#d4a242", rough=0.28, metal=0.85)
    rub_m = make_std_mat(f"{name}_RedRub", "#d93829", rough=0.60, emit=0.25)
    add_box(scene, f"{name}_Block", (0.28, 0.14, 0.055), (0, 0, 0.045), wood_m, bevel=0.008, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_Pad", (0.27, 0.13, 0.025), (0, 0, 0.012), rub_m, bevel=0.003).parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.028, depth=0.035, location=(0, 0, 0.088))
    bpy.context.active_object.data.materials.append(brass_m); bpy.context.active_object.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.036, depth=0.125, location=(0, 0, 0.165))
    hnd = bpy.context.active_object; hnd.data.materials.append(wood_m); hnd.parent = holder
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.046, location=(0, 0, 0.235))
    knob = bpy.context.active_object; knob.data.materials.append(wood_m); knob.parent = holder
    return holder


def build_apartment_set(scene, assets_dir, origin=(0.0, 0.0, 0.0)):
    """Rich Kitchen + Connecting Archway Door + Bedroom set with zero empty walls."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    walnut_m = make_pbr_mat("Apt_WalnutFloor", os.path.join(tex_dir, "american_walnut_veneer"), scale=(2.2, 2.2, 2.2), rough_bias=0.06)
    kitchen_tile_m = make_tile_mat("Apt_KitchenTile", "#d6c4a9", "#cab79a", "#b09f87", scale=2.8, rough=0.48)
    backsplash_m = make_tile_mat("Apt_Backsplash", "#2b7370", "#246360", "#c9bfa8", scale=5.0, rough=0.38)
    wall_kit_m = make_textured_wall_mat("Apt_KitWall", "#cf8c5a", "#bd7948", rough=0.72)
    wall_bed_m = make_textured_wall_mat("Apt_BedWall", "#c78e52", "#b37b40", rough=0.75)
    trim_m = make_std_mat("Apt_TrimWood", "#54321c", rough=0.52)
    wain_m = make_std_mat("Apt_Wainscot", "#dfd2bc", rough=0.65)
    ceil_m = make_std_mat("Apt_Ceiling", "#d4c8b4", rough=0.85)

    # Kitchen floor (y = -4.0 .. 0.0) & Bedroom floor (y = 0.0 .. 4.8)
    add_box(scene, "Apt_KitchenFloor", (6.8, 4.2, 0.12), (ox, oy - 2.1, oz - 0.06), kitchen_tile_m, bevel=0.0)
    add_box(scene, "Apt_BedroomFloor", (6.8, 4.8, 0.12), (ox, oy + 2.4, oz - 0.06), walnut_m, bevel=0.0)
    add_box(scene, "Apt_Ceiling", (6.8, 9.0, 0.14), (ox, oy + 0.3, oz + 3.22), ceil_m, bevel=0.0)

    # Outer walls + baseboards + chair-rails
    add_box(scene, "Apt_WallL_Kit", (0.16, 4.2, 3.2), (ox - 3.32, oy - 2.1, oz + 1.6), wall_kit_m, bevel=0.0)
    add_box(scene, "Apt_WallR_Kit", (0.16, 4.2, 3.2), (ox + 3.32, oy - 2.1, oz + 1.6), wall_kit_m, bevel=0.0)
    add_box(scene, "Apt_WallBack_Kit", (6.8, 0.16, 3.2), (ox, oy - 4.18, oz + 1.6), wall_kit_m, bevel=0.0)

    add_box(scene, "Apt_WallL_Bed", (0.16, 4.8, 3.2), (ox - 3.32, oy + 2.4, oz + 1.6), wall_bed_m, bevel=0.0)
    add_box(scene, "Apt_WallR_Bed", (0.16, 4.8, 3.2), (ox + 3.32, oy + 2.4, oz + 1.6), wall_bed_m, bevel=0.0)
    add_box(scene, "Apt_WallBack_Bed", (6.8, 0.16, 3.2), (ox, oy + 4.78, oz + 1.6), wall_bed_m, bevel=0.0)

    # Dividing wall at y = 0.0 with wide open doorway (-0.82 .. +0.82, height 2.38)
    add_box(scene, "Apt_DivL", (2.55, 0.18, 3.2), (ox - 2.08, oy, oz + 1.6), wall_kit_m, bevel=0.01)
    add_box(scene, "Apt_DivR", (2.55, 0.18, 3.2), (ox + 2.08, oy, oz + 1.6), wall_kit_m, bevel=0.01)
    add_box(scene, "Apt_DivTop", (1.72, 0.18, 0.85), (ox, oy, oz + 2.78), wall_kit_m, bevel=0.01)

    # Rich wooden doorframe + threshold + half-open door leaf
    add_box(scene, "Apt_DoorJambL", (0.12, 0.26, 2.40), (ox - 0.82, oy, oz + 1.20), trim_m, bevel=0.01, ink_t=0.004)
    add_box(scene, "Apt_DoorJambR", (0.12, 0.26, 2.40), (ox + 0.82, oy, oz + 1.20), trim_m, bevel=0.01, ink_t=0.004)
    add_box(scene, "Apt_DoorHeader", (1.82, 0.26, 0.14), (ox, oy, oz + 2.40), trim_m, bevel=0.01, ink_t=0.004)
    add_box(scene, "Apt_Threshold", (1.70, 0.28, 0.025), (ox, oy, oz + 0.012), trim_m, bevel=0.004)

    # Baseboards & wainscoting rails along every visible wall
    for wx in (-3.22, 3.22):
        add_box(scene, f"Apt_Base_{wx:.1f}", (0.05, 8.8, 0.18), (ox + wx, oy + 0.3, oz + 0.09), wain_m, bevel=0.004)
        add_box(scene, f"{wx:.1f}_Chair", (0.04, 8.8, 0.06), (ox + wx, oy + 0.3, oz + 0.96), trim_m, bevel=0.004)
    add_box(scene, "Apt_BaseBackKit", (6.5, 0.05, 0.18), (ox, oy - 4.08, oz + 0.09), wain_m, bevel=0.004)
    add_box(scene, "Apt_BaseBackBed", (6.5, 0.05, 0.18), (ox, oy + 4.68, oz + 0.09), wain_m, bevel=0.004)

    # Kitchen Hero Props: Open Fridge + Kitchen Counter + Left-Wall Backsplash (clear of doorway!)
    build_detailed_fridge(scene, "Apt_Fridge", loc=(ox + 1.05, oy - 1.55, oz), rot_z_deg=-25.0, door_open_deg=110.0)
    add_box(scene, "Apt_KitBacksplash", (0.05, 2.20, 0.95), (ox - 3.16, oy - 1.65, oz + 1.32), backsplash_m, bevel=0.004)
    import_glb(scene, "cafe-retail/kitchenBar.glb", assets_dir, "Apt_KitCounter1", (ox - 1.35, oy - 1.55, oz), target_height=0.92, rot_deg=(0, 0, 90))
    import_glb(scene, "cafe-retail/kitchenBarEnd.glb", assets_dir, "Apt_KitCounter2", (ox - 2.35, oy - 2.35, oz), target_height=0.92, rot_deg=(0, 0, 90))
    import_glb(scene, "cafe-retail/kitchenCoffeeMachine.glb", assets_dir, "Apt_CoffeeMach", (ox - 1.35, oy - 1.55, oz + 0.92), target_height=0.40)
    import_glb(scene, "polyhaven/vintage_electric_kettle/vintage_electric_kettle.gltf", assets_dir, "Apt_Kettle", (ox - 1.35, oy - 1.10, oz + 0.92), target_height=0.28, rot_deg=(0, 0, 35))
    import_glb(scene, "polyhaven/brass_pan_01/brass_pan_01.gltf", assets_dir, "Apt_BrassPan", (ox - 2.35, oy - 2.35, oz + 0.93), target_height=0.11, rot_deg=(0, 0, -25))
    import_glb(scene, "cafe-retail/pottedPlant.glb", assets_dir, "Apt_KitPlant", (ox - 2.35, oy - 0.65, oz), target_height=1.05)
    import_glb(scene, "cinema/lampSquareCeiling.glb", assets_dir, "Apt_KitLamp", (ox, oy - 2.0, oz + 2.85), target_height=0.28)
    build_window_with_sky(scene, "Apt_KitWindow", (ox - 3.18, oy - 1.85, oz + 1.65), rot_deg=(0, 0, -90))
    build_wall_clock(scene, "Apt_KitClock", (ox - 1.55, oy - 0.11, oz + 2.15), rot_deg=(0, 0, 0))
    build_wall_art(scene, "Apt_KitArt", (ox + 1.65, oy - 0.11, oz + 1.80), rot_deg=(0, 0, 0), art_hex="#245c5a", accent_hex="#ffcf5c")

    # Bedroom Hero Props: Cozy Patterned Rug, Bed, Nightstand, Desk Lamp, Bookshelf, TV, Fig Tree, Window, Art
    rug_m = make_tile_mat("Apt_BedRugMat", "#b84b39", "#a33d2d", "#c79658", scale=4.2, rough=0.88)
    add_box(scene, "Apt_BedRug", (2.40, 1.80, 0.024), (ox + 0.15, oy + 1.85, oz + 0.012), rug_m, bevel=0.008, ink_t=0.003)
    import_glb(scene, "mint-cc0/double-bed-with-headboard.glb", assets_dir, "Apt_Bed", (ox - 1.45, oy + 2.55, oz), target_height=1.08, rot_deg=(0, 0, 0))
    import_glb(scene, "mint-cc0/wooden-nightstand.glb", assets_dir, "Apt_Nightstand", (ox - 0.18, oy + 3.05, oz), target_height=0.62)
    import_glb(scene, "mint-cc0/desk-lamp.glb", assets_dir, "Apt_BedLamp", (ox - 0.18, oy + 3.05, oz + 0.62), target_height=0.42, rot_deg=(0, 0, -25))
    import_glb(scene, "mint-cc0/wooden-bookshelf.glb", assets_dir, "Apt_Bookshelf", (ox + 1.45, oy + 2.85, oz), target_height=1.85, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/fiddle-leaf-fig-in-pot.glb", assets_dir, "Apt_BedPlant", (ox + 2.35, oy + 1.15, oz), target_height=1.45)
    import_glb(scene, "mint-cc0/flat-screen-tv.glb", assets_dir, "Apt_BedTV", (ox + 1.55, oy + 0.25, oz + 0.90), target_height=0.72, rot_deg=(0, 0, 180))
    build_window_with_sky(scene, "Apt_BedWindow", (ox + 3.18, oy + 2.20, oz + 1.65), rot_deg=(0, 0, 90))
    build_wall_art(scene, "Apt_BedArt", (ox - 0.95, oy + 4.65, oz + 1.75), rot_deg=(0, 0, 180), art_hex="#3a6b7c", accent_hex="#ffe799")


def build_lab_diorama_set(scene, assets_dir, origin=(18.0, 0.0, 0.0)):
    """Warm University Lab with Wooden Diorama Table, Microscope, Bookshelf & Brain Model."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    walnut_m = make_pbr_mat("Lab_Floor", os.path.join(tex_dir, "american_walnut_veneer"), scale=(2.5, 2.5, 2.5))
    wall_m = make_textured_wall_mat("Lab_Wall", "#2e5c5e", "#244c4e", rough=0.72)
    wood_m = make_std_mat("Lab_WoodTrim", "#5c3d24", rough=0.50)

    add_box(scene, "Lab_Floor", (7.0, 7.0, 0.12), (ox, oy, oz - 0.06), walnut_m, bevel=0.0)
    add_box(scene, "Lab_WallBack", (7.0, 0.18, 3.4), (ox, oy + 2.6, oz + 1.7), wall_m, bevel=0.0)
    add_box(scene, "Lab_WallL", (0.18, 7.0, 3.4), (ox - 3.4, oy, oz + 1.7), wall_m, bevel=0.0)
    add_box(scene, "Lab_WallR", (0.18, 7.0, 3.4), (ox + 3.4, oy, oz + 1.7), wall_m, bevel=0.0)
    add_box(scene, "Lab_BaseBack", (6.8, 0.06, 0.20), (ox, oy + 2.48, oz + 0.10), wood_m, bevel=0.005)
    add_box(scene, "Lab_ChairBack", (6.8, 0.05, 0.07), (ox, oy + 2.48, oz + 1.05), wood_m, bevel=0.005)

    build_window_with_sky(scene, "Lab_Win", (ox - 2.0, oy + 2.46, oz + 1.85), rot_deg=(0, 0, 180))
    build_wall_art(scene, "Lab_Chart", (ox + 0.1, oy + 2.46, oz + 1.85), rot_deg=(0, 0, 180), size=(0.95, 0.65),
                   art_hex="#1c3547", accent_hex="#5ce1e6")
    import_glb(scene, "mint-cc0/wooden-bookshelf.glb", assets_dir, "Lab_Books", (ox + 2.05, oy + 2.10, oz), target_height=1.95, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/fiddle-leaf-fig-in-pot.glb", assets_dir, "Lab_Plant", (ox - 2.65, oy + 1.80, oz), target_height=1.50)

    # Main Lab Demonstration Desk + Microscope + Brain Model + Desk Lamp
    import_glb(scene, "mint-cc0/wooden-office-desk.glb", assets_dir, "Lab_Desk", (ox, oy - 0.10, oz), target_height=0.78, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/laboratory-microscope.glb", assets_dir, "Lab_Scope", (ox - 0.72, oy - 0.35, oz + 0.78), target_height=0.38, rot_deg=(0, 0, 28))
    import_glb(scene, "mint-cc0/anatomical-human-brain.glb", assets_dir, "Lab_Brain", (ox + 0.76, oy - 0.25, oz + 0.78), target_height=0.28, rot_deg=(0, 0, -25))
    import_glb(scene, "mint-cc0/desk-lamp.glb", assets_dir, "Lab_Lamp", (ox + 0.88, oy + 0.15, oz + 0.78), target_height=0.40, rot_deg=(0, 0, -135))

    # 2-Track Wooden Diorama Board on the Desk (Track B FRONT with Doorway, Track A BACK)
    board_m = make_std_mat("Lab_DioBoard", "#422b1c", rough=0.48)
    track_a_m = make_std_mat("Lab_TrackA", "#22b573", rough=0.42, emit=0.14)
    track_b_m = make_std_mat("Lab_TrackB", "#eb5757", rough=0.42, emit=0.14)
    gold_m = make_std_mat("Lab_Gold", "#e0b048", rough=0.32, metal=0.6)
    add_box(scene, "Lab_DioBase", (1.28, 0.62, 0.045), (ox, oy - 0.18, oz + 0.805), board_m, bevel=0.008, ink_t=0.003)
    add_box(scene, "Lab_TrackBStrip", (1.14, 0.20, 0.025), (ox, oy - 0.34, oz + 0.835), track_b_m, bevel=0.004)
    add_box(scene, "Lab_TrackAStrip", (1.14, 0.20, 0.025), (ox, oy - 0.02, oz + 0.835), track_a_m, bevel=0.004)
    # Ornate Miniature Arch Doorway on FRONT Track B (y = -0.34)
    add_box(scene, "Lab_MiniDoorL", (0.04, 0.04, 0.44), (ox + 0.05, oy - 0.43, oz + 1.05), gold_m, bevel=0.004, ink_t=0.002)
    add_box(scene, "Lab_MiniDoorR", (0.04, 0.04, 0.44), (ox + 0.05, oy - 0.25, oz + 1.05), gold_m, bevel=0.004, ink_t=0.002)
    add_box(scene, "Lab_MiniDoorTop", (0.055, 0.24, 0.05), (ox + 0.05, oy - 0.34, oz + 1.28), gold_m, bevel=0.005, ink_t=0.002)


def build_brain_clerk_office(scene, assets_dir, origin=(36.0, 0.0, 0.0)):
    """Dramatic Inside-Skull Neural Control Room with Desk, Filing Cabinet, Laptop & Monitors."""
    ox, oy, oz = origin
    tex_dir = os.path.join(assets_dir, "textures")
    floor_m = make_tile_mat("Brain_Floor", "#272342", "#1e1b36", "#4f467a", scale=3.2, rough=0.35)
    wall_m = make_pbr_mat("Brain_WallPBR", os.path.join(tex_dir, "medieval_blocks_02"), scale=(1.8, 1.8, 1.8), tint_hex="#332b57", rough_bias=0.1)
    rib_m = make_std_mat("Brain_GoldRib", "#eab354", rough=0.30, metal=0.65, emit=0.35)
    neon_m = make_std_mat("Brain_CyanNeon", "#4ef2d2", rough=0.20, emit=2.8)
    pink_m = make_std_mat("Brain_PinkNeon", "#ff5c8a", rough=0.20, emit=2.4)
    paper_m = make_std_mat("Brain_Folder", "#f7e2a8", rough=0.65, emit=0.12)

    add_box(scene, "Brain_Floor", (7.4, 7.4, 0.12), (ox, oy, oz - 0.06), floor_m, bevel=0.0)
    add_box(scene, "Brain_WallBack", (7.4, 0.20, 4.0), (ox, oy + 2.5, oz + 2.0), wall_m, bevel=0.0)
    add_box(scene, "Brain_WallL", (0.20, 7.4, 4.0), (ox - 3.4, oy, oz + 2.0), wall_m, bevel=0.0)
    add_box(scene, "Brain_WallR", (0.20, 7.4, 4.0), (ox + 3.4, oy, oz + 2.0), wall_m, bevel=0.0)

    # Architectural neural arch ribs + subtle conduits
    for rx in (-2.2, -1.1, 0.0, 1.1, 2.2):
        add_box(scene, f"Brain_Rib_{rx:.1f}", (0.12, 0.14, 3.8), (ox + rx, oy + 2.38, oz + 1.9), rib_m, bevel=0.01)
    add_box(scene, "Brain_Conduit1", (6.2, 0.05, 0.05), (ox, oy + 2.35, oz + 2.95), neon_m, bevel=0.0)
    add_box(scene, "Brain_Conduit2", (6.2, 0.05, 0.05), (ox, oy + 2.35, oz + 1.15), pink_m, bevel=0.0)

    # Giant glowing anatomical brain sculpture mounted above desk
    import_glb(scene, "mint-cc0/anatomical-human-brain.glb", assets_dir, "Brain_SkyDome", (ox, oy + 1.45, oz + 2.45), target_height=1.15, rot_deg=(12, 0, 180))

    # Clerk Desk + Chair + Filing Cabinet + Laptop + Monitor
    import_glb(scene, "mint-cc0/wooden-office-desk.glb", assets_dir, "Brain_Desk", (ox, oy - 0.10, oz), target_height=0.78, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/office-desk-chair.glb", assets_dir, "Brain_Chair", (ox, oy + 0.58, oz), target_height=1.02, rot_deg=(0, 0, 180))
    import_glb(scene, "mint-cc0/office-filing-cabinet.glb", assets_dir, "Brain_Cabinet", (ox - 1.35, oy + 0.45, oz), target_height=1.35, rot_deg=(0, 0, 22))
    import_glb(scene, "furniture/laptop.glb", assets_dir, "Brain_Laptop", (ox + 0.48, oy - 0.10, oz + 0.78), target_height=0.25, rot_deg=(0, 0, 155))
    import_glb(scene, "mint-cc0/desktop-computer-monitor.glb", assets_dir, "Brain_Monitor", (ox - 0.52, oy + 0.05, oz + 0.78), target_height=0.44, rot_deg=(0, 0, 195))

    # Animatable Red Filing Drawer on right side of cabinet
    drawer = add_box(scene, "Brain_AnimDrawer", (0.48, 0.52, 0.24), (ox - 1.28, oy + 0.22, oz + 0.96),
                     make_std_mat("Brain_DrawM", "#e05b3c", rough=0.45), bevel=0.008, ink_t=0.003)

    # Manila File Folder on desk + Stamp Pad + Rubber Stamp
    add_box(scene, "Brain_Folder", (0.34, 0.26, 0.025), (ox - 0.04, oy - 0.22, oz + 0.795), paper_m, bevel=0.004, ink_t=0.003)
    add_box(scene, "Brain_StampPad", (0.16, 0.12, 0.022), (ox + 0.26, oy - 0.28, oz + 0.792),
            make_std_mat("Brain_InkPad", "#222026", rough=0.6), bevel=0.003)
    stamp = build_rubber_stamp(scene, "Brain_Stamp", loc=(ox + 0.26, oy - 0.28, oz + 0.805))

    # Crisp 3D Status Screens above desk (`BEDROOM [CLOSED]` + `KITCHEN TAB [EMPTY]`)
    scr_bg = make_std_mat("Brain_ScrBg", "#141826", rough=0.35, emit=0.25)
    for sx, txt, col in [(-0.85, "BEDROOM: CLOSED", "#ff6b6b"), (0.85, "KITCHEN: EMPTY RAM", "#4ef2d2")]:
        pan = add_box(scene, f"Brain_Panel_{sx:.1f}", (1.32, 0.06, 0.44), (ox + sx, oy + 1.85, oz + 1.82), scr_bg, bevel=0.01, ink_t=0.004)
        bpy.ops.object.text_add(location=(ox + sx, oy + 1.80, oz + 1.77), rotation=(math.radians(90), 0, 0))
        t_ob = bpy.context.active_object; t_ob.data.body = txt; t_ob.data.align_x = "CENTER"
        t_ob.data.size = 0.105; t_ob.data.extrude = 0.008
        t_ob.data.materials.append(make_std_mat(f"Brain_Txt_{sx:.1f}", col, rough=0.2, emit=2.2))

    return {"drawer": drawer, "stamp": stamp}
