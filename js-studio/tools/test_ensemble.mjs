import assert from 'node:assert/strict'
import {cast,member,actions,expressions,performance,skeleton,drawActor} from '../lib/ensemble.js'
import {probe} from '../lib/clearance.js'
import * as T from '../pilot/vendor/three.module.js'
assert.equal(new Set(cast.map(p=>p.id)).size,54)
assert.equal(new Set(cast.map(p=>p.role)).size,54)
assert.throws(()=>member('MISSING'))
const scene=new T.Scene(),camera=new T.PerspectiveCamera()
scene.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()))
assert.equal(probe(T,scene,camera).camHits,1)
camera.position.z=2
assert.equal(probe(T,scene,camera,[new T.Box3().setFromObject(scene)]).overlapHits,1)
assert.equal(probe(T,scene,camera).camHits,0)
let n=0,drift=0
for(const p of cast){
 for(const action of actions){
  const prev=[null,null]
  for(let f=0;f<96;f++){
   const t=f/30,v=performance(p.id,action,t),rig=skeleton(p.id,{...v,action})
   for(const link of [...rig.legs,...rig.arms])assert([...link.joint,...link.end].every(Number.isFinite))
   assert(rig.arms.every(link=>link.miss<1e-6),p.id+' '+action+' unreachable at '+f)
   if(['Walk','Run'].includes(action))for(let i=0;i<2;i++){
    const foot=rig.legs[i].end
    if(v.lift[i]<1e-7){
     if(prev[i]!=null)drift=Math.max(drift,Math.abs(foot[0]+v.x-prev[i]))
     prev[i]=foot[0]+v.x
     assert(Math.abs(foot[1]+4)<1e-5)
    }else prev[i]=null
   }
   n++
  }
 }
}
assert(drift<1e-5)
console.log({members:cast.length,expressions:Object.keys(expressions).length,actions:actions.length,poses:n,drift})
// Check measured projection and wrist continuity on the directed grasp.
let reachSamples=0,maxWristStep=0
for(const actor of cast){
 let last
 for(let i=0;i<=120;i++){
  const u=i/121
  const v=performance(actor.id,'Reach',u*2.35/actor.tempo)
  const hand=skeleton(actor.id,v).arms[1]
  if(last){
   const jump=Math.abs(hand.wristAngle-last.wristAngle)
   maxWristStep=Math.max(jump,maxWristStep)
   assert(jump<.13)
   assert(Math.hypot(...hand.projectedElbow.map((x,j)=>x-last.projectedElbow[j]))<6)
  }
  if(u>=.49&&u<=.69){
   assert(Math.hypot(hand.end[0]-65,hand.end[1]+actor.legs+34)<1e-6)
   reachSamples++
  }
  last=hand
 }
}
console.log({reachSamples,maxWristStep})
