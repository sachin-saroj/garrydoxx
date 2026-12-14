"""Independent mesh and motion checks. No changes to scene or solver."""
from math import degrees
from mathutils import Vector
from mathutils.bvhtree import BVHTree

class GripMeter:
    """Distance of posed hand vertices from the actual rigid prop mesh.
    Excludes outline modifiers. Use with rigid parts and unit object scale.
    Tests vertices, so thin triangle crossings require separate inspection.
    """
    def __init__(self,hand,part):
        self.part=part
        mesh=part.data
        self.bvh=BVHTree.FromPolygons([v.co.copy() for v in mesh.vertices],
                                    [tuple(p.vertices) for p in mesh.polygons])
        self.box=None
        if len(mesh.vertices)==8 and len(mesh.polygons)==6:
            extent=Vector([max(abs(v.co[i]) for v in mesh.vertices) for i in range(3)])
            if all((Vector([abs(c) for c in v.co])-extent).length<1e-6 for v in mesh.vertices):
                self.box=extent
        self.skin=[(ob,[v.co.copy() for v in ob.data.vertices])
                   for ob in hand.children_recursive if ob.type=='MESH']
        if not self.skin: raise ValueError("Empty hand")

    def measure(self):
        inv=self.part.matrix_world.inverted()
        best=float('inf')
        for ob,verts in self.skin:
            m=inv@ob.matrix_world
            for v in verts:
                point=m@v
                if self.box is not None:
                    q=[abs(point[i])-self.box[i] for i in range(3)]
                    distance=sum(max(x,0)**2 for x in q)**.5+min(0,max(q))
                    best=min(best,distance)
                    continue
                near,normal,index,distance=self.bvh.find_nearest(point)
                if (point-near).dot(normal)<-1e-6: distance=-distance
                best=min(best,distance)
        return best

class ArmMeter:
    """Track the live elbow hinge and angular displacement, for review at source fps."""
    def __init__(self,arm,side):
        self.arm=arm
        self.upper=arm.pose.bones['UArm.'+side]
        self.lower=arm.pose.bones['FArm.'+side]
        self.before=None
        self.samples=[]

    def sample(self,frame):
        matrix=self.arm.matrix_world.to_3x3()
        upper=matrix@self.upper.vector
        lower=matrix@self.lower.vector
        swing=degrees(lower.angle(self.before)) if self.before is not None else 0.
        self.samples.append((frame,degrees(upper.angle(lower)),swing))
        self.before=lower

    def report(self):
        def peak(i):
            f,bend,swing=max(self.samples,key=lambda row:row[i])
            return [round((bend if i==1 else swing),3),f]
        return {'max_elbow_flex_deg':peak(1),'max_forearm_delta_deg':peak(2)}
