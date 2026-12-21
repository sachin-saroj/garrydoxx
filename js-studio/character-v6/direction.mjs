import * as T from './three.module.js'
import {ramp,track,stride,signature} from './acting.mjs'
import {inkVolume} from './dimension.mjs'
import {cameraRail} from './stage.mjs'

// The story clock is absolute, including on cuts. Never reset a prop at a cut.
export function sequence(camera,shots,ids){
 if(!shots.length||shots[0].at!==0)throw Error('Start the shot list at zero')
 const rails=shots.map((s,i)=>{
  if(!Number.isInteger(s.at)||i&&shots[i-1].at>=s.at||!s.reason?.trim()||!s.kind||
     !Array.isArray(s.show)||new Set(s.show).size!==s.show.length||s.show.some(id=>!ids.includes(id))||
     !s.show.length&&s.kind!=='insert')throw Error('Invalid shot '+i)
  return cameraRail(camera,s.keys.map(([t,x,y,z,span,yaw,pitch,fov=42])=>{
   if(!(span>0))throw Error('Invalid span')
   const d=span/(2*Math.tan(fov*Math.PI/360)),a=yaw*Math.PI/180,b=pitch*Math.PI/180
   return [t,x+d*Math.cos(b)*Math.sin(a),y+d*Math.sin(b),z+d*Math.cos(b)*Math.cos(a),x,y,z,fov,0]
  }))
 })
 return frame=>{
  const index=shots.findLastIndex(s=>s.at<=frame),s=shots[index]
  return {focus:rails[index](frame/30),shot:index,cut:index>0&&frame===s.at,kind:s.kind,reason:s.reason,show:s.show}
 }
}

// Deterministic ballistic arc, ending at the actual landing socket on all three axes.
export function flight(t,start,end,from,to,rise){
 if(!(end>start&&rise>=0)||from.length!==3||to.length!==3)throw Error('Invalid flight')
 const u=T.MathUtils.clamp((t-start)/(end-start),0,1)
 const p=blendTarget(from,to,u)
 p[1]+=4*rise*u*(1-u)
 return p
}
export function impact(t,on,decay=5,rate=14){
 const u=Math.max(0,t-on)
 return Math.sin(u*rate)*Math.exp(-u*decay)
}

// Cue onset in narration seconds, action peaks, then recovery. Distances in rig units.
const verbs={
 watch:[0,0,0,0,'Doubtful',-20,47],reach:[.11,4,-2,0,'Curious',-34,69],
 haul:[-.15,-5,-4,0,'Irritated',-26,91],duck:[.19,4,-8,0,'Shocked',-22,103],
 recoil:[-.19,-5,-4,7,'Surprise',-31,94],point:[.07,2,-1,0,'Focussed',-45,82],
 inspect:[.1,4,-3,0,'Doubtful',-20,83],laugh:[-.12,-2,-2,3,'Laugh',-21,61],
 recover:[-.04,-1,-1,0,'Neutral',-25,51],brace:[.08,4,-5,2,'Irritated',-38,57]
}
export function performance(id,cues,side=1){
 const dry=id==='GARRY',gain=dry?.70:id==='NANDU'?1:.89
 const poses=[],eyes=[],faces=[]
 cues.forEach(([t,key,x,y,expr],i)=>{
  if(!verbs[key]||!([t,x,y].every(Number.isFinite))||i&&t<=cues[i-1][0])throw Error('Bad cue '+key)
  const [a,b,c,d,e,l,h]=verbs[key]
  poses.push([t,[a*gain*side,b*side,c,d,l*side,h]])
  eyes.push([t,[x,y]]);faces.push([t,expr||e])
 })
 return t=>{
  // Concentrate motion around its cue. Reaction starts after the cause, eyes lead voluntary moves.
  const at=(clock,lead=0)=>{
   let a=poses[0][1]
   for(let i=1;i<poses.length;i++){
    const [start,verb]=cues[i],gap=start-cues[i-1][0],hit=verb==='recoil'||verb==='duck'
    const duration=Math.min(gap*.91,hit?.25:dry?.55:verb==='haul'?.61:.45)
    const u=ramp(clock+(hit?0:lead),start-(hit?.02:duration*.81),start+(hit?duration:.19*duration))
    if(u<=0)break
    a=blendTarget(a,poses[i][1],u)
   }
   return a
  }
  let [tilt,pelvisShift,hipBob,lift]=at(t)
  const [, , , ,x,y]=at(t-.05)
  const attention=clock=>{
   let out=eyes[0][1]
   for(let i=1;i<eyes.length;i++){
    const [s,key]=cues[i]
    const v=ramp(clock,s-(key==='recoil'?0:.34),s+.12)
    if(!v)break
    out=blendTarget(out,eyes[i][1],v)
   }
   return out
  }
  const look=attention(t+.09),yaw=attention(t)[0]
  let tension=0
  for(const [on,key] of cues){
   const dt=t-on
   if(dt<-.55||dt>.82)continue
   const pulse=(offset,radius)=>Math.exp(-Math.pow((dt-offset)/radius,2))
   if(key==='haul'||key==='brace'||key==='reach'){
    const force=(key==='haul'?-1:1)*side*gain
    const push=force*(pulse(-.36,.11)-.48*pulse(.13,.13))
    tilt-=.065*push;pelvisShift-=2.4*push;hipBob-=1.8*pulse(-.29,.14)
    tension=Math.max(tension,pulse(.02,.32))
   }
   if(key==='recoil'||key==='duck'){
    hipBob-=gain*3.1*pulse(.19,.095)
    tilt-=side*gain*.052*pulse(.18,.085)
   }
   if(key==='laugh')hipBob+=gain*1.9*Math.sin(dt*22)*pulse(.32,.3)
  }
  const expr=(faces.findLast(a=>a[0]<=t+.03)||faces[0])[1]
  const drive=at(t-.095)[0]
  return {opts:{look,yaw,tilt,pelvisShift,hipBob,expr,headTilt:-drive*.48,
    blink:cues.some(([s],i)=>i&&t>s+.24&&t<s+.32&&Math.abs(cues[i-1][2]-cues[i][2])>.65),
    lift:side>0?[lift,0]:[0,lift],feet:side>0?[-lift*.5,0]:[0,lift*.5],lockWeight:true},
    free:{at:[x,y,14+4*tension],curl:.24+.42*tension,roll:-side*(.24+.19*tension)}}
 }
}

// Frame-independent transitions for free limbs. A socket must stay constrained until release.
export function blendTarget(from,to,weight){
 if(!Array.isArray(from)||!Array.isArray(to)||from.length!==to.length||![...from,...to,weight].every(Number.isFinite))throw Error('Invalid limb transition')
 return from.map((n,i)=>T.MathUtils.lerp(n,to[i],T.MathUtils.clamp(weight,0,1)))
}
// Move a foot only over its airborne interval. Cancel world translation on planted legs.
export function plantStep(t,rootX,turn,initial,steps){
 const feet=[-3,3],lift=[0,0],footAngles=[0,0]
 for(const [start,end,leg,distance] of steps){
  if(!(end>start)||![0,1].includes(leg))throw Error('Invalid step')
  const u=ramp(t,start,end)
  feet[leg]+=turn*distance*u
  lift[leg]+=5*Math.sin(Math.PI*u)
  footAngles[leg]+=.18*Math.sin(2*Math.PI*u)
 }
 return {feet:feet.map(x=>x-turn*(rootX-initial)),lift,footAngles}
}

// Background cast keeps actual inkVolume rigs, offset strides and event responses.
export function extras(scene,people){
 const cast=people.map(({id,x,z,elevation=0,watch=[0,80,0],delay=0,travel=0,start=0,end=4,react=6},i)=>{
  if(end<=start)throw Error('Invalid walk interval')
  const a=inkVolume(scene,id)
  return (t,show)=>{
   a.root.visible=show.includes(id)
   if(!a.root.visible)return
   const u=t-delay,d=travel*ramp(u,start,end),k=ramp(u,react,react+.19)*(1-ramp(u,react+.3,react+.94))
   a.root.position.set(x+d,elevation,z)
   const focus=typeof watch==='function'?watch(t):watch
   const yaw=Math.tanh((focus[0]-x-d)/62)
   const pitch=Math.tanh((115+elevation-focus[1])/90)
   const q=signature(id,u),g=stride(Math.abs(d),18)
   const mix=travel?ramp(u,start-.32,start+.12)*(1-ramp(u,end-.14,end+.34)):0
   if(travel<0)g.feet=g.feet.map(n=>-n).reverse()
   const walk={}
   for(const name of ['r','l','feet','lift','footAngles'])walk[name]=blendTarget(q[name]||[0,0],g[name],mix)
   a.pose(t,{}, {...q,...walk,expr:k>.4?'Surprise':q.expr,
    tilt:q.tilt+(i%2?1:-1)*k*.13,look:[yaw,pitch],yaw,headTilt:q.headTilt+.08*yaw,hipBob:q.hipBob-3*k})
  }
 })
 return (t,show)=>cast.forEach(fn=>fn(t,show))
}

export function atmosphere(scene,art,{dust=0,palette='amber',wind=1}={}){
 const {key,fill,rim}=art.light
 const colors={amber:[0xffddaa,0x98d2ff,0xffbc60],moon:[0xbacbff,0x779bd2,0xffab68],rain:[0xaed4e6,0x809ec0,0xffca90]}
 const grade=colors[palette]
 if(!grade)throw Error('Unknown palette')
 key.color.set(grade[0]);fill.color.set(grade[1]);rim.color.set(grade[2])
 fill.intensity*=.73;rim.intensity*=1.32
 const geo=new T.BufferGeometry(),a=new Float32Array(3*dust)
 geo.setAttribute('position',new T.BufferAttribute(a,3))
 const motes=new T.Points(geo,new T.PointsMaterial({size:1.25,color:grade[2],opacity:.52,transparent:true,depthWrite:false}))
 motes.frustumCulled=false;scene.add(motes)
 return t=>{
  for(let i=0;i<dust;i++){
   a[i*3]=(i*89.57+t*wind*8+5000)%430-215
   a[i*3+1]=(i*17.31+t*4.1)%230
   a[i*3+2]=-145+((i*63.87)%204)+4*Math.sin(i+t)
  }
  geo.attributes.position.needsUpdate=true
 }
}
