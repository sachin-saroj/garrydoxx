const {pose}=require('./delivery'),assert=require('node:assert/strict')
let max=0,slip=0,prev,grips=0
for(let f=0;f<408;f++){
 const p=pose(f/30)
 for(let a of p.arms){
 max=Math.max(max,Math.hypot(a.a.x-a.p.x,a.a.y-a.p.y))
 if(a.pinch===1&&p.t<12.17){grips++;assert(Math.hypot(a.anchor.x-a.p.x,a.anchor.y-a.p.y)<.01)}
 }
 if(prev)p.feet.forEach((a,i)=>{const b=prev.feet[i];if(a.lift<.001&&b.lift<.001)slip=Math.max(slip,Math.abs(a.x-b.x))})
 prev=p
}
console.log({max,slip,grips})
assert(max<=141&&slip<.01&&grips>200)
assert(pose(12.36).env.y>460&&pose(13.5).feet.every(f=>f.lift<.001))
