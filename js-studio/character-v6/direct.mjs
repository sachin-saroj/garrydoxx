import {sequence,extras,atmosphere} from './direction.mjs'
export {performance,sequence,extras,atmosphere,blendTarget,plantStep,flight,impact} from './direction.mjs'
import * as T from './three.module.js'
import {artDepartment} from './art.mjs'
import {inkVolume} from './dimension.mjs'
import {track,ramp} from './acting.mjs'
import {cameraRail} from './stage.mjs'
import {optics} from './cinema.mjs'
// Direction in actor coordinates. Positive X is the right hand's side.
const gestures={
 pull:[-.2,-4,-1,'Irritated',[-36,75,14]],
 inspect:[.15,3,-2,'Doubtful',[-22,61,12]],
 recoil:[-.21,-5,-3,'Surprise',[-38,90,14]],
 laugh:[.09,2,1,'Laugh',[-24,65,16]],
 brace:[.12,4,-3,'Irritated',[-34,52,16]],
 shrug:[-.05,1,1,'Doubtful',[-38,83,14]],
 rest:[0,0,0,'Neutral',[-24,50,11]]
}
export function perform(t,beats,side=1){
 const keys=[],attention=[],states=[]
 for(const [on,verb,x,y] of beats){
 const g=gestures[verb]
 if(!g||!Number.isFinite(on)||on<=(keys.at(-1)?.[0]??-1))throw Error('Invalid acting beat '+verb)
 const [tilt,shift,bob,expr,left]=g
 keys.push([on,[tilt*side,shift*side,bob,...left]])
 attention.push([on,[x,y]]);states.push([on,expr])
 }
 const [tilt,pelvisShift,hipBob,a,b,c]=track(t,keys)
 const look=track(t+.11,attention),head=track(t,attention)
 const expr=states.filter(([s])=>s<=t).at(-1)?.[1]||states[0][1]
 return {opts:{look,yaw:head[0],expr,tilt,pelvisShift,hipBob,headTilt:-tilt*.36+head[1]*.1,lockWeight:true},
 free:{at:[a*side,b,c],roll:-side*.35,curl:.4}}
}
export function grasp(actor,socket,t,start,end,rest,{duration=.55,radius=2.5,roll=0}={}){
 if(!(duration>0&&end>start&&socket?.isObject3D))throw Error('Invalid contact')
 if(t>=start&&t<=end)return {socket,curl:1,roll,radius}
 const u=t<start?(start-t)/duration:(t-end)/duration
 const at=actor.root.worldToLocal(socket.getWorldPosition(new T.Vector3())).lerp(new T.Vector3(...rest),ramp(u,0,1))
 // Bake clearance into the free target so blending into a new gesture cannot drop it.
 if(t>end)at.z+=14*Math.sin(Math.PI*Math.min(1,u))
 const curl=1-.8*ramp(u,0,.48)
 return {at:at.toArray(),roll,radius,curl}
}
// Framing keys [seconds, targetX, targetY, targetZ, vertical span, azimuth degrees, elevation degrees].
export function choreography(camera,keys){
 const lens=48
 return cameraRail(camera,keys.map(([t,x,y,z,span,yaw,pitch])=>{
 if(span<=0)throw Error('Expected positive framing span')
 const d=span/(2*Math.tan(lens*Math.PI/360)),a=yaw*Math.PI/180,b=pitch*Math.PI/180
 return [t,x+d*Math.cos(b)*Math.sin(a),y+d*Math.sin(b),z+d*Math.cos(b)*Math.cos(a),x,y,z,lens,0]
 }))
}
export function rehearsal({keys,shots,background=[],weather,custom=false,cast,location,time,title,seed=164,width=540}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,9/16,1,2500)
 const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
 renderer.setSize(width,width*16/9)
 const art=artDepartment(scene,renderer,{location,time,title,seed,custom})
 const fx=optics(renderer,width,width*16/9),move=shots?sequence(camera,shots,[...cast.map(a=>a[0]),...background.map(a=>a.id)]):choreography(camera,keys),trace=[]
 const air=weather?atmosphere(scene,art,weather):null,crowd=extras(scene,background)
 const actors=cast.map(([id,x,z])=>{const a=inkVolume(scene,id);a.root.position.set(x,0,z);return a})
 function render(i,block){
 const t=i/30,plan=shots?move(i):null,focus=plan?plan.focus:move(t),actorsData=[]
 const show=plan?.show||cast.map(c=>c[0])
 actors.forEach((actor,j)=>actor.root.visible=show.includes(cast[j][0]))
 air?.(t)
 const prev=globalThis.__performanceProbe,ids=globalThis.__gdV6
 globalThis.__gdV6=[];globalThis.__performanceProbe=a=>actorsData.push(a)
 try{
 crowd(t,show)
 const detail=block(t,show,plan)||{}
 fx.sample(scene,camera,0,focus);fx.finish(false)
 trace.push({...plan,worldProof:globalThis.__worldProof,detail,f:i,actors:show.length,v6:globalThis.__gdV6,actorsData,eye:camera.position.toArray()})
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }finally{globalThis.__performanceProbe=prev;globalThis.__gdV6=ids}
 }
 return {scene,art,actors,trace,render,camera,fx}
}
