"""Profiled props, brass fixtures, textured joinery and street-facing cafe modules."""
import bpy,random,math
from math import sin,cos,pi,tau
from mathutils import Vector
from .bazaar import Batch,pigment
from .studio_props import make_std_mat
from .anim_utils import add_light
from .kinetics import pivot

def lathe(sc,parent,name,mat,xyz,profile,n=40):
    buf=Batch(sc)
    pts=[(r*cos(i*tau/n),r*sin(i*tau/n),z) for z,r in profile for i in range(n)]
    faces=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i)
           for k in range(len(profile)-1) for i in range(n)]
    faces.extend([tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))])
    buf.put(mat,pts,faces)
    ob=buf.finish()[0]
    ob.name=name
    ob.parent=parent
    ob.location=xyz
    for p in ob.data.polygons: p.use_smooth=len(p.vertices)==4
    return ob

def label(sc,text,loc,size,m,parent=None):
    data=bpy.data.curves.new('Letterpress','FONT')
    data.body=text
    data.size=size
    data.extrude=.002
    data.align_x=data.align_y='CENTER'
    data.materials.append(m)
    obj=bpy.data.objects.new(text,data)
    sc.collection.objects.link(obj)
    obj.parent=parent
    obj.location=loc
    obj.rotation_euler.x=pi/2
    return obj

def takeaway(sc):
    cup=pivot(sc,'Iced coffee')
    coral=make_std_mat('Vermilion enamel','#f03b1b',.4)
    paper=make_std_mat('Parchment','#fff1c9',.6)
    cocoa=make_std_mat('Espresso','#351631',.38)
    lid=make_std_mat('Gold cap','#ffb12f',.32)
    for name,m,profile in [
      ('Pressed paper',paper,[(-.117,.053),(-.113,.062),(-.104,.061),(.1,.083),(.105,.086)]),
      ('Insulating sleeve',coral,[(-.08,.066),(-.076,.068),(.068,.082),(.07,.081)]),
      ('Lid seam',cocoa,[(.097,.083),(.104,.09),(.113,.089)]),
      ('Snap lid',lid,[(.111,.09),(.123,.09),(.126,.082),(.145,.078),(.148,.074)]),
      ('Seal',cocoa,[(.146,.022),(.153,.022)]),
      ]:
        lathe(sc,cup,name,m,(0,0,0),profile)
    tube=pivot(sc,'Flex straw',cup,(0,0,.149))
    lathe(sc,tube,'Paper straw',paper,(0,0,0),[(0,.009),(.151,.009)])
    for j in range(5):
        lathe(sc,tube,'Straw stripe',coral,(0,0,.009+j*.03),[(0,.0093),(.013,.0093)],16)
    logo=lathe(sc,cup,'Seal',paper,(0,-.077,0),[(0,.048),(.005,.046)])
    logo.rotation_euler.x=pi/2
    label(sc,'G',(0,-.084,0),.084,cocoa,cup)
    return cup

def sunroom(sc):
    rng=random.Random(42)
    def m(x,rough=.64,metal=0,emit=0):
        return make_std_mat(x,x,rough,metal,emit)
    dark=m('#202135')
    blue=m('#123c47')
    jade=m('#176761')
    gold=m('#edac54',.29,.42)
    cream=m('#ffe9bd')
    glow=m('#ffdb80',emit=2)
    orange=m('#c45139')
    wood=pigment('Roasted oak','#814735')
    wall=pigment('Lime wash','#bd8660')
    tiles=[pigment('Terrazzo',c) for c in ['#dcb990','#f5d4a6','#edc79c']]
    B=Batch(sc)
    box=B.box
    box(dark,0,0,-.06,12,12,.098)
    for i in range(-10,11):
        for j in range(-8,7):
            box(rng.choice(tiles),i*.48,j*.48,-.012,.477,.477,.024)
            x,y=i*.48+.24,j*.48+.24
            B.put(blue,[(x+dx,y+dy,.002) for dx,dy in [(0,-.078),(.078,0),(0,.078),(-.078,0)]],[(0,1,2,3)])
    # A glazed corner with a street beyond, fluted woodwork and clerestory.
    for side in (-1,1):
        x=side*3.65
        box(wall,x,0,2,.18,7,4)
        box(blue,x-side*.106,0,.45,.075,7,.9)
        for z in [.08,.86,.93,2.76,3.03]:
            box(gold,x-side*.15,0,z,.07,7,.031)
    box(blue,0,3,.46,7.4,.23,.92)
    box(wood,0,2.94,.947,7.4,.38,.085)
    box(jade,0,3,3.49,7.4,.28,1.03)
    for z in [.09,.84,1.02,2.44,2.98,3.08]:
        box(gold,0,2.865,z,7.38,.05,.027)
    for j in range(-3,4):
        x=1.06*j
        for xx in (x-.52,x+.52):
            box(blue,xx,3,1.93,.065,.15,2.11)
        box(jade,x,2.95,2.44,1.05,.13,.072)
        for i in range(9):
            box(jade,x-.44+.11*i,2.846,.46,.076,.035,.66)
        for i in range(5):
            box(cream if i%2 else orange,x-.424+i*.212,3.36,2.83,.212,.83,.24)
            B.ball(cream if i%2 else orange,x-.424+i*.212,3.75,2.71,.106,.04,.105)
    # Exterior shop row with inset windows, repeated trims, trees and a passing tram.
    box(m('#918e9a'),0,7,-.09,32,9,.17)
    box(m('#86b4dc',emit=.64),0,16,5,48,.2,16)
    for j in range(-5,6):
        x=2.25*j
        facade=m(rng.choice(['#bf7664','#6a8d9b','#e4ae72','#839289']))
        box(facade,x,9,2.9,2.23,1,5.8)
        for z in (1.25,3.15,5.03):
            box(cream,x,8.44,z-.69,2.24,.19,.09)
            for dx in (-.54,.54):
                box(cream,x+dx,8.43,z,.79,.13,1.22)
                box(blue,x+dx,8.35,z,.67,.1,1.12)
                box(facade,x+dx,8.28,z,.043,.08,1.16)
                box(cream,x+dx,8.28,z+.22,.69,.08,.055)
    for x in (-4.4,-1.45,2.27,5):
        box(wood,x,6,1.08,.14,.15,2.16)
        leaves=[m(c) for c in ['#2f6662','#568564','#8eb35f']]
        for j in range(32):
            B.ball(rng.choice(leaves),x+rng.uniform(-.93,.93),6+rng.uniform(-.33,.33),rng.uniform(1.93,3.25),.39,.4,.43,14)
    tram=pivot(sc,'Streetcar')
    T=Batch(sc)
    T.box(orange,0,0,.82,4,.85,1.28)
    T.box(cream,0,0,1.56,4.08,.91,.21)
    T.box(gold,0,-.43,.66,4,.03,.08)
    for i in range(8): T.box(dark,-1.74+i*.5,-.431,1.1,.443,.04,.55)
    for ob in T.finish(.02): ob.parent=tram
    for f,x in [(0,-9),(449,10)]:
        tram.location=(x,4.8,0)
        tram.keyframe_insert('location',frame=f)
    # Banquettes and two bistro tables.
    for side in (-1,1):
        x=side*2.0
        box(orange,x,2.5,.49,2.32,.58,.21)
        box(wood,x,2.5,.19,2.22,.55,.38)
        for j in range(13):
            B.ball(orange,x-1.02+j*.17,2.734,.81,.11,.1,.44)
        for dx in (-.63,.63):
            tx=x+dx
            lathe(sc,None,'Bistro table',wood,(tx,1.85,0),[(0,.23),(.043,.23),(.09,.047),(.67,.045),(.71,.38),(.774,.38)])
            lathe(sc,None,'Sugar jar',cream,(tx,1.85,.774),[(0,.056),(.135,.056),(.158,.042)])
    # Counter for pickup. Lip height .755.
    box(blue,-1.19,-.576,.35,1.88,.39,.7)
    for j in range(25):
        box(jade,-2.07+j*.073,-.78,.35,.055,.042,.63)
    box(gold,-1.19,-.78,.646,1.89,.03,.034)
    box(wood,-1.19,-.576,.725,1.97,.466,.06)
    label(sc,'P I C K   U P',(-.785,-.815,.451),.099,cream)
    for x in [-1.74,-1.59,-1.44]:
        lathe(sc,None,'Cup stack',cream,(x,-.585,.755),[(0,.048),(.28,.066)])
        for j in range(6): box(orange,x,-.652,.901+.021*j,.07,.006,.005)
    # Pendant lights.
    for x in (-2.45,-1.11,1.15,2.45):
        lathe(sc,None,'Pendant',gold,(x,1.55,2.16),[(0,.241),(.038,.239),(.163,.09),(.23,.045),(.26,.01),(2,.009)])
        B.ball(glow,x,1.55,2.17,.121,.121,.105,16)
    box(blue,0,2.77,2.36,1.85,.12,.46)
    for z in (2.168,2.552): box(gold,0,2.7,z,1.78,.025,.016)
    label(sc,'C A F E   G O A',(0,2.696,2.35),.168,glow)
    # Lined ceiling and recessed, luminous skylight.
    box(blue,0,0,3.875,8,8,.1)
    for i in range(-4,5):
        box(wood,i*.87,0,3.76,.09,8,.16)
        box(gold,i*.87,0,3.668,.027,8,.026)
        for j in range(-3,4):
            box(jade,i*.87+.43,j*.94,3.805,.79,.86,.05)
    for i in range(-3,4):
        box(wood,0,i*.94+.47,3.69,8,.076,.09)
    for x in (-2.18,.44,2.18):
        lathe(sc,None,'Skylight',gold,(x,.06,3.65),[(0,.306),(.05,.312),(.119,.258)])
        lathe(sc,None,'Light well',glow,(x,.06,3.64),[(0,.274),(.018,.274)])
    for i in range(-16,17):
        box(jade,i*.228,2.844,3.412,.189,.063,.51)
    box(gold,0,2.8,3.695,7.3,.061,.058)
    for ob in B.finish(.006):
        if ob.name.startswith(('#2f6662','#568564','#8eb35f')):
            for p in ob.data.polygons: p.use_smooth=True
    sun=add_light(sc,'Sunset','SUN',(-4,-2,6),(0,0,0),3.42,2,'#ffe3bc',True)
    sun.data.angle=.12
    add_light(sc,'Street bounce','AREA',(1.5,2.6,3.65),(0,0,.97),235,3,'#ffdfab',True)
    add_light(sc,'Window','AREA',(-2,-2.4,3.3),(0,0,1),137,3,'#ffe4cd',True)
    add_light(sc,'Sky softbox','AREA',(3,-2,2),(0,0,1),85,3,'#a8cdff',False)
