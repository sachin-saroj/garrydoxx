import * as T from './three.module.js'
import { rehearsal, grasp, performance, blendTarget, plantStep, flight, impact } from './direct.mjs'
import { ramp, smooth, track } from './acting.mjs'

const FPS = 30
const LAUNCH_T = 6.35

const CATCH_T = 11.40

// 8 motivated framings covering prop insert, active wide, changed angles,
// airborne launch, close reaction, Garry's solve, and physical ending.
const shots = [
  {
    at: 0,
    kind: 'insert',
    reason: 'Hook on the pressurized courtyard tiffin contraption, rising dial needle and steam hiss.',
    show: [],
    keys: [
      [0.00, 0, 52, 16, 148, -14, 9, 42],
      [0.85, -2, 50, 18, 136, -4, 7, 41],
      [1.57, -2, 53, 14, 150, 6, 8, 42],
    ],
  },
  {
    at: 48,
    kind: 'wide',
    reason: 'Active courtyard wide: Nandu steps in to pump, Garry eyes him doubtfully, Dadi watches behind.',
    show: ['NANDU', 'GARRY', 'C001'],
    keys: [
      [1.60, 0, 92, 4, 426, -3, 10, 46],
      [3.10, -2, 90, 6, 414, -7, 9, 45],
      [4.57, -4, 88, 8, 408, -11, 8, 45],
    ],
  },
  {
    at: 138,
    kind: 'action',
    reason: 'Changed low 3/4 angle emphasizing Nandu hauling hard as pressure redlines and handi bulges.',
    show: ['NANDU'],
    keys: [
      [4.6,-47,82,12,262,-13,4,42],
      [5.35,-46,86,14,258,0,1,40],
      [6.17,-43,88,14,270,12,5,43],
    ],
  },
  {
    at: 186,
    kind: 'launch',
    reason: 'Wide tilt-up follows the surprising airborne tiffin launch while keeping all three actors reacting.',
    show: ['NANDU', 'GARRY', 'C001'],
    keys: [
      [6.20, 0, 114, 4, 434, 0, 7, 48],
      [6.85, 0, 128, 2, 452, 3, 6, 49],
      [8.07, 2, 132, 0, 456, 6, 5, 49],
    ],
  },
  {
    at: 243,
    kind: 'reaction',
    reason: 'Close reaction on Nandu tracking the plummeting tiffin overhead in panic.',
    show: ['NANDU'],
    keys: [
      [8.10, -61, 96, 14, 178, -10, 4, 38],
      [8.70, -62, 97, 14, 168, -4, 3, 37],
      [9.27, -60, 95, 14, 176, 4, 4, 38],
    ],
  },
  {
    at: 279,
    kind: 'solve',
    reason: 'Reversed right-side 3/4 angle putting Garry front-and-center as he cranks the catch basket into place.',
    show: ['GARRY', 'NANDU', 'C001'],
    keys: [
      [9.30, 4, 116, 6, 452, 16, 6, 46],
      [10.45, 2, 112, 6, 444, 12, 7, 46],
      [11.40, 2, 96, 8, 430, 9, 7, 46],
      [11.97, 2, 92, 8, 424, 7, 7, 46],
    ],
  },
  {
    at: 329,kind:'catch',reason:'Follow the falling container to the cushion and valve hand.',show:['GARRY'],
    keys:[[10.966,39,92,16,237,8,9,42],[11.48,39,84,16,220,2,8,39],[11.966,41,88,16,228,-7,5,41]]
  },
  {
    at: 360,
    kind: 'ending',
    reason: 'Physical ending payoff: tiffin cradled in basket, lid puffs, Garry satisfied, Nandu laughing, Dadi amused.',
    show: ['GARRY', 'NANDU', 'C001'],
    keys: [
      [12.00, 0, 92, 8, 424, 6, 8, 45],
      [13.50, 0, 94, 6, 432, 1, 8, 45],
      [14.97, 0, 96, 4, 440, -4, 9, 45],
    ],
  },
]

const r = rehearsal({
  cast: [
    ['NANDU', -58, 14],
    ['GARRY', 58, 14],
  ],
  background: [
    { id: 'C001', x: -8, z: -76, elevation: 50, watch:t=>[0,track(t,[[0,76],[6.2,82],[7.5,241],[9.4,245],[11.42,77],[14,116]]),10], delay: 0, travel: 22, start: 0.9, end: 5.4, react: 6.32 },
  ],
  location: 'courtyard',
  time: 'dusk',
  title: '',
  seed: 271,
  width: 540,
  weather: { palette: 'amber', dust: 165, wind: 1.4 },
  shots,
})

const { scene, art, actors } = r
const [nandu, garry] = actors
// Raised courtyard landing keeps the witness clear of the pressure vessel.
for(let level=0;level<5;level++){
 art.box(art.root,art.material('stone',0xab5940),0,5+level*10,-76,102-level*5,10,74-level*9)
 art.box(art.root,art.material('stone',0xffc883),0,9+level*10,-76,104-level*5,2,76-level*9)
}

// --- Art Materials ---
const woodDark = art.material('wood', 0x6f391e)
const woodWarm = art.material('wood', 0x9c542b)
const copper = art.material('metal', 0xd16834)
const brass = art.material('metal', 0xffc34d)
const iron = art.material('metal', 0x3b4152)
const crimson = art.material('paint', 0xc9352f)
const teal = art.material('metal', 0x1e7d7d)
const saffron = art.material('cloth', 0xff9e2c)
const cushionRed = art.material('cloth', 0xc82b3b)
const creamCloth = art.material('cloth', 0xf6e6c5)
const stoneWarm = art.material('stone', 0xd9a777)

// Helper for crisp shadows on custom geometry
function solid(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}

// Soft contact shadow under the contraption
{
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const k = c.getContext('2d')
  const g = k.createRadialGradient(64, 64, 6, 64, 64, 62)
  g.addColorStop(0, '#2a1214cc')
  g.addColorStop(0.58, '#2a121466')
  g.addColorStop(1, '#2a121400')
  k.fillStyle = g
  k.fillRect(0, 0, 128, 128)
  const tex = new T.CanvasTexture(c)
  const patch = new T.Mesh(
    new T.PlaneGeometry(118, 86),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  )
  patch.rotation.x = -Math.PI / 2
  patch.position.set(0, 0.25, 10)
  scene.add(patch)
}

// --- Hero Contraption: "TIFFIN JET" Courtyard Air-Pump Handi ---
const machine = new T.Group()
machine.position.set(0, 0, 10)
scene.add(machine)

// Timber platform deck with iron corners & label plaque
art.box(machine, woodDark, 0, 4, 0, 68, 8, 44)
art.box(machine, woodWarm, 0, 9.5, 0, 62, 3, 38)
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    art.box(machine, iron, sx * 32, 4.5, sz * 20, 6, 9, 6)
    solid(machine, new T.SphereGeometry(1.5, 12, 8), brass, sx * 32, 9.5, sz * 20)
  }
}
// Front brass-trimmed nameplate
art.label(machine, 'TIFFIN JET', 0, 9, 22.8, 38, 8)

// Copper pot-bellied pressure handi (lathe profile centered at local y = 11..56)
const handiGroup = new T.Group()
handiGroup.position.set(0, 11, -1)
machine.add(handiGroup)
const handiProfile = [
  [0, 0], [13, 0], [17, 4], [21.5, 14], [22, 24],
  [18.5, 35], [14.5, 41], [15.8, 44], [12.5, 45], [0, 45],
].map(([x, y]) => new T.Vector2(x, y))
solid(handiGroup, new T.LatheGeometry(handiProfile, 36), copper)
// Brass belly bands & top collar flange
for (const [ry, rad, tube] of [[15, 21.8, 1.4], [31, 20.1, 1.2], [43, 15.6, 1.5]]) {
  const band = solid(handiGroup, new T.TorusGeometry(rad, tube, 10, 36), brass, 0, ry, 0)
  band.rotation.x = Math.PI / 2
}
// Iron tie-straps framing the boiler
for (const s of [-1, 1]) {
  art.box(handiGroup, iron, s * 17.5, 22, 0, 2.5, 42, 3)
  solid(handiGroup, new T.CylinderGeometry(1.8, 1.8, 2.5, 6), brass, s * 17.5, 44, 0)
}
// Brass rivet studs on belly
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2
  solid(handiGroup, new T.SphereGeometry(1.1, 10, 8), brass, Math.cos(a) * 22.1, 23, Math.sin(a) * 22.1)
}
// Side pressure whistle nozzle pointing up-back
const whistle = solid(handiGroup, new T.CylinderGeometry(1.6, 2.4, 9, 14), brass, 14, 42, -8)
whistle.rotation.z = -0.35

// Spring-loaded launch clamp latches on top rim
const latches = []
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2 + Math.PI / 6
  const holder = new T.Group()
  holder.position.set(Math.cos(a) * 14.5, 55, Math.sin(a) * 14.5 - 1)
  holder.rotation.y = -a
  machine.add(holder)
  const jaw = new T.Group()
  holder.add(jaw)
  art.box(jaw, crimson, 1.5, 5, 0, 3, 10, 4)
  solid(jaw, new T.SphereGeometry(1.8, 10, 8), brass, 0, 10, 0)
  latches.push(jaw)
}

// Pressure Dial (from shared art.prop catalog) mounted cleanly on front of handi
const dial = art.prop('dial', 0, 40, 26)
dial.scale.setScalar(0.84)
dial.parent.remove(dial)
machine.add(dial)
// Support bracket from handi to dial
art.box(machine, iron, 0, 40, 21, 5, 5, 11)

// Left side: Standing brass air-pump cylinder & curved copper feed pipe
const pumpCylX = -24, pumpCylZ = 5
solid(machine, new T.CylinderGeometry(5.8, 6.2, 30, 20), brass, pumpCylX, 26, pumpCylZ)
solid(machine, new T.CylinderGeometry(7.2, 7.2, 3.2, 20), iron, pumpCylX, 41, pumpCylZ)
solid(machine, new T.CylinderGeometry(7.2, 7.2, 3.2, 20), iron, pumpCylX, 12, pumpCylZ)
const pistonRod = solid(machine, new T.CylinderGeometry(1.8, 1.8, 28, 12), iron, pumpCylX, 48, pumpCylZ)
// Curved copper pipe linking pump cylinder to boiler
const pipeCurve = new T.CatmullRomCurve3([
  new T.Vector3(pumpCylX + 5, 18, pumpCylZ),
  new T.Vector3(-14, 16, 12),
  new T.Vector3(-6, 20, 8),
  new T.Vector3(-2, 24, 3),
])
solid(machine, new T.TubeGeometry(pipeCurve, 24, 2.3, 12, false), copper)

// Left Lever Fulcrum & Moving Pump Handle (real moving Object3D socket for Nandu!)
const pumpFulcrumX = -22, pumpFulcrumY = 46, pumpFulcrumZ = 11
art.box(machine, iron, pumpFulcrumX, 28, pumpFulcrumZ, 5, 38, 6)
solid(machine, new T.CylinderGeometry(3.4, 3.4, 8, 16), brass, pumpFulcrumX, pumpFulcrumY, pumpFulcrumZ).rotation.x = Math.PI / 2

const pumpPivot = new T.Group()
pumpPivot.position.set(pumpFulcrumX, pumpFulcrumY, pumpFulcrumZ)
machine.add(pumpPivot)
art.box(pumpPivot, iron, 0, 17, 0, 3.6, 36, 3.6)
const pumpHandle = art.prop('handle', 0, 34, 0)
pumpHandle.parent.remove(pumpHandle)
pumpPivot.add(pumpHandle)

// Right Lever Fulcrum & Moving Crane Handle (real moving Object3D socket for Garry!)
const craneFulcrumX = 22, craneFulcrumY = 46, craneFulcrumZ = 11
art.box(machine, iron, craneFulcrumX, 28, craneFulcrumZ, 5, 38, 6)
solid(machine, new T.CylinderGeometry(3.4, 3.4, 8, 16), brass, craneFulcrumX, craneFulcrumY, craneFulcrumZ).rotation.x = Math.PI / 2

const cranePivot = new T.Group()
cranePivot.position.set(craneFulcrumX, craneFulcrumY, craneFulcrumZ)
machine.add(cranePivot)
art.box(cranePivot, brass, 0, 17, 0, 3.6, 36, 3.6)
const catchHandle = art.prop('handle', 0, 34, 0)
catchHandle.parent.remove(catchHandle)
cranePivot.add(catchHandle)
// Linkage bar across back showing visual connection from Garry's lever to crane base
art.box(machine, iron, 24, 15, -6, 16, 2.8, 2.8)

// --- Swinging Brass Catch-Crane & Cushioned Basket (Garry's Solution!) ---
const craneBase = new T.Group()
craneBase.position.set(34, 11, -18)
machine.add(craneBase)
solid(craneBase, new T.CylinderGeometry(5, 6.5, 16, 16), iron, 0, 8, 0)
const craneSwing = new T.Group()
craneSwing.position.set(0, 14, 0)
craneBase.add(craneSwing)
// Diagonal brass crane boom rising cleanly behind contraption
const boomLen = 68
const boom = solid(craneSwing, new T.CylinderGeometry(2.3, 3.2, boomLen, 14), brass, 0, 34, 12)
boom.rotation.x = 0.24
// Crossbar jib holding the cushioned catch basket
const basketHolder = new T.Group()
basketHolder.position.set(0, 62, 24)
craneSwing.add(basketHolder)
const basketBounce = new T.Group()
basketHolder.add(basketBounce)

// Teal-and-gold woven catch basket with plush crimson cushion inside
const basketProfile = [
  [0, -9], [14, -9], [20, -2], [23, 6], [21.5, 6.5], [18, -1], [13, -6.5], [0, -6.5],
].map(([x, y]) => new T.Vector2(x, y))
solid(basketBounce, new T.LatheGeometry(basketProfile, 28), teal)
const basketRim = solid(basketBounce, new T.TorusGeometry(22.4, 2.0, 12, 32), brass, 0, 6.2, 0)
basketRim.rotation.x = Math.PI / 2
// Quilted crimson cushion sitting inside basket
const cushion = solid(basketBounce, new T.SphereGeometry(16.5, 20, 14), cushionRed, 0, -2.5, 0)
cushion.scale.set(1, 0.36, 1)
// Brass corner tassels on basket rim
for (let i = 0; i < 4; i++) {
  const a = (i / 4) * Math.PI * 2 + Math.PI / 4
  solid(basketBounce, new T.SphereGeometry(2.3, 10, 8), saffron, Math.cos(a) * 23, 3, Math.sin(a) * 23)
}
// Coiled spring shock stem under basket
for (let i = 0; i < 4; i++) {
  const coil = solid(basketHolder, new T.TorusGeometry(5.5, 1.0, 8, 18), iron, 0, -10 - i * 2.8, 0)
  coil.rotation.x = Math.PI / 2
}

// --- Hero Airborne Prop: 3-Tier Crimson/Gold/Teal TIFFIN DABBA ---
const tiffin = new T.Group()
scene.add(tiffin)
const tierColors = [crimson, brass, teal]
for (let i = 0; i < 3; i++) {
  const y = i * 9.5 + 4.8
  solid(tiffin, new T.CylinderGeometry(10.5, 10.5, 8.6, 26), tierColors[i], 0, y, 0)
  const rim = solid(tiffin, new T.TorusGeometry(10.6, 0.75, 8, 28), brass, 0, y + 4.1, 0)
  rim.rotation.x = Math.PI / 2
}
// Twin brass side locking clasps
for (const s of [-1, 1]) {
  art.box(tiffin, brass, s * 11.1, 15, 0, 1.6, 28, 3.2)
}
// Animated popping lid on top of tiffin
const tiffinLid = new T.Group()
tiffinLid.position.set(0, 29, 0)
tiffin.add(tiffinLid)
solid(tiffinLid, new T.CylinderGeometry(11.1, 11.1, 2.2, 26), brass, 0, 1, 0)
const bail = solid(tiffinLid, new T.TorusGeometry(7.2, 1.1, 8, 24, Math.PI), brass, 0, 2.2, 0)
solid(tiffinLid, new T.SphereGeometry(2.6, 12, 10), crimson, 0, 9.6, 0)
// Bright fluttering marigold ribbon tail attached underneath for crisp airborne read!
const ribbonSegments = []
for (let i = 0; i < 4; i++) {
  const seg = art.box(tiffin, i % 2 ? saffron : crimson, 0, -4 - i * 7, 0, 4.4 - i * 0.6, 7.6, 0.9)
  ribbonSegments.push(seg)
}

// --- Courtyard Story Dressing (grounded, clear of main actor silhouettes) ---
// Left foreground/midground crate + brass jars + leaning ledger
const leftCrate = art.prop('crate', -108, 0, -34)
leftCrate.rotation.y = 0.24
const jar1 = art.prop('jar', -108, 30, -34)
jar1.scale.setScalar(0.85)
const jar2 = art.prop('jar', -88, 0, -44)
jar2.scale.setScalar(0.75)
const ledger = art.prop('ledger', -112, 18, -14)
ledger.scale.setScalar(0.72)
ledger.rotation.set(-0.22, 0.42, 0.08)

// Right midground wooden stool/crate + blue folded cloth + brass matka
const rightCrate = art.prop('trunk', 110, 0, -36)
rightCrate.rotation.y = -0.28
art.box(scene, art.material('cloth', 0x26658b), 108, 33, -36, 30, 5, 22).rotation.y = -0.18
const jar3 = art.prop('jar', 132, 0, -18)
jar3.scale.setScalar(0.9)

// Raised stone planter rim on far right background
solid(scene, new T.CylinderGeometry(24, 26, 18, 20), stoneWarm, 152, 9, -68)
const bush = solid(scene, new T.IcosahedronGeometry(18, 1), art.material('paint', 0x3b7a44), 152, 26, -68)
bush.scale.set(1.1, 0.72, 1.0)
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2
  solid(scene, new T.SphereGeometry(3.2, 10, 8), saffron, 152 + Math.cos(a) * 12, 31 + (i % 2) * 4, -68 + Math.sin(a) * 11)
}

// Swaying overhead marigold garland crossing between colonnade pillars
const garland = new T.Group()
garland.position.set(0, 146, -98)
scene.add(garland)
const garlandBeads = []
for (let i = -14; i <= 14; i++) {
  const x = i * 8
  const sag = -14 + i * i * 0.07
  const bead = solid(
    garland,
    new T.SphereGeometry(i % 2 ? 3.2 : 2.8, 10, 8),
    i % 2 ? saffron : crimson,
    x, sag, 0
  )
  garlandBeads.push({ bead, x, sag, i })
}

// --- Pooled Steam Puffs & Celebratory Marigold Petals ---
const steamMat = new T.MeshBasicMaterial({ color: 0xfff8e6, transparent: true, opacity: 0.78 })
const steamPuffs = Array.from({ length: 14 }, () => {
  const m = new T.Mesh(new T.SphereGeometry(1, 12, 10), steamMat.clone())
  m.visible = false
  scene.add(m)
  return m
})
const petalGeo = new T.BoxGeometry(3.8, 2.2, 0.8)
const petals = Array.from({ length: 12 }, (_, i) => {
  const m = new T.Mesh(petalGeo, i % 2 ? saffron : crimson)
  m.visible = false
  scene.add(m)
  return m
})

// --- Performance Samplers for BOTH Leads (direction.mjs) ---
const nanduPerf = performance('NANDU', [
  [0.00, 'watch', 0.85, 0.12, 'Curious'],
  [1.65, 'reach', 0.90, 0.18, 'Curious'],
  [2.20, 'brace', 0.85, 0.22, 'Focussed'],
  [3.10, 'haul', 0.82, 0.18, 'Irritated'],
  [4.15, 'brace', 0.88, 0.15, 'Focussed'],
  [4.95, 'haul', 0.85, 0.20, 'Irritated'],
  [6.30, 'recoil', 0.45, -0.75, 'Shocked'],
  [7.35, 'duck', 0.30, -0.88, 'Shocked'],
  [8.15, 'watch', 0.22, -0.92, 'Worried'],
  [9.35, 'point', 0.78, -0.45, 'Worried'],
  [11.35, 'recoil', 0.82, 0.15, 'Surprise'],
  [12.15, 'laugh', 0.85, 0.08, 'Laugh'],
  [13.85, 'recover', 0.72, 0.04, 'Laugh'],
], 1)

const garryPerf = performance('GARRY', [
  [0.00, 'watch', 0.80, 0.10, 'Doubtful'],
  [2.50, 'inspect', 0.88, 0.24, 'Doubtful'],
  [4.60, 'brace', 0.82, 0.18, 'Suspicious'],
  [6.34, 'recoil', 0.48, -0.72, 'Surprise'],
  [7.85, 'inspect', 0.30, -0.88, 'Focussed'],
  [9.10, 'reach', 0.85, -0.68, 'Focussed'],
  [9.75, 'haul', 0.88, 0.10, 'Focussed'],
  [10.85, 'brace', 0.82, -0.55, 'Focussed'],
  [11.45, 'watch', 0.78, 0.12, 'Happy'],
  [12.40, 'inspect', 0.84, 0.05, 'Happy'],
  [14.10, 'recover', 0.72, 0.04, 'Happy'],
], 1)

// --- Motion Helpers ---
function pumpCycle(t) {
  if (t < 2.08 || t > LAUNCH_T) {
    // Settle gracefully after release
    return t > LAUNCH_T ? 0.18 * Math.exp(-(t - LAUNCH_T) * 2.2) * Math.cos((t - LAUNCH_T) * 9) : 0.24
  }
  // Accelerating pumping rhythm: slow test pump, then vigorous double-time, then hard redline haul
  const freq = t < 3.8 ? 0.92 : t < 5.2 ? 1.38 : 1.65
  const u = (t - 2.08) * freq
  return Math.sin(u * Math.PI * 2) * 0.28 - 0.02
}

function craneState(t) {
  // 0 = tucked right/back, 1 = swung cleanly under landing point
  const swingIn = ramp(t, 9.72, 11.08)
  const lever = track(t, [
    [0.00, 0.24],
    [9.40, 0.24],
    [9.85, 0.20],
    [10.95, -0.25],
    [11.55, -0.22],
    [13.40, -0.20],
    [14.97, -0.18],
  ])
  return { swingIn, lever }
}

function computePressure(t) {
  if (t < 0.0) return 0
  if (t <= 1.6) return 0.10 + 0.10 * ramp(t, 0, 1.6) + 0.02 * Math.sin(t * 7)
  if (t <= LAUNCH_T) {
    const base = 0.20 + 0.80 * Math.pow(ramp(t, 1.8, LAUNCH_T), 1.15)
    const pulse = 0.035 * Math.abs(Math.sin((t - 2.0) * 6.5))
    return Math.min(1.04, base + pulse)
  }
  // Dramatic pressure drop after launch with residual rattle
  return 0.12 * Math.exp(-(t - LAUNCH_T) * 1.9) + 0.02 * Math.sin(t * 14) * Math.exp(-(t - LAUNCH_T) * 1.2)
}

function computeTiffinTransform(t) {
  // Launch origin in world coordinates: seated solidly inside copper handi collar (y = 55)
  const startY = 55
  if (t < LAUNCH_T) {
    const buzz = t > 4.6 ? Math.sin(t * 48) * 0.85 * ramp(t,4.6,5.15)*(1-ramp(t,6.20,LAUNCH_T)) : 0
    return { x: buzz, y: startY + Math.max(0, t - 4.8) * 1.1 * Math.abs(Math.sin(t * 36))*(1-ramp(t,6.2,LAUNCH_T)), z: 9, rx: 0, rz: buzz * 0.04, airborne: false, caught: false }
  }
  if (t < CATCH_T) {
    // High comical parabolic arc soaring past the courtyard cornice while staying inside frame
    const dur = CATCH_T - LAUNCH_T
    const u = (t - LAUNCH_T) / dur
    const [x,y,z]=flight(t,LAUNCH_T,CATCH_T,[0,startY,9],[0,69,16],150)
    const rz=.46*Math.sin(u*Math.PI*2)
    const rx=.20*Math.sin(u*Math.PI*2)
    return {x,y,z,rx,rz,airborne:true,caught:false}
  }
  // Caught squarely nested inside Garry's cushioned basket with spring squash bounce!
  const dt = t - CATCH_T
  const bounce = -8 * Math.exp(-dt * 4.8) * Math.sin(dt * 14)
  const settleTilt = 0.10 * Math.exp(-dt * 3.5) * Math.sin(dt * 11)
  return { x: 0, y: 69 + bounce, z: 16, rx: settleTilt * 0.4, rz: settleTilt, airborne: false, caught: true }
}

function updateSteam(t, tiffinPos, pressure) {
  for (let i = 0; i < steamPuffs.length; i++) {
    const m = steamPuffs[i]
    let age = -1
    let ox = 0, oy = 0, oz = 0, sc = 1
    if (i < 6 && t > 1.2 && t < LAUNCH_T) {
      // Rhythmic nozzle steam puffs while pumping
      const period = 0.85
      age = ((t + i * 0.14) % period) / period
      ox = 14 + age * 14
      oy = 56 + age * 30
      oz = 1 + Math.sin(i * 2.1 + t) * 4
      sc = 2.6 + age * (3.5 + pressure * 4.5)
    } else if (i < 11 && t >= LAUNCH_T && t < LAUNCH_T + 1.45) {
      // Big launch ring burst!
      age = (t - LAUNCH_T) / 1.45
      const a = ((i - 6) / 5) * Math.PI * 2 + 0.3
      ox = Math.cos(a) * (9 + age * 30)
      oy = 62 + age * 14 + Math.sin(age * Math.PI) * 12
      oz = 11 + Math.sin(a) * (5 + age * 14)
      sc = 4.2 + age * 6.5
    } else if (i >= 11 && t > CATCH_T + 0.65 && t < 14.9) {
      // Cheerful gentle steam puffs from the cracked tiffin lid at the ending
      const cycle = 1.65
      age = ((t - (CATCH_T + 0.65) + (i - 11) * 0.55) % cycle) / cycle
      ox = tiffinPos.x + Math.sin(t * 2.5 + i) * 5
      oy = tiffinPos.y + 34 + age * 34
      oz = tiffinPos.z
      sc = 2.2 + age * 5.2
    }
    if (age >= 0 && age < 1) {
      m.visible = true
      m.position.set(ox, oy, oz)
      m.scale.setScalar(sc)
      m.material.opacity = 0.58 * (1 - age)
    } else {
      m.visible = false
    }
  }
}

function updatePetals(t, origin) {
  const dt = t - CATCH_T
  for (let i = 0; i < petals.length; i++) {
    const p = petals[i]
    if (dt < 0 || dt > 2.6) {
      p.visible = false
      continue
    }
    p.visible = true
    const a = (i / petals.length) * Math.PI * 2 + 0.4
    const sp = 20 + (i % 3) * 12
    const x = origin.x + Math.cos(a) * sp * dt * 0.9
    const y = origin.y + 22 + 34 * dt - 26 * dt * dt
    const z = origin.z + Math.sin(a) * sp * dt * 0.7
    p.position.set(x, Math.max(2, y), z)
    p.rotation.set(dt * 4 + i, dt * 3, dt * 5 + i)
  }
}

export const trace = r.trace

export function frame(i) {
  return r.render(i, (t, show, plan) => {
    // 1. Update pressure, pump lever, handi bulge, latches, dial, crane & tiffin
    const pressure = computePressure(t)
    const pumpAngle = pumpCycle(t)
    const { swingIn, lever: craneAngle } = craneState(t)

    // Dial needle sweeps left (-1.5) to redline right (+1.48)
    const needleJitter = pressure > 0.7 && t < LAUNCH_T ? Math.sin(t * 52) * 0.14 : 0
    dial.needle.rotation.z = 1.5 - pressure * 2.95 + needleJitter

    // Handi swells & rattles noticeably right before launch
    const bulge = t < LAUNCH_T ? 1 + pressure * 0.085 + (t > 4.9 ? 0.025 * Math.sin(t * 45) : 0) : 1 - 0.05 * Math.exp(-(t - LAUNCH_T) * 5)
    handiGroup.scale.set(bulge, 1 / Math.sqrt(bulge), bulge)

    // Clamp latches snap open outward on launch
    const latchOpen = t < LAUNCH_T ? 0.06 * ramp(t, 4.9, LAUNCH_T) : 0.75 * ramp(t, LAUNCH_T, LAUNCH_T + 0.14)
    latches.forEach(j => { j.rotation.z = -latchOpen })

    // Pump lever & plunging piston rod
    pumpPivot.rotation.z = pumpAngle
    pumpHandle.rotation.z = -pumpAngle * 0.65
    pistonRod.position.y = 48 + Math.sin(pumpAngle) * 10

    // Garry's lever & articulated brass crane swinging the cushioned basket
    cranePivot.rotation.z = craneAngle
    catchHandle.rotation.z = -craneAngle * 0.65
    // When swingIn=0 -> basket waits tucked right (+34, -18 -> rotated out right).
    // When swingIn=1 -> basket swings cleanly to machine local (0, 76, 6) == world (0, 76, 16)!
    craneSwing.rotation.y = T.MathUtils.lerp(-1.52, -0.96, swingIn)
    // Align basket holder exactly onto the tiffin landing spot at swingIn = 1
    basketHolder.position.set(
      T.MathUtils.lerp(18, -34, swingIn * 0 + 0) * 0,
      62,
      24
    )
    // Park basket cleanly clear to the right-back (well clear of Garry's chin/collar!),
    // then sweep it over the top arc right into the landing spot (0, 68, 16)!
    craneBase.position.set(
      T.MathUtils.lerp(56, 36, swingIn),
      11,
      T.MathUtils.lerp(-28, -18, swingIn)
    )
    craneBase.updateMatrixWorld(true)
    const swingArcY = Math.sin(swingIn * Math.PI) * 28
    const basketWorldTarget = new T.Vector3(
      T.MathUtils.lerp(96, 0, swingIn),
      T.MathUtils.lerp(56, 70, swingIn) + swingArcY,
      T.MathUtils.lerp(-18, 16, swingIn)
    )
    basketHolder.position.copy(craneSwing.worldToLocal(basketWorldTarget.clone()))
    // Wait: ensure boom points cleanly toward basketHolder
    const bhLocal = basketHolder.position
    boom.position.set(bhLocal.x * 0.5, bhLocal.y * 0.5 - 3, bhLocal.z * 0.5)
    const bVec = new T.Vector3(bhLocal.x, bhLocal.y - 6, bhLocal.z)
    boom.scale.set(1, Math.max(0.4, bVec.length() / boomLen), 1)
    boom.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), bVec.clone().normalize())

    // Basket spring bounce on impact
    const dtCatch = t - CATCH_T
    const bDrop = dtCatch >= 0 ? -9 * Math.exp(-dtCatch * 4.8) * Math.sin(dtCatch * 14) : 0
    basketBounce.position.y = bDrop
    cushion.scale.y = 0.36 * (1 - 0.35 * (dtCatch >= 0 ? Math.exp(-dtCatch * 6) * Math.max(0, Math.sin(dtCatch * 15)) : 0))

    // Hero airborne tiffin dabba transform
    const tf = computeTiffinTransform(t)
    tiffin.position.set(tf.x, tf.y, tf.z)
    tiffin.rotation.set(tf.rx, tf.airborne ? 4*Math.PI*(t-LAUNCH_T)/(CATCH_T-LAUNCH_T) : 0, tf.rz)
    // Lid pops cheerfully once right after catch for comedy punctuation!
    const lidPop = tf.caught ? Math.max(0, Math.sin(Math.max(0, dtCatch - 0.55) * 6.5)) * Math.exp(-Math.max(0, dtCatch - 0.55) * 2.1) : 0
    tiffinLid.position.y = 29 + lidPop * 8
    tiffinLid.rotation.z = lidPop * 0.28
    // Fluttering ribbon tail shows only once airborne so seated tiffin looks bolted onto collar
    ribbonSegments.forEach((seg, idx) => {
      seg.visible = tf.airborne
      if (!tf.airborne) return
      const wave = 0.42
      seg.rotation.z = Math.sin(t * 18 - idx * 0.7) * wave
      seg.position.x = Math.sin(t * 18 - idx * 0.7) * (idx + 1) * 1.8
    })

    // Swaying overhead marigold garland (matches weather.wind)
    garlandBeads.forEach(({ bead, x, sag, i }) => {
      bead.position.set(x + Math.sin(t * 1.9 + i * 0.22) * 1.6, sag, Math.sin(t * 2.4 + i * 0.3) * 3.8)
    })

    // Update matrices BEFORE querying moving sockets for hand grasp!
    scene.updateMatrixWorld(true)

    // Steam & marigold petals
    updateSteam(t, tf, pressure)
    updatePetals(t, { x: 0, y: 78, z: 16 })

    // 2. Act NANDU (performance sampler + sustained socket grasp + moving feet!)
    let nanduContact = null
    if (show.includes('NANDU')) {
      const np = nanduPerf(t)
      // Motivated root travel: steps closer to pump, recoils back on launch, settles cheerfully
      const nx = track(t, [
        [0.00, -64],
        [1.95, -56],
        [6.28, -56],
        [6.68, -63],
        [8.40, -62],
        [11.40, -60],
        [13.40, -58],
        [14.97, -58],
      ])
      nandu.root.position.set(nx, 0, 14)

      const {feet:nFeet,lift:nLift,footAngles:nAngles}=plantStep(t,nx,1,-64,[
        [1.51,1.91,1,8],[1.94,2.26,0,8],[6.27,6.65,0,-7],[6.65,6.96,1,-7],[9.65,10.1,1,3],[10.16,10.52,0,3]])
      // Sustained grasp on real moving pump handle socket from 2.05s to 6.32s!
      const rightHand = grasp(
        nandu,
        pumpHandle.socket,
        t,
        2.05,
        6.32,
        [24, 62, 16],
        { duration: 0.45, radius: 2.5, roll: pumpAngle * 0.35 }
      )
      // Free arm reacts dramatically (stays comfortably in frame!)
      const alarm=blendTarget(np.free.at,[-40,82,18],ramp(t,6.25,6.6)*(1-ramp(t,10.95,11.44)))
      const lowered=blendTarget(alarm,[-41,68,16],ramp(t,4.22,4.58)*(1-ramp(t,6.13,6.45)))
      const freeAt=blendTarget(lowered,[-39,76+Math.sin(t*6)*3,18],ramp(t,11.84,12.24))
      const nPose = nandu.pose(
        t,
        {},
        {
          ...np.opts,
          turn: 1,
          feet: nFeet,
          lift: nLift,
          footAngles: nAngles,
          hipBob: np.opts.hipBob + (t < LAUNCH_T ? Math.sin(pumpAngle * 5) * 2.2 : -3*impact(t,LAUNCH_T+.08)),
          tilt: np.opts.tilt + (t >= 2.05 && t < LAUNCH_T ? -pumpAngle * 0.36 : 0),
        },
        { L: { ...np.free, at: freeAt }, R: rightHand }
      )
      nanduContact = { miss: nPose.R.miss, active: t >= 2.05 && t <= 6.32 }
    }

    // 3. Act GARRY (performance sampler + sustained socket grasp + moving feet!)
    let garryContact = null
    if (show.includes('GARRY')) {
      const gp = garryPerf(t)
      // Garry stands observing slightly back, steps briskly in to grab the crane lever and solve it!
      const gx = track(t, [
        [0.00, 62],
        [8.75, 62],
        [9.52, 55],
        [11.05, 57],
        [14.97, 56],
      ])
      garry.root.position.set(gx, 0, 14)

      const {feet:gFeet,lift:gLift,footAngles:gAngles}=plantStep(t,gx,-1,62,[
        [8.8,9.25,1,-7],[9.26,9.57,0,-7],[11.07,11.45,0,2],[11.46,11.86,1,2]])
      // Sustained grasp on real moving crane lever handle socket from 9.55s to 14.95s!
      const rightHand = grasp(
        garry,
        catchHandle.socket,
        t,
        9.55,
        14.95,
        [24, 58, 16],
        { duration: 0.45, radius: 2.5, roll: -craneAngle * 0.35 }
      )
      // Free arm balances/gestures calmly inside frame
      const freeAt = blendTarget(gp.free.at,[-38,72,16],ramp(t,11.33,11.75)*(1-ramp(t,13.12,13.7)))
      const gPose = garry.pose(
        t,
        {},
        {
          ...gp.opts,
          turn: -1,
          feet: gFeet,
          lift: gLift,
          footAngles: gAngles,
          hipBob: gp.opts.hipBob - 5*impact(t,CATCH_T+.04) - 1.5*ramp(t,9.1,9.5)*(1-ramp(t,10.5,11.1)),
          tilt: gp.opts.tilt + craneAngle*.32*ramp(t,9.25,9.6)*(1-ramp(t,11.4,11.75))-.08*impact(t,CATCH_T+.035),
        },
        { L: { ...gp.free, at: freeAt }, R: rightHand }
      )
      garryContact = { miss: gPose.R.miss, active: t >= 9.55 && t <= 14.95 }
    }

    return {
      phase: t < 1.6 ? 'hook' : t < LAUNCH_T ? 'pump' : t < 9.3 ? 'airborne' : t < CATCH_T ? 'solve' : 'ending',
      pressure: Number(pressure.toFixed(3)),
      pumpAngle: Number(pumpAngle.toFixed(3)),
      craneAngle: Number(craneAngle.toFixed(3)),
      tiffinY: Number(tf.y.toFixed(2)), tiffinXYZ:[tf.x,tf.y,tf.z],
      tiffinCaught: tf.caught,
      nanduContact,
      garryContact,
    }
  })
}
