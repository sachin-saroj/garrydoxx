import * as T from './three.module.js'
import {ramp,track} from './acting.mjs'
// Contact positions live in object space. Project to actor plane only after camera placement.
export function targets(camera,obj,locals){
 obj.updateMatrixWorld(true)
 return locals.map(p=>{
 const v=obj.localToWorld(new T.Vector3(...p)),d=camera.position.z/(camera.position.z-v.z)
 return [camera.position.x+(v.x-camera.position.x)*d,-camera.position.y-(v.y-camera.position.y)*d]
 })
}
export function props(scene,cinema=false){
 const dark=new T.MeshBasicMaterial({color:0x221828,side:T.BackSide})
 const skin=new T.MeshBasicMaterial({color:0xfff6e6})
 function mesh(p,g,m,x,y,z){
 let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=true;return o}
 function label(title,bg,fg,bag){
 let cv=document.createElement('canvas');cv.width=512;cv.height=512;let c=cv.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,512,512)
 c.fillStyle='#ffda62';for(let y of [16,470])c.fillRect(0,y,512,23)
 c.lineWidth=13;c.strokeStyle='#321525';c.strokeRect(3,3,506,506)
 if(bag){for(let j=0;j<15;j++){c.fillStyle='#fff6cc35';c.fillRect(j*36,4,14,53);c.fillRect(j*36,452,14,57)}
 c.fillStyle='#fff6ca';c.fillRect(8,cinema?72:136,496,cinema?143:185);c.fillStyle='#fff5bb';c.font='bold 60px Arial';c.textAlign='center';c.fillText('SHAMPOO',256,415)}
 c.fillStyle=fg;c.textAlign='center';c.font=cinema&&bag?'900 146px Arial':'900 182px Arial';c.fillText(title,256,bag?(cinema?198:292):337,450)
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x333333,roughness:.52})}
 const sachet=label('CHIK','#cf1535','#a51228',true)
 function pack(p,x,y,z,w,h,m){
 const geo=new T.BoxGeometry(w,h,1.2,14,16,1),a=geo.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,a.getZ(i)*(1+1.8*Math.cos(a.getX(i)*Math.PI/w)*Math.cos(a.getY(i)*Math.PI/h)))
 geo.computeVertexNormals()
 return mesh(p,geo,m,x,y,z)}
 const fresh=new T.Group(),carton=new T.Group(),used=new T.Group()
 scene.add(fresh,carton,used)
 pack(fresh,0,0,0,20,28,sachet)
 const fan=['#7562bd','#d47222','#168773','#c83e4c','#3663a2'].map((col,i)=>pack(used,0,0,.43*i,16,24,label(String(i+1),col,'white',false)))
 mesh(carton,new T.BoxGeometry(58,19,12),label('CHIK','#d19354','#662024',false),0,0,0)
 for(let i=-2;i<=2;i++)pack(carton,i*10,13+2*Math.cos(i*3),0,13,19,sachet).rotation.z=-i*.12
 const ball=new T.SphereGeometry(1,16,10)
 function pad(p,x,y,z,w,h,d,rot){
 let o=mesh(p,ball,skin,x,y,z);o.scale.set(w,h,d);o.rotation.z=rot
 const outline=new T.Mesh(ball,dark);outline.scale.set(1+.49/w,1+.49/h,1+.49/d);o.add(outline)}
 function grip(parent,i,width,depth){
 let g=new T.Group();parent.add(g);g.position.set(i*width,0,0)
 pad(g,i*1.1,0,-depth,3.4,4,2.2,0)
 for(let j=-1;j<=1;j++)pad(g,-2*i,j*2.4,-depth,4,1.3,1.35,.13*i)
 pad(g,i*.8,0,0,2.45,3.85,depth+1.2,0)
 pad(g,-1.4*i,.7,depth,3.7,1.98,1.44,-i*.34)
 return g}
 const groups=[used,fresh,carton],widths=[9,10,29]
 const fingers=groups.map((p,j)=>[-1,1].map(i=>grip(p,i,widths[j],[3.8,1.9,6.5][j])))
 return (t,camera)=>{
 let k=(...a)=>track(t,a),e=(a,b)=>ramp(t,a,b)
 used.visible=t<22.73;fresh.visible=t>=20.76&&t<22.73;carton.visible=t>=34.14
 const u=e(18.17,18.86)-e(19.48,20.1)
 fan.forEach((o,j)=>{o.position.x=(j-2)*(1+12*u);o.position.y=u*(8-3*Math.abs(j-2));o.rotation.z=(2-j)*.22*u})
 used.position.fromArray(k([17.8,[-70,58,6]],[18.56,[-12,63,6]],[19.26,[-7,65,8]],[20.04,[1,69,6]],[20.28,[1,69,6]],[20.57,[39,63,6]],[20.7,[47,58.5,9]]))
 used.rotation.z=.17*(1-e(17.8,18.62))-.17*e(20.29,20.64)
 fresh.position.fromArray(k([20.76,[35,39,8]],[21.08,[17,79,10]],[21.38,[0,74,10]],[21.61,[0,74,10]],[21.84,[-14,67,8]],[22.33,[-12,70,8]],[22.72,[-16,72,7]]))
 fresh.rotation.y=.38*(1-e(20.68,21.23))-.23*e(21.69,22.28)
 fresh.rotation.z=-.16*(1-e(20.68,21.23))+.15*e(21.7,21.97)-.21*e(22,22.42)
 carton.position.fromArray(k([34.14,[7,21,5]],[34.39,[7,31,6]],[34.93,[1,73,7]],[35.19,[-1,78,9]],[35.78,[0,56,16]],[35.86,[0,57,16]],[35.96,[0,56,16]]))
 carton.rotation.z=.077*(e(34.28,34.72)-e(34.77,35.45))
 const holds=[[1-e(20.22,20.38),e(cinema?19.74:19.95,20.1)-e(20.53,20.7)],[e(21.26,21.44),e(20.71,20.83)-e(21.52,cinema?21.97:21.71)],[e(34.15,34.42)-e(35.86,36.13),e(34.15,34.42)-e(35.86,36.13)]]
 return groups.map((o,j)=>{
 let w=widths[j]
 fingers[j].forEach((g,i)=>{const h=holds[j][i]
 g.visible=h>(cinema?.86:.01)
 g.scale.setScalar(cinema?.95:Math.max(.01,h))
 if(cinema&&j===0&&i===0){
 g.position.x=-widths[0]-17*u
 g.position.y=-11.4*u
 }})
 return {points:targets(camera,o,[[cinema&&j===0?-w-17*u:-w,cinema&&j===0?-11.4*u:0,0],[w,0,0]]),holds:holds[j]}
 })
 }
}
