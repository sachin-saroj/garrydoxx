import * as T from './three.module.js'
export function shop(scene,{houseLights=true}={}){
 scene.background=new T.Color(0x95dffc)
 const light=new T.DirectionalLight(0xffe4b5,2.08)
 light.position.set(-136,275,240);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-330,right:330,top:300,bottom:-300,near:1,far:930})
 light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.34;light.shadow.bias=-.00025
 if(houseLights)scene.add(light,new T.HemisphereLight(0xfff9e8,0xffcfaf,1.32))
 const cube=new T.BoxGeometry(),jar=new T.CylinderGeometry(1,1,1,14)
 const cache=new Map()
 function mat(col){if(col.isMaterial)return col
 if(!cache.has(col))cache.set(col,new T.MeshStandardMaterial({color:col}))
 return cache.get(col)}
 function box(x,y,z,w,h,d,col,geo=cube){
 const a=new T.Mesh(geo,mat(col));a.position.set(x,y,z);a.scale.set(w,h,d);a.castShadow=a.receiveShadow=true;scene.add(a);return a}
 function texture(w,h,fn){const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'));const m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return new T.MeshStandardMaterial({map:m})}
 function label(x,y,z,w,h,s,bg,fg){
 const m=texture(768,180,c=>{c.fillStyle=bg;c.fillRect(0,0,768,180);c.lineWidth=6;c.strokeStyle=fg;c.strokeRect(10,10,748,160);c.textAlign='center';c.fillStyle=fg;c.font='900 116px Georgia';c.fillText(s,384,126,695)})
 return box(x,y,z,w,h,2,m)}
 let seed=12;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const wood=texture(1024,256,c=>{c.fillStyle='#99512b';c.fillRect(0,0,1024,256);for(let i=0;i<4100;i++){c.fillStyle=i%2?'#3215201a':'#ffbb6719';c.fillRect(rand()*1024,rand()*256,rand()*99,rand()*3)}})
 const floor=texture(1024,1024,c=>{c.fillStyle='#865042';c.fillRect(0,0,1024,1024)
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.fillStyle=(j+i)%2?'#eec590':'#e3a678';c.fillRect(128*i+1,128*j+1,126,126)}
 for(let i=0;i<6800;i++){c.fillStyle='#732c201a';c.fillRect(rand()*1024,rand()*1024,4,3)}})
 floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(3,2)
 box(0,-4,0,1200,8,800,floor)
 box(0,110,-161,880,268,22,0x317e80)
 for(let x=-320;x<=320;x+=160){
 box(x,91,-139,159,186,16,wood)
 for(let y=22;y<180;y+=39){
 box(x,y,-119,160,5,43,wood)
 box(x,y+1,-96,161,1,2,0xe5a65c)
 for(let j=0;j<9;j++){
 let xx=x+j*16-64,h=16+rand()*15,col=[0xe6ab42,0x962739,0x246f7d,0x77ae93,0x3468a0,0xe07036][Math.floor(rand()*6)]
 if((j+x)%3){box(xx,y+3+h/2,-113,6,h,6,col,jar);box(xx,y+4+h,-113,6.3,3,6.3,0xffcd7a,jar);box(xx,y+3+h/2,-113,6.2,7,6.2,0xfcedb5,jar)}
 else {box(xx,y+3+h/2,-113,14,h,14,col);box(xx,y+4+h/2,-105,11,6,1,0xffeac0)}
 }}
 box(x-76,95,-109,7,199,32,wood)}
 for(let x of [-230,-114,114,230]){
 box(x,115,-41,11,232,16,0x1a5962)
 for(let y of [10,182,197])box(x,y,-41,14,8,19,0xd3953e)
 for(let j=0;j<7;j++)box(x-12,184-j*14,-35,12,13,2,j%2?0xe9bd26:0xb63028).rotation.z=.09*Math.sin(j)
 }
 box(0,215,-55,840,40,39,wood)
 label(0,213,-33,206,37,'SHANTI   KIRANA','#155056','#ffe4a2')
 for(let i=-25;i<=25;i++){
 let col=i%2?0xb9362d:0xffda91
 box(i*18,243,-12,18,6,89,col).rotation.x=.18
 box(i*18,228,30,18,16,3,col)
 }
 const counter=[]
 counter.push(box(0,22,31,276,44,27,wood),box(0,44,30,284,5,39,0x482524))
 for(let x=-114;x<=114;x+=38)counter.push(box(x,21,45,33,31,1,0x733c29),box(x,21,46,30,28,1,wood))
 for(let x of [-133,-123,123,133]){
 counter.push(box(x,60,23,8,27,8,x<0?0xca6c2c:0x9b3340,jar),box(x,75,23,8.4,4,8.4,0xf5c261,jar),box(x,60,23,8.2,11,8.2,0xffdf9e,jar))}
 // Catch light along the edge and add shadow breaks under the shelf lip.
 for(let x of [-109,109]){
 box(x,189,-8,1.8,63,2,0x252437)
 box(x,156,-8,12,10,9,0xbb7a27)
 const bulb=box(x,151,-8,6,7,6,new T.MeshBasicMaterial({color:0xffe8a1}),new T.SphereGeometry(1,12,8))
 const glow=new T.PointLight(0xffb856,3700,162,1.7);glow.position.set(x,146,-26);scene.add(glow)
 }
 counter.push(box(0,44,50,284,1.6,2,0xe89848))
 for(let x=-116;x<=116;x+=38)counter.push(box(x,28,49,6,2,3,0xf5b84a))
 return show=>counter.forEach(a=>a.visible=show)
}
