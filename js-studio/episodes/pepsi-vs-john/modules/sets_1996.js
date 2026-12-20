// 4 Distinct, Lit, Detailed 1996-1999 Environments for Pepsi vs. John (L01, L02, L03, L04)
import { workshop } from '../lib/world.js'
import { buildUnarmedJet, printTex } from './props_1996.js'

export function buildAllSets(T, scene, seed = 1996) {
 const L01 = new T.Group(), L02 = new T.Group(), L03 = new T.Group(), L04 = new T.Group()
 scene.add(L01, L02, L03, L04)

 // --- L01: 1996 Corporate Reception Desk (lived-in office with architectural trim, plant, rack, clock) ---
 const w1 = workshop(T, L01, seed)
 w1.box(0, -.05, 0, 8, .1, 6, w1.finish(0xc7bca8, 'tile', 4)) // tiled office floor
 w1.box(0, 1.6, -2.6, 8, 3.2, .18, w1.finish(0xe8e2d5, 'plain')) // back wall
 w1.box(-4, 1.6, 0, .18, 3.2, 6, w1.finish(0xdfe4ea, 'plain')) // left window wall
 w1.box(4, 1.6, 0, .18, 3.2, 6, w1.finish(0xe5dfd2, 'plain'))
 // Left window opening + blinds slats + window sill
 w1.box(-3.88, 1.75, -.4, .06, 1.5, 2.2, w1.finish(0xa8d4f0, 'glaze'))
 w1.box(-3.85, .98, -.4, .12, .05, 2.3, w1.finish(0x9a7552, 'wood'))
 for (let y = 1.1; y <= 2.4; y += .14) w1.box(-3.84, y, -.4, .03, .04, 2.1, w1.finish(0xd8d3c8, 'plain'))
 // Corporate reception counter (z = 0, height = 0.78m, slim 0.52m depth) + recessed front wood panel + desk blotter
 w1.box(0, .375, 0, 1.98, .75, .48, w1.finish(0x8e613e, 'wood', 2))
 w1.box(0, .375, .245, 1.76, .52, .02, w1.finish(0x6d472b, 'wood', 2))
 w1.box(0, .775, 0, 2.04, .05, .52, w1.finish(0xb8865c, 'wood', 2))
 w1.box(-.04, .803, .05, .62, .006, .34, w1.finish(0x233834, 'plain')) // dark green desk blotter
 // 1996 CRT terminal + beige corded desk phone + pen cup + calendar
 w1.box(.64, .94, -.12, .32, .28, .28, w1.finish(0xd9d2be, 'plain'))
 w1.box(.64, .95, .03, .25, .20, .02, w1.finish(0x284e4a, 'glaze'))
 w1.box(-.64, .84, -.08, .18, .07, .20, w1.finish(0xd8d1be, 'plain'))
 w1.box(-.64, .88, -.08, .20, .04, .05, w1.finish(0xcac2ae, 'plain'))
 w1.tube(-.52, .85, .14, .032, .034, .09, w1.finish(0x2f3b4d, 'metal')) // pen cup
 w1.tube(-.52, .91, .14, .005, .005, .12, w1.finish(0x1f5ca8, 'plain'))
 const calTex = printTex(T, 256, 160, (c, w, h) => {
  c.fillStyle = '#fffdf7'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, 46)
  c.fillStyle = '#fff'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('MARCH 1996', w / 2, 32)
  c.fillStyle = '#1f2937'; c.font = '900 66px Arial'; c.fillText('28', w / 2, 128)
 })
 const calMesh = new T.Mesh(new T.BoxGeometry(.15, .11, .06), new T.MeshStandardMaterial({ map: calTex, roughness: .7 }))
 calMesh.position.set(.36, .855, .14); L01.add(calMesh)
 // Back wall sign + dado rail + wall clock + frosted side door + terracotta potted plant
 const signTex = printTex(T, 512, 160, (c, w, h) => {
  c.fillStyle = '#1c3e73'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d4aa4f'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12)
  c.fillStyle = '#ffffff'; c.font = '900 28px Arial'; c.textAlign = 'center'
  c.fillText('SODA CORP • PROMOTIONS', w / 2, 92)
 })
 const sign1 = new T.Mesh(new T.BoxGeometry(1.16, .34, .05), new T.MeshStandardMaterial({ map: signTex, roughness: .45 }))
 sign1.position.set(.05, 1.72, -2.48); L01.add(sign1)
 w1.box(0, .55, -2.49, 8, 1.1, .04, w1.finish(0x6e4a2f, 'wood', 3))
 w1.box(0, 1.12, -2.48, 8, .06, .06, w1.finish(0x4b311e, 'wood'))
 w1.box(-.92, 1.68, -2.48, .54, .70, .04, w1.finish(0x3a4a63, 'plain'))
 w1.box(-.92, 1.68, -2.45, .44, .60, .02, w1.finish(0xf4efe4, 'plain'))
 const clkRim = w1.tube(1.08, 1.85, -2.48, .18, .18, .04, w1.finish(0x28364a, 'metal')); clkRim.rotation.x = Math.PI / 2
 const clkFace = w1.tube(1.08, 1.85, -2.46, .15, .15, .02, w1.finish(0xfaf8f2, 'plain')); clkFace.rotation.x = Math.PI / 2
 w1.box(1.75, 1.05, -2.47, .96, 2.1, .05, w1.finish(0x7c5336, 'wood')) // office door frame
 w1.box(1.75, 1.45, -2.44, .64, .92, .02, w1.finish(0xb8cde0, 'glaze')) // frosted glass door inset
 w1.box(1.16, .20, -2.18, .18, .05, .04, w1.finish(0xe8e2d5, 'plain')) // wall outlet socket plate
 w1.tube(-1.42, .22, -2.12, .16, .12, .44, w1.finish(0xa34e32, 'plain')) // terracotta pot
 w1.tube(-1.42, .62, -2.12, .03, .04, .56, w1.finish(0x4e3524, 'wood'))
 const bush = new T.Mesh(new T.DodecahedronGeometry(.24, 1), w1.finish(0x2e663f, 'plain')); bush.position.set(-1.42, .96, -2.12); bush.castShadow = true; L01.add(bush)

 // --- L02: Lit 1996 Commercial Hangar Studio (runway stripes, steel trusses, overhead softboxes, full jet) ---
 const w2 = workshop(T, L02, seed + 1)
 w2.box(0, -.05, 0, 14, .1, 14, w2.finish(0x2a3342, 'plain')) // hangar concrete apron
 // Hangar taxiway yellow stripes + centerline leading cleanly under the jet
 w2.box(0, .004, -1.78, 3.8, .008, .08, w2.finish(0xd9a826, 'plain'))
 w2.box(0, .004, .55, 6.2, .008, .05, w2.finish(0x4a5972, 'plain'))
 // Ribbed hangar back wall + huge sliding hangar door + steel structural columns & overhead trusses
 w2.box(0, 2.5, -4.4, 14, 5.2, .2, w2.finish(0x1b263b, 'metal'))
 w2.box(0, 1.9, -4.26, 6.8, 3.8, .08, w2.finish(0x263854, 'metal'))
 for (const hx of [-2.9, -1.45, 0, 1.45, 2.9]) w2.box(hx, 1.9, -4.20, .08, 3.8, .12, w2.finish(0x141d2c, 'metal'))
 for (const sx of [-2.8, 2.8]) {
  w2.box(sx, 2.4, -3.2, .24, 4.8, .24, w2.finish(0x3a4a63, 'metal'))
  w2.box(sx, 2.4, -.8, .22, 4.8, .22, w2.finish(0x324158, 'metal'))
 }
 // Overhead studio light trusses + warm/cool softbox panels illuminating the hangar
 w2.box(0, 4.15, -1.8, 6.6, .16, .18, w2.finish(0x222c3c, 'metal'))
 for (const lx of [-1.6, 0, 1.6]) {
  w2.box(lx, 3.98, -1.8, .85, .08, .42, new T.MeshStandardMaterial({ color: 0xfff5de, emissive: 0xffe8b8, emissiveIntensity: .65, roughness: .2 }))
 }

 const studioJet = buildUnarmedJet(T, scene, L02)
 studioJet.scale.setScalar(.48)
 studioJet.position.set(.20, 0, -1.82); studioJet.rotation.y = -.78

 // Plinths for 75 PTS Shirt & 175 PTS Sunglasses (S05)
 const pShirt = new T.Group(), pGlasses = new T.Group(), cmpGroup = new T.Group()
 L02.add(pShirt, pGlasses, cmpGroup)
 const plinth = (g, x, z, label, col) => {
  const base = new T.Mesh(new T.CylinderGeometry(.22, .25, .56, 24), w2.finish(0x2d3b54, 'metal'))
  base.position.set(x, .28, z); base.castShadow = base.receiveShadow = true; g.add(base)
  const cap = new T.Mesh(new T.CylinderGeometry(.24, .24, .03, 24), w2.finish(0x52678a, 'metal'))
  cap.position.set(x, .57, z); g.add(cap)
  const t = printTex(T, 320, 120, (c, w, h) => {
   c.fillStyle = '#0f172a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8)
   c.fillStyle = col; c.font = '900 42px Arial'; c.textAlign = 'center'; c.fillText(label, w / 2, 74)
  })
  const card = new T.Mesh(new T.BoxGeometry(.44, .17, .03), new T.MeshStandardMaterial({ map: t, roughness: .5 }))
  card.position.set(x, .36, z + .25); g.add(card)
 }
 plinth(pShirt, -.29, .48, '75 POINTS', '#fff5d6')
 // Detailed tilted 1996 Pepsi graphic T-shirt with collar trim, chest crest & visible sleeves
 const shirtTex = printTex(T, 256, 256, (c, w, h) => {
  c.fillStyle = '#f2f6fc'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#154799'; c.fillRect(0, 96, w, 54)
  c.fillStyle = '#d92638'; c.fillRect(0, 84, w, 12)
  c.fillStyle = '#fff'; c.font = '900 38px Arial'; c.textAlign = 'center'; c.fillText('PEPSI', w / 2, 136)
  c.strokeStyle = '#154799'; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, 18, 40, 0, Math.PI); c.stroke()
 })
 const shirtGroup = new T.Group(); shirtGroup.position.set(-.29, .68, .48); shirtGroup.rotation.x = .42; pShirt.add(shirtGroup)
 const shirtTorso = new T.Mesh(new T.BoxGeometry(.28, .32, .05), new T.MeshStandardMaterial({ map: shirtTex, roughness: .8 }))
 shirtGroup.add(shirtTorso)
 for (const s of [-1, 1]) {
  const slv = new T.Mesh(new T.BoxGeometry(.12, .11, .048), w2.finish(0xe8effa, 'plain'))
  slv.position.set(s * .17, .09, 0); slv.rotation.z = s * -.38; shirtGroup.add(slv)
 }

 plinth(pGlasses, .32, .48, '175 POINTS', '#9be7ff')
 // Stylized oversized recognizable 1996 sunglasses on angled display stand
 const glGroup = new T.Group(); glGroup.position.set(.32, .68, .48); glGroup.rotation.x = -.18; pGlasses.add(glGroup)
 const frameMat = w2.finish(0x1b2029, 'metal'), lensMat = w2.finish(0x164268, 'glaze')
 for (const s of [-1, 1]) {
  const rim = new T.Mesh(new T.BoxGeometry(.13, .085, .022), frameMat); rim.position.set(s * .082, 0, 0); glGroup.add(rim)
  const lens = new T.Mesh(new T.BoxGeometry(.108, .064, .026), lensMat); lens.position.set(s * .082, 0, 0); glGroup.add(lens)
  const arm = new T.Mesh(new T.BoxGeometry(.016, .018, .16), frameMat); arm.position.set(s * .14, .01, -.08); glGroup.add(arm)
 }
 const bridge = new T.Mesh(new T.BoxGeometry(.065, .018, .02), frameMat); bridge.position.set(0, .018, 0); glGroup.add(bridge)

 // S08 Comparison Columns + Cash Stack placed cleanly IN LOWER FOREGROUND BELOW the jet (zero overlap!)
 const bar23M = new T.Mesh(new T.BoxGeometry(.36, .48, .22), w2.finish(0xd14141, 'plain'))
 bar23M.position.set(-.34, .24, .58); cmpGroup.add(bar23M)
 const tag23Tex = printTex(T, 256, 96, (c, w, h) => {
  c.fillStyle = '#7f1d1d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 42px Arial'; c.textAlign = 'center'; c.fillText('$23M JET', w / 2, 62)
 })
 const tag23 = new T.Mesh(new T.BoxGeometry(.34, .13, .02), new T.MeshStandardMaterial({ map: tag23Tex, roughness: .5 }))
 tag23.position.set(-.34, .24, .70); cmpGroup.add(tag23)

 const bar700k = new T.Mesh(new T.BoxGeometry(.36, .09, .22), w2.finish(0x2da86e, 'plain'))
 bar700k.position.set(.34, .045, .58); cmpGroup.add(bar700k)
 // Realistic green cash stacks sitting right atop the $700K block!
 for (const cx of [-.08, .08]) {
  const stack = new T.Mesh(new T.BoxGeometry(.11, .06, .07), w2.finish(0x4f9a5d, 'plain'))
  stack.position.set(.34 + cx, .12, .58); cmpGroup.add(stack)
  const band = new T.Mesh(new T.BoxGeometry(.024, .064, .074), w2.finish(0xe8d595, 'plain'))
  band.position.set(.34 + cx, .12, .58); cmpGroup.add(band)
 }
 const tag700Tex = printTex(T, 256, 96, (c, w, h) => {
  c.fillStyle = '#14532d'; c.fillRect(0, 0, w, h); c.fillStyle = '#bbf7d0'; c.font = '900 36px Arial'; c.textAlign = 'center'; c.fillText('$700K PTS', w / 2, 62)
 })
 const tag700 = new T.Mesh(new T.BoxGeometry(.34, .13, .02), new T.MeshStandardMaterial({ map: tag700Tex, roughness: .5 }))
 tag700.position.set(.34, .22, .70); cmpGroup.add(tag700)

 const cmpTex = printTex(T, 512, 160, (c, w, h) => {
  c.fillStyle = '#0f172a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8)
  c.fillStyle = '#ff8a80'; c.font = '900 32px Arial'; c.textAlign = 'center'; c.fillText('JET VALUE: ~$23M', w / 2, 62)
  c.fillStyle = '#69f0ae'; c.font = '900 32px Arial'; c.fillText('POINTS COST: $700K', w / 2, 122)
 })
 const cmpSign = new T.Mesh(new T.BoxGeometry(.88, .28, .03), new T.MeshStandardMaterial({ map: cmpTex, roughness: .5 }))
 cmpSign.position.set(0, 1.72, .05); cmpGroup.add(cmpSign)

 // Sleek compact side table for S15 can placement (low 0.62m height, never hides John's torso!)
 const canPedestal = new T.Mesh(new T.CylinderGeometry(.12, .14, .62, 20), w2.finish(0x283244, 'metal'))
 canPedestal.position.set(-.18, .31, 1.24); canPedestal.castShadow = canPedestal.receiveShadow = true; L02.add(canPedestal)

 // Huge 7,000,000 POINTS pedestal sign placed below jet nose gear (clear inside frame!)
 const jetPtsTex = printTex(T, 640, 160, (c, w, h) => {
  c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
  c.fillStyle = '#fff59d'; c.font = '900 50px Arial'; c.textAlign = 'center'; c.fillText('7,000,000 POINTS', w / 2, 100)
 })
 const jetSign = new T.Mesh(new T.BoxGeometry(.86, .22, .04), new T.MeshStandardMaterial({ map: jetPtsTex, roughness: .5 }))
 jetSign.position.set(.26, .20, -.82); jetSign.rotation.y = -.20; L02.add(jetSign)

 // --- L03: John's 1996 Apartment Study (4.5 x 4 x 2.8m — rug, study chair, lamp, unified CRT group) ---
 const w3 = workshop(T, L03, seed + 2)
 w3.box(0, -.05, 0, 5, .1, 4.5, w3.finish(0x9c724d, 'wood', 3))
 w3.box(0, .005, -.35, 2.2, .01, 1.5, w3.finish(0x4c5f72, 'plain')) // woven apartment rug under desk
 w3.box(0, 1.4, -2.0, 5, 2.9, .18, w3.finish(0xd8d3c8, 'plain'))
 w3.box(-2.3, 1.4, 0, .18, 2.9, 4.5, w3.finish(0xd2cebf, 'plain'))
 w3.box(0, .06, -1.89, 5, .12, .04, w3.finish(0x523622, 'wood')) // baseboard trim
 // Back-wall window + blinds + bookshelves + 90s poster + wall outlet
 w3.box(-.88, 1.65, -1.89, .95, 1.05, .04, w3.finish(0x638cb8, 'glaze'))
 for (let y = 1.25; y <= 2.1; y += .14) w3.box(-.88, y, -1.86, .92, .03, .02, w3.finish(0xe8e2d5, 'plain'))
 w3.box(.54, 1.48, -1.82, .74, 1.15, .20, w3.finish(0x5e3e26, 'wood'))
 for (const sy of [1.22, 1.62]) w3.box(.54, sy, -1.73, .68, .03, .16, w3.finish(0x472d1b, 'wood'))
 for (let i = 0; i < 6; i++) w3.box(.28 + i * .10, 1.36, -1.72, .07, .24, .14, w3.finish([0x2b507a, 0x9e3632, 0x3b6e52, 0xc29338][i % 4], 'plain'))
 // Study Desk (z=-0.13, back=-0.51) & visible chair clearly behind John (z=-1.04)
 w3.box(0, .74, -.13, 1.48, .06, .76, w3.finish(0x6f482b, 'wood', 2))
 for (const sx of [-.66, .66]) for (const sz of [-.45, .19]) w3.box(sx, .36, sz, .06, .72, .06, w3.finish(0x4b311d, 'wood'))
 // Apartment desk chair at (-0.36, 0, -1.04) clear of John's Box3
 w3.box(-.36, .46, -1.04, .42, .05, .38, w3.finish(0x3a4d66, 'plain'))
 w3.box(-.36, .74, -1.21, .40, .46, .05, w3.finish(0x3a4d66, 'plain'))
 w3.tube(-.36, .23, -1.04, .025, .025, .44, w3.finish(0x282d36, 'metal'))
 // Warm brass banker's lamp tucked left clear of John & Acquaintance
 w3.tube(-.68, .79, -.46, .07, .08, .03, w3.finish(0xc79b42, 'metal'))
 w3.tube(-.68, .99, -.46, .012, .012, .40, w3.finish(0xc79b42, 'metal'))
 const shade = w3.tube(-.64, 1.14, -.40, .045, .095, .12, w3.finish(0x1f6b5c, 'metal'))
 shade.rotation.z = -.45

 // Unified 1996 CRT Television Group (casing + screen pivot together -> ZERO clipping!)
 const crtGroup = new T.Group(); crtGroup.position.set(.34, .96, -.46); crtGroup.rotation.y = -.26; L03.add(crtGroup)
 const crtBody = new T.Mesh(new T.BoxGeometry(.44, .38, .34), w3.finish(0x262930, 'plain'))
 crtBody.castShadow = crtBody.receiveShadow = true; crtGroup.add(crtBody)
 const crtBezel = new T.Mesh(new T.BoxGeometry(.40, .32, .02), w3.finish(0x181b21, 'metal'))
 crtBezel.position.set(0, .01, .175); crtGroup.add(crtBezel)
 const crtTex = printTex(T, 512, 384, (c, w, h) => {
  c.fillStyle = '#0d2b57'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffd54f'; c.font = '900 34px Arial'; c.textAlign = 'center'; c.fillText('PEPSI STUFF AD', w / 2, 74)
  c.fillStyle = '#90a4ae'; c.beginPath(); c.moveTo(96, 210); c.lineTo(400, 194); c.lineTo(426, 210); c.lineTo(380, 232); c.lineTo(130, 232); c.closePath(); c.fill()
  c.fillStyle = '#ffffff'; c.font = '900 36px Arial'; c.fillText('7,000,000 PTS', w / 2, 316)
 })
 const crtFace = new T.Mesh(new T.BoxGeometry(.34, .26, .01), new T.MeshStandardMaterial({ map: crtTex, emissive: 0x163d73, emissiveIntensity: .48 }))
 crtFace.position.set(0, .01, .188); crtGroup.add(crtFace)
 for (let b = 0; b < 3; b++) {
  const knob = new T.Mesh(new T.CylinderGeometry(.012, .012, .012, 12), w3.finish(0x9ca3af, 'metal'))
  knob.rotation.x = Math.PI / 2; knob.position.set(-.10 + b * .045, -.155, .176); crtGroup.add(knob)
 }

 // Wooden US MAIL wall positioned neatly at x=+1.15 inside camera reach for S09
 const mailWall = new T.Group(); L03.add(mailWall); mailWall.position.set(.92, 0, -.58)
 const mw = new T.Mesh(new T.BoxGeometry(.14, 2.2, 1.2), w3.finish(0x7c5032, 'wood'))
 mw.position.set(0, 1.1, 0); mailWall.add(mw)
 const slotHole = new T.Mesh(new T.BoxGeometry(.16, .045, .32), w3.finish(0x111318, 'plain'))
 slotHole.position.set(0, 1.02, 0); mailWall.add(slotHole)
 const slotLabelTex = printTex(T, 256, 80, (c, w, h) => {
  c.fillStyle = '#d4aa4f'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f1810'; c.font = '900 34px Arial'; c.textAlign = 'center'; c.fillText('US MAIL', w / 2, 52)
 })
 const slotPlate = new T.Mesh(new T.BoxGeometry(.02, .08, .28), new T.MeshStandardMaterial({ map: slotLabelTex, roughness: .4, metalness: .4 }))
 slotPlate.position.set(-.08, 1.11, 0); mailWall.add(slotPlate)

 // --- L04: 1999 US Federal Courtroom (fluted pilasters, clerestory windows, witness stand, judge lamp, pews) ---
 const w4 = workshop(T, L04, seed + 3)
 w4.box(0, -.05, 0, 8, .1, 7.5, w4.finish(0x7c5438, 'wood', 3))
 w4.box(0, 1.9, -3.2, 8, 3.8, .2, w4.finish(0x5b3b24, 'wood', 2)) // main wood wall
 for (const px of [-2.4, -1.2, 0, 1.2, 2.4]) w4.box(px, 1.9, -3.08, .18, 3.6, .08, w4.finish(0x492e1b, 'wood')) // fluted pilasters
 w4.box(-3.8, 1.9, 0, .2, 3.8, 7.5, w4.finish(0xd8d3c8, 'plain'))
 w4.box(3.8, 1.9, 0, .2, 3.8, 7.5, w4.finish(0xd8d3c8, 'plain'))
 // High courtroom clerestory windows
 for (const wz of [-1.4, .2]) for (const wx of [-3.68, 3.68]) w4.box(wx, 2.35, wz, .05, 1.25, 1.1, w4.finish(0xb0d0ea, 'glaze'))
 // Neutral federal court seal medallion above judge bench
 const sealMesh = w4.tube(0, 2.22, -3.05, .26, .26, .04, w4.finish(0xc89b3c, 'metal')); sealMesh.rotation.x = Math.PI / 2
 // Elevated judge bench (z = -2.1, dais height = 0.54m, bench top = 1.44m) + brass bench lamp
 w4.box(0, .27, -2.1, 3.0, .54, 1.45, w4.finish(0x4b2e1b, 'wood'))
 w4.box(0, .98, -1.62, 2.55, .92, .45, w4.finish(0x5f3c24, 'wood'))
 w4.box(0, 1.45, -1.62, 2.66, .05, .52, w4.finish(0x7d5133, 'wood'))
 w4.tube(-.72, 1.50, -1.58, .06, .07, .03, w4.finish(0xc89b3c, 'metal'))
 w4.tube(-.72, 1.66, -1.58, .012, .012, .28, w4.finish(0xc89b3c, 'metal'))
 w4.box(-.72, 1.78, -1.58, .18, .08, .10, w4.finish(0x1f6b5c, 'metal'))
 const plaqueTex = printTex(T, 384, 112, (c, w, h) => {
  c.fillStyle = '#c89b3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#24180c'; c.font = '900 34px Arial'; c.textAlign = 'center'; c.fillText('COURT • 1999', w / 2, 68)
 })
 const plaque = new T.Mesh(new T.BoxGeometry(.75, .20, .03), new T.MeshStandardMaterial({ map: plaqueTex, roughness: .4, metalness: .35 }))
 plaque.position.set(0, 1.15, -1.38); L04.add(plaque)
 // Left Witness Platform + front parapet rail (hollow standing bay clear of judge dais & ACQ Box3)
 w4.box(-1.08, .12, -1.14, .62, .24, .56, w4.finish(0x4f301c, 'wood'))
 w4.box(-1.08, .50, -.86, .62, .52, .05, w4.finish(0x583721, 'wood'))
 // Counsel desks shifted slightly forward (z=+0.04) clear of counsel steps
 for (const sx of [-.75, .75]) {
  w4.box(sx, .40, .04, .95, .80, .60, w4.finish(0x6e472b, 'wood'))
  w4.box(sx, .81, .04, .36, .015, .24, w4.finish(0xf4f0e6, 'plain'))
 }
 // Gallery bar + pews at z = +1.35
 w4.box(0, .42, 1.35, 3.8, .84, .12, w4.finish(0x5e3b22, 'wood'))
 w4.box(0, .35, 2.05, 3.6, .35, .44, w4.finish(0x5b3921, 'wood'))

 const heroNodes = new Set([pShirt, pGlasses, cmpGroup, jetSign, crtGroup])
 const isHeroChild = o => { for (let p = o; p; p = p.parent) if (heroNodes.has(p)) return true; return false }
 const worldsMap = { L01_office: L01, L02_ad_stage: L02, L03_room: L03, L04_courtroom: L04 }
 const blockersByWorld = {}
 for (const [id, g] of Object.entries(worldsMap)) {
  const arr = []
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry?.type === 'BoxGeometry' && !isHeroChild(o)) arr.push(o) })
  blockersByWorld[id] = arr
 }
 return { worldsMap, blockersByWorld, studioJet, pShirt, pGlasses, cmpGroup, canPedestal, jetSign, mailWall, crtGroup }
}
