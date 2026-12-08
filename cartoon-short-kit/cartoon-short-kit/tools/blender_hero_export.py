"""Headless Blender Python (bpy) hero asset & UV/GLB export template for GarryDox v6.1.

Usage (once Blender 4.x is installed):
  blender --background --python tools/blender_hero_export.py -- --out assets/models/custom/hero.glb

Exports Y-Up GLTF Binary (.glb) compatible with Three.js GLTFLoader,
N8AOPostPass, and GarryDox PBR MaterialLibrary (engine/materials.js).
"""
import argparse
import sys

def main():
    try:
        import bpy  # type: ignore
    except ImportError:
        print("Blender Python (bpy) is only available when executed inside Blender: blender --background --python tools/blender_hero_export.py")
        sys.exit(1)

    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="assets/models/custom/hero.glb")
    args = ap.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    # Example high-detail beveled arch pedestal w/ smooth bevel & Principled BSDF
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.75, depth=0.9, location=(0, 0.45, 0))
    obj = bpy.context.active_object
    obj.name = "HeroPedestal"
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.025
    bev.segments = 3
    bpy.ops.object.shade_smooth()

    mat = bpy.data.materials.new(name="AgedStone")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.48, 0.42, 0.36, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.85
    obj.data.materials.append(mat)

    bpy.ops.export_scene.gltf(
        filepath=args.out,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    print(f"Exported Three.js-ready GLB -> {args.out}")


if __name__ == "__main__":
    main()
