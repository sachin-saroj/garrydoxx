import {pool} from '../lib/street-detail.js'

// Build 3 thematic enclosed 3D world extensions attached to `root` so `probe` & visibility work cleanly.
export function buildCompanionSets(T, w, root, print, laneGroup){
 const {mesh, box, tube, ring, finish, tex, rand} = w
 const group = (x=0,y=0,z=0,p=root) => { const g=new T.Group(); p.add(g); g.position.set(x,y,z); return g }

 const brass = finish(0xf4ae40, 'metal')
 const steel = finish(0xd8e0e6, 'metal')
 const teak = finish(0x7a3e24, 'wood', 2)
 const walnut = finish(0x4c2416, 'wood', 2)
 const creamWall = finish(0xf4e3c3, 'stone', 2)
 const terraWall = finish(0xcf6a46, 'stone', 2)
 const teal = finish(0x0b5f5c, 'plain')
 const deepSlate = finish(0x283244, 'plain')
 const warmCream = finish(0xffefc8, 'plain')
 const burlap = finish(0xb88b52, 'stone', 3)
 const floorTile = finish(0xe2cba4, 'tile', 4)

 // =========================================================================
 // SET 2: CASHDESK (Mohan's Mahogany Cash-Box & Ledger Porch)
 // =========================================================================
 const cashdesk = group(0, 0, 0, root)
 // Tiled porch floor & enclosed teak-and-plaster back wall with bay shutter window
 box(0, -.04, -.2, 10, .08, 10, floorTile, cashdesk)
 box(0, 1.9, -1.65, 7.6, 3.9, .18, creamWall, cashdesk)
 box(-3.1, 1.9, .4, .22, 3.9, 5.2, terraWall, cashdesk)
 box(3.1, 1.9, .4, .22, 3.9, 5.2, terraWall, cashdesk)
 // Wainscoting wooden trim & wall ledges
 box(0, .52, -1.53, 7.4, 1.04, .06, teak, cashdesk)
 box(0, 1.06, -1.5, 7.4, .07, .12, walnut, cashdesk)
 // Recessed teak window on left-back looking to muted street twilight
 box(-1.35, 2.05, -1.55, 1.75, 1.45, .14, deepSlate, cashdesk)
 for(const x of [-2.22, -1.35, -.48]) box(x, 2.05, -1.49, .08, 1.48, .16, walnut, cashdesk)
 for(const y of [1.34, 2.05, 2.76]) box(-1.35, y, -1.49, 1.82, .08, .16, walnut, cashdesk)
 for(let j=0;j<5;j++) box(-2.35, 1.5 + j*.26, -1.42, .35, .04, .18, teal, cashdesk)
 // Wall bookshelves on right-back with bound red/green account ledgers (Bahikhata)
 box(1.2, 2.0, -1.5, 2.1, .06, .34, walnut, cashdesk)
 box(1.2, 2.55, -1.5, 2.1, .06, .34, walnut, cashdesk)
 for(let k=0;k<9;k++){
  const col = [0x9e2124, 0x165e54, 0xd88e28, 0x7b2b2b][k%4]
  box(.36 + k*.21, 2.18, -1.48, .11, .3, .22, col, cashdesk)
  if(k<6) box(.48 + k*.27, 2.74, -1.48, .14, .32, .24, col, cashdesk)
 }
 // Hanging warm brass banker's pendant lamp (exported group for gentle natural sway)
 const lampPivot = group(0, 2.95, .25, cashdesk)
 tube(0, -.30, 0, .012, .012, .60, brass, lampPivot)
 tube(0, -.62, 0, .11, .28, .16, 0x146d51, lampPivot)
 mesh(new T.SphereGeometry(.07, 16, 12), new T.MeshBasicMaterial({color:0xffe49c}), 0, -.70, 0, lampPivot)
 // Hero mahogany ledger counter (table surface y = 0.72, z = 0.12..0.76)
 box(0, .34, .44, 2.0, .68, .54, teak, cashdesk)
 box(0, .70, .44, 2.12, .065, .64, walnut, cashdesk)
 for(const x of [-.92, .92]) for(const z of [.18, .70]) box(x, .34, z, .08, .68, .08, walnut, cashdesk)
 box(0, .66, .75, 2.10, .025, .04, brass, cashdesk)
 // Open decorative Bahikhata red cloth ledger on left edge of counter
 box(-.68, .748, .46, .32, .026, .38, 0x9c1e24, cashdesk)
 box(-.68, .765, .46, .28, .012, .34, warmCream, cashdesk)
 pool(T, w, cashdesk, 0, .003, .44, 2.6, 1.3, .62)

 // =========================================================================
 // SET 3: MANDI (Morning Sabzi Mandi Prep Counter & Hanging Brass Scale)
 // =========================================================================
 const mandi = group(0, 0, 0, root)
 box(0, -.04, -.2, 16, .08, 16, finish(0xc4b08e, 'stone', 5), mandi)
 // Open market timber shed columns & corrugated tin roof overhang
 for(const x of [-2.4, 2.4]) for(const z of [-2.8, -.4]) tube(x, 1.65, z, .085, .1, 3.3, teak, mandi)
 box(0, 3.25, -1.6, 5.6, .12, 3.4, walnut, mandi)
 for(let i=-8;i<=8;i++) box(i*.31, 3.34, -1.5, .28, .06, 3.45, i%2?0xd79b4d:0x895331, mandi)
 // Distant painted market stalls across sunny lane
 for(let i=-2;i<=2;i++){
  if(i===0) continue
  const sg = group(i*2.15, 0, -4.6, mandi)
  box(0, 1.4, 0, 1.85, 2.8, 1.2, i%2?terraWall:0x428b88, sg)
  box(0, 2.25, .75, 1.9, .08, .75, 0xeb9e36, sg).rotation.x = .28
  for(let b=-1;b<=1;b++) box(b*.52, .45, .85, .44, .42, .44, burlap, sg)
 }
 // Wide wooden produce table (counter surface y = 0.72, z = 0.12..0.76)
 box(0, .34, .44, 2.35, .68, .54, teak, mandi)
 box(0, .70, .44, 2.48, .065, .64, 0xa8663a, mandi)
 // Woven cane baskets & fresh real-look ingredients along table front/sides
 function basket(bx, bz, r, fillColor, moundColor, items){
  const bg = group(bx, .735, bz, mandi)
  tube(0, .065, 0, r, r*.76, .13, 0x9b6633, bg)
  ring(0, .13, 0, r, .012, 0x6f431e, bg)
  tube(0, .105, 0, r*.9, r*.85, .04, fillColor, bg)
  for(let i=0;i<items;i++){
   const ang = i*2.399, rr = r*.62*Math.sqrt((i+.4)/items)
   const geo = new T.IcosahedronGeometry(.026 + (i%3)*.006, 1)
   const m = mesh(geo, moundColor[i%moundColor.length], Math.cos(ang)*rr, .13 + (1-rr/r)*.045, Math.sin(ang)*rr, bg)
   m.scale.set(1.15, .82, .95)
  }
  pool(T, w, bg, 0, .003, 0, r*2.3, r*2.3, .45)
 }
 // Left: potatoes & boiled chickpeas (ragda/aloo), Front-left: chopped red onions, Right: crispy puris & green coriander
 basket(-.68, .44, .18, 0x8e5f34, [0xc99c62, 0xb8864b, 0x9c6d38], 16)
 basket(-.42, .54, .14, 0x7a482b, [0xb4495a, 0xd86b7a, 0x9d3748], 14)
 basket(.76, .48, .18, 0x457c2d, [0x4c9e30, 0x6ec342, 0x3a8223], 18)
 // Burlap sack of roasted boondi / suji leaning beside table
 tube(-1.38, .36, .62, .22, .27, .72, burlap, mandi)
 ring(-1.38, .71, .62, .21, .025, 0x7b4c24, mandi)
 pool(T, w, mandi, 0, .003, .46, 3.1, 1.6, .58)

 // =========================================================================
 // SET 4: DUSK_STALL (Evening Festoon-Lit Extension of Street & Bench)
 // Note: We borrow laneGroup OR build warm dusk stall facades + glowing bulbs + bench!
 // =========================================================================
 const dusk = group(0, 0, 0, root)
 // Evening cobblestone road & dark indigo brick shopfronts with warm lit interiors
 box(0, -.05, 0, 26, .1, 26, finish(0x524558, 'stone', 6), dusk)
 for(const side of [-1, 1]){
  for(let i=0;i<4;i++){
   const z = -2.2 - i*3.2
   const bg = group(side*3.15, 0, z, dusk)
   bg.rotation.y = -side*1.38
   box(0, 2.0, -1.0, 3.1, 4.0, 2.0, [0x5d4456, 0x3f4c5e, 0x714746, 0x4b564a][i%4], bg)
   // Warm lit shop window + doorway glow
   box(0, 1.15, .02, 2.3, 1.8, .12, 0x261d2b, bg)
   box(0, 1.15, .05, 2.0, 1.5, .06, new T.MeshBasicMaterial({color:0xffc66f}), bg)
   box(0, 2.35, .12, 2.6, .14, .44, 0x292334, bg)
   for(let k=-6;k<=6;k++) box(k*.19, 2.06, .35, .18, .05, .75, k%2?0xd13834:0xfbe7b9, bg).rotation.x=.26
  }
 }
 // Warm festoon bulb strands draped overhead across dusk lane
 for(let j=0;j<3;j++){
  const z = -1.6 - j*2.8
  for(let i=-7;i<=7;i++){
   const x = i*.36, y = 2.65 + .075*x*x
   tube(x, y+.06, z, .006, .006, .1, 0x1e1824, dusk)
   mesh(new T.SphereGeometry(.045, 10, 8), new T.MeshBasicMaterial({color:0xffe28a}), x, y, z, dusk)
  }
 }
 // Evening wooden chaat cart base (matching Mohan's striped teak cart silhouette)
 box(0, .382, .55, 2.23, .62, .56, teal, dusk)
 box(0, .68, .55, 2.35, .066, .67, teak, dusk)
 for(const z of [.242, .858]){
  for(let i=-4;i<=4;i++){
   box(i*.241, .385, z, .213, .462, .032, 0xbd232d, dusk)
   box(i*.241, .385, z, .175, .416, .035, 0x115052, dusk)
   box(i*.241, .39, z, .106, .106, .042, 0xffba33, dusk).rotation.z=.785
  }
  for(const y of [.16, .61, .684]) box(0, y, z, 2.35, .022, .062, brass, dusk)
 }
 for(const x of [-1.1, 1.1]){
  tube(x, 1.386, .48, .024, .03, 1.48, brass, dusk)
  for(const y of [.82, 1.76, 1.93]) tube(x, y, .48, .042, .042, .08, 0xbd232d, dusk)
 }
 for(let i=-7;i<=7;i++){
  const m = i%2 ? 0xbd232d : 0xffebba, x = .164*i
  box(x, 2.05, .4, .165, .065, 1.26, m, dusk).rotation.x = .13
 }
 // Warm counter brass handis
 for(const s of [-1, 1]) for(let j=0;j<2;j++){
  const x = s*(.68 + .17*j)
  tube(x, .802, .44, .076, .061, .174, brass, dusk)
  ring(x, .886, .44, .077, .007, warmCream, dusk)
  tube(x, .891, .44, .065, .063, .009, j?0x809c22:0x723022, dusk)
 }
 // Gentle rising steam puffs above the two brass chaat handis in dusk_stall
 const steamPuffs = []
 for(const s of [-1, 1]) for(let k=0;k<4;k++){
  const sp = mesh(new T.SphereGeometry(.032, 10, 8), new T.MeshBasicMaterial({color:0xfff6e5, transparent:true, opacity:.28}), s*.74, .95+k*.08, .44, dusk)
  steamPuffs.push({m:sp, x:s*.74, idx:k})
 }
 // Slatted teak bench on right-front for Chirag's stomach-limit comedy shot (wide enough for plate pile + Chirag without clipping)
 const bench = group(.22, 0, 1.44, dusk)
 for(const x of [-.46, .46]) for(const z of [-.14, .14]) box(x, .19, z, .055, .38, .055, walnut, bench)
 for(let k=-1;k<=1;k++) box(0, .395, k*.105, 1.08, .032, .085, teak, bench)
 pool(T, w, bench, 0, .004, 0, 1.22, .52, .55)
 // Side wooden crate on right of cart for deadpan Garry mascot finale (top y = 0.72)
 const crate = group(.52, 0, .95, dusk)
 box(0, .36, 0, .48, .72, .48, teak, crate)
 for(const y of [.08, .36, .64]) box(0, y, 0, .51, .06, .51, walnut, crate)
 pool(T, w, crate, 0, .004, 0, .65, .65, .55)
 pool(T, w, dusk, 0, .003, .55, 3.2, 1.4, .65)

 // Dark cobalt dusk sky sphere toggled during dusk_stall
 const duskSkyMap = tex(256, c => {
  const g = c.createLinearGradient(0, 40, 0, 165)
  g.addColorStop(0, '#0f1833'); g.addColorStop(.55, '#27355d'); g.addColorStop(1, '#c8734b')
  c.fillStyle = g; c.fillRect(0, 0, 256, 256)
 })
 const duskSky = new T.Mesh(new T.SphereGeometry(54, 32, 16), new T.MeshBasicMaterial({side:T.BackSide, map:duskSkyMap, fog:false, depthWrite:false}))
 duskSky.renderOrder = -9; duskSky.visible = false; dusk.add(duskSky)

 return {
  lane: laneGroup,
  cashdesk,
  mandi,
  dusk_stall: dusk,
  duskSky,
  bench,
  crate,
  lampPivot,
  steamPuffs
 }
}
