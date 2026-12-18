import assert from 'node:assert/strict'
import * as T from '../pilot/vendor/three.module.js'
import {createGrip,challengeOffset,shoulderFromCard} from '../lib/grip3d.js'
import {cast,skeleton,performance as pose} from '../lib/ensemble.js'
const V=(...xyz)=>new T.Vector3(...xyz)
const scene=new T.Scene(),pot=new T.Group(),camera=new T.PerspectiveCamera(42,9/16,.01,20)
scene.add(pot)
const card=new T.Mesh(new T.PlaneGeometry(1.875,1.875))
card.position.y=.828125;scene.add(card)
const radius=.021
let n=0,worst=0,finger=0
for(const side of [-1,1]){
 const rig=createGrip(T,scene,{side:-side,radius})
 const socket=new T.Mesh(new T.CylinderGeometry(radius,radius,.17,40))
 socket.position.x=side*.31;pot.add(socket)
 for(const p of cast){
  const shoulder=shoulderFromCard(T,card,skeleton(p.id,{bend:.12}),side===1?1:0,{origin:[600,1130],pixels:6.4,size:[1200,1200]})
  for(let i=0;i<48;i++){
   const phase=i*Math.PI/24
   pot.position.set(0,shoulder.y-.15+.055*Math.cos(phase),.32+.04*Math.sin(phase)-Math.max(0,1-p.width)*.16)
   pot.rotation.set(.06*Math.cos(phase),.28*Math.sin(phase),.19*Math.cos(phase))
   camera.position.set(Math.sin(phase),1.2,2.2);camera.lookAt(0,.75,.25);camera.updateMatrixWorld()
   const opts={socket,shoulder,pole:V(side*.7,-1,0)}
   const hit=rig.solve(opts),e=rig.evidence(p.id,hit,camera,1080,1920)
   assert(hit.locked,p.id+' frame '+i+' missed by '+hit.gap)
   assert(Math.abs(hit.elbow.distanceTo(shoulder)-.29)<1e-7)
   assert(Math.abs(hit.elbow.distanceTo(hit.end)-.265)<1e-7)
   worst=Math.max(worst,e.px);finger=Math.max(finger,...hit.tips);n++
   if(i===0){
    const fault=rig.solve({...opts,offset:challengeOffset(T,socket,camera,12,1080)})
    assert(!fault.locked&&Math.abs(rig.evidence(p.id,fault,camera,1080,1920).px-12)<1e-6)
    assert(!rig.solve({...opts,close:.5}).locked)
    assert(!rig.solve({...opts,offset:V(0,0,.012)}).locked)
    assert(!rig.solve({...opts,shoulder:V(3,3,3)}).locked)
   }
  }
 }
 rig.dispose()
}
let air=0
for(const p of cast)for(const a of ['Lift','Catch','Run']){
 for(let i=0;i<100;i++){
  const u=i/100,v=pose(p.id,a,u*(a==='Run'?1/1.73:2.35)/p.tempo)
  if(a==='Run'){if(v.lift.every(x=>x>0))air++;continue}
  if(v.hands[0]!=='grip')continue
  const arms=skeleton(p.id,v).arms
  for(let j=0;j<2;j++)assert(Math.hypot(arms[j].end[0]-v.load[0]-(2*j-1)*(a==='Lift'?16:13),arms[j].end[1]-v.load[1])<.001)
 }
}
assert(air>0&&worst<.001&&finger<.002)
console.log({contacts:n,pixelError:worst,tipGapMM:finger*1000,airborne:air})
