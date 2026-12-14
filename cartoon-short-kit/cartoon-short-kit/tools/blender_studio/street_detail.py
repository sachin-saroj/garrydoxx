"""Modular heritage street details. All coordinates are local to a stall or tree."""
from math import pi,sin,cos,tau
import bpy
from .studio_props import make_std_mat

def canopy(batch,rng,x,y,palette):
    """Layer irregular leaf fans around each clump. Each fan shares a central vein."""
    for _ in range(15):
        cx,cy,cz=x+rng.uniform(-.53,.53),y+rng.uniform(-.52,.52),rng.uniform(2.4,3.65)
        batch.ball(palette[0],cx,cy,cz,.34,.33,.38,9)
        for j in range(55):
            a=rng.random()*tau
            h=rng.uniform(-.98,.98)
            r=(1-h*h)**.5
            px,py,pz=cx+.33*cos(a)*r,cy+.33*sin(a)*r,cz+.36*h
            w=rng.uniform(.045,.098)
            mat=palette[min(3,max(0,int(1.5+h+rng.uniform(-1,1))))]
            batch.put(mat,[(px,py,pz),(px+w*sin(a),py-w*cos(a),pz+w*.65),
                           (px+2*w*cos(a),py+2*w*sin(a),pz+2*w*h),
                           (px-w*sin(a),py+w*cos(a),pz+w*.65),
                           (px+w*cos(a),py+w*sin(a),pz+w*.8)],
                      [(0,1,4),(1,2,4),(2,3,4),(3,0,4)])

def label(scene,text,loc,scale,material):
    font=bpy.data.curves.new(text,"FONT")
    font.body=text
    font.align_x=font.align_y="CENTER"
    font.size=scale
    font.extrude=.002
    font.materials.append(material)
    ob=bpy.data.objects.new("Shop lettering",font)
    scene.collection.objects.link(ob)
    ob.rotation_euler.x=pi/2
    ob.location=loc

def shopfront(batch,x,y,colors,sign):
    red,gold,cream,blue,sea,ink,wood,mint=colors
    box,ball=batch.box,batch.ball
    box(wood,x,y,.45,1.88,.07,.73)
    for k in range(11):
        box(red if k%2 else wood,x+(k-5)*.164,y-.043,.44,.158,.024,.7)
    for h in (.12,.74):
        box(gold,x,y-.065,h,1.88,.035,.045)
    for side in (-1,1):
        xx=x+side*.79
        for i in range(14):
            a=i*tau/14
            ball(ink,xx+.255*sin(a),y-.109,.29+.255*cos(a),.04,.028,.04)
            ball(gold,xx+.238*sin(a),y-.136,.29+.238*cos(a),.022,.014,.022)
            for j in range(1,6):
                ball(wood,xx+j*.042*sin(a),y-.114,.29+j*.042*cos(a),.028,.018,.028)
        ball(gold,xx,y-.14,.29,.071,.026,.071)
        box(wood,xx,y+.037,1.86,.017,.015,.31)
        ball(gold,xx,y+.037,1.69,.087,.086,.13)
        for z in (1.57,1.8):
            box(wood,xx,y+.037,z,.131,.13,.043)
    box(cream,x,y-.086,.53,1.01,.03,.284)
    box(blue,x,y-.105,.53,.975,.018,.246)
    label(batch.scene,sign,(x,y-.119,.53),.139,cream)
    for k in range(33):
        xx=x+(k-16)*.058
        z=1.96-.155*abs(sin((k/16)*pi))
        ball(gold if k%4 else red,xx,y-.095,z,.037,.04,.048)
    for k in range(15):
        box(wood,x+(k-7)*.122,y+.047,.907,.115,.043,.137)
        ball(gold,x+(k-7)*.122,y+.018,.918,.009,.008,.009)

def balcony(batch,x,y,colors):
    red,gold,cream,blue,sea,ink,wood,mint=colors
    box=batch.box
    for dz in (0,.39):
        box(wood,x,y-.25,2.47+dz,3.88,.48 if not dz else .06,.07)
    for i in range(-13,14):
        xx=x+i*.145
        box(wood,xx,y-.26,2.66,.031,.039,.39)
        batch.ball(gold,xx,y-.26,2.67,.043,.039,.064)
    for k in (-1.4,-.45,.45,1.4):
        for i in range(10):
            a=pi*i/9
            batch.ball(cream,x+k+.328*cos(a),y,3.62+.328*sin(a),.066,.073,.074)
        box(gold,x+k,y,3.01,.65,.11,.035)

def sky(scene):
    nt=scene.world.node_tree
    bg=next(n for n in nt.nodes if n.type=="BACKGROUND")
    coord=nt.nodes.new("ShaderNodeTexCoord")
    comp=nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp=nt.nodes.new("ShaderNodeValToRGB")
    mul=nt.nodes.new("ShaderNodeMath")
    mul.operation="MULTIPLY"
    mul.inputs[1].default_value=-2.15
    ramp.color_ramp.elements[0].color=(1,.73,.46,1)
    ramp.color_ramp.elements[1].color=(.055,.34,1,1)
    ramp.color_ramp.elements.new(.43).color=(.35,.82,1,1)
    nt.links.new(coord.outputs["Normal"],comp.inputs[0])
    nt.links.new(comp.outputs["Z"],mul.inputs[0])
    nt.links.new(mul.outputs[0],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],bg.inputs[0])
