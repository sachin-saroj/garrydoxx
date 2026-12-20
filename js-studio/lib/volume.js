import {armSkin} from './gesture.js'
// Three body, illustrated head. Local Y is up, Z is forward, dimensions in metres.
import {member,coat,drawActor,skeleton,performance as act} from './ensemble.js'
export function garment(T,id){
 const p=member(id),long=/^(sari|ikat|dance|kurta|law|shawl)$/.test(p.cut)
 const stout=p.width>1.1,slim=/^(jersey|track|school|pilot|rail)$/.test(p.cut)
 const hem=long?-.06:0
 const rings=[[hem-.012,.124,.083],[hem,.185,.132],[.035,slim?.174:.206,.142],
  [.15,stout?.218:slim?.162:.194,.145],[.31,.174,.132],[.41,.16,.125],
  [.46,.155,.106],[.488,.135,.098],[.515,.092,.078],[.532,.067,.065]]
 const pos=[],uv=[],idx=[],N=48
 for(let j=0;j<rings.length;j++){
  const [y,w,d]=rings[j]
  for(let i=0;i<=N;i++){
   const a=(i/N-.5)*2*Math.PI
   pos.push((i%24===0?0:Math.sin(a))*w*p.width,y,(i%24===12?0:Math.cos(a))*d*(.73+.27*p.width))
   uv.push(i/N,(y+.08)/.64)
   const k=j*(N+1)+i
   if(i<N&&j>0)idx.push(k-N-1,k-N,k,k,k-N,k+1)
  }
 }
 for(const j of [0,rings.length-1]){
  const centre=pos.length/3
  pos.push(0,rings[j][0],0);uv.push(.5,j?1:0)
  for(let i=0;i<N;i++){
   const k=j*(N+1)+i
   if(j)idx.push(centre,k,k+1);else idx.push(centre,k+1,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox()
 return g
}
function canvasTexture(T,w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace
 const c=el.getContext('2d');c.lineCap=c.lineJoin='round'
 return [tex,c]
}
export function createActor3D(T,scene,id,style={}){
 const p=member(id),root=new T.Group(),chest=new T.Group()
 root.add(chest);scene.add(root)
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const mats=new Map(),textures=[],geos=new Set()
 const sphere=new T.SphereGeometry(1,20,14),cyl=new T.CylinderGeometry(1,1,1,14)
 function mesh(parent,geo,color){
  geos.add(geo)
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial(color.isTexture?{map:color,roughness:.9}:{color}))
  const m=new T.Mesh(geo,mats.get(color));m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 const ink=0x241928
 const [fabric,c]=canvasTexture(T,1024,512)
 textures.push(fabric);c.fillStyle=p.cloth;c.fillRect(0,0,1024,512)
 c.fillStyle='#25182c36';c.fillRect(0,458,1024,11)
 c.fillStyle=p.accent;c.fillRect(0,450,1024,5);c.fillRect(0,37,1024,10)
 for(const x of [114,910]){
  c.fillStyle='#280e2830';c.fillRect(x,14,5,480)
  for(let y=64;y<445;y+=14){c.fillStyle='#fff7db66';c.fillRect(x+7,y,2,7)}
 }
 c.save();c.translate(512,448);c.scale(10.6,8);coat(c,p);c.restore()
 style.fabric?.(c,p)
 const torso=mesh(chest,garment(T,id),fabric)
 const [faceTex,ctx]=canvasTexture(T,640,640);textures.push(faceTex)
 const head=new T.Sprite(new T.SpriteMaterial({map:faceTex,alphaTest:.25}))
 head.scale.set(.96,.96,1);chest.add(head);head.position.y=.73
 const limbs=[-1,1].map(side=>{
  const socket=new T.Object3D();chest.add(socket)
  // A fitted sleeve head stays on the garment when IK replaces the resting arm.
  const yoke=mesh(socket,sphere,p.cloth)
  yoke.position.x=-side*.026*p.width
  yoke.scale.set(.052*p.width,.031,.033)
  const leg=[mesh(root,cyl,ink),mesh(root,cyl,ink)],shoe=mesh(root,sphere,ink)
  const sole=mesh(root,sphere,p.accent),toeCap=mesh(root,sphere,/jersey|school|track/.test(p.cut)?0xfff6e8:0x543638)
  const arm=[mesh(root,cyl,ink),mesh(root,cyl,ink),mesh(root,cyl,p.cloth)]
  const skin=armSkin(T,root,arm[0].material)
  geos.add(skin.mesh.geometry)
  const palm=mesh(root,sphere,style.ink??ink)
  const fingers=Array.from({length:5},()=>mesh(root,sphere,style.ink??ink))
  return {socket,leg,shoe,sole,toeCap,arm,skin,palm,side,fingers}
 })
 function segment(obj,a,b,r){
  obj.position.lerpVectors(a,b,.5);obj.scale.set(r,a.distanceTo(b)+.007,r)
  obj.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 function update(t,opts={},camera){
  const v=opts.action?{...act(p.id,opts.action,t),...opts}:opts
  const body=skeleton(p.id,v)
  const local=pt=>V(pt[0]*.01,-pt[1]*.01,0)
  chest.position.copy(local(body.hip))
  chest.rotation.set(v.pitch??0,v.twist??0,body.angle,'ZXY')
  root.updateWorldMatrix(true,true)
  const shoulders=limbs.map(({socket,leg,shoe,sole,toeCap,arm,skin,palm,side,fingers},i)=>{
   const L=body.legs[i],A=body.arms[i]
   const base=local(L.start),knee=local(L.joint),toe=local(L.end)
   knee.x=(base.x+toe.x)*.5+side*.016
   knee.z=Math.min(1,.24+(v.bend||0)*1.4+(v.lift?.[i]||0)/14)*Math.sqrt(Math.max(0,base.distanceToSquared(local(L.joint))-base.distanceToSquared(knee)))
   segment(leg[0],base,knee,.014);segment(leg[1],knee,toe,.013)
   shoe.position.copy(toe);shoe.position.z+=.024;shoe.scale.set(.039,.04,.076)
   shoe.rotation.x=v.angles?.[i]||0
   shoe.scale.set(.047,.038,.083)
   for(const m of [sole,toeCap]){
    m.position.copy(shoe.position).add(V(0,m===sole?-.028:.016,.01).applyQuaternion(shoe.quaternion))
    m.scale.set(.046,m===sole?.012:.026,.077);m.quaternion.copy(shoe.quaternion)
   }
   const rest=local(A.start).sub(chest.position).applyAxisAngle(V(0,0,1),-body.angle)
   socket.position.set(side*.149*p.width,rest.y,.022)
   if(!v.sideProfile)socket.position.x+=rest.x-side*.14*p.width
   const shoulder=socket.getWorldPosition(V())
   const start=root.worldToLocal(shoulder.clone())
   const elbow=local(A.projectedElbow),hand=local(A.end)
   elbow.z=.098;hand.z=v.handDepth?.[i]??.135
   arm[0].visible=arm[1].visible=false
   skin.update(start,elbow,hand)
   segment(arm[2],start,start.clone().lerp(elbow,.43),.024)
   const axis=hand.clone().sub(elbow).normalize()
   const q=new T.Quaternion().setFromUnitVectors(V(0,-1,0),axis)
   palm.position.copy(hand);palm.scale.set(.027,.032,.023);palm.quaternion.copy(q)
   fingers.forEach((finger,j)=>{
    finger.position.copy(hand).add(V(j===4?-side*.022:(j-1.5)*.012,j===4?-.004:-.021,.008).applyQuaternion(q))
    finger.scale.set(.0078,.013+(j===1?.004:0),.009)
    finger.quaternion.copy(q);finger.rotateZ(j===4?-side*.61:.06)
   })
   for(const m of [arm[2],skin.mesh,palm,...fingers])m.visible=!v.hideArms?.[i]
   return shoulder
  })
  head.position.y=.756
  const eye=camera?chest.worldToLocal(camera.getWorldPosition(V())):V(0,0,2)
  const view=Math.atan2(-eye.x,eye.z)
  ctx.save();ctx.clearRect(0,0,640,640);ctx.translate(320,320);ctx.scale(640/.96/100,640/.96/100)
  const turn=v.turn??(view<0?-1:1)
  if(style.portrait)style.portrait(ctx,p,t,v,view)
  else {
  const centre=body.at(0,-73);ctx.translate(-turn*centre[0],-centre[1])
  drawActor(ctx,p.id,t,{...v,turn,yaw:v.yaw??Math.min(1,Math.abs(view)/1.55),headOnly:true})
  }
  ctx.restore();faceTex.needsUpdate=true
  return {shoulders,body,soles:limbs.map(({sole})=>sole.getWorldPosition(V())),head:head.getWorldPosition(V())}
 }
 function dispose(){
  scene.remove(root);head.material.dispose()
  for(const item of [...textures,...geos,...mats.values()])item.dispose()
 }
 return {root,chest,torso,head,update,dispose}
}
