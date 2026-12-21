import {rehearsal,perform,grasp} from './direct.mjs'
export const trace=[]
export function frame(i){
 const location=['bazaar','courtyard','workshop','hillside'][i]
 const shot=rehearsal({location,time:['morning','dusk','night','noon'][i],cast:[['C025',-32,0],['GARRY',49,0]],title:['AAM MANDI','RANG MAHAL','MOTOR WORKS',''][i],keys:[[0,0,95,0,320,0,8],[1,0,96,0,335,14,2]],width:360})
 shot.art.prop('trunk',4,0,16)
 const handle=shot.art.prop('handle',4,63,16)
 shot.art.prop('jar',4,31,16)
 shot.art.prop('crate',-83,0,-46)
 const result=shot.render(i,t=>{
 const {opts,free}=perform(t,[[0,'inspect',.6,.45]])
 shot.actors[0].pose(t,{},opts,{L:free,R:grasp(shot.actors[0],handle.socket,t,0,1,[30,56,12])})
 shot.actors[1].pose(t,{}, {look:[-.6,.3],yaw:-.57},{L:{at:[-26,52,13]},R:{at:[26,55,14]}})
 })
 trace.push(shot.trace[0])
 return result
}
