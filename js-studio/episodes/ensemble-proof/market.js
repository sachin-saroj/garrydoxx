import * as T from './vendor/three.module.js'
export const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(810,1440);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
let scene=new T.Scene(),camera=new T.PerspectiveCamera(53,9/16,.05,50)
scene.background=new T.Color(0xffe3ae);scene.fog=new T.FogExp2(0xffdbab,.047)
let seed=164,R=()=>((seed=seed*16807%2147483647)/2147483647)
let sun=new T.DirectionalLight(0xffe0b4,2.16)
sun.position.set(-4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{top:9,bottom:-9,left:-9,right:9,near:.1,far:30});sun.shadow.normalBias=.008;sun.shadow.bias=-.00025
scene.add(sun,new T.HemisphereLight(0xfff7ee,0x978cbb,1.65))
let mats=new Map(),unit=new T.BoxGeometry(),round=new T.SphereGeometry(1,9,7)
function mesh(geo,col,x,y,z,w,h,d){
 if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial(col.isTexture?{map:col}:{color:col}))
 const o=new T.Mesh(geo,mats.get(col));o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;scene.add(o);return o
}
function box(x,y,z,w,h,d,c){return mesh(unit,c,x,y,z,w,h,d)}
function orb(x,y,z,r,c){return mesh(round,c,x,y,z,r,r,r)}
function tex(w,h,bg,fn,n=35000){
 let el=document.createElement('canvas');el.width=w;el.height=h;let g=el.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);fn(g)
 for(let i=0;i<n;i++){g.fillStyle=R()<.5?'#2d172415':'#ffeccc24';g.fillRect(R()*w,R()*h,1+R()*2,1+R())}
 let m=new T.CanvasTexture(el);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
const road=tex(1024,1024,'#b88b72',g=>{
for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
 let x=128*i+j%2*64,y=j*64
 g.fillStyle=['#d8aa83','#e0b28e','#d7a786','#d1a186','#dba984'][Math.floor(R()*5)]
 g.fillRect(x+1,y+1,126,62);g.fillStyle='#f5cba1';g.fillRect(x+2,y,125,2)
 for(let i=0;i<14;i++){g.fillStyle='#6e422d24';g.fillRect(x+R()*127,y+R()*60,R()*8,1.5)}
}},165000)
road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(4,4)
box(0,-.05,-3,22,.1,22,road)
const colors=[0xe74930,0xfdb932,0x25a599,0x68995b,0xbd2e42,0x3988ba]
function letters(txt,bg,sub){
return tex(1024,200,bg,g=>{g.strokeStyle='#ffd580';g.lineWidth=6;g.strokeRect(12,12,1000,176);g.fillStyle='#fff0bd';g.textAlign='center';g.font='900 100px Georgia';g.fillText(txt,512,114,950);g.font='bold 35px Nirmala UI';g.fillStyle='#ffcc72';g.fillText(sub,512,163,920)},12000)}
const mint=0x14615b,cream=0xffe7b0,wood=0x89412c
function shop(x,z,label,c){
 box(x,3,z-.8,4.32,6,1.5,c);box(x,1.35,z,4,2.69,.12,0x40242a)
 for(let i of [-1,1]){
 box(x+2*i,1.6,z+.13,.24,3.3,.37,cream)
 box(x+2*i,.55,z+.18,.26,1.1,.39,mint)
 for(let u of [0,1,2])box(x+2*i,2.35+u*.12,z+.14,.32,.06,.42,wood)
 let X=x+i*.91
 box(X,4.66,z,1.25,1.65,.16,cream);box(X,4.66,z+.09,1.08,1.51,.12,mint)
 for(let j=0;j<10;j++)box(X,4.05+j*.14,z+.18,1.03,.068,.067,0x307970)
 box(X,4.65,z+.22,.05,1.5,.08,0x1b4343)
 }
 box(x,3.5,z,4.36,.16,.6,cream);box(x,3.04,z+.18,3.95,.77,.12,letters(label,label=='FARAH BAKES'?'#125852':'#932f2e','•   केक     /     चाय     /     मिठाई   •'))
 for(let k=0;k<16;k++){
 let X=x-1.86+k*.248,clr=k%2?cream:0xd33524
 box(X,2.54,z+.54,.25,.045,1.04,clr).rotation.x=.27
 box(X,2.305,z+1.04,.25,.22,.04,clr)
 }
 for(let j=0;j<3;j++){
 let y=.97+j*.415
 box(x,y,z+.23,3.79,.055,.35,wood)
 for(let k=0;k<15;k++){
 let X=x-1.65+k*.234,clr=colors[Math.floor(R()*6)],h=.17+.17*R()
 box(X,y+h/2+.03,z+.22,.182,h,.2,clr)
 box(X,y+h*.5+.045,z+.325,.147,h*.38,.01,cream)
 }}
 box(x,.39,z+.66,3.76,.78,.6,wood)
 for(let k=0;k<19;k++)box(x-1.75+.194*k,.4,z+.98,.181,.68,.048,k%2?0xa75532:0x994228)
 for(let q=0;q<4;q++){
 let X=x-1.33+.26*q
 let jar=orb(X,1.075,z+.75,.132,[0x991e3d,0xf2b32c,0x419277,0xea5e25][q]);jar.scale.y=.184
 box(X,1.24,z+.75,.18,.054,.176,0xffd98e)
 box(X,1.07,z+.883,.127,.079,.01,cream)
}
box(x,.83,z+.67,3.91,.11,.8,0x462635)
 for(let i of [-1,1])for(let q=0;q<7;q++){
 let y=2.05-.18*q
 box(x+1.5*i,y,z+.87,.16,.175,.04,colors[q%3])
 box(x+1.5*i,y,z+.895,.09,.071,.01,cream)}
 for(let j=0;j<4;j++)for(let k=0;k<4-j;k++)orb(x+.73+k*.2+j*.1,.98+j*.151,z+.81,.11,0xf69220)
}
shop(-.2,-5,'FARAH BAKES',0xffbb65);shop(-4.51,-4,'CHAI',0x4aa69b);shop(4.11,-4.75,'MITHAI',0xfc8758)
const flags=[]
for(let k=0;k<18;k++){
 let x=-3.65+.43*k,h=2.94+.06*x*x
 box(x,h,-2.53,.45,.016,.016,wood).rotation.z=x*.12
 let flag=mesh(new T.ConeGeometry(.19,.32,3),colors[k%5],x,h-.155,-2.53,1,1,.15)
 flag.rotation.x=Math.PI;flags.push(flag)
}
for(let i of [-1,1]){
 const x=i*2.42
 box(x,1.94,-1.8,.2,3.88,.2,wood)
 for(let k=0;k<68;k++)orb(x+R()*1.75-.85,2.29+R()*1.8,-2.2+R(),.15+R()*.3,[0x49854a,0x77a343,0x357654,0x93b332][k%4])
 for(let j=0;j<2;j++){
 let X=i*(2.02+j*.25),z=-.45+j*.58
 box(X,.23,z,.74,.44,.65,0x663229)
 for(let k=0;k<3;k++)box(X,.09+k*.155,z+.34,.82,.11,.04,0xbc7446)
 for(let k=0;k<18;k++)orb(X+R()*.64-.32,.46+R()*.12,z+R()*.51-.27,.087,j?0x8fb42d:0xea5520)
 }}
for(let i=0;i<80;i++)box(R()*6-3,.004,1.5-R()*6,.032+R()*.06,.005,.026,i%2?0xbd6940:0xd4a332).rotation.y=R()*6
export function project(x,y,z){const v=new T.Vector3(x,y,z).project(camera);return [(1+v.x)*270,(1-v.y)*480]}
export function drawWorld(ctx,t,x,y,z,aim,high){
 camera.position.set(x,y,z);camera.lookAt(aim,high,0)
 flags.forEach((v,i)=>v.rotation.z=.14*Math.sin(3*t+i*.55))
 renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0,540,960)
}
export {scene,camera,T}
