import * as T from '../pilot/vendor/three.module.js'
import {handoff,performanceTrace,gripPhase} from '../lib/performance.js'
import assert from 'node:assert/strict'
const cam=new T.PerspectiveCamera(45,9/16,.01,20)
cam.position.z=4
const node=new T.Mesh(new T.BoxGeometry(.3,.2,.02))
for(let f=0;f<=30;f++){
 const state=handoff(node,...[-.4,0,.4].map(x=>new T.Vector3(x,0,0)),f,[0,12,15,30])
 const prop=performanceTrace(T,cam,{}, {note:node}).props.note
 assert(prop.box[0]>0&&prop.box[2]<1)
 assert.equal(state.giver,f<=15)
 assert.equal(state.receiver,f>=12)
 const g=gripPhase(f,[0,12,15,30])
 assert.equal(g.close===1,f>=12&&f<=15)
}
node.visible=false
assert.throws(()=>performanceTrace(T,cam,{}, {note:node}))
console.log('31 handoff frames + hidden object check passed')
