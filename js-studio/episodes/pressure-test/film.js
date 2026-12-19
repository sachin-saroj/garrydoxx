import * as T from './vendor/three.module.js'
import {renderer,room,grade,stage,scene,camera,blockers} from './market.js'
import {c,createGrip,createActor3D,challengeOffset} from './cast.js'
import {probe} from './lib/clearance.js'
const chef=createActor3D(T,scene,'GD10'),guest=createActor3D(T,scene,'GD01')
chef.root.position.set(.23,0,0);guest.root.position.set(-.59,0,-.43)
const pot=new T.Group(),lid=new T.Group()
scene.add(pot);pot.add(lid)
const {tube,ring,finish,mesh,rand}=room
const copper=finish(0xd33719,'glaze'),gold=finish(0xffac36,'metal'),dark=0x2e1d26
tube(0,0,0,.236,.192,.225,copper,pot)
ring(0,.112,0,.236,.011,gold,pot)
tube(0,.113,0,.219,.219,.005,0xffdc80,pot)
for(const y of [-.103,-.076,.065])ring(0,y,0,.214+y*.195,.005,gold,pot)
tube(0,.139,0,.09,.244,.043,copper,lid);ring(0,.12,0,.242,.008,gold,lid)
tube(0,.171,0,.022,.024,.025,dark,lid);tube(0,.198,0,.049,.055,.035,dark,lid)
const grips=[-1,1].map(side=>{
 for(const h of [-.077,.077])tube(.26*side,h,0,.017,.017,.124,gold,pot).rotation.z=Math.PI/2
 return {socket:tube(.31*side,0,0,.021,.021,.17,gold,pot),rig:createGrip(T,scene,{side:-side,sleeve:0xb83327}),side}
})
const corn=[],g=new T.IcosahedronGeometry(.028,2)
const pos=g.attributes.position
for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
 const k=1+.09*Math.sin(216*x+80*y)*Math.cos(170*z)
 pos.setXYZ(j,x*k,y*k,z*k)
}
g.computeVertexNormals()
for(let i=0;i<85;i++){
 const group=new T.Group();scene.add(group)
 for(let j=0;j<4;j++)mesh(g,j?0xffefb6:0xf3ab20,.019*Math.sin(2*j),j?.013:-.012,.021*Math.cos(j*2),group)
 corn.push({group,delay:rand()*.46,vx:(i%2?1:-1)*(.41+rand()*.64),vz:rand()*.94+.14,vy:1.74+rand()*1.93})
}
// One late kernel lands on the witness, then follows the head instead of drifting.
const last=corn.pop()
const ease=(f,a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
const visible=new Set(blockers)
export function draw(f,challenge=0){
 const t=f/30,shot=stage.frame(f),beat=(a,b)=>ease(f,a,b)
 if(shot==='burst'){
  const follow=beat(108,123)-beat(123,146)
  camera.rotation.x+=follow*.136
  camera.updateMatrixWorld()
 }
 const alert=beat(27,43)-beat(84,100),kick=beat(109,115)-beat(118,141)
 const lift=beat(32,60)-beat(94,110),look=beat(56,68)-beat(83,93)
 const tremor=(beat(0,14)-beat(32,47)+beat(72,101)-beat(108,112))
 const h=.737+.105*lift-.052*kick+.009*tremor*Math.sin(t*44)+.032*beat(170,197)
 pot.position.set(.23+.016*look,h,.36);pot.rotation.z=.038*look+.018*tremor*Math.sin(46*t)
 const u=(f-110)/30
 lid.position.y=Math.max(0,4.43*u-4.905*u*u)+.023*tremor*Math.abs(Math.sin(27*t))+.031*(beat(137,139)-beat(139,143))
 lid.rotation.z=.053*tremor*Math.sin(27*t)+.17*Math.sin(Math.PI*Math.min(1,Math.max(0,u/.903)))
 for(const a of corn){
  const s=u-a.delay
  a.group.visible=s>=0
  if(s<0)continue
  const ground=Math.sqrt(a.vy*a.vy+2*9.81*.81),land=(a.vy+ground)/9.81,q=Math.min(s,land),b=s-land
  a.group.position.set(.23+Math.sign(a.vx)*.124+a.vx*q,.84+a.vy*q-4.905*q*q+(b>0?Math.max(0,b*(1.24-4.905*b)):0),.37+a.vz*q)
  a.group.rotation.set(q*6,q*11,q*2)
  if(a.group.position.x<-.425&&a.group.position.z>.54)a.group.position.x=-.425+(-.425-a.group.position.x)*.31
 }
 const a=chef.update(t,{expr:f<30?'smug':f<99?'worried':f<151?'shocked':f<190?'relief':'uneasy',hideArms:[true,true],bend:.1+.14*kick,look:[-look,.73-1.6*(beat(109,117)-beat(128,139))],tilt:.045*look,headTilt:.12*alert-.12*kick},camera)
 const b=guest.update(t,{expr:f<89?'doubtful':f<161?'alarm':f<196?'laugh':'deadpan',turn:1,yaw:.44-.34*beat(187,207),look:[.95-1.42*beat(200,207),.38-kick-.56*beat(206,218)],headTilt:-.13*alert+.12*kick-.17*beat(205,217),bend:.1*kick+.07*Math.sin(f*.47)**2*(beat(164,171)-beat(190,196)),tilt:-.08*alert+.088*kick},camera)
 const flight=(f-117)/21
 last.group.visible=flight>=0
 const k=Math.max(0,Math.min(1,flight))
 last.group.position.lerpVectors(new T.Vector3(.125,.89,.35),b.head.clone().add(new T.Vector3(.025,.296,.075)),k)
 last.group.position.y+=4.905*.7*.7*k*(1-k)
 last.group.rotation.z=k*5
 room.animate(t)
 const width=renderer.domElement.width
 const contacts=grips.map(({rig,socket,side},i)=>{
  const hit=rig.solve({socket,shoulder:a.shoulders[i],pole:new T.Vector3(.65*side,-1,0),offset:challengeOffset(T,socket,camera,challenge,width)})
  return rig.evidence('pot'+i,hit,camera,width,renderer.domElement.height)
 })
 const hero={id:'pot',point:pot.position,radius:.19,kind:'object'}
 const targets=[hero]
 targets.push({id:'chef',point:a.head,radius:.228})
 if(shot!=='rattle')targets.push({id:'guest',point:b.head,radius:.235})
 const regions=stage.inspect(shot==='sting'?[targets[2]]:targets,blockers)
 const boxes=[chef,guest].map(actor=>new T.Box3(new T.Vector3(-.16,.01,-.13),new T.Vector3(.16,1.54,.14)).translate(actor.root.position))
 const clearance=probe(T,scene,camera,boxes,m=>visible.has(m))
 const focus=shot==='sting'?b.head:pot.position.clone().lerp(a.head,shot==='rattle'?0:.66)
 const world={id:'kitchen',...grade.render(camera,focus)}
 c.drawImage(renderer.domElement,0,0,540,960)
 return {f,shot,regions,world,...clearance,contacts,contactErrorPx:Math.max(...contacts.map(v=>v.px))}
}
