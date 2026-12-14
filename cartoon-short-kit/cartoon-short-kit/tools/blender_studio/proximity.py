"""Triangle crossings of the flying drink against the character heads."""
import bpy,json
from pathlib import Path
from mathutils.bvhtree import BVHTree
s=bpy.context.scene
o=s.objects
cup=o['Iced coffee']
def tree(obj):
    ob=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return BVHTree.FromPolygons([ob.matrix_world@v.co for v in ob.data.vertices],
                                [tuple(p.vertices) for p in ob.data.polygons])
bad={}
for f in [*range(100,149),*range(217,266),*range(339,377)]:
    s.frame_set(f)
    parts={ob.name:tree(ob) for ob in cup.children_recursive if ob.type=='MESH'}
    for n in (['Chintu_Head'] if f<149 else ['Garry_Head','Garry_Nose','Garry_Muzzle']):
        if n not in o: raise KeyError(n)
        head=tree(o[n])
        for name,shape in parts.items():
            if head.overlap(shape): bad.setdefault(n+' / '+name,[]).append(f)
print(bad)
(Path(bpy.data.filepath).parent/'crossings.json').write_text(json.dumps(bad))


if bad: raise ValueError('Drink intersects face geometry')
