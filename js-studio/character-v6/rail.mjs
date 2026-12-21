import * as T from './three.module.js'
import { track, ramp } from './acting.mjs'
import { inkVolume } from './dimension.mjs'
import { cameraRail, lightStage } from './stage.mjs'
import { optics } from './cinema.mjs'

// ── Renderer & Camera (540x960 @ 30fps, 450 frames = 15s) ────────────────────
let seed=164;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const W = 540, H = 960
const scene = new T.Scene()
scene.fog = new T.Fog(0xa9c5df, 505, 1390)
const camera = new T.PerspectiveCamera(52, W / H, 1, 2600)
const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true })
renderer.setSize(W, H)

const lights = lightStage(scene, renderer, {
  time: 'morning',
  center: [8, 78, -20],
  radius: 260,
  side: -1,
})
lights.fill.intensity = 1.22
lights.rim.intensity = 2.45

// Motivated canopy practical lamp
const canopyLight = new T.PointLight(0xffcf88, 3500, 360, 1.7)
canopyLight.position.set(10, 186, 14)
scene.add(canopyLight)

// Soft bounce from golden sunlit rails
const trackBounce = new T.DirectionalLight(0xffdfb0, 0.55)
trackBounce.position.set(0, -40, -180)
scene.add(trackBounce)

const fx = optics(renderer, W, H)

// ── Procedural Canvas Textures ───────────────────────────────────────────────
function makeCanvasTex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
  }
  tex.anisotropy = 4
  return tex
}

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = receive
  parent.add(m)
  return m
}

// Sky backdrop (warm morning gradient + soft clouds)
const skyTex = makeCanvasTex(512, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0.0, '#4f86c6')
  g.addColorStop(0.45, '#8db9df')
  g.addColorStop(0.76, '#ead4b3')
  g.addColorStop(1.0, '#f7c58a')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  // Soft morning sun halo
  const sun = c.createRadialGradient(w * 0.22, h * 0.62, 6, w * 0.22, h * 0.62, 160)
  sun.addColorStop(0, 'rgba(255,248,214,0.85)')
  sun.addColorStop(0.35, 'rgba(255,220,160,0.32)')
  sun.addColorStop(1, 'rgba(255,210,150,0)')
  c.fillStyle = sun
  c.fillRect(0, 0, w, h)
  // Painted cloud wisps
  c.fillStyle = 'rgba(255,248,236,0.42)'
  for (const [cx, cy, rx, ry] of [
    [130, 120, 72, 16], [190, 114, 54, 14], [380, 160, 88, 18],
    [430, 152, 52, 13], [290, 95, 60, 11], [90, 210, 68, 12],
  ]) {
    c.beginPath()
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }
})
const skyBackdrop = new T.Mesh(
  new T.PlaneGeometry(1800, 900),
  new T.MeshBasicMaterial({ map: skyTex, fog: false, depthWrite: false })
)
skyBackdrop.position.set(0, 240, -680)
scene.add(skyBackdrop)

// ── Dimensional Railway Station ──────────────────────────────────────────────
const station = new T.Group()
scene.add(station)

// Concrete platform deck (top surface EXACTLY at y = 0!)
const deckTex = makeCanvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#c5bfb4'
  c.fillRect(0, 0, w, h)
  // Subtle paving grain
  for (let i = 0; i < 3200; i++) {
    const shade = 175 + Math.floor(rnd() * 44)
    c.fillStyle = `rgba(${shade},${shade - 6},${shade - 14},0.28)`
    c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3)
  }
  // Expansion joint grid
  c.strokeStyle = 'rgba(72,66,58,0.42)'
  c.lineWidth = 3
  for (let x = 0; x <= w; x += 128) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke()
  }
  for (let y = 0; y <= h; y += 128) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke()
  }
}, 5, 2)

addMesh(
  station,
  new T.BoxGeometry(920, 32, 220),
  new T.MeshStandardMaterial({ map: deckTex, roughness: 0.92, metalness: 0.02 }),
  0, -16, 26, false, true
)

// Yellow tactile safety edge stripe flush at y = 0.12
const safetyTex = makeCanvasTex(256, 64, (c, w, h) => {
  c.fillStyle = '#f2b824'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#d19212'
  for (let x = 8; x < w; x += 24) {
    for (let y = 8; y < h; y += 16) {
      c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fill()
    }
  }
}, 14, 1)
addMesh(
  station,
  new T.BoxGeometry(920, 0.25, 11),
  new T.MeshStandardMaterial({ map: safetyTex, roughness: 0.78 }),
  0, 0.06, -73, false, true
)
// Coping curb edge
addMesh(
  station,
  new T.BoxGeometry(920, 3.6, 5),
  new T.MeshStandardMaterial({ color: 0xe6dcca, roughness: 0.85 }),
  0, -1.6, -82, true, true
)
// Dark recessed under-edge of platform
addMesh(
  station,
  new T.BoxGeometry(920, 29, 3),
  new T.MeshStandardMaterial({ color: 0x45413e, roughness: 0.96 }),
  0, -17.5, -83.2, false, true
)

// Gravel ballast bed & distant embankment
const ballastTex = makeCanvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#6c655c'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 4500; i++) {
    const v = 70 + Math.floor(rnd() * 88)
    c.fillStyle = `rgb(${v},${v - 5},${v - 10})`
    c.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 4, 2 + rnd() * 3)
  }
}, 12, 3)
addMesh(
  station,
  new T.BoxGeometry(1600, 4, 340),
  new T.MeshStandardMaterial({ map: ballastTex, roughness: 0.98 }),
  0, -34, -245, false, true
)

// Far hill ridge silhouette beyond tracks
const hillMat = new T.MeshStandardMaterial({ color: 0x7b8d84, roughness: 0.96 })
for (const [hx, hz, rx, ry, rz] of [
  [-320, -480, 240, 110, 90], [60, -520, 310, 145, 110], [420, -470, 250, 120, 95],
]) {
  const h = addMesh(station, new T.SphereGeometry(1, 24, 16), hillMat, hx, -30, hz, false, false)
  h.scale.set(rx, ry, rz)
}

// Distant opposite-platform low wall & trees
addMesh(
  station,
  new T.BoxGeometry(1500, 24, 18),
  new T.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.92 }),
  0, -22, -295, false, true
)
const treeTrunkMat = new T.MeshStandardMaterial({ color: 0x5c4030, roughness: 0.95 })
const treeLeafMat = new T.MeshStandardMaterial({ color: 0x456b44, roughness: 0.88 })
for (const tx of [-220, -110, 120, 260]) {
  addMesh(station, new T.CylinderGeometry(3.2, 4.4, 54, 10), treeTrunkMat, tx, 15, -315, false, false)
  const canopy = addMesh(station, new T.IcosahedronGeometry(26,1), treeLeafMat, tx, 56, -315, false, false)
  canopy.scale.set(1.2, 0.92, 0.95)
}

// Helper to lay railway tracks (sleepers + twin steel rails)
const sleeperMat = new T.MeshStandardMaterial({ color: 0x4f3b2e, roughness: 0.95 })
const railMat = new T.MeshStandardMaterial({ color: 0x9aa2ab, metalness: 0.78, roughness: 0.28 })
function buildTrack(zCenter) {
  for (let x = -720; x <= 720; x += 22) {
    addMesh(station, new T.BoxGeometry(5.5, 2.6, 50), sleeperMat, x, -31, zCenter, false, true)
  }
  for (const offset of [-18, 18]) {
    addMesh(station, new T.BoxGeometry(1500, 3.2, 2.6), railMat, 0, -28.4, zCenter + offset, false, true)
  }
}
buildTrack(-116) // near empty line
buildTrack(-174) // far express train line

// Overhead platform canopy, iron columns, hanging lamps (all well outside hero center!)
const ironMat = new T.MeshStandardMaterial({ color: 0x263f47, metalness: 0.45, roughness: 0.52 })
const canopyMat = new T.MeshStandardMaterial({ color: 0x3b5862, metalness: 0.22, roughness: 0.65, side: T.DoubleSide })
const trimYellow = new T.MeshStandardMaterial({ color: 0xe6a62c, roughness: 0.62 })
addMesh(station, new T.BoxGeometry(620, 6, 160), canopyMat, 0, 224, -10, true, false)
addMesh(station, new T.BoxGeometry(620, 5, 4), trimYellow, 0, 219, -89, false, false)
addMesh(station, new T.BoxGeometry(620, 5, 4), trimYellow, 0, 219, 69, false, false)
for (const cx of [-165, 165]) {
  addMesh(station, new T.CylinderGeometry(4.2, 5.2, 224, 16), ironMat, cx, 112, -52, true, true)
  addMesh(station, new T.CylinderGeometry(8.5, 9.5, 16, 16), ironMat, cx, 8, -52, true, true)
  // Diagonal arch brackets supporting canopy
  const b1 = addMesh(station, new T.BoxGeometry(5, 46, 5), ironMat, cx + 16, 198, -52, false, false)
  b1.rotation.z = -0.78
  const b2 = addMesh(station, new T.BoxGeometry(5, 46, 5), ironMat, cx - 16, 198, -52, false, false)
  b2.rotation.z = 0.78
}
// Longitudinal roof girder
addMesh(station, new T.BoxGeometry(540, 7, 6), ironMat, 0, 214, -52, false, false)

// Hanging enamel platform lamp over center
const lampGroup = new T.Group()
lampGroup.position.set(10, 220, 14)
station.add(lampGroup)
addMesh(lampGroup, new T.CylinderGeometry(1.1, 1.1, 24, 10), ironMat, 0, -12, 0, false, false)
const shade = addMesh(lampGroup, new T.ConeGeometry(16, 11, 20, 1, true), ironMat, 0, -26, 0, false, false)
shade.material = shade.material.clone()
shade.material.side = T.DoubleSide
addMesh(
  lampGroup,
  new T.SphereGeometry(5.5, 16, 12),
  new T.MeshBasicMaterial({ color: 0xffe49e }),
  0, -31, 0, false, false
)

// Hanging station clock with animated second hand
const clockFaceTex = makeCanvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#faf3e0'
  c.fillRect(0, 0, w, h)
  c.strokeStyle = '#222634'
  c.lineWidth = 10
  c.beginPath(); c.arc(128, 128, 116, 0, Math.PI * 2); c.stroke()
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    c.lineWidth = i % 3 === 0 ? 8 : 4
    c.beginPath()
    c.moveTo(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84)
    c.lineTo(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102)
    c.stroke()
  }
  // Hour & minute hands around 9:10
  c.strokeStyle = '#1e2230'
  c.lineWidth = 9; c.lineCap = 'round'
  c.beginPath(); c.moveTo(128, 128); c.lineTo(80, 122); c.stroke()
  c.lineWidth = 6
  c.beginPath(); c.moveTo(128, 128); c.lineTo(166, 76); c.stroke()
})
const clockGroup = new T.Group()
clockGroup.position.set(-22, 184, -38)
station.add(clockGroup)
addMesh(clockGroup, new T.CylinderGeometry(1.1, 1.1, 34, 8), ironMat, 0, 22, 0, false, false)
const rimCyl = addMesh(clockGroup, new T.CylinderGeometry(19.5, 19.5, 6, 32), ironMat, 0, 0, 0, true, false)
rimCyl.rotation.x = Math.PI / 2
const dial = addMesh(
  clockGroup,
  new T.CircleGeometry(17.5, 32),
  new T.MeshBasicMaterial({ map: clockFaceTex }),
  0, 0, 3.2, false, false
)
dial.receiveShadow = false
const secondHand = new T.Group()
secondHand.position.set(0, 0, 3.7)
clockGroup.add(secondHand)
addMesh(secondHand, new T.BoxGeometry(0.9, 13, 0.4), new T.MeshBasicMaterial({ color: 0xcc2c24 }), 0, 5.2, 0, false, false)

// Classic yellow Indian Railways station nameboard (background left-high)
const boardTex = makeCanvasTex(512, 160, (c, w, h) => {
  c.fillStyle = '#f4c025'
  c.fillRect(0, 0, w, h)
  c.strokeStyle = '#1d1b24'
  c.lineWidth = 10
  c.strokeRect(10, 10, w - 20, h - 20)
  c.fillStyle = '#1b1a22'
  c.font = 'bold 54px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('JAMALPUR JN', w / 2, h / 2 + 2)
})
const boardGroup = new T.Group()
boardGroup.position.set(-96, 152, -56)
station.add(boardGroup)
addMesh(boardGroup, new T.BoxGeometry(92, 30, 3.5), new T.MeshStandardMaterial({ map: boardTex, roughness: 0.72 }), 0, 0, 0, true, true)
for (const px of [-36, 36]) {
  addMesh(boardGroup, new T.CylinderGeometry(1.4, 1.4, 34, 8), ironMat, px, 28, 0, false, false)
}

// Secondary platform dressing: wooden bench & vintage trunk far left (clear of hero!)
const woodMat = new T.MeshStandardMaterial({ color: 0x7a4829, roughness: 0.82 })
const bench = new T.Group()
bench.position.set(-122, 0, -40)
station.add(bench)
for (const bx of [-22, 22]) {
  addMesh(bench, new T.BoxGeometry(2.6, 19, 18), ironMat, bx, 9.5, 0)
  addMesh(bench, new T.BoxGeometry(2.6, 22, 2.6), ironMat, bx, 28, -8)
}
for (const z of [-6, 0, 6]) addMesh(bench, new T.BoxGeometry(52, 2.2, 4.6), woodMat, 0, 19, z)
for (const y of [28, 35]) addMesh(bench, new T.BoxGeometry(52, 4.5, 2.2), woodMat, 0, y, -8)

// Metal trunk beside bench
addMesh(station, new T.BoxGeometry(26, 16, 17), new T.MeshStandardMaterial({ color: 0x2b5f7a, roughness: 0.65, metalness: 0.35 }), -108, 8, -12)
addMesh(station, new T.BoxGeometry(27, 2, 18), new T.MeshStandardMaterial({ color: 0xd4a438, roughness: 0.45, metalness: 0.55 }), -108, 12.5, -12)

// Platform pillar bollard & trash bin on far right for depth balance
addMesh(station, new T.CylinderGeometry(5, 6.2, 24, 16), new T.MeshStandardMaterial({ color: 0x3b6e58, roughness: 0.68 }), 118, 12, -40)
addMesh(station, new T.TorusGeometry(5.2, 0.9, 8, 20), ironMat, 118, 24, -40).rotation.x = Math.PI / 2

// ── Overhead Semaphore Signal Mast & Dynamic Red/Green Lamp ──────────────────
const signalGroup = new T.Group()
signalGroup.position.set(54, 0, -54)
station.add(signalGroup)
const whiteMast = new T.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.72 })
const blackBand = new T.MeshStandardMaterial({ color: 0x222630, roughness: 0.78 })
addMesh(signalGroup, new T.BoxGeometry(16, 12, 16), new T.MeshStandardMaterial({ color: 0x7b756c, roughness: 0.9 }), 0, 6, 0)
addMesh(signalGroup, new T.CylinderGeometry(2.8, 3.6, 202, 14), whiteMast, 0, 108, 0)
for (const by of [38, 76, 114, 152]) {
  addMesh(signalGroup, new T.CylinderGeometry(3.25, 3.4, 8, 14), blackBand, 0, by, 0)
}
// Iron access ladder rungs behind mast
for (let ly = 24; ly <= 178; ly += 16) {
  addMesh(signalGroup, new T.BoxGeometry(10, 1.1, 1.1), ironMat, 0, ly, -5, false, false)
}
for (const lx of [-5, 5]) {
  addMesh(signalGroup, new T.BoxGeometry(1.1, 168, 1.1), ironMat, lx, 106, -5, false, false)
}
// Signal lamp housing + bright front aspect lens
addMesh(signalGroup, new T.BoxGeometry(16, 20, 13), blackBand, 0, 182, 4, true, false)
addMesh(signalGroup, new T.CylinderGeometry(7.2, 7.2, 6, 24), ironMat, 0, 182, 11, false, false).rotation.x = Math.PI / 2
const signalLensMat = new T.MeshBasicMaterial({ color: 0xff2b20 })
addMesh(signalGroup, new T.CircleGeometry(6.1, 24), signalLensMat, 0, 182, 14.3, false, false)
const signalLight = new T.PointLight(0xff2b20, 14000, 180, 1.7)
signalLight.position.set(0, 182, 24)
signalGroup.add(signalLight)

// Hinged semaphore blade (red with white chevron stripe)
const semArm = new T.Group()
semArm.position.set(0, 196, 8)
signalGroup.add(semArm)
const bladeTex = makeCanvasTex(256, 64, (c, w, h) => {
  c.fillStyle = '#cf2a24'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#f8f2e4'
  c.fillRect(54, 0, 32, h)
})
addMesh(semArm, new T.BoxGeometry(58, 11, 2.2), new T.MeshStandardMaterial({ map: bladeTex, roughness: 0.55 }), -27, 0, 0)
addMesh(semArm, new T.CylinderGeometry(4.5, 4.5, 4, 16), ironMat, 0, 0, 0).rotation.x = Math.PI / 2

// ── Moving Express Train (Far Track z = -174) ────────────────────────────────
const train = new T.Group()
train.position.set(0, -27, -174)
scene.add(train);train.scale.set(2.45,2.42,1.45)
const locoBlue = new T.MeshStandardMaterial({ color: 0x204d7a, roughness: 0.48, metalness: 0.3 })
const locoRed = new T.MeshStandardMaterial({ color: 0xb82e29, roughness: 0.5, metalness: 0.2 })
const coachCream = new T.MeshStandardMaterial({ color: 0xe8dcc2, roughness: 0.58 })
const coachBlue = new T.MeshStandardMaterial({ color: 0x265480, roughness: 0.55 })
const roofGray = new T.MeshStandardMaterial({ color: 0x5d646b, roughness: 0.72 })
const wheelMat = new T.MeshStandardMaterial({ color: 0x26282e, metalness: 0.6, roughness: 0.45 })
const winGlow = new T.MeshBasicMaterial({ color: 0xffd584 })
const headlightMat = new T.MeshBasicMaterial({ color: 0xfff5c0 })

// Locomotive at local x = 0 (facing LEFT along -X)
const loco = new T.Group()
train.add(loco)
addMesh(loco, new T.BoxGeometry(118, 44, 34), locoBlue, 0, 29, 0, true, false)
addMesh(loco, new T.BoxGeometry(120, 10, 35.2), locoRed, 0, 18, 0, false, false)
addMesh(loco, new T.BoxGeometry(116, 7, 36), roofGray, 0, 53, 0, false, false)
addMesh(loco, new T.BoxGeometry(12, 16, 20), blackBand, -54, 40, 0, false, false) // cab front
addMesh(loco, new T.CircleGeometry(5.5, 16), headlightMat, -60.2, 34, 0, false, false).rotation.y = -Math.PI / 2
addMesh(loco, new T.ConeGeometry(4.5, 10, 12), locoRed, -60, 10, 0, false, false).rotation.z = Math.PI / 2 // cowcatcher
for (const wx of [-40, -18, 18, 40]) {
  for (const wz of [-16, 16]) {
    addMesh(loco, new T.CylinderGeometry(7.2, 7.2, 3, 14), wheelMat, wx, 6, wz, false, false).rotation.x = Math.PI / 2
  }
}

// 8 detailed passenger coaches trailing right behind locomotive
for (let cIdx = 0; cIdx < 8; cIdx++) {
  const coach = new T.Group()
  coach.position.x = 128 + cIdx * 116
  train.add(coach)
  addMesh(coach, new T.BoxGeometry(108, 42, 33), coachBlue, 0, 28, 0, true, false)
  addMesh(coach, new T.BoxGeometry(109, 13, 34), coachCream, 0, 33, 0, false, false)
  addMesh(coach, new T.BoxGeometry(110, 6, 35), roofGray, 0, 51, 0, false, false)
  // Lit carriage windows along platform-facing side
  for (let wx = -42; wx <= 42; wx += 14) {
    addMesh(coach, new T.BoxGeometry(9.5, 10.5, 0.8), winGlow, wx, 33, 16.9, false, false)
  }
  // Inter-coach vestibule bellows
  addMesh(coach, new T.BoxGeometry(9, 32, 22), blackBand, -58, 25, 0, false, false)
  for (const wx of [-36, 36]) {
    for (const wz of [-15, 15]) {
      addMesh(coach, new T.CylinderGeometry(6.8, 6.8, 3, 12), wheelMat, wx, 6, wz, false, false).rotation.x = Math.PI / 2
    }
  }
}

// ── Hero Mechanical Signal Lever Frame & Catch Latch ─────────────────────────
const leverBase = new T.Group()
leverBase.position.set(10, 0, 10)
scene.add(leverBase)

const castSteel = new T.MeshStandardMaterial({ color: 0x3b414c, metalness: 0.58, roughness: 0.44 })
const darkIron = new T.MeshStandardMaterial({ color: 0x262932, metalness: 0.62, roughness: 0.5 })
const brassMat = new T.MeshStandardMaterial({ color: 0xf5b734, metalness: 0.72, roughness: 0.3 })
const gripRed = new T.MeshStandardMaterial({ color: 0xc92c24, metalness: 0.15, roughness: 0.42 })
const concretePlinth = new T.MeshStandardMaterial({ color: 0x8d877e, roughness: 0.92 })

// Concrete plinth bolted flush to y = 0
addMesh(leverBase, new T.BoxGeometry(58, 8, 28), concretePlinth, 10, 4, 0)
// Corner anchor bolts
for (const [bx, bz] of [[-14, -10], [34, -10], [-14, 10], [34, 10]]) {
  addMesh(leverBase, new T.CylinderGeometry(1.5, 1.5, 2.2, 6), darkIron, bx, 8.8, bz)
}

// Slotted quadrant side plates (low enough to keep lever & handle totally readable!)
for (const pz of [-6.8, 6.8]) {
  addMesh(leverBase, new T.BoxGeometry(36, 20, 2.2), castSteel, 2, 18, pz)
}
// Quadrant toothed arc bar
const rackArc = addMesh(leverBase, new T.TorusGeometry(24, 2.1, 8, 28, Math.PI * 0.56), brassMat, 0, 16, 0)
rackArc.rotation.z = Math.PI * 0.22
// Steel lock teeth markers
for (let k = -3; k <= 3; k++) {
  const a = k * 0.16
  const tx = -24 * Math.sin(a)
  const ty = 16 + 24 * Math.cos(a)
  addMesh(leverBase, new T.BoxGeometry(2.6, 3.2, 10), darkIron, tx, ty, 0)
}

// Connecting pull rod leading along the platform back toward the signal mast
addMesh(leverBase, new T.CylinderGeometry(1.3, 1.3, 66, 10), darkIron, 14, 10, -34).rotation.x = Math.PI / 2

// Hinged Signal Lever (pivots at local (0, 16, 0) = world (10, 16, 10))
const leverPivot = new T.Group()
leverPivot.position.set(0, 16, 0)
leverBase.add(leverPivot)

const leverLen = 68
// Forged iron lever shaft
addMesh(leverPivot, new T.CylinderGeometry(1.75, 2.4, leverLen - 10, 16), castSteel, 0, (leverLen - 10) * 0.5, 0)
// Decorative brass collar
addMesh(leverPivot, new T.CylinderGeometry(3.0, 2.6, 5.5, 16), brassMat, 0, leverLen - 10.5, 0)
// Vertical grip handle (radius 2.45 matches dimension.mjs hand wrap!)
addMesh(leverPivot, new T.CylinderGeometry(2.45, 2.45, 16, 20), gripRed, 0, leverLen, 0)
addMesh(leverPivot, new T.SphereGeometry(2.85, 18, 12), brassMat, 0, leverLen + 8.5, 0)
// Independent socket marker at handle center for world-space contact math
const leverSocket = new T.Object3D()
leverSocket.position.set(0, leverLen, 0)
leverPivot.add(leverSocket)

// Right-side Catch Latch Housing & Release Pin (operated by Garry!)
addMesh(leverBase, new T.BoxGeometry(16, 36, 16), castSteel, 24, 24, 0)
addMesh(leverBase, new T.BoxGeometry(18, 4, 20), brassMat, 24, 42, 0)

// Dropping brass pawl bar that physically wedges into the lever rack tooth when locked
const pawlGroup = new T.Group()
pawlGroup.position.set(22, 39, -4)
leverBase.add(pawlGroup)
addMesh(pawlGroup, new T.BoxGeometry(22, 4.4, 5.2), gripRed, -11, 0, 2)
addMesh(pawlGroup, new T.BoxGeometry(4.5, 7, 5.6), brassMat, -20, -2, 2)

// Side catch release lever (Garry's left hand wraps cleanly around this vertical pin!)
const catchPivot = new T.Group()
catchPivot.position.set(22, 42, 7)
leverBase.add(catchPivot)
addMesh(catchPivot, new T.CylinderGeometry(1.3, 1.5, 21, 12), darkIron, 1.5, 10.5, 0)
const catchGripGroup = new T.Group()
catchGripGroup.position.set(3, 20, 0)
catchPivot.add(catchGripGroup)
addMesh(catchGripGroup, new T.CylinderGeometry(3.2, 3.2, 16, 24), gripRed, 0, 0, 0)
addMesh(catchGripGroup, new T.SphereGeometry(4.1, 22, 14), brassMat, 0, 9, 0)
// A striped interlock with an exposed pivot and sliding red/green flag.
const enamel=new T.MeshStandardMaterial({color:0xffcb30,roughness:.48})
const dark=new T.MeshStandardMaterial({color:0x10242e,roughness:.63})
const flag=new T.MeshStandardMaterial({color:0xff4832,emissive:0x6b0d02})
addMesh(leverBase,new T.BoxGeometry(30,11,2),dark,1,18,8.8)
for(let x=-10;x<=12;x+=5.5){
 const stripe=addMesh(leverBase,new T.BoxGeometry(2.6,8,1),enamel,x,18,10)
 stripe.rotation.z=-.46
}
for(let x of [-14,17])for(let y of [11,25]){
 addMesh(leverBase,new T.CylinderGeometry(1.25,1.25,1,6),brassMat,x,y,8.3).rotation.x=Math.PI/2
}
addMesh(leverBase,new T.BoxGeometry(14,17,1.4),dark,24,26,8.5)
addMesh(leverBase,new T.CylinderGeometry(5.6,5.6,1.4,24),flag,24,26,10).rotation.x=Math.PI/2
addMesh(catchPivot,new T.CylinderGeometry(4,4,6,20),enamel,0,0,1).rotation.x=Math.PI/2
addMesh(catchPivot,new T.BoxGeometry(4.6,12,4),enamel,1,8,0).rotation.z=-.13
addMesh(pawlGroup,new T.BoxGeometry(19,2.3,6),enamel,-11,2.7,2)
const catchSocket = new T.Object3D()
catchGripGroup.add(catchSocket)

// ── Cast (inkVolume ONLY for NANDU and GARRY) ────────────────────────────────
const nandu = inkVolume(scene, 'NANDU')
const garry = inkVolume(scene, 'GARRY')
nandu.root.position.set(-20, 0, 4)
garry.root.position.set(64, 0, -2)

// ── Continuous Camera Rail (no cuts, both actors visible throughout) ─────────
// Late morning foliage, tiled roofs and overhead traction wires.
const grove=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({flatShading:true}),360)
const size=new T.Object3D()
for(let i=0;i<360;i++){
 const j=i%6,x=[-340,-220,-110,120,260,370][j],angle=rnd()*Math.PI*2,r=rnd()*52
 size.position.set(x+r*Math.cos(angle),57+(.5+rnd())*(47-r*.55),-315+r*Math.sin(angle))
 size.scale.set(13+12*rnd(),9+9*rnd(),15);size.rotation.y=rnd()*3;size.updateMatrix()
 grove.setMatrixAt(i,size.matrix)
 grove.setColorAt(i,new T.Color().setHSL(.21+.09*rnd(),.44,.17+size.position.y*.0019))
}
scene.add(grove)
const wire=new T.MeshBasicMaterial({color:0x3a3336})
for(let x=-600;x<=600;x+=200){
 addMesh(station,new T.BoxGeometry(4,192,4),ironMat,x,62,-246,false,false)
 addMesh(station,new T.BoxGeometry(6,3,97),ironMat,x,142,-202,false,false)
 for(let y of [141,152]){
 const arc=new T.QuadraticBezierCurve3(new T.Vector3(x,y,-170),new T.Vector3(x+100,y-14,-170),new T.Vector3(x+200,y,-170))
 addMesh(station,new T.TubeGeometry(arc,18,.6,5),wire,0,0,0,false,false)
 }
}
for(let i=-9;i<=9;i++){
 const x=i*68,h=45+rnd()*62
 addMesh(station,new T.BoxGeometry(65,h,60),new T.MeshStandardMaterial({color:[0xc86c35,0xffdda0,0xe7b173][(i+9)%3]}),x,h*.5-11,-390,false,false)
 addMesh(station,new T.BoxGeometry(73,7,66),ironMat,x,h-9,-390,false,false)
 for(let u of [-17,0,17])addMesh(station,new T.BoxGeometry(10,16,3),ironMat,x+u,h-28,-359,false,false)
}
for(let i=-15;i<=15;i++){
 addMesh(station,new T.BoxGeometry(2.4,6,159),ironMat,i*20,218,-10,false,false)
}
for(const c of train.children){
 for(let k=-2;k<=2;k++)addMesh(c,new T.BoxGeometry(11,2,26),roofGray,k*18,55,0,false,false)
 for(const x of [-47,47]){
 addMesh(c,new T.BoxGeometry(9,32,1),roofGray,x,25,17.3,false,false)
 addMesh(c,new T.BoxGeometry(6,11,1),winGlow,x,32,18,false,false)
 }
}
const move=cameraRail(camera,[
 [0, -118,107,268,13,100,3,56,0],
 [1.65,-25,90,320,19,93,4,52,0],
 [2.85,85,58,305,15,85,4,54,0],
 [4.15,169,150,307,9,98,0,52,0],
 [5.45,34,115,331,14,94,2,54,0],
 [6.7,-105,68,299,11,92,0,56,0],
 [7.6,-45,90,334,10,94,6,54,0],
 [8.43,5,170,313,9,81,5,56,0],
 [9.75,125,108,367,10,99,-1,53,0],
 [10.8,191,46,332,1,104,-5,55,0],
 [12.2,-60,159,426,11,97,-12,51,0],
 [13.6,-148,108,347,15,96,-1,53,0],
 [15,-23,89,352,11,100,0,54,0]
])
// ── Acting Scores ────────────────────────────────────────────────────────────
const nanduScore = {
  attention: [
    [0.0,  [0.65, -0.35]], // looks up at the red signal
    [1.0,  [0.72,  0.14]], // targets the lever handle
    [2.3,  [0.52,  0.22]], // effort pull #1
    [3.6,  [0.65,  0.48]], // confused look down at base
    [4.4,  [0.58,  0.08]], // doubtful pause
    [5.1,  [0.75,  0.16]], // locks eyes on lever for pull #2
    [7.2,  [0.60,  0.20]], // strained pull #2
    [8.85, [0.40,  0.05]], // shocked whip snap
    [10.4, [0.35, -0.15]], // catching breath
    [11.3, [0.78, -0.45]], // looks up at newly GREEN signal!
    [12.4, [0.92,  0.02]], // turns right to glare at Garry
    [15.0, [0.92,  0.04]],
  ],
  states: {
    expr: [
      [0.0,  'Neutral'],
      [1.2,  'Focussed'],
      [2.45, 'Irritated'],
      [3.55, 'Confused'],
      [4.25, 'Doubtful'],
      [5.25, 'Focussed'],
      [6.1,  'Frustrated'],
      [7.0,  'Angry'],
      [8.82, 'Shocked'],
      [9.9,  'Surprise'],
      [11.3, 'Confused'],
      [12.45,'Doubtful'],
    ],
  },
  accents: [
    [2.45, -0.65, 0.45],
    [3.1,   0.45, 0.35],
    [5.75, -0.82, 0.42],
    [6.9,  -0.95, 0.45],
    [8.85, -1.15, 0.38],
    [9.65,  0.52, 0.42],
    [12.5,  0.25, 0.48],
  ],
  tracks: {
    pelvisShift: [
      [0.0,   0],
      [1.4,   2],
      [2.3,  -5],
      [3.4,  -1],
      [4.5,   1],
      [5.5,  -4],
      [7.5,  -6],
      [8.82, -6],
      [9.5,  -3],
      [10.6,  0],
      [15.0,  0],
    ],
    tilt: [
      [0.0,   0.02],
      [1.35,  0.08],
      [2.35, -0.24],
      [3.45,  0.04],
      [4.5,  -0.02],
      [5.55, -0.27],
      [8.75, -0.28],
      [9.1,  -0.31],
      [9.85,  0.11],
      [10.7, -0.02],
      [15.0,  0.01],
    ],
    bend: [
      [0.0,  0.02],
      [1.4,  0.06],
      [2.4,  0.08],
      [3.5,  0.04],
      [5.4,  0.07],
      [8.75, 0.08],
      [9.35, 0.14],
      [10.3, 0.04],
      [15.0, 0.02],
    ],
  },
}

const garryScore = {
  attention: [
    [0.0,  [-0.35,  0.05]], // calmly watching Nandu
    [2.4,  [-0.58,  0.14]], // watches pull #1 fail
    [4.8,  [-0.30,  0.12]], // unbothered pause
    [7.2,  [-0.78,  0.26]], // glances down at the catch pin
    [8.7,  [-0.72,  0.18]], // flips catch quietly
    [9.4,  [-0.65, -0.04]], // observes Nandu stumbling
    [11.3, [-0.15, -0.40]], // casually checks green light
    [12.7, [-0.75,  0.02]], // poker face straight ahead
    [15.0, [-0.08,  0.02]],
  ],
  states: {
    expr: [
      [0.0,  'Neutral'],
      [8.9,  'Neutral'],
      [15.0, 'Neutral'],
    ],
  },
  accents: [
    [8.55, -0.22, 0.4],
    [13.3,  0.18, 0.5],
  ],
  tracks: {
    pelvisShift: [
      [0.0, 0], [7.4, -2], [8.9, -2], [9.8, 0], [15.0, 0],
    ],
    tilt: [
      [0.0, 0.01], [7.4, -0.04], [8.8, -0.06], [9.8, 0.01], [15.0, 0.01],
    ],
  },
}

// ── Reusable Math Helpers ────────────────────────────────────────────────────
const _inv = new T.Matrix4()
const _tmp = new T.Vector3()
const handleWorld = new T.Vector3()
const catchHandleWorld = new T.Vector3()

function toActorLocal(actor, worldPt) {
  actor.root.updateMatrixWorld(true)
  _inv.copy(actor.root.matrixWorld).invert()
  _tmp.copy(worldPt).applyMatrix4(_inv)
  return [_tmp.x, _tmp.y, _tmp.z]
}

// ── Exported Trace & Frame Function ──────────────────────────────────────────
export const trace = []

export function frame(i) {
  const t = i / 30
  const focus = move(t)
  const q = keys => track(t, keys)
  // Divert the practical light to the moving pin during the release.
  canopyLight.position.set(10+26*ramp(t,6.8,7.9),186-98*(ramp(t,6.8,7.9)-ramp(t,8.7,9.45)),45)
  canopyLight.intensity=3500-2500*(ramp(t,6.8,7.9)-ramp(t,8.7,9.45))

  // Moving train: continuous left-bound travel across all 450 frames
  const accelExtra = Math.max(0, t - 8.95)
  const trainX = 355 - Math.min(t,8.95) * 11 - accelExtra * accelExtra * 39
  train.position.x = trainX
  train.position.y = -27 + Math.sin(t * 22) * 0.35

  // Station clock second hand
  secondHand.rotation.z = -(t / 60) * Math.PI * 2

  // Catch latch timing (Garry quietly flips at t = 8.2..8.75)
  const latchPull = q([
    [0.0, 0], [8.2, 0], [8.68, 1], [15.0, 1],
  ])
  flag.color.setHex(latchPull>.8?0x3eff83:0xff4934);flag.emissive.setHex(latchPull>.8?0x0e7603:0x950600)
  const latch = t < 8.2 ? 'locked' : (t < 8.75 ? 'releasing' : 'released')
  catchPivot.rotation.z = -latchPull * 0.68
  catchGripGroup.rotation.z = latchPull * 0.68 // keep red pin upright for clean hand wrap
  pawlGroup.rotation.z = -latchPull * 0.56     // brass tooth visibly lifts out of rack notch!

  // Main signal lever angle (refuses to budge until catch is released at t = 8.75!)
  const strain1 = (t > 2.2 && t < 3.45) ? Math.sin(t * 36) * 0.008 * ramp(t, 2.2, 2.45) * (1 - ramp(t, 3.25, 3.45)) : 0
  const strain2 = (t > 5.55 && t < 8.75) ? Math.sin(t * 42) * 0.011 * ramp(t, 5.55, 5.9) : 0
  const leverAngle = q([
    [0.0,  -0.06],
    [2.15, -0.06],
    [2.55, -0.018],
    [3.1,  -0.032],
    [3.55, -0.06],
    [5.45, -0.06],
    [6.1,  -0.012],
    [7.4,  -0.025],
    [8.75, -0.02],
    [9.12,  0.39],
    [9.35,  0.35],
    [9.58,  0.41],
    [9.88,  0.37],
    [15.0,  0.37],
  ]) + strain1 + strain2
  leverPivot.rotation.z = leverAngle

  // Signal semaphore & red -> green lamp flip synced to lever release
  const greenBlend = ramp(t, 8.85, 9.25)
  const armDrop = q([
    [0.0, 0], [8.82, 0], [9.18, 0.88], [9.42, 0.72], [9.7, 0.8], [15.0, 0.8],
  ])
  semArm.rotation.z = armDrop
  const isGreen = greenBlend > 0.5
  const sigHex = isGreen ? 0x22ff68 : 0xff2b20
  signalLensMat.color.setHex(sigHex)
  signalLight.color.setHex(sigHex)
  signalLight.intensity = isGreen ? 6300 : 4800

  // Update prop world matrices before computing independent world sockets
  leverBase.updateMatrixWorld(true)
  leverSocket.getWorldPosition(handleWorld)
  catchSocket.getWorldPosition(catchHandleWorld)

  // Nandu root & grounded foot positions (stance feet stay fixed on concrete!)
  const nanduX = q([
    [0.0, -20], [8.8, -20], [9.42, -33], [9.95, -40], [15.0, -40],
  ])
  const nanduFootLX = q([
    [0.0, -30], [8.82, -30], [9.25, -52], [15.0, -52],
  ])
  const nanduFootRX = q([
    [0.0, -10], [4.3, -10], [4.75, -8], [9.22, -8], [9.68, -28], [15.0, -28],
  ])
  const liftL = (t > 8.82 && t < 9.25) ? Math.sin(Math.PI * (t - 8.82) / 0.43) * 10.5 : 0
  const liftR = (t > 4.3 && t < 4.75)
    ? Math.sin(Math.PI * (t - 4.3) / 0.45) * 6.5
    : ((t > 9.22 && t < 9.68) ? Math.sin(Math.PI * (t - 9.22) / 0.46) * 10.5 : 0)

  nandu.root.position.set(nanduX, 0, 4)
  nandu.root.updateMatrixWorld(true)

  // Nandu right-hand grip curl (two real distinct attempts, released mid-stumble!)
  const nanduCurl =
    ramp(t, 1.35, 1.78) -
    0.76 * ramp(t, 3.85, 4.22) +
    0.76 * ramp(t, 4.92, 5.32) -
    ramp(t, 9.32, 9.62)
  const nanduGripping = (t >= 1.78 && t <= 3.85) || (t >= 5.32 && t <= 9.32)

  // Nandu right-hand offset from handle when reaching/letting go
  const nanduReachOff = q([
    [0.0,  [-16, -24,  2]],
    [1.15, [ -5,  -4,  2]],
    [1.78, [  0,   0,  0]],
    [3.85, [  0,   0,  0]],
    [4.35, [ -8,  -8,  3]],
    [4.95, [ -4,  -2,  1]],
    [5.32, [  0,   0,  0]],
    [9.32, [  0,   0,  0]],
    [9.72, [  2,  -8,  8]],
    [10.8, [-10, -18,  4]],
    [15.0, [-12, -26,  2]],
  ])
  const nanduRTargetWorld = handleWorld.clone().add(new T.Vector3(...nanduReachOff))
  // Clamp resting target slightly away from handle after stumble
  const nanduRTargetLocal = t > 9.75
    ? q([
        [9.75,  toActorLocal(nandu, nanduRTargetWorld)],
        [10.7,  [32, 58, 16]],
        [15.0,  [31, 62, 14]],
      ])
    : toActorLocal(nandu, nanduRTargetWorld)

  // Nandu free left hand (counterbalance & shock windmilling)
  const nanduLeftLocal = q([
    [0.0,   [-23, 52, 8]],
    [1.8,   [-28, 60, 10]],
    [2.5,   [-36, 72, 12]],
    [3.6,   [-22, 66, 14]],
    [4.6,   [-24, 56, 10]],
    [5.9,   [-38, 76, 12]],
    [6.66, [-31,58,16]], [7.48,[-40,83,12]],
    [8.8,   [-38, 76, 12]],
    [9.28,  [-42, 102, 12]],
    [9.9,   [-36, 94, 14]],
    [10.9,  [-26, 62, 10]],
    [11.76,[-38,79,12]], [12.5,  [-26, 65, 14]],
    [13.6,[-35,78,14]], [15.0,  [-25, 53, 8]],
  ])

  // Garry left-hand catch grip (quiet release from t = 7.45..9.35)
  const garryCurl = ramp(t, 7.65, 8.05) - ramp(t, 9.05, 9.42)
  const garryGripping = t >= 8.05 && t <= 9.05
  const garryOff = q([
    [0.0,  [ 12, -16, 4]],
    [7.2,  [ 12, -16, 4]],
    [8.05, [  0,   0, 0]],
    [9.05, [  0,   0, 0]],
    [9.65, [ 10, -14, 4]],
    [15.0, [ 10, -16, 4]],
  ])
  const garryLTargetLocal = toActorLocal(garry, catchHandleWorld.clone().add(new T.Vector3(...garryOff)))

  // Garry calm right hand (tiny casual shrug after signal turns green!)
  const garryRightLocal = q([
    [0.0,  [24, 52, 8]],
    [12.9, [24, 52, 8]],
    [13.4, [34, 88, 16]],
    [14.1, [26, 56, 10]],
    [15.0, [24, 52, 8]],
  ])

  // Reset telemetry hooks BEFORE pose (per contract)
  globalThis.__gdV6 = []
  const actorsData = []
  globalThis.__performanceProbe = a => actorsData.push(a)

  const nState = nandu.pose(
    t,
    nanduScore,
    {
      turn: 1,
      lockWeight: true,
      feet: [nanduFootLX - nanduX + 10, nanduFootRX - nanduX - 10],
      lift: [liftL, liftR],
      footAngles: [liftL * 0.02, liftR * 0.02],
      blink: [0.82, 3.9, 6.4, 10.65, 11.95, 14.1].some(b => t >= b && t < b + 0.095),
    },
    {
      R: { ...(nanduGripping?{socket:leverSocket}:{at:nanduRTargetLocal,release:(t-9.32)/.9}), radius:2.45, curl: T.MathUtils.clamp(nanduCurl, 0, 1), roll: leverAngle },
      L: { at: nanduLeftLocal, curl: [0.55, 0.62, 0.72, 0.74, 0.45], roll: -0.45 },
    }
  )

  const gState = garry.pose(
    t,
    garryScore,
    {
      turn: 1,
      lockWeight: true,
      blink: [2.1, 6.2, 10.4, 13.7].some(b => t >= b && t < b + 0.095),
    },
    {
      L: { ...(garryGripping?{socket:catchSocket}:{at:garryLTargetLocal}), radius:3.2, curl: T.MathUtils.clamp(garryCurl, 0, 1), roll: 0 },
      R: { at: garryRightLocal, curl: 0.36, roll: 0.15 },
    }
  )

  // Compute independent world-space grip error during active grip
  nandu.root.updateMatrixWorld(true)
  garry.root.updateMatrixWorld(true)
  const nanduHandWorld = nState.R.center.clone().applyMatrix4(nandu.root.matrixWorld)
  const garryHandWorld = gState.L.center.clone().applyMatrix4(garry.root.matrixWorld)
  const gripMiss = nanduGripping ? Number(nanduHandWorld.distanceTo(handleWorld).toFixed(4)) : null
  const garryGripMiss = garryGripping ? Number(garryHandWorld.distanceTo(catchHandleWorld).toFixed(4)) : null

  // Render through optics pipeline (triggers onAfterRender -> sets proof.drawn)
  fx.sample(scene, camera, 0, focus)
  fx.finish(false)

  // Record trace AFTER render so actorsData[k].drawn is finalized
  trace.push({
    f: i,
    actors: 2,
    v6: globalThis.__gdV6,
    actorsData,
    t: Number(t.toFixed(4)),
    gripMiss,
    garryGripMiss,
    gripping: nanduGripping,
    garryGripping,
    latch,
    leverAngle: Number(leverAngle.toFixed(4)),
    signal: isGreen ? 'green' : 'red',
    feetSlip: Number(Math.max(nState.L.slip, nState.R.slip, gState.L.slip, gState.R.slip).toFixed(4)),
    focus: Number(focus.toFixed(2)),
  })

  return renderer.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]
}
