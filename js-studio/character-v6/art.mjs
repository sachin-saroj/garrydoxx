import {dressSet,landmark} from './lived.mjs'
import * as T from './three.module.js'
import {lightStage} from './stage.mjs'
const random=seed=>()=>((seed=seed*16807%2147483647)/2147483647)
const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,20),ball=new T.SphereGeometry(.5,20,14)
const themes={
 bazaar:[0xffcf82,0xca4a30,0x16777a,0x34516d],
 courtyard:[0xffdaaa,0xad4835,0x6a9890,0x4b5264],
 workshop:[0xc5ccd0,0x97512a,0x235e6b,0x3c3e47],
 hillside:[0xe4b36a,0x734428,0x579652,0x2f5347]
}
export function artDepartment(scene,renderer,{location='bazaar',time='morning',seed=164,title='GALI 7',side=-1,custom=false}={}){
 if(!themes[location]||!Number.isSafeInteger(seed)||seed<=0)throw Error('Invalid art direction')
 const rng=random(seed),[wall,red,teal,ink]=themes[location],cache=new Map()
 const root=new T.Group();scene.add(root)
 const light=lightStage(scene,renderer,{time,radius:245,center:[0,78,-32],side})
 scene.background=new T.Color(time==='night'?0x243164:time==='dusk'?0xffb67d:0x8bd6ff)
 scene.fog=new T.Fog(scene.background,445,1190)
 function material(kind,color){
 const key=kind+color
 if(cache.has(key))return cache.get(key)
 if(!['wood','metal','stone','cloth','tile','paint','brick'].includes(kind))throw Error('Unknown finish '+kind)
 const r=random(seed+cache.size*197),c=document.createElement('canvas')
 c.width=c.height=256
 const k=c.getContext('2d');k.fillStyle='#f8f6f2';k.fillRect(0,0,256,256)
 if(kind==='tile'||kind==='brick'||kind==='wood'){
 const h=kind==='tile'?64:32,w=kind==='brick'?80:kind==='wood'?256:64
 for(let j=0;j<256/h;j++)for(let i=-1;i<256/w;i++){
 const x=i*w+(kind==='brick'?j%2*40:0)
 k.fillStyle='rgba(20,14,36,'+(.015+r()*.11)+')';k.fillRect(x,j*h,w,h)
 k.strokeStyle='#39243842';k.lineWidth=kind==='brick'?3:1;k.strokeRect(x,j*h,w,h)
 }}
 for(let i=0;i<1800;i++){
 k.fillStyle=i%2?'#120b2110':'#ffffff2a'
 k.fillRect(r()*256,r()*256,kind==='wood'?60*r():kind==='metal'?18*r():2,kind==='stone'?3:.85)
 }
 if(kind==='cloth')for(let i=0;i<256;i+=4){k.fillStyle='#37152916';k.fillRect(i,0,1,256);k.fillRect(0,i,256,1)}
 // Broken fibres, edge wear, lichen and fine fissures in the albedo and bump map.
 for(let i=0;i<110;i++){
  const x=256*r(),y=256*r()
  k.beginPath();k.moveTo(x,y)
  const wood=kind==='wood',stone=kind==='stone'||kind==='tile'
  const len=wood?55+r()*160:stone?9+r()*39:3+r()*6
  for(let j=1;j<=9;j++)k.lineTo(x+j*len/9,y+Math.sin(j*.63+i)*(wood?1:3)+(stone?j*1.7:0)+r()*1.6)
  k.strokeStyle=kind==='metal'?'#75320e55':i%3?'#23172e28':'#ffefb845'
  k.lineWidth=.35+r()*(kind==='metal'?2.2:.8);k.stroke()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:kind==='metal'?.06:.24,roughness:kind==='metal'?.35:.85,metalness:kind==='metal'?.46:0})
 cache.set(key,mat);return mat
 }
 function mesh(g,geo,m,x,y,z,w,h,d){
 const a=new T.Mesh(geo,m.isMaterial?m:material('paint',m))
 a.scale.set(w,h,d);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a
 }
 const box=(g,...p)=>mesh(g,cube,...p)
 const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);root.add(g);return g}
 const wood=material('wood',0xa25831),gold=material('metal',0xffc353),iron=material('metal',ink)
 function label(g,text,x,y,z,w,h){
 const c=document.createElement('canvas');c.width=768;c.height=156
 const k=c.getContext('2d');k.fillStyle='#163246';k.fillRect(0,0,768,156);k.lineWidth=6;k.strokeStyle='#ffba48';k.strokeRect(9,9,750,138)
for(let i=0;i<1900;i++){k.fillStyle=i%2?'#e7b47d38':'#00000044';k.fillRect(rng()*768,rng()*156,1+rng()*12,rng()*3)}
 for(const a of [22,746])for(const b of [22,134]){k.fillStyle='#b5a284';k.beginPath();k.arc(a,b,5,0,Math.PI*2);k.fill()}
 box(g,wood,x,y,z-2,w+3,h+3,4)
 k.fillStyle='#ffefbf';k.font='bold 102px Georgia';k.textAlign='center';k.fillText(text,384,113,704)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return box(g,new T.MeshStandardMaterial({map}),x,y,z,w,h,2)
 }
 function prop(type,x,y,z){
 const g=group(x,y,z);g.name=type
 if(type==='dial'){
 for(const [r,d,m] of [[16,0,iron],[15,2,gold],[13,4,0xffefcf]]){
  mesh(g,rod,m,0,0,d,r*2,3,r*2).rotation.x=Math.PI/2
 }
 for(let i=-6;i<=6;i++){
  const a=i*.32
  box(g,i>=4?red:iron,10*Math.sin(a),10*Math.cos(a),6,1,i%3?2:4,1).rotation.z=-a
 }
 g.needle=new T.Group();g.add(g.needle)
 box(g.needle,red,0,5,7,1.3,11,1)
 mesh(g,ball,iron,0,0,8,4,4,3)
 }else if(type==='ledger'){
 box(g,wood,0,0,0,34,39,3)
 box(g,0xfff2d1,0,0,2,31,36,1)
 for(let i=0;i<8;i++)box(g,ink,0,7-i*3,3,27,.22,.15)
 box(g,red,-6,-3,3,.25,23,.15)
 label(g,'HISAAB',0,13,3,29,6)
 }else if(type==='crate'||type==='trunk'){
 box(g,wood,0,15,0,46,30,31)
 for(const s of [-1,1]){
 box(g,iron,s*16,15,0,3,31,32)
 for(let j=0;j<3;j++)mesh(g,ball,gold,s*16,4+j*11,16,2,2,2)
 }
 if(type==='crate')box(g,wood,0,15,16.6,46,4,1).rotation.z=.48
 else{box(g,material('wood',red),0,27,0,48,7,33);box(g,gold,0,22,17,8,9,2)}
 }else if(type==='counter'){
 box(g,wood,0,20,0,98,40,36);box(g,iron,0,42,0,105,4,39)
 for(let i=-1;i<=1;i++){box(g,teal,31*i,20,19,28,33,2);box(g,gold,31*i,29,21,9,2,2)}
 }else if(type==='lamp'){
 mesh(g,rod,iron,0,17,0,1,34,1)
 mesh(g,new T.ConeGeometry(12,9,24),gold,0,0,0,1,1,1)
 mesh(g,ball,new T.MeshBasicMaterial({color:0xffedba}),0,-5,0,10,12,10)
 const lamp=new T.PointLight(0xffb65c,time==='night'?13000:3700,195,1.7);lamp.position.y=-11;g.add(lamp)
 }else if(type==='jar'){
 mesh(g,rod,material('metal',teal),0,13,0,17,26,17)
 for(const h of [2,21,26])mesh(g,rod,gold,0,h,0,18,2,18)
 mesh(g,rod,0xffe9a9,0,12,0,17.3,9,17.3)
 }else if(type==='handle'){
 mesh(g,rod,material('wood',red),0,0,0,5,16,5)
 for(const y of [-8,8])mesh(g,rod,gold,0,y,0,6,2,6)
 g.socket=new T.Object3D();g.add(g.socket)
 }else throw Error('Build the missing prop '+type)
 return g
 }
 // Distant scenery occupies its own plane beyond the architecture, never the walkable ground.
 const sky=document.createElement('canvas');sky.width=2048;sky.height=896
 const sk=sky.getContext('2d'),horizon=sk.createLinearGradient(0,0,0,770)
 const colours=({night:['#081431','#254580','#af7295'],dusk:['#384994','#f88470','#ffe7a4'],morning:['#1f75be','#7eddf7','#ffefcb'],noon:['#136abc','#6bc4ea','#ecf3df']})[time]
 colours.forEach((c,i)=>horizon.addColorStop([0,.62,1][i],c))
 sk.fillStyle=horizon;sk.fillRect(0,0,2048,896)
 const skyRand=random(seed+114)
 for(let i=0;i<68;i++){
  const x=2048*skyRand(),y=75+skyRand()*555,r=24+90*skyRand()
  sk.fillStyle=time==='night'?'#8974bd38':i%2?'#fff4cc66':'#ffddd145'
  sk.beginPath()
  for(let j=-3;j<=3;j++)sk.ellipse(x+j*r*.33,y-r*(.15+skyRand()*.12)*(1-Math.abs(j)/4),r*.6,r*(.14+skyRand()*.19),0,0,Math.PI*2)
  sk.fill()
 }
 for(let layer=0;layer<3;layer++){
  sk.fillStyle=['#645c9466','#4a538e99','#283e71bb'][layer]
  sk.beginPath();sk.moveTo(0,896)
  for(let j=0;j<=160;j++)sk.lineTo(j*13,568+layer*76+51*Math.sin(.16*j+layer)+29*Math.sin(.4*j)+skyRand()*17)
  sk.lineTo(2048,896);sk.fill()
 }
 for(let j=0;j<19;j++){
  const x=610+skyRand()*820,y=206+skyRand()*307,w=4+skyRand()*10
  sk.strokeStyle='#332744a6';sk.lineWidth=2;sk.beginPath();sk.moveTo(x-w,y-3);sk.quadraticCurveTo(x-3,y-4,x,y+3);sk.quadraticCurveTo(x+4,y-4,x+w,y-4);sk.stroke()
 }
 const skyline=new T.CanvasTexture(sky);skyline.colorSpace=T.SRGBColorSpace
 const wallSky=new T.Mesh(new T.PlaneGeometry(2200,960),new T.MeshBasicMaterial({map:skyline,fog:false}))
 wallSky.position.set(0,374,-760);root.add(wallSky)
 const floor=material(location==='hillside'?'stone':'tile',location==='workshop'?0x788897:location==='courtyard'?0xbc7660:0xd6a271)
 floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(7,5)
 if(!custom)box(root,floor,0,-5,0,1200,10,860)
 // Painted ground decoration follows the perspective and receives shadows.
 if(!custom&&(location==='courtyard'||location==='bazaar')){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
  const c=canvas.getContext('2d');c.translate(512,512)
  const ring=(r,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
  ring(428,118,'#872341');ring(365,8,'#ffdf82');ring(490,8,'#ffe7aa');ring(321,3,'#ffd38a')
  for(let i=0;i<48;i++){
   c.rotate(Math.PI/24);c.fillStyle=i%2?'#ef8536':'#ffe8ae'
   c.beginPath();c.moveTo(376,0);c.quadraticCurveTo(422,-43,476,0);c.quadraticCurveTo(422,43,376,0);c.fill()
   c.fillStyle='#29656e';c.beginPath();c.arc(424,0,10,0,6.29);c.fill()
   c.fillStyle='#ffe6af';c.beginPath();c.arc(342,0,6,0,6.29);c.fill()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const mosaic=new T.Mesh(new T.PlaneGeometry(296,296),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1}))
  mosaic.rotation.x=-Math.PI/2;mosaic.position.set(0,.22,10);mosaic.receiveShadow=true;root.add(mosaic)
 }
 function tree(x,z){
 const g=group(x,0,z)
 mesh(g,rod,wood,0,55,0,12,110,12)
 for(const s of [-1,1])mesh(g,rod,wood,s*18,90,0,7,68,7).rotation.z=-s*.67
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({flatShading:true}),100)
 const a=new T.Object3D()
 for(let i=0;i<100;i++){
 const t=rng()*6.283,r=rng()*72;a.position.set(Math.cos(t)*r,136+40*rng()-.48*r,Math.sin(t)*r)
 a.scale.set(19,12+12*rng(),17);a.rotation.y=t;a.updateMatrix()
 leaves.setMatrixAt(i,a.matrix);leaves.setColorAt(i,new T.Color().setHSL(.22+rng()*.09,.56,.19+rng()*.24))
 }
 leaves.castShadow=true;g.add(leaves)
 }
 if(custom)return {root,light,prop,material,label,box,tree,skyline}
 for(let i=-4;i<=4;i++){
 const x=i*127,h=110+155*rng()
 if(location==='hillside'){
 const rock=new T.PlaneGeometry(175,340,20,30)
 const pos=rock.attributes.position
 for(let j=0;j<pos.count;j++){
 const u=pos.getX(j),v=pos.getY(j),q=v/340+.5
 pos.setXYZ(j,u, -38+q*(h+75+35*Math.sin((u+x)/68)+8*Math.sin((u+x)/13)+rng()*6),-q*230+rng()*18)
 }
 rock.computeVertexNormals()
 mesh(root,rock,new T.MeshStandardMaterial({color:0x367883,flatShading:true,side:T.DoubleSide}),x,0,-346,1,1,1)
 tree(x,-200-rng()*120);continue
 }
 const g=group(x,0,-260-rng()*50)
 box(g,material(i%2?'brick':'stone',[wall,teal,red][(i+6)%3]),0,h/2,0,126,h,135)
 box(g,wood,0,h,0,134,7,146)
 for(let j=48;j<h-20;j+=69)for(const s of [-1,1]){
 box(g,ink,30*s,j,69,38,49,4)
 box(g,time==='night'?0xffab45:0x56869d,30*s,j,72,32,43,3)
 for(const t of [-1,0,1])box(g,wood,30*s+t*17,j,74,2,46,2)
 box(g,wall,30*s,j-25,74,45,5,15)
 }
 }
 if(location==='hillside'){
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),630)
 const m=new T.Object3D()
 for(let i=0;i<630;i++){
 const z=-rng()*280,x=(rng()-.5)*860,r=Math.abs(x)<60?1+rng()*3:2+rng()*15
 m.position.set(x,r*.17,z-20);m.rotation.set(rng(),rng(),rng());m.scale.set(r,r*.65,r*.7);m.updateMatrix()
 stones.setMatrixAt(i,m.matrix);stones.setColorAt(i,new T.Color(i%2?0x847865:0x72a142))
 }
 stones.castShadow=true;root.add(stones)
 }else if(location==='courtyard'){
 const plaster=material('stone',0xf3b273)
 for(const x of [-220,-110,0,110,220]){
 box(root,plaster,x,88,-110,15,176,24)
 for(const y of [9,21,136,152])box(root,red,x,y,-110,22,7,31)
 if(x<220){
 const arch=new T.TorusGeometry(55,8,8,28,Math.PI)
 mesh(root,arch,plaster,x+55,128,-111,1,1,1)
 for(let j=0;j<8;j++)box(root,wood,x+7+j*14,24,-122,4,48,6)
 box(root,wood,x+55,48,-122,110,5,9)
 }
 }
 box(root,red,0,196,-110,495,20,31)
 for(const y of [181,189,206])box(root,y===189?teal:plaster,0,y,-110,500,4,36)
 for(let j=-15;j<=15;j++){
  box(root,plaster,j*16,215,-110,10,16,15)
  mesh(root,ball,plaster,j*16,223,-110,10,8,15)
 }
 for(const x of [-165,-55,55,165]){
  mesh(root,new T.TorusGeometry(59,1.6,8,32,Math.PI),gold,x,128,-101,1,1,1)
  for(let j=1;j<16;j++){
   const a=j*Math.PI/16
   mesh(root,ball,j%2?teal:red,x+55*Math.cos(a),128+55*Math.sin(a),-101,4,4,3)
  }
 }
 for(const s of [-1,1]){
  const pavilion=group(s*132,0,-234)
  for(const dx of [-30,30]){
   box(pavilion,red,dx,253,0,11,99,12)
   for(const h of [220,293])box(pavilion,plaster,dx,h,0,16,6,15)
  }
  for(let j=-2;j<=2;j++)box(pavilion,iron,12*j,228,0,3,29,4)
  box(pavilion,plaster,0,242,0,60,5,8)
  box(pavilion,red,0,301,0,94,5,75)
  box(pavilion,iron,0,304,0,85,7,72)
  mesh(pavilion,new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2),material('paint',0x175264),0,307,0,37,34,32)
  mesh(pavilion,new T.ConeGeometry(4,26,12),gold,0,350,0,1,1,1)
  for(let j=0;j<3;j++){
   const pot=group(s*(99+19*j),0,56-61*j)
   mesh(pot,new T.CylinderGeometry(12,8,21,16),material('stone',0xa84026),0,11,0,1,1,1)
   mesh(pot,rod,plaster,0,20,0,26,3,26)
   for(let k=0;k<19;k++){
    const a=k*2.4,h=10+12*skyRand()
    const leaf=mesh(pot,ball,k%2?0x207556:0x688d37,8*Math.sin(a),22+h/3,8*Math.cos(a),5,h,4)
    leaf.rotation.z=-.86*Math.sin(a);leaf.rotation.x=.75*Math.cos(a)
    if(k%4===0)mesh(pot,ball,0xffad18,11*Math.sin(a),33+h/3,10*Math.cos(a),6,6,6)
   }
  }
 }
 for(let i=-3;i<=3;i++)prop('lamp',i*110+55,154,-113)
 tree(-170,-160);tree(132,-183)
 }else{
 const indoor=location==='workshop'
 if(indoor){
 box(root,material('brick',wall),0,168,-119,900,336,8)
 for(let j=-5;j<=5;j++){
  box(root,iron,j*72,260,-109,7,164,11)
  for(let i=-1;i<=1;i++)box(root,teal,j*72+18*i,267,-112,16,58,4)
  box(root,wood,j*72,231,-100,74,8,23)
 }
 for(let j=0;j<3;j++)box(root,j===2?gold:iron,0,14+10*j,-104,900,5,8)
 for(const s of [-1,1]){
 box(root,wood,53*s,104,-111,74,89,5)
 for(let k=-2;k<=2;k++){
 const x=53*s+k*12
 box(root,iron,x,108,-105,4,42-k*4,3)
 mesh(root,new T.TorusGeometry(4,1.8,8,16),gold,x,130-k*2,-104,1,1,1)
 box(root,red,x,91+k*2,-104,6,15,4)
 }
 }
 }
 for(const s of [-1,1]){
 if(!indoor)tree(s*144,-156)
 box(root,wood,s*110,104,-72,8,208,9)
 prop('lamp',s*83,173,-50)
 if(location==='bazaar'||indoor){
 prop('counter',s*130,0,-76)
 for(let k=0;k<3;k++){
 box(root,wood,s*135,44+36*k,-85,102,3,26)
 for(let j=-1;j<=1;j++)prop('jar',s*135+j*26,46+36*k,-84)
 }}
 }
 for(let i=-10;i<=10;i++){
 const m=indoor?iron:material('cloth',i%2?red:0xffdf95)
 box(root,m,i*19,211,-74,19,4,100).rotation.x=.15
 box(root,m,i*19,197,-25,19,14,3)
 }
 if(title)label(root,title,0,176,-79,128,26)
 }
 // Roof silhouettes and overhead festoons in the outer plane.
 if(!custom&&(location==='courtyard'||location==='bazaar')){
 for(let i=-4;i<=4;i++){
 const h=100+((i+5)*71%119),x=i*98
 const stucco=material('stone',i%2?0xcd8362:0xffdaa0)
 box(root,stucco,x,h/2,-310,96,h,80)
 for(const y of [h,h-7])box(root,iron,x,y,-310,101,3,87)
 for(let j=-1;j<=1;j++){
 box(root,teal,x+j*29,h-31,-269,17,29,3)
 box(root,wood,x+j*29,h-46,-266,24,3,8)
 for(let k=-1;k<=1;k++)box(root,iron,x+j*29+5*k,h-31,-267,1,29,1)
 }
 }
 for(let i=-15;i<=15;i++){
 const y=183+i*i*.21
 box(root,iron,i*15,y,-58,16,.75,1).rotation.z=i*.028
 mesh(root,new T.ConeGeometry(7,13,3),material('cloth',[red,teal,0xffca46][(i+15)%3]),i*15,y-6,-58,1,1,.17).rotation.z=Math.PI
 }
 }
 const art={root,light,prop,material,label,box,tree,landmark}
 const updates=[]
 art.dress=anchors=>updates.push(dressSet(T,art,anchors))
 art.animateDetails=t=>updates.forEach(update=>update(t))
 return art
}
