import {workshop} from './world.js'
export function hillside(T,scene,{seed=42,curve=2.6,stone=0x938477,grass=0x85a53b}={}){
 const w=workshop(T,scene,seed),{root,rand,tex,mesh,batch,finish,box}=w
 const sky=tex(1024,c=>{
  const g=c.createLinearGradient(0,0,0,1024)
  for(const [t,col] of [[0,'#266aca'],[.42,'#78c7f6'],[.71,'#ffebc3'],[1,'#e5dcbb']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,1024,1024)
  for(let i=0;i<19;i++){
   const x=rand()*1024,y=140+rand()*490
   for(let j=0;j<96;j++){
    const dx=rand()*220-110,r=(1-Math.abs(dx)/130)*rand()*27+2
    c.fillStyle=j<10?'#cedcef75':'#fffbeab0';c.beginPath();c.ellipse(x+dx,y-r*.67-(j>=10?10:0),r*.77,r*.77,0,0,7);c.fill()
   }
  }
 })
 const clouds=mesh(new T.PlaneGeometry(126,80),new T.MeshBasicMaterial({map:sky,fog:false}),0,12,-67)
 clouds.castShadow=false
 const path=z=>curve*Math.sin(-z*.39)*Math.min(1,Math.abs(z)*.24)
 function height(x,z){
  const bank=Math.min(1,Math.abs(x-path(z))*.42)
  return .024*Math.sin(z*2)+bank*bank*(.24+.135*Math.sin(x*1.6+z)+.072*Math.cos(z*3)+.015*x*x)
 }
 function terrain(width,length,cx,cz,fn,color,mat,steps=120){
  const g=new T.PlaneGeometry(width,length,steps,steps);g.rotateX(-Math.PI/2)
  const a=g.attributes.position,colors=[]
  for(let i=0;i<a.count;i++){
   const x=a.getX(i)+cx,z=a.getZ(i)+cz,y=fn(x,z);a.setY(i,y)
   colors.push(...new T.Color(color(x,z,y)).multiplyScalar(.87+.23*rand()).toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  mat.vertexColors=true;return mesh(g,mat,cx,0,cz)
 }
 for(let i=0;i<3;i++){
  const d=42-i*12
  terrain(95,15,0,-d,(x,z)=>{
   const t=Math.pow(1-Math.abs(z+d)/7.5,.68)
   return -2+t*(15-3.3*i+3*Math.sin(.265*x+i*2)+1.35*Math.sin(x*.96+z*.33)+.64*Math.sin(2*x+z)+rand()*1.02)
  },(x,z,y)=>y>12.6+Math.sin(x)+rand()*1.6?0xfff6de:[0x6581ad,0x527e98,0x307459][i],new T.MeshStandardMaterial({flatShading:true}),144).castShadow=false
 }
 terrain(28,28,0,-8,height,(x,z)=>Math.abs(x-path(z))<.95+rand()*.19?0xd69960:grass,finish(0xffffff,'soil',19),200)
 const leaves=[],stones=[],blades=[],blooms=[]
 for(let i=0;i<8700;i++){
  const x=rand()*17-8.5,z=4-rand()*21,y=height(x,z),a=Math.abs(x-path(z)),s=rand()
  if(a<1.08||rand()<.09){
   const r=(a<.84?.023:a<1.15?.075:.37)*s+.006
   stones.push([x,y+r*.16,z,r,r*.69,r*.9,s>.56?stone:0xd3b080])
  }else{
   const h=.07+s*.22
   for(let j=-1;j<=1;j++)blades.push([x+j*.028,y+h*.4,z,.018,h,.018,[0xc5d949,0x85992d,0x48732b][i%3],j*.47])
   if(s>.93)blooms.push([x,y+h*.85,z,.047,.035,.046,i%2?0xffb213:0xfff9db])
  }
 }
 for(const [x,z,h] of [[-2.65,-1,5.4],[3.6,-4,4.4],[-4,-7,4],[1.65,-10,3.6],[-2.4,-15,3.8],[4,-14,5.1],[-3.3,2.1,4.7]]){
  const y=height(x,z)
  function branch(a,b,r){
   const v=b.clone().sub(a),p=a.clone().lerp(b,.5)
   const m=mesh(new T.CylinderGeometry(r*.55,r,v.length(),9),finish(0x754325,'bark',3),p.x,p.y,p.z)
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  const p=new T.Vector3(x,y+h*.46,z)
  branch(new T.Vector3(x-.13,y-.15,z),p,.23)
  for(let j=0;j<12;j++){
   const a=j*2.4,r=h*(.15+.22*rand()),q=new T.Vector3(x+Math.sin(a)*r,y+h*(.72+rand()*.32),z+Math.cos(a)*r)
   branch(p,q,.095)
   for(let k=0;k<180;k++){
    const dx=rand()*2-1,dz=rand()*2-1,dy=rand()-.5
    if(dx*dx+dz*dz+dy*dy*3>1)continue
    leaves.push([q.x+dx,q.y+dy,q.z+dz,.13+rand()*.18,.13,.22,dy>.17?0xb6c936:dy>-.1?0x699828:0x306329,dx*.63])
   }
  }
 }
 batch(new T.DodecahedronGeometry(),stones);batch(new T.ConeGeometry(1,1,3),blades)
 batch(new T.IcosahedronGeometry(),blooms)
 // Keep crown volume, break up the silhouette with sprays of pointed leaves.
 const crown=batch(new T.IcosahedronGeometry(),leaves)
 const tips=[]
 for(const [x,y,z,,,,color] of leaves)for(let i=0;i<4;i++){
  const a=rand()*6.28
  tips.push([x+.24*Math.sin(a),y+rand()*.32-.12,z+.24*Math.cos(a),.082,.155,.044,color,rand()*2.8-1.4])
 }
 const leaflet=new T.OctahedronGeometry()
 const sprays=batch(leaflet,tips);sprays.castShadow=false
 // Roadside fence deliberately follows the path and changes elevation.
 let prev
 for(let z=2;z>=-12;z-=1.4){
  const x=path(z)+1.62,y=height(x,z),timber=finish(0x9c5c37,'wood')
  box(x,y+.4,z,.125,.89,.125,timber)
  const p=new T.Vector3(x,y+.67,z)
  if(prev)for(const dy of [0,-.33]){
   const mid=p.clone().lerp(prev,.5),a=box(mid.x,mid.y+dy,mid.z,.07,.104,p.distanceTo(prev)+.04,timber)
   a.lookAt(prev.x,prev.y+dy,prev.z)
  }
  prev=p
 }
 return {...w,height,animate(t){clouds.position.x=Math.sin(t*.035)*5;sprays.position.x=crown.position.x=.028*Math.sin(t*2.6)}}
}

export function interior(T,scene,{seed=9,office=false,mirror=1,wall=office?0xbacac2:0xffd698,paint=office?0x294e51:0x138786}={}){
 const w=workshop(T,scene,seed),{batch,rand,box,tube,mesh,finish,tex,ring,root}=w
 const wood=finish(office?0x834330:0xaf6239,'wood'),brass=finish(0xffbe57,'metal'),steel=finish(0xc6d8dc,'metal'),ivory=finish(0xffefc9,'glaze'),plaster=finish(wall,'lime',4)
 const panel=finish(paint,'wood'),ink=0x212632
 const bulbs=[]
 function light(x,y,z,p){
  const l=new T.PointLight(0xffac48,p,3.3);l.position.set(x,y,z);root.add(l);bulbs.push(l)
 }
 // Recessed panels and individual parquet boards
 if(office)box(0,-.051,0,7,.1,10,finish(0xa29984,'tile',7))
 else for(let j=0;j<36;j++)for(let i=-2;i<=2;i++)
  box(1.65*i+j%2*.82,-.051,5-j*.23,1.648,.10,.228,finish([0xa25d3d,0xbc7948,0xce8956,0xaf724b][Math.floor(rand()*4)],'wood'))
 box(0,3.55,0,7,.14,7,plaster)
 for(const s of [-1,1]){
  box(s*3.22,1.75,0,.13,3.5,7,plaster)
  box(s*3.13,.48,0,.08,.96,7,panel)
 }
 box(-2.76,1.75,-3,.94,3.5,.18,plaster)
 box(1.4,1.75,-3,3.8,3.5,.18,plaster)
 box(-1.4,.52,-3,1.8,1.04,.18,plaster);box(-1.4,3.27,-3,1.8,.46,.18,plaster)
 for(const y of [.105,.98,3.35,3.43])box(0,y,-2.86,6.4,.075,.15,wood)
 for(let j=0;j<15;j++)box(-3+j*.43,.55,-2.883,.42,.8,.074,panel)
 for(const x of [-2.33,-1.4,-.47])box(x,2,-2.87,.085,2.15,.23,wood)
 for(const y of [1.03,2.53,3.04])box(-1.4,y,-2.84,2,.085,.3,wood)
 for(let j=0;j<(office?11:4);j++)box(-1.4,2.98-j*.074,-2.78,1.82,.036,.108,panel).rotation.x=.49
 const prior=scene.background,skyColor=new T.Color(0x87defb)
 scene.background=skyColor
 for(let j=0;j<7;j++){
  const x=-6+j*1.45,h=1+rand()*1.35
  box(x,h/2,-6,1.42,h,1,j%2?0xec985d:0xe7b87f)
  box(x,h,-6,1.55,.12,1.22,ivory)
  for(let k=-1;k<2;k++){
   box(x+k*.35,h-.36,-5.48,.24,.38,.06,paint)
   box(x+k*.35,h-.36,-5.437,.021,.38,.02,ivory)
  }
  box(x,h-.62,-5.29,1.41,.082,.52,plaster)
  for(let a=-6;a<=6;a++)box(x+a*.11,h-.43,-5.06,.018,.36,.02,ink)
  box(x,h-.25,-5.06,1.43,.027,.033,ink)
  if(j%2){
   tube(x,h+.26,-5.79,.29,.29,.54,ink)
   for(let a=0;a<5;a++)ring(x,h+.08+a*.1,-5.79,.29,.018,steel)
  }
 }
 const greenery=[]
 for(let i=0;i<840;i++){
  const x=rand()*6-4.7,y=rand()*.5+1.42+.36*Math.sin(x*3)
  greenery.push([x,y,-4.45+rand()*.55,.11,.145,.117,i%2?0x529146:0xa1bc38,rand()*2])
 }
 batch(new T.IcosahedronGeometry(),greenery)
 function plant(x,y,z){
  tube(x,y+.1,z,.14,.093,.2,0xbc542f);ring(x,y+.19,z,.135,.016,0xf69658)
  for(let i=0;i<21;i++){
   const a=i*2.4,r=rand()*.18
   const m=mesh(new T.SphereGeometry(1,9,7),i%2?0x628722:0x2d662f,x+r*Math.cos(a),y+.3+rand()*.15,z+r*Math.sin(a))
   m.scale.set(.054,.17,.023);m.rotation.set(0,-a,Math.PI*-r*2.6)
  }
 }
 plant(office?-1.99:-1.09,1.1,-2.77)
 function cupboard(x,y,z,width,h,d){
  box(x,y,z,width,h,d,panel)
  for(const s of [-1,1]){
   const a=x+s*width*.25,b=z+d*.5
   box(a,y,b,width*.48,h-.04,.048,wood)
   box(a,y,b+.027,width*.48-.073,h-.124,.026,panel)
   box(a-s*.12,y+.085,b+.065,.028,.15,.05,brass)
  }
 }
 function vessel(x,y,z,r,h,m){
  const points=[[0,0],[.74,0],[.98,.12],[1,.6],[.84,.78],[.66,.83],[.68,.96],[.6,.96],[.55,.79],[.7,.6],[.6,.16],[0,.13]]
  mesh(new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a*r,b*h)),36),m,x,y,z)
  ring(x,y+.94*h,z,.68*r,.01,brass);ring(x,y+.57*h,z,r,.008,brass)
 }
 function cup(x,y,z){
  tube(x,y+.078,z,.083,.064,.156,ivory);tube(x,y+.157,z,.076,.076,.004,0x582506)
  ring(x+.081,y+.093,z,.043,.011,ivory).rotation.x=0
  ring(x,y+.14,z,.082,.006,paint)
 }
 let fan
 if(!office){
  box(1.36,1.3,-2.877,3.62,.88,.07,finish(0xffecca,'tile',3))
  for(let j=0;j<6;j++)cupboard(-2.6+j*1.04,.44,-2.44,1.034,.87,.78)
  box(0,.9,-2.43,6.35,.09,.91,finish(0x344752,'slate',4))
  cupboard(2.3,2.24,-2.59,1.44,1.33,.56)
  for(let j=0;j<2;j++){
   const y=1.78+j*.51;box(.53,y,-2.65,1.87,.066,.42,wood)
   for(let i=0;i<6;i++){
    const x=-.23+i*.29,h=.15+rand()*.21
    vessel(x,y+.034,-2.6,.087+rand()*.034,h,[ivory,brass,steel,0xbe5132][(i+j)%4])
    tube(x,y+.043+h,-2.6,.087,.087,.044,wood);box(x,y+.12,-2.487,.091,.05,.012,ivory)
   }
  }
  box(-.01,1.688,-2.547,.95,.024,.023,brass)
  for(let j=0;j<4;j++){
   const x=-.39+j*.19
   ring(x,1.66,-2.538,.033,.008,steel).rotation.x=0
   tube(x,1.5,-2.539,.014,.014,.27,steel)
   const ladle=mesh(new T.SphereGeometry(1,16,10),steel,x,1.337,-2.53)
   ladle.scale.set(.057,.071,.026)
  }
  box(.62,.99,-2.35,1.22,.089,.53,ink)
  for(const x of [.32,.91]){
   ring(x,1.046,-2.35,.18,.02,steel);vessel(x,1.06,-2.35,.213,.31,x<.5?steel:0xca512a)
   for(const s of [-1,1])box(x+s*.23,1.22,-2.35,.136,.045,.068,ink)
  }
  light(.42,1.58,-2.12,1.3)
  for(const x of [-1.38,-.95])vessel(x,.95,-2.44,.17,.38,brass)
  box(-1.41,.42,1.05,1.88,.84,.83,panel);box(-1.41,.86,1.05,2,.096,.98,wood)
  vessel(-1.03,.91,1,.25,.18,ivory)
  for(let j=0;j<10;j++)mesh(new T.SphereGeometry(.074,16,12),j%3?0xea3723:0xffbe25,-1.03+.13*Math.cos(j*2.4),1.06+j*.012,1+.13*Math.sin(j*2.4))
  cup(-.64,.91,.91)
  for(let i=0;i<6;i++)box(-.43+i*.013,.64,.99,.014,.49,.43,i%2?ivory:0xd46338)
 }else{
  // Records room with banker lamp, blotter, bound files and wall clock.
  for(const x of [.64,2.19]){
   box(x,1.48,-2.79,1.5,2.92,.11,wood)
   for(const s of [-1,1])box(x+s*.735,1.48,-2.58,.073,2.93,.52,wood)
   for(let j=0;j<6;j++){
    const y=.1+j*.56;box(x,y,-2.52,1.51,.062,.59,wood)
    for(let i=0;i<11&&j<5;i++){
     const a=x-.61+.12*i,h=.36+.122*rand()
     box(a,y+.036+h/2,-2.5,.111,h,.36,[0x763528,0xc48a39,0x195151,0x394467,0xae5431][Math.floor(rand()*5)])
     box(a,y+h*.73,-2.316,.078,.127,.01,ivory);box(a,y+.113,-2.315,.111,.014,.013,brass)
    }
   }
  }
  box(.74,2.22,-2.175,1.04,1.02,.11,panel)
  const face=tex(512,c=>{
   c.fillStyle='#fff0c6';c.fillRect(0,0,512,512);c.translate(256,256);c.fillStyle='#321d1c';c.font='bold 44px Georgia';c.textAlign='center'
   for(let i=1;i<=12;i++)c.fillText(i,191*Math.sin(i*Math.PI/6),16-191*Math.cos(i*Math.PI/6))
   c.rotate(-1);c.fillRect(-9,-125,18,135);c.rotate(1.6);c.fillRect(-6,-165,12,177)
  })
  if(mirror<0){face.repeat.x=-1;face.offset.x=1}
  mesh(new T.CircleGeometry(.39,56),new T.MeshBasicMaterial({map:face}),.74,2.22,-2.11)
  ring(.74,2.22,-2.1,.4,.035,brass).rotation.x=0
  box(-1.34,.76,.36,2.25,.102,1.11,wood)
  for(const x of [-2.21,-.47])box(x,.36,.36,.38,.72,.94,wood)
  box(-1.08,.82,.4,1.14,.014,.7,panel)
  for(let j=0;j<14;j++)box(-.75,.84+.004*j,.51,.32,.004,.44,ivory).rotation.y=rand()*.3
  cup(-1.12,.82,.14)
  tube(-.676,.855,.55,.16,.18,.07,brass);tube(-.676,1.13,.55,.018,.025,.56,brass)
  tube(-.676,1.43,.55,.12,.26,.19,finish(0x078353,'glaze'));ring(-.676,1.34,.55,.26,.012,brass)
  light(-.676,1.28,.55,2.4)
  // A notice rail with pinned ledgers on the return wall.
  box(-2.708,1.92,-2.812,.707,.89,.08,wood)
  box(-2.708,1.92,-2.763,.628,.803,.025,0x977047)
  for(let i=0;i<3;i++){
   const x=-2.85+(i%2)*.29,y=i===2?1.76:2.1
   box(x,y,-2.74,.237,.31,.012,ivory)
   for(let j=0;j<5;j++)box(x,y+.072-j*.034,-2.731,j===0?.103:.173,.009,.005,j===0?0xb23326:ink)
   mesh(new T.SphereGeometry(.016,12,8),0xb23326,x,y+.133,-2.714)
  }
  fan=new T.Group();root.add(fan);fan.position.set(-.34,2.93,-.64)
  tube(-.34,3.21,-.64,.02,.02,.58,wood);tube(-.34,2.93,-.64,.146,.113,.126,brass)
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3;box(.51*Math.cos(a),0,-.51*Math.sin(a),.87,.034,.16,panel,fan).rotation.y=a
  }
 }
 root.scale.x=mirror
 return {...w,dispose(){if(scene.background===skyColor)scene.background=prior;w.dispose()},animate(t){if(fan)fan.rotation.y=t*2}}
}
