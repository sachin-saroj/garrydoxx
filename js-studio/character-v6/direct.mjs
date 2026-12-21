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
 return {at:at.toArray(),roll,radius,curl:1-.8*ramp(u,0,.48),release:t>end?Math.min(1,u):0}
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
export function rehearsal({keys,cast,location,time,title,seed=164,width=540}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,9/16,1,2500)
 const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
 renderer.setSize(width,width*16/9)
 const art=artDepartment(scene,renderer,{location,time,title,seed})
 const fx=optics(renderer,width,width*16/9),move=choreography(camera,keys),trace=[]
 const actors=cast.map(([id,x,z])=>{const a=inkVolume(scene,id);a.root.position.set(x,0,z);return a})
 function render(i,block){
 const t=i/30,focus=move(t),actorsData=[]
 const prev=globalThis.__performanceProbe,ids=globalThis.__gdV6
 globalThis.__gdV6=[];globalThis.__performanceProbe=a=>actorsData.push(a)
 try{
 const detail=block(t)||{}
 fx.sample(scene,camera,0,focus);fx.finish(false)
 trace.push({detail,f:i,actors:actors.length,v6:globalThis.__gdV6,actorsData,eye:camera.position.toArray()})
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }finally{globalThis.__performanceProbe=prev;globalThis.__gdV6=ids}
 }
 return {scene,art,actors,trace,render}
}
