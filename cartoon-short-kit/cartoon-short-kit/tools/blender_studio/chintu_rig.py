"""
GarryDox Reusable Blender Character Rigs:
  - build_chintu_v2: Approved Chintu v2 Model Sheet (tapered hoodie, zipper, kangaroo pocket, swept hair, noodle limbs)
  - build_garry_capybara_v2: Approved Garry Capybara Mascot (cocoa coat, sculpted ears/muzzle, glasses decal, tapered outfit)
"""
import os
import math
import bpy
import bmesh
from mathutils import Vector

def hex_to_linear(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    def s2l(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), 1.0)

def get_or_make_ink_mat(hex_col="#281814"):
    name = f"InkHull_{hex_col}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.use_backface_culling = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = hex_to_linear(hex_col)
    em.inputs[1].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs[0])
    return m

def make_cloth_cel_mat(name, hex_col, crepe_dir=None, lit_weight=0.58):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_to_linear(hex_col)
    bsdf.inputs["Roughness"].default_value = 0.88
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.06
    if crepe_dir and os.path.exists(os.path.join(crepe_dir, "nor_gl.jpg")):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (4.0, 4.0, 4.0)
        ti = nt.nodes.new("ShaderNodeTexImage")
        ti.image = bpy.data.images.load(os.path.join(crepe_dir, "nor_gl.jpg"), check_existing=True)
        ti.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.22
        L(tc.outputs["Object"], mp.inputs[0]); L(mp.outputs[0], ti.inputs[0])
        L(ti.outputs["Color"], nm.inputs["Color"]); L(nm.outputs["Normal"], bsdf.inputs["Normal"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_to_linear(hex_col)
    em.inputs["Strength"].default_value = 1.0
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 1.0 - lit_weight
    L(bsdf.outputs[0], mix.inputs[1])
    L(em.outputs[0], mix.inputs[2])
    L(mix.outputs[0], out.inputs[0])
    return m

def make_matte_cel_mat(name, hex_col, lit_weight=0.50):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_to_linear(hex_col)
    bsdf.inputs["Roughness"].default_value = 0.94
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.04
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_to_linear(hex_col)
    em.inputs["Strength"].default_value = 1.0
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 1.0 - lit_weight
    L(bsdf.outputs[0], mix.inputs[1])
    L(em.outputs[0], mix.inputs[2])
    L(mix.outputs[0], out.inputs[0])
    return m

def add_ink_hull(obj, thickness=0.0085):
    ink_m = get_or_make_ink_mat("#281814")
    obj.data.materials.append(ink_m)
    mod = obj.modifiers.new("InkOutline", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = len(obj.data.materials) - 1
    return obj

def _build_tapered_hoodie(name, scene, cloth_mat, ink_mat, show_pocket=True):
    bm = bmesh.new()
    rings = [
        (0.580, 0.145, 0.110),
        (0.590, 0.192, 0.142),
        (0.650, 0.206, 0.156),
        (0.760, 0.202, 0.152),
        (0.900, 0.178, 0.134),
        (1.045, 0.136, 0.104),
        (1.125, 0.095, 0.076),
    ]
    segs = 32
    ring_verts = []
    for z, rx, ry in rings:
        rv = []
        for i in range(segs):
            ang = (i / segs) * math.pi * 2
            rv.append(bm.verts.new((math.cos(ang) * rx, math.sin(ang) * ry, z)))
        ring_verts.append(rv)
    bot_c = bm.verts.new((0, 0, 0.578))
    top_c = bm.verts.new((0, 0, 1.130))
    for r_i in range(len(ring_verts) - 1):
        r0, r1 = ring_verts[r_i], ring_verts[r_i + 1]
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((bot_c, ring_verts[0][j], ring_verts[0][i]))
        bm.faces.new((top_c, ring_verts[-1][i], ring_verts[-1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    me = bpy.data.meshes.new(f"{name}_HoodieMesh")
    bm.to_mesh(me); bm.free()
    torso = bpy.data.objects.new(f"{name}_Torso", me)
    scene.collection.objects.link(torso)
    for p in torso.data.polygons: p.use_smooth = True
    torso.data.materials.append(cloth_mat)
    add_ink_hull(torso, 0.008)

    def surface_rx_ry(z):
        if z <= 0.59: return (0.192, 0.142)
        if z <= 0.65:
            t = (z - 0.59) / 0.06
            return (0.192 + t * 0.014, 0.142 + t * 0.014)
        if z <= 0.76:
            t = (z - 0.65) / 0.11
            return (0.206 - t * 0.004, 0.156 - t * 0.004)
        if z <= 0.90:
            t = (z - 0.76) / 0.14
            return (0.202 - t * 0.024, 0.152 - t * 0.018)
        if z <= 1.045:
            t = (z - 0.90) / 0.145
            return (0.178 - t * 0.042, 0.134 - t * 0.030)
        return (0.136, 0.104)

    def surface_y_at(x, z, offset=0.0065):
        rx, ry = surface_rx_ry(z)
        ratio = min(0.95, abs(x) / max(1e-4, rx))
        return -ry * math.sqrt(max(0.0, 1.0 - ratio * ratio)) - offset

    def make_poly_tube(mname, pts, rad=0.005):
        bm_t = bmesh.new()
        rings_t = []
        for idx, pt in enumerate(pts):
            p_cur = Vector(pt)
            p_dir = (Vector(pts[min(len(pts)-1, idx+1)]) - Vector(pts[max(0, idx-1)])).normalized()
            q = Vector((0, 0, 1)).rotation_difference(p_dir)
            rv = []
            for k in range(6):
                a = (k / 6.0) * math.pi * 2
                rv.append(bm_t.verts.new(p_cur + (q @ Vector((math.cos(a)*rad, math.sin(a)*rad, 0)))))
            rings_t.append(rv)
        for i in range(len(rings_t) - 1):
            r0, r1 = rings_t[i], rings_t[i+1]
            for k in range(6):
                nk = (k + 1) % 6
                bm_t.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
        bmesh.ops.recalc_face_normals(bm_t, faces=bm_t.faces)
        me_t = bpy.data.meshes.new(mname)
        bm_t.to_mesh(me_t); bm_t.free()
        ob_t = bpy.data.objects.new(mname, me_t)
        ob_t.data.materials.append(ink_mat)
        scene.collection.objects.link(ob_t)
        return ob_t

    parts = [torso]
    z_pts = [(0.0, surface_y_at(0.0, zv, 0.0065), zv) for zv in (0.60, 0.68, 0.78, 0.90, 1.01, 1.095)]
    parts.append(make_poly_tube(f"{name}_Zip", z_pts, 0.0062))

    # Hoodie drawstrings + cream tips (adds RicksClips-grade silhouette linework)
    cord_mat = make_matte_cel_mat(f"{name}_CordMat", "#f4efe4", lit_weight=0.40)
    for sx, sname in [(-0.042, "L"), (0.042, "R")]:
        c_pts = [
            (sx, surface_y_at(sx, 1.09, 0.010), 1.095),
            (sx * 1.08, surface_y_at(sx * 1.08, 1.02, 0.011), 1.015),
            (sx * 1.15, surface_y_at(sx * 1.15, 0.94, 0.012), 0.945),
        ]
        cord_ob = make_poly_tube(f"{name}_Cord_{sname}", c_pts, 0.0055)
        cord_ob.data.materials[0] = cord_mat
        add_ink_hull(cord_ob, 0.0032)
        parts.append(cord_ob)

    # Bottom hem rib seam line
    hem_pts = []
    for i in range(25):
        ang = (i / 24.0) * math.pi * 2
        hem_pts.append((math.cos(ang) * 0.196, math.sin(ang) * 0.146, 0.595))
    parts.append(make_poly_tube(f"{name}_HemSeam", hem_pts, 0.0055))

    if show_pocket:
        pk_corners = [(-0.088, 0.755), (0.088, 0.755), (0.106, 0.630), (-0.106, 0.630), (-0.088, 0.755)]
        pk_pts = []
        for ei in range(4):
            x0, z0 = pk_corners[ei]; x1, z1 = pk_corners[ei + 1]
            for s in range(6):
                u = s / 6.0
                px, pz = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u
                pk_pts.append((px, surface_y_at(px, pz, 0.0075), pz))
        pk_pts.append(pk_pts[0])
        parts.append(make_poly_tube(f"{name}_Pocket", pk_pts, 0.0052))

    bpy.ops.mesh.primitive_torus_add(major_radius=0.105, minor_radius=0.018, major_segments=24, minor_segments=10, location=(0, 0.005, 1.12))
    collar = bpy.context.active_object; collar.name = f"{name}_HoodRim"
    collar.scale = (1.02, 0.85, 0.85)
    bpy.ops.object.shade_smooth()
    collar.data.materials.append(cloth_mat)
    add_ink_hull(collar, 0.0055)
    parts.append(collar)
    return parts

def _create_base_armature(scene, name):
    root = bpy.data.objects.new(f"{name}_Root", None)
    scene.collection.objects.link(root)

    arm_data = bpy.data.armatures.new(f"{name}_Arm")
    arm_obj = bpy.data.objects.new(f"{name}_Rig", arm_data)
    arm_obj.parent = root
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def mk_bone(bname, h, t, parent=None, connect=False):
        b = eb.new(bname); b.head = h; b.tail = t
        if parent: b.parent = parent; b.use_connect = connect
        return b

    def mk_ik(bname, h, parent=None):
        b = eb.new(bname); b.head = h; b.tail = (h[0], h[1] + 0.12, h[2]); b.roll = 0.0
        if parent: b.parent = parent
        return b

    pelvis_b = mk_ik("Pelvis", (0, 0, 0.58))
    spine_b  = mk_bone("Spine",  (0, 0, 0.64), (0, 0, 1.08), pelvis_b, False)
    mk_bone("Head",   (0, 0, 1.12), (0, 0, 1.64), spine_b, False)

    thighL = mk_bone("Thigh.L", (-0.088, 0, 0.60), (-0.088, -0.02, 0.31), pelvis_b)
    mk_bone("Shin.L", (-0.088, -0.02, 0.31), (-0.088, 0, 0.026), thighL, True)
    mk_ik("IK_Foot.L", (-0.088, 0, 0.026)); mk_ik("Pole_Knee.L", (-0.088, -0.45, 0.32))

    thighR = mk_bone("Thigh.R", (0.088, 0, 0.60), (0.088, -0.02, 0.31), pelvis_b)
    mk_bone("Shin.R", (0.088, -0.02, 0.31), (0.088, 0, 0.026), thighR, True)
    mk_ik("IK_Foot.R", (0.088, 0, 0.026)); mk_ik("Pole_Knee.R", (0.088, -0.45, 0.32))

    uarmL = mk_bone("UArm.L", (-0.155, 0.005, 0.985), (-0.238, 0.020, 0.785), spine_b)
    mk_bone("FArm.L", (-0.238, 0.020, 0.785), (-0.258, -0.025, 0.560), uarmL, True)
    mk_ik("IK_Hand.L", (-0.258, -0.025, 0.560)); mk_ik("Pole_Elb.L", (-0.55, 0.35, 0.80))

    uarmR = mk_bone("UArm.R", (0.155, 0.005, 0.985), (0.238, 0.020, 0.785), spine_b)
    mk_bone("FArm.R", (0.238, 0.020, 0.785), (0.258, -0.025, 0.560), uarmR, True)
    mk_ik("IK_Hand.R", (0.258, -0.025, 0.560)); mk_ik("Pole_Elb.R", (0.55, 0.35, 0.80))

    bpy.ops.object.mode_set(mode="POSE")
    pb = arm_obj.pose.bones
    for s_b, t_b, p_b, ang in [
        ("Shin.L", "IK_Foot.L", "Pole_Knee.L", -90),
        ("Shin.R", "IK_Foot.R", "Pole_Knee.R", -90),
        ("FArm.L", "IK_Hand.L", "Pole_Elb.L",  -90),
        ("FArm.R", "IK_Hand.R", "Pole_Elb.R",   90),
    ]:
        c = pb[s_b].constraints.new("IK")
        c.target = arm_obj; c.subtarget = t_b
        c.pole_target = arm_obj; c.pole_subtarget = p_b
        c.pole_angle = math.radians(ang); c.chain_count = 2
    bpy.ops.object.mode_set(mode="OBJECT")

    def bind_to_bone(mesh_obj, bone_name):
        if mesh_obj.type == "CURVE":
            bpy.context.view_layer.objects.active = mesh_obj
            bpy.ops.object.convert(target="MESH")
            mesh_obj.parent = None
            mesh_obj.matrix_world.identity()
        vg = mesh_obj.vertex_groups.new(name=bone_name)
        vg.add([v.index for v in mesh_obj.data.vertices], 1.0, "REPLACE")
        mod = mesh_obj.modifiers.new("Arm", "ARMATURE"); mod.object = arm_obj
        mesh_obj.parent = arm_obj

    return root, arm_obj, arm_data, pb, bind_to_bone

def _build_limbs(name, arm_obj, arm_data, bind_to_bone, ink_mat, hand_mat):
    shoe_mat = get_or_make_ink_mat("#1a1514")
    def build_noodle(b1, b2, r, side_sign, is_arm):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=1.0, location=(0, 0, 0))
        m = bpy.context.active_object; m.name = f"{name}_{b1}_{b2}"
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.subdivide(number_cuts=14)
        bpy.ops.object.mode_set(mode="OBJECT")
        p1 = Vector(arm_data.bones[b1].head_local)
        p2 = Vector(arm_data.bones[b2].tail_local)
        span = p2 - p1
        rot_q = Vector((0, 0, 1)).rotation_difference(span.normalized())
        for v in m.data.vertices:
            u = v.co.z + 0.5
            xy = rot_q @ Vector((v.co.x, v.co.y, 0))
            v.co = p1.lerp(p2, u) + xy
        vg1 = m.vertex_groups.new(name=b1); vg2 = m.vertex_groups.new(name=b2)
        for v in m.data.vertices:
            u = (v.co - p1).dot(span.normalized()) / max(1e-4, span.length)
            w2 = max(0.0, min(1.0, (u - 0.16) / 0.68))
            w2 = w2 * w2 * (3 - 2 * w2)
            vg1.add([v.index], 1.0 - w2, "REPLACE")
            vg2.add([v.index], w2, "REPLACE")
        bpy.ops.object.shade_smooth()
        m.data.materials.append(ink_mat)
        mod = m.modifiers.new("Arm", "ARMATURE"); mod.object = arm_obj
        m.parent = arm_obj
        from .articulation import joint_skin
        joint_skin(m,arm_obj,b1,b2)

        if is_arm:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r, location=(0, 0, 0))
            sh_cap = bpy.context.active_object; sh_cap.name = f"{name}_ShCap_{b1}"
            for v in sh_cap.data.vertices: v.co += p1
            bpy.ops.object.shade_smooth(); sh_cap.data.materials.append(ink_mat); bind_to_bone(sh_cap, b1)

        tail = Vector(arm_data.bones[b2].tail_local)
        if is_arm:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.042, location=(0, 0, 0))
            cap_o = bpy.context.active_object; cap_o.name = f"{name}_Hand_{b2}"
            for v in cap_o.data.vertices:
                v.co.x = tail.x + v.co.x * 0.96; v.co.y = tail.y + v.co.y * 0.85; v.co.z = tail.z + v.co.z * 1.05
            bpy.ops.object.shade_smooth()
            cap_o.data.materials.append(hand_mat); add_ink_hull(cap_o, 0.005); bind_to_bone(cap_o, b2)

            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.018, location=(0, 0, 0))
            th = bpy.context.active_object; th.name = f"{name}_Thumb_{b2}"
            for v in th.data.vertices:
                v.co.x = tail.x - side_sign * 0.028 + v.co.x * 0.8; v.co.y = tail.y - 0.020 + v.co.y * 1.1; v.co.z = tail.z + 0.015 + v.co.z * 1.2
            bpy.ops.object.shade_smooth()
            th.data.materials.append(hand_mat); add_ink_hull(th, 0.004); bind_to_bone(th, b2)
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.040, location=(0, 0, 0))
            shoe = bpy.context.active_object; shoe.name = f"{name}_Shoe_{b2}"
            for v in shoe.data.vertices:
                v.co.x = tail.x + v.co.x * 0.86; v.co.y = tail.y - 0.028 + v.co.y * 1.55; v.co.z = tail.z + v.co.z * 0.56
            bpy.ops.object.shade_smooth(); shoe.data.materials.append(shoe_mat); bind_to_bone(shoe, b2)

            # White sneaker sole trim for RicksClips-style foot readability
            sole_mat = make_matte_cel_mat(f"{name}_SoleMat", "#f5f2ea", lit_weight=0.35)
            bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.038, depth=0.012, location=(0, 0, 0))
            sole = bpy.context.active_object; sole.name = f"{name}_Sole_{b2}"
            for v in sole.data.vertices:
                v.co.x = tail.x + v.co.x * 0.92; v.co.y = tail.y - 0.028 + v.co.y * 1.58; v.co.z = tail.z - 0.016 + v.co.z
            bpy.ops.object.shade_smooth(); sole.data.materials.append(sole_mat); add_ink_hull(sole, 0.003); bind_to_bone(sole, b2)

    build_noodle("Thigh.L", "Shin.L", 0.020, -1, False)
    build_noodle("Thigh.R", "Shin.R", 0.020,  1, False)
    build_noodle("UArm.L",  "FArm.L", 0.0185, -1, True)
    build_noodle("UArm.R",  "FArm.R", 0.0185,  1, True)

def _build_face_decal(name, img_path, y_depth_func, z_center, bind_to_bone):
    bpy.ops.mesh.primitive_plane_add(size=0.50, location=(0, 0, 0))
    face_p = bpy.context.active_object; face_p.name = f"{name}_Face"
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=6)
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in face_p.data.vertices:
        fx, fz = v.co.x, v.co.y
        v.co.x = fx; v.co.y = y_depth_func(fx, fz); v.co.z = z_center + fz
    face_mat = bpy.data.materials.new(f"{name}_FaceMat")
    face_mat.use_nodes = True
    fnt = face_mat.node_tree; fnt.nodes.clear(); fL = fnt.links.new
    fo = fnt.nodes.new("ShaderNodeOutputMaterial")
    fe = fnt.nodes.new("ShaderNodeEmission")
    ft = fnt.nodes.new("ShaderNodeBsdfTransparent")
    fm = fnt.nodes.new("ShaderNodeMixShader")
    img_node = fnt.nodes.new("ShaderNodeTexImage")
    img_node.image = bpy.data.images.load(img_path, check_existing=True)
    fL(img_node.outputs["Color"], fe.inputs[0])
    fL(img_node.outputs["Alpha"], fm.inputs[0])
    fL(ft.outputs[0], fm.inputs[1]); fL(fe.outputs[0], fm.inputs[2]); fL(fm.outputs[0], fo.inputs[0])
    face_mat.surface_render_method = "DITHERED"
    face_p.data.materials.append(face_mat)
    bind_to_bone(face_p, "Head")
    return img_node, face_mat, face_p

def build_chintu_v2(scene, name="Chintu", shirt_hex="#268682", hat_style="swept",
                    hat_col=None, faces_dir=None, crepe_dir=None, with_anim_face=False):
    root, arm_obj, arm_data, pb, bind_to_bone = _create_base_armature(scene, name)
    ink_mat = get_or_make_ink_mat("#281814")
    cloth_mat = make_cloth_cel_mat(f"{name}_Hoodie", shirt_hex, crepe_dir, lit_weight=0.56)
    head_mat = make_matte_cel_mat(f"{name}_HeadMat", "#fcfaf5", lit_weight=0.45)
    hair_mat = make_matte_cel_mat(f"{name}_HairMat", hat_col or "#2a1e1a", lit_weight=0.68)
    mitten_mat = make_matte_cel_mat(f"{name}_Mitten", "#fcfaf5", lit_weight=0.45)

    for part in _build_tapered_hoodie(name, scene, cloth_mat, ink_mat):
        bind_to_bone(part, "Pelvis")

    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=24, radius=0.275, location=(0, 0, 0))
    head = bpy.context.active_object; head.name = f"{name}_Head"
    for v in head.data.vertices:
        nx, ny = v.co.x / 0.275, v.co.z / 0.275
        sq = 1.0 + 0.055 * (abs(nx)**4 + abs(ny)**4)
        v.co.x *= 1.04 * sq; v.co.y *= 0.93; v.co.z = 1.38 + v.co.z * 0.99 * sq
    bpy.ops.object.shade_smooth(); head.data.materials.append(head_mat); add_ink_hull(head, 0.009)
    bind_to_bone(head, "Head")

    if hat_style == "cap":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=0.275, location=(0, 0, 0))
        cap = bpy.context.active_object; cap.name = f"{name}_Cap"
        for v in cap.data.vertices:
            if v.co.z < 0.09: v.co.z = 0.09
            v.co.x *= 1.08; v.co.y *= 0.98; v.co.z = 1.40 + v.co.z * 1.02
        bpy.ops.object.shade_smooth(); cap.data.materials.append(hair_mat); add_ink_hull(cap, 0.006); bind_to_bone(cap, "Head")
        bpy.ops.mesh.primitive_cylinder_add(radius=0.19, depth=0.025, location=(0, 0.21, 1.48))
        brim = bpy.context.active_object; brim.scale = (0.95, 1.15, 1.0); brim.rotation_euler = (math.radians(-14), 0, 0)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        brim.data.materials.append(hair_mat); add_ink_hull(brim, 0.005); bind_to_bone(brim, "Head")
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=0.275, location=(0, 0, 0))
        hair = bpy.context.active_object; hair.name = f"{name}_Hair"
        for v in hair.data.vertices:
            nx, ny = v.co.x / 0.275, max(0.0, v.co.z) / 0.275
            sq = 1.0 + 0.055 * (abs(nx)**4 + abs(ny)**4)
            cut_z = 0.132 - max(0.0, v.co.y) * 0.44
            if v.co.z < cut_z:
                v.co.z = cut_z
                rc = math.sqrt(max(0.0, 0.275**2 - cut_z**2))
                cr = math.hypot(v.co.x, v.co.y) or 1e-4
                v.co.x *= rc / cr; v.co.y *= rc / cr
            v.co.x *= 1.062 * sq; v.co.y *= 0.965; v.co.z = 1.38 + v.co.z * 1.030 * sq
        bpy.ops.object.shade_smooth(); hair.data.materials.append(hair_mat); add_ink_hull(hair, 0.0055); bind_to_bone(hair, "Head")

        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.088, location=(0.045, -0.09, 1.65))
        tuft = bpy.context.active_object; tuft.name = f"{name}_HairTuft"
        tuft.scale = (1.55, 1.15, 0.62); tuft.rotation_euler = (math.radians(10), math.radians(-15), math.radians(-18))
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        bpy.ops.object.shade_smooth(); tuft.data.materials.append(hair_mat); add_ink_hull(tuft, 0.005); bind_to_bone(tuft, "Head")

    fn = "skeptical_closed.png" if with_anim_face else "bg_calm.png"
    img_node, face_mat, face_obj = _build_face_decal(name, os.path.join(faces_dir, fn), lambda fx, fz: -0.260 + (fx**2 + fz**2)*1.02, 1.36, bind_to_bone)
    _build_limbs(name, arm_obj, arm_data, bind_to_bone, ink_mat, mitten_mat)
    return {"root": root, "arm": arm_obj, "pb": pb, "face_img": img_node, "face_mat": face_mat, "face_obj": face_obj, "bind": bind_to_bone}

def build_garry_capybara_v2(scene, name="Garry", shirt_hex="#1c5c59", faces_dir=None, crepe_dir=None, role="casual", tailored=False):
    """Build stylized Garry Capybara mascot matching GarryDox channel identity (cocoa snout, rounded ears, deadpan glasses, optional bowtie/buttons)."""
    root, arm_obj, arm_data, pb, bind_to_bone = _create_base_armature(scene, name)
    ink_mat = get_or_make_ink_mat("#281814")
    cloth_mat = make_cloth_cel_mat(f"{name}_Vest", shirt_hex, crepe_dir, lit_weight=0.58)
    fur_mat = make_matte_cel_mat(f"{name}_FurMat", "#9c6b49", lit_weight=0.52)
    paw_mat = make_matte_cel_mat(f"{name}_Paw", "#84583a", lit_weight=0.52)

    for part in _build_tapered_hoodie(name, scene, cloth_mat, ink_mat):
        bind_to_bone(part, "Pelvis")

    # Crisp bowtie + vest buttons for Garry's iconic silhouette
    tie_hex = "#e05b3c" if role == "clerk" else "#1f7a74"
    tie_mat = make_matte_cel_mat(f"{name}_TieMat", tie_hex, lit_weight=0.45)
    btn_mat = make_matte_cel_mat(f"{name}_BtnMat", "#f5d77a", lit_weight=0.40)
    for sx, sname in [(-0.032, "L"), (0.032, "R")]:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.026, depth=0.038, location=(sx, -.169 if tailored else -.098, .961 if tailored else 1.045), rotation=(0, math.radians(90 if sx < 0 else -90), 0))
        bw = bpy.context.active_object; bw.name = f"{name}_Bow_{sname}"
        bw.scale = (1.05,1.25,1.9) if tailored else (0.65, 0.55, 1.0); bpy.ops.object.transform_apply(scale=True)
        bw.data.materials.append(tie_mat); add_ink_hull(bw, 0.0035); bind_to_bone(bw, "Pelvis")
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.014, location=(0, -0.104, 1.045))
    bk = bpy.context.active_object; bk.name = f"{name}_BowKnot"; bk.data.materials.append(tie_mat); add_ink_hull(bk, 0.003); bind_to_bone(bk, "Pelvis")
    for bi, bz in enumerate((0.92, 0.80, 0.68)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.011, location=(0.028, -0.150 if bz < 0.85 else -0.132, bz))
        bt = bpy.context.active_object; bt.name = f"{name}_Btn_{bi}"; bt.scale = (1.0, 0.45, 1.0)
        bt.data.materials.append(btn_mat); add_ink_hull(bt, 0.0028); bind_to_bone(bt, "Pelvis")

    # Broad skull and an independently modelled blunt muzzle. All in head rest space.
    def sculpt(label, center, radii, mat, power=1, outline=.004):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=28, radius=1)
        part = bpy.context.object
        part.name = name + "_" + label
        for v in part.data.vertices:
            for i, c in enumerate(v.co.copy()):
                v.co[i] = center[i] + radii[i] * math.copysign(abs(c)**power,c)
        part.data.materials.append(mat)
        bpy.ops.object.shade_smooth()
        if outline:
            add_ink_hull(part, outline)
        bind_to_bone(part, "Head")

    cocoa = make_matte_cel_mat(name+"_Cocoa", "#71432f", lit_weight=.58)
    caramel = make_matte_cel_mat(name+"_Caramel", "#bb8358", lit_weight=.60)
    sculpt("Head",(0,0,1.36),(.267,.285,.218),fur_mat,.80,.007)
    sculpt("Muzzle",(0,-.267,1.284),(.193,.209,.112),caramel,.62)
    sculpt("Nose",(0,-.454,1.342),(.116,.036,.042),cocoa,.67,.002)
    for side in (-1,1):
        sculpt("Ear",(side*.216,.08,1.512),(.046,.036,.057),cocoa,.83)
        sculpt("InnerEar",(side*.216,.049,1.513),(.023,.008,.03),ink_mat,1,0)
        sculpt("Nostril",(side*.068,-.487,1.351),(.024,.009,.012),ink_mat,.86,0)
        sculpt("Temple",(side*.124,-.223,1.44),(.012,.075,.006),ink_mat,.75,0)
        for i in range(3):
            sculpt("Whisker",(side*(.092+.022*i),-.474+.004*i,1.283+.012*(i%2)),
                   (.005,.005,.005),cocoa,1,0)

    if tailored:
        for side in (-1,1):
            sculpt("EarRim",(side*.225,.046,1.505),(.047,.034,.05),fur_mat,.8,.003)
            sculpt("EarFold",(side*.225,.014,1.506),(.028,.013,.032),cocoa,.85,0)
            sculpt("BrowTuft",(side*.123,-.245,1.492),(.038,.012,.009),cocoa,.9,0)
        for ob in arm_obj.children:
            if ob.name.endswith(("_Zip","_Cord_L","_Cord_R","_Pocket")):
                ob.hide_render=True
    # Reuse animated eyes and mouth from existing PNGs without the old flat nose patch.
    img_node, face_mat, face_obj = _build_face_decal(
        name, os.path.join(faces_dir,"garry_deadpan.png"),lambda x,z: 0, 1.4, bind_to_bone)
    mesh = bmesh.new()
    mesh.from_mesh(face_obj.data)
    uv = mesh.loops.layers.uv.active
    for face in list(mesh.faces):
        row = round((sum(l[uv].uv.y for l in face.loops)/4-.5)*7)
        if row not in (1, -1):
            mesh.faces.remove(face)
            continue
        for loop in face.loops:
            top = loop[uv].uv.y > (.6 if row==1 else .4)
            x = loop.vert.co.x
            if row == 1:
                loop[uv].uv.y = 1-(270 if top else 506)/1024
                loop.vert.co.z = 1.526 if top else 1.403
                loop.vert.co.y = -.298 + .9*x*x
            else:
                loop[uv].uv.y = 1-(606 if top else 752)/1024
                loop.vert.co.z = 1.31 if top else 1.228
                loop.vert.co.y = -.482 + .34*x*x
    mesh.to_mesh(face_obj.data)
    mesh.free()
    nodes = face_mat.node_tree.nodes
    link = face_mat.node_tree.links.new
    # Suppress the tan patch while retaining dark ink, white eyes and red tongue.
    diff = nodes.new("ShaderNodeVectorMath")
    diff.operation = "DISTANCE"
    diff.inputs[1].default_value = hex_to_linear("#b07e58")[:3]
    link(img_node.outputs["Color"], diff.inputs[0])
    mask = nodes.new("ShaderNodeMath")
    mask.operation = "GREATER_THAN"
    mask.inputs[1].default_value = .12
    link(diff.outputs["Value"],mask.inputs[0])
    alpha = nodes.new("ShaderNodeMath")
    alpha.operation = "MULTIPLY"
    link(mask.outputs[0],alpha.inputs[0])
    link(img_node.outputs["Alpha"],alpha.inputs[1])
    link(alpha.outputs[0],next(n for n in nodes if n.type=="MIX_SHADER").inputs[0])
    _build_limbs(name, arm_obj, arm_data, bind_to_bone, ink_mat, paw_mat)
    return {"root": root, "arm": arm_obj, "pb": pb, "face_img": img_node, "face_mat": face_mat, "face_obj": face_obj, "bind": bind_to_bone}
