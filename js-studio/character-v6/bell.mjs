import * as T from './three.module.js'
import {shop} from './shop.mjs'
import {track,ramp} from './acting.mjs'
import {inkVolume} from './dimension.mjs'
import {cameraRail,lightStage} from './stage.mjs'
import {optics} from './cinema.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,9/16,1,1400)
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
renderer.setSize(720,1280)
shop(scene,{houseLights:false})
const lights=lightStage(scene,renderer,{time:'morning'})
lights.fill.intensity=1.17;lights.rim.intensity=3.1
const pool=new T.SpotLight(0xffad58,31000,310,.58,.88,1.74)
pool.position.set(-83,184,-41);pool.target.position.set(-35,83,-111);scene.add(pool,pool.target)
const fx=optics(renderer,720,1280)
const duo=location.search.includes('duo')
const garry=duo?inkVolume(scene,'GARRY'):null
if(garry){garry.root.position.set(-91,0,-3);garry.root.rotation.y=.32}
const actor=inkVolume(scene,duo?'NANDU':'C025'),bell=new T.Group()
scene.add(bell)
function brass(g,y,c,metalness=.35){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness,roughness:.31,side:T.DoubleSide}))
 m.position.y=y;m.castShadow=m.receiveShadow=true;bell.add(m);return m
}
const gold=0xffae34
brass(new T.CylinderGeometry(2.52,2.52,17,32),0,0x8b3223,.07)
brass(new T.SphereGeometry(3.6,24,16),9,gold)
brass(new T.LatheGeometry([[0,-6],[4,-7],[7,-9],[8,-13],[9,-17],[11,-20],[12,-21],[12,-22],[10,-22],[6,-11],[0,-9]].map(p=>new T.Vector2(...p)),48),0,gold)
for(const [y,r] of [[6,2.7],[-6,3.5],[-10,7.55],[-17,9.15],[-21,11.65]])brass(new T.TorusGeometry(r,.55,10,48),y,0xffde89).rotation.x=Math.PI/2
const clapper=brass(new T.SphereGeometry(2.7,18,12),-19,0x573222)
const shadow=document.createElement('canvas');shadow.width=shadow.height=128
const brush=shadow.getContext('2d'),fade=brush.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'#240e13ee');fade.addColorStop(.54,'#240e13b0');fade.addColorStop(1,'#240e1300')
brush.fillStyle=fade;brush.fillRect(0,0,128,128)
const contact=new T.Mesh(new T.PlaneGeometry(38,38),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}))
contact.rotation.x=-Math.PI/2;contact.position.set(30,46.55,26);scene.add(contact)
const move=cameraRail(camera,duo?[
 [0,54,97,375,-39,90,13,52,0],
 [1.65,32,110,356,-38,89,5,56,0],
 [2.72,-28,106,365,-37,92,4,56,0],
 [3.56,-97,114,345,-40,98,5,57,0],
 [4.76,-58,104,368,-36,93,4,57,0],
 [6,-4,98,368,-40,93,4,51,0]
]:[
 [0,100,88,172,26,74,23,26,0],
 [1.35,63,108,227,7,91,12,44,0],
 [2.65,-14,118,241,9,99,8,46,0],
 [3.45,-37,113,235,5,99,10,48,-4],
 [4.65,8,100,254,10,91,9,45,0],
 [6,65,116,212,5,100,8,40,0]])
const score={attention:[[0,[.45,.85]],[1.5,[.58,.75]],[2.2,[.68,.42]],[2.8,[.54,.4]],[3.2,[duo?-.95:-.28,-.16]],[3.75,[.12,.1]],[4.6,[.56,.8]],[5.5,[.34,.05]]],
 states:{expr:[[0,'Doubtful'],[1.32,'Irritated'],[2.7,'Surprise'],[3.4,'Doubtful'],[4,'Irritated'],[5.24,'Laugh']]},
 accents:[[.74,.45],[2.17,.52],[2.61,.7],[2.96,-.82],[4.1,1],[4.82,.4],[5.37,-.55]],
 tracks:{pelvisShift:[[0,-3],[.86,4],[1.6,0],[2.35,3],[3.2,-3],[4.65,4],[5.98,-1]],
 tilt:[[0,.01],[.82,.12],[1.9,-.05],[2.6,.03],[3.16,-.11],[4.65,.11],[5.78,-.04]]}}
export const trace=[]
export function frame(i){
 const t=i/30,focus=move(t),q=keys=>track(t,keys)
 const lift=q([[0,0],[1.02,0],[1.75,23],[2,21],[2.22,30],[2.42,18],[2.68,28],[2.91,19],[3.22,24],[3.9,22],[4.12,30],[4.34,17],[4.82,0]])
 const roll=q([[0,0],[1.6,.17],[2,-.18],[2.24,.49],[2.48,-.34],[2.69,.45],[2.98,-.24],[3.5,.08],[3.92,-.09],[4.14,.58],[4.38,-.23],[4.77,0]])
 const at=[30+lift*.19,68.5+lift,26-lift*.09]
 contact.material.opacity=Math.exp(-lift*.16);bell.position.fromArray(at);bell.rotation.z=roll;clapper.position.x=-roll*8
 const curl=ramp(t,.65,.93)-ramp(t,4.86,5.12)
 const reach=q([[0,[-4,-11,-13]],[.3,[-7,-7,-9]],[.67,[0,0,0]],[5,[0,0,0]],[5.62,[-6,-10,-12]]])
 const left=q([[0,[-24,54,9]],[.81,[-15,54,21]],[1.93,[-27,63,12]],[2.87,[-37,78,18]],[3.22,[-42,104,15]],[3.8,[-38,103,16]],[4.65,[-20,54,23]],[5.54,[-23,61,18]]])
 const actors=[];globalThis.__performanceProbe=a=>actors.push(a)
 const state=actor.pose(t,score,{lockWeight:true,blink:[.33,2.43,4.36,5.25].some(a=>t>=a&&t<a+.095)},
 {R:{at:at.map((x,j)=>x+reach[j]),curl,roll},L:{at:left,roll:-.69,curl:[.54,.61,.7,.73,.45]}})
 if(duo)garry.pose(t,{attention:[[0,[.09,.21]],[1.5,[.62,.28]],[2.75,[.71,.12]],[3.45,[-.48,0]],[4.4,[.63,.2]],[5.65,[-.25,0]]],
 accents:[[2.45,-.72],[2.87,-.4],[4.41,-.85]],tracks:{tilt:[[0,.07],[2.4,.09],[2.7,-.11],[3.77,-.03],[4.5,-.14],[5.8,.01]]}},
 {expr:(t>2.37&&t<3.15)||(t>4.2&&t<4.56)?'Surprise':'Neutral',blink:Math.abs(t-3.28)<.07},
 {L:{at:[-24,54,13],curl:.48},R:{at:q([[0,[24,54,14]],[2.4,[23,61,15]],[2.77,[26,84,14]],[3.52,[28,78,17]],[4.55,[29,92,17]],[5.56,[22,53,15]]]),curl:.51}})
 const project=v=>v.clone().project(camera).toArray().slice(0,2)
 bell.updateMatrixWorld()
 let edge=0
 for(let a=0;a<32;a++)for(const [r,y] of [[12,-22],[3.6,9]]){
 const point=new T.Vector3(r*Math.cos(a*.2),y,r*Math.sin(a*.2)).applyMatrix4(bell.matrixWorld)
 edge=Math.max(edge,...project(point).map(Math.abs))
 }
 trace.push({i,actors,t,edge,grip:curl===1?state.R.miss:null,feet:Math.max(state.L.slip,state.R.slip),left:state.L.miss,hand:project(state.R.center),head:project(state.head),eye:camera.position.toArray()})
 fx.sample(scene,camera,0,focus);fx.finish(false)
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
