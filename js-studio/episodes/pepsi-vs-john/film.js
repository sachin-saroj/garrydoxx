import * as T from './vendor/three.module.js'
import { renderer, scene, camera, stage, grade, sets, shotWorld, switchWorld } from './market.js'
import { c, createGrip, createActor3D, challengeOffset } from './cast.js'
import { probe } from './lib/clearance.js'
import { reaction } from './lib/gesture.js'
import { performanceTrace, gripPhase, handoff } from './lib/performance.js'
import { ROSTER_BASE, fabricFor, portraitFor } from './modules/cast_portraits.js'
import { buildProps } from './modules/props_1996.js'
import { SPEECH_FRAMES, CAPTIONS, VIS_NAMES } from './modules/audio_sync.js'

const ink = 0x241828
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (f, a, b) => { const u = clamp((f - a) / Math.max(1, b - a)); return u * u * (3 - 2 * u) }

const styleOf = role => ({ fabric: fabricFor(role), portrait: portraitFor(role) })
const john = createActor3D(T, scene, ROSTER_BASE.JOHN, styleOf('JOHN'))
const manager = createActor3D(T, scene, ROSTER_BASE.MANAGER, styleOf('MANAGER'))
const judge = createActor3D(T, scene, ROSTER_BASE.JUDGE, styleOf('JUDGE'))
const acq = createActor3D(T, scene, ROSTER_BASE.ACQ, styleOf('ACQ'))

const P = buildProps(T, scene)

// Dedicated verified 3D IK contact rigs (all handles unit world scale 1,1,1)
const gripJohnCan      = createGrip(T, scene, { side:  1, radius: .031, sleeve: 0x547b53, handColor: ink, profile: 'round' })
const gripMgrCan       = createGrip(T, scene, { side: -1, radius: .031, sleeve: 0x404560, handColor: ink, profile: 'round' })
const gripJohnBro      = createGrip(T, scene, { side:  1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const gripJohnPage     = createGrip(T, scene, { side: -1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const gripJohnChq      = createGrip(T, scene, { side:  1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const gripJohnChqGive  = createGrip(T, scene, { side:  1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const gripMgrChqRecv   = createGrip(T, scene, { side: -1, sleeve: 0x404560, handColor: ink, profile: 'pinch' })
const gripMgrRet       = createGrip(T, scene, { side: -1, sleeve: 0x404560, handColor: ink, profile: 'pinch' })
const gripJohnDos      = createGrip(T, scene, { side:  1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const gripJohnCalc     = createGrip(T, scene, { side:  1, radius: .012, sleeve: 0x547b53, handColor: ink, profile: 'round' })
const gripJudgeFile    = createGrip(T, scene, { side: -1, sleeve: 0x1b2131, handColor: ink, profile: 'pinch' })
const gripJohnCanEnd   = createGrip(T, scene, { side:  1, radius: .031, sleeve: 0x547b53, handColor: ink, profile: 'round' })
const gripJohnFold     = createGrip(T, scene, { side: -1, sleeve: 0x547b53, handColor: ink, profile: 'pinch' })
const allGrips = [
 gripJohnCan, gripMgrCan, gripJohnBro, gripJohnPage, gripJohnChq,
 gripJohnChqGive, gripMgrChqRecv, gripMgrRet, gripJohnDos, gripJohnCalc, gripJudgeFile, gripJohnCanEnd, gripJohnFold
]

function drawOverlay(f, shot) {
 if (f <= 153 || shot === 'S10' || shot === 'S13') {
  c.save()
  c.font = 'bold 14px Arial'
  c.fillStyle = 'rgba(15, 23, 42, 0.78)'
  c.beginPath(); c.roundRect(120, 36, 300, 28, 8); c.fill()
  c.fillStyle = '#e2e8f0'; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText('DRAMATIZED REENACTMENT • 1996 CASE', 270, 50)
  c.restore()
 }
 const cue = CAPTIONS.find(([a, b]) => f >= a && f <= b)
 if (!cue) return
 c.save()
 c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
 c.font = '900 34px "Arial Black", Arial'
 c.strokeStyle = '#12151f'; c.lineWidth = 9
 const numHighlight = /\b(75|175|70|10|23|7|1996)\b/.test(cue[2])
 c.fillStyle = numHighlight ? '#ffe066' : '#fffdf7'
 // Always keep captions cleanly in bottom safe area clear of desktop & shelves (S16 moved down)
 const yPos = (shot === 'S06' || shot === 'S07') ? 164 : 782
 c.strokeText(cue[2], 270, yPos); c.fillText(cue[2], 270, yPos)
 c.restore()
}

export function draw(f, challenge = 0) {
 const t = f / 30
 const shot = stage.frame(f)
 const worldId = shotWorld(shot)
 const blockers = switchWorld(worldId)
 const width = renderer.domElement.width
 const height = renderer.domElement.height

 // Reset per-frame visibilities cleanly
 john.root.visible = manager.root.visible = judge.root.visible = acq.root.visible = false
 for (const g of allGrips) g.arm.visible = false
 for (const k of ['canGroup', 'brochureGroup', 'catalogGroup', 'chequeGroup', 'pointsStrip', 'envGroup', 'calcGroup', 'stylusGroup', 'dossierGroup', 'courtFileGroup', 'verdictCard']) {
  P[k].visible = false
 }
 sets.pShirt.visible = sets.pGlasses.visible = sets.cmpGroup.visible = sets.canPedestal.visible = sets.jetSign.visible = sets.studioJet.visible = false
 sets.studioJet.position.set(.20, 0, -1.82); sets.studioJet.rotation.set(0, -.78, 0)

 const [spkCode, talkAmt, visIdx] = SPEECH_FRAMES[Math.min(f, SPEECH_FRAMES.length - 1)]
 const viseme = VIS_NAMES[visIdx]

 let jPose = { expr: 'calm', hideArms: [false, false], talk: spkCode === 1 ? talkAmt : 0, viseme }
 let mPose = { expr: 'calm', hideArms: [false, false], talk: spkCode === 2 ? talkAmt : 0, viseme }
 let jGPose = null, uPose = null

 const contacts = []
 const solveGrip = (rig, id, socket, shoulder, phase, pole = V(0, -1, 0), origin = V()) => {
  if (!phase.active) return
  rig.arm.visible = true
  const off = phase.contact ? challengeOffset(T, socket, camera, challenge, width, origin) : V()
  const hit = rig.solve({ shoulder, socket, pole, close: phase.close, offset: off, origin })
  if (phase.contact) contacts.push(rig.evidence(id, hit, camera, width, height))
 }

 // Active story prop dictionary for performanceTrace
 const activeProps = {}

 if (worldId === 'L02_ad_stage') {
  if (shot === 'S01') {
   sets.studioJet.visible = true; sets.jetSign.visible = true
   john.root.visible = true; john.root.position.set(-.46, 0, 1.24)
   P.canGroup.visible = true
   // John visibly lifts soda can into frame beside hangar jet for scale comparison
   const lift = ease(f, 12, 74) - .45 * ease(f, 92, 134)
   P.canGroup.position.set(-.26 + .05 * lift, .88 + .20 * lift, 1.40)
   P.canGroup.rotation.set(.08 * lift, .35 + .45 * lift, 0)
   const lookJet = ease(f, 12, 72) - ease(f, 95, 135)
   jPose = { ...jPose, expr: f < 85 ? 'curious' : 'confident', hideArms: [false, f <= 145], twist: .24 - .34 * lookJet, look: [.45 * lookJet, .25 * lookJet], headTilt: .08 * lookJet }
   activeProps.can = P.canGroup; activeProps.jet = sets.studioJet; activeProps.jet_sign = sets.jetSign
  } else if (shot === 'S05') {
   // Turntable studio showcase: 75 Shirt -> 175 Sunglasses -> full rotating unarmed 7M Jet
   sets.studioJet.visible = true; sets.jetSign.visible = true
   const uTurn = (f - 657) / 198
   sets.studioJet.rotation.y = -.78 + .52 * uTurn
   sets.pShirt.visible = f >= 657 && f < 792
   sets.pGlasses.visible = f >= 712 && f < 792
   const s1 = ease(f, 657, 685) * (1 - ease(f, 770, 792))
   const s2 = ease(f, 712, 740) * (1 - ease(f, 770, 792))
   sets.pShirt.scale.setScalar(.05 + .95 * s1)
   sets.pGlasses.scale.setScalar(.05 + .95 * s2)
   activeProps.jet = sets.studioJet; activeProps.jet_sign = sets.jetSign
   if (sets.pShirt.visible) activeProps.shirt = sets.pShirt
   if (sets.pGlasses.visible) activeProps.glasses = sets.pGlasses
  } else if (shot === 'S08') {
   // Upper hangar displays unobstructed unarmed jet; lower foreground valuation plinths & cash slide cleanly into view
   sets.studioJet.visible = true; sets.studioJet.position.set(.05, .38, -1.85); sets.studioJet.rotation.y = -.72
   sets.cmpGroup.visible = true
   const pop = ease(f, 1142, 1212)
   sets.cmpGroup.position.set(0, -.04 + .04 * pop, .16 * (1 - pop))
   sets.cmpGroup.children[0].scale.y = .30 + .70 * pop
   sets.cmpGroup.children[0].position.y = .24 * (.30 + .70 * pop)
   sets.cmpGroup.children[2].scale.y = .30 + .70 * pop
   sets.cmpGroup.children[2].position.y = .045 * (.30 + .70 * pop)
   activeProps.jet = sets.studioJet; activeProps.compare = sets.cmpGroup
  } else if (shot === 'S15') {
   // Disappointed John sets soda can onto low pedestal while full unreachable jet shines behind
   sets.studioJet.visible = true; sets.jetSign.visible = true
   sets.canPedestal.visible = true
   john.root.visible = true; john.root.position.set(-.42, 0, 1.18)
   const lower = ease(f, 2060, 2100)
   P.canGroup.visible = true
   P.canGroup.position.set(-.22 + .04 * lower, .96 - .275 * lower, 1.32 - .08 * lower)
   P.canGroup.rotation.set(0, .3 - .2 * lower, 0)
   jPose = { ...jPose, expr: 'disappointed', hideArms: [false, f >= 2050 && f <= 2114], twist: .26 - .16 * lower, look: [.35, -.14], headTilt: -.09 * lower }
   activeProps.can = P.canGroup; activeProps.jet = sets.studioJet; activeProps.jet_sign = sets.jetSign
  }
 } else if (worldId === 'L01_office') {
  john.root.visible = true; manager.root.visible = true
  john.root.position.set(-.36, 0, .56)
  manager.root.position.set(.34, 0, -.56)
  P.canGroup.visible = true; P.canGroup.position.set(.20, .86, -.18); P.canGroup.rotation.set(0, 0, 0)

  const reactMgr = reaction(f, 170, -1, 1)
  jPose = { ...jPose, twist: .38, look: [.65, .05] }
  mPose = { ...mPose, twist: -.42 + reactMgr.tilt, look: [-.72 + reactMgr.gaze * .3, -.05] }
  activeProps.can = P.canGroup

  if (shot === 'S02') {
   // Manager recoils, gestures & lifts Pepsi can ("cold drink bechte hain!"), lowers back cleanly
   const lift = ease(f, 192, 228) - ease(f, 245, 263)
   P.canGroup.position.set(.20 - .05 * ease(f, 200, 235), .86 + .10 * lift, -.18 + .05 * lift)
   manager.root.position.set(.34 + .04 * ease(f, 160, 220) - .07 * ease(f, 248, 328), 0, -.56 + .04 * ease(f, 265, 328))
   mPose.expr = f < 200 ? 'calm' : f < 305 ? 'shocked' : 'annoyed'
   mPose.hideArms = [f >= 174 && f <= 275, false]
   mPose.twist = -.42 + reactMgr.tilt + .26 * Math.sin(clamp((f - 255) / 65) * Math.PI)
   mPose.headTilt = f >= 200 ? .09 * Math.sin((f - 200) * .08) : 0
   jPose.expr = f < 305 ? 'curious' : 'smug'
  } else if (shot === 'S03') {
   // John slides brochure forward cleanly onto counter blotter
   P.brochureGroup.visible = true
   const slide = ease(f, 358, 422), nudge = ease(f, 424, 462)
   P.brochureGroup.position.set(-.14 + .16 * slide + .03 * nudge, .90 - .092 * slide, .26 - .14 * slide - .03 * nudge)
   P.brochureGroup.rotation.set(-1.35 * slide, .22 - .12 * nudge, 0)
   jPose.expr = 'smug'; jPose.hideArms = [false, f >= 342 && f <= 435]
   mPose.expr = 'curious'; mPose.look = [-.8, -.25]
   activeProps.brochure = P.brochureGroup
  } else if (shot === 'S10') {
   // REAL ownership handoff() of $700,008.50 cheque across reception counter from John -> Manager
   john.root.position.z = .42; manager.root.position.z = -.44
   P.chequeGroup.visible = true; P.pointsStrip.visible = true
   P.pointsStrip.position.set(-.16, .805, .14); P.pointsStrip.rotation.set(-Math.PI / 2, 0, -.1)
   P.chequeGroup.rotation.set(-1.18, 0, 0)
   handoff(P.chequeGroup, V(-.18, .86, .18), V(0, .89, 0), V(.18, .86, -.16), f, [1396, 1424, 1432, 1468])
   jPose.expr = 'confident'; jPose.hideArms = [false, f >= 1384 && f <= 1445]
   mPose.expr = f < 1432 ? 'curious' : 'nervous'; mPose.hideArms = [f >= 1410 && f <= 1482, false]
   activeProps.cheque = P.chequeGroup; activeProps.points = P.pointsStrip
  } else if (shot === 'S11') {
   // Manager shakes head ("Woh toh sirf mazaak tha!") and leans forward pushing cheque back across counter (1556..1602!)
   P.chequeGroup.visible = true
   const pushBack = ease(f, 1556, 1602)
   P.chequeGroup.position.set(.18 - .18 * pushBack, .806, -.16 + .18 * pushBack)
   P.chequeGroup.rotation.set(-Math.PI / 2, 0, .15 - .28 * pushBack)
   const recoil = ease(f, 1500, 1550), leanPush = ease(f, 1556, 1612)
   manager.root.position.set(.34 - .03 * leanPush, 0, -.44 - .05 * recoil + .08 * leanPush)
   mPose.expr = 'nervous'; mPose.sweat = .8; mPose.hideArms = [f >= 1542 && f <= 1614, false]
   mPose.twist = -.42 + .24 * Math.sin(clamp((f - 1510) / 80) * Math.PI * 1.5)
   jPose.expr = 'annoyed'
   activeProps.cheque = P.chequeGroup
  } else if (shot === 'S12') {
   // John lifts Leonard v. PepsiCo dossier ("Court mein milte hain!") with clear body & dossier travel
   P.dossierGroup.visible = true
   const prep = ease(f, 1622, 1705), lift = ease(f, 1722, 1778)
   john.root.position.set(-.36 - .07 * ease(f, 1710, 1790), 0, .56 + .06 * prep)
   P.dossierGroup.position.set(-.10, .86 + .09 * lift, .26)
   P.dossierGroup.rotation.set(-.35, .25 + .12 * lift, 0)
   jPose.expr = 'angry'; jPose.hideArms = [false, f >= 1715 && f <= 1790]
   jPose.twist = .38 - .25 * ease(f, 1660, 1770)
   mPose.expr = 'nervous'; mPose.sweat = .5
   activeProps.dossier = P.dossierGroup
  }
 } else if (worldId === 'L03_room') {
  john.root.visible = true
  john.root.position.set(-.36, 0, -.68)
  jPose = { ...jPose, twist: .15, look: [.15, -.35] }

  if (shot === 'S04') {
   P.canGroup.visible = true; P.canGroup.position.set(.26, .83, -.10)
   P.catalogGroup.visible = true; P.catalogGroup.position.set(-.14, .78, -.22); P.catalogGroup.rotation.set(-Math.PI / 2, 0, 0)
   P.pointsStrip.visible = true; P.pointsStrip.position.set(.12, .78, -.06); P.pointsStrip.rotation.set(-Math.PI / 2, 0, .2)
   const scanTV = ease(f, 468, 558) - .85 * ease(f, 562, 654)
   john.root.position.set(-.36 + .07 * scanTV, 0, -.68 + .035 * scanTV)
   jPose.expr = 'curious'; jPose.twist = .28 * scanTV; jPose.look = [.65, -.15]
   activeProps.can = P.canGroup; activeProps.catalog = P.catalogGroup; activeProps.crt = sets.crtGroup
  } else if (shot === 'S06') {
   P.catalogGroup.visible = true; P.catalogGroup.position.set(-.18, .78, -.24); P.catalogGroup.rotation.set(-Math.PI / 2, 0, 0)
   const turnPage = ease(f, 882, 956)
   P.pagePivot.rotation.y = -Math.PI * .92 * turnPage
   const lean = ease(f, 858, 945), leanBack = ease(f, 952, 1038)
   john.root.position.set(-.36 + .06 * lean - .04 * leanBack, 0, -.68 + .035 * lean - .035 * leanBack)
   jPose.expr = 'focused'; jPose.hideArms = [false, f >= 864 && f <= 968]
   jPose.look = [0, -.55]
   activeProps.catalog = P.catalogGroup; activeProps.page = P.pagePivot
  } else if (shot === 'S07') {
   // Physical calculator '=' key depression synced with dynamic LCD switch '$700,000' -> wide-eyed reaction
   P.catalogGroup.visible = true; P.catalogGroup.position.set(-.24, .78, -.28); P.catalogGroup.rotation.set(-Math.PI / 2, 0, 0)
   P.pagePivot.rotation.y = -Math.PI * .985
   P.calcGroup.visible = true; P.calcGroup.position.set(-.02, .795, -.32); P.calcGroup.rotation.set(-1.12, 0, -.14)
   const keyPress = Math.max(0, Math.sin(Math.PI * clamp((f - 1064) / 24)))
   P.calcKeys[15].position.z = .014 - .005 * keyPress
   P.calcScreenMat.map = f >= 1076 ? P.calcScreenTexPost : P.calcScreenTexPre
   P.calcScreenMat.needsUpdate = true
   // Pen/stylus taps directly onto orange '=' keycap at peak contact f=1076
   P.stylusGroup.visible = true
   const kw = P.calcKeys[15].getWorldPosition(V())
   P.stylusGroup.position.set(kw.x + .012, kw.y + .068 - .016 * keyPress, kw.z + .022)
   P.stylusGroup.rotation.set(.25, 0, -.18)
   const gasp = ease(f, 1080, 1132)
   john.root.position.set(-.36, 0, -.68 - .03 * gasp)
   jPose.expr = f >= 1076 ? 'shocked' : 'focused'; jPose.headTilt = -.09 * gasp; jPose.look = [0, -.25 + .22 * gasp]
   jPose.hideArms = [false, f >= 1054 && f <= 1096]
   activeProps.calc = P.calcGroup; activeProps.catalog = P.catalogGroup; activeProps.stylus = P.stylusGroup
  } else if (shot === 'S09') {
   // Acquaintance cleanly inside frame (-0.54) while John prepares cheque -> inserts in hollow envelope -> drops in US MAIL
   acq.root.visible = true
   acq.root.position.set(-.50, 0, -.68)
   uPose = { expr: 'calm', twist: .35, look: [.75, -.25], headTilt: -.08 * ease(f, 1235, 1270) }
   P.chequeGroup.visible = true; P.envGroup.visible = true; P.pointsStrip.visible = true
   P.pointsStrip.position.set(-.02, .78, -.08); P.pointsStrip.rotation.set(-Math.PI / 2, 0, 0)
   const walkDrop = ease(f, 1305, 1364)
   const prepChq = ease(f, 1225, 1268)
   const insertEnv = ease(f, 1270, 1308)
   john.root.position.set(-.08 + .56 * walkDrop, 0, -.66)
   P.chequeGroup.position.set(john.root.position.x + .14 + .05 * prepChq, .96 - .03 * insertEnv - .03 * walkDrop, john.root.position.z + .27)
   P.chequeGroup.rotation.set(-.25, -.3, 0)
   P.envGroup.position.set(john.root.position.x + .19, .90 - .03 * walkDrop, john.root.position.z + .262)
   P.envGroup.rotation.set(-.25, -.3, 0)
   P.envFlapPivot.rotation.x = .9 * ease(f, 1320, 1350)
   jPose.expr = 'focused'; jPose.hideArms = [false, f >= 1255 && f <= 1364]
   activeProps.cheque = P.chequeGroup; activeProps.envelope = P.envGroup
  } else if (shot === 'S16') {
   P.canGroup.visible = true; P.canGroup.position.set(.26, .83, -.12)
   P.dossierGroup.visible = true; P.dossierGroup.position.set(-.14, .78, -.22); P.dossierGroup.rotation.set(-Math.PI / 2, 0, 0)
   const closeFold = ease(f, 2154, 2202)
   P.dosPivot.rotation.y = -Math.PI * .78 * (1 - closeFold)
   jPose.expr = 'thoughtful'; jPose.hideArms = [false, f >= 2140 && f <= 2215]; jPose.look = [0, -.45]
   activeProps.dossier = P.dossierGroup; activeProps.dossier_cover = P.dossierSocket; activeProps.can = P.canGroup
  }
 } else if (worldId === 'L04_courtroom') {
  judge.root.visible = true
  judge.root.position.set(0, .54, -2.02)
  jGPose = { expr: 'focused', look: [0, -.25], headTilt: -.05 * ease(f, 1860, 1940), talk: 0 }

  if (shot === 'S13') {
   john.root.visible = manager.root.visible = acq.root.visible = true
   john.root.position.set(-.44, 0, -.58)
   manager.root.position.set(.44, 0, -.58)
   acq.root.position.set(-1.08, .24, -1.14) // witness standing cleanly inside hollow platform bay
   const enterStep = ease(f, 1793, 1845)
   john.root.position.z = -.44 - .16 * enterStep
   manager.root.position.z = -.44 - .16 * enterStep
   jPose = { ...jPose, expr: 'disappointed', twist: .25, look: [.35, .15], talk: 0 }
   mPose = { ...mPose, expr: 'nervous', twist: -.25, look: [-.35, .15], talk: 0 }
   uPose = { expr: 'focused', twist: .45, look: [.6, .05], talk: 0 }
  } else if (shot === 'S14') {
   // Judge acts directly on physical evidence dossier on elevated bench + crisp unclipped ruling plaque
   P.courtFileGroup.visible = true; P.verdictCard.visible = true
   const openFile = ease(f, 1888, 1945)
   P.courtFileGroup.position.set(.02, 1.48, -1.64)
   P.courtFileGroup.rotation.set(-Math.PI / 2, 0, .06)
   P.cfPivot.rotation.y = -Math.PI * .78 * openFile
   P.verdictCard.position.set(0, 1.15, -1.16)
   const reveal = ease(f, 1920, 1975)
   P.verdictCard.scale.setScalar(.75 + .25 * reveal)
   const benchNod = ease(f, 1852, 1938) - .95 * ease(f, 1950, 2044)
   judge.root.position.set(-.02 + .045 * benchNod, .54, -2.04)
   jGPose = { expr: 'focused', look: [0, -.25], twist: .14 * Math.sin(clamp((f - 1860) / 140) * Math.PI), headTilt: -.08 * benchNod, hideArms: [f >= 1872 && f <= 1962, false], talk: 0 }
   activeProps.court_file = P.courtFileGroup; activeProps.verdict = P.verdictCard
  }
 }

 // Evaluate actor world transforms cleanly BEFORE IK and performanceTrace
 const aJohn  = john.root.visible ? john.update(t, jPose, camera) : null
 const aMgr   = manager.root.visible ? manager.update(t, mPose, camera) : null
 const aJudge = judge.root.visible ? judge.update(t, jGPose, camera) : null
 const aAcq   = acq.root.visible ? acq.update(t, uPose, camera) : null

 // Execute IK using lib/performance.js gripPhase(f, [approach, lock, last, release])
 if (aJohn && shot === 'S01') solveGrip(gripJohnCan, 'john_can', P.canSocket, aJohn.shoulders[1], gripPhase(f, [0, 0, 134, 145]))
 if (aMgr && shot === 'S02')  solveGrip(gripMgrCan, 'manager_can', P.canSocket, aMgr.shoulders[0], gripPhase(f, [174, 186, 263, 275]))
 if (aJohn && shot === 'S03') solveGrip(gripJohnBro, 'john_brochure', P.brochureSocket, aJohn.shoulders[1], gripPhase(f, [342, 355, 423, 435]), V(0, -1, 0), V(-.046, 0, 0))
 if (aJohn && shot === 'S06') solveGrip(gripJohnPage, 'john_page', P.pageSocket, aJohn.shoulders[1], gripPhase(f, [864, 878, 956, 968]), V(0, -1, 0), V(.052, 0, 0))
 if (aJohn && shot === 'S07') solveGrip(gripJohnCalc, 'john_calc', P.stylusSocket, aJohn.shoulders[1], gripPhase(f, [1054, 1064, 1088, 1096]), V(0, 1, 0))
 if (aJohn && shot === 'S09') solveGrip(gripJohnChq, 'john_cheque', P.chequeSocket, aJohn.shoulders[1], gripPhase(f, [1255, 1268, 1352, 1364]), V(0, -1, 0), V(-.055, 0, 0))
 if (aJohn && aMgr && shot === 'S10') {
  solveGrip(gripJohnChqGive, 'john_cheque_give', P.chequeSocket, aJohn.shoulders[1], gripPhase(f, [1384, 1396, 1432, 1445]), V(0, -1, 0), V(-.055, 0, 0))
  solveGrip(gripMgrChqRecv, 'manager_cheque_recv', P.chequeSocket, aMgr.shoulders[0], gripPhase(f, [1410, 1424, 1468, 1482]), V(0, -1, 0), V(.055, 0, 0))
 }
 if (aMgr && shot === 'S11')  solveGrip(gripMgrRet, 'manager_return', P.chequeSocket, aMgr.shoulders[0], gripPhase(f, [1542, 1556, 1602, 1614]), V(0, -1, 0), V(.055, 0, 0))
 if (aJohn && shot === 'S12') solveGrip(gripJohnDos, 'john_dossier', P.dossierSocket, aJohn.shoulders[1], gripPhase(f, [1715, 1728, 1778, 1790]), V(0, -1, 0), V(-.055, 0, 0))
 if (aJudge && shot === 'S14') solveGrip(gripJudgeFile, 'judge_file', P.courtFileSocket, aJudge.shoulders[0], gripPhase(f, [1872, 1888, 1945, 1962]), V(0, -1, 0), V(.068, 0, 0))
 if (aJohn && shot === 'S15') solveGrip(gripJohnCanEnd, 'john_can_end', P.canSocket, aJohn.shoulders[1], gripPhase(f, [2050, 2060, 2100, 2114]))
 if (aJohn && shot === 'S16') solveGrip(gripJohnFold, 'john_folder', P.dossierSocket, aJohn.shoulders[1], gripPhase(f, [2140, 2154, 2202, 2215]), V(0, -1, 0), V(.055, 0, 0))

 // Track ALL active visible actors & hero props in BOTH targets and performanceTrace (zero dropped faces!)
 const activePoses = {}
 const targets = []
 if (aJohn)  { activePoses.john = aJohn;     targets.push({ id: 'john', point: aJohn.head, radius: .18, kind: 'face' }) }
 if (aMgr)   { activePoses.manager = aMgr;   targets.push({ id: 'manager', point: aMgr.head, radius: .18, kind: 'face' }) }
 if (aJudge) { activePoses.judge = aJudge;   targets.push({ id: 'judge', point: aJudge.head, radius: .18, kind: 'face' }) }
 if (aAcq)   { activePoses.acq = aAcq;       targets.push({ id: 'acq', point: aAcq.head, radius: .18, kind: 'face' }) }
 const smallRadius = { stylus: .05, can: .07, points: .07, page: .09, calc: .10, brochure: .12, cheque: .12, envelope: .12, dossier: .13, dossier_cover: .12, court_file: .13, catalog: .14, crt: .18, shirt: .18, glasses: .18, compare: .20, verdict: .20, jet_sign: .18, jet: .22 }
 for (const [k, node] of Object.entries(activeProps)) {
  const wp = node.getWorldPosition(V())
  targets.push({ id: k, point: k === 'jet' ? wp.clone().add(V(0, .45, 0)) : wp, radius: smallRadius[k] || .16, kind: 'object' })
 }

 scene.updateMatrixWorld(true)
 const regions = stage.inspect(targets, blockers)
 const perf = performanceTrace(T, camera, activePoses, activeProps)

 const boxes = []
 if (john.root.visible) boxes.push(new T.Box3(V(-.14, .02, -.12), V(.14, 1.48, .12)).translate(john.root.position))
 if (manager.root.visible) boxes.push(new T.Box3(V(-.16, .02, -.13), V(.16, 1.45, .13)).translate(manager.root.position))
 if (judge.root.visible) boxes.push(new T.Box3(V(-.16, .02, -.13), V(.16, 1.48, .13)).translate(judge.root.position))
 if (acq.root.visible) boxes.push(new T.Box3(V(-.15, .02, -.12), V(.15, 1.46, .12)).translate(acq.root.position))

 const visibleSet = new Set(blockers)
 const clearance = probe(T, scene, camera, boxes, m => visibleSet.has(m))

 const focusPoint = aJudge ? aJudge.head
  : (shot === 'S05' ? V(0, .85, -.5) : shot === 'S08' ? V(0, .85, -.4) : aJohn ? aJohn.head : V(0, 1, 0))
 const world = { id: worldId, ...grade.render(camera, focusPoint) }

 c.drawImage(renderer.domElement, 0, 0, 540, 960)
 drawOverlay(f, shot)

 const out = { f, shot, regions, performance: perf, world, ...clearance, contacts }
 if (contacts.length) out.contactErrorPx = Math.max(...contacts.map(v => v.px))
 return out
}
