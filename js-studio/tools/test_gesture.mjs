import * as T from '../pilot/vendor/three.module.js'
import {armSkin,reaction} from '../lib/gesture.js'
import {createGrip} from '../lib/grip3d.js'
import assert from 'node:assert/strict'
const scene=new T.Scene(),v=(...a)=>new T.Vector3(...a)
const elbow=armSkin(T,scene,new T.MeshBasicMaterial())
for(let i=0;i<=60;i++){
 const p=v(.1,0,.09),q=v(.1,-.22,.09),r=v(.1+.26*Math.sin(i/24),-.22-.26*Math.cos(i/24),.09)
 elbow.update(p,q,r)
 const {position,normal}=elbow.mesh.geometry.attributes
 for(const a of [position,normal])assert(a.array.every(Number.isFinite))
 for(const [k,x] of [[0,p],[120,r]]){
   const mean=v()
   for(let j=0;j<10;j++)mean.add(v().fromBufferAttribute(position,k+j))
   assert(mean.divideScalar(10).distanceTo(x)<1e-6)
 }
}
for(const side of [-1,1])for(const radius of [.012,.013,.014,.015,.021]){
 const rig=createGrip(T,scene,{radius,side}),socket=new T.Mesh(new T.CylinderGeometry(radius,radius,.15))
 for(let i=0;i<60;i++){
  socket.position.set(.25*side,.08,.24+.046*Math.cos(i*.11))
  socket.rotation.z=.3*Math.sin(i*.1)
  const result=rig.solve({shoulder:v(0,.12,0),socket,pole:v(.5*side,-1,0)})
  assert(result.locked && result.gap<.002)
  assert(Math.abs(result.end.distanceTo(result.elbow)-.265)<1e-5)
 }
 rig.dispose()
}
assert(reaction(2,0).gaze>0 && reaction(2,0).hip===0)
assert(reaction(13,0).hip>0 && reaction(32,0).hip===0)
console.log('61 continuous skins, 600 grips, 2 timing checks passed')

