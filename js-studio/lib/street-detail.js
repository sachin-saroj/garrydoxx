// Seeded street dressing in real camera space. Reuse on either side of a street.
export function streetDetail(T,w,lane,{treeX=1.58,treeZ=-5,seed=347}={}){
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const leaves=[],blooms=[],V=(...a)=>new T.Vector3(...a)
 const trunk=w.finish(0x6c4234,'wood')
 function branch(a,b,r){
  const d=b.clone().sub(a),p=a.clone().lerp(b,.5)
  const m=w.mesh(new T.CylinderGeometry(.5*r,r,d.length(),8),trunk,...p.toArray(),lane)
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
 }
 for(let i=0;i<15;i++){
  const phi=2.4*i,R=.65+1.15*rnd()
  const a=V(treeX,1.31+rnd()*.56,treeZ),b=V(treeX+R*Math.cos(phi),2.62+rnd()*1.06,treeZ+R*Math.sin(phi))
  branch(a,b,.074)
  for(let j=0;j<8;j++){
   const q=b.clone().add(V(rnd()-.5,rnd()*.48-.23,rnd()-.5))
   branch(b,q,.016)
   for(let k=0;k<26;k++){
    const x=rnd()-.5,z=rnd()-.5,y=.25*rnd()-.59*(x*x+z*z)
    const tone=Math.max(0,Math.min(4,Math.floor(2+y*7-x*2+rnd())))
    leaves.push([q.x+x,q.y+y,q.z+z,.06+rnd()*.09,.036,.09,[0x144a4a,0x227350,0x549732,0x92b936,0xe1d442][tone],x*1.6])
   }
   if(rnd()<.47)blooms.push([q.x,q.y-.22,q.z,.06,.064,.06,0xff881c])
  }
 }
 lane.add(w.batch(new T.OctahedronGeometry(1),leaves))
 lane.add(w.batch(new T.IcosahedronGeometry(1,1),blooms))
 // Shop balcony rails and shade brackets.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=2.39*side,z=-2.9-i*3.3
  w.box(x,2.98,z,.65,.075,2.7,0xeec394,lane)
  for(let j=0;j<13;j++)w.box(x-.27*side,3.2,z-1.23+j*.205,.021,.49,.022,0x243040,lane)
  w.box(x-.27*side,3.44,z,.04,.04,2.68,0x432739,lane)
 }
}
export function pool(T,w,p,x,y,z,width,depth,strength=.55){
 const map=w.tex(128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#29102aff');grad.addColorStop(.48,'#36142c8a');grad.addColorStop(1,'#27163400')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 const m=w.mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:strength}),x,y,z,p)
 m.rotation.x=-Math.PI/2;m.castShadow=false;return m
}
export function marketSky(T,scene,w){
 const map=w.tex(1024,c=>{
  const g=c.createLinearGradient(0,200,0,550)
  g.addColorStop(0,'#1b76cd');g.addColorStop(.62,'#53bff4');g.addColorStop(1,'#ffe9b1')
  c.fillStyle=g;c.fillRect(0,0,1024,1024)
  for(let i=0;i<52;i++){
   const x=w.rand()*1024,y=353+w.rand()*119
   for(let j=0;j<16;j++){
    c.fillStyle='rgba(255,247,216,.34)';c.beginPath()
    c.ellipse(x+w.rand()*32,y+w.rand()*6,4+w.rand()*9,2+w.rand()*5,0,0,Math.PI*2);c.fill()
   }
  }
 })
 const dome=new T.Mesh(new T.SphereGeometry(56,48,24),new T.MeshBasicMaterial({side:T.BackSide,map,fog:false,depthWrite:false}))
 dome.renderOrder=-10;scene.add(dome)
}
