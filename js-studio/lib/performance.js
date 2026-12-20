// Use the poses returned by volume.update and the actual scene nodes, after IK.
export function performanceTrace(T,camera,poses,objects={}){
 camera.updateMatrixWorld(true)
 const xyz=p=>p.toArray()
 const cast={}
 for(const [id,p] of Object.entries(poses)){
  if(!p) continue
  const center=p.head.clone().project(camera)
  const depth=-p.head.clone().applyMatrix4(camera.matrixWorldInverse).z
  const ry=.25*camera.projectionMatrix.elements[5]/(2*depth)
  cast[id]={head:xyz(p.head),shoulders:p.shoulders.map(xyz),x:(center.x+1)/2,y:(1-center.y)/2,rx:ry/camera.aspect,ry,depth}
 }
 const props={}
 for(const [id,node] of Object.entries(objects)){
  if(!node)continue
  node.updateWorldMatrix(true,true)
  for(let n=node;n;n=n.parent)if(!n.visible)throw Error('Hidden action prop '+id)
  const bounds=new T.Box3().setFromObject(node,true)
  if(bounds.isEmpty())throw Error('Empty action prop '+id)
  const rect=new T.Box3()
  for(let i=0;i<8;i++){
   const v=new T.Vector3(...['x','y','z'].map((k,j)=>(i&(1<<j)?bounds.max:bounds.min)[k]))
   if(v.clone().applyMatrix4(camera.matrixWorldInverse).z>=-camera.near)throw Error('Prop behind lens '+id)
   rect.expandByPoint(v.project(camera))
  }
  props[id]={pos:xyz(node.getWorldPosition(new T.Vector3())),quat:node.getWorldQuaternion(new T.Quaternion()).toArray(),
    box:[(1+rect.min.x)/2,(1-rect.max.y)/2,(1+rect.max.x)/2,(1-rect.min.y)/2]}
 }
 return {cast,props}
}
// Animate one rigid object. Give each solver its own child socket on this same node.
export function handoff(node,start,meet,end,frame,[a,b,c,d]){
 if(!(a<b&&b<c&&c<d))throw Error('Need reach, shared grip and release intervals')
 const ease=(x,y)=>{const u=Math.max(0,Math.min(1,(frame-x)/(y-x)));return u*u*(3-2*u)}
 const u=frame<b?ease(a,b):ease(c,d)
 node.position.lerpVectors(frame<b?start:meet,frame<b?meet:end,u)
 node.position.y+=.035*4*u*(1-u)
 node.updateWorldMatrix(true,true)
 return {giver:frame>=a&&frame<=c,receiver:frame>=b&&frame<=d}
}

// Keep the arm animated on approach and release, record evidence only for declared contact.
export function gripPhase(f,[reach,lock,last,release]){
 if(!(reach<=lock&&lock<=last&&last<=release))throw Error('Invalid grip timing')
 const smooth=u=>u*u*(3-2*u)
 const active=f>=reach&&f<=release
 const contact=f>=lock&&f<=last
 const close=!active?0:contact?1:f<lock?smooth((f-reach)/(lock-reach)):smooth((release-f)/(release-last))
 return {active,contact,close}
}
