import {reaction} from './lib/gesture.js'
import * as T from './vendor/three.module.js'
import {renderer,scene,camera,stage,grade,group,mesh,box,tube,ring,tex,finish,root,V,animate,print,rand} from './market.js'
import {actor} from './lib/bazaar-cast.js'
import {probe} from './lib/clearance.js'
import {act,c,createGrip,challengeOffset} from './cast.js'
const chef=actor(T,scene,'Mohan'),left=actor(T,scene,'Chirag'),right=actor(T,scene,'Asha')
left.root.position.set(.355,0,1.15);right.root.position.set(-.355,0,1.15)
left.root.rotation.y=Math.PI+.14;right.root.rotation.y=Math.PI-.15
const crowd=['GD06','GD03','GD48','GD25','GD13','GD24'].map((id,i)=>({id,i}))
import {createActor3D} from './lib/volume.js'
for(const a of crowd)a.person=a.i===3?actor(T,scene,'Anu'):createActor3D(T,scene,a.id)
const metal=finish(0xffb237,'metal'),green=0x69932b,ink=0x24192a
const dish=group(-.057,.715,.378)
tube(0,.009,0,.148,.103,.018,metal,dish);ring(0,.018,0,.148,.006,0xffe485,dish)
const crumb=tex(512,c=>{
 c.fillStyle='#ffc75c';c.fillRect(0,0,512,512)
 for(let i=0;i<4100;i++){
  const x=rand()*512,y=rand()*512,r=rand()**2*5+.6
  c.fillStyle='#b9481269';c.beginPath();c.arc(x,y,r,0,7);c.fill()
  c.fillStyle='#ffe289b8';c.beginPath();c.arc(x+1,y-1,r*.76,0,7);c.fill()
 }
})
const crust=new T.MeshStandardMaterial({map:crumb,bumpMap:crumb,bumpScale:.0025,roughness:.79})
function puri(x,y,z,r,p){
 const geo=new T.SphereGeometry(r,36,22,0,Math.PI*2,.56,Math.PI-.56)
 const pts=geo.attributes.position
 for(let i=0;i<pts.count;i++){
  const a=pts.getX(i),b=pts.getY(i),d=pts.getZ(i)
  const k=1+.023*Math.sin(a*390+b*270)*Math.cos(d*350)
  pts.setXYZ(i,a*k,b*.88*k,d*k)
 }
 geo.computeVertexNormals()
 mesh(geo,crust,x,y,z,p);ring(x,y+.745*r,z,.53*r,.05*r,0xffc04e,p)
 const pool=tube(x,y+.57*r,z,.72*r,.65*r,.01,green,p)
 for(let j=0;j<10;j++)mesh(new T.IcosahedronGeometry(r*.115,1),[0xffd765,0xec8f25,0x489a25][j%3],x+r*.41*Math.sin(1.8*j),y+r*.72,z+r*.41*Math.cos(j*1.8),p)
 return pool
}
const pool=puri(0,.083,0,.078,dish)
for(const s of [-1,1])for(let i=0;i<12;i++)puri(s*(.59+.117*(i%4)),.77+Math.floor(i/8)*.093,.63+.11*(Math.floor(i/4)%2),.06,root)
const jug=group()
const handle=tube(-.175,.002,0,.018,.018,.127,0x741f1b,jug)
for(let y of [-.054,.054])tube(-.13,y,0,.011,.011,.105,metal,jug).rotation.z=1.57
tube(0,0,0,.09,.075,.145,metal,jug)
ring(0,.073,0,.088,.007,0xffdc79,jug)
tube(0,.068,0,.086,.086,.006,green,jug)
tube(0,0,0,.086,.081,.049,0xb0291d,jug)
const lip=V(.087,.074,0)
const stream=tube(0,0,0,.008,.006,1,finish(0x7cba25,"glaze"))
const drops=Array.from({length:13},()=>mesh(new T.SphereGeometry(.006,8,6),0xb5d535,0,0,0))
const pass=group()
const shaft=tube(.217,-.06,0,.014,.014,.194,0x982528,pass)
function ticket(parent){
 box(0,0,0,.443,.247,.018,metal,parent)
 print(0,0,.010,.436,.24,(a,n)=>{
  a.scale(1,1.8);a.fillStyle='#8f1821';a.fillRect(0,0,n,570)
  a.strokeStyle='#ffce62';a.lineWidth=7;a.strokeRect(14,14,n-28,538);a.lineWidth=3;a.strokeRect(28,28,n-56,510)
  a.textAlign='center';a.fillStyle='#ffdb79';a.font='bold 54px Georgia';a.fillText('✦   NAGPUR   ✦',512,105)
  a.fillStyle='#fff5cf';a.font='900 85px Arial';a.fillText('LIFETIME PASS',512,210)
  a.fillStyle='#ffdd68';a.font='900 189px Arial';a.fillText('₹99,000',512,410)
  a.font='bold 46px Georgia';a.fillText('P A N I    P U R I',512,499)
 },parent)
}
ticket(pass)
const note=group(.33,.717,.608)
const paper=print(0,0,0,.305,.423,()=>{},note)
paper.rotation.x=-Math.PI/2
const curve=u=>[.085+.36*u+.026*Math.sin(8*Math.PI*u)*Math.sin(Math.PI*u),.753-.055*Math.sin(8*Math.PI*u)*Math.sin(Math.PI*u)-.031*u+.019*Math.sin(4*Math.PI*u)]
function sign(u){
 const m=paper.material.map,a=m.image.getContext('2d')
 a.fillStyle='#fff5d4';a.fillRect(0,0,1024,1024);a.strokeStyle='#95462b'
 for(let i=0;i<3;i++){a.lineWidth=i===1?6:2;a.strokeRect(18+i*8,18+i*8,988-i*16,988-i*16)}
 a.textAlign='center';a.fillStyle='#983122';a.font='bold 53px Georgia';a.fillText('MAHARASHTRA  •  ₹100',512,110)
 a.fillRect(58,140,908,130);a.fillStyle='#ffe5a4';a.font='bold 71px Georgia';a.fillText('STAMP PAPER',512,228)
 a.fillStyle='#262036';a.font='bold 60px Georgia';a.fillText('Pani Puri • Lifetime',512,362)
 a.font='bold 104px Georgia';a.fillText('₹99,000',512,489)
 a.font='41px Georgia';a.fillText('Nagpur    •    Pass agreement',512,574)
 a.fillRect(72,813,392,3);a.fillRect(560,813,392,3)
 a.fillText('Customer',262,872);a.fillText('Vendor',759,872)
 a.fillStyle='#923c29';a.font='bold 26px Arial';a.fillText('ILLUSTRATION   •   NOT A LEGAL DOCUMENT',512,959)
 a.lineCap='round';a.strokeStyle='#17448d';a.lineWidth=8
 for(let j=0;j<2;j++){a.beginPath();for(let i=0;i<=Math.floor((j?1:u)*160);i++){
  let [x,y]=curve(i/160);a.lineTo((x+.47*j)*1024,(y+(j?.021*Math.cos(i*.25):0))*1024)
 }a.stroke()}
 m.needsUpdate=true
}
const pen=group()
const barrel=tube(0,.115,0,.012,.012,.166,0x123579,pen)
tube(0,.016,0,.012,.001,.032,metal,pen)
for(const y of [.035,.174,.199])tube(0,y,0,.014,.014,.006,metal,pen)
const rigs=[createGrip(T,scene,{side:1,radius:.018,sleeve:0xd87730,handColor:ink}),createGrip(T,scene,{side:-1,radius:.014,sleeve:0xd87730,handColor:ink}),createGrip(T,scene,{side:1,radius:.012,sleeve:0x1966a4,handColor:ink})]
const captions=[[3,18,'Nagpur'],[19,31,'ke ek'],[32,47,'pani puri'],[48,63,'wale ne'],[64,83,'lifetime'],[84,101,'pass rakha'],[115,134,'Ninyaanve'],[135,164,'hazaar rupaye'],[194,205,'Vendor ke'],[206,218,'mutabiq'],[219,224,'do'],[225,236,'logon ne'],[237,259,'stamp paper'],[260,266,'par'],[267,287,'sign karke'],[288,300,'le bhi'],[301,314,'liya!']]
function flowLead(f){return f<61?Math.sin(Math.PI*f/61)**2:0}
function caption(f){
 const cue=captions.find(([a,b])=>f>=a&&f<=b)
 if(!cue)return
 c.save();c.textAlign='center';c.lineJoin='round';c.font='900 42px Arial Black, Arial';c.strokeStyle='#190e1a';c.lineWidth=10;c.fillStyle='#fffcee'
 c.strokeText(cue[2],270,f>=237&&f<=292?141:761);c.fillText(cue[2],270,f>=237&&f<=292?141:761);c.restore()
}
export function draw(f,challenge=0){
 const t=f/30,shot=stage.frame(f),rev=shot==='double'||shot==='deal',seal=shot==='seal',pour=shot==='pour'
 const b=(i,j)=>{let x=Math.min(1,Math.max(0,(f-i)/(j-i)));return x*x*(3-2*x)}
 const hit=b(114,121)-b(121,132),lift=b(64,91)+.09*(b(82,90)-b(91,99))
 const back=b(165,174)-b(180,196),gaze=b(192,201)-b(216,228),nod=b(214,222)-b(222,233)
 const close=b(294,306),smile=b(298,309)
 chef.root.visible=!rev&&!seal;left.root.visible=right.root.visible=rev||seal
 const recoil=reaction(f,165,1),echo=reaction(f,174,-1)
 const a=chef.update(t,{hideArms:[pour,!pour],expr:f<38?'focus':f<75?'calm':f<114?'joy':f<142?'sus':'joy',face:-.15+.35*b(42,61),tilt:.048-.13*b(41,61)+.13*lift,bend:.14-.11*b(30,52)+.08*hit,pitch:.19*flowLead(f),roll:.64*Math.sin(f*.085),pelvisShift:-2+3*lift,look:[.28,1-1.2*b(37,46)],blink:f>=51&&f<54,headTilt:.09-.18*lift,l:[-32,-52-24*lift],r:[23,-49]},camera)
 const l=left.update(t,{expr:f<198?'shock':f<235?'sus':seal?'focus':'joy',hideArms:[seal,false],face:.12+.53*gaze,look:[.88*gaze+.35*recoil.gaze,.5-.47*gaze],roll:recoil.roll,pitch:-recoil.dip+.1*nod,tilt:-.034*back+.055*gaze+.045*smile,headTilt:-.13*back+.19*gaze+.09*smile,bend:.13*back+.135*nod+.2*(1-close)*Number(rev&&f>290),pelvisShift:recoil.hip-2*gaze,r:[24+10*back+8*close,-55-36*back-46*close],l:[-25-14*gaze,-51-27*gaze-30*close],blink:f>=206&&f<=208},camera)
 const r=right.update(t,{expr:f<172?'sus':f<213?'shock':f<293?'focus':'joy',face:-.1-.55*gaze,tilt:.059*(b(172,180)-b(188,207))-.053*gaze-.05*smile,bend:.09*(b(170,182)-b(186,207))+.14*nod,headTilt:-.2*gaze+.12*nod,look:[-.85*gaze+.32*echo.gaze,.5-.57*gaze],roll:echo.roll,pitch:-echo.dip+.095*nod,blink:f>=228&&f<=231,pelvisShift:echo.hip+1.5*nod,l:[-24-13*close,-54-33*b(172,181)-12*close],r:[29+5*gaze,-49-18*gaze-48*close]},camera)
 animate(t)
 for(const {i,id,person} of crowd){
  const s=i%2?1:-1,q=t*(i===3?.91:1.2)+i
  const time=t-(i<3?2.6:7.9),travel=(act(id,'Walk',time+10).x-act(id,'Walk',10).x)*.01
  person.root.position.set(s*(.88-travel),0,(i<3?-1:1)*((i<3&&rev?5.4:2.62)+(i%3)*.87))
  person.root.rotation.y=s>0?Math.PI:0
  person.update(time+10,{action:'Walk',look:[s,.3],tilt:.037*Math.sin(q*3)},camera)
 }
 jug.visible=pour;pass.visible=!pour&&!rev&&!seal;note.visible=pen.visible=seal
 rigs[0].arm.visible=pour;rigs[1].arm.visible=pass.visible;rigs[2].arm.visible=seal
 const flow=b(1,16)-b(39,55)
 jug.rotation.z=-.15-.54*flow+.052*(b(46,52)-b(52,60))
 const mouth=V(-.096+.039*flow,.944+.026*flow+.017*b(32,44),.378)
 jug.position.copy(mouth).sub(lip.clone().applyEuler(jug.rotation))
 const end=V(-.057,.851+.011*b(12,46),.378)
 const streamEnd=mouth.clone().lerp(end,b(11,16))
 stream.position.lerpVectors(mouth,streamEnd,.5);stream.scale.y=mouth.distanceTo(streamEnd)
 stream.quaternion.setFromUnitVectors(V(0,1,0),mouth.clone().sub(streamEnd).normalize())
 stream.scale.x=stream.scale.z=.45+.6*(b(11,17)-b(38,44))+.058*Math.sin(f*1.73);stream.visible=pour&&f>=12&&f<44
 pool.position.y=.124+.011*b(14,45)
 drops.forEach((m,i)=>{let u=(f-15-i*2.45)/8;m.visible=pour&&u>=0&&u<=1;m.position.copy(end).add(V(.047*u*Math.cos(i*7),.1*u*(1-u),.04*u*Math.sin(i*7)))})
 pass.position.set(.096-.063*lift,.925+.034*lift+.019*hit,.495+.023*b(100,124))
 pass.rotation.set(-.19*(1-lift),.43*(1-lift)-.15*b(135,163),-.19*(1-lift)+.056*hit)
 const progress=b(264,289),[x,y]=curve(progress)
 if(seal)sign(progress);pen.position.set(.33+(x-.5)*.305,.718+.065*(1-b(239,264))+.035*b(289,292),.608+(y-.5)*.423)
 pen.rotation.set(.14,0,-.61-.08*Math.sin(progress*21))
 const contacts=[],targets=[],W=renderer.domElement.width,H=renderer.domElement.height
 function target(id,point,radius,kind='object'){targets.push({id,point,radius,kind})}
 function hold(i,id,socket,sh,pole){
  const grip=rigs[i],hit=grip.solve({socket,shoulder:sh,pole,offset:challengeOffset(T,socket,camera,challenge,W)})
  contacts.push(grip.evidence(id,hit,camera,W,H))
  target(id,socket.getWorldPosition(V()),.04)
 }
 if(pour){hold(0,'jug',handle,a.shoulders[0],V(-.48,-1,-.16));target('puri',V(-.057,.81,.378),.075)}
 if(pass.visible){hold(1,'pass',shaft,a.shoulders[1],V(.47,-1,-.14));target('price',pass.position,.219)}
 if(seal){hold(2,'pen',barrel,l.shoulders[0],V(.58,-1,-.42));target('nib',pen.position,.018)}
 if(rev){target('buyer',l.head,.249,'face');target('friend',r.head,.249,'face')}
 if(pour||shot==='offer')target('vendor',a.head,.251,'face')
 scene.updateMatrixWorld(true)
 const blockers=[]
 root.traverseVisible(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.type!=='PlaneGeometry')blockers.push(m)})
 const boxes=[chef,left,right].map(p=>new T.Box3(V(-.15,.01,-.117),V(.15,1.43,.117)).translate(p.root.position))
 const clearance=probe(T,scene,camera,boxes,m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&m.parent===root)
 if(seal)for(const s of [l,r]){
  const ray=new T.Ray(camera.position,pen.position.clone().sub(camera.position).normalize())
  if(ray.distanceToPoint(s.head)<.31)throw Error('Buyer obscures signature '+f)
 }
 const regions=stage.inspect(targets,blockers)
 const focus=rev?l.head.clone().lerp(r.head,.5):seal?pen.position:pour?mouth:pass.position
 const world={id:'nagpur',...grade.render(camera,focus)}
 c.drawImage(renderer.domElement,0,0,540,960);caption(f)
 return {f,shot,regions,world,...clearance,feet:[a,l,r].flatMap(s=>s.soles.map(p=>p.clone().add(V(0,-.012,0)).toArray())),contacts,contactErrorPx:Math.max(0,...contacts.map(x=>x.px))}
}
