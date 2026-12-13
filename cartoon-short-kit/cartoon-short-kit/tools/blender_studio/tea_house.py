"""Modular tea counter with glazed tile, turned pottery and suspended lights."""
import math
import bpy
from .studio_props import make_std_mat, add_box
from .anim_utils import add_light
from .story_design import dress_location


def turned(scene, name, profile, material, pos, parent=None):
    """Lathe an ordered radius/height profile around Z, including rolled rims."""
    n = 40
    verts = [(r*math.cos(i*math.tau/n),r*math.sin(i*math.tau/n),h)
             for r,h in profile for i in range(n)]
    faces = [(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
             for j in range(len(profile)-1) for i in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(material)
    for face in mesh.polygons:
        face.use_smooth = True
    ob = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = pos
    return ob


def kulhad(scene, pos):
    clay = make_std_mat("Terracotta","#cb542d",rough=.84)
    cream = make_std_mat("Slip","#ffcd75")
    tea = make_std_mat("Masala tea","#984421",rough=.2)
    cup = turned(scene,"Kulhad",[(0,0),(.046,0),(.05,.01),(.074,.122),
        (.08,.128),(.08,.138),(.072,.14),(.068,.132),(.042,.01),(0,.01)],clay,pos)
    for z in (.018,.089,.104):
        r = .05+(z-.01)*.215
        turned(scene,"Slip band",[(r+.001,z),(r+.002,z+.004)],cream,(0,0,0),cup)
    turned(scene,"Chai",[(.067,.118),(0,.118)],tea,(0,0,0),cup)
    return cup


def tea_house(scene, origin=(0,0,0)):
    x,y,z = origin
    def at(a,b,c):
        return x+a,y+b,z+c
    def box(label,pos,size,mat):
        return add_box(scene,label,size,at(*pos),mat,bevel=min(.012,min(size)*.16))
    teal,blue,ivory,wood,gold,red = [make_std_mat("Stall "+c,c) for c in
        ("#12625f","#123d4c","#ffdf9e","#532827","#dc922e","#bb3527")]
    bulb = make_std_mat("Filament","#ffcb62",emit=4)
    box("Plaster",(0,2.58,1.52),(7,.16,3.14),blue)
    box("Ceiling",(0,1.22,2.86),(7,2.75,.15),wood)
    for j in range(-6,7):
        box("Rafter",(j*.54,1.22,2.74),(.07,2.75,.11),gold)
    for i in range(-9,10):
        box("Fluted counter",(i*.194,-1.038,.373),(.18,.04,.67),blue if i%2 else teal)
        box("Pinstripe",(i*.194,-1.062,.373),(.009,.008,.618),gold)
    box("Skirting",(0,-1.07,.111),(3.8,.055,.055),wood)
    for i in range(3):
        kulhad(scene,at(-.88+.157*i,-.64,.78))
    turned(scene,"Serving platter",[(.15,0),(.2,.026),(.19,.035),(0,.03)],gold,at(.79,-.72,.78))
    for i in range(3):
        for j in range(4-i):
            turned(scene,"Butter biscuit",[(.06,0),(.064,.013),(.057,.029),(0,.029)],
                   ivory if j%2 else gold,at(.66+.13*i,-.73+.064*(i%2),.81+j*.029))
    box("Flagstone",(0,0,-.04),(8,7,.08),wood)
    for j in range(6):
        for i in range(-9,10):
            box("Glazed tile",(i*.33,2.485,.16+j*.32),(.324,.036,.312),
                teal if (i+j)%3 else blue)
    for i in range(-4,5):
        box("Batten",(i*.92,2.39,1.54),(.075,.12,3.08),wood)
        box("Inlay",(i*.92,2.325,1.54),(.015,.012,3.08),gold)
    dress_location(scene,"tea_stall",at(0,2.31,0))
    box("Worktop",(0,1.92,.78),(5,.69,.09),wood)
    box("Counter",(0,-.67,.37),(3.8,.72,.74),teal)
    for i in range(6):
        box("Oiled teak",(0,-.37-i*.12,.76),(3.84,.118,.04),wood)
    box("Brass edge",(0,-1.03,.742),(3.84,.02,.026),gold)
    for i in range(-9,10):
        box("Linen valance",(i*.34,1.56,2.37),(.34,.12,.36),ivory if i%2 else red)
        h = 1.93+.049*(i%4-1.5)**2
        box("Cord",(i*.34,1.44,(h+2.23)/2),(.009,.009,2.23-h),wood)
        turned(scene,"Lantern",[(0,-.083),(.066,-.046),(.073,.014),(.035,.059),(0,.062)],
               bulb,at(i*.34,1.44,h))
        turned(scene,"Cap",[(.041,.047),(.041,.083),(0,.083)],gold,at(i*.34,1.44,h))
    for side in (-1,1):
        for i in range(3):
            turned(scene,"Brass urn",[(.091,0),(.142,.08),(.131,.24),(.078,.27),
                (.091,.30),(0,.30)],gold,at(side*(1.06+i*.31),1.89,.825))
    add_light(scene,"Apron key","AREA",at(-1.6,-2,3),at(0,0,1),155,1.6,"#ffddb0",True)
    add_light(scene,"Cool edge","AREA",at(1.4,1.18,2.2),at(0,0,1),95,1.1,"#87dfff",True)
    add_light(scene,"Bounce","AREA",at(1,-2,1.6),at(0,0,1),45,2,"#ffdab0")


def steam(scene,cup):
    vapour = make_std_mat("Steam","#fff4df",alpha=.29,emit=.35)
    for i in range(3):
        curve = bpy.data.curves.new("Steam","CURVE")
        curve.dimensions="3D"
        curve.bevel_depth=.004
        spline = curve.splines.new("POLY")
        spline.points.add(15)
        for j,point in enumerate(spline.points):
            point.co=(.009*math.sin(j*.46+i),0,j*.006,1)
            point.radius=math.sin(math.pi*j/15)
        obj=bpy.data.objects.new("Vapour",curve)
        scene.collection.objects.link(obj)
        obj.parent=cup
        curve.materials.append(vapour)
        for f in range(0,130,4):
            phase=f*.19+i*2.1
            obj.location=((i-1)*.029,.01,.125+.006*math.sin(phase))
            obj.scale=(1,1,.73+.26*math.sin(phase))
            obj.rotation_euler.y=.23*math.cos(phase)
            for channel in ("location","scale","rotation_euler"):
                obj.keyframe_insert(channel,frame=f)
