import * as T from './vendor/three.module.js'
import { locationLight } from './lib/location-light.js'
import { direction } from './lib/direction.js'
import { buildAllSets } from './modules/sets_1996.js'

export const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
export const scene = new T.Scene()
export const camera = new T.PerspectiveCamera(42, 9 / 16, .045, 70)

// Motivated interior/hangar key light preserving readable faces, grounded shadows & material separation
export const grade = locationLight(T, renderer, scene, {
 inside: true,
 sun: [-4.5, 4.8, 3.8],
 power: 3.05,
 exposure: 1.18,
 contrast: 1.05,
 saturation: 1.07,
 aperture: 3.2,
 density: .010
})

export const sets = buildAllSets(T, scene, 1996)

export const SHOTS = [
 // S01: Full unarmed jet cleanly framed inside hangar behind John lifting Pepsi can
 { id: 'S01', world: 'L02_ad_stage',  start: 0,    end: 153,  from: [-.06, 1.32, 4.45, -.12, 1.00, -.55, 47], to: [-.06, 1.28, 4.30, -.12,  .98, -.60, 47], arc: .02 },
 // S02: Clean counter two-shot keeping BOTH John (left) & Manager (right) 100% inside safe frame
 { id: 'S02', world: 'L01_office',    start: 154,  end: 332,  from: [-.02, 1.36, 3.80, -.02, 1.10, -.05, 44], to: [ .00, 1.34, 3.72, -.02, 1.12, -.06, 44], arc: -.02 },
 // S03: John & Manager uncropped across counter as John slides promo brochure
 { id: 'S03', world: 'L01_office',    start: 333,  end: 464,  from: [-.06, 1.36, 3.74, -.04, 1.08, -.02, 44], to: [-.04, 1.32, 3.55, -.02, 1.04,  .00, 44] },
 // S04: John at 1996 apartment desk with glowing CRT TV & catalog 100% uncropped
 { id: 'S04', world: 'L03_room',      start: 465,  end: 656,  from: [ .10, 1.40, 2.74,  .04, 1.02, -.45, 46], to: [ .04, 1.36, 2.66,  .02, 1.00, -.42, 46], arc: .03 },
 // S05: 75 PTS T-shirt -> 175 PTS Sunglasses -> rotating 7,000,000 PTS unarmed jet in hangar (all uncropped)
 { id: 'S05', world: 'L02_ad_stage',  start: 657,  end: 855,  from: [-.04, 1.24, 3.52,  .02,  .76, -.10, 46], to: [ .08, 1.32, 3.92,  .12,  .80, -.90, 46], arc: .04 },
 // S06: John opens & turns catalog page showing $0.10 rule (face & catalog clean)
 { id: 'S06', world: 'L03_room',      start: 856,  end: 1041, from: [-.10, 1.38, 2.18, -.16, 1.02, -.42, 43], to: [-.04, 1.32, 1.98, -.14,  .96, -.36, 41] },
 // S07: Calculator key press + LCD '$700,000' reveal + John wide-eyed realization
 { id: 'S07', world: 'L03_room',      start: 1042, end: 1141, from: [-.04, 1.32, 1.98, -.14,  .96, -.36, 41], to: [-.14, 1.36, 2.16, -.18, 1.08, -.48, 43] },
 // S08: Upper hangar holds full unarmed jet unobstructed; lower apron holds $23M vs $700K cash stacks
 { id: 'S08', world: 'L02_ad_stage',  start: 1142, end: 1222, from: [-.04, 1.28, 3.85,  .06,  .82, -.55, 46], to: [ .04, 1.30, 3.92,  .06,  .82, -.55, 46] },
 // S09: Acquaintance & John at study desk -> John mails envelope into US MAIL slot (all faces/props inside)
 { id: 'S09', world: 'L03_room',      start: 1223, end: 1371, from: [-.16, 1.44, 3.45, -.08, 1.06, -.45, 47], to: [-.02, 1.42, 3.60,  .04, 1.04, -.34, 48], arc: .03 },
 // S10: Corporate counter — real handoff() of $700,008.50 cheque from John to Manager
 { id: 'S10', world: 'L01_office',    start: 1372, end: 1498, from: [-.06, 1.36, 3.74, -.02, 1.10,  .00, 44], to: [ .00, 1.34, 3.66, -.01, 1.10, -.02, 44] },
 // S11: Manager shakes head ("sirf mazaak tha!") and slides rejected cheque back (both actors 100% uncropped)
 { id: 'S11', world: 'L01_office',    start: 1499, end: 1619, from: [ .04, 1.36, 3.70,  .02, 1.10, -.04, 44], to: [ .00, 1.34, 3.60, -.02, 1.08,  .00, 44] },
 // S12: John raises Leonard v. PepsiCo dossier ("Court mein milte hain!") with both actors cleanly framed
 { id: 'S12', world: 'L01_office',    start: 1620, end: 1792, from: [-.04, 1.36, 3.70, -.02, 1.10,  .02, 44], to: [-.06, 1.36, 3.65, -.04, 1.10,  .04, 44] },
 // S13: Federal courtroom wide axis — Judge elevated center, witness box, John left, Pepsi right
 { id: 'S13', world: 'L04_courtroom', start: 1793, end: 1848, from: [ .00, 2.02, 4.65, -.10, 1.34, -1.20, 48], to: [ .00, 1.98, 4.45, -.10, 1.36, -1.25, 48] },
 // S14: Judge bench MCU (other actors cleanly hidden off-cut) acting on court evidence file + crisp verdict
 { id: 'S14', world: 'L04_courtroom', start: 1849, end: 2048, from: [-.04, 2.02, 2.45,  .00, 1.46, -1.60, 44], to: [ .04, 1.98, 2.52,  .00, 1.44, -1.58, 44], arc: .03 },
 // S15: John sets Pepsi can on low studio pedestal, disappointed, watching full unreachable jet in hangar
 { id: 'S15', world: 'L02_ad_stage',  start: 2049, end: 2118, from: [-.04, 1.32, 4.25, -.06,  .98, -.50, 47], to: [-.08, 1.30, 4.10, -.06, 1.00, -.40, 46] },
 // S16: Study desk finale — John closes Leonard v. PepsiCo (1999) dossier beside soda can, captions clear
 { id: 'S16', world: 'L03_room',      start: 2119, end: 2247, from: [-.06, 1.38, 2.35, -.10,  .98, -.42, 44], to: [-.02, 1.40, 2.48, -.06,  .98, -.36, 45] }
]

const WORLD_BY_SHOT = Object.fromEntries(SHOTS.map(s => [s.id, s.world]))
export const stage = direction(T, camera, SHOTS)
export const shotWorld = id => WORLD_BY_SHOT[id]

export function switchWorld(id) {
 for (const [k, g] of Object.entries(sets.worldsMap)) g.visible = k === id
 if (id === 'L02_ad_stage') {
  grade.uniforms.warm.value = .96
  grade.uniforms.exposure.value = 1.24
  grade.key.intensity = 3.25
 } else if (id === 'L03_room') {
  grade.uniforms.warm.value = 1.04
  grade.uniforms.exposure.value = 1.18
  grade.key.intensity = 2.95
 } else if (id === 'L04_courtroom') {
  grade.uniforms.warm.value = .98
  grade.uniforms.exposure.value = 1.17
  grade.key.intensity = 3.00
 } else {
  grade.uniforms.warm.value = 1.01
  grade.uniforms.exposure.value = 1.20
  grade.key.intensity = 3.05
 }
 return sets.blockersByWorld[id] || []
}
