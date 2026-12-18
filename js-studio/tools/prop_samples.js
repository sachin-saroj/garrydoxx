// Reproducible calibration objects. Contacts are solved against the visible geometry.
export function sampleProp(T,type){
 const group=new T.Group()
 const mesh=(geometry,color,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.57}))
  group.add(m);m.position.set(x,y,z);return m
 }
 const box=(w,h,d,...args)=>mesh(new T.BoxGeometry(w,h,d),...args)
 const tube=(t,b,h,...args)=>mesh(new T.CylinderGeometry(t,b,h,36),...args)
 let socket,profile='wrap'
 if(type==='Phone'){
  profile='pinch'
  socket=box(.073,.15,.011,0x172033)
  box(.067,.14,.0004,0x188798,0,0,.0056)
  box(.029,.004,.0005,0xffdf9b,0,.059,.006)
  for(let j=0;j<3;j++)box(.034,.006,.0004,j===1?0xffd291:0xe8faf2,(j%2-.5)*.02,.046-.012*j,.006)
 }else if(type==='Bottle'){
  socket=tube(.022,.034,.129,0xd26c30)
  tube(.022,.022,.022,0x154959,0,.075)
  tube(.032,.034,.022,0xffc362,0,-.076)
 }else if(type==='Ball'){
  socket=mesh(new T.SphereGeometry(.039,36,24),0xc03c36)
  mesh(new T.TorusGeometry(.039,.00045,6,48),0xffdd99).rotation.y=Math.PI*.47
 }else if(type==='Mug'){
  const curve=new T.CatmullRomCurve3([[-.067,-.065],[-.015,-.061],[0,0],[-.015,.061],[-.067,.065]].map(([x,y])=>new T.Vector3(x,y,0)))
  socket=mesh(new T.TubeGeometry(curve,40,.012,16,false),0x086e75)
  tube(.048,.042,.156,0x08737a,-.105,0)
  tube(.049,.049,.005,0xffc559,-.105,.078)
  tube(.042,.042,.003,0x462721,-.105,.081)
 }else if(type==='Sachet'){
  profile='pinch'
  socket=box(.054,.112,.005,0xd62c5d)
  for(const y of [-.052,.052])box(.055,.007,.0054,0xffc155,0,y)
  box(.043,.013,.0002,0xffdf93,0,.039,.0026)
  if(typeof document!=='undefined'){
   const cv=document.createElement('canvas');cv.width=256;cv.height=180
   const c=cv.getContext('2d');c.fillStyle='#ca1651';c.fillRect(0,0,256,180)
   c.fillStyle='#fff5d1';c.font='900 84px Arial';c.textAlign='center';c.fillText('CHIK',128,96)
   c.font='bold 32px Arial';c.fillText('SHAMPOO',128,146)
   const label=box(.049,.033,.00015,0xffffff,0,-.015,.0027)
   label.material.map=new T.CanvasTexture(cv);label.material.map.colorSpace=T.SRGBColorSpace
  }
 }else if(type==='Tool'){
  socket=box(.032,.176,.026,0xbd763b)
  box(.129,.045,.045,0x3c4354,0,.096)
  box(.02,.05,.052,0x9da7ac,-.06,.096)
 }else throw Error('Unknown prop')
 return {group,socket,profile}
}
