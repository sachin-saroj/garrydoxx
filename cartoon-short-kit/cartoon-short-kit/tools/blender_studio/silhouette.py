"""Continuous ink hands for v2 rigs. A wrist taper, a cupped finger mass and an opposing thumb."""
import bpy
from math import cos, sin, pi
from mathutils import Vector
import numpy as np
from .anim_utils import set_fcurve_interp

# Shared topology for relaxed, reaching and holding poses.
RINGS=tuple(i/26 for i in range(27))
N=16
def ease(t):
    u=max(0.,min(1.,t))
    return u*u*(3-2*u)

def ink():
    name='Graphite / soft black'
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    t=m.node_tree
    t.nodes.clear()
    e=t.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value=(.018,.008,.015,1)
    t.links.new(e.outputs[0],t.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    return m

def topology(sc,label):
    mesh=bpy.data.meshes.new(label)
    faces=[]
    for k in range(2):
        start=k*len(RINGS)*N
        for j in range(len(RINGS)-1):
            for i in range(N):
                a=start+j*N+i
                b=start+j*N+(i+1)%N
                faces.append((a,b,b+N,a+N))
        faces.append(tuple(reversed(range(start,start+N))))
        faces.append(tuple(range(start+N*(len(RINGS)-1),start+N*len(RINGS))))
    mesh.from_pydata([(0,0,0)]*(2*N*len(RINGS)),[],faces)
    mesh.materials.append(ink())
    obj=bpy.data.objects.new(label,mesh)
    sc.collection.objects.link(obj)
    return obj

def relaxed(thumb,sign,curl):
    for t in RINGS:
        if thumb:
            x=-sign*(.009+.041*t)
            y=-.001-.046*t
            z=.002+.019*t
            width=.017
        else:
            x=sign*.006*t
            y=.021-.113*t+.027*curl*t*t
            z=.013*t-.034*curl*t*t
            width=.021+.022*sin(pi*t*.86)
        cap=min(1.,(.001+min(t*6.,(1-t)*3.65))**.5)
        for j in range(N):
            a=2*pi*j/N
            yield (x+width*cos(a)*cap,y,z+width*.83*sin(a)*cap)

def grip(thumb,sign,center,profile,closure):
    # Opposed arcs around the actual radius at every height. The broad visible
    # side reads as one simple silhouette, even in a wide or foreshortened view.
    cx,cy,cz=center
    h,r=profile
    for t in RINGS:
        u=ease((t-.13)/.87)
        angle=(.99 if thumb else 1.22)*u
        direction=-1 if thumb else 1
        high=(.012+.005*u) if thumb else (-.009+.004*u)
        blend=ease(t/.34)
        cap=min(1.,(.0001+min(t*8,(1-t)*4.6))**.5)
        for j in range(N):
            a=2*pi*j/N
            dz=high*blend+(.028 if thumb else .037)*sin(a)*cap
            radius=float(np.interp(dz,h,r))
            thick=(.019 if thumb else .022)*cap
            distance=radius+.0011+thick*(1+cos(a))+.038*(1-closure)*ease((t-.54)/.46)
            x=cx-sign*distance*cos(angle)
            y=cy+direction*distance*sin(angle)
            root=(-sign*.022*(1-t)+sign*.017*cos(a)*cap,.018*sin(a)*cap,0)
            yield (root[0]*(1-blend)+x*blend, root[1]*(1-blend)+y*blend,
                   dz*(.52+.48*blend)+cz*blend)

def build(sc,rig,side,prop=None,interval=None,profile=None):
    if side not in ('L','R'):
        raise ValueError('Choose L or R')
    if interval is not None:
        if prop is None or len(interval)!=2 or not sc.frame_start<=interval[0]<=interval[1]<=sc.frame_end:
            raise ValueError('Grip needs a prop and a valid frame range')
        p=np.asarray(profile,dtype=float)
        if p.ndim!=2 or p.shape[1]!=2 or len(p)<2 or not np.isfinite(p).all() or np.any(np.diff(p[:,0])<=0) or np.any(p[:,1]<=0):
            raise ValueError('Use increasing height and positive radius pairs')
    label=rig['arm'].name+'.'+side
    if sc.objects.get(label+' silhouette') is not None:
        raise ValueError('Hand already baked on this rig')
    control=sc.objects[label+' palm']
    sign=1 if side=='R' else -1
    for ob in control.children_recursive:
        if ob.type=='MESH' and ob.name.split('.')[-1].isdigit():
            name=ob.name.rsplit('.',1)[0]
        else:
            name=ob.name
        if ob.type=='MESH' and name in {label+' '+part for part in ('pad','thumb','digit','tip')}:
            ob.hide_render=ob.hide_viewport=True
    ob=topology(sc,label+' silhouette')
    if not interval:
        ob.parent=control
        ob.data.vertices.foreach_set('co',np.array([p for k in range(2) for p in relaxed(k,sign,.36)],dtype='f').ravel())
        ob.data.update()
        return ob
    ob.parent=control
    first,last=interval
    h,r=np.array(profile).T
    samples=[]
    for f in range(sc.frame_start,sc.frame_end+1):
        sc.frame_set(f)
        inv=control.matrix_world.inverted().to_3x3()
        center=prop.matrix_world.translation-control.matrix_world.translation
        phase=min(f-first,last-f)
        w=ease((phase+11)/10)
        closure=ease((phase+3)/7)
        # Extend in advance of the prop. Outside support, do not follow free flight.
        if phase<0:
            center=Vector((sign*.122,-.012,0))
        pts=[]
        for k in range(2):
            free=relaxed(k,sign,.1+.38*ease(-phase/24))
            if not w:
                pts.extend(free)
            else:
                posed=grip(k,sign,center,(h,r),closure)
                pts.extend(Vector(a).lerp(inv@Vector(b),w) for a,b in zip(free,posed))
        samples.append(np.array(pts,dtype='f').ravel())
    ob.data.vertices.foreach_set('co',samples[0])
    ob.data.update()
    ob.shape_key_add(name='Base',from_mix=False)
    keys=ob.data.shape_keys
    keys.use_relative=False
    for i,arr in enumerate(samples[1:],1):
        block=ob.shape_key_add(name=f'Pose {i}',from_mix=False)
        block.interpolation='KEY_LINEAR'
        block.data.foreach_set('co',arr)
    for f,value in [(sc.frame_start,0),(sc.frame_end,keys.key_blocks[-1].frame)]:
        keys.eval_time=value
        keys.keyframe_insert('eval_time',frame=f)
    set_fcurve_interp(keys.animation_data.action,'LINEAR')
    return ob
