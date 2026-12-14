"""Reusable local surface and depth details for the street cafe."""
from math import sin,cos,pi
import bpy
from .atelier import lathe
from .studio_props import make_std_mat
from .bazaar import Batch

def grain(mat):
    t=mat.node_tree
    v=t.nodes.new('ShaderNodeVectorMath')
    v.operation='MULTIPLY'
    v.inputs[1].default_value=(1.6,80.,42.)
    t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'],v.inputs[0])
    n=t.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value=1.9
    n.inputs['Detail'].default_value=3
    t.links.new(v.outputs[0],n.inputs[0])
    bs=next(node for node in t.nodes if node.type=='BSDF_PRINCIPLED')
    ramp=t.nodes.new('ShaderNodeValToRGB')
    for i,c in enumerate([(.062,.021,.012,1),(.39,.174,.077,1)]):
        ramp.color_ramp.elements[i].color=c
    t.links.new(n.outputs[0],ramp.inputs[0])
    t.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=t.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.004
    bump.inputs['Strength'].default_value=.2
    t.links.new(n.outputs[0],bump.inputs['Height'])
    t.links.new(bump.outputs[0],bs.inputs['Normal'])

def dress(sc):
    grain(bpy.data.materials['Roasted oak'])
    gold=make_std_mat('Brushed bronze','#e59948',.32,.44)
    leaf=[make_std_mat('Basil','#336852'),make_std_mat('Mint','#83ac5d')]
    petal=make_std_mat('Marigold','#ff9942')
    terra=make_std_mat('Fired clay','#a33f20')
    ivory=make_std_mat('Ceramic','#f7deb4')
    B=Batch(sc)
    for x in [-2.05,-.82,.87,2.09]:
        y=2.81
        lathe(sc,None,'Sill planter',terra,(x,y,.99),[(0,.076),(.168,.109),(.173,.119),(.205,.119)])
        for j in range(11):
            a=j*2.4
            d=.13+.025*cos(j*3)
            z=1.28+.075*sin(j*4)
            v=(x+d*cos(a),y+d*sin(a),z)
            B.put(leaf[j%2],[(x,y,1.16),(x+d*cos(a)*.6-.046*sin(a),y+d*sin(a)*.6+.046*cos(a),z-.05),v,
                (x+d*cos(a)*.6+.046*sin(a),y+d*sin(a)*.6-.046*cos(a),z-.05)],[(0,1,2),(0,2,3)])
            if j%3==0: B.ball(petal,*v,.032,.034,.033,10)
    # Diners have crockery on the actual bistro tables.
    for x in [-2.63,2.63,-1.37,1.37]:
        lathe(sc,None,'Bread plate',ivory,(x+.12,1.69,.776),[(0,.102),(.013,.119),(.018,.118)])
        for j in range(3):
            B.ball(gold,x+.12,1.64+j*.05,.82-abs(1-j)*.008,.074,.036,.033)
    for x in [-1.78,-.025,1.79]:
        B.box(gold,x,2.79,.56,.012,.036,.6)
    # Overhead bounced light and a restrained rim from the front windows.
    sc.objects['Sky softbox'].data.energy=109
    sc.objects['Street bounce'].data.energy=304
    sc.objects['Sunset'].data.angle=.078
    sc.objects['Window'].data.energy=146
    for o in sc.objects:
        if 'ambient contact' in o.name: o.scale=(.50,.26,1)
    B.finish(.003)
