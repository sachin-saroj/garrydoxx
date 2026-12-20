// Class A 1996 Hero Props for Pepsi vs. John (all grip sockets strictly unit world scale 1,1,1)
export function printTex(T, w, h, draw) {
 const el = document.createElement('canvas'); el.width = w; el.height = h
 const c = el.getContext('2d'); c.lineCap = c.lineJoin = 'round'
 draw(c, w, h)
 const t = new T.CanvasTexture(el); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4
 return t
}

export function buildUnarmedJet(T, scene, parent) {
 const jet = new T.Group(); parent.add(jet)
 const bodyMat = new T.MeshStandardMaterial({ color: 0x9aa6b5, roughness: .36, metalness: .38 })
 const darkMat = new T.MeshStandardMaterial({ color: 0x262c36, roughness: .55, metalness: .25 })
 const navyAccent = new T.MeshStandardMaterial({ color: 0x1b4b94, roughness: .40, metalness: .28 })
 const glassMat = new T.MeshStandardMaterial({ color: 0x7bc2e8, roughness: .14, metalness: .20 })
 const tireMat = new T.MeshStandardMaterial({ color: 0x181a20, roughness: .86 })

 const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz)
  o.castShadow = o.receiveShadow = true; jet.add(o); return o
 }

 // Sculpted fuselage along X axis (nose +X, tail -X), resting above grounded tricycle gear at y = 0
 add(new T.CylinderGeometry(.30, .34, 2.15, 24), bodyMat, -.12, .84, 0, 0, 0, Math.PI / 2)
 add(new T.CylinderGeometry(.03, .30, .82, 24), bodyMat, 1.36, .81, 0, 0, 0, -Math.PI / 2) // compact tapered nose cone
 add(new T.CylinderGeometry(.21, .31, .76, 20), navyAccent, -1.52, .86, 0, 0, 0, Math.PI / 2) // tail cone
 // Side air intakes + crisp dark intake lips
 for (const s of [-1, 1]) {
  add(new T.CylinderGeometry(.16, .18, .78, 16), bodyMat, .24, .82, s * .32, 0, 0, Math.PI / 2)
  add(new T.CylinderGeometry(.125, .125, .06, 16), darkMat, .62, .82, s * .32, 0, 0, Math.PI / 2)
 }
 // Glass bubble canopy + cockpit coaming
 add(new T.SphereGeometry(.21, 20, 14), glassMat, .62, 1.09, 0).scale.set(1.85, .76, .80)
 // Swept thick wings (unarmed — zero pylons/missiles)
 const wingShape = new T.Shape()
 wingShape.moveTo(.40, 0); wingShape.lineTo(-.40, 1.38); wingShape.lineTo(-.84, 1.38); wingShape.lineTo(-.60, 0); wingShape.closePath()
 const wingGeo = new T.ExtrudeGeometry(wingShape, { depth: .05, bevelEnabled: true, bevelThickness: .014, bevelSize: .014, bevelSegments: 2 })
 for (const s of [-1, 1]) {
  const w = add(wingGeo, bodyMat, .08, .98, 0, Math.PI / 2, 0, 0)
  if (s === -1) w.scale.y = -1
 }
 // Vertical tail stabilizer + horizontal tailplanes
 const finShape = new T.Shape()
 finShape.moveTo(0, 0); finShape.lineTo(-.48, .82); finShape.lineTo(-.90, .82); finShape.lineTo(-.72, 0); finShape.closePath()
 add(new T.ExtrudeGeometry(finShape, { depth: .042, bevelEnabled: true, bevelThickness: .01, bevelSize: .01 }), navyAccent, -1.02, 1.02, -.021)
 for (const s of [-1, 1]) {
  add(new T.BoxGeometry(.44, .036, .62), bodyMat, -1.46, .91, s * .38, 0, s * -.32, 0)
 }
 // Grounded tricycle landing gear (rubber tires touch y = 0 cleanly)
 add(new T.CylinderGeometry(.032, .032, .54, 12), darkMat, .88, .42, 0)
 add(new T.CylinderGeometry(.125, .125, .075, 18), tireMat, .88, .125, 0, Math.PI / 2, 0, 0)
 for (const s of [-1, 1]) {
  add(new T.CylinderGeometry(.036, .036, .56, 12), darkMat, -.34, .42, s * .42, s * .14, 0, 0)
  add(new T.CylinderGeometry(.14, .14, .09, 18), tireMat, -.34, .14, s * .47, Math.PI / 2, 0, 0)
 }
 return jet
}

export function buildProps(T, scene) {
 const mat = (color, roughness = .65, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness })
 const texMat = (map, roughness = .62, metalness = 0) => new T.MeshStandardMaterial({ map, roughness, metalness })

 // 1. Retro Soda Can (unit scale CylinderGeometry radius=0.031, height=0.118 for round grip!)
 const canGroup = new T.Group(); scene.add(canGroup)
 const canTex = printTex(T, 512, 256, (c, w, h) => {
  c.fillStyle = '#144fa6'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 118); c.bezierCurveTo(170, 82, 340, 165, w, 122); c.lineTo(w, 164); c.bezierCurveTo(340, 205, 170, 122, 0, 158); c.closePath(); c.fill()
  c.fillStyle = '#d92638'; c.fillRect(0, 0, w, 86)
  c.fillStyle = '#fffdf8'; c.font = '900 44px Arial'; c.textAlign = 'center'; c.fillText('PEPSI STUFF', w * .5, 58)
  c.font = 'bold 26px Arial'; c.fillStyle = '#ffe580'; c.fillText('1996 PROMO', w * .5, 224)
 })
 const canSocket = new T.Mesh(new T.CylinderGeometry(.031, .031, .118, 32), texMat(canTex, .34, .35))
 canSocket.castShadow = canSocket.receiveShadow = true
 canGroup.add(canSocket)
 const topRim = new T.Mesh(new T.CylinderGeometry(.029, .031, .01, 28), mat(0xd8dde5, .28, .6))
 topRim.position.y = .062; canGroup.add(topRim)
 const botRim = new T.Mesh(new T.CylinderGeometry(.030, .027, .009, 28), mat(0xd8dde5, .28, .6))
 botRim.position.y = -.062; canGroup.add(botRim)

 // 2. Advertisement Brochure (unit scale thin rigid Box for pinch grip!)
 const brochureGroup = new T.Group(); scene.add(brochureGroup)
 const broTex = printTex(T, 512, 680, (c, w, h) => {
  c.fillStyle = '#eef4ff'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#154799'; c.fillRect(0, 0, w, 124)
  c.fillStyle = '#fffdf8'; c.font = '900 44px Arial'; c.textAlign = 'center'; c.fillText('REWARDS 1996', w / 2, 78)
  c.fillStyle = '#1d2b44'; c.fillRect(36, 154, w - 72, 290)
  c.fillStyle = '#b4c8e8'; c.beginPath(); c.moveTo(86, 315); c.lineTo(410, 298); c.lineTo(445, 316); c.lineTo(395, 336); c.lineTo(135, 342); c.closePath(); c.fill()
  c.fillStyle = '#82a2d4'; c.beginPath(); c.moveTo(195, 298); c.lineTo(148, 224); c.lineTo(250, 298); c.closePath(); c.fill()
  c.fillStyle = '#ffd54f'; c.font = '900 50px Arial'; c.fillText('7,000,000 PTS', w / 2, 520)
  c.fillStyle = '#c82333'; c.font = 'bold 28px Arial'; c.fillText('DRINK PEPSI • COLLECT POINTS', w / 2, 588)
 })
 const brochureSocket = new T.Mesh(new T.BoxGeometry(.16, .22, .005), [
  mat(0xd7dfeb), mat(0xd7dfeb), mat(0xd7dfeb), mat(0xd7dfeb), texMat(broTex, .72), mat(0xdce4f0)
 ])
 brochureSocket.castShadow = brochureSocket.receiveShadow = true
 brochureGroup.add(brochureSocket)

 // 3. Open Reward Catalog with articulated spine page flap (no page-clipping!)
 const catalogGroup = new T.Group(); scene.add(catalogGroup)
 const leftPageTex = printTex(T, 512, 680, (c, w, h) => {
  c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#154799'; c.fillRect(24, 24, w - 48, 72)
  c.fillStyle = '#fff'; c.font = '900 34px Arial'; c.fillText('CATALOGUE RULES', 46, 72)
  c.fillStyle = '#222'; c.font = 'bold 26px Arial'
  c.fillText('T-Shirt .................. 75 PTS', 36, 155)
  c.fillText('Sunglasses ........... 175 PTS', 36, 205)
  c.fillStyle = '#fff3c4'; c.fillRect(24, 265, w - 48, 130)
  c.strokeStyle = '#d32f2f'; c.lineWidth = 4; c.strokeRect(24, 265, w - 48, 130)
  c.fillStyle = '#b71c1c'; c.font = '900 28px Arial'
  c.fillText('15 original points required', 38, 318)
  c.fillText('Additional points: $0.10 each', 38, 366)
  c.fillStyle = '#475569'; c.font = 'italic 22px Arial'
  c.fillText('Note: Jet not listed in catalogue.', 38, 458)
 })
 const rightPageTex = printTex(T, 512, 680, (c, w, h) => {
  c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#1d2d44'; c.font = '900 32px Arial'; c.fillText('OFFICIAL ORDER FORM', 42, 74)
  c.strokeStyle = '#475569'; c.lineWidth = 3
  for (let y = 130; y <= 510; y += 64) c.strokeRect(40, y, w - 80, 44)
  c.fillStyle = '#334155'; c.font = 'bold 22px Arial'
  c.fillText('ITEM CODE & POINTS:', 48, 160)
  c.fillText('15 ORIGINAL POINTS ATTACHED:', 48, 224)
  c.fillText('EXTRA POINTS @ $0.10 / PT:', 48, 288)
  c.fillText('SHIPPING & HANDLING: $8.50', 48, 352)
 })
 const catL = new T.Mesh(new T.BoxGeometry(.18, .24, .012), texMat(leftPageTex, .82))
 catL.position.set(-.092, 0, 0); catL.castShadow = catL.receiveShadow = true; catalogGroup.add(catL)
 const catR = new T.Mesh(new T.BoxGeometry(.18, .24, .012), texMat(rightPageTex, .82))
 catR.position.set(.092, 0, 0); catR.castShadow = catR.receiveShadow = true; catalogGroup.add(catR)
 const spine = new T.Mesh(new T.CylinderGeometry(.009, .009, .24, 14), mat(0x1e407a, .7))
 spine.position.set(0, 0, -.004); catalogGroup.add(spine)
 const pagePivot = new T.Group(); pagePivot.position.set(0, 0, .010); catalogGroup.add(pagePivot)
 const pageSocket = new T.Mesh(new T.BoxGeometry(.17, .23, .004), [
  mat(0xf5f0e1), mat(0xf5f0e1), mat(0xf5f0e1), mat(0xf5f0e1), texMat(rightPageTex, .82), texMat(leftPageTex, .82)
 ])
 pageSocket.position.set(.085, 0, 0); pageSocket.castShadow = true; pagePivot.add(pageSocket)

 // 4. Generic Fictional Cheque ($700,008.50) — includes separate giver & receiver child sockets for handoff()!
 const chequeGroup = new T.Group(); scene.add(chequeGroup)
 const chqTex = printTex(T, 512, 240, (c, w, h) => {
  c.fillStyle = '#edf5ed'; c.fillRect(0, 0, w, h)
  c.strokeStyle = '#3c6e57'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16)
  c.fillStyle = '#1d3c2e'; c.font = 'bold 24px Arial'; c.fillText('MERCHANT DRAFT • PROMO ORDER', 24, 46)
  c.fillStyle = '#ffffff'; c.fillRect(320, 74, 166, 46); c.strokeRect(320, 74, 166, 46)
  c.fillStyle = '#111'; c.font = '900 26px Courier New'; c.fillText('$700,008.50', 328, 106)
  c.font = 'bold 20px Arial'; c.fillText('PAY: PROMO REWARDS', 24, 106)
  c.fillStyle = '#475569'; c.font = '18px Arial'; c.fillText('MEMO: 7,000,000 PTS ($0.10/PT + $8.50)', 24, 162)
  c.strokeStyle = '#1f2937'; c.lineWidth = 2; c.beginPath(); c.moveTo(310, 200); c.bezierCurveTo(350, 175, 410, 212, 468, 190); c.stroke()
 })
 const chequeSocket = new T.Mesh(new T.BoxGeometry(.18, .085, .004), texMat(chqTex, .8))
 chequeSocket.castShadow = chequeSocket.receiveShadow = true; chequeGroup.add(chequeSocket)
 const chequeSockGiver = new T.Mesh(new T.BoxGeometry(.032, .032, .004), mat(0xedf5ed, .8))
 chequeSockGiver.position.set(-.058, -.022, 0); chequeSockGiver.visible = false; chequeGroup.add(chequeSockGiver)
 const chequeSockRecv = new T.Mesh(new T.BoxGeometry(.032, .032, .004), mat(0xedf5ed, .8))
 chequeSockRecv.position.set(.058, .022, 0); chequeSockRecv.visible = false; chequeGroup.add(chequeSockRecv)

 // 5. Symbolic "15 Original Points" Strip
 const stripTex = printTex(T, 256, 96, (c, w, h) => {
  c.fillStyle = '#fff5cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#154799'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8)
  c.fillStyle = '#b71c1c'; c.font = '900 26px Arial'; c.textAlign = 'center'; c.fillText('15 ORIGINAL PTS', w / 2, 58)
 })
 const pointsStrip = new T.Mesh(new T.BoxGeometry(.10, .038, .003), texMat(stripTex, .82))
 pointsStrip.castShadow = true; scene.add(pointsStrip)

 // 6. Manila Mailing Envelope (hollow pocket + hinged flap)
 const envGroup = new T.Group(); scene.add(envGroup)
 const envMat = mat(0xd8b882, .85)
 const envBack = new T.Mesh(new T.BoxGeometry(.21, .12, .003), envMat); envBack.position.z = -.004; envGroup.add(envBack)
 const envFront = new T.Mesh(new T.BoxGeometry(.21, .112, .003), envMat); envFront.position.set(0, -.004, .004); envGroup.add(envFront)
 for (const s of [-1, 1]) {
  const side = new T.Mesh(new T.BoxGeometry(.004, .12, .010), envMat); side.position.x = s * .103; envGroup.add(side)
 }
 const envFlapPivot = new T.Group(); envFlapPivot.position.set(0, .056, -.004); envGroup.add(envFlapPivot)
 const envFlap = new T.Mesh(new T.BoxGeometry(.206, .048, .0025), mat(0xcca96e, .85))
 envFlap.position.set(0, .024, 0); envFlapPivot.add(envFlap)

 // 7. 1996 Calculator with animated two-stage LCD + fingertip pinch/press target socket + 16 keys
 const calcGroup = new T.Group(); scene.add(calcGroup)
 const calcBody = new T.Mesh(new T.BoxGeometry(.14, .21, .024), mat(0x4b515c, .65))
 calcBody.castShadow = calcBody.receiveShadow = true; calcGroup.add(calcBody)
 const mkCalcScreen = (solved) => printTex(T, 256, 96, (c, w, h) => {
  c.fillStyle = '#97ab87'; c.fillRect(0, 0, w, h); c.fillStyle = '#182414'; c.font = 'bold 30px Courier New'
  c.textAlign = 'right'; c.fillText('7,000,000 x .10', w - 12, 36)
  c.font = '900 36px Courier New'; c.fillText(solved ? '= $700,000' : 'PRESS [ = ]', w - 12, 82)
 })
 const calcScreenTexPre = mkCalcScreen(false)
 const calcScreenTexPost = mkCalcScreen(true)
 const calcScreenMat = texMat(calcScreenTexPre, .3)
 const calcScreen = new T.Mesh(new T.BoxGeometry(.115, .042, .003), calcScreenMat)
 calcScreen.position.set(0, .068, .012); calcGroup.add(calcScreen)
 const calcKeys = []
 for (let r = 0; r < 4; r++) for (let col = 0; col < 4; col++) {
  const k = new T.Mesh(new T.BoxGeometry(.022, .020, .008), mat(col === 3 && r === 3 ? 0xc95a2b : 0x262930, .55))
  k.position.set(-.042 + col * .028, .022 - r * .028, .014); calcGroup.add(k); calcKeys.push(k)
 }
 // Key 15 (bottom-right orange '=' key) + 1996 ballpoint stylus/pen socket (round grip >=90mm, r=12mm)
 const calcKeySocket = calcKeys[15]
 const stylusGroup = new T.Group(); scene.add(stylusGroup)
 const stylusSocket = new T.Mesh(new T.CylinderGeometry(.012, .012, .11, 14), mat(0x1f4d8c, .45))
 stylusSocket.castShadow = true; stylusGroup.add(stylusSocket)
 const stylusTip = new T.Mesh(new T.ConeGeometry(.012, .022, 14), mat(0xd4aa4f, .35, .5))
 stylusTip.position.y = -.066; stylusTip.rotation.x = Math.PI; stylusGroup.add(stylusTip)

 // 8. Case File Dossier ("Leonard v. PepsiCo • 1999", unit scale pinch socket + hinged cover)
 const dossierGroup = new T.Group(); scene.add(dossierGroup)
 const dosTex = printTex(T, 512, 680, (c, w, h) => {
  c.fillStyle = '#caa86a'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#f8f6ee'; c.fillRect(54, 96, w - 108, 236); c.strokeStyle = '#1e293b'; c.lineWidth = 4; c.strokeRect(54, 96, w - 108, 236)
  c.fillStyle = '#111827'; c.font = '900 32px Arial'; c.textAlign = 'center'
  c.fillText('LEONARD v. PEPSICO', w / 2, 162)
  c.font = 'bold 26px Arial'; c.fillText('1999 COURT DOSSIER', w / 2, 212)
  c.fillStyle = '#b71c1c'; c.font = '900 32px Arial'; c.fillText('CLAIM REJECTED', w / 2, 282)
 })
 const dosBack = new T.Mesh(new T.BoxGeometry(.18, .24, .008), mat(0xbfa062, .82))
 dosBack.position.z = -.004; dossierGroup.add(dosBack)
 const dosPivot = new T.Group(); dosPivot.position.set(-.09, 0, .002); dossierGroup.add(dosPivot)
 const dossierSocket = new T.Mesh(new T.BoxGeometry(.18, .24, .006), [
  mat(0xc2a264), mat(0xc2a264), mat(0xc2a264), mat(0xc2a264), texMat(dosTex, .78), mat(0xf6f4ec)
 ])
 dossierSocket.position.set(.09, 0, 0); dossierSocket.castShadow = true; dosPivot.add(dossierSocket)

 // 9. Court Bench Acted Evidence Folder + Compact Legible Ruling Sign (S14 — guaranteed zero edge crop)
 const courtFileGroup = new T.Group(); scene.add(courtFileGroup)
 const cfBack = new T.Mesh(new T.BoxGeometry(.22, .26, .008), mat(0x8e6b40, .78))
 cfBack.position.z = -.004; courtFileGroup.add(cfBack)
 const cfPivot = new T.Group(); cfPivot.position.set(-.11, 0, .002); courtFileGroup.add(cfPivot)
 const cfTex = printTex(T, 512, 640, (c, w, h) => {
  c.fillStyle = '#f8f5ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#991b1b'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36)
  c.fillStyle = '#111827'; c.font = '900 32px Arial'; c.textAlign = 'center'
  c.fillText('LEONARD v. PEPSICO', w / 2, 118)
  c.fillText('1999 RULING', w / 2, 174)
  c.fillStyle = '#991b1b'; c.font = '900 40px Arial'; c.fillText('NOT AN OFFER', w / 2, 310)
  c.fillStyle = '#334155'; c.font = 'bold 26px Arial'; c.fillText('CLAIM REJECTED', w / 2, 405)
 })
 const courtFileSocket = new T.Mesh(new T.BoxGeometry(.22, .26, .006), [
  mat(0xa88252), mat(0xa88252), mat(0xa88252), mat(0xa88252), texMat(cfTex, .75), mat(0xd8c39b)
 ])
 courtFileSocket.position.set(.11, 0, 0); courtFileSocket.castShadow = true; cfPivot.add(courtFileSocket)

 const verdictTex = printTex(T, 640, 260, (c, w, h) => {
  c.fillStyle = '#172233'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12)
  c.fillStyle = '#ffd166'; c.font = '900 32px Arial'; c.textAlign = 'center'; c.fillText('AD ≠ BINDING OFFER', w / 2, 74)
  c.fillStyle = '#ffffff'; c.font = 'bold 22px Arial'; c.fillText('(UNDER THE FACTS OF THIS CASE)', w / 2, 126)
  c.fillStyle = '#f87171'; c.font = '900 26px Arial'; c.fillText('LEONARD v. PEPSICO (1999): REJECTED', w / 2, 198)
 })
 const verdictCard = new T.Mesh(new T.BoxGeometry(.88, .36, .035), texMat(verdictTex, .58))
 scene.add(verdictCard)

 return {
  canGroup, canSocket, brochureGroup, brochureSocket,
  catalogGroup, pagePivot, pageSocket,
  chequeGroup, chequeSocket, chequeSockGiver, chequeSockRecv, pointsStrip,
  envGroup, envFlapPivot,
  calcGroup, calcKeys, calcKeySocket, stylusGroup, stylusSocket, calcScreenMat, calcScreenTexPre, calcScreenTexPost,
  dossierGroup, dosPivot, dossierSocket,
  courtFileGroup, cfPivot, courtFileSocket,
  verdictCard
 }
}
