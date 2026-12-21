import {draw} from './film.js'
import {renderer} from './market.js'
const canvas=document.querySelector('canvas')
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
const startFrame=START_FRAME,endFrame=END_FRAME,totalFrames=TOTAL_FRAMES,samples=[]
renderer.setSize(CAPTURE_WIDTH,CAPTURE_HEIGHT)
async function send(name,data){
 const response=await window.send(name,data)
 if(!response.ok) throw Error('Frame transfer failed '+name)
}
// Deterministic warmup before shot start so temporal caches and camera transforms settle
for(let w=Math.max(0,startFrame-2);w<startFrame;w++){
 const warm=await draw(w)
 if(!warm || warm.f!==w || gl.isContextLost())throw Error('Invalid warmup frame '+w)
}
let previousLocks=""
for(let f=startFrame;f<=endFrame;f++){
 globalThis.__gdV6=[]
 const joints=[]
 globalThis.__performanceProbe=a=>joints.push(a)
 globalThis.__worldProof=null
 const sample=await draw(f)
 if(sample)sample.worldProof=globalThis.__worldProof
 globalThis.__performanceProbe=null
 sample.actorsData=joints
 sample.v6=globalThis.__gdV6.slice()
 if(!sample || sample.f!==f || gl.isContextLost())throw Error('Invalid frame '+f)
 samples.push(sample)
 const img=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.96))
 if(!img)throw Error('Capture failed '+f)
 const locks=sample.contacts?.map(v=>v.id).join(',')||''
 if(locks&&locks!==previousLocks){
  const displaced=await draw(f,12)
  sample.challenge=displaced.contacts
 }
 previousLocks=locks
 await send(String(f).padStart(3,'0')+'.jpg',img)
}
await send('audit.json',JSON.stringify({renderer:gpu,start:startFrame,end:endFrame,total:totalFrames,samples}))
await send('done','ok')
