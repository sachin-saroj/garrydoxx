import * as T from './three.module.js'
import {ramp} from './acting.mjs'
import {impact} from './direction.mjs'

const palettes={
 golden_hour:[0xffcc84,0x7cbae9,0xffdc9d,[1.05,1,.94]],
 harsh_noon_with_shadows:[0xfff7dc,0x87b5ff,0xfff4c9,[1,1,1]],
 warm_shop_tungsten:[0xffc287,0x70b5ff,0xffdc90,[1.03,1,.98]],
 cold_blue_night:[0x97caff,0x869dfd,0xffdbb0,[.91,1,1.1]],
 storm_overcast:[0xd5ecff,0x7e9dda,0xffe8ba,[.95,1,1.07]],
 sunset_orange:[0xffbb80,0x6ba2ee,0xffda80,[1.04,1,1]],
 dusty_haze:[0xffcd91,0xa8bcda,0xffe7c0,[1.08,1,.9]]
}
export function lightShot(art,fx,camera,shot,t){
 art.animateDetails?.(t)
 const l=shot.lighting,[k,f,r,g]=palettes[l.palette],{key,fill,rim}=art.light
 key.color.set(k);fill.color.set(f);rim.color.set(r)
 const dir=new T.Vector3(...l.key_direction).normalize()
 key.position.copy(dir).multiplyScalar(610)
 rim.position.set(-dir.x,.54,-.95).normalize().multiplyScalar(510)
 key.intensity=l.key_power;rim.intensity=l.rim_light;fill.intensity=l.fill_power
 key.castShadow=true
 const warmth=T.MathUtils.clamp((5500-l.color_temp)/4000,-1,1)
 key.color.multiply(new T.Color(1+.055*warmth,1,1-.082*warmth))
 fx.setGrade(palettes[l.color_grade][3],t)
 camera.rotateZ(.0018*Math.sin(t*2.7))
 camera.rotateX(.0013*Math.sin(t*3.3))
 camera.updateMatrixWorld()
 // The compositor consumes this binding once. A stale frame cannot authorize the next one.
 camera.userData.worldFrame={art,shot,t}
}
// Piecewise ballistic travel, with energy lost at each bounce and rolling resistance.
export function scatter(t,height,speed,bounce=.41,gravity=300,drag=42){
 let u=Math.max(0,t),y=height,v=0,x=0
 for(let i=0;i<8;i++){
  const hit=(v+Math.sqrt(v*v+2*gravity*y))/gravity
  if(u<hit)return [x+u*speed,y+v*u-gravity*u*u/2]
  x+=speed*hit;u-=hit;y=0;v=(gravity*hit-v)*bounce;speed*=.81
  if(v<6)break
 }
 u=Math.min(u,speed/drag)
 return [x+speed*u-drag*u*u/2,0]
}
export function world(stage,id){
 if(!['mango','jamalpur','shanti-kirana','dew','avalanche'].includes(id))throw Error('Author a custom set for '+id)
 const {scene,art}=stage,{root,box,prop,label,material}=art
 const rail=id==='jamalpur',shop=id==='shanti-kirana',ice=id==='avalanche',dew=id==='dew',alpine=dew||ice
 let seed=813
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const V=(...a)=>new T.Vector3(...a),pi=Math.PI
 const group=(p,x,y,z)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
 const paint=c=>material('paint',c),oak=material('wood',0x995125),steel=material('metal',0x37465b),gold=material('metal',0xf7ac39),red=paint(0xb42521)
 function mesh(p,geo,m,x,y,z){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=true;return o
 }
 const globe=new T.SphereGeometry(1,16,12)
 function ball(p,m,x,y,z,w,h=w,d=w){const o=mesh(p,globe,m,x,y,z);o.scale.set(w,h,d);return o}
 const tube=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(r,r*.95,h,18),m,x,y,z)
 function cord(p,m,path,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),24,r,6),m,0,0,0)}
 const updates=[]
 const deck=material(alpine?'stone':rail?'tile':'brick',ice?0xe1edff:dew?0x68864a:rail?0x919193:0xb98461)
 deck.map.wrapS=deck.map.wrapT=T.RepeatWrapping;deck.map.repeat.set(10,9)
 box(root,deck,0,-6,rail?205:0,1300,12,rail?620:920)
 const lens=new T.MeshPhysicalMaterial({color:0xb9eeff,roughness:.1,clearcoat:1,transparent:true,opacity:.32,depthWrite:false})
 const bulbs=new T.MeshBasicMaterial({color:0xffed9f})
 function bulb(x,y,z){
  const a=group(root,x,y,z)
  tube(a,steel,0,-13,0,.58,27);tube(a,gold,0,-27,0,3,5)
  ball(a,bulbs,0,-33,0,4,6,4)
  const l=new T.PointLight(0xffa23d,1,175,1.65);l.position.y=-36;a.add(l)
  updates.push(t=>{a.rotation.z=.057*Math.sin(2.5*t+x);l.intensity=5300+340*Math.sin(10*t+x)+100*Math.sin(33*t)})
 }
 function drape(p,x,y,z,w,h,col,amp=1){
  const geo=new T.PlaneGeometry(w,h,12,9),mat=material('cloth',col);mat.side=T.DoubleSide
  const cloth=mesh(p,geo,mat,x,y,z),a=geo.attributes.position
  updates.push(t=>{for(let i=0;i<a.count;i++){
   const u=a.getX(i)/w,v=.5-a.getY(i)/h
   a.setZ(i,amp*(Math.sin(u*17)*1.6+v*(3*Math.sin(3*t+u*6+v*3+x)+1.4*Math.sin(t*6+v*5))))
  }a.needsUpdate=true;geo.computeVertexNormals()})
  return cloth
 }
 function notice(text,x,y,z,w){
  const a=group(root,x,y,z)
  for(const side of [-1,1])tube(a,steel,side*w*.4,-12,0,.7,25)
  label(a,text,0,-33,0,w,21)
  updates.push(t=>a.rotation.x=.062*Math.sin(t*2.1))
 }
 function crate(x,z){
  const a=group(root,x,0,z)
  for(const i of [-1,1]){
   for(const j of [-1,1])box(a,oak,i*22,15,j*15,4,30,4)
   for(let k=0;k<3;k++){
    box(a,oak,0,5+10*k,i*16,48,8,2)
    box(a,oak,i*23,5+10*k,0,2,8,32)
    for(const j of [-1,1])ball(a,steel,j*21,5+10*k,i*17,.7)
   }
  }
  box(a,oak,0,2,0,45,3,32);return a
 }
 const handle=prop('handle',-17,68,12)
 const joint=group(root,-13,43,12)
 joint.attach(handle)
 joint.position.set(-4,43,21)
 if(!alpine&&!shop){
  tube(joint,steel,0,12,0,1.8,25)
  box(root,steel,-4,21,21,6,42,7)
  ball(root,gold,-4,43,22,5)
 }
 handle.position.x=0
 const waves=t=>(ramp(t,3.42,3.88)-ramp(t,4.19,4.78)+.65*ramp(t,4.88,5.31)-.65*ramp(t,5.42,5.86))
 updates.push(t=>joint.rotation.z=-.04+.21*waves(t)+impact(t,5.35)*.09)
 const trainBlue=paint(0x175773)
 if(!alpine){
  for(let i=-4;i<=4;i++){
   const h=116+rand()*148,x=i*103
   box(root,material('brick',i%2?0x995144:0xba9771),x,h/2,-390,100,h,90)
   box(root,steel,x,h,-390,109,6,99)
   for(let k=0;k<3;k++)for(let j=-1;j<=1;j++){
    box(root,(i+j+k)%4?trainBlue:bulbs,x+j*26,h-21-k*40,-344,16,20,3)
    box(root,oak,x+j*26,h-32-k*40,-341,21,3,7)
   }
  }
  for(const s of [-1,1]){
   art.tree(s*139,-252)
   tube(root,steel,s*152,121,-195,4,245)
   box(root,oak,s*152,221,-195,56,5,5)
   if(s===1)for(let j=0;j<3;j++){const wire=cord(root,steel,[[-152,221,-195+j*7],[0,177+j*6,-190],[152,221,-195+j*7]],.66)
    const pos=wire.geometry.attributes.position,base=pos.array.slice()
    updates.push(t=>{for(let i=0;i<pos.count;i++)pos.setZ(i,base[i*3+2]+3*Math.sin(t*2+j)*Math.max(0,1-(pos.getX(i)/152)**2));pos.needsUpdate=true})
   }
  }
  for(let i=0;i<55;i++){
   const x=(rand()-.5)*357,z=(rand()-.5)*221
   if(Math.abs(x)<48)continue
   ball(root,i%2?oak:steel,x,.22,z,rand()*1.8,.34,1)
  }
  for(const x of [-97,97]){
   box(root,rail?steel:oak,x,112,-86,8,225,10)
   for(const h of [5,18,175,202])box(root,gold,x,h,-86,11,4,14)
  }
  box(root,oak,0,202,-86,286,7,10)
  notice(rail?'JAMALPUR JN':shop?'SHANTI KIRANA':'AAM BAZAAR',0,202,-80,112)
  for(const x of [-74,72])bulb(x,202,-76)
  if(rail){
   for(let i=-12;i<=12;i++)box(root,i%2?steel:trainBlue,i*21,225,-68,20,6,145).rotation.x=.13
   for(const z of [-150,-188,-241,-279])box(root,steel,0,-8,z,1200,4,4)
   for(let x=-500;x<=500;x+=21)box(root,oak,x,-13,-220,9,6,186)
   box(root,deck,0,-25,-220,1250,15,234)
   box(root,paint(0xffc721),0,.25,-88,750,.42,7)
   for(const x of [-98,102]){
    for(let k=0;k<5;k++)box(root,oak,x,25+6*k,-64,76,5,5)
    box(root,oak,x,24,-54,76,5,23)
    for(const dx of [-27,27])box(root,steel,x+dx,12,-56,4,24,16)
   }
   prop('trunk',66,0,42);prop('trunk',-95,0,-29)
   const clock=prop('dial',-59,151,-69)
   tube(root,steel,-59,182,-69,1,39)
   updates.push(t=>clock.needle.rotation.z=-t*.105)
   box(root,trainBlue,12,23,0,69,46,26);const dial=prop('dial',16,28,15);updates.push(t=>dial.needle.rotation.z=1.5*waves(t)+.08*Math.sin(2*t)+impact(t,4))
   const train=group(root,0,0,-174)
   for(let i=-1;i<=1;i++){
    const a=i*326
    box(train,trainBlue,a,46,0,320,82,51)
    box(train,paint(0xf7d494),a,39,26,320,9,2)
    for(let j=-5;j<=5;j++){box(train,steel,a+27*j,62,27,21,25,2);box(train,j%3?bulbs:lens,a+27*j,62,28,17,20,2)}
    for(const s of [-1,1])ball(train,steel,a+s*111,2,18,12,12,6)
   }
   updates.push(t=>train.position.x=710-(t*118)%1640)
  }else{
   if(!shop)for(let j=-7;j<=7;j++){
    const col=j%2?0xc22c29:0xffc452
    drape(root,j*20,214,-29,20.3,126,col,.55).rotation.x=-1.42
    drape(root,j*20,193,32,20.3,20,col,.53)
   }
   prop('counter',19,0,-2)
   if(shop)for(const side of [-1,1]){
    const a=side*103
    for(let j=0;j<4;j++){
     box(root,oak,a,j*32+2,-62,90,4,32)
     for(let k=-2;k<=2;k++){
      const x=a+17*k,y=j*32+4,h=16+10*rand()
      tube(root,lens,x,y+h/2,-60,7.8,h)
      tube(root,material('stone',[0xe9c775,0x9a5223,0xd86b29,0x828442][(k+j+2)%4]),x,y+h*.36,-60,6.7,h*.68)
      tube(root,gold,x,y+h,-60,8,2)
      box(root,paint(0xffedc2),x,y+7,-52,10,5,1)
     }
    }
   }
   if(shop){
    const plaster=material('stone',0x4c8d88)
    for(const s of [-1,1]){
     box(root,plaster,s*134,103,-111,180,222,9)
     box(root,oak,s*46,110,-104,8,226,17)
     for(let j=0;j<4;j++)box(root,oak,s*40,108,-102+j*2,2,213,2)
     for(let j=0;j<4;j++){
      const a=prop('jar',s*(63+j*21),128,-52);a.scale.y=.66+j*.18
     }
    }
    box(root,oak,0,221,-38,427,19,182)
    box(root,plaster,0,185,-111,98,84,9)
    const mat=paint(0x215e88)
    for(let k=0;k<9;k++)box(root,mat,0,10+k*16,-128,88,14,5)
    for(const a of [-1,1]){
     const shelf=box(root,oak,a*95,28,75,112,7,25)
     for(let j=0;j<4;j++)prop('jar',a*(51+j*22),32,75)
     for(let j=0;j<2;j++)box(root,oak,a*(54+j*82),14,75,5,28,22)
    }
    for(const s of [-1,1])for(let j=0;j<6;j++){
     drape(root,s*66,149-j*13,-43,11,12,j%2?0x30b585:0xf85823,.45)
     box(root,gold,s*66,155-j*13,-43,12,1,2)
    }
    const book=prop('ledger',14,65,5)
    // Thumb-sized stamp in a cradle, pressing against the standing ledger.
    root.attach(handle)
    handle.rotation.x=Math.PI/2
    tube(handle,steel,0,-10,0,3.2,4)
    tube(handle,red,0,-12.5,0,3.15,1)
    box(root,oak,-4,58,30,11,14,10)
    const stamp=ball(book,red,-11,1,4.5,3,3,.32)
    updates.push(t=>{
     const up=ramp(t,3.45,3.91)-ramp(t,4.88,5.36)
     const press=ramp(t,4,4.25)-ramp(t,4.47,4.75)
     handle.position.set(-4+7*up,68-2*up+4*Math.sin(pi*up),30+1.5*up-9*press)
     stamp.visible=t>=4.24
    })
    label(book,'DAILY COUNT',0,13,5,30,6)
    for(let j=0;j<6;j++)for(let k=0;k<j+1;k++)box(book,steel,-11+4*k,6-3*j,4,.65,2,.3).rotation.z=-.22
    const page=drape(book,0,-10,5,29,9,0xffefbc,.29)
    updates.push(t=>page.rotation.x=.25+.23*Math.sin(t*3))
    prop('dial',48,60,-3)
    bulb(17,210,24)
   }else{
    for(const side of [-1,1])for(let j=0;j<3;j++){
     const basket=crate(side*(93+(j%2)*7),-58)
     basket.position.y=j*28
     for(let k=0;k<9;k++)ball(basket,paint([0xdb4630,0x94b442,0xffad25][j]),k%3*12-12,28+rand()*3,Math.floor(k/3)*10-10,6)
    }
    const fruit=material('paint',0xffac14)
    for(const x of [-89,82]){
     const a=crate(x,55)
     for(let j=0;j<17;j++)ball(a,fruit,rand()*35-17,26+rand()*9,rand()*21-10,6,8,6).rotation.z=rand()*2
     const sack=ball(root,material('cloth',0xd5b789),x,21,-16,15,24,14)
     tube(root,oak,x,43,-16,6,5)
     updates.push(t=>a.rotation.z=.052*impact(t,5.7+x*.001))
    }
    for(let j=0;j<3;j++)box(root,oak,19,46+j*8,2,54,7,27)
    const scale=prop('dial',19,61,5)
    tube(root,steel,19,77,7,3,15)
    const pan=tube(root,gold,19,83,10,25,3)
    updates.push(t=>pan.rotation.z=.4*ramp(t%10,.15,.82)-.4*ramp(t%10,2,2.7))
    for(const s of [-1,1]){
     const wheel=mesh(root,new T.TorusGeometry(22,2,8,30),steel,119+s*28,23,-25)
     for(let k=0;k<8;k++)box(root,steel,wheel.position.x,23,-25,1,42,1).rotation.z=k*.393
    }
    cord(root,red,[[91,23,-25],[118,56,-25],[147,23,-25],[91,23,-25]],2)
    for(const s of [-1,1])for(let j=0;j<4;j++)crate(s*(131+23*(j%2)),-22-44*(j%2)).position.y=30*Math.floor(j/2)
    updates.push(t=>scale.needle.rotation.z=1.7*waves(t))
    for(let j=0;j<16;j++){
     const a=group(root,0,0,0),x=3+(j%4)*10,z=6+Math.floor(j/4)*7,speed=62+rand()*32,angle=(rand()-.5)*1.68
     ball(a,j%3?fruit:paint(0xe88219),0,0,0,6,7,6)
     ball(a,paint(0x4d8032),2,6,0,4,1,2)
     updates.push(t=>{
      const age=t%10-j*.053-.24
      const [dist,h]=scatter(age,79+7*(j%3),speed)
      a.visible=age<9.85
      a.position.set(x+dist*Math.sin(angle),7+h,z+dist*Math.cos(angle))
      a.rotation.z=-dist*Math.sin(angle)/7;a.rotation.x=dist*Math.cos(angle)/7
     })
    }
   }
  }
 }

 if(alpine){
  handle.visible=false
  for(let layer=0;layer<3;layer++){
   const geo=new T.PlaneGeometry(1700,1,150,18),p=geo.attributes.position,colors=[]
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),u=p.getY(i)+.5
    const h=160+layer*100+85*Math.sin(x*.016+layer*5)+64*Math.sin(x*.043+layer*2)+35*rand()
    p.setXYZ(i,x,-28+h*u,-178-layer*126-92*u+rand()*25)
    const c=new T.Color(u>.72+rand()*.17?0xf2f9ff:ice?0x617fa8:0x416573)
    c.multiplyScalar(.82+rand()*.32);colors.push(c.r,c.g,c.b)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
   mesh(root,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}),0,0,0)
  }
  for(let i=-9;i<=9;i++){
   const x=i*34,z=-125-rand()*57,h=46+rand()*98
   tube(root,oak,x,h*.25,z,3,h*.5)
   for(let k=0;k<4;k++){
    const y=h*(.31+k*.17),r=h*(.2-k*.029)
    mesh(root,new T.ConeGeometry(r,h*.39,9),paint(0x104449),x,y,z)
    if(ice)mesh(root,new T.ConeGeometry(r*.84,h*.34,9),paint(0xe4ebff),x,y+6,z)
   }
  }
  for(let i=0;i<104;i++){
   const x=rand()*480-240,z=rand()*320-180,r=rand()*14+3
   if(Math.abs(x)<68&&Math.abs(z)<80)continue
   const rock=mesh(root,new T.DodecahedronGeometry(r,1),material('stone',0x546275),x,0,z)
   rock.scale.y=.42+rand()*.4
   if(ice)ball(root,paint(0xf2f8ff),x,r*.46,z,r,r*.33,r)
  }
  if(ice){
   const spray=[]
   for(let i=0;i<98;i++){
    const m=ball(root,paint(0xe5f1ff),0,0,0,.45+rand()*.95)
    spray.push(m)
   }
   updates.push(t=>{
    const u=ramp(t,0,7.4)
    spray.forEach((m,j)=>{
     const a=(t*1.8+j*.031)%1
     m.visible=u>0&&u<1
     m.position.set(-24+35*Math.sin(5*u)+(j%2?1:-1)*(9+22*a),1+52*a*(1-a),-92+120*u-a*(15+j%22))
    })
   })
   const lodge=group(root,74,0,-103)
   box(lodge,oak,0,65,0,129,130,70)
   for(let j=0;j<10;j++)box(lodge,steel,0,5+13*j,36,131,1,2)
   for(let i=-2;i<=2;i++)for(const y of [28,77]){
    box(lodge,steel,i*24,y,36,19,27,3)
    box(lodge,bulbs,i*24,y,38,15,23,2);box(lodge,oak,i*24,y,40,2,23,1)
   }
   for(const s of [-1,1])box(lodge,paint(0xf5fbff),s*36,141,0,83,9,89).rotation.z=-s*.44
   box(lodge,material('brick',0x8c4025),39,161,3,14,45,17)
   label(lodge,'HOTEL',0,111,39,87,21)
   bulb(74,113,-39)
   const tracks=[]
   for(const s of [-1,1]){
    const path=[]
    for(let k=0;k<=80;k++){
     const u=k/80
     path.push([s*8-24+35*Math.sin(u*5),.15,-92+120*u])
    }
    tracks.push(cord(root,paint(0x98b5d2),path,1.5))
   }
   updates.push(t=>tracks.forEach(a=>a.geometry.setDrawRange(0,36*Math.floor(24*ramp(t,0,7.4)))))
  }else{
   const grass=new T.InstancedMesh(new T.ConeGeometry(.68,1,5),paint(0x729942),1300)
   const o=new T.Object3D()
   for(let i=0;i<1300;i++){
    o.scale.y=4+rand()*13;o.position.set(rand()*390-195,o.scale.y*.4,rand()*210-115)
    o.rotation.z=rand()-.5;o.updateMatrix();grass.setMatrixAt(i,o.matrix)
    grass.setColorAt(i,new T.Color().setHSL(.18+rand()*.11,.56,.53+rand()*.35))
   }
   root.add(grass)
   const blade=group(root,15,0,25)
   for(let i=0;i<7;i++){
    const l=ball(blade,paint(i%2?0x89bc42:0x4d932f),i*3-9,20,0,2,20+i,1)
    l.rotation.z=(3-i)*.17
   }
   const drop=ball(blade,new T.MeshPhysicalMaterial({color:0x95ddfd,clearcoat:1,roughness:.08,opacity:.82,transparent:true}),0,43,0,4,5,4)
   const shine=ball(blade,new T.MeshBasicMaterial({color:0xffffff}),0,0,0,1)
   updates.push(t=>{
    grass.rotation.z=.012*Math.sin(t*3)
    blade.rotation.z=.14*Math.sin(3*t)+.05*Math.sin(t*7)
    const a=t%5
    drop.position.y=46-40*ramp(a,1.36,1.97);drop.position.z=3
    drop.scale.setScalar(4.2*(1-ramp(a,2,2.2)+ramp(a,2.45,4.6)))
    shine.position.copy(drop.position).add(V(-1,1,3));shine.visible=drop.scale.x>2
   })
  }
 }
 // Anchor contact darkening at ground level, independent of the projection direction.
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#ffffffb0');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 const puffMap=new T.CanvasTexture(c)
 const shadow=mesh(root,new T.PlaneGeometry(62,28),new T.MeshBasicMaterial({map:puffMap,color:0x261731,transparent:true,depthWrite:false}),0,.35,0)
 shadow.castShadow=false;shadow.rotation.x=-pi/2
 updates.push(()=>{const a=stage.actors[0].root;shadow.visible=a.visible;shadow.position.set(a.position.x,.36,a.position.z)})
 for(let j=0;j<16;j++){
  const puff=new T.Sprite(new T.SpriteMaterial({map:puffMap,transparent:true,depthWrite:false,color:ice?0xf5fcff:rail?0xe3e9f9:0xeed098}))
  root.add(puff)
  updates.push(t=>{
   const age=(t*.57+j/16)%1
   puff.position.set((ice?113:rail?18:shop?65:dew?-47:19)+age*26+5*Math.sin(j+age*6),(ice?182:rail?4:shop?75:1)+age*(dew?14:68),ice?-100:rail?-110:dew?-30:20)
   puff.scale.setScalar((dew?105:15)+age*39);puff.material.opacity=(ice||rail?.31:dew?.085:shop?.095:.20)*Math.sin(pi*age)*(id==="mango"?ramp(t%10,.93,1.1)*(1-ramp(t%10,1.7,2.7)):1)
  })
 }
 let flakes,kind
 const rain=new T.BufferGeometry(),p=new Float32Array(530*3)
 rain.setAttribute('position',new T.BufferAttribute(p,3))
 flakes=new T.Points(rain,new T.PointsMaterial({size:ice?2.3:1.12,color:ice?0xffffff:0xffe3ae,transparent:true,opacity:.57,depthWrite:false}))
 flakes.frustumCulled=false;root.add(flakes)
 art.skyline.wrapS=T.RepeatWrapping
 return {handle,update(t,shot){
  lightShot(art,stage.fx,stage.camera,shot,t)
  art.skyline.offset.x=.012*Math.sin(.29*t)
  const wet=shot.lighting.atmosphere_fx.includes('rain')
  for(let i=0;i<530;i++){
   p[i*3]=((i*83.31+t*(ice?39:5))%440)-220
   p[i*3+1]=270-((i*39.47+t*(ice?42:wet?182:4))%270)
   p[i*3+2]=-196+(i*11.63)%298
  }
  rain.attributes.position.needsUpdate=true
  for(const update of updates)update(t)
 }}
}
