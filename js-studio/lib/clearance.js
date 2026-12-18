// Units in metres. Use actual updated scene matrices and a list of blocking meshes.
export function probe(T,scene,camera,actors=[],include=m=>m.isMesh&&m.material?.visible!==false){
 scene.updateMatrixWorld(true);
 const eye=camera.getWorldPosition(new T.Vector3()),box=new T.Box3();
 let camHits=0,overlapHits=0,obstacles=0;
 scene.traverseVisible(m=>{
  if(!include(m))return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
  obstacles++;
  if(box.distanceToPoint(eye)<.06)camHits++;
  for(const a of actors)if(a.intersectsBox(box))overlapHits++;
 });
 if(!obstacles)throw Error('No collision geometry');
 return {camHits,overlapHits,obstacles,actors:actors.length,eye:eye.toArray()}
}
