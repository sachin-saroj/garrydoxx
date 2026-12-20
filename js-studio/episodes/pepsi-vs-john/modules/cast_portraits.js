// Bespoke 1996 3D garment fabrics & phoneme-driven illustrated head portraits for Pepsi vs. John.
const INK = '#211929'
const limit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = x => (x = limit(x), x * x * (3 - 2 * x))

export const ROSTER_BASE = {
 JOHN: 'GD48',
 MANAGER: 'GD15',
 JUDGE: 'GD20',
 ACQ: 'GD46'
}

export function fabricFor(role) {
 return (c) => {
  if (role === 'JOHN') {
   c.fillStyle = '#1b6d72'
   c.fillRect(0, 0, 1024, 512)
   // Inner off-white t-shirt V-placket centered at Z+ seam (x=512)
   c.fillStyle = '#f3efe3'
   c.beginPath(); c.moveTo(474, 42); c.lineTo(550, 42); c.lineTo(536, 445); c.lineTo(488, 445); c.closePath(); c.fill()
   c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(474, 42, 76, 405)
   // Jacket collar fold + pocket seam lines
   c.fillStyle = '#134d52'
   c.fillRect(0, 452, 1024, 14)
   c.fillRect(0, 36, 1024, 12)
   c.strokeStyle = '#ffffff44'; c.lineWidth = 3
   c.strokeRect(365, 250, 74, 88); c.strokeRect(585, 250, 74, 88)
  } else if (role === 'MANAGER') {
   c.fillStyle = '#292f3b'
   c.fillRect(0, 0, 1024, 512)
   // Crisp white dress shirt + royal blue 1996 tie
   c.fillStyle = '#f7f8fc'
   c.beginPath(); c.moveTo(445, 36); c.lineTo(579, 36); c.lineTo(512, 235); c.closePath(); c.fill()
   c.fillStyle = '#1e58a6'
   c.beginPath(); c.moveTo(497, 52); c.lineTo(527, 52); c.lineTo(534, 295); c.lineTo(512, 326); c.lineTo(490, 295); c.closePath(); c.fill()
   c.strokeStyle = '#151820'; c.lineWidth = 4
   c.beginPath(); c.moveTo(445, 36); c.lineTo(512, 235); c.lineTo(579, 36); c.stroke()
   c.fillStyle = '#1c2029'; c.fillRect(0, 454, 1024, 12)
  } else if (role === 'JUDGE') {
   c.fillStyle = '#181a22'
   c.fillRect(0, 0, 1024, 512)
   // Vertical judicial robe pleats + white neck tabs
   c.strokeStyle = '#2f3342'; c.lineWidth = 4
   for (let x = 220; x <= 800; x += 64) {
    c.beginPath(); c.moveTo(x, 60); c.lineTo(x, 470); c.stroke()
   }
   c.fillStyle = '#f5f6f9'
   c.fillRect(486, 42, 22, 118); c.fillRect(516, 42, 22, 118)
   c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(486, 42, 22, 118); c.strokeRect(516, 42, 22, 118)
  } else {
   c.fillStyle = '#756a4f'
   c.fillRect(0, 0, 1024, 512)
   c.fillStyle = '#e8e2d2'
   c.beginPath(); c.moveTo(466, 38); c.lineTo(558, 38); c.lineTo(512, 180); c.closePath(); c.fill()
   c.fillStyle = '#5c523b'; c.fillRect(0, 452, 1024, 12)
  }
 }
}

const FACE_EXPR = {
 calm:        { brow: 0,    tip: 0,    open: .86, mw: 5.2, smile: 1.0, gape: 0 },
 curious:     { brow: -2.2, tip: -.35, open: 1.04, mw: 4.0, smile: .2,  gape: 1.0 },
 smug:        { brow: .8,   tip: -.55, open: .68, mw: 6.2, smile: 2.0, gape: 0 },
 confident:   { brow: -1.0, tip: -.25, open: .92, mw: 5.8, smile: 1.6, gape: 0 },
 shocked:     { brow: -4.2, tip: -.7,  open: 1.32, mw: 4.8, smile: 0,   gape: 4.6 },
 nervous:     { brow: -1.6, tip: 1.5,  open: 1.05, mw: 6.0, smile: -1.6, gape: 1.8 },
 annoyed:     { brow: 1.6,  tip: 1.9,  open: .74, mw: 5.4, smile: -2.2, gape: 0.4 },
 angry:       { brow: 2.2,  tip: 2.6,  open: .88, mw: 6.2, smile: -2.5, gape: 1.5 },
 disappointed:{ brow: .8,   tip: 1.4,  open: .62, mw: 5.2, smile: -2.4, gape: 0 },
 thoughtful:  { brow: .4,   tip: .45,  open: .78, mw: 4.4, smile: -.6, gape: 0 },
 focused:     { brow: 1.4,  tip: 1.0,  open: .78, mw: 4.6, smile: 0,   gape: 0 }
}

function drawMouth(c, mw, smile, gape, talk, viseme, mood) {
 const t = limit(talk, 0, 1.2)
 if (t < 0.08 && gape < 0.5) {
  c.beginPath()
  c.moveTo(-mw, 11.2)
  c.quadraticCurveTo(0, 11.6 + smile * 1.55, mw, 10.7)
  c.strokeStyle = INK; c.lineWidth = 1.65; c.stroke()
  return
 }
 let w = mw, h = Math.max(gape, t * 5.2)
 if (viseme === 'ROUND_O') { w = Math.max(2.9, mw * .56); h = Math.max(h, 3.2 + t * 2.2) }
 else if (viseme === 'OPEN_WIDE') { w = mw * 1.08; h = Math.max(h, 3.8 + t * 2.8) }
 else if (viseme === 'SPREAD_EI') { w = mw * 1.18; h = Math.max(1.8, h * .65) }
 else if (viseme === 'CLOSED_BMP') { w = mw * .95; h = .7 }
 else if (viseme === 'DENTAL_FV') { w = mw * .92; h = 1.7 }

 if (h <= 0.9) {
  c.beginPath(); c.moveTo(-w, 11.4); c.lineTo(w, 11.4)
  c.strokeStyle = INK; c.lineWidth = 1.9; c.stroke()
  return
 }
 c.fillStyle = INK
 c.beginPath(); c.ellipse(0, 12.2, w, h * .76 + .9, 0, 0, Math.PI * 2); c.fill()
 if (smile >= 0 || mood === 'angry' || viseme === 'SPREAD_EI') {
  c.fillStyle = '#fffdf8'
  c.beginPath(); c.roundRect(-w * .74, 10.0, w * 1.48, Math.min(2.6, h * .7 + .6), 1); c.fill()
 }
 if (h > 3.2) {
  c.fillStyle = '#ec7073'
  c.beginPath(); c.ellipse(0, 14.3, w * .45, 1.4, 0, 0, Math.PI * 2); c.fill()
 }
}

export function portraitFor(role) {
 return (c, p, t, v, view) => {
  const turn = v.turn ?? (view < 0 ? -1 : 1)
  const yaw = limit(v.yaw ?? Math.min(1, Math.abs(view) / 1.55))
  const edge = smooth((yaw - .45) / .5)
  const exprKey = v.expr && FACE_EXPR[v.expr] ? v.expr : 'calm'
  const spec = FACE_EXPR[exprKey]
  const gaze = Array.isArray(v.look) ? v.look : [v.look || 0, 0]
  const blinkPhase = ((t * p.tempo + (role === 'JOHN' ? 0.3 : role === 'MANAGER' ? 1.4 : 2.2)) % 3.6)
  const blink = v.blink ?? Math.max(0, 1 - Math.abs(blinkPhase - 1.65) / .085)

  c.save()
  c.scale(.86, .86)
  c.rotate((v.headTilt || 0))
  c.scale(turn, 1)

  const hair = role === 'JUDGE' ? '#b8bac2' : role === 'MANAGER' ? '#49454c' : role === 'ACQ' ? '#362c2b' : '#523222'
  // Subtle neck stub connecting head cleanly to garment collar
  c.fillStyle = '#e7cbb4'; c.strokeStyle = INK; c.lineWidth = 1.6
  c.beginPath(); c.roundRect(-5.5, 20, 11, 13, 3); c.fill(); c.stroke()

  // Warm stylized cartoon skin gradient (avoid sterile paper-white sticker look)
  const grad = c.createRadialGradient(-7, -9, 1, 0, 0, 27)
  grad.addColorStop(0, '#fff7ed'); grad.addColorStop(.72, '#f9e6d4'); grad.addColorStop(1, '#dfc0aa')
  c.fillStyle = grad; c.strokeStyle = INK; c.lineWidth = 1.95
  c.beginPath()
  if (role === 'MANAGER') c.moveTo(-25, 1), c.bezierCurveTo(-25, -31, 25, -31, 25, 1), c.quadraticCurveTo(25, 25, 0, 24), c.quadraticCurveTo(-25, 25, -25, 1)
  else c.ellipse(0, 0, role === 'JOHN' ? 24.4 : 25.2, 25.8, 0, 0, Math.PI * 2)
  c.fill(); c.stroke()

  // Distinct hair silhouettes (never cloned hoods)
  c.fillStyle = hair; c.strokeStyle = INK; c.lineWidth = 1.4
  if (role === 'JOHN') {
   c.beginPath(); c.moveTo(-24, 1); c.quadraticCurveTo(-29, -23, -8, -26); c.quadraticCurveTo(10, -33, 24, -14)
   c.lineTo(25, -2); c.quadraticCurveTo(14, -13, -1, -18); c.quadraticCurveTo(-9, -11, -21, -9); c.closePath()
   c.fill(); c.stroke()
  } else if (role === 'MANAGER') {
   c.beginPath(); c.moveTo(-24, -2); c.quadraticCurveTo(-26, -27, 0, -28); c.quadraticCurveTo(25, -27, 24, -2)
   c.quadraticCurveTo(12, -16, -24, -12); c.closePath(); c.fill(); c.stroke()
  } else if (role === 'JUDGE') {
   for (const d of [-1, 1]) { c.beginPath(); c.ellipse(23.5 * d, -4, 3.6, 11.5, d * .12, 0, Math.PI * 2); c.fill(); c.stroke() }
   c.beginPath(); c.moveTo(-21, -14); c.quadraticCurveTo(0, -26, 21, -14); c.quadraticCurveTo(0, -18, -21, -14); c.fill()
  } else {
   c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(-25, -25, 0, -27); c.quadraticCurveTo(25, -25, 24, 0)
   c.quadraticCurveTo(10, -14, -24, -10); c.closePath(); c.fill(); c.stroke()
  }

  // Outer ear only on silhouette edge / turned views (never inside cheek!)
  if (yaw > 0.30) {
   c.save(); c.globalAlpha = smooth((yaw - .30) * 2.5)
   const ear = -24.5 + 9 * yaw
   c.fillStyle = '#efd2bc'; c.strokeStyle = INK; c.lineWidth = 1.2
   c.beginPath(); c.ellipse(ear, 3.0, 3.4, 4.6, 0, 0, Math.PI * 2); c.fill(); c.stroke()
   c.globalAlpha = smooth((yaw - .30) * 2.5) * edge
   c.fillStyle = '#f8e4d2'
   c.beginPath(); c.moveTo(23.5, -3); c.quadraticCurveTo(28, 1, 23.5, 5); c.fill(); c.stroke()
   c.restore()
  }

  // Facial features group shifted by yaw & gaze
  const offset = (1 - yaw) * (2 + gaze[0] * 1.8) + yaw * 16.5
  c.save(); c.translate(offset, 0)
  for (const d of [-1, 1]) {
   const vis = d > 0 ? 1 - smooth((yaw - .45) / .30) : 1
   if (vis < .01) continue
   const x = d * (8.1 - 3.1 * yaw), y = 1.0
   const gx = x + gaze[0] * 1.35, gy = y + gaze[1] * 1.55
   c.save(); c.translate(x, 0); c.scale(vis * (1 - .11 * yaw), 1); c.translate(-x, 0)
   const vOpen = spec.open * (1 - blink)
   if (vOpen < .21) {
    c.beginPath(); c.moveTo(x - 3, 1); c.quadraticCurveTo(x, 2, x + 3, 1); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke()
   } else {
    if (vOpen > 1.15) {
     c.fillStyle = '#fffdf8'; c.strokeStyle = INK; c.lineWidth = 1.05
     c.beginPath(); c.ellipse(x, y, 4.3, 4.6, 0, 0, Math.PI * 2); c.fill(); c.stroke()
    }
    c.fillStyle = INK
    c.beginPath(); c.ellipse(gx, gy, 1.95, Math.min(3.3, vOpen * 3.0), 0, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#fffdf8'
    c.beginPath(); c.arc(gx + .45, gy - .45, .45, 0, Math.PI * 2); c.fill()
   }
   // Expressive eyebrows
   const h = -6.2 + spec.brow
   c.fillStyle = INK
   c.beginPath()
   c.moveTo(x - 4.3, h + spec.tip * d)
   c.quadraticCurveTo(x, h - 2.9, x + 4.3, h - spec.tip * d)
   c.quadraticCurveTo(x, h + 1.0, x - 4.3, h + spec.tip * d)
   c.fill()

   // Rectangular glasses on Manager only (wide non-overlapping frames)
   if (role === 'MANAGER') {
    c.strokeStyle = '#252630'; c.lineWidth = 1.25; c.fillStyle = '#c5e8f722'
    c.beginPath(); c.roundRect(x - 5.4, y - 4.2, 10.6, 8.0, 1.5); c.fill(); c.stroke()
    if (yaw < .65 && d === -1) { c.beginPath(); c.moveTo(-2.7, -1); c.lineTo(2.7, -1); c.stroke() }
   }
   c.restore()
  }

  // Mouth (phoneme-aware + strictly closed during silence/narrator)
  c.scale(1 - .48 * yaw, 1)
  drawMouth(c, spec.mw, spec.smile, spec.gape, v.talk || 0, v.viseme || 'MID_CONSONANT', exprKey)
  if (v.sweat) {
   c.fillStyle = '#6ad5fb'; c.strokeStyle = INK; c.lineWidth = .6
   c.beginPath(); c.ellipse(-16.5, -2 + v.sweat * 6, 1.8, 3.1, 0, 0, Math.PI * 2); c.fill(); c.stroke()
  }
  c.restore()
  c.restore()
 }
}
