import {c,E,actor,packet} from './cast.js'
import {drawWorld,project,renderer} from './market.js'
const canvas=c.canvas
function clamp(v){return Math.max(0,Math.min(1,v))}
function ease(v){v=clamp(v);return v*v*(3-2*v)}
const mix=(a,b,t)=>a+(b-a)*t
const samples=[]
function draw(f){
 let t=f/30,beat=(a,b)=>ease((f-a)/(b-a))
 const dip=beat(9,55)-beat(62,99),grasp=beat(35,56),rise=beat(61,99),wide=beat(100,144),end=beat(159,214)
 const x=-.14-.05*wide,z=.04
 let aimX=-.105+.16*dip-.02*wide-.14*end
 const inspect=1-beat(-5,26)
 drawWorld(c,t,.22+.53*inspect-.52*wide+.41*end,1.11+.42*inspect-.68*dip+.24*wide,
  2.46+.39*inspect-.25*dip-.12*rise+1.52*wide-.45*end,aimX+.14*inspect,.817-.12*inspect-.30*dip+.004*rise-.035*wide)
 function place(id,x,z,height,params){
  let [u,v]=project(x,0,z),S=(v-project(x,height,z)[1])/154
  c.save();c.translate(u,v);c.scale(S,S)
  for(let j of [1,2,3])E(16,0,38+j*4,6+j,'#491d3321',0,-.09)
  E(52,-7,53,9,'#3b14252b',0,-.14)
  let arm=actor(id,t,params)
  c.restore();return {u,v,S,arm}
 }
 let group=[]
 for(let [i,X,Z,h] of [[4,.13,-3.14,1.87],[3,.84,-2.51,1.94],[5,-.76,-2.15,2.16],[2,-.13,-1.6,1.77],[1,.72,-1.02,1.78],[6,-1.01,-.81,1.95]]){
  let k=beat(76+i*3,138+i*4),call=beat(151+i*3,181+i*3)
  let travel=(1-k)*2.45, step=travel*9.75+i,sw=Math.sin(step)*(1-k**7)
  let a=Math.sign(X),px=X+a*travel*1.19,pz=Z-travel*.64
  if(i===2)px-=.31
  let obj=place(i,px,pz,h,{feet:[sw*14,-sw*14],lift:[Math.max(0,Math.cos(step))*8*(1-k**7),Math.max(0,-Math.cos(step))*8*(1-k**7)],turn:-a,tilt:sw*.05,headTilt:.08*Math.cos(t*3+i),mood:call*(.5+.49*Math.sin(t*12+i)),look:.4,l:[-24,-39-9*sw],r:[32+8*sw+call*9,-41+8*sw-call*(65+7*Math.sin(t*8+i))]})
  c.save();c.translate(obj.u,obj.v);c.scale(-a*obj.S,obj.S);packet(32+8*sw+call*9,-41+8*sw-call*(65+7*Math.sin(t*8+i)),-2.87,i%4,.76);c.restore()
  if(obj.u>30&&obj.u<510)group.push(i)
 }
 let {0:u,1:v}=project(x,0,z),S=(v-project(x,1.57,z)[1])/154
 let r=[mix(mix(31,57,grasp),31,rise),mix(mix(-42,-6,grasp),-71,rise)]
 r[0]+=end*12;r[1]-=end*34+Math.sin(t*9)*end*4
 let l=[-26+11*dip+1*rise,-42-22*rise+4*dip+3*Math.sin(t*4)-12*(beat(78,92)-beat(98,112))]
 let pos=place(0,x,z,1.57,{bend:dip,tilt:-.04*rise,look:1-1.4*(1-beat(0,13))-2*beat(75,89)+1.95*beat(94,102)-1.93*beat(133,148)+1.65*beat(155,175),headTilt:.12*dip-.14*rise+.21*wide,feet:[-2,7],mood:.22-.5*dip+rise*.13+end*.58,l,r,fan:4,grip:f>=56})
 c.save();c.translate(u,v);c.scale(S,S)
 let hold=f>=56,rot=1.46*(1-beat(59,80))-.27*rise
 if(!hold||f<68)E(47,-2,13,2.2,'#4d1d345d')
 const corner=hold?r:[57,-6]
 packet(...corner,rot,4,1)
 if(hold){E(...r,4.5,3.4,'#291c30',0,-.37);E(r[0]+2,r[1]+2,2.65,2,'#542d3a')}
 if(f>=98&&f<=116){
  let p=beat(98,116)
  for(let j=0;j<3;j++){
   c.save();c.translate(r[0]+7,r[1]-2);c.rotate(j*.64-1.45);c.strokeStyle='#fff3a2';c.lineWidth=1.55;c.beginPath();c.moveTo(8+p*5,0);c.lineTo(8+p*5+Math.sin(p*Math.PI)*8,0);c.stroke();c.restore()
  }}
 c.restore()
 let grad=c.createRadialGradient(270,440,180,270,440,630);grad.addColorStop(0,'#62233600');grad.addColorStop(1,'#310f2840');c.fillStyle=grad;c.fillRect(0,0,540,960)
 let words=[[0,''],[12,'PAR WOH'],[20,'NUKSAAN'],[32,'NAHI…'],[43,''],[51,'GALI KE'],[62,'KHAALI'],[73,'PACKETS'],[84,'GIN RAHE'],[98,'THE'],[112,''],[124,'BHEED'],[135,'HAR GALI'],[150,'SE KACHRA'],[164,'UTHA KAR'],[185,'CHIK DO!'],[198,'CHILLANE'],[211,'LAGI'],[220,'']]
 let [mark,txt]=words.filter(a=>a[0]<=f).at(-1)
 c.save();c.translate(270,881-57*wide);c.scale(1+.05*(1-beat(mark,mark+4)),1);c.font='1000 37px Arial Black, Arial';c.textAlign='center';c.lineWidth=9;c.strokeStyle='#24172a';c.strokeText(txt,0,0);c.fillStyle=mark===185?'#ffdc4c':'white';c.fillText(txt,0,0);c.restore()
 return {f,hand:[u+S*r[0],v+S*r[1]],corner:[u+S*corner[0],v+S*corner[1]],owner:hold?'hand':'ground',crowd_centres:group}
}
async function start(){
 let mode=new URLSearchParams(location.search).get('mode')
 if(mode){
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 for(let f of mode=='proof'?[0,32,56,77,103,130,156,192,220]:Array.from({length:225},(_,i)=>i)){
 samples.push(draw(f))
 await send(String(f).padStart(3,'0')+'.jpg',await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.96)))}
 await send('audit.json',JSON.stringify({renderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'unknown',samples}))
 await send('done','ok')
 }else{
 let a=document.querySelector('audio'),b=document.querySelector('button'),s=document.querySelector('input'),o=document.querySelector('output')
 function show(i){s.value=i;o.value=i;draw(i)}
 function tick(){show(Math.min(224,Math.floor(a.currentTime*30)));if(!a.paused)requestAnimationFrame(tick)}
 b.onclick=()=>{if(a.paused){if(a.currentTime>=7.45)a.currentTime=0;a.play().then(tick)}else a.pause()}
 s.oninput=()=>{a.pause();a.currentTime=+s.value/30;show(+s.value)}
 show(0)
 }}
start().catch(e=>send('error',e.stack))
