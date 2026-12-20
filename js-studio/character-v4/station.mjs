import * as T from './three.module.js'
export function station(scene){
 scene.background=new T.Color(0x87d5ff)
 scene.fog=new T.FogExp2(0xbce1ed,.00036)
 const sun=new T.DirectionalLight(0xffe4be,2.2);sun.position.set(-90,1250,740);sun.target.position.set(650,0,0)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-1480,right:1480,top:1100,bottom:-1100,near:1,far:3800});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=1.2;sun.shadow.bias=-.00025
 scene.add(sun,sun.target,new T.HemisphereLight(0xfffbfa,0xe4b491,1.55))
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),cache=new Map()
 function mat(color){if(color.isMaterial)return color;if(!cache.has(color))cache.set(color,new T.MeshStandardMaterial({color,roughness:.82}));return cache.get(color)}
 function mesh(geo,m,x,y,z,p=scene){let o=new T.Mesh(geo,mat(m));p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
 function box(x,y,z,w,h,d,m,p){let a=mesh(cube,m,x,y,z,p);a.scale.set(w,h,d);return a}
 function orb(x,y,z,w,h,d,m,p){let a=mesh(ball,m,x,y,z,p);a.scale.set(w,h,d);return a}
 function tex(w,h,paint){let cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'));let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshStandardMaterial({map,roughness:.92})}
 function label(x,y,z,w,h,words,bg,fg,p){
 let m=tex(768,256,c=>{c.fillStyle=bg;c.fillRect(0,0,768,256);c.strokeStyle=fg;c.lineWidth=10;c.strokeRect(11,11,746,234);c.fillStyle=fg;c.textAlign='center';c.font='bold 155px Arial';c.fillText(words,384,181,675)})
 return mesh(new T.PlaneGeometry(w,h),m,x,y,z,p)
 }
 const floor=tex(2048,2048,c=>{
 let seed=7;let r=()=>((seed=seed*16807%2147483647)/2147483647)
 c.fillStyle='#a97558';c.fillRect(0,0,2048,2048)
 for(let x=0;x<2048;x+=256)for(let y=0;y<2048;y+=256){
 c.fillStyle=['#d8a479','#edc397','#d7a07c','#e3ae84'][Math.floor(4*r())];c.fillRect(x+2,y+2,253,253);c.fillStyle='#ffe5b6';c.fillRect(x+3,y+3,251,2)}
 for(let j=0;j<120000;j++){c.fillStyle=j%2?'#86351c24':'#ffefcd38';c.fillRect(r()*2048,r()*2048,1+r()*5,2)}
 })
 floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(5,1.25)
 box(610,-21,50,5400,42,1350,floor)
 box(610,1,-527,5400,3,46,0xf5b729)
 for(let i=-1000;i<2900;i+=66)box(i,3,-532,32,3,7,0xbf812a)
 box(670,-98,-1050,6200,40,860,0x776866)
 for(let z of [-772,-1000])box(700,-59,z,6000,29,17,0x423839)
 for(let x=-1700;x<3500;x+=88)box(x,-78,-900,46,15,516,0x66554b)
 for(let x=-2600;x<4300;x+=345){
 let h=340+165*Math.sin(x)
 box(x,h/2,-2380,343,h,290,0x809bb1)
 for(let j=0;j<4;j++)box(x-120+j*75,h-70,-2225,40,70,15,0x455e73)
 orb(x,235,-1730,246,194+74*Math.sin(x*8),194,0x568961)
 orb(x+35,310,-1640,148,125,123,0x84ad51)
 orb(x,850+120*Math.cos(x),-3150,380,50,110,0xf6f7ee)
 }
 const train=new T.Group();scene.add(train)
 for(let j=-3;j<=4;j++){
 let x=1510*j
 box(x,173,-970,1495,380,300,0x225e8c,train)
 box(x,367,-970,1484,38,290,0x9fbfc9,train)
 box(x,201,-815,1495,161,14,0x81bccc,train)
 box(x,89,-817,1490,13,12,0xf7c45c,train)
 for(let h=-590;h<565;h+=154){
 box(x+h,205,-799,133,127,15,0xe3e4d5,train)
 box(x+h,205,-787,121,114,15,0x234458,train)
 orb(x+h-17,202+9*Math.sin(h),19-798,19,24,7,0xb58960,train)
 orb(x+h-17,162,-777,31,18,5,0x477681,train)
 for(let k of [168,199,230])box(x+h,k,-769,122,4,6,0x648798,train)
 }
 for(let v of [-1,1]){
 box(x+v*679,164,-805,115,331,33,0x19406a,train)
 box(x+v*679,222,-784,80,120,12,0x142f47,train)
 orb(x+v*559,-19,-880,48,48,40,0x292838,train)
 }
 label(x,43,-809,305,48,'INDIAN RAILWAYS','#245b87','#ffeca5',train)
 }
 const iron=0x214054,trim=0xca8848
 for(let x of [-380,589,1080,1770]){
 box(x,377,-326,43,754,53,iron)
 box(x,60,-326,71,120,78,0x19364a)
 for(let h of [123,563,605])box(x,h,-326,59,15,64,trim)
 for(let d of [-1,1])box(x+d*84,675,-326,19,253,32,iron).rotation.z=-d*.79
 }
 for(let z=-500;z<265;z+=64)box(640,821,z,4100,24,62,0x406273)
 for(let z of [-453,-322,130])box(640,766,z,4200,80,41,iron)
 box(660,726,-298,4150,10,15,trim)
 for(let x of [-178,711,1590]){
 for(let d of [-1,1])box(x+76*d,703,-273,6,125,6,iron)
 label(x,647,-265,229,86,'PLATFORM  2','#123155','#ffdc87')
 }
 for(let x of [58,1130]){
 box(x,716,-261,9,130,9,iron)
 orb(x,643,-261,61,61,14,iron);orb(x,643,-249,53,53,8,0xffe4ac)
 for(let j=0;j<12;j++){let a=j*Math.PI/6;box(x+43*Math.sin(a),643+43*Math.cos(a),-239,3,9,3,iron).rotation.z=-a}
 box(x+9,657,-238,5,35,3,iron).rotation.z=-.56;box(x-11,643,-238,24,6,4,iron)
 }
 for(let x of [-153,658,1126]){
 for(let i of [-126,126]){box(x+i,93,-260,16,186,19,iron);box(x+i,42,-187,17,84,17,iron)}
 for(let i=0;i<3;i++){box(x,106+i*36,-250,325,31,16,0xa74729);box(x,84,-239+29*i,325,12,26,0xc16b38)}
 }
 const commuters=[]
 for(const [x,color,hat] of [[-176,0xad4232,1],[571,0x327567,0],[842,0xe69d44,1],[1710,0x965077,0]]){
 const person=new T.Group();scene.add(person);person.position.set(x,0,-410)
 const torso=new T.Group();person.add(torso);torso.position.y=176
 const dark=0x27233a
 for(const i of [-1,1]){
 box(i*25,91,0,10,169,12,dark,person)
 orb(i*25+8,10,0,22,11,16,0x342331,person)
 box(i*43,-58,3,8,114,9,dark,torso).rotation.z=i*.14
 orb(i*51,-111,2,11,13,10,0xffdda7,torso)
 }
 box(0,4,0,78,109,55,color,torso)
 orb(0,-49,0,40,10,28,dark,torso)
 orb(0,98,0,58,58,48,dark,torso)
 orb(0,91,7,54,52,47,0xfff4df,torso)
 for(let d of [-1,1]){
 orb(d*17,94,52,4,6,3,dark,torso)
 box(d*17,103,51,17,3,3,dark,torso)
 }
 box(0,74,52,12,3,3,dark,torso)
 if(hat){orb(0,139,1,59,24,51,color,torso);box(6,126,28,120,6,62,dark,torso)}
 else orb(-41,139,-23,25,29,26,dark,torso)
 box(52,-148,0,79,66,44,0x784130,torso)
 for(let d of [24,78])box(d,-148,23,6,67,3,0xebae5a,torso)
 commuters.push(t=>{torso.rotation.z=.036*Math.sin(t*2+x);person.rotation.y=.38*Math.sin(x+t*.74)})
 }
 for(let x of [-343,731,1023,1685]){
 for(let j=0;j<2;j++){
 const y=36+69*j,w=121-j*16
 box(x,y,-135,w,66,73,j?0xa75132:0x344b51)
 box(x,y+10,-97,w,4,5,0x33242b)
 for(let i of [-1,1])box(x+35*i,y,-96,8,65,4,0xf2ba6f)
 box(x,y+36,-132,40,8,9,0x35202d)
 }
 }

 // Mail slot is a gap between two volumes. The upper lip hides the crease.
 const red=0xc62426
 box(1468,154,-67,138,308,130,red);box(1468,354,-67,138,43,130,red)
 box(1468,20,-66,156,40,148,0x402939);box(1468,377,-66,157,19,148,0x492237)
 orb(1468,384,-67,70,40,66,red)
 box(1468,320,-34,135,24,22,0x241424)
 for(let x of [1405,1531])box(x,320,-60,12,28,112,red)
 label(1468,247,0,121,56,'POST','#b82522','#fff4c8')
 label(1468,111,0,100,32,'RAIL MAIL','#bd2019','#ffe484')
 const led=orb(1468,169,2,10,10,5,0x523536)
 return {tick(t){commuters.forEach(fn=>fn(t));train.position.x=840-157*t-8*t*t;led.material=mat(t>12.29?0x82ed91:0x523536)},mesh,box,orb,tex}
}
