"""Seeded outdoor bazaar. Batch stationary architecture by material for low draw overhead."""
import math,random,bpy
from mathutils import Vector
from .studio_props import make_std_mat
from .anim_utils import add_light
from .chintu_rig import add_ink_hull
from math import cos,sin,tau,pi

class Batch:
    def __init__(self,scene):
        self.scene=scene
        self.groups={}
    def put(self,mat,pts,faces):
        v,f=self.groups.setdefault(mat,([],[]))
        n=len(v)
        v.extend(pts)
        f.extend(tuple(i+n for i in face) for face in faces)
    def box(self,m,x,y,z,w,d,h):
        self.put(m,[(x+i*w/2,y+j*d/2,z+k*h/2) for k in (-1,1)
                  for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
                 [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    def ball(self,m,x,y,z,w,d,h,n=10):
        rings=n//2+1
        pts=[]
        for j in range(rings+1):
            a=j*pi/rings-pi/2
            for i in range(n):
                pts.append((x+w*cos(a)*cos(i*tau/n),y+d*cos(a)*sin(i*tau/n),z+h*sin(a)))
        self.put(m,pts,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
                          for i in range(n) for j in range(rings)])
    def finish(self, bevel=0):
        objects=[]
        for mat,(v,f) in self.groups.items():
            mesh=bpy.data.meshes.new(mat.name)
            mesh.from_pydata(v,[],f)
            mesh.materials.append(mat)
            obj=bpy.data.objects.new(mat.name,mesh)
            self.scene.collection.objects.link(obj)
            if bevel:
                mod=obj.modifiers.new("Edge glints","BEVEL")
                mod.width=bevel
                mod.segments=1
            objects.append(obj)
        self.groups.clear()
        return objects

def pigment(name,color):
    mat=make_std_mat(name,color,rough=.78)
    nt=mat.node_tree
    bs=next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED")
    noise=nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value=6
    noise.inputs["Detail"].default_value=4
    nt.links.new(nt.nodes.new("ShaderNodeTexCoord").outputs["Object"],noise.inputs[0])
    ramp=nt.nodes.new("ShaderNodeValToRGB")
    col=bs.inputs["Base Color"].default_value[:3]
    for i,k in enumerate((.75,1.15)):
        ramp.color_ramp.elements[i].position=.25+.5*i
        ramp.color_ramp.elements[i].color=(*[k*c for c in col],1)
    nt.links.new(noise.outputs[0],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],bs.inputs["Base Color"])
    return mat

def orange(scene,r=.108):
    b=Batch(scene)
    b.ball(pigment("Mandarin","#ff760c"),0,0,0,r,r,r,32)
    fruit=b.finish()[0]
    for p in fruit.data.polygons:
        p.use_smooth=True
    shader=next(n for n in fruit.data.materials[0].node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    shader.inputs["Emission Color"].default_value=(1,.155,.004,1)
    shader.inputs["Emission Strength"].default_value=.26
    add_ink_hull(fruit,.0035)
    b.ball(make_std_mat("Leaf","#3f9220"),.037,0,r+.004,.055,.026,.016)
    b.box(make_std_mat("Stem","#674322"),0,0,r,.012,.012,.045)
    for ob in b.finish():
        ob.parent=fruit
    return fruit

def market(scene,seed=12):
    rng=random.Random(seed)
    b=Batch(scene)
    tile,ball=b.box,b.ball
    def palette(colors):
        return [pigment(c,'#'+c) for c in colors.split()]
    red,gold,cream,blue,sea,ink,wood,mint=palette("b82f24 f6a32e ffdf9c 235779 11877c 242337 723626 90c6b4")
    from .street_detail import balcony, shopfront, sky, canopy
    sky(scene)
    colors=(red,gold,cream,blue,sea,ink,wood,mint)
    leaves=palette("193e39 27634b 679344 c5bb42")
    cobble=palette("d29767 d9a977 c58c61 cc9064 e4b582")
    tile(wood,0,1,-.062,16,23,.10)
    for j in range(-9,26):
        for i in range(-10,11):
            tile(rng.choice(cobble),i*.43+.215*(j%2),j*.27,-.023,.426,.267,.046)
    b.finish(.006)
    # Backstreet opening with receding buildings, mountain silhouettes and a clock tower.
    for side in (-1,1):
        for row in range(4):
            x=side*(3.45+.13*row)
            y=3.85+row*2.6
            h=rng.uniform(3.6,5.8)
            facade=[red,sea,gold,blue][(row+side)%4]
            tile(facade,x,y,h/2,4.1,2.54,h)
            if row==0:
                balcony(b,x,y-1.38,colors)
            for level in (2.4,h):
                tile(cream,x,y,level,4.28,2.73,.12)
                for k in range(9):
                    tile(wood,x-1.92+k*.48,y-1.34,level-.145,.075,.23,.18)
            for j in range(3):
                xx=x-side*2.065
                yy=y-.84+.84*j
                tile(ink,xx,yy,1.01,.045,.53,1.96)
                ball(ink,xx,yy,1.98,.04,.27,.27)
                tile(cream,xx-side*.036,yy-.33,1.04,.072,.08,2.08)
                tile(red,xx-side*.038,yy,.26,.045,.53,.43)
            for k in range(4):
                xx=x-1.5+k
                for z in (1,3.12):
                    tile(ink,xx,y-1.29,z,.62,.05,1.06)
                    ball(ink,xx,y-1.29,z+.51,.31,.032,.32,18)
                    for dx in (-.32,.32):
                        tile(cream,xx+dx,y-1.34,z,.07,.1,1.16)
                    for dx in (-.18,0,.18):
                        tile(wood,xx+dx,y-1.33,z,.04,.06,1.08)
                    tile(gold,xx,y-1.36,z-.54,.79,.15,.08)
            for k in range(8):
                tile(cream,x-1.8+k*.51,y-1.18,h+.18,.29,.19,.33)
    palette_hills=palette("6799aa 88b7c1 6785a2")
    for i in range(16):
        ball(rng.choice(palette_hills),rng.uniform(-14,14),20+i*.4,0,5,3,rng.uniform(3,8))

    tile(cobble[1],0,10,-.04,7,6,.075)
    tile(gold,.25,13,2.05,1.55,1.45,4.1)
    for z in (2.9,4.15):
        tile(red,.25,13,z,1.9,1.78,.18)
    ball(cream,.25,12.23,3.5,.45,.08,.45,24)
    tile(ink,.25,12.12,3.65,.05,.04,.33)
    tile(ink,.35,12.12,3.5,.23,.04,.05)
    ball(sea,.25,13,4.18,.93,.91,1.05,20)
    tile(gold,.25,13,5.36,.055,.055,.52)
    cloud=make_std_mat("Apricot haze","#ffe8c2",emit=.48)
    for xx,zz in [(-5,8.8),(6,9.7),(-3.2,12)]:
        for k in range(8):
            lift=(0,.1,.42,.89,.4,.54,.16,0)[k]
            ball(cloud,xx+(k-3.5)*.64,18,zz+lift*.5,.85,.74,.22+lift*.74,18)
    for side in (-1,1):
        x=side*2.21
        shopfront(b,x,1.306,colors,"KINNOW" if side<0 else "KESAR")
        tile(wood,x,1.68,.44,1.86,.64,.81)
        for j in range(5):
            tile([sea,blue][j%2],x,1.345,.1+j*.154,1.84,.035,.14)
        for sign in (-1,1):
            tile(wood,x+sign*.88,1.61,1.1,.068,.08,2.2)
        for i in range(10):
            xx=x-.9+i*.2
            col=[cream,red if side<0 else sea][i%2]
            tile(col,xx,1.94,2.17,.20,1.42,.08)
            tile(col,xx,1.245,2.09,.20,.036,.14)
            ball(col,xx,1.245,2.02,.10,.022,.096)
        for j in range(3):
            xx=x+(j-1)*.59
            tile(gold,xx,1.62,.87,.56,.55,.09)
            for k in range(2):
                for a in range(4-k):
                    for c in range(3-k):
                        ball([red,gold,mint][j],xx+(a-1.5+.5*k)*.126,1.59+(c-1+.5*k)*.134,.97+.099*k,.066,.07,.068)
        for i in range(3):
            tx=side*rng.uniform(1,2)
            ty=4.3+i*2.2
            tile(wood,tx,ty,1.25,.15,.15,2.5)
            canopy(b,rng,tx,ty,leaves)
    b.finish()
    for y,h in [(2.54,2.32),(5.2,2.84),(8.2,3.2)]:
        for i in range(-10,11):
            x=i*.26
            z=h+.065*x*x
            b.box(wood,0,0,0,.267,.014,.014)
            b.put([gold,red,sea,cream][i%4],[(-.117,0,0),(0,0,-.24),(.117,0,0)],[(0,1,2)])
            for ob in b.finish():
                ob.location=(x,y,z)
                ob.rotation_euler.y=-.13*x
                if ob.data.materials[0]!=wood:
                    for f in range(0,365,10):
                        ob.rotation_euler.x=.24+.32*sin(f*.11+x*2+y)
                        ob.keyframe_insert("rotation_euler",index=0,frame=f)
    sun=add_light(scene,"Afternoon","SUN",(-5,-3,6),(0,0,0),4.25,1,"#ffdfa9",True)
    sun.data.angle=.09
    add_light(scene,"Skylight","AREA",(1,-3,4),(0,0,1),118,3,"#ffeace",False)
    add_light(scene,"Edge","AREA",(2,2,3),(0,0,1),190,2,"#ffbd67",True)
