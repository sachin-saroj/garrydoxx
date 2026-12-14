"""Last order. 15s performance test of the shared directing modules."""
from pathlib import Path
import sys, math, bpy, json
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import *
from blender_studio.kinetics import *
from blender_studio.atelier import sunroom,takeaway

out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
if (out/'Coffee.blend').exists():
    raise FileExistsError('Build the preview in an unused folder')
faces=str(out/'faces')
sc=setup_eevee_scene(total_frames=450,taa_samples=16,motion_blur=False,
    world_hex='#a8bada',world_energy=.58,sat_boost=1.01,exposure=-.56)
sc.render.resolution_x,sc.render.resolution_y=360,640
def actor(name,shirt,role,h,w):
    rig=build_chintu_v2(sc,name,shirt,hat_style='cap' if role=='driver' else 'swept',faces_dir=faces)
    costume(sc,rig,role)
    return cast_shape(rig,height=h,build=w,taper=.1)
c=actor('Chintu','#cd3831','student',1,.96)
g=build_garry_capybara_v2(sc,'Garry',shirt_hex='#274677',tailored=True,role='clerk',faces_dir=faces)
w=actor('Waiter','#087568','waiter',1.06,.97)
a=actor('Reader','#e38a24','clerk',1.08,1.14)
b=actor('Guest','#9a4d81','driver',1.02,.94)
setup_multi_face_swaps(faces,[
 (c,[(0,'actor_check'),(27,'blink'),(31,'actor_side'),(57,'actor_pleased'),(81,'actor_half'),(100,'coffee_left'),(115,'blink'),(119,'actor_wow'),(134,'actor_track'),(192,'actor_wow'),(227,'actor_side'),(255,'actor_check'),(279,'blink'),(283,'actor_pleased'),(345,'actor_half'),(367,'actor_wow'),(392,'coffee_jaw'),(422,'blink'),(426,'actor_half')]),
 (g,[(0,'garry_deadpan'),(99,'cap_side'),(128,'cap_track'),(196,'cap_wow'),(242,'cap_check'),(252,'garry_blink'),(256,'cap_check'),(278,'cap_half'),(302,'cap_side'),(325,'cap_check'),(358,'garry_blink'),(368,'cap_half'),(394,'cap_pleased'),(421,'garry_deadpan'),(440,'cap_side')]),
 (w,[(0,'bg_happy'),(88,'actor_check'),(111,'shock'),(126,'actor_track'),(235,'actor_wow'),(270,'actor_pleased'),(365,'actor_side'),(399,'actor_laugh')]),
 (a,[(0,'bg_calm'),(121,'actor_wow'),(260,'actor_side'),(379,'actor_laugh')]),
 (b,[(0,'actor_half'),(134,'coffee_left'),(269,'bg_happy'),(387,'actor_laugh')])])
for rig,x,yaw in [(a,-2.57,18),(b,2.5,-17)]:
    key_root(rig,0,(x,2.38,0),yaw)
    seated_pose(rig,0,449,seat_height=.52/rig['root'].scale.x,head=(0,yaw*.6,0))
key_root(c,0,(-.69,0,0),0)
walk_world(w,0,109,(-1.68,2.01,0),(-1.264,.045,0),0,stride_frames=13)
impact(w,110)
add_idle_life(w,151,449,step=16,base_head=(2,24,0),base_handR=(.04,-.14,.24))
key_root(g,0,(1.79,0,0),-90)
add_idle_life(g,0,151,step=15,base_head=(2,-24,0))
walk_world(g,154,231,(1.79,0,0),(.84,0,0),-90,stride_frames=25,carry={'L':(-.032,-.156,.246)})
key_root(g,232,(.84,0,0),-90,'BEZIER')
key_root(g,249,(.84,0,0),0)
rest=(-.026,-.105,.10)
action(c,[
 (0,(-.06,-.13,.19),rest,-11,16,-4,0,.022),
 (18,(-.006,-.303,.343),rest,-8,11,-6,.012,.035),
 (28,(.006,-.393,.312),rest,-13,19,-7,.025,.035),
 (35,(.006,-.393,.312),rest,-10,19,-7,.025,.035),
 (56,(.012,-.289,.465),rest,-3,20,0,.01,.02),
 (79,(.02,-.321,.485),rest,-4,15,1,.025,.018),
 (100,(.018,-.316,.439),(-.016,-.14,.2),1,-22,2,0,.021),
 (109,(.006,-.31,.404),(-.013,-.09,.22),-1,-19,0,-.02,.024),
 (116,(.029,-.258,.345),(.029,-.068,.185),-5,-16,-7,.066,.112),
 (125,(.082,-.25,.57),(-.11,-.14,.31),11,28,5,.068,.021),
 (133,(.111,-.196,.686),(-.11,-.13,.37),17,34,4,.045,.023),
 (182,(.134,-.176,.631),(-.12,-.14,.31),17,42,5,.042,.024),
 (234,(.101,-.18,.448),(-.11,-.15,.27),8,38,0,.014,.043),
 (255,(.11,-.23,.28),(-.096,-.11,.14),-7,35,-6,.05,.095),
 (281,(.04,-.16,.19),rest,1,32,1,0,.023),
 (306,(.17,-.194,.387),rest,2,35,-4,.048,.04),
 (345,(.149,-.194,.391),rest,2,35,-4,.04,.043),
 (378,(.063,-.13,.248),(-.091,-.19,.28),7,34,7,-.04,.067),
 (402,(.163,-.164,.426),(-.105,-.17,.397),3,28,-3,.046,.036),
 (430,(.035,-.13,.125),rest,-4,34,-4,0,.051),
 (449,(.035,-.12,.12),rest,-3,34,-3,0,.048)])
action(g,[
 (236,(.068,-.217,.392),rest,12,-7,-3,0,.033),
 (250,(.105,-.267,.524),(-.12,-.19,.24),7,-27,-4,-.055,.05),
 (258,(.062,-.282,.231),(-.117,-.16,.3),-7,-22,-8,-.054,.112),
 (271,(.066,-.28,.34),rest,-8,-19,-2,-.028,.043),
 (286,(.06,-.252,.367),rest,-5,-23,2,0,.022),
 (307,(.094,-.255,.384),rest,3,-26,2,-.01,.029),
 (326,(.043,-.292,.313),rest,-7,-27,-5,-.025,.04),
 (350,(-.138,-.398,.372),rest,-4,-23,0,0,.022),
 (361,(-.138,-.398,.372),rest,-4,-23,0,0,.022),
 (371,(-.138,-.398,.372),rest,-4,-23,0,0,.022),
 (390,(.003,-.315,.30),rest,3,-18,3,.025,.031),
 (413,(.034,-.28,.29),rest,2,-24,3,.02,.033),
 (435,(.016,-.287,.362),rest,2,-26,-1,-.01,.033),
 (449,(.021,-.281,.344),rest,1,-24,0,0,.026)],'L')
hands=[]
for rig in [c,g,w,a,b]:
    for side in 'LR':
        keys=[(0,.66,0,0),(113,.21,-9,20),(159,.38,12,-19),(271,.68,5,13),(399,.18,8,16),(449,.61,6,0)]
        if rig is c and side=='R':
            keys=[(0,.44,2,8),(24,.06,8,16),(34,.94,10,22),(115,.88,13,15),(126,.03,-15,-11),(168,.26,-6,6),(301,.08,-19,33),(445,.63,0,0)]
        if rig is g and side=='L':
            keys=[(0,.54,6,0),(226,.09,3,-22),(249,.13,2,-15),(256,.93,7,-10),(348,.85,6,-16),(449,.84,7,-11)]
        hand=ink_hand(sc,rig,side,keys)
        if rig is c or rig is g: hands.append((rig,hand,side))
    if rig is not a and rig is not b:
        shadow=contact_pool(sc,rig)
        shadow.scale=(.41,.21,1)
        shadow.location.z=.009
sunroom(sc)
cup=takeaway(sc)
profile=[(-.104,.061),(-.08,.066),(-.076,.068),(.068,.082),(.07,.081),(.097,.083)]
pickup=grip_surface(hands[1][1],1,profile)
catch=grip_surface(hands[2][1],-1,profile)
def bind(first,last,fn):
    for f in range(first,last+1):
        sc.frame_set(f)
        cup.location=fn()
        cup.keyframe_insert('location',frame=f)
        if f in (first,last): print('grip',f,tuple(cup.location),flush=True)
bind(32,125,pickup)
start=cup.location.copy()
# Keep the lid outboard during the catch compression.
from blender_studio.kinetics import offset_target
offset_target(sc,g,'IK_Hand.L',[(250,(0,0,0)),(253,(-.082,0,-.02)),(258,(0,0,0))])
bind(250,449,catch)
sc.frame_set(250)
end=catch()
flight(sc,cup,125,250,start,end,.94)
set_fcurve_interp(cup.animation_data.action,'LINEAR')
lip=socket(g,'Head',(0,.152,.491))
bend_straw(sc,cup,bpy.data.objects['Flex straw'],lip,[(329,0),(338,.82),(345,.92),(348,.96)]+[(i,1.) for i in range(350,372)]+[(373,.96),(376,.88),(381,.55),(388,0)])
pin_tube_base(sc,bpy.data.objects['Flex straw'],329,388)
# Macro reveal, pull to the shoulder bump, follow the arc, then cut on the reaction.
portrait_camera(sc,[
 (0,(.097,-1.211,.841),(-.318,-.431,.94),60),
 (18,(-.17,-1.83,1.09),(-.4,-.33,.916),46),
 (39,(-.405,-2.234,1.26),(-.493,-.24,1.131),39),
 (62,(-.71,-2.4,1.29),(-.571,-.17,1.145),37),
 (88,(-.94,-2.88,1.31),(-.814,-.06,1.112),33),
 (110,(-1.11,-2.97,1.24),(-.809,-.079,1.084),32),
 (119,(-1.08,-2.95,1.15),(-.778,-.09,1.025),32),
 (142,(-.37,-3.12,.91),(-.38,-.11,1.342),30),
 (164,(.12,-2.82,.94),(-.028,-.178,1.754),34),
 (188,(.29,-1.73,1.34),(.031,-.254,2.115),49),
 (213,(.07,-2.45,1.51),(.31,-.21,1.788),36),
 (235,(-.26,-3.06,1.6),(.576,-.06,1.225),32),
 (255,(.014,-2.58,1.29),(.618,-.14,1.07),36),
 (273,(.35,-2.23,1.13),(.668,-.173,1.113),36),
 (295,(.544,-2.17,1.27),(.613,-.2,1.15),37),
 (318,(.429,-2.08,1.28),(.624,-.2,1.156),37),
 (345,(-.15,-1.927,1.39),(.723,-.266,1.21),42),
 (371,(-.238,-1.8,1.31),(.72,-.265,1.2),42),
 (372,(-.179,-1.98,1.26),(-.644,0,1.245),44),
 (398,(-.457,-2.174,1.366),(-.648,-.08,1.245),41),
 (421,(0,-3.95,1.39),(0,-.06,1.09),29),
 (449,(.58,-3.75,1.11),(.12,-.06,1.07),29)],cuts=(372,))
from blender_studio.coffee_camera import stage
stage(sc)
sc.frame_set(0)
sc.render.image_settings.file_format='JPEG'
sc.render.image_settings.quality=96
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Coffee.blend'))
for f in [0,14,32,60,109,116,125,161,188,215,231,250,258,301,358,393,445]:
    sc.frame_set(f)
    sc.render.filepath=str(out/f'p{f}.jpg')
    bpy.ops.render.render(write_still=True)
