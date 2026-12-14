"""Diagnostics for a spherical prop, in world metres. Run from a saved Blender scene."""
import bpy
from mathutils.bvhtree import BVHTree

def clearance(scene, sphere, radius, surfaces, first, last):
    """Find closest evaluated triangle on each mesh including its visible outline."""
    before=scene.frame_current
    minima={}
    try:
        for f in range(first,last+1):
            scene.frame_set(f)
            deps=bpy.context.evaluated_depsgraph_get()
            centre=sphere.evaluated_get(deps).matrix_world.translation
            for obj in surfaces:
                ob=obj.evaluated_get(deps)
                mesh=ob.data
                matrix=ob.matrix_world
                tree=BVHTree.FromPolygons([matrix@v.co for v in mesh.vertices],
                                         [p.vertices[:] for p in mesh.polygons])
                distance=tree.find_nearest(centre)[3]-radius
                minima[obj.name]=min(minima.get(obj.name,(float("inf"),0)),(distance,f))
    finally:
        scene.frame_set(before)
    return minima

if __name__=="__main__":
    ob=bpy.data.objects
    for name,(d,f) in clearance(bpy.context.scene,ob["Mandarin"],.108,
                       [ob[n] for n in ("Courier_Head","Garry_Muzzle","Garry_Nose","Garry_Head")],
                       0,232).items():
        print(f"Minimum surface clearance {name} {d*1000:.2f} mm at {f}",flush=True)
