"""Story-aware casting and set dressing for the common Blender rigs."""
import math
import bpy
from .studio_props import add_box, make_std_mat
from .chintu_rig import add_ink_hull
from .anim_utils import add_light


def costume(scene, rig, role):
    """Add role-specific silhouette pieces in rig rest space, before animation."""
    if role not in {"driver", "cook", "waiter", "traveller", "student", "clerk"}:
        raise ValueError(f"Unknown costume: {role}")
    prefix = rig["root"].name
    ivory = make_std_mat(prefix+" linen", "#ffe5ba")
    navy = make_std_mat(prefix+" indigo", "#213655")
    gold = make_std_mat(prefix+" brass", "#dc9e47", rough=.32)
    red = make_std_mat(prefix+" madder", "#b43229")

    def piece(label, pos, size, material, bone="Pelvis", angle=0, rounded=False):
        if rounded:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, location=pos)
            obj = bpy.context.object
            obj.name = prefix + label
            obj.scale = tuple(v/2 for v in size)
            obj.data.materials.append(material)
            for face in obj.data.polygons:
                face.use_smooth = True
        else:
            obj = add_box(scene, prefix+label, size, pos, material, bevel=min(size)*.22)
        obj.rotation_euler.y = math.radians(angle)
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        add_ink_hull(obj, .0025)
        rig["bind"](obj, bone)

    is_garry = any(c.name.endswith("_Muzzle") for c in rig["arm"].children)

    # Change the head and hair silhouette together on human rigs, preserving Garry's sculpted capybara geometry.
    if not is_garry:
        width, height = {"driver": (1.09,.92), "cook": (1.12,.96),
                         "waiter": (.88,1.06), "clerk": (.94,1.03),
                         "student": (.92,.94), "traveller": (1,1)}[role]
        for child in rig["arm"].children:
            if child.type != "MESH" or not child.vertex_groups.get("Head"):
                continue
            for v in child.data.vertices:
                v.co.x *= width
                v.co.z = 1.38 + (v.co.z-1.38)*height
            if role in ("clerk","student","waiter") and child.name.endswith(("_HairTuft","_Hair")):
                child.hide_render = True
                child.hide_viewport = True
    umber = make_std_mat(prefix+" curls","#37212a")
    if not is_garry and role == "student":
        for i in range(7):
            piece(" curls",((i-3)*.071,-.076,1.59-.012*(i-3)**2),(.144,.37,.156),
                  umber,"Head",rounded=True)
        for side in (-1,1):
            piece(" headphones",(side*.259,0,1.37),(.08,.17,.185),gold,"Head",rounded=True)
    if not is_garry and role == "waiter":
        piece(" pompadour",(0,.022,1.585),(.495,.474,.26),umber,"Head",rounded=True)
        piece(" fringe",(-.083,-.152,1.58),(.36,.216,.132),umber,"Head",angle=-14,rounded=True)
    if not is_garry and role == "clerk":
        for side in (-1,1):
            piece(" grey temples",(side*.232,0,1.44),(.076,.26,.183),ivory,"Head",rounded=True)
    if not is_garry and role == "cook":
        for side in (-1,1):
            piece(" handlebar",(side*.052,-.264,1.314),(.122,.037,.037),umber,
                  "Head",angle=side*14,rounded=True)
    if role == "cook":
        if not is_garry:
            for child in rig["arm"].children:
                if child.name.endswith(("_HairTuft", "_Hair")):
                    child.hide_render = True
            for x in (-.135, 0, .135):
                piece(" toque", (x,0,1.705-abs(x)*.31), (.26,.39,.22),ivory,"Head",rounded=True)
            piece(" hat band",(0,0,1.564),(.49,.40,.106),ivory,"Head")
        piece(" apron",(0,-.157,.764),(.31,.025,.307),ivory)
        piece(" pocket",(0,-.175,.712),(.19,.012,.092),red)
    if not is_garry and role == "driver":
        piece(" peak",(0,-.21,1.516),(.48,.29,.043),navy,"Head",rounded=True)
        piece(" badge",(0,-.245,1.581),(.075,.03,.075),gold,"Head",rounded=True)
        for x in (-.116,.116):
            piece(" epaulette",(x,-.085,1.016),(.093,.04,.033),gold)
    if role in {"waiter","clerk","driver","cook"}:
        for child in rig["arm"].children:
            if child.name.endswith(("_Pocket","_Cord_L","_Cord_R","_Zip")):
                child.hide_viewport = child.hide_render = True
            elif role != "cook" and child.type == "MESH" and child.vertex_groups.get("Pelvis"):
                for v in child.data.vertices:
                    v.co.x *= {"waiter":.89,"driver":1.1,"clerk":1.02}[role]
        if role != "cook":
            for j in range(3):
                piece(" button",(0,-.16,.747+j*.069),(.025,.014,.025),gold,rounded=True)
    if role == "clerk":
        piece(" badge",(-.087,-.147,.93),(.094,.018,.06),ivory)
        piece(" pen",(-.105,-.16,.967),(.012,.013,.066),red)
        if not is_garry:
            for side in (-1,1):
                piece(" collar",(side*.052,-.127,1.032),(.085,.032,.083),ivory,angle=side*22)
    if role == "waiter":
        for side in (-1,1):
            piece(" tie",(side*.047,-.119,1.027),(.092,.039,.063),red,angle=side*18)
        piece(" pin",(.103,-.128,.918),(.095,.02,.038),gold)
    if role in {"traveller","student"}:
        piece(" canvas bag",(.092,-.171,.712),(.207,.065,.148),navy)
        piece(" strap",(-.026,-.166,.91),(.04,.019,.394),gold,angle=-34)
        piece(" clasp",(.092,-.21,.732),(.046,.012,.032),gold)
    rig["root"]["story_role"] = role


def dress_location(scene, location, origin=(0,0,0)):
    """Stage accessories local to a room. Origin is the wall base, facing -Y."""
    x,y,z = origin
    if location not in {"tea_stall","home","cafe","records"}:
        raise ValueError(location)
    wood = make_std_mat(location+" walnut","#613324")
    brass = make_std_mat(location+" brass","#ce9149",rough=.32)
    teal = make_std_mat(location+" enamel","#185757")
    milk = make_std_mat(location+" stoneware","#f1d6a3")
    clay = make_std_mat(location+" clay","#af4d32")
    def box(label, pos, size, material):
        return add_box(scene,location+label,size,(x+pos[0],y+pos[1],z+pos[2]),material,
                       bevel=min(.008,min(size)*.18))
    def round_part(label, px, py, base, radius, height, material):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=radius,depth=height,
                                            location=(x+px,y+py,z+base+height/2))
        obj=bpy.context.object
        obj.name=location+label
        obj.data.materials.append(material)
        bevel=obj.modifiers.new("Rolled lip","BEVEL")
        bevel.width=min(.005,height*.24)
        bevel.segments=2
        return obj
    for side in (-1,1):
        box(" upright",(side*.742,-.068,1.46),(.04,.11,.97),wood)
    for row in range(2):
        h=1.05+row*.43
        box(" shelf",(0,-.16,h),(1.56,.32,.05),wood)
        box(" trim",(0,-.326,h), (1.55,.012,.014),brass)
        for i in range(7):
            px=(i-3)*.20
            base=h+.025
            height=.156+.043*((i+row)%3)
            if location=="records":
                box(" ledger",(px,-.18,base+height/2),(.175,.224,height),[teal,clay,wood][i%3])
                box(" label",(px,-.296,base+height*.62),(.107,.012,.041),milk)
            elif location=="home" and row==0:
                for k in range(2+i%4):
                    round_part(" saucer",px,-.166,base+k*.019,.088,.019,milk)
            elif location=="tea_stall" and row==0:
                for k in range(2+i%3):
                    round_part(" tea glass",px,-.162,base+k*.055,.05,.09,clay)
            else:
                round_part(" jar",px,-.16,base,.077,height,[teal,milk,clay][(i+row)%3])
                round_part(" lid",px,-.16,base+height,.081,.018,brass)
                round_part(" knob",px,-.16,base+height+.018,.022,.027,wood)
    if location=="tea_stall":
        for i in range(5):
            q=(i-2)*.27
            handle=box(" hanging handle",(q,-.09,2.09),(.038,.036,.24),wood)
            pan=round_part(" copper pan",q,-.09,1.935,.112,.046,brass)
            pan.rotation_euler.x=math.pi/2
    add_light(scene,location+" shelf wash","AREA",(x-.34,y-.74,z+2.33),
              (x,y-.15,z+1.28),25,size=.85,col="#ffcc84",cast_shadow=False)
