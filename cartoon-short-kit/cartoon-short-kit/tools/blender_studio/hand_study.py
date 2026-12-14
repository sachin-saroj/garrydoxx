from pathlib import Path
import bpy,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio.silhouette import build
sc=bpy.context.scene
folder=Path(sys.argv[-1])
cup=sc.objects['Iced coffee']
profile=[(-.104,.061),(-.08,.066),(-.076,.068),(.068,.082),(.07,.081),(.097,.083)]
for who,side,hold in [('Chintu','R',(32,125)),('Chintu','L',None),('Garry','L',(250,449)),('Garry','R',None)]:
    from blender_studio.elbows import align
    align(sc,sc.objects[who+'_Rig'],side,35 if who=='Chintu' else 301)
    build(sc,{'arm':sc.objects[who+'_Rig']},side,cup,hold,profile)
sc.eevee.taa_render_samples=6
sc.render.resolution_x,sc.render.resolution_y=432,768
for f in [10,26,35,61,125,132,247,253,301,355,396]:
    sc.frame_set(f)
    sc.render.filepath=str(folder/f'p{f}.jpg')
    bpy.ops.render.render(write_still=True)
