"""Reusable PBR shaders, height-normalized GLB loader, hero props & concept boards."""
import os
import math
import bpy
import bmesh
from mathutils import Vector

def _h2l(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    def s2l(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), 1.0)

def make_ink_mat(hex_col="#281814"):
    name = f"EnvInk_{hex_col}"
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True; m.use_backface_culling = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = _h2l(hex_col); em.inputs[1].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs[0])
    return m

def make_std_mat(name, hex_col, rough=0.55, metal=0.0, emit=0.0, alpha=1.0, spec=0.45):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = _h2l(hex_col)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Specular IOR Level" in bsdf.inputs: bsdf.inputs["Specular IOR Level"].default_value = spec
    if emit > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = _h2l(hex_col)
        bsdf.inputs["Emission Strength"].default_value = emit
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    L(bsdf.outputs[0], out.inputs[0])
    return m

def make_pbr_mat(name, tex_dir, scale=(2.5, 2.5, 2.5), tint_hex=None, rough_bias=0.0, norm_str=0.45):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    L(tc.outputs["Object"], mp.inputs[0])

    diff_p = os.path.join(tex_dir, "diff.jpg")
    if os.path.exists(diff_p):
        td = nt.nodes.new("ShaderNodeTexImage"); td.image = bpy.data.images.load(diff_p, check_existing=True)
        L(mp.outputs[0], td.inputs[0])
        if tint_hex:
            mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 0.65; mix.inputs["B"].default_value = _h2l(tint_hex)
            L(td.outputs["Color"], mix.inputs["A"]); L(mix.outputs["Result"], bsdf.inputs["Base Color"])
        else:
            L(td.outputs["Color"], bsdf.inputs["Base Color"])
    elif tint_hex:
        bsdf.inputs["Base Color"].default_value = _h2l(tint_hex)

    rough_p = os.path.join(tex_dir, "rough.jpg")
    if os.path.exists(rough_p):
        tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = bpy.data.images.load(rough_p, check_existing=True)
        tr.image.colorspace_settings.name = "Non-Color"; L(mp.outputs[0], tr.inputs[0])
        if rough_bias != 0.0:
            add_n = nt.nodes.new("ShaderNodeMath"); add_n.operation = "ADD"; add_n.use_clamp = True
            add_n.inputs[1].default_value = rough_bias
            L(tr.outputs["Color"], add_n.inputs[0]); L(add_n.outputs[0], bsdf.inputs["Roughness"])
        else:
            L(tr.outputs["Color"], bsdf.inputs["Roughness"])

    nor_p = os.path.join(tex_dir, "nor_gl.jpg")
    if os.path.exists(nor_p):
        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = bpy.data.images.load(nor_p, check_existing=True)
        tn.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = norm_str
        L(mp.outputs[0], tn.inputs[0]); L(tn.outputs["Color"], nm.inputs["Color"]); L(nm.outputs["Normal"], bsdf.inputs["Normal"])

    L(bsdf.outputs[0], out.inputs[0])
    return m

def add_box(scene, name, size, loc, mat, bevel=0.015, rot=(0, 0, 0), ink_t=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = size; o.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        b = o.modifiers.new("Bevel", "BEVEL"); b.width = bevel; b.segments = 2
    o.data.materials.append(mat)
    if ink_t > 0:
        o.data.materials.append(make_ink_mat())
        s = o.modifiers.new("Ink", "SOLIDIFY")
        s.thickness = ink_t; s.offset = 1.0; s.use_flip_normals = True
        s.material_offset = len(o.data.materials) - 1
    return o

def import_glb(scene, rel_path, assets_dir, name, loc, target_height=None, scale=(1, 1, 1), rot_deg=(0, 0, 0)):
    full = os.path.join(assets_dir, "models", rel_path)
    if not os.path.exists(full): return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=full)
    imported = [o for o in bpy.data.objects if o not in before]
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    for o in imported:
        if o.parent is None: o.parent = holder
    if target_height is not None:
        bpy.context.view_layer.update()
        zs, xs, ys = [], [], []
        for o in imported:
            if o.type == "MESH" and o.data:
                mw = o.matrix_world
                for v in o.data.vertices:
                    p = mw @ v.co; xs.append(p.x); ys.append(p.y); zs.append(p.z)
        if zs:
            h_raw = max(zs) - min(zs)
            cx, cy, z_min = (max(xs)+min(xs))*0.5, (max(ys)+min(ys))*0.5, min(zs)
            s_fac = target_height / max(0.01, h_raw)
            for o in imported:
                if o.parent == holder:
                    o.location = (o.location.x - cx, o.location.y - cy, o.location.z - z_min)
            scale = (s_fac, s_fac, s_fac)
    holder.location = loc; holder.scale = scale
    holder.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return holder

def build_garment_on_hanger(scene, name, loc, rot_z_deg, cloth_mat, brass_mat, is_coat=False):
    holder = bpy.data.objects.new(name, None)
    scene.collection.objects.link(holder)
    holder.location = loc; holder.rotation_euler = (0, 0, math.radians(rot_z_deg))
    bm_h = bmesh.new()
    h_pts = [(-0.18, 0, -0.055), (-0.06, 0, -0.005), (0.0, 0, 0.015), (0.06, 0, -0.005), (0.18, 0, -0.055), (-0.18, 0, -0.055)]
    verts = [bm_h.verts.new(p) for p in h_pts]
    for i in range(len(verts) - 1): bm_h.edges.new((verts[i], verts[i + 1]))
    me_h = bpy.data.meshes.new(f"{name}_HangerM"); bm_h.to_mesh(me_h); bm_h.free()
    hang = bpy.data.objects.new(f"{name}_Hanger", me_h)
    scene.collection.objects.link(hang); hang.parent = holder
    hang.modifiers.new("Wire", "SKIN")
    for v in hang.data.skin_vertices[0].data: v.radius = (0.0045, 0.0045)
    hang.data.materials.append(brass_mat)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0045, depth=0.07, location=(0, 0, 0.045))
    hk = bpy.context.active_object; hk.data.materials.append(brass_mat); hk.parent = holder

    h_drop = 0.66 if is_coat else 0.46
    bm = bmesh.new()
    profile = [(-0.015, 0.075, 0.048), (-0.065, 0.175, 0.058), (-0.220, 0.148, 0.056),
               (-0.420, 0.165 if is_coat else 0.150, 0.062), (-h_drop, 0.195 if is_coat else 0.156, 0.068)]
    segs = 18; rings = []
    for z, rx, ry in profile:
        rv = []
        for i in range(segs):
            a = (i / segs) * math.pi * 2
            pleat = 0.006 * math.sin(a * 5.0) if z < -0.15 else 0.0
            rv.append(bm.verts.new((math.cos(a) * (rx + pleat), math.sin(a) * (ry + pleat * 0.7), z)))
        rings.append(rv)
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(segs):
            j = (i + 1) % segs; bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me_g = bpy.data.meshes.new(f"{name}_Mesh"); bm.to_mesh(me_g); bm.free()
    garment = bpy.data.objects.new(f"{name}_Body", me_g)
    scene.collection.objects.link(garment); garment.parent = holder
    for p in garment.data.polygons: p.use_smooth = True
    garment.data.materials.append(cloth_mat)
    for sgn, sname in [(-1, "L"), (1, "R")]:
        bpy.ops.mesh.primitive_cylinder_add(radius=0.040, depth=0.38 if is_coat else 0.22, location=(sgn*0.20, 0.0, -0.18 if is_coat else -0.12))
        sl = bpy.context.active_object; sl.name = f"{name}_Slv{sname}"
        sl.rotation_euler = (0, sgn*math.radians(-18), 0); bpy.ops.object.shade_smooth()
        sl.data.materials.append(cloth_mat); sl.parent = holder
    return holder

def build_mannequin(scene, name, loc, rot_z_deg, dress_mat, skin_mat, brass_mat):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc; holder.rotation_euler = (0, 0, math.radians(rot_z_deg))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.22, depth=0.06, location=(0, 0, 0.03))
    b = bpy.context.active_object; b.data.materials.append(brass_mat); b.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(radius=0.018, depth=0.72, location=(0, 0, 0.39))
    p = bpy.context.active_object; p.data.materials.append(brass_mat); p.parent = holder
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.17, location=(0, 0, 1.02))
    bust = bpy.context.active_object; bust.scale = (1.05, 0.72, 1.68)
    bpy.ops.object.shade_smooth(); bust.data.materials.append(dress_mat); bust.parent = holder
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.105, location=(0, 0, 1.46))
    hd = bpy.context.active_object; hd.scale = (0.90, 0.95, 1.15)
    bpy.ops.object.shade_smooth(); hd.data.materials.append(skin_mat); hd.parent = holder
    bpy.ops.mesh.primitive_torus_add(major_radius=0.10, minor_radius=0.028, location=(0, -0.01, 1.29))
    sc = bpy.context.active_object; bpy.ops.object.shade_smooth(); sc.data.materials.append(brass_mat); sc.parent = holder
    return holder

def build_perfume_bottle(scene, name, loc, gold_mat, glass_mat, liquid_mat, scale=1.0):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    holder.location = loc; holder.scale = (scale, scale, scale)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.042, depth=0.095, location=(0, 0, 0.048))
    body = bpy.context.active_object; bv = body.modifiers.new("Bevel", "BEVEL"); bv.width = 0.006; bv.segments = 2
    body.data.materials.append(glass_mat); body.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.032, depth=0.068, location=(0, 0, 0.044))
    liq = bpy.context.active_object; liq.data.materials.append(liquid_mat); liq.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.015, depth=0.022, location=(0, 0, 0.105))
    bpy.context.active_object.data.materials.append(gold_mat); bpy.context.active_object.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.024, depth=0.030, location=(0, 0, 0.130))
    bpy.context.active_object.data.materials.append(gold_mat); bpy.context.active_object.parent = holder
    return holder

def build_shopping_bag(scene, name, bag_hex, accent_hex, bag_w=0.22, bag_d=0.11, bag_h=0.28, ink_t=0.004):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    bag_mat = make_std_mat(f"{name}_Mat", bag_hex, rough=0.68, emit=0.14, spec=0.20)
    trim_mat = make_std_mat(f"{name}_Trim", accent_hex, rough=0.62, emit=0.16, spec=0.25)
    cord_mat = make_std_mat(f"{name}_Cord", "#f3ede0", rough=0.72, emit=0.15)
    ink_m = make_ink_mat()

    handle_drop = 0.095; bag_top_z = -handle_drop; bag_center_z = bag_top_z - bag_h * 0.5
    bm = bmesh.new()
    bw_bot, bd_bot = bag_w * 0.46, bag_d * 0.45
    bw_top, bd_top = bag_w * 0.50, bag_d * 0.50
    z_bot, z_top = bag_center_z - bag_h * 0.5, bag_top_z
    pts_bot = [(-bw_bot, -bd_bot, z_bot), (bw_bot, -bd_bot, z_bot), (bw_bot, bd_bot, z_bot), (-bw_bot, bd_bot, z_bot)]
    pts_top = [(-bw_top, -bd_top, z_top), (bw_top, -bd_top, z_top), (bw_top, bd_top, z_top), (-bw_top, bd_top, z_top)]
    vb = [bm.verts.new(p) for p in pts_bot]; vt = [bm.verts.new(p) for p in pts_top]
    bm.faces.new((vb[3], vb[2], vb[1], vb[0])); bm.faces.new((vt[0], vt[1], vt[2], vt[3]))
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(f"{name}_Mesh"); bm.to_mesh(me); bm.free()
    body = bpy.data.objects.new(f"{name}_Body", me); scene.collection.objects.link(body); body.parent = holder
    bv = body.modifiers.new("Bevel", "BEVEL"); bv.width = 0.008; bv.segments = 2; body.data.materials.append(bag_mat)
    if ink_t > 0:
        body.data.materials.append(ink_m)
        s = body.modifiers.new("Ink", "SOLIDIFY"); s.thickness = ink_t; s.offset = 1.0; s.use_flip_normals = True; s.material_offset = len(body.data.materials) - 1

    add_box(scene, f"{name}_Cuff", (bag_w*1.02, bag_d*1.02, 0.036), (0, 0, bag_top_z - 0.018), trim_mat, bevel=0.004).parent = holder
    add_box(scene, f"{name}_Emblem", (bag_w*0.44, bag_d*1.04, 0.042), (0, 0, bag_center_z + 0.015), trim_mat, bevel=0.004).parent = holder

    for sy in (-1, 1):
        bm_c = bmesh.new(); steps = 14; rx, rz = bag_w * 0.25, handle_drop + 0.005
        pts_c = [Vector((-math.cos(math.pi*(i/float(steps)))*rx, sy*bag_d*0.38, bag_top_z+math.sin(math.pi*(i/float(steps)))*rz)) for i in range(steps+1)]
        rings_c = []
        for idx, pt in enumerate(pts_c):
            d = (pts_c[min(steps, idx+1)] - pts_c[max(0, idx-1)]).normalized()
            q = Vector((0, 0, 1)).rotation_difference(d)
            rings_c.append([bm_c.verts.new(pt + (q @ Vector((math.cos(k/6.0*6.283)*0.0072, math.sin(k/6.0*6.283)*0.0072, 0)))) for k in range(6)])
        for i in range(steps):
            r0, r1 = rings_c[i], rings_c[i+1]
            for k in range(6): bm_c.faces.new((r0[k], r0[(k+1)%6], r1[(k+1)%6], r1[k]))
        bmesh.ops.recalc_face_normals(bm_c, faces=bm_c.faces)
        me_c = bpy.data.meshes.new(f"{name}_Cord_{sy}"); bm_c.to_mesh(me_c); bm_c.free()
        co = bpy.data.objects.new(f"{name}_Cord_{sy}", me_c); scene.collection.objects.link(co); co.parent = holder
        for p in co.data.polygons: p.use_smooth = True
        co.data.materials.append(cord_mat); co.data.materials.append(ink_m)
        sc = co.modifiers.new("Ink", "SOLIDIFY"); sc.thickness = 0.0028; sc.offset = 1.0; sc.use_flip_normals = True; sc.material_offset = 1
    return holder

def build_toothbrush_box(scene, name="ToothbrushBox", scale=1.0):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder); holder.scale = (scale, scale, scale)
    box_m = make_std_mat(f"{name}_Teal", "#28b498", rough=0.45, emit=0.22)
    head_m = make_std_mat(f"{name}_White", "#fdfaf0", rough=0.50, emit=0.25)
    list_m = make_std_mat(f"{name}_List", "#fff5cc", rough=0.75, emit=0.20)
    add_box(scene, f"{name}_Carton", (0.068, 0.044, 0.215), (0, 0, 0), box_m, bevel=0.005, ink_t=0.003).parent = holder
    add_box(scene, f"{name}_Window", (0.042, 0.048, 0.095), (0, 0, 0.045), head_m, bevel=0.003).parent = holder
    add_box(scene, f"{name}_ListSlip", (0.055, 0.006, 0.088), (0.022, -0.025, 0.032), list_m, bevel=0.001, rot=(0, math.radians(-10), math.radians(6)), ink_t=0.002).parent = holder
    return holder

def build_wristwatch(scene, name="WatchProp"):
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    brass = make_std_mat(f"{name}_Brass", "#e2b24a", rough=0.25, metal=0.92)
    dial = make_std_mat(f"{name}_Dial", "#fcfaf5", rough=0.45, emit=0.30)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.024, minor_radius=0.006, location=(0, 0, 0))
    b = bpy.context.active_object; b.data.materials.append(brass); b.parent = holder
    bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.012, location=(0, -0.024, 0), rotation=(math.radians(90), 0, 0))
    f = bpy.context.active_object; f.data.materials.append(dial); f.parent = holder
    return holder

def build_paper_receipt(scene, name="LongReceipt", length=0.68):
    """Dangling crisp crinkled cream paper mall receipt strip (`clean cream paper both sides + dark print lines`)."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder)
    paper_m = make_std_mat(f"{name}_Paper", "#faf6ea", rough=0.78, emit=0.28)
    text_m  = make_std_mat(f"{name}_Text", "#261c19", rough=0.80)
    red_m   = make_std_mat(f"{name}_Red", "#c93b2b", rough=0.65, emit=0.18)
    bm = bmesh.new()
    segs = 14; w = 0.072; rows = []
    for i in range(segs + 1):
        u = i / float(segs)
        z = -u * length
        y = 0.028 * math.sin(u * math.pi * 2.2) - 0.01 * u
        rows.append((bm.verts.new((-w, y, z)), bm.verts.new((w, y, z))))
    for i in range(segs):
        bm.faces.new((rows[i][0], rows[i][1], rows[i+1][1], rows[i+1][0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(f"{name}_Strip"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(f"{name}_Strip", me); scene.collection.objects.link(o); o.parent = holder
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(paper_m)
    th = o.modifiers.new("Thick", "SOLIDIFY"); th.thickness = 0.004; th.offset = 0.0
    # Printed item lines + red bold TOTAL bar visible from BOTH front & back of receipt strip
    for li, u in enumerate((0.18, 0.30, 0.42, 0.56, 0.70)):
        lz = -u * length
        ly = 0.028 * math.sin(u * math.pi * 2.2) - 0.01 * u
        add_box(scene, f"{name}_Ln{li}", (0.095, 0.010, 0.014), (0, ly, lz), text_m, bevel=0.0).parent = holder
    lz_tot = -0.84 * length
    ly_tot = 0.028 * math.sin(0.84 * math.pi * 2.2) - 0.01 * 0.84
    add_box(scene, f"{name}_Total", (0.105, 0.011, 0.028), (0, ly_tot, lz_tot), red_m, bevel=0.0).parent = holder
    return holder

def build_concept_board(scene, name="ConceptBoard", title="THE GRUEN TRANSFER", sub="1956 · SOUTHDALE DESIGN", loc=(0, 0, 0)):
    """Architectural brushed-brass & walnut Concept Board with 3D typography & embossed spiral maze motif."""
    holder = bpy.data.objects.new(name, None); scene.collection.objects.link(holder); holder.location = loc
    board_m = make_std_mat(f"{name}_DarkSlate", "#1c242e", rough=0.45, metal=0.25)
    brass_m = make_std_mat(f"{name}_Brass", "#d9aa4e", rough=0.25, metal=0.92)
    glow_m  = make_std_mat(f"{name}_TealGlow", "#4ee5c4", rough=0.20, emit=2.6)
    cream_m = make_std_mat(f"{name}_CreamText", "#fcfaf5", rough=0.35, emit=1.1)

    add_box(scene, f"{name}_Frame", (1.68, 0.10, 1.32), (0, 0.01, 1.35), brass_m, bevel=0.015, ink_t=0.004).parent = holder
    add_box(scene, f"{name}_Face",  (1.56, 0.11, 1.20), (0, -0.005, 1.35), board_m, bevel=0.01).parent = holder
    add_box(scene, f"{name}_PoleL", (0.06, 0.06, 0.72), (-0.52, 0.01, 0.36), brass_m, bevel=0.006).parent = holder
    add_box(scene, f"{name}_PoleR", (0.06, 0.06, 0.72), ( 0.52, 0.01, 0.36), brass_m, bevel=0.006).parent = holder

    # Concentric Spiral / Labyrinth Emblem rings in top half
    for r_i, rad in enumerate((0.26, 0.18, 0.10)):
        bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=0.014, location=(0, -0.065, 1.56), rotation=(math.radians(90), 0, 0))
        rg = bpy.context.active_object; rg.data.materials.append(glow_m if r_i != 1 else brass_m); rg.parent = holder

    bpy.ops.object.text_add(location=(0, -0.072, 1.08), rotation=(math.radians(90), 0, 0))
    t1 = bpy.context.active_object; t1.data.body = title; t1.data.align_x = "CENTER"
    t1.data.size = min(0.095, 1.25 / max(1, len(title) * 0.70)); t1.data.extrude = 0.012
    t1.data.materials.append(cream_m); t1.parent = holder

    bpy.ops.object.text_add(location=(0, -0.072, 0.90), rotation=(math.radians(90), 0, 0))
    t2 = bpy.context.active_object; t2.data.body = sub; t2.data.align_x = "CENTER"
    t2.data.size = min(0.062, 1.18 / max(1, len(sub) * 0.58)); t2.data.extrude = 0.008
    t2.data.materials.append(glow_m); t2.parent = holder
    return holder
