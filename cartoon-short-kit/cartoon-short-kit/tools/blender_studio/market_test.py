"""Twelve second market performance test. See README for preview and render commands."""
from pathlib import Path
import sys, bpy, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import (setup_eevee_scene, build_chintu_v2, build_garry_capybara_v2,
    costume, setup_multi_face_swaps, walk_world, key_root, check_stance, startle, add_idle_life)
from blender_studio.direction import cast_shape, perform, portrait_camera, socket, transfer, verify_transfer
from blender_studio.bazaar import market,orange

def build(faces):
    sc=setup_eevee_scene(total_frames=360,taa_samples=12,motion_blur=False,
        world_hex="#76c6ff",world_energy=.55,sat_boost=1.09,exposure=-.22)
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
      (c,[(0,"actor_pleased"),(14,"actor_check"),(22,"blink"),(25,"actor_side"),
          (53,"actor_anticipate"),(73,"actor_check"),(92,"actor_pleased"),(106,"actor_half"),
          (109,"blink"),(112,"actor_anticipate"),(118,"actor_track"),(145,"actor_side"),
          (201,"actor_check"),(211,"actor_track"),(250,"actor_wow"),(264,"blink"),
          (267,"actor_half"),(274,"actor_side"),(291,"actor_pleased"),(322,"actor_laugh")]),
      (g,[(0,"garry_deadpan"),(115,"cap_side"),(120,"cap_track"),(143,"cap_wow"),
          (150,"garry_blink"),(154,"cap_check"),(172,"cap_side"),(184,"cap_anticipate"),
          (195,"cap_check"),(206,"cap_track"),(219,"cap_wow"),(232,"garry_blink"),
          (236,"cap_half"),(240,"cap_side"),(250,"cap_pleased"),(303,"garry_blink"),
          (308,"cap_side"),(338,"garry_deadpan"),(349,"cap_pleased")]),
      (vendor,[(0,"bg_calm"),(116,"shock"),(160,"bg_happy"),(225,"curious_gaze"),(298,"actor_laugh")]),
      (kid,[(0,"actor_check"),(74,"actor_side"),(130,"actor_wow"),(166,"actor_pleased"),
            (226,"actor_track"),(244,"actor_laugh")]),
      (walker,[(0,"bg_calm"),(137,"curious_gaze"),(187,"bg_calm"),(249,"actor_wow"),(316,"actor_side")])])
    key_root(vendor,0,(1.94,2.17,0),-19)
    key_root(kid,0,(-1.56,.84,0),24)
    for who,dt,side in [(vendor,114,-1),(kid,127,1)]:
        add_idle_life(who,0,dt-5,step=14,base_handL=(-.02,-.23,.31),base_handR=(.01,-.14,.19))
        startle(who,dt,side)
        add_idle_life(who,dt+62,209,step=8,base_head=(6,side*18,0))
        startle(who,221+side*5,side)
        add_idle_life(who,290,359,step=12,base_handR=None if who is kid else (.04,-.2,.33),base_head=(0,side*21,0))
    walk_world(walker,0,359,(-.61,10.7,0),(-.61,2.05,0),0,stride_frames=11)
    walk_world(c,0,75,(-.78,1.82,0),(-.78,0,0),0,carry={"R":(.01,-.237,.334)})
    key_root(g,0,(.78,0,0),0)
    # Physical intent propagates from attention to weight shift to wrist.
    rest=(-.02,-.09,.08)
    perform(c,[
      (81,(.018,-.26,.39),rest,-6,16,-2,0,.03),
      (97,(.035,-.28,.43),(-.03,-.14,.16),3,36,0,.016,.025),
      (109,(-.09,-.24,.22),(-.12,-.14,.24),-6,32,-7,-.037,.097),
      (119,(.18,-.2,.53),(-.1,-.12,.14),11,42,2,.034,.018),
      (124,(.19,-.16,.66),rest,9,27,4,.05,.02),
      (147,(.09,-.16,.39),rest,4,34,0,.03,.04),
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
      (138,(.195,-.17,.48),(-.08,-.17,.22),8,-22,3,.016,.026),
      (148,(.276,-.158,.54),(-.09,-.16,.25),1,-19,-2,.03,.035),
      (155,(.146,-.21,.196),(-.13,-.17,.34),-8,-21,-6,.015,.09),
      (169,(.112,-.255,.295),rest,-5,-12,-2,0,.028),
      (187,(.167,-.228,.314),rest,2,-24,1,.017,.023),
      (199,(.147,-.19,.21),(-.07,-.13,.15),-6,-18,-6,.016,.097),
      (208,(.22,-.07,.62),(-.1,-.18,.22),13,-19,2,.023,.018),
      (216,(.24,-.04,.68),rest,10,-17,3,.03,.029),
      (229,(.12,-.18,.46),rest,3,-6,0,0,.018),
      (235,(.03,-.16,.27),rest,-3,0,-2,0,.054),
      (246,(.07,-.21,.34),rest,1,-15,0,0,.02),
      (269,(.01,-.13,.21),rest,0,-35,0,.008,.017),
      (290,(.02,-.15,.16),rest,0,-17,0,0,.026)],mirror=True)
    walk_world(g,299,359,(.78,0,0),(.78,-1.42,0),0,stride_frames=11)
    from blender_studio.articulation import glove, counterpose, applause
    counterpose(c,[(75,1),(96,9),(109,-14),(119,22),(127,15),(150,5),(211,8),(261,-7),(298,3)])
    counterpose(g,[(115,-3),(142,-6),(148,-9),(155,10),(172,0),(197,9),(208,-13),(223,1),(246,-4),(292,0)])
    glove(sc,c,"R",[(0,.72,0,0),(99,.61,0,0),(111,.95,0,0),(119,.14,0,0),
        (126,.05,-25,12),(150,.26,-48,40),(181,.44,-4,75),(230,.21,-17,10),
        (255,.03,-8,1),(296,.29,-42,25),(359,.4,-7,69)])
    glove(sc,g,"L",[(0,.53,4,74),(114,.46,3,70),(142,.09,5,4),(148,.14,0,0),
        (155,.95,0,0),(169,.72,0,0),(200,.91,0,0),(208,.04,0,0),(218,.05,22,5),
        (244,.29,28,35),(299,.56,2,75),(359,.52,2,76)])
    glove(sc,c,"L",[(0,.48,2,74),(87,.52,1,73),(111,.26,-13,19),
        (135,.42,8,63),(223,.39,3,61),(259,.06,5,0),(291,.38,3,50),(359,.55,2,76)])
    glove(sc,g,"R",[(0,.46,-4,76),(128,.44,-4,62),(154,.1,-15,7),
        (185,.4,0,65),(208,.24,-15,23),(250,.54,4,68),(359,.52,-2,75)])
    applause(kid,285,4,14)
    portrait_camera(sc,[
       # Track the approach without orbiting past the courier.
       (0,(-.25,-.10,1.04),(-.65,1.60,1.15),36),
       (40,(-.34,-1.36,1.08),(-.66,.70,1.11),35),
       (76,(-.46,-2.34,1.20),(-.65,-.08,1.12),35),
       (94,(-.48,-2.39,1.23),(-.65,-.08,1.12),35),
       (123,(-.07,-4.05,1.08),(0,0,1.32),28),
       (141,(.02,-4.11,1.08),(0,0,1.32),28),
       (164,(.56,-2.56,1.32),(.61,-.13,1.16),35),
       (189,(.64,-2.49,1.33),(.61,-.13,1.16),35),
       (212,(.89,-3.30,1.44),(.60,-.03,1.55),33),
       (228,(.91,-3.34,1.44),(.60,-.03,1.55),33),
       (249,(.68,-2.42,1.50),(.75,-.06,1.38),36),
       (250,(.68,-2.42,1.50),(.75,-.06,1.38),36),
       (251,(-.38,-2.28,1.43),(-.76,0,1.27),41),
       (275,(-.39,-2.34,1.43),(-.76,0,1.27),41),
       (302,(.06,-4.49,1.46),(-.05,0,1.14),27),
       (320,(.12,-4.51,1.46),(.01,-.15,1.16),27),
       (354,(.83,-3.67,1.48),(.77,-1.31,1.35),36),
       (359,(.83,-3.68,1.48),(.77,-1.33,1.35),36)], cuts=(251,))
    fruit=orange(sc)
    holds=[(0,119,socket(c,"FArm.R",(0,0,.132))),
           (148,208,socket(g,"FArm.L",(0,0,.132))),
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
    for f in [0,40,108,132,155,188,220,241,259,300,359]:
        sc.frame_set(f)
        sc.render.filepath=str(folder/f"test-{f:03}.jpg")
        bpy.ops.render.render(write_still=True)
