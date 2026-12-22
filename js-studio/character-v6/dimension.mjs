import * as T from './three.module.js'
import {plantStep} from './direction.mjs'
import {dress} from './wardrobe.mjs'
import {act,cast} from './acting.mjs'
import {drawHumanHead} from './cast/ink2-cast.js'
import {drawCostumeTorso} from './cast/costumes.js'
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0),ink=0x20172b,skin=0xfffaf3
const ball=new T.SphereGeometry(1,32,22),rod=new T.CylinderGeometry(1,1,1,14)
// Band the diffuse response but keep the original texture, ink silhouette and cast shadows.
const inkBands=new T.DataTexture(new Uint8Array([96,173,233,255]),4,1,T.RedFormat)
inkBands.minFilter=inkBands.magFilter=T.NearestFilter
inkBands.needsUpdate=true
const line=new T.MeshBasicMaterial({color:ink,side:T.BackSide})
function solid(g,geo,col,border=0){
 const m=new T.Mesh(geo,col.isMaterial?col:new T.MeshToonMaterial({color:col,gradientMap:inkBands}))
 // Keep painted albedo readable under strong practical lights. The stage still drives the shadow band.
 if(m.material.isMeshToonMaterial){
  const mat=m.material,paint=mat.onBeforeCompile,tex=!!mat.map
  mat.customProgramCacheKey=()=>tex?'paper-print':'paper-solid'
  mat.onBeforeCompile=(shader,renderer)=>{
   paint.call(mat,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 paper=diffuseColor.rgb;
   float inkLightRatio=dot(outgoingLight,vec3(.299,.587,.114))/max(.005,dot(paper,vec3(.299,.587,.114)));
   float printBand=smoothstep(.58,.68,inkLightRatio);
   vec3 pigment=paper*mix(vec3(.69,.76,.93),vec3(1.04,1.02,1.),printBand);
   outgoingLight=mix(pigment,min(outgoingLight,paper*1.28),.11);
   #include <opaque_fragment>
   `)
  }
 }
 m.castShadow=m.receiveShadow=true;g.add(m)
 if(border){const edge=new T.Mesh(geo,line);edge.scale.setScalar(1+border);m.add(edge)}
 return m
}
function oval(g,c,x,y,z,b=.05){
 const m=solid(g,ball,c,b);m.scale.set(x,y,z);return m
}
function link(g,c,r,b=.1){
 const m=solid(g,rod,c,b),joint=oval(g,c,r,r,r,b)
 return (a,end)=>{
 const dir=end.clone().sub(a);m.position.lerpVectors(a,end,.5);m.scale.set(r,dir.length(),r)
 m.quaternion.setFromUnitVectors(up,dir.normalize());joint.position.copy(end)
 }
}
function surface(g,head,base){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const geo=head?new T.SphereGeometry(1,64,48):new T.LatheGeometry([[0,-.99],[.78,-.97],[1,-.7],[.97,-.3],[.81,.7],[.7,.94],[.36,1],[0,1]].map(p=>new T.Vector2(...p)),48)
 const {position:p,uv}=geo.attributes
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 uv.setXY(i, .5+x*(head?.371:.435),head?.5+y*.37:.5+y*.32)
 }
 const mat=new T.MeshToonMaterial({map,gradientMap:inkBands})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying float depthLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndepthLocal=position.z;')
 s.fragmentShader='varying float depthLocal;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(texture2D(map,vec2(.001,.5)).rgb,diffuseColor.rgb,smoothstep(-.055,.055,depthLocal));')
 }
 const obj=solid(g,geo,mat,head?.055:.059)
 return {obj,paint(fn){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=base;ctx.fillRect(0,0,512,512)
 ctx.translate(256,256);ctx.scale(6.4,6.4);fn(ctx);map.needsUpdate=true
 }}
}
// Fixed-length chain with a stable bend plane. Return actual endpoint, even on a miss.
function solve(a,target,pole,l,h){
 const n=target.clone().sub(a),d=T.MathUtils.clamp(n.length(),Math.abs(l-h)+.001,l+h-.001)
 if(!n.lengthSq())n.set(0,-1,0)
 n.normalize()
 const k=(l*l-h*h+d*d)/(2*d),perp=pole.clone().addScaledVector(n,-pole.dot(n))
 if(perp.lengthSq()<1e-8)perp.crossVectors(n,Math.abs(n.x)<.9?V(1,0,0):up)
 return [a.clone().addScaledVector(n,k).addScaledVector(perp.normalize(),Math.sqrt(Math.max(0,l*l-k*k))),a.clone().addScaledVector(n,d)]
}
// Local origin is the shaft centre. Four fingers wrap from the palm behind the shaft,
// thumb opposes across the near side. Curl values can be keyed separately.
function hand(parent,side){
 const g=new T.Group();parent.add(g);g.scale.x=side
 const palm=oval(g,skin,4.25,5,2.25,.14);palm.position.set(0,0,-3.55)
 const digits=Array.from({length:5},(_,i)=>Array.from({length:i===4?3:4},()=>link(g,skin,i===4?1.47:1.12,.23)))
 return (pos,curl,roll,radius=2.5,style="shaft")=>{
 if(!Number.isFinite(radius)||radius<1.5||radius>3.5)throw Error('Author a custom grasp outside shaft radius 1.5 to 3.5')
 const cup=style==='cup'
 palm.rotation.x=cup?Math.PI*.5:0
 palm.position.set(0,cup?-2.1:0,cup?-.9:-3.55)
 const arc=radius+1.35
 g.position.copy(pos);g.rotation.z=roll
 digits.forEach((chain,i)=>{
 const grip=T.MathUtils.clamp(Array.isArray(curl)?curl[i]:curl,0,1),thumb=i===4
 const y=thumb?2.8:3.45-2.3*i
 let p=V(thumb?-2.5:2.45,y,-3)
 chain.forEach((draw,j)=>{
 if(cup){
 const u=(j+1)/chain.length
 const start=thumb?V(-3,-2,-2):V(2,-2,(i-1.5)*2.1)
 if(!j)p=start
 const end=thumb?V(-3-2.2*u, -2+4.5*u*grip,-2+4*u):V(2+5*u,-2+3.6*u*u*grip,(i-1.5)*2.1)
 draw(p,end);p=end;return
 }
 const theta=(thumb?-1:1)*(.72+(j+1)*(thumb?.76:.62))
 const closed=V(Math.sin(theta)*arc,y-(thumb?j*.85:0),-Math.cos(theta)*arc)
 const free=V(thumb?-4-j:4+.22*j,y-(j+1)*(thumb?.58:.23),-2.8+j*2.1)
 const q=free.lerp(closed,grip);draw(p,q);p=q
 })
 })
 }
}
export function inkVolume(scene,id){
 id=id.id||id
 const garry=id==='GARRY',nandu=id==='NANDU'
 const member=cast.find(a=>a.id===id)
 if(!member)throw Error('Unknown V6 actor '+id)
 const actor=nandu?{...cast.find(c=>c.id==='C025'),...member,hairColor:'#342438',facialHair:'none',glasses:'none',headShape:'round'}:member
 const costume=garry||nandu?{base:garry?'#18898b':'#ffb923',pants:'#253052',collar:'shirt',buttons:3,pocket:true,sleeve:.52,shoe:'#582d22'}:undefined
 let updateDress,width=1
 const root=new T.Group();scene.add(root)
 const ctx=document.createElement('canvas').getContext('2d')
 let design,head,body,hair,neck,limbs
 function init({spec,costSpec:c,dim:d,costumeInput}){
 width=({square_jaw:1.05,broad_elder:1.06,gaunt_angular:.9,oval:.94,capybara:1.13})[spec.headShape]||1
 head=surface(root,true,spec.hairColor);body=surface(root,false,c.base)
 body.paint(k=>{k.translate(0,18);k.scale(1.72/d.torsoW,1.14);drawCostumeTorso(k,costumeInput,{torsoW:d.torsoW})})
 updateDress=dress(spec,head.obj,body.obj,solid,oval)
 hair=oval(root,spec.hairColor,30,28,24,.04)
 hair.visible=!garry
 neck=link(root,garry?0xac6643:skin,garry?11:5)
 limbs=[-1,1].map(s=>({
 upper:link(root,ink,d.armThick*.62),fore:link(root,ink,d.armThick*.55),
 sleeve:link(root,c.base,5.1,.13),grip:hand(root,s),
 thigh:link(root,c.pants||ink,d.legThick*.71),shin:link(root,ink,d.legThick*.56),
 shoe:oval(root,c.shoe||ink,6,3.65,10,.09),sole:oval(root,ink,6.15,1.25,10.3,.02),ear:oval(root,skin,4,5.5,3,.14)
 }))
 }
 function pose(t,score={},opts={},hands={}){
 let record
 if(score.walk){
  const {initial,steps}=score.walk
  if(!Number.isFinite(initial)||!Array.isArray(steps))throw Error('Expected initial X and authored footfalls')
  const plant=plantStep(t,root.position.x,opts.turn??score.turn??1,initial,steps)
  opts={...opts,...plant}
 }
 const {joints:j,pose:p}=act(ctx,actor,t,0,0,1,score,{costume,...opts,handCommands:hands,volumeDesign:true,designProbe:a=>record=a,onDesign:x=>{design=x}})
 if(!head)init(design)
 const {spec,dim:d,blink}=design,pt=(k,z=0)=>V(j[k][0],-j[k][1],z)
 root.scale.x=p.turn
 const axis=pt('headCenter').sub(pt('neckBase')).normalize(),rot=Math.atan2(axis.x,axis.y)
 const hip=pt('neckBase').addScaledVector(axis,d.shoulderY)
 body.obj.position.copy(hip).addScaledVector(axis,16);body.obj.rotation.z=-rot
 body.obj.scale.set(20*d.torsoW,Math.abs(d.shoulderY)*.64,14*d.torsoW)
 const h=head.obj,scale=d.headScale
 h.position.copy(pt('headCenter'));h.scale.set(29.8*width,garry?25:29.2,26).multiplyScalar(scale)
 h.rotation.set((p.look?.[1]||0)*.29,(p.yaw||0)*.68,-rot*.45-(p.headTilt||0),'ZXY')
 hair.position.copy(h.position).add(V(0,3,-6).multiplyScalar(scale).applyQuaternion(h.quaternion))
 hair.quaternion.copy(h.quaternion);hair.scale.set(30*width,28.4,24).multiplyScalar(scale)
 if(garry)h.position.y-=4
 neck(pt('neckBase'),h.position)
 updateDress({...p,blink})
 if(garry)head.paint(k=>{k.fillStyle='#cd8752';k.fillRect(-40,-40,80,80)})
 else head.paint(k=>drawHumanHead(k,{...spec,headgear:spec.headgear==='pallu_hood'?spec.headgear:'none'},{expr:p.expr,lookX:p.look?.[0],lookY:p.look?.[1],blink,talk:p.talk,glasses:p.glasses}))
 const result={head:h.position.clone(),hip}
 limbs.forEach((m,i)=>{
 const s=i?1:-1,k=i?'R':'L',cmd=hands[k]||{},a=pt('sh'+k,2)
 m.ear.visible=!garry;m.ear.position.copy(h.position).add(V(s*29*width,-2,1).multiplyScalar(scale).applyQuaternion(h.quaternion))
 // A world socket survives parent transforms, mirroring and a moving prop.
 if(cmd.socket && cmd.at)throw Error('Specify a world socket or local target, never both')
 const target=cmd.socket?root.worldToLocal(cmd.socket.getWorldPosition(V())):cmd.at?V(...cmd.at):pt('hand'+k,9)
 // Keep the wrist off the shoulder singularity during free release only.
 // The palm clears the handle towards the viewer before swinging down.
 if(cmd.release!=null){
 if(cmd.locked||cmd.socket)throw Error('Release requires an unlocked hand')
 const u=T.MathUtils.clamp(cmd.release,0,1)
 target.z+=Math.sin(Math.PI*u)*14
 }
 const roll=cmd.roll??0,offset=V(-s*1,0,-4).applyAxisAngle(V(0,0,1),roll)
 const [e,w]=solve(a,target.clone().add(offset),V(...(cmd.pole||[s*.85,-1,-.55])),d.armSeg,d.armSeg*.95)
 const center=w.clone().sub(offset)
 m.upper(a,e);m.fore(e,w);m.sleeve(a,a.clone().lerp(e,.54))
 m.grip(center,cmd.curl??.14,roll,cmd.radius,cmd.style)
 const top=hip.clone().add(V(s*8*d.torsoW,0,0)),foot=pt('foot'+k,1);foot.y+=3.9
 const len=(-d.hipY+1)*.5
 const [knee,ankle]=solve(top,foot,V(s*.18,0,1),len,len)
 m.thigh(top,knee);m.shin(knee,ankle);m.shoe.position.copy(ankle);m.shoe.position.z+=2
 m.shoe.rotation.set(p.footAngles?.[i]||0,s*.41,0)
 m.sole.quaternion.copy(m.shoe.quaternion);m.sole.position.copy(m.shoe.position).add(V(0,-2.65,0).applyQuaternion(m.shoe.quaternion))
 result[k]={center,miss:center.distanceTo(target),shoulder:a,elbow:e,wrist:w,foot:ankle,slip:ankle.distanceTo(foot)}
 })
 if(globalThis.__performanceProbe){
 const xyz=v=>[v.x*p.turn,-v.y,v.z]
 const joints={headCenter:xyz(result.head),neckBase:xyz(pt('neckBase')),headTop:xyz(pt('headTop'))}
 for(const k of ['L','R']){
 const a=result[k]
 Object.assign(joints,{['sh'+k]:xyz(a.shoulder),['elbow'+k]:xyz(a.elbow),['hand'+k]:xyz(a.wrist),['foot'+k]:xyz(a.foot)})
 }
 const proof={...record,...joints,world:root.getWorldPosition(V()).toArray(),space:'volume',drawn:0}
 proof.soles=limbs.map(m=>root.localToWorld(m.sole.position.clone()).toArray())
 proof.planted=score.walk?p.lift.map(v=>v<.05):null
 proof.contacts={}
 for(const k of ['L','R']){
 const cmd=hands[k]||{}
 if(cmd.socket||cmd.locked)proof.contacts[k]={miss:result[k].miss}
 }
 ;[h,body.obj].forEach((obj,i)=>{obj.onAfterRender=(_renderer,_scene,camera)=>{
 proof.drawn|=1<<i
 if(i)return
 const screen=v=>v.project(camera).toArray()
 proof.face=screen(h.getWorldPosition(V()))
 // Project silhouette samples, independent of the face's painted texture.
 const edge=[]
 for(let j=0;j<16;j++){
 const u=j*Math.PI/8
 const offset=V(.96*Math.cos(u),.96*Math.sin(u),0).applyQuaternion(camera.quaternion)
 const size=h.getWorldScale(V())
 edge.push(screen(h.getWorldPosition(V()).addScaledVector(offset,Math.min(size.x,size.y))))
 }
 proof.headEdge=Math.max(...edge.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))
 proof.headSpan=Math.max(...edge.map(p=>p[0]))-Math.min(...edge.map(p=>p[0]))
 for(const k of Object.keys(proof.contacts)){
 const w=root.localToWorld(result[k].center.clone())
 // A centred socket can still be inside the head, muzzle or chest.
 const origin=camera.getWorldPosition(V()),dir=w.clone().sub(origin)
 const ray=new T.Raycaster(origin,dir.clone().normalize(),0,dir.length()-.01)
 proof.contacts[k].blocked=ray.intersectObjects([h,body.obj],true).some(hit=>hit.object.material.side!==T.BackSide)
 proof.contacts[k].ndc=screen(w)
 }
 }})
 globalThis.__performanceProbe(proof)
 }
 return result
 }
 return {root,pose}
}
