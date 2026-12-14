"""Optional closed-fist silhouette for sustained, upright holds only."""
from math import sin,cos,pi
from mathutils import Vector
import bpy,numpy as np
from .kinetics import pivot
from .articulation import _oval

def closed_hold(sc,hand,sign,profile,locate,first,last,*,half_depth=None):
    """Bake a world-aligned curled pose relative to an evaluated palm.
    For inserts entirely inside a hold. Do not use through approach/release.
    The contact solver must be created before replacing the open fingers.
    """
    mat=next(x for x in hand.children if x.name.endswith(' pad')).data.materials[0]
    for ob in hand.children_recursive:
        if ob.type=='MESH' and not ob.name.endswith(' pad'): ob.hide_render=True
    frame=pivot(sc,hand.name+' held grip')
    # A continuous palm web joins the wrist pad to the finger bases.
    h,r=np.asarray(profile).T
    rad=float(np.interp(0,h,r))
    _oval(sc,frame,'Metacarpal',mat,(-sign*(rad+.03),.008,0),(.031,.039,.041))
    for i,z in enumerate([.026,0,-.026,.017]):
        back=i==3
        thick=.015 if back else .0119
        rr=float(np.interp(z,h,r))
        path=[(-sign*(rad+.034),.012,z)]
        if half_depth is not None:
            dz=(1 if back else -1)
            path += [(-sign*(rr+thick),dz*half_depth,z)]
            for k in range(1,7):
                t=pi*k/12
                path.append((-sign*(rr+thick*cos(t)),dz*(half_depth+thick*sin(t)),z))
            path.append((-sign*(rr-[.055,.064,.05,.052][i]),dz*(half_depth+thick),z))
        else:
            length=[.099,.108,.092,.078][i]
            for k in range(13):
                t=min(1.6,length/rr)*k/12
                path.append((-sign*(rr+thick)*cos(t),(1 if back else -1)*(rr+thick)*sin(t),z))
        curve=bpy.data.curves.new('Flex digit','CURVE')
        curve.dimensions='3D'
        curve.bevel_depth=thick
        curve.bevel_resolution=4
        spline=curve.splines.new('POLY')
        spline.points.add(len(path)-1)
        for point,pos in zip(spline.points,path): point.co=(*pos,1.)
        curve.materials.append(mat)
        obj=bpy.data.objects.new('Opposing thumb' if back else 'Curled finger',curve)
        sc.collection.objects.link(obj)
        obj.parent=frame
        _oval(sc,frame,'Fingertip',mat,path[-1],(thick,)*3)
    for f in range(first,last+1):
        sc.frame_set(f)
        frame.location=locate()
        frame.keyframe_insert('location',frame=f)
    return frame
