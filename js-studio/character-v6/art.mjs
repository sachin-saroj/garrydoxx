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
export function artDepartment(scene,renderer,{location='bazaar',time='morning',seed=164,title='GALI 7',side=-1}={}){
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
 k.fillStyle='#ffefbf';k.font='bold 102px Georgia';k.textAlign='center';k.fillText(text,384,113,704)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return box(g,new T.MeshStandardMaterial({map}),x,y,z,w,h,2)
 }
 function prop(type,x,y,z){
 const g=group(x,y,z);g.name=type
 if(type==='crate'||type==='trunk'){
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
 const floor=material(location==='hillside'?'stone':'tile',location==='workshop'?0xa39f97:0xe7b985)
 floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(7,5)
 box(root,floor,0,-5,0,1200,10,860)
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
 for(let i=-3;i<=3;i++)prop('lamp',i*110+55,154,-113)
 tree(-170,-160);tree(132,-183)
 }else{
 const indoor=location==='workshop'
 if(indoor){
 box(root,material('brick',wall),0,119,-119,640,238,8)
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
 label(root,title,0,176,-79,128,26)
 }
 return {root,light,prop,material,label,box,tree}
}
