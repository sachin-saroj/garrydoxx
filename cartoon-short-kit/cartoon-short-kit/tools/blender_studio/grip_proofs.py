"""Three stills and pose sweeps for a tapered tumbler, phone and round prop."""
import sys, math, bpy, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import *
from blender_studio.kinetics import pivot
from blender_studio.atelier import label
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1])
out.mkdir(exist_ok=True)
faces=str(out.parent/'faces')
results={}
for i,name in enumerate(['Glass','Phone','Ball']):
    sc=setup_eevee_scene(total_frames=31,taa_samples=12,motion_blur=False,exposure=-.25)
    sc.render.resolution_x,sc.render.resolution_y=472,550
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=94
    side='L' if i==1 else 'R'
    sign=-1 if i==1 else 1
    r=build_chintu_v2(sc,'Actor','#b5323d',faces_dir=faces)
    costume(sc,r,'traveller')
    setup_multi_face_swaps(faces,[(r,[(0,'coffee_left' if i==1 else 'actor_check')])])
    key_root(r,0,(0,0,0),0)
    hand=ink_hand(sc,r,side,[(0,.44,2,9),(14,.86,12,19),(30,.7,-4,24)])
    ink_hand(sc,r,'R' if i==1 else 'L',[(0,.5,4,-17)])
    free=(-.036,-.137,.166)
    action(r,[(0,(.03,-.26,.24),free,-6,sign*21,2,0,.03),
              (14,(.015,-.31,.42),free,1,sign*27,0,0,.035),
              (30,(.025,-.282,.52),free,4,sign*26,-1,0,.032)],side)
    holder=pivot(sc,'Object')
    if i==1:
        profile=[(-.123,.066),(.123,.066)]
        part=add_box(sc,'Phone',(.132,.035,.246),(0,0,0),make_std_mat('Graphite','#202437'),bevel=0)
        part.parent=holder
        badge=add_box(sc,'Lens block',(.054,.009,.056),(-.027,-.02,.079),make_std_mat('Edge','#658bad'),bevel=.008)
        badge.parent=holder
        for x in [-.04,-.016]:
            lens=lathe(sc,holder,'Lens',make_std_mat('Lens','#090b23'),(x,-.025,.08),[(0,.011),(.004,.011)],16)
            lens.rotation_euler.x=math.pi/2
    elif i==0:
        profile=[(-.112,.057),(.106,.079),(.115,.083)]
        part=lathe(sc,holder,name,make_std_mat('Tumbler','#75c9df',rough=.15,metal=.18),(0,0,0),profile)
        lathe(sc,holder,'Rim',make_std_mat('Rim','#e4ffff'),(0,0,0),[(.114,.084),(.123,.084)])
    else:
        profile=[(.11*math.sin(j*math.pi/32),.11*math.cos(j*math.pi/32)) for j in range(-16,17)]
        part=lathe(sc,holder,name,make_std_mat('Rubber','#f68b13'),(0,0,0),profile)
        lathe(sc,holder,'Stripe',make_std_mat('Stripe','#fff4d2'),(0,0,0),[(-.009,.1105),(.009,.1105)])
    read=grip_surface(hand,sign,profile,half_depth=.0175 if i==1 else None)
    meter=GripMeter(hand,part)
    errors=[]
    for f in range(31):
        sc.frame_set(f)
        holder.location=read()
        holder.keyframe_insert('location',frame=f)
        bpy.context.view_layer.update()
        errors.append(abs(meter.measure())*1000)
        if errors[-1]>2: print(name,f,errors[-1],flush=True)
    results[name]=max(errors)
    if '--wrap' in sys.argv:
        from blender_studio.wrap_pose import closed_hold
        closed_hold(sc,hand,sign,profile,read,0,30,half_depth=.0175 if i==1 else None)
    add_box(sc,'Wall',(8,.18,5),(0,1,1.2),make_std_mat('Wall','#186065'))
    add_light(sc,'Key','AREA',(-1.5,-2,3),(0,0,1),190,3,'#ffe2be',True)
    add_light(sc,'Edge','AREA',(1.5,.3,2),(0,0,1),85,2,'#ffcd87')
    portrait_camera(sc,[(0,(sign*.63,-1.74,1.17),(sign*.182,-.16,1.188),45)])
    sc.frame_set(14)
    sc.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)
(out/'props.json').write_text(json.dumps(dict(base_grip_max_mm=results,wrap_rendered='--wrap' in sys.argv,wrap_clearance_measured=False),indent=2))
print(results)
if max(results.values())>2: raise ValueError('Contact over 2 mm')
