// Units are metres and integer frames. Focal length changes interpolate in tan(fov/2).
export function direction(T,camera,shots){
 let end=-1
 for(const shot of shots){
  if(shot.start!==end+1||!Number.isInteger(shot.end)||shot.end<=shot.start||!shot.id)throw Error('Discontinuous shot list')
  for(const k of [shot.from,shot.to])if(k.length!==7||!k.every(Number.isFinite)||k[6]<12||k[6]>85)throw Error('Expected eye xyz, aim xyz, vertical FOV')
  end=shot.end
 }
 function frame(f){
  const s=shots.find(x=>f>=x.start&&f<=x.end)
  if(!s)throw Error('No camera at '+f)
  const a=(f-s.start)/(s.end-s.start),u=a*a*(3-2*a)
  const v=s.from.map((x,i)=>x+(s.to[i]-x)*u)
  const lens=k=>Math.tan(k[6]*Math.PI/360)
  camera.position.fromArray(v)
  camera.position.x+=(s.arc||0)*Math.sin(Math.PI*u)
  camera.fov=360/Math.PI*Math.atan(lens(s.from)*(1-u)+lens(s.to)*u)
  camera.lookAt(...v.slice(3,6));camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return s.id
 }
 const ray=new T.Raycaster()
 function inspect(subjects,blockers=[],margin=.035){
  const regions=[]
  for(const {id,point,radius,kind='face'} of subjects){
   if(!id||!(radius>0)||!point?.isVector3)throw Error('Invalid subject')
   const local=point.clone().applyMatrix4(camera.matrixWorldInverse)
   const p=point.clone().project(camera),ry=radius*camera.projectionMatrix.elements[5]/(-2*local.z)
   const x=.5+p.x*.5,y=.5-p.y*.5,rx=ry/camera.aspect
   if(![x,y,rx,ry].every(Number.isFinite)||Math.abs(p.z)>1||rx<=0||Math.min(x-rx,y-ry,1-x-rx,1-y-ry)<margin)throw Error('Unsafe crop '+id+' '+[x,y,rx,ry])
   const dir=point.clone().sub(camera.position)
   ray.far=dir.length()-radius;ray.set(camera.position,dir.normalize())
   if(ray.intersectObjects(blockers,false).length)throw Error('Blocked view '+id)
   if(kind==='face')for(const r of regions)if(r.kind==='face'&&Math.hypot((x-r.x)/(rx+r.rx),(y-r.y)/(ry+r.ry))<1.03)throw Error('Faces overlap '+id)
   regions.push({id,kind,x,y,rx,ry})
  }
  if(!regions.length)throw Error('Missing story target')
  return regions
 }
 return {frame,inspect}
}
