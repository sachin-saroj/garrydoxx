import {armSkin} from './gesture.js'
import {graspSurface} from './surface.js'
// Metres. Socket origin is the centre of a straight cylindrical handle, local +Y along its axis.
// Inject the episode's Three namespace so all geometry uses the same renderer.
export function createGrip(T, scene, {side=1,radius=.021,upper=.29,lower=.265,sleeve=0x157978,handColor=0x24182a,profile='round'}={}){
 if(![1,-1].includes(side)||radius<.012||radius>.032||!(upper>0&&lower>0))throw Error('Invalid arm dimensions')
 if(!['round','wrap','pinch'].includes(profile))throw Error('Unknown grip profile')
 let surface,key,previousGeometry
 const V=(...a)=>new T.Vector3(...a),arm=new T.Group(),hand=new T.Group()
 scene.add(arm);arm.add(hand)
 const material=color=>new T.MeshStandardMaterial({color,roughness:.68})
 const ink=material(0x21182a),leather=material(handColor),trim=material(0xffbe57),cloth=material(sleeve)
 const ball=new T.SphereGeometry(1,20,14),rod=new T.CylinderGeometry(1,1,1,16)
 function mesh(group,geo,mat){
  const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;group.add(m);return m
 }
 function oval(x,y,z,w,h,d,mat){
  const m=mesh(hand,ball,mat);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const axis=V(0,1,0)
 function align(m,a,b,r){
  const diff=b.clone().sub(a)
  m.position.lerpVectors(a,b,.5);m.scale.set(r,diff.length(),r)
  m.quaternion.setFromUnitVectors(axis,diff.normalize())
 }
 const elbowBall=mesh(arm,ball,ink);elbowBall.scale.setScalar(.014)
 const cap=mesh(arm,ball,cloth);cap.scale.setScalar(.024)
 const links=[ink,ink,cloth,trim,trim].map(m=>mesh(arm,rod,m))
 const skin=armSkin(T,arm,ink)
 links[0].visible=links[1].visible=elbowBall.visible=false
 const fine=profile==='round'&&radius<=.015
 const wrist=V(-side*(radius+(fine?.031:.042)),0,0)
 const pad1=oval(-side*(radius+(fine?.014:.019)),0,0,.018,.038,.029,leather)
 const pad2=oval(-side*(radius+(fine?.015:.021)),.014,-.014,.017,.023,.019,leather)
 const heel=oval(wrist.x,0,0,.016,.017,.016,leather)
 if(fine){pad1.scale.set(.014,.026,.018);pad2.scale.set(.013,.016,.013);heel.scale.setScalar(.012)}
 const digits=[]
 for(let i=0;i<5;i++){
  const thumb=i===4,r=[.0086,.0088,.0081,.0071,.010][i]*(fine?.74:1)
  const nodes=Array.from({length:12},()=>oval(0,0,0,r,r,r,leather))
  const rods=nodes.slice(1).map(()=>mesh(hand,rod,leather))
  digits.push({r,nodes,rods})
 }
 function curl(amount){
  digits.forEach(({r,nodes,rods},i)=>{
   const thumb=i===4
   // Sequential closing with a shorter little finger and an opposing thumb.
   const lag=[.08,.035,.02,0,.14][i]
   const t=Math.max(0,(amount-lag)/(1-lag)),k=t*t*(3-2*t)
   const sweep=[2.89,3.04,2.79,2.42,2.15][i]
   nodes.forEach((node,j)=>{
    const u=j/(nodes.length-1),a=(thumb?-1:1)*u*sweep*k
    const radial=radius+r+.00072+(1-k)*.025*u
    node.position.set(-side*Math.cos(a)*radial,(fine?.74:1)*(thumb?.029-u*.019:.026-i*.0175+(1-k)*(.009-i*.006)*u),Math.sin(a)*radial+(thumb?-1:1)*u*(1-k)*[.069,.074,.068,.055,.052][i])
    if(surface){
     const goal=surface.finger(i,u,r)
     node.position.copy(goal).addScaledVector(V(-side*.02,0,(thumb?-.045:.045)*(profile==='pinch'?-1:1)),u*(1-k))
    }
    if(j)align(rods[j-1],nodes[j-1].position,node.position,r)
   })
  })
 }
 const centre=new T.Object3D();hand.add(centre)
 function solve({shoulder,socket,pole=V(0,-1,0),close=1,offset=V(),origin=V()}){
  if(close<0||close>1||!Number.isFinite(close))throw Error('Bad finger closure')
  const shape=socket.geometry?.parameters
  if(profile==='round'&&(!shape||shape.radiusTop!==radius||shape.radiusBottom!==radius||shape.height<.09||origin.lengthSq()>0))
   throw Error('Use a matching cylindrical handle mesh, at least 90 mm tall')
  socket.updateWorldMatrix(true,false)
  if(socket.getWorldScale(V()).distanceTo(V(1,1,1))>1e-5)throw Error('Socket needs unit world scale')
  if(profile!=='round'){
   const next=[...origin.toArray(),socket.geometry.attributes.position.version,socket.geometry.index?.version].join('/')
   if(key!==next||previousGeometry!==socket.geometry){
    surface=graspSurface(T,socket,side,profile,origin.clone())
    key=next;previousGeometry=socket.geometry
   }
   const x=surface.span
   pad1.position.x=-side*(x+.019);pad2.position.x=-side*(x+.021)
   wrist.x=heel.position.x=-side*(x+.042)
  }
  const target=socket.localToWorld(origin.clone()),q=socket.getWorldQuaternion(new T.Quaternion())
  // Rotate the whole grasp around the handle axis, without changing the contact centre.
  const incoming=target.clone().sub(shoulder).applyQuaternion(q.clone().invert())
  const twist=surface?0:T.MathUtils.clamp(Math.atan2(-side*incoming.z,Math.max(.08,side*incoming.x)),-.50,.50)
  const orient=angle=>q.clone().multiply(new T.Quaternion().setFromAxisAngle(axis,angle))
  const spin=orient(twist)
  const delta=wrist.clone().applyQuaternion(spin)
  const dir=target.clone().add(delta).add(offset).sub(shoulder)
  const dist=dir.length()
  if(!(dist>1e-6))throw Error('Grip at shoulder')
  dir.normalize()
  const d=T.MathUtils.clamp(dist,Math.abs(upper-lower)+.0001,upper+lower-.0001)
  const along=(d*d+upper*upper-lower*lower)/(2*d)
  const normal=pole.clone().addScaledVector(dir,-pole.dot(dir))
  if(normal.lengthSq()<1e-9)throw Error('Choose a bend pole away from arm axis')
  const elbow=shoulder.clone().addScaledVector(dir,along).addScaledVector(normal.normalize(),Math.sqrt(Math.max(0,upper*upper-along*along)))
  const end=shoulder.clone().addScaledVector(dir,d)
  cap.position.copy(shoulder)
  elbowBall.position.copy(elbow)
  skin.update(shoulder,elbow,end)
  const cuff=shoulder.clone().lerp(elbow,.43)
  align(links[2],shoulder,cuff,.024)
  align(links[3],cuff,cuff.clone().lerp(elbow,.065),.025)
  align(links[4],end.clone().lerp(elbow,.089),end.clone().lerp(elbow,.046),.015)
  hand.position.copy(end).sub(delta);hand.quaternion.copy(spin);curl(close)
  arm.updateWorldMatrix(true,true)
  const actual=centre.getWorldPosition(V())
  let penetration=0
  const tips=digits.map(({nodes,r})=>{
   if(surface){
    let gap,prev
    for(const n of nodes){
     const pt=socket.worldToLocal(n.getWorldPosition(V())).sub(origin)
     gap=surface.closest(pt).distance-r
     penetration=Math.max(penetration,-gap)
     if(prev)penetration=Math.max(penetration,r-surface.closest(prev.lerp(pt,.5)).distance)
     prev=pt
    }
    return gap
   }
   const pos=socket.worldToLocal(nodes.at(-1).getWorldPosition(V()))
   return Math.hypot(Math.hypot(pos.x,pos.z)-radius-r,Math.max(0,Math.abs(pos.y)+r-shape.height/2))
  })
  const gap=actual.distanceTo(target)
  return {actual,target,elbow,end,tips,gap,twist,penetration,locked:penetration<=.002&&close===1&&gap<=.002&&tips.every(x=>Math.abs(x)<=.002)}
 }
 function evidence(id,solution,camera,width,height){
  const screen=v=>{const p=v.clone().project(camera);return [(1+p.x)*width/2,(1-p.y)*height/2]}
  const a=screen(solution.actual),b=screen(solution.target)
  return {id,elbow:solution.elbow.toArray(),wrist:solution.end.toArray(),hand:solution.actual.toArray(),anchor:solution.target.toArray(),screen:a,goal:b,px:Math.hypot(a[0]-b[0],a[1]-b[1]),tipGaps:solution.tips,profile,penetration:solution.penetration,locked:solution.locked}
 }
 function dispose(){
  scene.remove(arm);skin.mesh.geometry.dispose()
  for(const item of [ink,cloth,leather,trim,ball,rod])item.dispose()
 }
 return {arm,hand,solve,evidence,dispose}
}

// A real wrist displacement for capture.js negative controls, preserving projected depth.
export function challengeOffset(T,socket,camera,pixels,width,origin=new T.Vector3()){
 if(!(width>0))throw Error('Need actual output width')
 camera.updateMatrixWorld()
 const anchor=socket.localToWorld(origin.clone())
 const screen=anchor.clone().project(camera)
 screen.x+=2*pixels/width
 return screen.unproject(camera).sub(anchor)
}

// Convert a rendered Ensemble shoulder into metres, including a card's parent transforms.
// origin = canvas coordinates of the planted root. pixels = canvas pixels per rig unit.
export function shoulderFromCard(T,card,body,index,{origin,pixels,size,turn=1}){
 const [x,y]=body.arms[index].start
 const [width,height]=size
 const {width:w,height:h}=card.geometry.parameters
 return card.localToWorld(new T.Vector3(((origin[0]+x*turn*pixels)/width-.5)*w,
  (.5-(origin[1]+y*pixels)/height)*h,0))
}
