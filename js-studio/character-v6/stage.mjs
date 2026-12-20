import * as T from './three.module.js'
const palettes={
 morning:[0xffd699,0x9dcfff,0xffe998,2.65,1.65,1.8],
 noon:[0xfff6dc,0xc6ddff,0xffedd7,2.35,1.75,1.2],
 dusk:[0xffbd78,0x9fc6ff,0xff913c,2.3,1.72,3.5],
 night:[0x91bcff,0x8695ef,0xff9c4d,1.42,1.14,3.1]
}
// Keep the shadow projection stationary during a camera move. Only replace named house lights.
export function lightStage(scene,renderer,{time='morning',center=[0,78,0],radius=160,side=-1}={}){
 const [sun,sky,edge,k,f,r]=palettes[time]
 scene.getObjectByName('gd-stage')?.removeFromParent()
 const rig=new T.Group();rig.name='gd-stage';scene.add(rig)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 rig.position.fromArray(center)
 function beam(color,power,x,y,z){
 const l=new T.DirectionalLight(color,power)
 l.position.set(x*side,y,z).normalize().multiplyScalar(radius*2.5)
 rig.add(l,l.target);return l
 }
 const key=beam(sun,k,1,time==='noon'?1.85:.82,1.08)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5})
 key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=radius*.0012;key.shadow.bias=-.00012
 const fill=new T.HemisphereLight(sky,0xffc5ad,f);rig.add(fill)
 const rim=beam(edge,r,-.68,.55,-1)
 return {rig,key,fill,rim}
}
// A single clock drives position, look target, focal length and focus pull.
// Keys are [seconds, eye xyz, target xyz, vertical FOV, focus offset].
export function cameraRail(camera,keys){
 if(keys.length<2||keys.some((k,i)=>k.length!==9||!k.every(Number.isFinite)||k[7]<=0||k[7]>=180||(i&&keys[i-1][0]>=k[0])))throw Error('Invalid camera keys')
 const last=keys.length-1,aim=new T.Vector3()
 return t=>{
 t=T.MathUtils.clamp(t,keys[0][0],keys[last][0])
 const j=Math.max(1,keys.findIndex(k=>k[0]>=t)),a=keys[j-1],b=keys[j],d=b[0]-a[0],u=(t-a[0])/d
 function slope(i,c){
 if(i===0||i===last)return 0
 const l=keys[i-1],m=keys[i],h=keys[i+1],p=(m[c]-l[c])/(m[0]-l[0]),q=(h[c]-m[c])/(h[0]-m[0])
 return p*q<=0?0:2*p*q/(p+q)
 }
 const v=a.map((x,c)=>x+(b[c]-x)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*slope(j-1,c)-u*slope(j,c)))
 camera.position.fromArray(v,1);aim.fromArray(v,4);camera.lookAt(aim)
 camera.fov=v[7];camera.updateProjectionMatrix();camera.updateMatrixWorld()
 return camera.position.distanceTo(aim)+v[8]
 }
}
