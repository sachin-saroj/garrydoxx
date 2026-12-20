import {kit,draw,spine} from './actor.mjs'
export const Nandu={id:'NANDU',name:'Nandu · Railway postman',build:'average',gait:'brisk'}
export function nandu(c,t,o){
 const s=3.55,yaw=(o.yaw||0)*1.13,lean=-(o.tilt||0)-(o.bend||0)*.49
 const hip={x:(o.pelvisShift||0)*s,y:-165+(o.bend||0)*70-(o.hipBob||0)*s}
 const torso=spine(hip,lean,146),neck=torso.neck,theta=o.headTilt||0
 const head={x:neck.x+47*Math.sin(theta),y:neck.y-55*Math.cos(theta)}
 const feet=[-1,1].map((i,j)=>({x:i*32+(o.feet?.[j]||0)*s,y:-13-(o.lift?.[j]||0)*s,i,roll:o.footAngles?.[j]||0}))
 const arms=[-1,1].map(i=>{
 const xy=(i===1?o.r:o.l)||[i*23,-45]
 const a=torso.shoulder(i,39-17*Math.abs(Math.sin(yaw)),21)
 const reach=Math.min(1,141/Math.hypot(xy[0]*s-a.x,xy[1]*s-a.y))
 const p={x:a.x+(xy[0]*s-a.x)*reach,y:a.y+(xy[1]*s-a.y)*reach}
 return {i,a,p,control:.88,pinch:0,spread:o.expr==='Surprised'?.65:0,curl:o.rPose==='Pinch'?.76:.27}
 })
 const face={blink:Math.max(0,1-Math.abs(t-2.04)*14),look:o.look[0],down:o.look[1],gasp:+['Surprised','Shocked'].includes(o.expr),smile:+['Happy','Smug','Relieved'].includes(o.expr),doubt:+['Confused','Focussed'].includes(o.expr)}
 c.save();c.scale(o.turn/s,1/s)
 draw(kit(c,Path2D),{t,hip,neck,head,lean,yaw,body:yaw*.7,pelvis:yaw*.55,arms,feet,face,bag:{x:hip.x-29,y:hip.y-33},flap:0,headTilt:theta,scarf:Math.sin(yaw),speed:0,swing:0,walking:0,shock:face.gasp})
 c.restore()
 const point=i=>[arms[i].p.x/s,arms[i].p.y/s]
 return {handR:point(1),handL:point(0)}
}
