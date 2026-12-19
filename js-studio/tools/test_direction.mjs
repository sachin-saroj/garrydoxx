import * as T from '../pilot/vendor/three.module.js'
import {direction} from '../lib/direction.js'
import assert from 'node:assert/strict'
const cam=new T.PerspectiveCamera(45,9/16,.05,60)
const d=direction(T,cam,[{id:'reveal',start:0,end:45,from:[0,1,4,0,1,0,48],to:[0,1,3,0,1,0,44],arc:.28}])
const face={id:'hero',point:new T.Vector3(0,1,0),radius:.18}
for(let f=0;f<=45;f++){
 d.frame(f)
 assert.ok(Math.abs(d.inspect([face])[0].x-.5)<1e-6)
}
assert.throws(()=>d.frame(46))
assert.throws(()=>d.inspect([face,{...face,id:'guest'}]),/overlap/)
assert.throws(()=>d.inspect([{...face,point:new T.Vector3(1,1,0)}]),/crop/)
const wall=new T.Mesh(new T.BoxGeometry(1,1,.1),new T.MeshBasicMaterial())
wall.position.set(0,1,1);wall.updateMatrixWorld()
assert.throws(()=>d.inspect([face],[wall]),/Blocked/)
console.log('46 camera frames, timing, overlap, edge and occlusion controls passed')
