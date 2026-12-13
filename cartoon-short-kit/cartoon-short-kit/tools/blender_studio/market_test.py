"""Twelve second market performance test. See README for preview and render commands."""
from pathlib import Path
import sys, bpy, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import (setup_eevee_scene, build_chintu_v2, build_garry_capybara_v2,
    costume, setup_multi_face_swaps, walk_world, key_root, check_stance, startle, add_idle_life)
from blender_studio.direction import cast_shape, perform, portrait_camera, socket, transfer, verify_transfer
from blender_studio.bazaar import market,orange

def build(faces):
    sc=setup_eevee_scene(total_frames=360,taa_samples=8,motion_blur=False,
        world_hex="#76c6ff",world_energy=.7,sat_boost=1.09,exposure=-.22)
    sc.render.resolution_x,sc.render.resolution_y=432,768
    def human(name,color,role,h,w,taper=0):
        actor=build_chintu_v2(sc,name,color,hat_style="cap" if role=="driver" else "swept",faces_dir=faces)
        costume(sc,actor,role)
        return cast_shape(actor,height=h,build=w,taper=taper)
    c=human("Courier","#138478","traveller",1,1)
    g=build_garry_capybara_v2(sc,"Garry",shirt_hex="#254182",faces_dir=faces)
    vendor=human("Seller","#b04426","clerk",1.14,1.11,-.18)
    kid=human("Student","#feaa28","student",.76,.94,.21)
    walker=human("Porter","#683370","driver",.91,.98)
    setup_multi_face_swaps(faces,[
      (c,[(0,"bg_happy"),(22,"blink"),(25,"curious_gaze"),(67,"skeptical_closed"),
          (90,"happy_talk1"),(108,"blink"),(112,"bg_happy"),(155,"curious_gaze"),
          (211,"shock"),(252,"blink"),(257,"sweat_panic"),(285,"skeptical_talk1"),(326,"bg_happy")]),
      (g,[(0,"garry_deadpan"),(119,"garry_blink"),(123,"garry_shock"),(150,"garry_blink"),
          (154,"garry_deadpan"),(182,"garry_smirk"),(202,"garry_talk1"),(217,"garry_shock"),
          (232,"garry_blink"),(237,"garry_smirk"),(305,"garry_blink"),(310,"garry_deadpan"),(343,"garry_smirk")]),
      (vendor,[(0,"bg_calm"),(116,"shock"),(160,"bg_happy"),(225,"curious_gaze"),(298,"happy_talk1")]),
      (kid,[(0,"curious_gaze"),(130,"shock"),(166,"bg_happy"),(232,"happy_talk1")]),
      (walker,[(0,"bg_calm"),(137,"curious_gaze"),(187,"bg_calm")])])
    key_root(vendor,0,(1.94,2.17,0),-19)
    key_root(kid,0,(-1.56,.84,0),24)
    for who,dt,side in [(vendor,114,-1),(kid,127,1)]:
        add_idle_life(who,0,dt-5,step=14,base_handL=(-.02,-.23,.31),base_handR=(.01,-.14,.19))
        startle(who,dt,side)
        add_idle_life(who,dt+62,209,step=8,base_head=(6,side*18,0))
        startle(who,221+side*5,side)
        add_idle_life(who,290,359,step=12,base_handR=(.04,-.2,.33),base_head=(0,side*21,0))
    walk_world(walker,0,359,(-.07,10.7,0),(-.07,2.05,0),0,stride_frames=11)
    walk_world(c,0,75,(-.78,1.82,0),(-.78,0,0),0,carry={"R":(.01,-.237,.334)})
    key_root(g,0,(.78,0,0),0)
    # Physical intent propagates from attention to weight shift to wrist.
    rest=(-.02,-.09,.08)
    perform(c,[
      (81,(.018,-.26,.39),rest,-6,16,-2,0,.03),
      (97,(.035,-.28,.43),(-.03,-.14,.16),3,36,0,.016,.025),
      (109,(-.09,-.24,.22),(-.12,-.14,.24),-6,32,-7,-.037,.097),
      (119,(.18,-.2,.53),(-.1,-.12,.14),11,42,2,.034,.018),
      (124,(.19,-.16,.66),rest,17,47,4,.05,.02),
      (147,(.09,-.16,.39),rest,6,49,0,.03,.04),
      (174,(.05,-.14,.19),rest,-4,39,-4,.012,.022),
      (202,(.04,-.15,.17),rest,-6,34,-5,.02,.04),
      (225,(.11,-.19,.31),(-.04,-.24,.27),16,44,4,.02,.028),
      (247,(.13,-.16,.42),(-.08,-.24,.39),5,40,-4,.03,.045),
      (258,(.15,-.22,.48),(-.16,-.19,.41),9,39,6,-.05,.075),
      (274,(.07,-.23,.35),(-.02,-.19,.22),-3,21,-6,.015,.033),
      (291,(.16,-.19,.44),(-.06,-.13,.22),4,42,0,.03,.029),
      (315,(.08,-.13,.24),rest,0,29,-2,.01,.014),
      (343,(.12,-.19,.41),rest,3,19,0,.018,.047),
      (359,(.08,-.14,.24),rest,-4,14,-4,0,.02)])
    perform(g,[
      (0,(0,-.1,.08),rest,0,0,0,0,.016),
      (86,(0,-.12,.13),rest,0,-23,0,0,.02),
      (118,(.03,-.16,.21),rest,3,-40,-3,0,.035),
      (138,(.13,-.17,.48),(-.08,-.17,.22),14,-29,3,.016,.026),
      (148,(.17,-.2,.54),(-.09,-.16,.25),1,-27,-2,.03,.035),
      (155,(.035,-.23,.25),(-.13,-.17,.34),-8,-21,-6,.015,.09),
      (169,(.028,-.29,.39),rest,-9,-15,-2,0,.028),
      (187,(.082,-.25,.45),rest,2,-37,1,.017,.023),
      (199,(.108,-.19,.22),(-.07,-.13,.15),-6,-18,-6,.016,.097),
      (208,(.22,-.07,.62),(-.1,-.18,.22),13,-19,2,.023,.018),
      (216,(.24,-.04,.68),rest,10,-17,3,.03,.029),
      (229,(.12,-.18,.46),rest,3,-6,0,0,.018),
      (235,(.03,-.16,.27),rest,-3,0,-2,0,.054),
      (246,(.07,-.21,.34),rest,1,-15,0,0,.02),
      (269,(.01,-.13,.21),rest,0,-35,0,.008,.017),
      (290,(.02,-.15,.16),rest,0,-17,0,0,.026)],mirror=True)
    walk_world(g,299,359,(.78,0,0),(.78,-1.42,0),0,stride_frames=11)
    portrait_camera(sc,[
       (0,(-.12,-.02,.96),(-.64,1.65,1.1),35),
       (36,(-.26,-1.53,.62),(-.71,.83,.93),31),
       (75,(-1.42,-2.58,1.49),(-.61,-.1,1.17),35),
       (103,(-.51,-2.28,1.31),(-.63,-.08,1.13),37),
       (116,(-.52,-3.27,1.21),(-.23,-.03,1.24),29),
       (132,(0,-3.98,.65),(0,0,1.3),28),
       (148,(.32,-3.14,1.04),(.42,-.07,1.25),30),
       (166,(.21,-2.24,1.57),(.58,-.16,1.18),35),
       (188,(.72,-2.06,1.27),(.66,-.16,1.24),36),
       (203,(1.28,-2.91,1.56),(.61,-.08,1.23),32),
       (220,(.99,-3.04,2.05),(.67,0,1.74),35),
       (235,(.86,-2.65,1.6),(.73,0,1.39),37),
       (250,(.37,-2.04,1.57),(.73,-.06,1.48),38),
       (251,(-.07,-2.18,1.43),(-.76,0,1.27),41),
       (273,(-.42,-2.29,1.53),(-.81,0,1.28),37),
       (297,(.03,-4.25,2.4),(0,0,1.08),28),
       (315,(.41,-4.41,2.16),(.07,-.16,1.08),29),
       (344,(1.24,-3.92,1.29),(.71,-1.12,1.24),35),
       (359,(1.12,-3.48,1.55),(.81,-1.47,1.37),40)])
    fruit=orange(sc)
    holds=[(0,119,socket(c,"FArm.R",(0,0,.124))),
           (148,208,socket(g,"FArm.L",(0,0,.124))),
           (233,359,socket(g,"Head",(0,.566,0)))]
    for f,a in [(0,0),(119,0),(148,6.28),(208,6.28),(233,12.566),(359,12.566)]:
        fruit.rotation_euler.y=a
        fruit.keyframe_insert("rotation_euler",frame=f)
    print("Walking",check_stance(sc,c,0,75),check_stance(sc,g,299,359),flush=True)
    transfer(sc,fruit,holds)
    # Intentional cutaway from the fruit to the thrower's reaction.
    verify_transfer(sc,fruit,holds[:2]+[(233,250,holds[2][2])],.109)
    verify_transfer(sc,fruit,[(297,359,holds[2][2])],.109)
    market(sc)
    # A soft local contact pool reinforces the sun shadow on light paving.
    from blender_studio.direction import contact_pool
    for actor in (g,c,kid,vendor,walker):
        contact_pool(sc,actor)
    sc.frame_set(0)
    return sc

if __name__=="__main__":
    faces,folder,*args=sys.argv[sys.argv.index("--")+1:]
    folder=Path(folder).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    if (folder/"Market.blend").exists():
        raise FileExistsError("Choose a fresh folder")
    sc=build(str(Path(faces).resolve()))
    sc.render.image_settings.file_format="JPEG"
    sc.render.image_settings.quality=95
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/"Market.blend"))
    for f in [0,40,108,132,155,220,241,259,300,359]:
        sc.frame_set(f)
        sc.render.filepath=str(folder/f"test-{f:03}.jpg")
        bpy.ops.render.render(write_still=True)
