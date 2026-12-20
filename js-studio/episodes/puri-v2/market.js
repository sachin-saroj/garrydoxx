import * as T from './vendor/three.module.js'
import {workshop,cinema} from './lib/world.js'
import {direction} from './lib/direction.js'
export const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,9/16,.025,90)
const w=workshop(T,scene,994)
export const {mesh,box,tube,ring,tex,finish,rand,root}=w
export const V=(...a)=>new T.Vector3(...a),group=(x=0,y=0,z=0,p=root)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
export const grade=cinema(T,renderer,scene,{sun:[-8,4,3],power:3.05,exposure:1.21,saturation:1.15,contrast:1.026,aperture:5.4,density:.033,haze:0xffe3cb})
grade.fill.intensity=1.69
const rim=new T.DirectionalLight(0xffc274,1.14);rim.position.set(2,3,-5);scene.add(rim)
scene.background=new T.Color(0x65c6ff)
const gold=0xffba33,teal=0x06605f,red=0xbd232d,ink=0x2b2031,cream=0xffebba
export function print(x,y,z,width,height,paint,p=root,res=1024){
 const map=tex(res,paint)
 const a=mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true}),x,y,z,p);a.castShadow=false;return a
}
const bricks=finish(0xd1895a,'wood',3),brass=finish(0xf8af44,'metal'),dark=finish(0x814328,'wood')
const road=tex(1024,c=>{
 c.fillStyle='#72576a';c.fillRect(0,0,1024,1024)
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
  c.fillStyle=['#c99b79','#ba836b','#c58f74','#c5937a','#d7a17b'][Math.floor(rand()*5)]
  c.beginPath();c.roundRect(i*128+(j%2)*64,j*64,125,61,6);c.fill()
 }
 for(let i=0;i<48000;i++){c.fillStyle=rand()<.5?'#ffdfb230':'#38182b21';c.fillRect(rand()*1024,rand()*1024,rand()*5,rand()*4)}
},8)
box(0,-.075,0,36,.15,36,new T.MeshStandardMaterial({map:road}))
function wire(points,r,m,p=root){
 return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),22,r,6,false),m,0,0,0,p)
}
const flags=[],motors=[]
for(const s of [-1,1]){
 const lane=group(0,0,s<0?0:1.1);lane.rotation.y=s<0?0:Math.PI
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const h=3.85+rand()*2.7,z=-2.7-i*3.3,g=group(side*(3.02+rand()*.52),0,z,lane)
  g.rotation.y=-side*1.32
  const wall=finish([0xf39965,0xffc052,0x38a9ad,0xd45046,0xe6ad87][(i+(side+1))%5],'stone',2)
  box(0,h/2,-1.12,3.35,h,2.2,wall,g)
  box(0,1.12,0,2.67,2.24,.09,0x302137,g)
  for(let j=0;j<4;j++){
   box(0,.37+j*.37,.05,2.58,.055,.17,dark,g)
   for(let k=0;k<10;k++)box(k*.235-1.1,.51+j*.37,.06,.17,.22,.09,[red,cream,gold,teal][Math.floor(rand()*4)],g)
  }
  for(const x of [-.8,.8]){
   box(x,3.52,.04,.88,1.3,.12,cream,g);box(x,3.52,.12,.74,1.16,.12,teal,g)
   for(let j=0;j<6;j++)box(x,3.13+j*.15,.2,.69,.05,.05,0x164257,g)
  }
  for(const y of [2.83,h])box(0,y,.12,3.41,.15,.54,cream,g)
  for(let k=0;k<14;k++)box(k*.227-1.47,2.11,.38,.23,.065,.86,k%2?cream:side>0?red:teal,g).rotation.x=.31
  box(0,2.56,.04,3.17,.47,.08,ink,g)
  print(0,2.55,.09,3.05,.39,(c,n)=>{c.fillStyle='#ffdc91';c.font='bold 760px Georgia';c.textAlign='center';c.scale(.158,1);c.fillText(['ORANGE MART','MALWA TEA','KIRANA','SWEETS','NAGPUR'][i],3240,791,6230)},g)
 }
 for(let j=0;j<4;j++){
  const z=-2.5-3*j
  wire([[-3,3.9,z],[0,2.84,z+.15],[3,3.6,z]],.011,ink,lane)
  for(let i=-8;i<=8;i++){
   const x=i*.32
   const a=mesh(new T.ConeGeometry(.155,.26,3),[gold,red,teal,cream][(i+j+8)%4],x,2.72+.101*x*x-.05*x,z+.15-.016*x*x,lane)
   a.rotation.z=Math.PI;flags.push(a)
  }
 }
 const gate=group(0,0,-13,lane)
 box(0,2,0,3,4,1.8,0xee844a,gate);box(0,4.1,0,3.4,.24,2,cream,gate)
 for(let j=0;j<3;j++){
  const x=j-1;box(x,1.3,.925,.75,2.5,.15,teal,gate)
  tube(x,2.53,.93,.38,.38,.15,teal,gate).rotation.x=1.57
  box(x,3.47,.93,.61,.49,.15,cream,gate)
 }
 const dome=mesh(new T.SphereGeometry(1.25,28,16),brass,0,4.14,0,gate);dome.scale.y=.88
 tube(0,5.53,0,.02,.09,.84,gold,gate)
 const tree=[]
 for(let i=0;i<510;i++){
  const a=rand()*6.28,r=rand()**.5*1.8
  tree.push([1.64+r*Math.cos(a),2.2+rand()*1.6-.21*r*r,-5+r*Math.sin(a),.165,.116,.17,[0x427346,0x74a52e,0xb4c43d,0x186048][i%4]])
 }
 const crown=w.batch(new T.IcosahedronGeometry(1,0),tree);lane.add(crown)
 tube(1.58,1,-5,.12,.2,2.6,dark,lane)
 const auto=group(-1,0,-4,lane);motors.push(auto)
 box(0,.52,0,1,.59,1.5,0x087053,auto);box(0,1.04,0,1,.55,1.4,0x153140,auto)
 box(0,1.36,0,1.08,.16,1.52,gold,auto);box(0,.78,0,1.03,.2,1.55,gold,auto)
 for(let i of [-1,1]){
  box(i*.46,1,.72,.056,.71,.06,gold,auto)
  tube(i*.33,.54,.768,.095,.095,.06,cream,auto).rotation.x=1.57
  for(let a of [-1,1])tube(.48*i,.21,a*.47,.21,.21,.1,ink,auto).rotation.z=1.57
 }
}
// Teak cart with painted arches, brass edge, striped canvas and hand-tied garlands.
box(0,.382,.55,2.23,.62,.56,teal)
export const top=box(0,.68,.55,2.35,.066,.67,dark)
for(const z of [.242,.858]){
 for(let i=-4;i<=4;i++){
  box(i*.241,.385,z,.213,.462,.032,red)
  box(i*.241,.385,z,.175,.416,.035,0x115052)
  box(i*.241,.39,z,.106,.106,.042,gold).rotation.z=.785
 }
 for(const y of [.16,.61,.684])box(0,y,z,2.35,.022,.062,brass)
}
for(const x of [-1.1,1.1]){
 tube(x,1.386,.48,.024,.03,1.48,brass)
 for(const y of [.82,1.76,1.93])tube(x,y,.48,.042,.042,.08,red)
}
for(let i=-7;i<=7;i++){
 const m=i%2?red:cream,x=.164*i
 box(x,2.05,.4,.165,.065,1.26,m).rotation.x=.13
 tube(x,1.938,1.02,.082,.082,.04,m).rotation.x=1.57
}
const flowers=[]
for(let i=-40;i<=40;i++){
 const x=i*.027
 flowers.push([x,1.86+.08*Math.cos(5.75*x),.986,.033,.037,.04,i%5?0xff8513:gold])
}
w.batch(new T.IcosahedronGeometry(1,1),flowers)
for(let side of [-1,1])for(let j=0;j<3;j++){
 let x=side*(.66+.156*j)
 tube(x,.802,.44,.076,.061,.174,brass)
 ring(x,.886,.44,.077,.007,cream)
 tube(x,.891,.44,.065,.063,.009,[0x723022,0x809c22,0xc65429][j])
 for(let i=0;i<8;i++)mesh(new T.IcosahedronGeometry(.016,1),j===1?0x7ec533:gold,x+.047*Math.cos(i),.897,.44+.048*Math.sin(i))
}
export function animate(t){
 flags.forEach((a,i)=>a.rotation.x=.29*Math.sin(3.1*t+i*.48))
 motors.forEach((a,i)=>{a.position.z=-10.5+(t*1.27+i*2)%5.16;a.position.x=-1.05-.42*Math.sin(t*.85+i)})
}
export const shots=[
 ['pour',0,63,[.12,1.43,2.54,-.04,1.041,.22,43],[-.18,1.21,2.16,-.06,1.049,.22,43],.18],
 ['offer',64,112,[.37,1.21,2.95,.03,1.04,.23,43],[-.15,1.12,2.49,.05,1.026,.18,41],.046],
 ['price',113,164,[-.19,1.23,2.12,.04,1.08,.36,42],[.15,1.16,1.94,.04,1.10,.36,42],-.09],
 ['double',165,236,[.43,1.08,-2.12,0,1.08,1.22,49],[-.33,1.45,-1.54,0,1.12,1.24,54],.1],
 ['seal',237,292,[.31,1.71,.653,.31,.71,.61,45],[.331,1.54,.657,.331,.71,.639,45],0],
 ['deal',293,323,[-.19,1.22,-1.99,0,1.03,1.24,51],[.066,1.29,-1.71,0,1.09,1.18,51],-.038]
].map(([id,start,end,from,to,arc])=>({id,start,end,from,to,arc}))
export const stage=direction(T,camera,shots)
