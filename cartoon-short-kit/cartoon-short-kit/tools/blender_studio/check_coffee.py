"""Inspect the saved, evaluated scene, including skin contacts after re-opening."""
from pathlib import Path
import bpy,sys,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio.kinetics import wrist_angle,grip_surface
from blender_studio.direction import socket
from blender_studio.contact_audit import GripMeter,ArmMeter
sc=bpy.context.scene
obs=sc.objects
cup=obs['Iced coffee']
out=Path(bpy.data.filepath).parent
profile=[(-.104,.061),(-.08,.066),(-.076,.068),(.068,.082),(.07,.081),(.097,.083)]
def actor(name):
    return {'arm':obs[name+'_Rig']}
c,g,w=map(actor,['Chintu','Garry','Waiter'])
hands=[(r,obs[r['arm'].name+'.'+s+' palm'],s) for r in [c,g] for s in 'LR']
left=grip_surface(hands[2][1],-1,profile)
right=grip_surface(hands[1][1],1,profile)
lip=socket(g,'Head',(0,.152,.491))
limits={'wrist_deg':42.01,'contact_mm':2,'straw_mm':2,'foot_mm':2,'table_mm':2,'counter_penetration_mm':1}
peaks={key:[0,0] for key in limits}
def measure(key,value):
    if value>peaks[key][0]: peaks[key]=[value,f]
meters={i:GripMeter(hands[i][1],obs['Insulating sleeve']) for i in (1,2)}
arms={h.name:ArmMeter(r['arm'],s) for r,h,s in hands}
anchors={}
mesh=[]
margin=[1.,-1]
errors=[]
for f in range(450):
    sc.frame_set(f)
    for r,h,s in hands: measure('wrist_deg',wrist_angle(r,h,s))
    for meter in arms.values(): meter.sample(f)
    if 32<=f<=125 or f>=250:
        mesh.append((meters[1 if f<200 else 2].measure()*1000,f))
        measure('contact_mm',1000*(cup.matrix_world.translation-(right if f<200 else left)()).length)
    if f<32:
        measure('table_mm',1000*abs(cup.location.z-.117-.755))
    if 32<=f<=125 and cup.location.x<-.205+.066 and cup.location.y<-.343+.066:
        measure('counter_penetration_mm',1000*(.755+.117-cup.location.z))
    if 350<=f<=371:
        measure('straw_mm',1000*((obs['Flex straw'].matrix_world@Vector((0,0,.151)))-lip()).length)
    for actor,start,end in [(g,154,231),(w,0,109)]:
        if not start<=f<=end: continue
        arm=actor['arm']
        for side in 'LR':
            name=arm.name+side
            target=arm.matrix_world@arm.pose.bones['IK_Foot.'+side].head
            ankle=arm.matrix_world@arm.pose.bones['Shin.'+side].tail
            if target.z>.0261: anchors.pop(name,None)
            else: measure('foot_mm',1000*(ankle-anchors.setdefault(name,ankle)).length)
    if not 372<=f<=417:
        for z,radius in [(-.117,.062),(.12,.09)]:
            for dx,dy in [(radius,0),(-radius,0),(0,radius),(0,-radius)]:
                x,y,zdepth=world_to_camera_view(sc,sc.camera,cup.matrix_world@Vector((dx,dy,z)))
                m=min(x,y,1-x,1-y)
                if m<margin[0]: margin=[m,f]
                if m<0 or zdepth<=0: errors.append(f)
bad=[k for k,v in peaks.items() if v[0]>limits[k]]
if errors: bad.append('cup framing')
if max(abs(d) for d,f in mesh)>2: bad.append('sleeve mesh clearance')
report=dict(mesh_mm=[min(mesh),max(mesh)],arms={k:v.report() for k,v in arms.items()},peak_and_frame=peaks,limits=limits,body_margin=margin,clipped=sorted(set(errors)),failed=bad)
print(report,flush=True)
(out/'physical.json').write_text(json.dumps(report,indent=2))
if bad: raise ValueError(bad)
