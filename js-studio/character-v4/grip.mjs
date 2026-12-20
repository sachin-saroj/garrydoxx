import * as T from './three.module.js'
import {solve,ease} from './actor.mjs'
export function makeLetterGrip(scene,camera,env,stats){
const letter=env.tex(588,396,c=>{
 c.fillStyle='#fffadf';c.fillRect(0,0,588,396)
 for(let i=0;i<24;i++){c.fillStyle=i%2?'#bc2b20':'#2361a5';for(let y of [7,369])c.fillRect(5+i*24,y,17,19)}
 c.textAlign='center';c.fillStyle='#a51a1a';c.font='bold 86px Arial';c.fillText('EXPRESS',294,206,422)
 c.fillStyle='#9d6e45';c.fillRect(192,260,204,7);c.fillRect(224,291,140,7);c.strokeStyle='#372335';c.lineWidth=13;c.strokeRect(0,0,588,396)
})
letter.side=T.DoubleSide;letter.emissive.setHex(0x524832)
const paper=env.mesh(new T.PlaneGeometry(98,66,1,66),letter,0,0,0)
const ink=new T.MeshBasicMaterial({color:0x251d29,side:T.BackSide})
const fingers=[-1,1].map(i=>{
 const hand=new T.Group();scene.add(hand)
 for(let j=0;j<3;j++)env.orb(-i*4,j*5-5,-3.2,9,3.3,3.2,0xffeac6,hand)
 env.orb(i*2,0,-6,9,10,5,0xfce0be,hand)
 env.orb(i*4,0,0,5,8,6,0xffdfb2,hand)
 env.orb(-i*4,0,3.5,9,4.8,3.5,0xffefd7,hand).rotation.z=.39*i
 for(let finger of [...hand.children]){
  finger.material=new T.MeshBasicMaterial({color:0xffefdb})
  const edge=new T.Mesh(finger.geometry,ink)
  edge.scale.set(1+1.35/finger.scale.x,1+1.35/finger.scale.y,1+1.35/finger.scale.z)
  finger.add(edge)
 }
 return hand
})
function hold(P){
 const {t,rot,size}=P
 const bagOpen=ease((t-5.12)/.8),post=ease((t-11.42)/.48)
 paper.visible=P.propVisible&&t<12.38
 paper.position.set(P.env.x,748-P.env.y,12+3*P.speed)
 paper.rotation.set(.05*P.read,-.23*P.speed+.085*P.read,-rot,'ZXY')
 paper.scale.setScalar(size)
 paper.updateMatrixWorld(true)
 const pos=paper.geometry.attributes.position,uv=paper.geometry.attributes.uv
 const bottom=748-P.env.y-322
 for(let j=0;j<pos.count;j++){
 let y=66*(uv.getY(j)-.5),z=0
 if(bagOpen<1)y=Math.max(y,(P.env.y-P.bag.y+24)/size-32*bagOpen)
 if(post===1&&y < -bottom){z=y+bottom;y=-bottom}
 pos.setXYZ(j,(uv.getX(j)-.5)*98,y,z)
 }
 pos.needsUpdate=true
 for(let j=0;j<2;j++){
 const a=P.arms[j],g=fingers[j],u=ease((a.pinch-.55)/.32)
 g.visible=paper.visible&&u>.01
 if(!g.visible)continue
 const local=new T.Vector3(a.i*47,-8-(a.i<0?6*ease((t-7.98)/.58)-22*ease((t-11.5)/.67):0),0)
 if(t>12.13)local.y=Math.max(local.y,-bottom+6)
 const at=paper.localToWorld(local)
 // Two equal segments. Project pole onto the circle of feasible elbow positions.
 const base=new T.Vector3(a.a.x,748-a.a.y,0),axis=at.clone().sub(base)
 const reach=axis.length();axis.normalize()
 const pole=new T.Vector3(a.i*.64,-1.52,2.65-2.46*P.post)
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 const elbow=base.clone().lerp(at,.5).addScaledVector(pole,Math.sqrt(Math.max(0,70.5*70.5-reach*reach*.25)))
 const project=q=>q.clone().sub(camera.position).multiplyScalar(camera.position.z/(camera.position.z-q.z)).add(camera.position)
 const joint=project(elbow)
 if(u>.01){
 const prev=solve(a.a,a.p,71,70,-a.i)
 a.elbow={x:prev.x+(joint.x-prev.x)*u,y:prev.y+(748-joint.y-prev.y)*u}
 }
 if(a.pinch===1)stats.reach=Math.max(stats.reach,reach)

 g.position.copy(at);g.quaternion.copy(paper.quaternion);g.scale.setScalar(size*u)
 // Back-project the moving 3D contact to the puppet drawing plane.
 const k=camera.position.z/(camera.position.z-at.z)
 a.p.x+=u*(camera.position.x+(at.x-camera.position.x)*k-a.p.x)
 a.p.y+=u*(748-camera.position.y-(at.y-camera.position.y)*k-a.p.y)
 if(a.pinch===1){
  stats.contacts++
  const wrist=new T.Vector3(a.p.x,748-a.p.y,0).project(camera),touch=at.clone().project(camera)
  stats.drift=Math.max(stats.drift,Math.hypot((touch.x-wrist.x)*540,(touch.y-wrist.y)*960))
 }
 }
}
return hold
}
