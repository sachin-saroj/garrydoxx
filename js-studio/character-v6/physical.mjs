// Local units, native seconds. Keep authored locks and foot plants independent of the camera.
const curves={
 // shoulder lean, pelvis, compression, free hand reach (x,y), gaze
 lift:[.16,5,7,13,24,-.55], push:[.21,7,5,19,10,-.18],
 pull:[-.18,-6,6,-11,15,-.2], inspect:[.17,4,4,7,17,-.63],
 recoil:[-.21,-7,5,-8,26,.27], catch:[.12,5,8,16,22,-.3],
 point:[.105,4,2,21,19,.02], laugh:[-.13,-4,3,-9,14,.23],
 brace:[.14,6,9,12,11,-.34], offer:[.11,5,3,17,14,-.25]
}
const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function sample(u,keys){
 for(let i=1;i<keys.length;i++){
  const [a,x]=keys[i-1],[b,y]=keys[i]
  if(u<=b)return x+(y-x)*ramp((u-a)/(b-a))
 }
 return keys.at(-1)[1]
}
export function physical(id,t,beats,opts={},hands={},explicit=opts){
 if(!Array.isArray(beats))throw Error('score.physical needs an ordered beat list')
 let prev=-Infinity, active
 for(const b of beats){
  const {start,hit,end,verb,side=1,effort=1}=b
  if(!Object.hasOwn(curves,verb)||![start,hit,end,effort].every(Number.isFinite)||
    start<prev||hit-start<.15||end-hit<.2||![1,-1].includes(side)||effort<.4||effort>1.25)
    throw Error('Invalid physical cue for '+id+' '+verb)
  prev=end
  if(t>=start&&t<end)active=b
 }
 if(!active)return opts
 const {start,hit,end,verb,side=1,effort=1}=active
 const [lean,shift,load,x,y,gy]=curves[verb]
 const u=t<hit?(t-start)/(hit-start):1+(t-hit)/(end-hit)
 const phase=[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))%23,0)/23
 const power=effort*(.92+.08*phase)
 const drive=sample(u,[[0,0],[.34,-.26],[1,1],[1.28,.69],[1.54,.76],[2,0]])*power
 const hips=sample(u,[[0,0],[.23,-.25],[.87,1],[1.36,.62],[2,0]])*power
 const dip=sample(u,[[0,0],[.42,1],[.92,.2],[1.18,.65],[2,0]])*power
 const follow=sample(u,[[0,0],[.45,-.12],[1.09,1],[1.45,.72],[2,0]])*power
 const out={...opts}
 for(const [k,v] of Object.entries({tilt:side*lean*drive,pelvisShift:side*shift*hips,
   hipBob:-load*dip,headTilt:-side*lean*follow*.56}))out[k]=(opts[k]??0)+v
 const gaze=ramp(u/.25)*ramp((2-u)/.43)
 if(!explicit.look){
  out.look=[side*.64,gy].map((v,i)=>v*gaze+(opts.look?.[i]??0)*(1-gaze))
  if(explicit.yaw==null){const w=ramp((u-.12)/.4)*ramp((2-u)/.38);out.yaw=side*.47*w+(opts.yaw??0)*(1-w)}
 }
 // Explicit sockets, reach paths, release targets and authored wrist positions always win.
 for(const s of [-1,1]){
  const k=s===1?'R':'L', key=k.toLowerCase()
  if(hands[k]||explicit[key])continue
  const main=s===side
  const base=opts[key]??(s===1?[23,-18]:[-21,-18])
  const w=ramp(u/.45)*ramp((2-u)/.53)
  out[key]=[s*(19+(main?x*drive:6*hips)), -49-(main?y*follow:7*drive)].map((v,i)=>v*w+base[i]*(1-w))
 }
 return out
}