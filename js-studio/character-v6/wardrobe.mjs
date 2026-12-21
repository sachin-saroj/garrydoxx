import * as T from './three.module.js'
const brown=0x542f27,ink=0x271f30,brass=0xffbf3b
export function dress(spec,head,body,solid,oval){
 const g=new T.Group(),coat=new T.Group()
 head.add(g);body.add(coat)
 // Normalise the head and coat so the parent's rotation drives every accessory.
 g.scale.set(1/29.8,1/29.2,1/26)
 coat.scale.set(1/20,1/25.6,1/14)
 function egg(color,x,y,z,w,h,d,parent=g){
 const a=oval(parent,color,w,h,d,.045);a.position.set(x,y,z);return a
 }
 function band(color,y,r,h,z=0,parent=g){
 const a=solid(parent,new T.CylinderGeometry(r,r*.97,h,36),color,.025)
 a.position.set(0,y,z);a.scale.z=.91;return a
 }
 function bar(parent,color,x,y,z,w,h,d,angle=0){
 const a=solid(parent,new T.BoxGeometry(w,h,d),color,.045)
 a.position.set(x,y,z);a.rotation.z=angle;return a
 }
 function ring(color,x,y,z,r,width,parent=g){
 const a=solid(parent,new T.TorusGeometry(r,width,8,36),color);a.position.set(x,y,z);return a
 }
 if(spec.id==='GARRY'){
 // Broad capybara snout with distinct upper nostrils, low ears and rim spectacles.
 const muzzle=solid(g,new T.SphereGeometry(1,40,28),0x9b5936,.035)
 const p=muzzle.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 const round=x=>Math.sign(x)*Math.abs(x)**.64
 p.setXYZ(i,round(p.getX(i)),round(p.getY(i)),round(p.getZ(i)))
 }
 muzzle.geometry.computeVertexNormals();muzzle.scale.set(19,11,13);muzzle.position.set(0,-10,25)
 const eyes=[],brows=[],shine=[],smiles=[]
 for(const s of [-1,1]){
 egg(brown,s*9,-5,37.6,2.3,1.5,.95).rotation.z=s*.3
 egg(0xb46a42,s*24,17,-3,5,5.7,3.5)
 egg(brown,s*24,17,0,3.4,3.9,2)
 ring(ink,s*11,6,25.6,8,1.6);ring(brass,s*11,6,26.4,8,.94)
 eyes.push(egg(ink,s*11,6,26,2.25,2.65,1.3))
 brows.push(bar(g,ink,s*11,10,27.4,9,1.55,1,-s*.08))
 shine.push(egg(0xfffdf2,s*11,6,27.4,.65,.63,.27))
 smiles.push(bar(g,ink,s*3,-14,38,4,.95,.55,s*.35))
 }
 bar(g,brass,0,6,26,6,1,1)
 const lip=egg(ink,0,-15,37.8,5,.68,.7)
 return p=>{
 const surprise=['Surprise','Shocked'].includes(p.expr)
 const joy=['Happy','Laugh','Hopeful'].includes(p.expr)
 const doubt=['Doubtful','Suspicious','Worried'].includes(p.expr)
 const focus=['Focussed','Irritated'].includes(p.expr)
 eyes.forEach((eye,i)=>{
  const s=i?1:-1
  eye.scale.y=p.blink?.21:surprise?3.8:joy?1.1:focus?1.35:doubt&&i?2.55:1.75
  eye.position.set(s*11+2.7*(p.look?.[0]||0),6-2.3*(p.look?.[1]||0),26.4)
  eye.rotation.z=joy?s*-.35:0
  shine[i].visible=!p.blink&&!joy
  shine[i].position.copy(eye.position).add(new T.Vector3(-.55,.45,1.3))
  brows[i].position.y=surprise?13.6:doubt&&i?13:joy?11:focus?9:10
  brows[i].rotation.z=s*(focus?.36:doubt?-.29:joy?-.15:-.04)
  smiles[i].visible=joy
 })
 lip.position.y=joy?-14.7:-14
 lip.scale.x=surprise?2.8:joy?2.2:4.8
 lip.rotation.z=doubt?.18:0
 lip.scale.y=surprise?3.1:.65+2*(p.talk||0)
 }
 }
 const hair=spec.hairColor,hat=spec.headgear,style=spec.hair
 if(['C137','C138'].includes(spec.id)){
 band(brass,21,28,7)
 for(let i=-2;i<=2;i++){
 const peak=solid(g,new T.ConeGeometry(6,13,6),brass,.04)
 peak.position.set(10*i,30,21-i*i*1.45)
 egg(0xb62537,i*10,21.5,25-i*i*1.65,2.7,3,1.2)
 }
 }else if(spec.id==='NANDU'){
 egg(0xee4322,0,23,0,31,13,27)
 band(0xa21f19,19,30,6);band(brass,20,30.6,1.8)
 egg(0xd23321,0,16,20,26,2.6,13)
 bar(g,0xffefba,0,23,26,11,7,1)
 for(const s of [-1,1])bar(g,brown,s*2.4,24,26.7,6,.7,.6,s*.55)
 bar(coat,brown,1,2,14,4,45,2,-.68)
 bar(coat,0xae4c25,-9,-9,16,24,17,6)
 bar(coat,0xe37631,-9,-6,19.5,24,9,1.5)
 bar(coat,brass,-9,-10,21,5,5,1)
 bar(coat,brown,-9,-10,21.7,3,3,.6)
 for(let j=-18;j<=0;j+=2)bar(coat,0xffc575,j,-3,20.4,1,.32,.5)
 for(const s of [-1,1])egg(brass,s*8,23,25,1.2,1.2,1)
 }else if(hat==='turban'){
 for(let j=0;j<4;j++)egg([0xc53530,0xff7044,0xed4b26,0xf76b35][j],0,18+3*j,j,32-j,10,26).rotation.z=j%2?.19:-.19
 }else if(hat==='pallu_hood'){
 egg(0x923653,0,5,-6,34,30,27)
 for(const s of [-1,1])egg(0xb43a58,s*26,-3,-5,7,30,13).rotation.z=s*.2
 }else if(hat==='gandhi_cap'){
 band(0xfff4db,24,26,13).rotation.z=.11
 }else if(hat&&hat!=='none'){
 const helmet=hat==='helmet'||hat==='hard_hat'
 const col=hat==='hard_hat'?0xffb818:hat==='visor_cap'?0xbb3338:0x294461
 egg(col,0,18,0,31,helmet?17:13,27)
 band(col,17,31,4)
 egg(helmet?col:ink,0,15,helmet?2:20,helmet?33:26,2.1,helmet?29:12)
 if(hat==='peaked_cap')egg(brass,0,21,27,3.2,3.8,1)
 }else{
 if(/bun|knot/i.test(style))egg(hair,-7,/Low/.test(style)?-6:27,-17,12,12,12)
 if(/bob|pony|braid/i.test(style)){
 for(const s of (style==='Twin braids'||/bob/.test(style)?[-1,1]:[-1])){
 for(let i=0;i<(/bob/.test(style)?2:5);i++)egg(hair,s*(25+Math.sin(i)*2),-6-i*7,-12,8-i*.75,11-i*.7,8)
 if(/braid/.test(style))egg(0xee4245,s*24,-35,-11,6,2.4,6)
 }}
 if(/curls|Curly|coils|Messy/.test(style))for(let i=-3;i<=3;i++)egg(hair,i*7.5,26-i*i*1.23,7,8,7,10)
 if(style==='Spikes')for(let i=-2;i<=2;i++){
 const a=solid(g,new T.ConeGeometry(7,15,10),hair,.04);a.position.set(i*8,29-i*i,0);a.rotation.z=-.18*i
 }
 }
 const id=Number(spec.id.slice(1))
 if([85,87,89,93].includes(id)){
 const curve=new T.CatmullRomCurve3([[-8,19,9],[-10,8,13],[-6,1,15],[1,3,16],[7,19,9]].map(p=>new T.Vector3(...p)))
 solid(coat,new T.TubeGeometry(curve,28,.88,8),ink)
 egg(0x819ca9,-6,0,16,3.5,3.5,1.2,coat)
 }
 if([122,123].includes(id)){
 for(const s of [-1,1])bar(coat,ink,8*s,10,13,1.7,24,1,s*-.35)
 bar(coat,ink,0,-3,15,23,14,7)
 ring(0xb3c9cd,0,-3,20,5,1.2,coat);egg(0x275280,0,-3,20,4,4,1.6,coat)
 }
 if([84,124,125].includes(id)){
 for(const s of [-1,1])egg(ink,30*s,-1,1,5,9,7)
 ring(ink,0,0,0,31,1.4).scale.y=1.04
 }
 if([73,75,78,80,86,92,121].includes(id)){
 for(const s of [-1,1])bar(coat,0x28658d,s*4,10,14,1.2,21,1,s*-.32)
 bar(coat,0xffffeb,0,-3,15,8,10,1)
 bar(coat,0x2f76a4,0,-1,16,6,3,1)
 }
 if(spec.earring!=='none')for(const s of [-1,1])ring(brass,s*29,-9,4,2.7,.87)
 return ()=>{}
}
