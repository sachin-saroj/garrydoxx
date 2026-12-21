import * as T from './three.module.js'
import { rehearsal, perform, grasp } from './direct.mjs'
import { track, ramp } from './acting.mjs'

// ── Camera Choreography (15s, 450f @ 30fps, vertical span strictly 315–395) ──
// Keys: [seconds, targetX, targetY, targetZ, verticalSpan, yawDeg, pitchDeg]
const cameraKeys = [
 [0,0,98,10,344,-24,7],
 [1.65,2,90,8,362,0,13],
 [2.98,-4,81,12,349,23,17],
 [4.05,1,100,12,366,5,-3],
 [5.27,-3,95,8,353,-21,8],
 [6.62,-9,110,7,416,-5,2],
 [7.74,-11,94,11,420,15,10],
 [8.95,-12,81,8,428,25,19],
 [10.37,-9,93,7,439,-4,25],
 [11.83,-5,88,4,377,-24,7],
 [13.2,-4,99,4,362,-10,2],
 [15,-6,102,5,357,18,8]
]
const app = rehearsal({
  keys: cameraKeys,
  cast: [
    ['NANDU', -42, 2],
    ['GARRY',  48, 2],
  ],
  location: 'bazaar',
  time: 'morning',
  title: 'AAM BAZAAR',
  seed: 217,
  width: 540,
})

const { scene, art, actors } = app
const [nandu, garry] = actors
nandu.root.rotation.y = 0.08
garry.root.rotation.y = -0.14

// ── Shared Art Library Materials & Custom Textures ───────────────────────────
const matWoodDark  = art.material('wood',  0x5c2c18)
const matWoodWarm  = art.material('wood',  0x9a5328)
const matBrass     = art.material('metal', 0xf6bc42)
const matBronze    = art.material('metal', 0x6f4c24)
const matVelvet    = art.material('cloth', 0x7d1626)
const matClothRed  = art.material('cloth', 0xc93a2b)
const matClothGold = art.material('cloth', 0xffd268)
const matHandleRed = art.material('wood',  0xb82820)
const matStem      = art.material('wood',  0x485823)
const matLeaf      = art.material('cloth', 0x3b7f2c)
const matTileCream = art.material('tile',  0xf0dec0)

function makeOrnamentTexture() {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 256
  const k = c.getContext('2d')
  k.fillStyle = '#5e2217'
  k.fillRect(0, 0, 512, 256)
  k.strokeStyle = '#f6bf49'
  k.lineWidth = 10
  k.strokeRect(14, 14, 484, 228)
  k.lineWidth = 4
  k.strokeRect(30, 30, 452, 196)
  // Painted Mughal-style brass diamond motif across panels
  for (let i = 0; i < 4; i++) {
    const cx = 80 + i * 116
    k.save()
    k.translate(cx, 128)
    k.fillStyle = '#8b261c'
    k.strokeStyle = '#f6bf49'
    k.lineWidth = 4
    k.beginPath()
    k.moveTo(0, -56); k.lineTo(42, 0); k.lineTo(0, 56); k.lineTo(-42, 0); k.closePath()
    k.fill(); k.stroke()
    k.fillStyle = '#ffdf85'
    k.beginPath()
    k.arc(0, 0, 12, 0, Math.PI * 2)
    k.fill()
    k.restore()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

const matOrnatePanel = new T.MeshStandardMaterial({
  map: makeOrnamentTexture(),
  roughness: 0.48,
  metalness: 0.22,
})

function makeRunnerTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 256
  const k = c.getContext('2d')
  k.fillStyle = '#b93326'
  k.fillRect(0, 0, 256, 256)
  k.fillStyle = '#ffcb56'
  for (const x of [16, 226]) k.fillRect(x, 0, 14, 256)
  k.strokeStyle = '#ffe3a1'
  k.lineWidth = 3
  for (let y = 16; y < 256; y += 32) {
    k.beginPath()
    k.moveTo(56, y); k.lineTo(128, y - 10); k.lineTo(200, y); k.lineTo(128, y + 10); k.closePath()
    k.stroke()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

const matRunner = new T.MeshStandardMaterial({ map: makeRunnerTexture(), roughness: 0.86 })

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = receive
  parent.add(m)
  return m
}

// ── Sculpted Alphonso Mango Geometry (tapered, plump cheek, vertex blush) ───
function createMangoGeometry() {
  const pts = [
    new T.Vector2(0.0, -5.6),
    new T.Vector2(1.4, -5.3),
    new T.Vector2(2.8, -4.4),
    new T.Vector2(3.85, -2.9),
    new T.Vector2(4.25, -0.9),
    new T.Vector2(4.15,  1.2),
    new T.Vector2(3.55,  3.1),
    new T.Vector2(2.45,  4.6),
    new T.Vector2(1.1,   5.4),
    new T.Vector2(0.0,   5.65),
  ]
  const geo = new T.LatheGeometry(pts, 20)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const cBottom = new T.Color(0xf6b91c)
  const cMid    = new T.Color(0xff9c1a)
  const cBlush  = new T.Color(0xe6431e)
  const cTop    = new T.Color(0x9fb828)
  const tmp = new T.Color()

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    // Gentle classic mango S-curve & flattened cheek
    const u = (y + 5.6) / 11.25
    x += Math.sin(u * Math.PI) * 0.72 - (1 - u) * 0.65
    z *= 0.84
    pos.setXYZ(i, x, y, z)

    tmp.copy(cBottom).lerp(cMid, ramp(u, 0.0, 0.55))
    const cheek = ramp(x, -0.5, 4.2) * ramp(u, 0.25, 0.92)
    tmp.lerp(cBlush, cheek * 0.78)
    tmp.lerp(cTop, ramp(u, 0.82, 1.0) * 0.55)
    colors[i * 3]     = tmp.r
    colors[i * 3 + 1] = tmp.g
    colors[i * 3 + 2] = tmp.b
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

const mangoGeo = createMangoGeometry()
const mangoMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.34,
  metalness: 0.04,
})
const stemGeo = new T.CylinderGeometry(0.28, 0.42, 2.2, 8)
const leafGeo = new T.SphereGeometry(1, 10, 8)
leafGeo.scale(2.1, 0.22, 0.78)

function buildMango(scale = 1) {
  const g = new T.Group()
  const body = addMesh(g, mangoGeo, mangoMat)
  body.scale.setScalar(scale)
  const stem = addMesh(g, stemGeo, matStem, -0.15 * scale, 6.1 * scale, 0)
  stem.rotation.z = 0.28
  stem.scale.setScalar(scale)
  const leaf = addMesh(g, leafGeo, matLeaf, 1.5 * scale, 6.35 * scale, 0.25 * scale)
  leaf.rotation.set(0.2, 0.3, 0.35)
  leaf.scale.setScalar(scale)
  return g
}

// Small loose flying leaf / blossom petal accents for the eruption burst
const petalGeo = new T.SphereGeometry(1, 8, 6)
petalGeo.scale(1.6, 0.16, 0.65)
const petalMatLeaf = new T.MeshStandardMaterial({ color: 0x4b9431, roughness: 0.72 })
const petalMatGold = new T.MeshStandardMaterial({ color: 0xffc63d, roughness: 0.58 })

// ── Bazaar Mango Stall Set Extension (grounded, zero occluders over faces) ───
const stall = new T.Group()
scene.add(stall)

// Soft ground contact shadow disc beneath hero pedestal & actors
const shadowCanvas = document.createElement('canvas')
shadowCanvas.width = shadowCanvas.height = 128
const sctx = shadowCanvas.getContext('2d')
const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 62)
grad.addColorStop(0, 'rgba(32,16,12,0.44)')
grad.addColorStop(0.55, 'rgba(32,16,12,0.2)')
grad.addColorStop(1, 'rgba(32,16,12,0)')
sctx.fillStyle = grad
sctx.fillRect(0, 0, 128, 128)
const shadowTex = new T.CanvasTexture(shadowCanvas)
function addContactDisc(x, z, rx, rz, opacity = 0.85) {
  const m = new T.Mesh(
    new T.PlaneGeometry(rx, rz),
    new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false })
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 0.08, z)
  stall.add(m)
  return m
}
addContactDisc(-6, 14, 72, 48, 0.92)
const nanduShadow = addContactDisc(-42, 2, 44, 30, 0.72)
addContactDisc(48, 2, 46, 32, 0.72)

// Hero carved teak pedestal table (top EXACTLY at y = 46!)
const PED_X = -6, PED_Z = 14, PED_TOP = 46
const ped = new T.Group()
ped.position.set(PED_X, 0, PED_Z)
stall.add(ped)

// Tabletop & brass trim molding
art.box(ped, matWoodWarm, 0, PED_TOP - 2.5, 0, 56, 5, 36)
art.box(ped, matBrass,    0, PED_TOP - 4.2, 0, 57.5, 1.4, 37.5)
// Woven cloth runner draping across center front/back
art.box(ped, matRunner, 0, PED_TOP + 0.16, 0, 34, 0.32, 36.6)
art.box(ped, matRunner, 0, PED_TOP - 6.5, 18.2, 34, 13, 0.6)
art.box(ped, matRunner, 0, PED_TOP - 6.5, -18.2, 34, 13, 0.6)
// Gold fringe tassel band on front runner
art.box(ped, matClothGold, 0, PED_TOP - 13.0, 18.25, 34.4, 1.4, 0.8)
// Apron rails & ceramic tile inlay
art.box(ped, matWoodDark, 0, PED_TOP - 9.5, 0, 48, 9, 28)
art.box(ped, matTileCream, 0, PED_TOP - 9.5, 14.2, 40, 5, 0.6)
// Four stout turned legs + lower stretcher crossbars
for (const lx of [-22, 22]) {
  for (const lz of [-12, 12]) {
    addMesh(ped, new T.CylinderGeometry(2.4, 3.0, PED_TOP - 5, 12), matWoodDark, lx, (PED_TOP - 5) * 0.5, lz)
    addMesh(ped, new T.CylinderGeometry(3.3, 3.1, 2.2, 12), matBrass, lx, 3, lz)
    addMesh(ped, new T.CylinderGeometry(3.1, 2.9, 2.0, 12), matBrass, lx, PED_TOP - 10, lz)
  }
}
art.box(ped, matWoodWarm, 0, 11, -12, 44, 2.8, 2.8)
art.box(ped, matWoodWarm, 0, 11,  12, 44, 2.8, 2.8)
art.box(ped, matWoodWarm, -22, 11, 0, 2.8, 2.8, 24)
art.box(ped, matWoodWarm,  22, 11, 0, 2.8, 2.8, 24)

// Side & rear bazaar dressing (crates of mangoes, jars, marigold garland, lantern)
art.prop('crate', -96, 0, -28)
art.prop('crate',  96, 0, -26)
art.prop('jar',  -118, 0, -8)
art.prop('jar',   118, 0, -10)

// Stack tidy Alphonso mangoes inside the two side crates (purely background craft!)
for (const cx of [-96, 96]) {
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      for (let dz = -1; dz <= 0; dz++) {
        const m = buildMango(0.92)
        m.position.set(cx + col * 9.5 + (row % 2) * 3, 31 + row * 5.2, -28 + dz * 8 + (cx > 0 ? 2 : 0))
        m.rotation.set(0.35 + (col * 0.2), col * 0.6 + row, (row - 1) * 0.4)
        stall.add(m)
      }
    }
  }
}

// Rear bamboo basket & brass hanging scale silhouette (low & clear of hero faces)
const bgStand = new T.Group()
bgStand.position.set(0, 0, -64)
stall.add(bgStand)
art.box(bgStand, matWoodDark, 0, 19, 0, 96, 38, 30)
art.box(bgStand, matClothGold, 0, 39, 0, 100, 3, 34)
for (let i = -3; i <= 3; i++) {
  const m = buildMango(0.95)
  m.position.set(i * 11, 45, 4)
  m.rotation.set(0.15, i * 0.9, 0.25 * (i % 2 ? 1 : -1))
  bgStand.add(m)
}

// Overhead festive marigold garland strung across the stall canopy (high above heads)
const garlandPts = []
for (let i = 0; i <= 16; i++) {
  const u = i / 16
  const x = -110 + u * 220
  const y = 198 - Math.sin(u * Math.PI) * 18
  garlandPts.push(new T.Vector3(x, y, -40))
}
const marigoldOrange = new T.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.82 })
const marigoldYellow = new T.MeshStandardMaterial({ color: 0xffd12d, roughness: 0.82 })
for (let i = 0; i < garlandPts.length; i++) {
  const p = garlandPts[i]
  addMesh(stall, new T.SphereGeometry(4.2, 10, 8), i % 2 ? marigoldOrange : marigoldYellow, p.x, p.y, p.z, false, false)
  if (i % 4 === 0 && i > 0 && i < 16) {
    addMesh(stall, new T.ConeGeometry(3.2, 9, 8), matLeaf, p.x, p.y - 6, p.z, false, false).rotation.x = Math.PI
  }
}

// Motivated practical warm bazaar lamp hovering above the ornate box & actors
const heroLamp = art.prop('lamp', -4, 178, 12)
heroLamp.rotation.z = 0
const boxKeyLight = new T.PointLight(0xffcb6f, 4800, 260, 1.6)
boxKeyLight.position.set(-3, 102, 52)
scene.add(boxKeyLight)

// Hanging brass bazaar signboard positioned cleanly behind the stall arch


// ── HERO PROP: Small Ornate Mango Box + Hinged Lid + Counter-Rotated Vertical Handle ──
const BOX_W = 30, BOX_H = 18, BOX_D = 20, WALL = 2.0
const boxGroup = new T.Group()
boxGroup.position.set(PED_X, PED_TOP, PED_Z)
stall.add(boxGroup)

// Hollow box shell (real interior lined in crimson velvet!)
art.box(boxGroup, matWoodDark, 0, 1.2, 0, BOX_W, 2.4, BOX_D)
art.box(boxGroup, matVelvet,   0, 2.6, 0, BOX_W - 2 * WALL, 0.5, BOX_D - 2 * WALL)
// Front, back, left, right walls
art.box(boxGroup, matOrnatePanel, 0, BOX_H * 0.5,  BOX_D * 0.5 - WALL * 0.5, BOX_W, BOX_H, WALL)
art.box(boxGroup, matOrnatePanel, 0, BOX_H * 0.5, -BOX_D * 0.5 + WALL * 0.5, BOX_W, BOX_H, WALL)
art.box(boxGroup, matWoodDark, -BOX_W * 0.5 + WALL * 0.5, BOX_H * 0.5, 0, WALL, BOX_H, BOX_D - 2 * WALL)
art.box(boxGroup, matWoodDark,  BOX_W * 0.5 - WALL * 0.5, BOX_H * 0.5, 0, WALL, BOX_H, BOX_D - 2 * WALL)
// Velvet inner walls
art.box(boxGroup, matVelvet, 0, BOX_H * 0.5,  BOX_D * 0.5 - WALL - 0.15, BOX_W - 2 * WALL, BOX_H - 3, 0.3)
art.box(boxGroup, matVelvet, 0, BOX_H * 0.5, -BOX_D * 0.5 + WALL + 0.15, BOX_W - 2 * WALL, BOX_H - 3, 0.3)
// Brass corner brackets, waist band & tiny feet
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    art.box(boxGroup, matBrass, sx * (BOX_W * 0.5 - 0.3), BOX_H * 0.5, sz * (BOX_D * 0.5 - 0.3), 2.8, BOX_H + 0.4, 2.8)
    addMesh(boxGroup, new T.CylinderGeometry(1.6, 1.2, 1.6, 10), matBrass, sx * (BOX_W * 0.5 - 2.4), 0.8, sz * (BOX_D * 0.5 - 2.4))
  }
}
// Front brass keyhole plate & pivoting latch hasp
art.box(boxGroup, matBrass, 0, BOX_H - 4.2, BOX_D * 0.5 + 0.45, 7.2, 6.2, 0.9)
const latchHasp = new T.Group()
latchHasp.position.set(0, BOX_H - 1.2, BOX_D * 0.5 + 0.85)
boxGroup.add(latchHasp)
art.box(latchHasp, matBronze, 0, -2.5, 0, 2.6, 5.4, 0.9)
addMesh(latchHasp, new T.SphereGeometry(1.2, 10, 8), matBrass, 0, -4.6, 0.5)

// Internal coiled brass spring platform (visibly kicks upward on pops & fountain!)
const springGroup = new T.Group()
springGroup.position.set(0, 3.2, 0)
boxGroup.add(springGroup)
const springCoil = addMesh(springGroup, new T.TorusGeometry(5.5, 0.75, 8, 20), matBrass, 0, 2.8, 0)
springCoil.rotation.x = Math.PI / 2
const springCoil2 = addMesh(springGroup, new T.TorusGeometry(4.2, 0.7, 8, 20), matBrass, 0, 5.2, 0)
springCoil2.rotation.x = Math.PI / 2
art.box(springGroup, matClothGold, 0, 6.4, 0, 12.5, 1.0, 9.5)

// Rear brass hinge barrels along top back edge (z = -BOX_D * 0.5, y = BOX_H)
for (const hx of [-9, 9]) {
  const barrel = addMesh(boxGroup, new T.CylinderGeometry(1.2, 1.2, 4.2, 12), matBrass, hx, BOX_H, -BOX_D * 0.5)
  barrel.rotation.z = Math.PI / 2
}

// Hinged ornate lid (pivots at back edge -> opens UP and BACK with negative rotation.x!)
const lidPivot = new T.Group()
lidPivot.position.set(0, BOX_H, -BOX_D * 0.5)
boxGroup.add(lidPivot)

// Lid slab (extends forward from z=0 to z=+BOX_D)
art.box(lidPivot, matWoodDark, 0, 1.6, BOX_D * 0.5, BOX_W + 1.2, 3.2, BOX_D + 1.2)
art.box(lidPivot, matVelvet,   0, 0.15, BOX_D * 0.5, BOX_W - 2.4, 0.4, BOX_D - 2.4)
art.box(lidPivot, matBrass,    0, 3.35, BOX_D * 0.5, BOX_W - 1.5, 0.65, BOX_D - 1.5)
art.box(lidPivot, matWoodWarm, 0, 3.85, BOX_D * 0.5, BOX_W - 5.2, 1.0, BOX_D - 5.2)

// Decorative corner bosses on lid top
for (const sx of [-1, 1]) {
  for (const sz of [0.16, 0.84]) {
    addMesh(lidPivot, new T.SphereGeometry(1.15, 10, 8), matBrass, sx * (BOX_W * 0.5 - 2.8), 4.0, sz * BOX_D)
  }
}

// Brass mounting bracket + counter-rotated VERTICAL handle (keeps handle upright for crisp grip!)
const HANDLE_R = 2.15, HANDLE_H = 13.0
const handleBase = new T.Group()
handleBase.position.set(0, 4.35, BOX_D * 0.5)
lidPivot.add(handleBase)

// Small brass collar & yoke at base of vertical handle
addMesh(handleBase, new T.CylinderGeometry(3.2, 3.7, 1.8, 16), matBrass, 0, 0, 0)

const handlePivot = new T.Group()
handlePivot.position.set(0, 0.8, 0)
handleBase.add(handlePivot)

// Vertical cylindrical handle shaft (radius 2.15 matches grasp radius!)
addMesh(handlePivot, new T.CylinderGeometry(HANDLE_R, HANDLE_R, HANDLE_H, 20), matHandleRed, 0, HANDLE_H * 0.5, 0)
for (const ry of [1.2, HANDLE_H - 1.2]) {
  addMesh(handlePivot, new T.CylinderGeometry(HANDLE_R + 0.5, HANDLE_R + 0.5, 1.5, 20), matBrass, 0, ry, 0)
}
addMesh(handlePivot, new T.SphereGeometry(2.9, 18, 12), matBrass, 0, HANDLE_H + 1.3, 0)

// Real Object3D socket parented directly to the vertical handle shaft center!
const handleSocket = new T.Object3D()
handleSocket.position.set(0, HANDLE_H * 0.5, 0)
handlePivot.add(handleSocket)

// ── Dynamic Props: Single Pop Mango, Hero Caught Mango, Fountain Mangoes, Petals ──
const soloMango = buildMango(1.08)
soloMango.visible = false
scene.add(soloMango)

const catchMango = buildMango(1.38)
catchMango.visible = false
scene.add(catchMango)
const catchSocket = new T.Object3D()
catchSocket.position.set(0, -7.25, 0)
catchMango.add(catchSocket)

// Deterministic PRNG for physical mango fountain (pure function of frame time t!)
function seededRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const GRAVITY = 275
const MANGO_R = 4.5
const rng = seededRng(88421)

// 26 ridiculous fountain mangoes launching from box opening (deterministic ballistic + bounce physics)
const FOUNTAIN_COUNT = 26
const fountainData = Array.from({ length: FOUNTAIN_COUNT }, (_, idx) => {
  const wave = idx < 18 ? 0 : (idx < 24 ? 1 : 2)
  const t0 = wave === 0
    ? 6.02 + idx * 0.105
    : wave === 1
      ? 8.05 + (idx - 18) * 0.18
      : 9.45 + (idx - 24) * 0.42 // late comedic sputter pops!
  // Spread sideways away from direct faces while filling the air with golden comedy!
  let angle = (rng() - 0.5) * Math.PI * 1.65
  // Keep a few arching high toward center-right & center-left, avoiding straight at camera lens
  const speedXY = wave === 2 ? (18 + rng() * 24) : (26 + rng() * 58)
  const vx = Math.sin(angle) * speedXY * (idx % 2 ? 1.15 : -1.05) * 0.85
  const vz = Math.cos(angle) * (wave === 2 ? 14 : 26) + (rng() - 0.35) * 26
  const vy = wave === 2
    ? (115 + rng() * 38)
    : (168 + rng() * 102)
  const scale = 0.82 + rng() * 0.34
  const rx0 = rng() * Math.PI * 2, ry0 = rng() * Math.PI * 2
  const wx = (rng() - 0.5) * 14, wy = (rng() - 0.5) * 10, wz = (rng() - 0.5) * 14
  const mesh = buildMango(scale)
  mesh.visible = false
  scene.add(mesh)
  // Pick landing zone avoidance for Nandu/Garry footprints via slight horizontal nudge if needed
  return {
    t0,
    x0: PED_X + (rng() - 0.5) * 10,
    y0: PED_TOP + 13,
    z0: PED_Z + (rng() - 0.5) * 6,
    vx, vy, vz,
    wx, wy, wz,
    rx0, ry0,
    radius: MANGO_R * scale,
    restitution: 0.42 + rng() * 0.14,
    drag: 0.42 + rng() * 0.14,
    mesh,
  }
})

// Pure deterministic rigid-body ballistic solver with pedestal + floor bounce & rolling friction
function sampleBallistic(p, age) {
  let x = p.x0, y = p.y0, z = p.z0
  let vx = p.vx, vy = p.vy, vz = p.vz
  const dt = 1 / 60
  let t = 0
  let bounces = 0
  let spinX = p.rx0, spinY = p.ry0, spinZ = 0
  let wx = p.wx, wy = p.wy, wz = p.wz

  while (t < age) {
    const h = Math.min(dt, age - t)
    vy -= GRAVITY * h
    x += vx * h
    y += vy * h
    z += vz * h
    spinX += wx * h
    spinY += wy * h
    spinZ += wz * h

    // Check collision with tabletop pedestal top (outside box mouth once rising past rim)
    const onPedXZ = Math.abs(x - PED_X) < 28 && Math.abs(z - PED_Z) < 18
    const floorY = (onPedXZ && t > 0.35) ? (PED_TOP + p.radius * 0.85) : (p.radius * 0.86)

    if (y < floorY && vy < 0) {
      y = floorY
      if (Math.abs(vy) > 18 && bounces < 4) {
        vy = -vy * p.restitution
        vx *= 0.72
        vz *= 0.72
        wx *= 0.55; wy *= 0.55; wz *= 0.55
        bounces++
      } else {
        vy = 0
        // Smooth rolling friction on tiles / tabletop
        const damp = Math.exp(-3.4 * h)
        vx *= damp; vz *= damp
        wx *= damp; wy *= damp; wz *= damp
        // Gently rest mango on its plump side
        spinX = T.MathUtils.lerp(spinX, Math.PI * 0.5, Math.min(1, h * 4))
        spinZ = T.MathUtils.lerp(spinZ, 0.15, Math.min(1, h * 4))
      }
    }
    // Keep settled mangoes softly clear of pedestal vertical sides
    if (y < PED_TOP + 2 && t > 0.4 && Math.abs(x - PED_X) < 30 && Math.abs(z - PED_Z) < 20) {
      if (Math.abs(x - PED_X) / 30 > Math.abs(z - PED_Z) / 20) {
        x = PED_X + Math.sign(x - PED_X || 1) * 30.5
        vx = -vx * 0.45
      } else {
        z = PED_Z + Math.sign(z - PED_Z || 1) * 20.5
        vz = -vz * 0.45
      }
    }
    t += h
  }
  return { x, y, z, spinX, spinY, spinZ }
}

// 16 fluttering mango leaves & marigold petals erupting with the fountain
const PETAL_COUNT = 16
const petalData = Array.from({ length: PETAL_COUNT }, (_, idx) => {
  const m = addMesh(scene, petalGeo, idx % 2 ? petalMatLeaf : petalMatGold, PED_X, PED_TOP + 12, PED_Z, false, false)
  m.visible = false
  return {
    t0: 5.98 + rng() * 2.1,
    vx: (rng() - 0.5) * 95,
    vy: 95 + rng() * 115,
    vz: (rng() - 0.5) * 65,
    sway: 2 + rng() * 2.5,
    phase: rng() * Math.PI * 2,
    mesh: m,
  }
})

// ── Hero Catch Mango Physics (launches at t=6.55 -> lands right inside Garry's left hand at t=7.75!) ──
const CATCH_T0 = 6.55
const CATCH_T_HIT = 7.75
const CATCH_DT = CATCH_T_HIT - CATCH_T0 // 1.20s flight
const CATCH_START = new T.Vector3(PED_X, PED_TOP + 16, PED_Z)
const CATCH_POINT = new T.Vector3(15, 83, 14)
const CATCH_VX = (CATCH_POINT.x - CATCH_START.x) / CATCH_DT
const CATCH_VZ = (CATCH_POINT.z - CATCH_START.z) / CATCH_DT
const CATCH_VY = (CATCH_POINT.y - CATCH_START.y + 0.5 * GRAVITY * CATCH_DT * CATCH_DT) / CATCH_DT

// ── Acting Beat Scripts (strictly increasing timestamps, distinct motivated reactions) ──
const nanduBeats = [
  [0.0,  'rest',    0.62,  0.14], // Looks calmly toward ornate box
  [1.05, 'inspect', 0.72,  0.22], // Leans forward inspecting brass latch & tremor
  [2.15, 'pull',    0.66,  0.18], // Grips vertical handle & begins lifting lid
  [3.62, 'recoil',  0.56, -0.34], // Eyes track lone popping mango upward!
  [4.65, 'inspect', 0.68,  0.28], // Squints down baffled as single mango drops back in
  [5.48, 'brace',   0.66,  0.22], // Releases handle as box violently rattles
  [6.18, 'recoil',  0.48, -0.18], // BIG flinch as ridiculous fountain erupts!
  [7.85, 'recoil',  0.58, -0.06], // Darts eyes toward Garry catching one effortlessly
  [10.2, 'shrug',   0.64,  0.34], // Lowers arms cautiously, inspects spilled mangoes
  [11.9, 'shrug',   0.86,  0.04], // Double-take glaring right at deadpan Garry
  [13.6, 'rest',    0.78,  0.08], // Defeated amused resignation
]

const garryBeats = [
  [0.0,  'rest',    -0.55,  0.14], // Calm deadpan capybara watching Nandu
  [2.25, 'rest',    -0.68,  0.18], // Watches lid lift smoothly
  [3.62, 'inspect', -0.60, -0.28], // Calmly tracks the lone popping mango
  [4.75, 'rest',    -0.58,  0.16], // Deadpan stare back at box
  [6.15, 'recoil',  -0.56, -0.10], // Tiny calm micro-startle at eruption
  [6.72, 'inspect', -0.46, -0.26], // Tracks hero mango arching gracefully toward left hand
  [7.80, 'rest',    -0.42,  0.12], // Deadpan catch absorption!
  [9.10, 'rest',    -0.68,  0.02], // Turns calm gaze onto flustered Nandu
  [12.3, 'inspect', -0.35,  0.16], // Tiny unhurried check of his prize mango
  [14.0, 'rest',    -0.62,  0.03], // Back to calm unbothered stare
]

const _v = new T.Vector3()
const handleWorldPos = new T.Vector3()
const catchWorldPos = new T.Vector3()

// ── Exported Benchmark Contract ──────────────────────────────────────────────
export const trace = app.trace

export function frame(i) {
  return app.render(i, t => {
    // 1. Box tremble (anticipation before single pop & before giant fountain!)
    const tremble1 = (t > 1.38 && t < 1.78)
      ? Math.sin(t * 58) * 1.1 * Math.sin(Math.PI * (t - 1.38) / 0.4)
      : 0
    const tremble2 = (t > 5.52 && t < 6.08)
      ? Math.sin(t * 72) * 2.1 * ramp(t, 5.52, 5.95)
      : 0
    const eruptionBounce = (t > 6.02 && t < 9.5)
      ? Math.sin(t * 38) * 0.55 * (1 - ramp(t, 8.6, 9.5))
      : 0
    boxGroup.position.set(
      PED_X + tremble1 * 0.7 + tremble2,
      PED_TOP + Math.abs(tremble2) * 0.45 + Math.abs(eruptionBounce) * 0.4,
      PED_Z
    )
    boxGroup.rotation.z = (tremble1 + tremble2) * 0.028

    // 2. Latch hasp flicks free right as Nandu begins lifting the lid
    const latchOpen = ramp(t, 2.02, 2.38)
    latchHasp.rotation.x = -latchOpen * 1.15

    // 3. Hinged ornate lid lifts cleanly via vertical handle, shivers during eruption, stays propped open
    const lidBaseAngle = track(t, [
      [0.0,  0.0],
      [2.18, 0.0],
      [3.28, 1.18], // Smooth lift ~67 deg
      [3.60, 1.24], // Slight kick from solo mango pop!
      [4.05, 1.16],
      [4.68, 1.12], // Little dip when mango lands back
      [5.18, 1.28], // Nandu tilts open further before releasing
      [5.55, 1.33], // Brass stay catches open at ~76 deg
      [6.15, 1.39], // Fountain blows lid slightly back
      [15.0, 1.34],
    ])
    const lidJitter = (t > 6.02 && t < 9.2) ? Math.sin(t * 46) * 0.045 * (1 - ramp(t, 8.5, 9.2)) : 0
    const lidAngle = lidBaseAngle + lidJitter
    lidPivot.rotation.x = -lidAngle
    // Counter-rotate handle so it ALWAYS stays vertical and graspable!
    handlePivot.rotation.x = lidAngle

    // 4. Coiled brass spring inside box visibly pops up on solo gag & eruption
    const springKick1 = (t > 3.52 && t < 4.15) ? Math.sin(Math.PI * (t - 3.52) / 0.63) * 8.5 : 0
    const springKick2 = (t > 6.00 && t < 9.8) ? (5.5 + 3.8 * Math.abs(Math.sin(t * 14))) * (1 - ramp(t, 8.8, 9.8)) : 0
    springGroup.position.y = 3.2 + springKick1 + springKick2
    springGroup.scale.y = 1 + (springKick1 + springKick2) * 0.09

    // 5. Warm practical bazaar light swells slightly during eruption for readable golden highlights
    const glowBoost = ramp(t, 5.9, 6.4) * (1 - 0.55 * ramp(t, 9.8, 12.0))
    boxKeyLight.intensity = 1200 + glowBoost * 1200

    // 6. Single Mango Pop Gag (t = 3.52..4.68s)
    if (t >= 3.50 && t <= 4.72) {
      soloMango.visible = true
      const u = (t - 3.50) / 1.22
      const h = 48 * 4 * u * (1 - u) // graceful parabolic pop up to y = ~108!
      soloMango.position.set(PED_X + Math.sin(u * Math.PI) * 1.6, PED_TOP + 13 + h, PED_Z + 1.5)
      soloMango.rotation.set(u * Math.PI * 2.2, u * 4.5, Math.sin(u * 12) * 0.25)
    } else {
      soloMango.visible = false
    }

    // 7. Ridiculous Mango Fountain (26 mangoes, pure ballistic gravity + bounce + roll)
    let activeFountain = 0
    for (const p of fountainData) {
      const age = t - p.t0
      if (age < 0) {
        p.mesh.visible = false
        continue
      }
      p.mesh.visible = true
      activeFountain++
      const s = sampleBallistic(p, age)
      p.mesh.position.set(s.x, s.y, s.z)
      p.mesh.rotation.set(s.spinX, s.spinY, s.spinZ)
    }

    // 8. Fluttering leaves & marigold petals erupting around fountain
    for (const p of petalData) {
      const age = t - p.t0
      if (age < 0 || age > 4.2) {
        p.mesh.visible = false
        continue
      }
      p.mesh.visible = true
      const y = Math.max(0.8, PED_TOP + 14 + p.vy * age - 58 * age * age)
      const swayX = Math.sin(age * p.sway + p.phase) * 9 * Math.min(1, age)
      p.mesh.position.set(PED_X + p.vx * age * 0.65 + swayX, y, PED_Z + p.vz * age * 0.65)
      p.mesh.rotation.set(age * 4.2, age * 2.7 + p.phase, Math.sin(age * 6) * 0.9)
    }

    // 9. Hero Caught Mango: flies cleanly from box -> Garry's LEFT hand at t = 7.75s -> held calmly!
    if (t >= CATCH_T0) {
      catchMango.visible = true
      if (t < CATCH_T_HIT) {
        const dt = t - CATCH_T0
        catchMango.position.set(
          CATCH_START.x + CATCH_VX * dt,
          CATCH_START.y + CATCH_VY * dt - 0.5 * GRAVITY * dt * dt,
          CATCH_START.z + CATCH_VZ * dt
        )
        catchMango.rotation.set(.08, .35, .35+Math.PI*2*(1-dt/CATCH_DT))
      } else {
        // Cushion momentum cleanly on catch, then bring up calmly for deadpan inspection!
        const holdPos = track(t, [
          [7.75, [15, 83, 14]],
          [7.96, [18, 71, 20]], // calm soft cushion absorption
          [8.55, [15, 76, 28]],   // lifted cleanly near shoulder height (clear of face!)
          [9.32, [17, 70, 23]], [10.62, [11, 80, 24]], [12.2, [18, 72, 25]],
          [12.9, [12, 83, 30]], // subtle proud inspection nod
          [14.2, [15, 76, 28]],
          [15.0, [10, 82, 23]],
        ])
        catchMango.position.fromArray(holdPos)
        const tiltZ = track(t, [
          [7.75,  0.35],
          [8.45, -0.14],
          [12.9, -0.28],
          [14.2, -0.12],
          [15.0, -0.12],
        ])
        catchMango.rotation.set(0.08, 0.35, tiltZ)
      }
    } else {
      catchMango.visible = false
    }

    // Update all prop matrices before reading world sockets!
    boxGroup.updateMatrixWorld(true)
    catchMango.updateMatrixWorld(true)
    handleSocket.getWorldPosition(handleWorldPos)
    catchSocket.getWorldPosition(catchWorldPos)

    // 10. Nandu Blocking: grounded foot-planted step back on flinch (zero sliding stance!)
    const nanduX = track(t, [
      [0.0,  -42],
      [6.14, -42],
      [6.82, -55], // scrambles back 13 units away from mango fountain!
      [10.8, -55],
      [15.0, -54],
    ])
    const footLWorldX = track(t, [
      [0.0,  -52],
      [6.12, -52],
      [6.48, -65],
      [15.0, -65],
    ])
    const footRWorldX = track(t, [
      [0.0,  -32],
      [6.42, -32],
      [6.80, -45],
      [15.0, -45],
    ])
    const liftL = (t > 6.12 && t < 6.48) ? Math.sin(Math.PI * (t - 6.12) / 0.36) * 9.5 : 0
    const liftR = (t > 6.42 && t < 6.80) ? Math.sin(Math.PI * (t - 6.42) / 0.38) * 9.0 : 0
    nandu.root.position.set(nanduX, 0, 2)
    nandu.root.updateMatrixWorld(true)
    nanduShadow.position.x = nanduX

    // 11. Nandu Performance + Vertical Handle Grasp (released before eruption flinch!)
    const nPerf = perform(t, nanduBeats, 1)
    const glance=ramp(t,11.3,11.9)-ramp(t,12.5,13.15)
    nPerf.opts.headTilt+=glance*.19
    nPerf.opts.look[1]+=glance*.55
    const flinchBlend = ramp(t, 6.08, 6.32) * (1 - ramp(t, 9.7, 10.85))
    const shrugBlend  = ramp(t, 10.4, 11.15) * (1 - ramp(t, 13.7, 14.5))
    const nBlink = [1.55, 4.32, 6.24, 9.15, 12.6].some(b => t >= b && t < b + 0.095)

    // Expression clarity during key story beats
    const nExpr =
      (t >= 3.55 && t < 4.55) ? 'Surprise' :
      (t >= 6.08 && t < 8.75) ? 'Shocked' :
      (t >= 8.75 && t < 10.2) ? 'Surprise' :
      nPerf.opts.expr

    // Keep Nandu comfortably leaning into the ornate box during active lift/hold
    const liftLean = ramp(t, 1.85, 2.25) * (1 - ramp(t, 5.25, 5.65))
    const nOpts = {
      ...nPerf.opts,
      expr: nExpr,
      blink: nBlink,
      feet: [footLWorldX - nanduX + 10, footRWorldX - nanduX - 10],
      lift: [liftL, liftR],
      footAngles: [liftL * 0.025, liftR * 0.025],
      tilt: nPerf.opts.tilt - flinchBlend * 0.14 + liftLean * 0.16,
      hipBob: nPerf.opts.hipBob - flinchBlend * 3.8,
      pelvisShift: nPerf.opts.pelvisShift - flinchBlend * 3.2 + liftLean * 3.8,
    }

    // Active Right hand R: uses grasp() onto handleSocket for [2.04 .. 5.32], then shields on flinch!
    const nRestR = [22, 60, 14]
    const nHandR = grasp(nandu, handleSocket, t, 2.04, 5.32, nRestR, {
      duration: 0.56,
      radius: HANDLE_R,
      roll: 0,
    })
    if (t > 5.88) {
      // Smoothly layer defensive flinch raise & bewildered shrug without popping
      const shield = [22, 92, 18]
      const shrugR = [28, 76, 16]
      const w = ramp(t, 5.88, 6.24) * (1 - ramp(t, 9.7, 10.8))
      const s = shrugBlend
      nHandR.at = nHandR.at.map((v, k) => v + (shield[k] - v) * w + (shrugR[k] - v) * s)
      nHandR.curl = T.MathUtils.lerp(nHandR.curl, 0.18, Math.max(w, s))
      nHandR.release = undefined
    }
    // Free Left hand L: rises defensively during flinch without covering face
    const nFreeAt = nPerf.free.at.slice()
    if (flinchBlend > 0) {
      nFreeAt[0] = T.MathUtils.lerp(nFreeAt[0], -36, flinchBlend)
      nFreeAt[1] = T.MathUtils.lerp(nFreeAt[1],  94, flinchBlend)
      nFreeAt[2] = T.MathUtils.lerp(nFreeAt[2],  18, flinchBlend)
    }

    // SINGLE actor.pose call for Nandu!
    const nState = nandu.pose(t, {}, nOpts, {
      R: nHandR,
      L: { at: nFreeAt, roll: -0.35, curl: flinchBlend > 0.3 ? 0.15 : 0.42 },
    })

    // 12. Garry Performance + Deadpan Left-Hand Mango Catch (uses grasp onto catchSocket!)
    garry.root.updateMatrixWorld(true)
    const gPerf = perform(t, garryBeats, -1)
    const gBlink = [2.65, 5.25, 6.18, 11.4, 13.85].some(b => t >= b && t < b + 0.095)
    const gExpr = (t >= 6.12 && t < 6.48) ? 'Surprise' : 'Neutral'
    const gOpts = {
      ...gPerf.opts,
      expr: gExpr,
      blink: gBlink,
      headTilt:gPerf.opts.headTilt+.14*(ramp(t,12.15,12.78)-ramp(t,13.18,14.05)),
      feet: [0, 0],
      lift: [0, 0],
      tilt: gPerf.opts.tilt * 0.45,
      pelvisShift: gPerf.opts.pelvisShift * 0.4 + (-2.2*(ramp(t,7.36,7.7)-ramp(t,8.18,8.58))),
    }

    // Garry's active LEFT hand (L) catches hero mango cleanly at t = 7.75s
    const gRestL = [-24, 56, 13]
    const gReadyL = [-33.5, 75.75, 16.5]
    // Wait at the interception point. Do not chase the projectile while still airborne.
    const gHandL = t>=CATCH_T_HIT
      ? {socket:catchSocket,curl:.5+.5*ramp(t,7.75,7.95),style:'cup'}
      : {at:track(t,[[0,gRestL],[6.7,gRestL],[7.68,gReadyL]]),curl:.5,style:t>=6.7?'cup':'shaft'}

    // SINGLE actor.pose call for Garry!
    const gState = garry.pose(t, {}, gOpts, {
      L: gHandL,
      R: gPerf.free,
    })

    // Return rich diagnostics for filmprobe / review
    return {
      phase: t < 1.9 ? 'inspect' : t < 3.5 ? 'lift' : t < 5.5 ? 'solo_pop' : t < 6.0 ? 'rattle' : t < 9.5 ? 'fountain_catch' : 'aftermath',
      lidAngle: +lidAngle.toFixed(3),
      activeFountain,
      handleSocket: handleWorldPos.toArray().map(v => +v.toFixed(2)),
      nanduGripMiss: +(nState.R.miss).toFixed(3),
      nanduFootSlip: +Math.max(nState.L.slip, nState.R.slip).toFixed(3),
      garryGripMiss: t >= 7.74 ? +(gState.L.miss).toFixed(3) : null,
      garryFootSlip: +Math.max(gState.L.slip, gState.R.slip).toFixed(3),
      catchMangoPos: t >= CATCH_T0 ? catchWorldPos.toArray().map(v => +v.toFixed(2)) : null,
    }
  })
}
