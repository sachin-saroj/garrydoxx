import * as T from './three.module.js'
import {rehearsal,performance,grasp,impact} from './direct.mjs'
import {world} from './world.mjs'
import {ramp} from './acting.mjs'
const p=window.directionPlan
const snow=p.slug==='avalanche',land=snow||p.slug==='dew'
const stage=rehearsal({...p,custom:true,width:432,cast:[['NANDU',-44,9]]})
const set=world(stage,p.slug),hero=stage.actors[0]
const act=performance('NANDU',[
 [0,'watch',.6,.4],[2.8,'inspect',.72,.3],[3.36,'reach',.62,.32],
 [4.1,'haul',.42,.14],[4.7,'brace',.8,.2],[5.26,'haul',.84,.25],
 [5.7,'recoil',.67,-.35],[6.23,'duck',.84,.14],[7.25,'recover',.6,.14],
 [8.74,'inspect',.7,.14],[10,'point',.8,-.14],[12,'recover',.4,0]
])
const skis=[]
if(snow){
 for(const s of [-1,1]){
  const ski=stage.art.box(stage.scene,stage.art.material('wood',0xa31822),0,1,0,6,2,49)
  const tip=new T.Mesh(new T.BoxGeometry(6,2,10),ski.material)
  tip.position.set(0,2,28);tip.rotation.x=-.44;ski.add(tip)
  skis.push(ski)
 }
}
export const trace=stage.trace
export function frame(i){
 return stage.render(i,(t,show,plan)=>{
  set.update(t,p.shots[plan.shot])
  const u=ramp(t,0,7.4),x=-24+35*Math.sin(5*u),z=-92+120*u
  if(snow)skis.forEach((ski,j)=>{ski.position.set(x+(j?8:-8),1,z);ski.rotation.y=Math.atan2(175*Math.cos(5*u),120)})
  if(show.length){
   const a=act(t%12)
   if(p.slug==='jamalpur'){
    a.opts.look=[.91,.29*Math.sin(t*2)]
    a.opts.tilt+=.13*impact(t,4.18)
    a.opts.expr=t<4.6?'Focussed':'Surprise'
   }else if(p.slug==='shanti-kirana'){
    a.opts.look=[.72,.69]
    a.opts.tilt+=.12*ramp(t,2.7,3.5)-.12*ramp(t,5.1,5.8)
    a.opts.expr=t<5?'Curious':'Doubtful'
   }
   if(land){
    a.opts.expr=snow?(t<4?'Focussed':'Surprise'):(t<5?'Curious':'Doubtful')
    a.opts.look=snow?[.73,.2]:[.83,.68]
    a.opts.tilt=land&&!snow?.21:-.09
    a.opts.hipBob-=snow?4:2
   }
   hero.root.position.set(snow?x:p.slug==="shanti-kirana"?-39:-44,snow?2:0,snow?z:9)
   const R=land?{at:[30,60+9*Math.sin(t*3),14]}:grasp(hero,set.handle.socket,t,3.41,5.42,[27,57,12])
   hero.pose(t,{}, {...a.opts,tilt:a.opts.tilt+(snow?.19*Math.cos(5*u):0),lift:[0,0],feet:[0,0],hipBob:a.opts.hipBob+.48*Math.sin(t*3)-1.8*impact(t,5.44)},{L:a.free,R})
  }
  return {scene:p.slug,palette:p.shots[plan.shot].lighting.palette,wind:stage.art.skyline.offset.x}
 })
}
