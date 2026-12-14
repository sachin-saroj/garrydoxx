"""Validate final evaluated surfaces, independent of pose generation."""
import bpy,sys,json
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import wrist_angle, ArmMeter, socket
sc=bpy.context.scene
obs=sc.objects
out=Path(bpy.data.filepath).parent
cup=obs['Iced coffee']
c,g,w=[{'arm':obs[n+'_Rig']} for n in ('Chintu','Garry','Waiter')]
hands=[(r,obs[r['arm'].name+'.'+s+' palm'],s) for r in [c,g] for s in 'LR']
arms={h.name:ArmMeter(r['arm'],s) for r,h,s in hands}
lip=socket(g,'Head',(0,.152,.491))
limits={'wrist_deg':42.01,'skin_clearance_mm':2,'straw_mm':2,'foot_mm':2,'table_mm':2,'counter_mm':1}
peaks={key:[0,0] for key in limits}
def measure(key,value):
    if value>peaks[key][0]: peaks[key]=[value,f]
def tree(ob):
    ob=ob.evaluated_get(deps)
    return BVHTree.FromPolygons([ob.matrix_world@v.co for v in ob.data.vertices],[tuple(p.vertices) for p in ob.data.polygons])
anchors={}
margin=[1.,-1]
issues={}
def issue(key): issues.setdefault(key,[]).append(f)
for f in range(sc.frame_end+1):
    sc.frame_set(f)
    deps=bpy.context.evaluated_depsgraph_get()
    for r,h,s in hands: measure('wrist_deg',wrist_angle(r,h,s))
    for meter in arms.values(): meter.sample(f)
    if 32<=f<=125 or f>=190:
        sleeve=tree(obs['Insulating sleeve'])
        skin=obs['Chintu_Rig.R silhouette' if f<130 else 'Garry_Rig.L silhouette'].evaluated_get(deps)
        d=min(sleeve.find_nearest(skin.matrix_world@v.co)[3] for v in skin.data.vertices)
        measure('skin_clearance_mm',1000*d)
        if sleeve.overlap(tree(skin)): issue('sleeve crossing')
    if f<32: measure('table_mm',1000*abs(cup.location.z-.117-.755))
    if 32<=f<=125 and cup.location.x<-.139 and cup.location.y<-.277:
        measure('counter_mm',1000*(.872-cup.location.z))
    if 290<=f<=311:
        measure('straw_mm',1000*((obs['Flex straw'].matrix_world@Vector((0,0,.151)))-lip()).length)
    for actor,start,end in [(g,140,178),(w,0,109)]:
        if not start<=f<=end: continue
        arm=actor['arm']
        for side in 'LR':
            name=arm.name+side
            target=arm.matrix_world@arm.pose.bones['IK_Foot.'+side].head
            ankle=arm.matrix_world@arm.pose.bones['Shin.'+side].tail
            if target.z>.0261: anchors.pop(name,None)
            else: measure('foot_mm',1000*(ankle-anchors.setdefault(name,ankle)).length)
    if 91<=f<=135 and tree(obs['Waiter_Head']).overlap(tree(obs['Chintu_Head'])):
        issue('head crossing')
    if 100<=f<=135 or 166<=f<=208 or 274<=f<=324:
        parts=[tree(ob) for ob in cup.children_recursive if ob.type=='MESH']
        for n in (['Chintu_Head'] if f<149 else ['Garry_Head','Garry_Nose','Garry_Muzzle']):
            head=tree(obs[n])
            if any(head.overlap(shape) for shape in parts): issue(n)
    if not 312<=f<=337:
        for z,radius in [(-.117,.062),(.12,.09)]:
            for dx,dy in [(radius,0),(-radius,0),(0,radius),(0,-radius)]:
                x,y,depth=world_to_camera_view(sc,sc.camera,cup.matrix_world@Vector((dx,dy,z)))
                m=min(x,y,1-x,1-y)
                if m<margin[0]: margin=[m,f]
                if m<0 or depth<=0: issue('crop')
bad=[k for k,v in peaks.items() if v[0]>limits[k]]+list(issues)
report=dict(peak_and_frame=peaks,limits=limits,body_margin=margin,issues=issues,failed=bad,arms={k:v.report() for k,v in arms.items()})
print(str(report)[:1000],flush=True)
(out/'physical.json').write_text(json.dumps(report,indent=2))
if bad: raise ValueError(bad)
