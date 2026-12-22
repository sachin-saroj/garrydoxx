// Attach named landmarks to real geometry. Calls from shadow passes do not count.
const seen=new WeakMap()
export function landmark(root,layer,name){
 if(!['fg','mg','bg'].includes(layer)||!name?.trim())throw Error('Specify landmark depth and name')
 root.traverse(o=>{
  if(!o.isMesh)return
  if(o.userData.landmark)throw Error('Landmark already assigned')
  o.userData.landmark={layer,name}
  const original=o.onAfterRender
  o.onAfterRender=function(renderer,scene,camera,...args){
   original.call(this,renderer,scene,camera,...args)
   if(camera.userData.worldFrame)seen.set(this,camera.userData.worldFrame)
  }
 })
 return root
}
export function observe(T,o,camera,binding,layers){
 if(seen.get(o)!==binding)return
 const {layer,name}=o.userData.landmark
 const g=o.geometry
 if(!g.boundingSphere)g.computeBoundingSphere()
 const center=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)
 const depth=-center.clone().applyMatrix4(camera.matrixWorldInverse).z
 const ndc=center.clone().project(camera)
 if(depth<=0||Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))>1)return
 const extent=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()*camera.projectionMatrix.elements[5]/depth
 if(extent<.025)return
 const key=layer+'/'+name
 const point=new T.Vector3().copy(g.boundingSphere.center)
 point.x+=g.boundingSphere.radius*.65
 point.applyMatrix4(o.matrixWorld)
 if(!layers[key]||layers[key].extent<extent)layers[key]={depth,extent,node:o.id,point:point.toArray()}
}
// Anchor components to authored surfaces, not a global origin. No frame accumulation.
export function dressSet(T,art,anchors){
 const loops=[]
 for(const {kind,name,layer,at,scale=1,yaw=0} of anchors){
  const root=new T.Group()
  root.position.fromArray(at);root.scale.setScalar(scale);root.rotation.y=yaw
  const part=(shape,finish,color,x,y,z)=>{
   const m=new T.Mesh(shape,art.material(finish,color))
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;root.add(m);return m
  }
  if(kind==='awning'){
   const sheet=new T.PlaneGeometry(94,34,64,10),a=sheet.attributes.position
   for(let i=0;i<a.count;i++)a.setZ(i,1.6*Math.cos(a.getX(i)*.47)+.003*a.getX(i)**2)
   sheet.computeVertexNormals()
   const cloth=part(sheet,'cloth',0xb54629,0,-14,6)
   cloth.material=cloth.material.clone();cloth.material.side=T.DoubleSide
   const pivot=new T.Group();root.add(pivot);pivot.add(cloth)
   loops.push(t=>pivot.rotation.x=-.16+.08*Math.sin(2.8*t+yaw)+.025*Math.sin(t*5))
   part(new T.CylinderGeometry(1,1,99,12),'metal',0x805435,0,1,4).rotation.z=Math.PI/2
  }else if(kind==='workbench'){
   for(let j=0;j<5;j++)part(new T.BoxGeometry(72,3,6.8),'wood',j%2?0x75432b:0x905333,0,40,j*7-14)
   for(const i of [-1,1])for(const j of [-1,1])part(new T.CylinderGeometry(2.7,2,39,10),'wood',0x542f21,i*31,19.5,j*13)
   for(let j=0;j<4;j++){
    const x=j*13-21, h=7+(j*7)%9
    part(new T.CylinderGeometry(4,3.6,h,20),'metal',0xa77942,x,41.5+h/2,4-j*2)
    part(new T.TorusGeometry(4,.46,6,20),'metal',0xd9a755,x,41.5+h,4-j*2).rotation.x=Math.PI/2
   }
  }else if(kind==='reeds'){
   for(let j=0;j<17;j++){
    const h=12+j%7*2
    const stem=part(new T.ConeGeometry(.95,h,5).translate(0,h/2,0),'paint',j%2?0x828846:0x69753c,12*Math.sin(7*j),0,6*Math.cos(j))
    loops.push(t=>stem.rotation.z=.39*Math.sin(j)+.13*Math.sin(2*t+j*.23))
   }
  }else if(kind==='pendant'){
   const cord=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(.6,-11,0),new T.Vector3(0,-24,0)])
   part(new T.TubeGeometry(cord,12,.45,6),'metal',0x372922,0,0,0)
   part(new T.CylinderGeometry(2,9,7,24,1,true),'metal',0x905937,0,-27,0)
   const bulb=part(new T.SphereGeometry(3.2,16,10),'paint',0xffeac6,0,-30,0)
   bulb.material=bulb.material.clone();bulb.material.emissive.set(0xffbc54)
   const lamp=new T.PointLight(0xffbe73,420,75,2);root.add(lamp);lamp.position.y=-34
   loops.push(t=>{root.rotation.z=.052*Math.sin(2*t+at[0]);lamp.intensity=420+7*Math.sin(t*11)})
  }else throw Error('Unknown set component '+kind)
  art.root.add(landmark(root,layer,name))
 }
 return t=>loops.forEach(update=>update(t))
}