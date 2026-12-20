import {pool} from '../lib/street-detail.js'
import {mascot} from '../lib/bazaar-cast.js'

// Hero story props for puri-tail: all text scaled proportionally to canvas size `n` with `maxWidth` so zero text clips!
export function buildTailProps(T, w, root, print, sets){
 const {mesh, box, tube, ring, finish, tex, rand} = w
 const group = (x=0,y=0,z=0,p=root) => { const g=new T.Group(); p.add(g); g.position.set(x,y,z); return g }

 const brass = finish(0xf5af3d, 'metal')
 const steel = finish(0xd8dfe6, 'metal')
 const darkWood = finish(0x522618, 'wood')

 // Rich procedural golden-brown crispy puri material
 const crumb = tex(512, c => {
  c.fillStyle = '#ffc75c'; c.fillRect(0, 0, 512, 512)
  for(let i=0;i<4100;i++){
   const x=rand()*512, y=rand()*512, r=rand()**2*5+.6
   c.fillStyle='#b9481269'; c.beginPath(); c.arc(x,y,r,0,7); c.fill()
   c.fillStyle='#ffe289b8'; c.beginPath(); c.arc(x+1,y-1,r*.76,0,7); c.fill()
  }
 })
 const crustMat = new T.MeshStandardMaterial({map:crumb, bumpMap:crumb, bumpScale:.0025, roughness:.79})

 function makePuri(x, y, z, r, p, filled=true){
  const geo = new T.SphereGeometry(r, 28, 18, 0, Math.PI*2, .56, Math.PI-.56)
  const pts = geo.attributes.position
  for(let i=0;i<pts.count;i++){
   const a=pts.getX(i), b=pts.getY(i), d=pts.getZ(i)
   const k = 1 + .023*Math.sin(a*390+b*270)*Math.cos(d*350)
   pts.setXYZ(i, a*k, b*.88*k, d*k)
  }
  geo.computeVertexNormals()
  mesh(geo, crustMat, x, y, z, p)
  ring(x, y+.745*r, z, .53*r, .05*r, 0xffc04e, p)
  if(filled){
   tube(x, y+.57*r, z, .72*r, .65*r, .01, 0x69932b, p)
   for(let j=0;j<7;j++) mesh(new T.IcosahedronGeometry(r*.12, 1), [0xffd765,0xec8f25,0x489a25][j%3], x+r*.38*Math.sin(1.9*j), y+r*.72, z+r*.38*Math.cos(1.9*j), p)
  }
 }

 function makePlateWithPuris(px, py, pz, parent, r=.135, nPuris=5){
  const pg = group(px, py, pz, parent)
  tube(0, .009, 0, r, r*.72, .018, steel, pg)
  ring(0, .018, 0, r, .0055, 0xf2f6fa, pg)
  for(let i=0;i<nPuris;i++){
   const ang = i*Math.PI*2/nPuris
   const rr = nPuris > 1 ? r*.46 : 0
   makePuri(Math.cos(ang)*rr, .042, Math.sin(ang)*rr, .036, pg, true)
  }
  return pg
 }

 // -------------------------------------------------------------------------
 // 1. Counter Plaque (`passTap`) for Shot 2 (`prepaid_turn`)
 // -------------------------------------------------------------------------
 const passTap = group(0, 0, 0, root)
 const passTapShaft = tube(.19, -.05, 0, .014, .014, .18, 0x982528, passTap)
 box(0, 0, 0, .38, .22, .016, brass, passTap)
 print(0, 0, .009, .365, .205, (a, n) => {
  a.fillStyle='#8f1821'; a.fillRect(0,0,n,n)
  a.strokeStyle='#ffce62'; a.lineWidth=n*.025; a.strokeRect(n*.035,n*.035,n*.93,n*.93)
  a.textAlign='center'
  a.fillStyle='#ffdb79'; a.font=`bold ${Math.round(n*.09)}px Georgia`; a.fillText('PREPAID GAME', n/2, n*.20, n*.86)
  a.fillStyle='#fff5cf'; a.font=`900 ${Math.round(n*.13)}px Arial`; a.fillText('LIFETIME PASS', n/2, n*.42, n*.86)
  a.fillStyle='#ffdd68'; a.font=`900 ${Math.round(n*.22)}px Arial`; a.fillText('₹99,000', n/2, n*.70, n*.86)
  a.fillStyle='#ffe8a2'; a.font=`bold ${Math.round(n*.09)}px Georgia`; a.fillText('PANI PURI', n/2, n*.88, n*.86)
 }, passTap, 512)

 // -------------------------------------------------------------------------
 // 2. Cash Bundles, Low Brass Tijori Lockbox & ₹30 Counter Sample (cashdesk)
 // -------------------------------------------------------------------------
 const cashBox = group(-.50, .735, .28, sets.cashdesk)
 box(0, .052, 0, .30, .104, .20, 0x1e4c3f, cashBox)
 for(const y of [.012, .098]) box(0, y, 0, .315, .018, .215, brass, cashBox)
 for(const x of [-.145, .145]) box(x, .052, 0, .02, .104, .21, brass, cashBox)
 const lockboxLid = group(0, .105, -.10, cashBox)
 box(0, .016, .10, .315, .032, .20, 0x225849, lockboxLid)
 box(0, .016, .20, .07, .044, .018, brass, lockboxLid)
 box(0, .085, .108, .055, .035, .02, brass, cashBox)

 // Crisp ₹500 cash bundle + clean front-right leather grip clearly visible above notes/box
 const cashBundle = group(.02, .90, .36, sets.cashdesk)
 const cashGrip = tube(-.11, .055, .058, .016, .016, .15, 0x5c3320, cashBundle)
 for(let stack=0;stack<3;stack++){
  box(0, stack*.022, 0, .17, .019, .084, 0xc3caa8, cashBundle)
  box(0, stack*.022, 0, .045, .020, .088, 0xf2e3be, cashBundle)
 }
 print(0, .058, 0, .165, .080, (a, n) => {
  a.fillStyle='#bcc79e'; a.fillRect(0,0,n,n)
  a.strokeStyle='#4e6844'; a.lineWidth=n*.04; a.strokeRect(n*.04,n*.04,n*.92,n*.92)
  a.fillStyle='#2a3e28'; a.textAlign='center'; a.font=`900 ${Math.round(n*.30)}px Arial`; a.fillText('₹500', n/2, n*.48, n*.86)
  a.fillStyle='#912026'; a.font=`bold ${Math.round(n*.17)}px Georgia`; a.fillText('₹99,000 CASH', n/2, n*.80, n*.86)
 }, cashBundle, 512).rotation.x = -Math.PI/2

 // Grounded placard on right counter edge so it never overlaps Asha's face
 const samplePlate = makePlateWithPuris(.36, .735, .48, sets.cashdesk, .145, 6)
 const coin = tube(.48, .745, .60, .034, .034, .009, brass, sets.cashdesk)
 const placardUpfront = group(.36, .85, .24, sets.cashdesk)
 box(0, -.095, 0, .32, .03, .08, darkWood, placardUpfront)
 box(0, 0, 0, .44, .20, .02, darkWood, placardUpfront)
 const placardFace = print(0, 0, .012, .41, .175, (a, n) => {
  a.fillStyle='#fff6dd'; a.fillRect(0,0,n,n)
  a.strokeStyle='#9d3426'; a.lineWidth=n*.035; a.strokeRect(n*.035,n*.035,n*.93,n*.93)
  a.textAlign='center'; a.fillStyle='#8c1f21'; a.font=`900 ${Math.round(n*.22)}px Arial`; a.fillText('₹99,000 CASH', n/2, n*.42, n*.88)
  a.fillStyle='#1f4a3c'; a.font=`bold ${Math.round(n*.13)}px Georgia`; a.fillText('BINA BYAAJ • UPFRONT', n/2, n*.75, n*.88)
 }, placardUpfront, 512)

 // -------------------------------------------------------------------------
 // 3. Flipping 9-Year Desk Calendar (2026 -> 2035, NO chalkboard)
 // -------------------------------------------------------------------------
 const calendar = group(.08, .735, .40, sets.cashdesk)
 box(0, .15, -.05, .46, .30, .035, darkWood, calendar).rotation.x = -.32
 box(0, .015, .01, .48, .03, .16, darkWood, calendar)
 for(const rx of [-.14, 0, .14]) ring(rx, .33, -.01, .024, .006, brass, calendar).rotation.y = 1.57
 print(0, .195, -.005, .42, .24, (a, n) => {
  a.fillStyle='#fff7e0'; a.fillRect(0,0,n,n)
  a.fillStyle='#b32325'; a.fillRect(0,0,n,n*.28)
  a.textAlign='center'; a.fillStyle='#ffeb9c'; a.font=`900 ${Math.round(n*.135)}px Arial`; a.fillText('2035 • 9 SAAL', n/2, n*.20, n*.88)
  a.fillStyle='#1d2432'; a.font=`900 ${Math.round(n*.19)}px Arial`; a.fillText('3,300 DAYS', n/2, n*.55, n*.88)
  a.fillStyle='#5c2a1b'; a.font=`bold ${Math.round(n*.095)}px Georgia`; a.fillText('₹99,000 ÷ ₹30 / day', n/2, n*.78, n*.88)
 }, calendar, 512)
 const flipPivot = group(0, .32, 0, calendar)
 const calPageFront = print(0, -.125, .01, .42, .24, () => {}, flipPivot, 512)
 function setCalendarYear(yr){
  const a = calPageFront.material.map.image.getContext('2d'), n = 512
  a.fillStyle='#fff8e8'; a.fillRect(0,0,n,n)
  a.fillStyle = yr >= 2034 ? '#b32325' : '#145b52'; a.fillRect(0,0,n,n*.30)
  a.textAlign='center'; a.fillStyle='#ffe287'; a.font=`900 ${Math.round(n*.20)}px Arial`; a.fillText(String(yr), n/2, n*.22, n*.88)
  a.fillStyle='#211a2d'; a.font=`900 ${Math.round(n*.18)}px Arial`; a.fillText(`YEAR ${yr - 2025}`, n/2, n*.60, n*.88)
  a.fillStyle='#723821'; a.font=`bold ${Math.round(n*.10)}px Georgia`; a.fillText('₹30 / PLATE DAILY', n/2, n*.84, n*.88)
  calPageFront.material.map.needsUpdate = true
 }
 setCalendarYear(2026)

 // -------------------------------------------------------------------------
 // 4. Engraved Prepaid Model Nameplate (Shot 12, cashdesk)
 // -------------------------------------------------------------------------
 const prepaidSign = group(.02, .735, .34, sets.cashdesk)
 const prepaidHandle = tube(-.265, .07, .035, .014, .014, .16, darkWood, prepaidSign)
 box(0, .14, 0, .44, .24, .028, darkWood, prepaidSign)
 box(0, .14, 0, .46, .26, .018, brass, prepaidSign)
 print(0, .14, .016, .42, .22, (a, n) => {
  a.fillStyle='#193f40'; a.fillRect(0,0,n,n)
  a.strokeStyle='#ffc95c'; a.lineWidth=n*.035; a.strokeRect(n*.035,n*.035,n*.93,n*.93)
  a.textAlign='center'; a.fillStyle='#ffe282'; a.font=`900 ${Math.round(n*.17)}px Arial`; a.fillText('PREPAID', n/2, n*.32, n*.86)
  a.fillStyle='#ffffff'; a.font=`900 ${Math.round(n*.19)}px Arial`; a.fillText('MODEL', n/2, n*.56, n*.86)
  a.fillStyle='#ffd26f'; a.font=`bold ${Math.round(n*.095)}px Georgia`; a.fillText('PAY NOW • SERVE LATER', n/2, n*.82, n*.86)
 }, prepaidSign, 512)

 // -------------------------------------------------------------------------
 // 5. Smartphone + Press Mic (reels_phone, news_mic, lane)
 // -------------------------------------------------------------------------
 const phone = group(0, 0, 0, root)
 const phoneHandle = tube(-.058, -.02, .015, .013, .013, .16, 0x262932, phone)
 box(0, .03, 0, .092, .175, .014, 0x1b1e26, phone)
 print(0, .03, .009, .082, .158, (a, n) => {
  a.fillStyle='#1e2736'; a.fillRect(0,0,n,n)
  a.strokeStyle='#ff3c3c'; a.lineWidth=n*.04; a.strokeRect(n*.04,n*.04,n*.92,n*.92)
  a.fillStyle='#ff3c3c'; a.beginPath(); a.arc(n*.17,n*.17,n*.05,0,7); a.fill()
  a.fillStyle='#ffffff'; a.font=`900 ${Math.round(n*.12)}px Arial`; a.fillText('LIVE REEL', n*.27, n*.21, n*.65)
  a.fillStyle='#ffd869'; a.textAlign='center'; a.font=`900 ${Math.round(n*.21)}px Arial`; a.fillText('₹99,000', n/2, n*.54, n*.86)
  a.fillStyle='#ffffff'; a.font=`bold ${Math.round(n*.13)}px Arial`; a.fillText('PANI PURI!', n/2, n*.75, n*.86)
 }, phone, 512)

 const mic = group(0, 0, 0, root)
 const micStem = tube(0, 0, 0, .014, .014, .18, 0x1b1c22, mic)
 mesh(new T.SphereGeometry(.032, 14, 12), 0x3b404d, 0, .125, 0, mic)
 box(0, .072, 0, .072, .054, .072, 0xbd2127, mic)
 print(0, .072, .038, .064, .046, (a, n) => {
  a.fillStyle='#bd2127'; a.fillRect(0,0,n,n)
  a.fillStyle='#fff6d4'; a.textAlign='center'; a.font=`900 ${Math.round(n*.34)}px Arial`; a.fillText('NEWS', n/2, n*.62, n*.88)
 }, mic, 256)

 // -------------------------------------------------------------------------
 // 6. Stacking Steel Plates + Serving Paddle (stomach_limit, dusk_stall)
 // -------------------------------------------------------------------------
 const plateStack = []
 for(let i=0;i<5;i++){
  const pg = makePlateWithPuris(-.04 + (i%2)*.018, .415 + i*.025, 1.44, sets.dusk_stall, .095, i<2?2:1)
  plateStack.push(pg)
 }
 const servePaddle = group(0, 0, 0, sets.dusk_stall)
 const serveHandle = tube(-.16, -.02, 0, .015, .015, .16, darkWood, servePaddle)
 tube(0, .005, 0, .14, .11, .018, steel, servePaddle)
 makePuri(0, .05, 0, .056, servePaddle, true)

 // -------------------------------------------------------------------------
 // 7. Hanging Brass Beam Balance Scale Tarazu (mandi_cost, mandi)
 // -------------------------------------------------------------------------
 const scale = group(.10, 1.15, .28, sets.mandi)
 const scaleHandle = tube(0, .06, 0, .015, .015, .16, darkWood, scale)
 const scaleBeam = group(0, -.02, 0, scale)
 box(0, 0, 0, .64, .024, .026, brass, scaleBeam)
 tube(0, .05, 0, .01, .01, .1, brass, scaleBeam)
 const panL = group(-.30, -.02, 0, scaleBeam)
 for(const ang of [0, 2.09, 4.18]){
  const cord = tube(Math.cos(ang)*.045, -.11, Math.sin(ang)*.045, .003, .003, .22, 0x9b7034, panL)
  cord.rotation.z = Math.cos(ang)*.34; cord.rotation.x = -Math.sin(ang)*.34
 }
 tube(0, -.21, 0, .125, .10, .018, brass, panL)
 makePuri(-.03, -.175, 0, .035, panL, false)
 makePuri(.035, -.175, .02, .035, panL, false)
 print(0, -.10, .11, .22, .10, (a, n) => {
  a.fillStyle='#fff6dc'; a.fillRect(0,0,n,n)
  a.strokeStyle='#156055'; a.lineWidth=n*.06; a.strokeRect(n*.05,n*.05,n*.90,n*.90)
  a.fillStyle='#156055'; a.textAlign='center'; a.font=`900 ${Math.round(n*.34)}px Arial`; a.fillText('< ₹15', n/2, n*.64, n*.86)
 }, panL, 256)
 const panR = group(.30, -.02, 0, scaleBeam)
 for(const ang of [0, 2.09, 4.18]){
  const cord = tube(Math.cos(ang)*.045, -.11, Math.sin(ang)*.045, .003, .003, .22, 0x9b7034, panR)
  cord.rotation.z = Math.cos(ang)*.34; cord.rotation.x = -Math.sin(ang)*.34
 }
 tube(0, -.21, 0, .135, .11, .018, brass, panR)
 makePlateWithPuris(0, -.202, 0, panR, .11, 5)
 print(0, -.10, .11, .22, .10, (a, n) => {
  a.fillStyle='#fff6dc'; a.fillRect(0,0,n,n)
  a.strokeStyle='#9d2323'; a.lineWidth=n*.06; a.strokeRect(n*.05,n*.05,n*.90,n*.90)
  a.fillStyle='#9d2323'; a.textAlign='center'; a.font=`900 ${Math.round(n*.38)}px Arial`; a.fillText('₹30', n/2, n*.64, n*.86)
 }, panR, 256)

 const passFlash = group(0, 0, 0, sets.dusk_stall)
 const passFlashShaft = tube(-.165, -.02, .02, .014, .014, .16, 0x982528, passFlash)
 box(0, 0, 0, .28, .17, .014, brass, passFlash)
 print(0, 0, .009, .265, .155, (a, n) => {
  a.fillStyle='#8f1821'; a.fillRect(0,0,n,n)
  a.strokeStyle='#ffce62'; a.lineWidth=n*.05; a.strokeRect(n*.05,n*.05,n*.90,n*.90)
  a.textAlign='center'; a.fillStyle='#fff5cf'; a.font=`900 ${Math.round(n*.22)}px Arial`; a.fillText('LIFETIME', n/2, n*.38, n*.86)
  a.fillStyle='#ffdd68'; a.font=`900 ${Math.round(n*.30)}px Arial`; a.fillText('PASS', n/2, n*.75, n*.86)
 }, passFlash, 256)

 const payNote = box(.22, .73, .55, .14, .012, .075, 0x89ba78, sets.dusk_stall)

 // -------------------------------------------------------------------------
 // 9. HAAN / NAHI Wooden Tokens & 3D Grounded Deadpan Garry Card (dusk_stall)
 // -------------------------------------------------------------------------
 const tokens = group(-.42, .735, .92, sets.dusk_stall)
 box(-.11, .05, 0, .18, .10, .024, 0x166c49, tokens)
 print(-.11, .05, .015, .168, .088, (a, n) => {
  a.fillStyle='#166c49'; a.fillRect(0,0,n,n)
  a.fillStyle='#fff8dc'; a.textAlign='center'; a.font=`900 ${Math.round(n*.36)}px Arial`; a.fillText('HAAN', n/2, n*.64, n*.88)
 }, tokens, 256)
 box(.11, .05, 0, .18, .10, .024, 0xa82128, tokens)
 print(.11, .05, .015, .168, .088, (a, n) => {
  a.fillStyle='#a82128'; a.fillRect(0,0,n,n)
  a.fillStyle='#fff8dc'; a.textAlign='center'; a.font=`900 ${Math.round(n*.36)}px Arial`; a.fillText('NAHI', n/2, n*.64, n*.88)
 }, tokens, 256)

 const gCanvas = document.createElement('canvas')
 gCanvas.width = gCanvas.height = 512
 const gCtx = gCanvas.getContext('2d')
 const gTex = new T.CanvasTexture(gCanvas)
 gTex.colorSpace = T.SRGBColorSpace
 const garryCard = new T.Mesh(
  new T.PlaneGeometry(.82, .82),
  new T.MeshBasicMaterial({map:gTex, transparent:true, side:T.DoubleSide, alphaTest:.05})
 )
 garryCard.position.set(.52, .72 + .20, .95)
 sets.dusk_stall.add(garryCard)
 pool(T, w, sets.dusk_stall, .52, .724, .95, .34, .26, .65)

 function updateGarry(t, v){
  gCtx.clearRect(0, 0, 512, 512)
  gCtx.save()
  gCtx.translate(256, 392)
  gCtx.scale(2.15, 2.15)
  gCtx.translate(0, -62)
  mascot(gCtx, t, v)
  gCtx.restore()
  gTex.needsUpdate = true
 }

 function updatePlacard(title, sub){
  const a = placardFace.material.map.image.getContext('2d'), n = 512
  a.fillStyle='#fff6dd'; a.fillRect(0,0,n,n)
  a.strokeStyle='#9d3426'; a.lineWidth=n*.035; a.strokeRect(n*.035,n*.035,n*.93,n*.93)
  a.textAlign='center'; a.fillStyle='#8c1f21'; a.font=`900 ${Math.round(n*.18)}px Arial`; a.fillText(title, n/2, n*.42, n*.86)
  a.fillStyle='#1f4a3c'; a.font=`bold ${Math.round(n*.11)}px Georgia`; a.fillText(sub, n/2, n*.75, n*.86)
  placardFace.material.map.needsUpdate = true
 }

 return {
  passTap, passTapShaft,
  cashBox, lockboxLid, cashBundle, cashGrip,
  samplePlate, coin, placardUpfront, updatePlacard,
  calendar, flipPivot, setCalendarYear,
  prepaidSign, prepaidHandle,
  phone, phoneHandle, mic, micStem,
  plateStack, servePaddle, serveHandle,
  scale, scaleBeam, scaleHandle, panL, panR,
  passFlash, passFlashShaft, payNote,
  tokens, garryCard, updateGarry
 }
}
