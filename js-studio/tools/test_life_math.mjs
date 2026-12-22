// CPU transforms only. Never initialize a renderer, canvas, image or audio output.
import assert from 'node:assert/strict'
import * as T from './three.module.js'
import {physical} from './physical.mjs'
import {cast,stride} from './acting.mjs'
import {inkVolume} from './dimension.mjs'
import {dressSet,observe} from './lived.mjs'
const fake=new Proxy({}, {get:(_,k)=>k==='measureText'?()=>({width:12}):()=>fake})
globalThis.document={createElement:()=>({getContext:()=>fake})}
globalThis.Path2D=class {}
const beat={start:0,hit:.5,end:1.2,verb:'pull'}
const scene=new T.Scene()
let latest
globalThis.__performanceProbe=p=>{latest=p}
for(const {id} of cast){
 const a=inkVolume(scene,id)
 const pose=t=>a.pose(t,{physical:[beat]})
 pose(0)
 const before=latest.neckBase
 const hold=new T.Object3D();scene.add(hold)
 hold.position.set(24,69,12)
 const peak=a.pose(.5,{physical:[beat]},{},{R:{socket:hold,curl:1}})
 assert(Math.hypot(...before.map((v,i)=>v-latest.neckBase[i]))>3,id)
 assert(peak.R.miss<.1,id+' socket miss '+peak.R.miss)
 const mid=latest.handL
 pose(.91);pose(.5)
 assert.deepEqual(latest.handL,mid)
 assert(latest.soles.flat().every(Number.isFinite))
 scene.clear()
}
assert(cast.length>=146)
const lead=inkVolume(scene,'C048')
const rows=[]
for(let i=0;i<90;i++){
 lead.pose(i/30,{physical:[beat,{start:1.21,hit:1.65,end:2.26,verb:'recoil'},{start:2.27,hit:2.67,end:3,verb:'inspect'}]})
 rows.push({f:i,actorsData:[latest]})
}
const {writeFileSync}=await import('node:fs')
writeFileSync(new URL('./pose-proof.json',import.meta.url),JSON.stringify(rows))
const walker=inkVolume(scene,'NANDU')
walker.root.position.x=3
walker.pose(.2,{walk:{initial:0,steps:[[0,.45,0,8]]}})
assert.deepEqual(latest.planted,[false,true])
const planted=latest.soles[1]
walker.root.position.x=3.5
walker.pose(.25,{walk:{initial:0,steps:[[0,.45,0,8]]}})
assert(Math.abs(latest.soles[1][0]-planted[0])<.55)

assert.throws(()=>physical('GARRY',.1,[beat,beat]))
assert(stride(-12).lift.some(v=>v>0))
const art={root:new T.Group(),material:()=>new T.MeshStandardMaterial()}
const tick=dressSet(T,art,['reeds','pendant','workbench','awning'].map((kind,i)=>({kind,name:kind,layer:['fg','mg','mg','bg'][i],at:[0,0,-i*50]})))
const camera=new T.PerspectiveCamera(50,.56,1,800)
camera.position.z=175;camera.updateMatrixWorld()
function sample(t){
 tick(t);art.root.updateMatrixWorld(true)
 const binding=camera.userData.worldFrame={},layers={}
 art.root.traverse(o=>{
  if(!o.isMesh)return
  o.onAfterRender(null,null,camera)
  observe(T,o,camera,binding,layers)
 })
 return layers
}
const first=sample(0),last=sample(.7)
assert.equal(Object.keys(first).length,4)
assert.notDeepEqual(first['mg/pendant'].point,last['mg/pendant'].point)
assert.deepEqual(sample(0),first)
console.log(cast.length,'rigs, reach, timeline seek, reverse stride and set transforms OK')