import assert from 'node:assert/strict'
import * as T from '../pilot/vendor/three.module.js'
import {cast} from '../lib/ensemble.js'
import {garment} from '../lib/volume.js'
import {createGrip,challengeOffset} from '../lib/grip3d.js'
import {sampleProp} from './prop_samples.js'
const V=(...v)=>new T.Vector3(...v)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,9/16,.02,20)
cam.position.set(.12,.1,1.2);cam.lookAt(0,0,0);cam.updateMatrixWorld()
for(const p of cast){
 const g=garment(T,p.id),mesh=new T.Mesh(g,new T.MeshBasicMaterial())
 const size=g.boundingBox.getSize(V())
 assert(size.z>.24&&size.y>.5&&size.x>.23,p.id)
 for(const from of [V(0,.22,2),V(0,.22,-2),V(2,.22,0),V(-2,.22,0),V(0,1,0),V(0,-1,0)]){
  const ray=new T.Raycaster(from,V(0,.22,0).sub(from).normalize())
  assert(ray.intersectObject(mesh).length,p.id+' open shell '+from.toArray())
 }
 mesh.material.dispose();g.dispose()
}
let contacts=0,maxPad=0,maxInside=0
for(const type of ['Phone','Bottle','Ball','Mug','Sachet','Tool']){
 const {group,socket,profile}=sampleProp(T,type)
 scene.add(group)
 for(const side of [1,-1]){
  const rig=createGrip(T,scene,{profile,side})
  for(let j=0;j<8;j++){
   group.rotation.set(.17*Math.sin(j),.45*Math.cos(j),.24*Math.sin(j*.7))
   group.position.set(.03*Math.sin(j),.04*Math.cos(j),-.025*j/8)
   const args={shoulder:V(-side*.28,.14,-.33),socket}
   const hit=rig.solve(args)
   const e=rig.evidence(type,hit,cam,1080,1920)
   assert(hit.locked&&e.px<.001,type+' missed')
   maxPad=Math.max(maxPad,...hit.tips.map(Math.abs))
   maxInside=Math.max(maxInside,hit.penetration)
   contacts++
   if(!j){
    const shift=challengeOffset(T,socket,cam,12,1080)
    const fault=rig.solve({...args,offset:shift})
    assert(!fault.locked&&Math.abs(rig.evidence(type,fault,cam,1080,1920).px-12)<1e-5)
    assert(!rig.solve({...args,close:.5}).locked)
    assert(!rig.solve({...args,shoulder:V(3,3,3)}).locked)
    socket.scale.x=1.2
    assert.throws(()=>rig.solve(args));socket.scale.x=1
   }
  }
  rig.dispose()
 }
 scene.remove(group)
}
console.log({garments:cast.length,contacts,tipGapMM:maxPad*1000,maxSampledPenetrationMM:maxInside*1000})
