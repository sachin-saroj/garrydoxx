// Static closed mesh in metre units. +Y is the long axis. Outward winding required.
export function graspSurface(T,mesh,side,profile,origin){
 const V=(...a)=>new T.Vector3(...a)
 const geometry=mesh.geometry,position=geometry.attributes.position,index=geometry.index
 if(mesh.isSkinnedMesh||mesh.isInstancedMesh||geometry.morphAttributes.position||!position)
  throw Error('Rigid triangle mesh required')
 const triangles=[],count=index?index.count:position.count
 const read=i=>V().fromBufferAttribute(position,index?index.getX(i):i)
 for(let i=0;i<count;i+=3){
  const tri=new T.Triangle(read(i),read(i+1),read(i+2))
  if(tri.getArea()>1e-12)triangles.push(tri)
 }
 if(!triangles.length)throw Error('Empty surface')
 const closest=(pt)=>{
  const probe=pt.clone().add(origin),near=V(),tmp=V()
  let best=Infinity,face
  for(const tri of triangles){
   tri.closestPointToPoint(probe,tmp)
   const d=tmp.distanceToSquared(probe)
   if(d<best){near.copy(tmp);best=d;face=tri}
  }
  const delta=probe.sub(near),normal=face.getNormal(V())
  const sign=delta.dot(normal)<0?-1:1
  return {distance:Math.sqrt(best)*sign,at:near.sub(origin),normal:best>1e-15?delta.normalize().multiplyScalar(sign):normal}
 }
 const ray=new T.Ray()
 function cast(x,y,z){
  const direction=V(x,0,z).normalize()
  ray.set(origin.clone().add(V(0,y,0)).addScaledVector(direction,.16),direction.clone().negate())
  const tmp=V(),base=origin.clone().add(V(0,y,0))
  let d=-Infinity
  for(const tri of triangles)if(ray.intersectTriangle(tri.a,tri.b,tri.c,true,tmp)){
   d=Math.max(d,tmp.sub(base).dot(direction))
  }
  if(!(d>0&&d<.09))throw Error('Grasp origin must be inside the local contact region')
  return d
 }
 const span=Math.max(...[-.029,0,.029].map(y=>cast(-side,y,0)))
 if(span>.052)throw Error('Too wide for this hand')
 const pad=.00118
 const targets=new Map()
 function finger(i,u,r){
  const key=i+':'+u
  if(targets.has(key))return targets.get(key)
  const thumb=i===4,y=thumb?.029-u*.018:.026-i*.0175
  const sign=(thumb?-1:1)*(profile==='pinch'?-1:1)
  let point
  if(profile==='pinch'){
   const end=[.044,.046,.042,.035,.021][i]
   const depth=cast(0,y,sign)
   if(depth>.019)throw Error('Pinch needs a thin object')
   const a=Math.min(1,u*3)*Math.PI/2
   point=V(side*(-span-(r+pad)*Math.cos(a)+end*Math.max(0,(u-1/3)*1.5)),
           y,sign*(depth+(r+pad)*Math.sin(a)))
  }else{
   const a=u*[2.74,2.89,2.68,2.30,2.04][i]
   const x=-side*Math.cos(a),z=sign*Math.sin(a)
   point=V(x,0,z).multiplyScalar(cast(x,y,z)+r+pad);point.y=y
  }
  const q=closest(point)
  point=q.at.addScaledVector(q.normal,r+pad)
  targets.set(key,point)
  return point
 }
 return {span,closest,finger}
}
