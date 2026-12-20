import {streetDetail, pool, marketSky} from './lib/street-detail.js'
import * as T from './vendor/three.module.js'
import {workshop} from './lib/world.js'
import {direction} from './lib/direction.js'
import {locationLight} from './lib/location-light.js'
import {buildCompanionSets} from './modules/sets.js'

export const renderer = new T.WebGLRenderer({preserveDrawingBuffer: true})
export const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 9/16, .025, 90)
export const w = workshop(T, scene, 994)
export const {mesh, box, tube, ring, tex, finish, rand, root} = w
export const V = (...a) => new T.Vector3(...a)
export const group = (x=0, y=0, z=0, p=root) => { const g=new T.Group(); p.add(g); g.position.set(x,y,z); return g }
export const grade = locationLight(T, renderer, scene, {aperture: 6.2, density: .03, contrast: 1.033})
marketSky(T, scene, w)
scene.background = new T.Color(0x65c6ff)

const gold = 0xffba33, teal = 0x06605f, red = 0xbd232d, ink = 0x2b2031, cream = 0xffebba
export function print(x, y, z, width, height, paint, p=root, res=1024){
 const map = tex(res, paint)
 const a = mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({map, side:T.DoubleSide, transparent:true}), x, y, z, p)
 a.castShadow = false; return a
}

// Canonical Nagpur chaat bazaar street (isolated in `laneGroup` for multi-set switching)
export const laneGroup = group(0, 0, 0, root)
const brass = finish(0xf8af44, 'metal'), dark = finish(0x814328, 'wood')
const road = tex(1024, c => {
 c.fillStyle = '#72576a'; c.fillRect(0, 0, 1024, 1024)
 for(let j=0;j<16;j++) for(let i=-1;i<8;i++){
  c.fillStyle = ['#c99b79','#ba836b','#c58f74','#c5937a','#d7a17b'][Math.floor(rand()*5)]
  c.beginPath(); c.roundRect(i*128+(j%2)*64, j*64, 125, 61, 6); c.fill()
 }
 for(let i=0;i<48000;i++){ c.fillStyle=rand()<.5?'#ffdfb230':'#38182b21'; c.fillRect(rand()*1024,rand()*1024,rand()*5,rand()*4) }
}, 8)
box(0, -.075, 0, 36, .15, 36, new T.MeshStandardMaterial({map:road}), laneGroup)

function wire(points, r, m, p=laneGroup){
 return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a => V(...a))), 22, r, 6, false), m, 0, 0, 0, p)
}
const flags = [], motors = []
for(const s of [-1, 1]){
 const lane = group(0, 0, s<0?0:1.1, laneGroup); lane.rotation.y = s<0 ? 0 : Math.PI
 for(const side of [-1, 1]) for(let i=0;i<5;i++){
  const h = 3.85 + rand()*2.7, z = -2.7 - i*3.3, g = group(side*(3.02+rand()*.52), 0, z, lane)
  g.rotation.y = -side*1.32
  const wall = finish([0xf39965, 0xffc052, 0x38a9ad, 0xd45046, 0xe6ad87][(i+(side+1))%5], 'stone', 2)
  box(0, h/2, -1.12, 3.35, h, 2.2, wall, g)
  box(0, 1.12, 0, 2.67, 2.24, .09, 0x302137, g)
  for(let j=0;j<4;j++){
   box(0, .37+j*.37, .05, 2.58, .055, .17, dark, g)
   for(let k=0;k<10;k++) box(k*.235-1.1, .51+j*.37, .06, .17, .22, .09, [red,cream,gold,teal][Math.floor(rand()*4)], g)
  }
  for(const x of [-.8, .8]){
   box(x, 3.52, .04, .88, 1.3, .12, cream, g); box(x, 3.52, .12, .74, 1.16, .12, teal, g)
   for(let j=0;j<6;j++) box(x, 3.13+j*.15, .2, .69, .05, .05, 0x164257, g)
  }
  for(const y of [2.83, h]) box(0, y, .12, 3.41, .15, .54, cream, g)
  for(let k=0;k<14;k++) box(k*.227-1.47, 2.11, .38, .23, .065, .86, k%2?cream:side>0?red:teal, g).rotation.x = .31
  box(0, 2.56, .04, 3.17, .47, .08, ink, g)
  print(0, 2.55, .09, 3.05, .39, (c) => {
   c.fillStyle='#ffdc91'; c.font='bold 760px Georgia'; c.textAlign='center'; c.scale(.158, 1)
   c.fillText(['ORANGE MART','MALWA TEA','KIRANA','SWEETS','NAGPUR'][i], 3240, 791, 6230)
  }, g)
 }
 for(let j=0;j<4;j++){
  const z = -2.5 - 3*j
  wire([[-3,3.9,z], [0,2.84,z+.15], [3,3.6,z]], .011, ink, lane)
  for(let i=-8;i<=8;i++){
   const x = i*.32
   const a = mesh(new T.ConeGeometry(.155, .26, 3), [gold,red,teal,cream][(i+j+8)%4], x, 2.72+.101*x*x-.05*x, z+.15-.016*x*x, lane)
   a.rotation.z = Math.PI; flags.push(a)
  }
 }
 const gate = group(0, 0, -13, lane)
 box(0, 2, 0, 3, 4, 1.8, 0xee844a, gate); box(0, 4.1, 0, 3.4, .24, 2, cream, gate)
 for(let j=0;j<3;j++){
  const x = j - 1; box(x, 1.3, .925, .75, 2.5, .15, teal, gate)
  tube(x, 2.53, .93, .38, .38, .15, teal, gate).rotation.x = 1.57
  box(x, 3.47, .93, .61, .49, .15, cream, gate)
 }
 const dome = mesh(new T.SphereGeometry(1.25, 28, 16), brass, 0, 4.14, 0, gate); dome.scale.y = .88
 tube(0, 5.53, 0, .02, .09, .84, gold, gate)
 streetDetail(T, w, lane, {seed: s<0 ? 971 : 932})
 tube(1.58, 1, -5, .12, .2, 2.6, dark, lane)
 const auto = group(-1, 0, -4, lane); motors.push(auto)
 box(0, .52, 0, 1, .59, 1.5, 0x087053, auto); box(0, 1.04, 0, 1, .55, 1.4, 0x153140, auto)
 box(0, 1.36, 0, 1.08, .16, 1.52, gold, auto); box(0, .78, 0, 1.03, .2, 1.55, gold, auto)
 for(const i of [-1, 1]){
  box(i*.46, 1, .72, .056, .71, .06, gold, auto)
  tube(i*.33, .54, .768, .095, .095, .06, cream, auto).rotation.x = 1.57
  for(const a of [-1, 1]) tube(.48*i, .21, a*.47, .21, .21, .1, ink, auto).rotation.z = 1.57
 }
}
// Teak cart inside laneGroup
box(0, .382, .55, 2.23, .62, .56, teal, laneGroup)
export const top = box(0, .68, .55, 2.35, .066, .67, dark, laneGroup)
for(const z of [.242, .858]){
 for(let i=-4;i<=4;i++){
  box(i*.241, .385, z, .213, .462, .032, red, laneGroup)
  box(i*.241, .385, z, .175, .416, .035, 0x115052, laneGroup)
  box(i*.241, .39, z, .106, .106, .042, gold, laneGroup).rotation.z = .785
 }
 for(const y of [.16, .61, .684]) box(0, y, z, 2.35, .022, .062, brass, laneGroup)
}
for(const x of [-1.1, 1.1]){
 tube(x, 1.386, .48, .024, .03, 1.48, brass, laneGroup)
 for(const y of [.82, 1.76, 1.93]) tube(x, y, .48, .042, .042, .08, red, laneGroup)
}
for(let i=-7;i<=7;i++){
 const m = i%2 ? red : cream, x = .164*i
 box(x, 2.05, .4, .165, .065, 1.26, m, laneGroup).rotation.x = .13
 tube(x, 1.938, 1.02, .082, .082, .04, m, laneGroup).rotation.x = 1.57
}
const flowers = []
for(let i=-40;i<=40;i++){
 const x = i*.027
 flowers.push([x, 1.86+.08*Math.cos(5.75*x), .986, .033, .037, .04, i%5?0xff8513:gold])
}
const garlands = w.batch(new T.IcosahedronGeometry(1, 1), flowers)
laneGroup.add(garlands)
for(const side of [-1, 1]) for(let j=0;j<3;j++){
 const x = side*(.66 + .156*j)
 tube(x, .802, .44, .076, .061, .174, brass, laneGroup)
 ring(x, .886, .44, .077, .007, cream, laneGroup)
 tube(x, .891, .44, .065, .063, .009, [0x723022, 0x809c22, 0xc65429][j], laneGroup)
 for(let i=0;i<8;i++) mesh(new T.IcosahedronGeometry(.016, 1), j===1?0x7ec533:gold, x+.047*Math.cos(i), .897, .44+.048*Math.sin(i), laneGroup)
}
pool(T, w, laneGroup, 0, .002, .54, 3.38, 1.38, .8)
pool(T, w, laneGroup, -.057, .715, .378, .42, .39, .86)
for(const side of [-1, 1]){
 for(let i=0;i<4;i++) pool(T, w, laneGroup, side*(.59+.117*i), .714, .674, .2, .3, .79)
 for(const x of [-.1, .1]) pool(T, w, laneGroup, side*.355+x, .002, 1.12, .28, .36)
}

export const sets = buildCompanionSets(T, w, root, print, laneGroup)

export function shotWorld(shot){
 if(['pay_cash','lockbox','maths_plate','maths_calendar','prepaid_model'].includes(shot)) return 'cashdesk'
 if(shot === 'mandi_cost') return 'mandi'
 if(['stomach_limit','friends_pay','garry_cta'].includes(shot)) return 'dusk_stall'
 return 'lane'
}

export function switchWorld(worldId){
 sets.lane.visible = worldId === 'lane'
 sets.cashdesk.visible = worldId === 'cashdesk'
 sets.mandi.visible = worldId === 'mandi'
 sets.dusk_stall.visible = worldId === 'dusk_stall'
 sets.duskSky.visible = worldId === 'dusk_stall'
 if(worldId === 'cashdesk'){
  grade.key.intensity = 3.25; grade.key.color.setHex(0xffd79c); grade.fill.intensity = 1.68
  grade.rim.intensity = 1.10; grade.uniforms.warm.value = 1.06; grade.uniforms.aperture.value = 3.2
  scene.fog.color.setHex(0xe8cfa9); scene.fog.density = .012; scene.background.setHex(0xdcb889)
 }else if(worldId === 'mandi'){
  grade.key.intensity = 3.85; grade.key.color.setHex(0xffe7ba); grade.fill.intensity = 1.72
  grade.rim.intensity = 1.25; grade.uniforms.warm.value = 1.02; grade.uniforms.aperture.value = 4.6
  scene.fog.color.setHex(0xfce3c0); scene.fog.density = .018; scene.background.setHex(0x88d4ff)
 }else if(worldId === 'dusk_stall'){
  grade.key.intensity = 3.10; grade.key.color.setHex(0xffcf88); grade.fill.intensity = 1.52
  grade.rim.intensity = 1.55; grade.uniforms.warm.value = 1.06; grade.uniforms.aperture.value = 4.8
  scene.fog.color.setHex(0x364066); scene.fog.density = .022; scene.background.setHex(0x273154)
 }else{
  grade.key.intensity = 3.68; grade.key.color.setHex(0xffe1ae); grade.fill.intensity = 1.68
  grade.rim.intensity = 1.35; grade.uniforms.warm.value = 1.00; grade.uniforms.aperture.value = 6.0
  scene.fog.color.setHex(0xffe3cb); scene.fog.density = .022; scene.background.setHex(0x65c6ff)
 }
}

export function animate(t){
 flags.forEach((a, i) => a.rotation.x = .29*Math.sin(3.1*t + i*.48))
 motors.forEach((a, i) => { a.position.z = -10.5 + (t*1.27 + i*2)%5.16; a.position.x = -1.05 - .42*Math.sin(t*.85 + i) })
 if(sets.lampPivot) sets.lampPivot.rotation.z = .045*Math.sin(t*1.6)
 if(sets.steamPuffs) sets.steamPuffs.forEach(({m, x, idx}) => {
  const u = (t*.7 + idx*.25)%1
  m.position.set(x + .018*Math.sin(t*3+idx), .91 + u*.28, .44)
  m.scale.setScalar(.7 + .8*u)
 })
}

export const shots = [
 ['disbelief', 0, 79, [.14,1.26,4.28, 0,1.04,1.35, 56], [0,1.18,3.72, 0,1.04,1.35, 55], .04],
 ['prepaid_turn', 80, 197, [.20,1.26,2.85, -.04,1.03,.25, 50], [-.06,1.18,2.28, -.04,1.03,.25, 46], .04],
 ['pay_cash', 198, 277, [.26,1.26,2.82, .06,.94,.28, 53], [0,1.15,2.38, .06,.94,.28, 48], -.04],
 ['lockbox', 278, 419, [.12,1.26,3.30, 0,.98,.10, 54], [-.04,1.18,2.88, 0,.98,.10, 51], .04],
 ['reels_phone', 420, 488, [-.04,1.26,3.72, 0,1.02,.65, 55], [.04,1.21,3.38, 0,1.02,.65, 53], -.02],
 ['news_mic', 489, 562, [-.08,1.25,3.75, 0,1.04,.48, 55], [.04,1.19,3.40, 0,1.04,.48, 52], .03],
 ['maths_plate', 563, 657, [.24,1.24,2.85, .05,.94,.22, 53], [.05,1.15,2.60, .05,.94,.22, 51], -.02],
 ['maths_calendar', 658, 759, [-.16,1.22,2.85, -.08,.96,.22, 52], [-.02,1.12,2.45, -.08,.96,.22, 48], .03],
 ['stomach_limit', 760, 886, [-.04,1.24,4.20, .02,.90,1.20, 56], [.02,1.16,3.85, .02,.90,1.20, 54], -.02],
 ['mandi_cost', 887, 1044, [.16,1.28,3.25, -.02,.98,.20, 54], [-.04,1.16,2.82, -.02,.98,.20, 50], .04],
 ['friends_pay', 1045, 1234, [-.08,1.28,4.15, 0,1.02,1.15, 56], [.04,1.20,3.78, 0,1.02,1.15, 54], -.03],
 ['prepaid_model', 1235, 1432, [.18,1.22,2.82, -.06,.96,.20, 52], [-.06,1.12,2.40, -.06,.96,.20, 48], .03],
 ['garry_cta', 1433, 1613, [-.04,1.24,4.35, .04,.98,.85, 56], [.04,1.18,3.95, .04,.98,.85, 54], .03]
].map(([id, start, end, from, to, arc]) => ({id, start, end, from, to, arc}))

export const stage = direction(T, camera, shots)
