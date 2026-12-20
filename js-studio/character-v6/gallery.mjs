import * as T from './three.module.js'
import {cast} from './acting.mjs'
import {lightStage} from './stage.mjs'
import {inkVolume} from './dimension.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33, .6,1,800)
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
renderer.setSize(360,600)
scene.background=new T.Color(0xffe5bc)
const floor=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshStandardMaterial({color:0xe5b478}))
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
const stage=lightStage(scene,renderer,{radius:114,center:[0,71,0]})
stage.key.shadow.mapSize.set(1024,1024)
let actor
export const trace=[]
export function frame(i){
 if(actor){
 scene.remove(actor.root)
 actor.root.traverse(a=>{if(a.material?.map){a.material.map.dispose();a.geometry.dispose()}if(a.material?.side!==T.BackSide)a.material?.dispose()})
 }
 const member=cast[i],id=member.id
 actor=inkVolume(scene,id)
 globalThis.__gdV6=[];const actorsData=[];globalThis.__performanceProbe=a=>actorsData.push(a)
 const child=member.build==='child',s=child?.84:1
 const yaw=id==='GARRY'?.67:(i%3-1)*.32
 const expr=id==='GARRY'?'Neutral':['Neutral','Doubtful','Laugh','Irritated','Surprise'][i%5]
 const state=actor.pose(.8,{attention:[[0,[yaw,0]]]}, {expr,blink:false,feet:[-2,2],tilt:(i%3-1)*.042},
 {R:{at:i%2?[31*s,66*s,18]:[24*s,52*s,13],curl:.55,roll:.24},
 L:{at:i%2?[-24*s,50*s,11]:[-31*s,71*s,17],curl:.33,roll:-.4}})
 camera.position.set(30,98,304);camera.lookAt(0,75,0)
 renderer.render(scene,camera)
 trace.push({f:i,actors:1,v6:globalThis.__gdV6,actorsData,name:member.name,miss:Math.max(state.L.miss,state.R.miss)})
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
