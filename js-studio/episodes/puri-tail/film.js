import {reaction} from './lib/gesture.js'
import * as T from './vendor/three.module.js'
import {renderer,scene,camera,stage,grade,group,mesh,box,tube,ring,tex,finish,root,V,animate,print,rand,sets,shotWorld,switchWorld,laneGroup} from './market.js'
import {actor} from './lib/bazaar-cast.js'
import {probe} from './lib/clearance.js'
import {act,c,createGrip,challengeOffset} from './cast.js'
import {createActor3D} from './lib/volume.js'
import {buildTailProps} from './modules/props.js'

const chef=actor(T,scene,'Mohan'),chirag=actor(T,scene,'Chirag'),asha=actor(T,scene,'Asha'),anu=actor(T,scene,'Anu')
const crowd=['GD06','GD03','GD48','GD13'].map((id,i)=>({id,i,person:createActor3D(T,scene,id)}))

const P=buildTailProps(T, {mesh,box,tube,ring,tex,finish,rand}, root, print, sets)
const ink=0x24192a

// Canonical IK grips matching cylindrical round sockets (>= 90mm height, exact radius)
const gripPass = createGrip(T,scene,{side:-1,radius:.014,sleeve:0xd87730,handColor:ink}) // Mohan arm[1]
const gripCash = createGrip(T,scene,{side:1,radius:.016,sleeve:0xd87730,handColor:ink})  // Mohan arm[0]
const gripPhone= createGrip(T,scene,{side:1,radius:.013,sleeve:0x1966a4,handColor:ink})  // Chirag arm[0]
const gripMic  = createGrip(T,scene,{side:1,radius:.014,sleeve:0x7e2e49,handColor:ink})  // Anu arm[0]
const gripServe= createGrip(T,scene,{side:-1,radius:.015,sleeve:0xd87730,handColor:ink}) // Mohan arm[1]
const gripScale= createGrip(T,scene,{side:1,radius:.015,sleeve:0xd87730,handColor:ink})  // Mohan arm[0]
const gripFlash= createGrip(T,scene,{side:1,radius:.014,sleeve:0x1966a4,handColor:ink})  // Chirag arm[0]
const gripPrep = createGrip(T,scene,{side:-1,radius:.014,sleeve:0xd87730,handColor:ink}) // Mohan arm[1]
const gripCta  = createGrip(T,scene,{side:-1,radius:.015,sleeve:0xd87730,handColor:ink}) // Mohan arm[1]
const allGrips=[gripPass,gripCash,gripPhone,gripMic,gripServe,gripScale,gripFlash,gripPrep,gripCta]

// Captions synced strictly to 1.0x native audio timestamps (`words.json` offset -10.800s)
const captions=[
 [0,18,'Sabko laga'],[20,38,'bhaiya ka'],[39,60,'dimaag'],[61,79,'ghoom gaya!'],
 [80,96,'Par yeh'],[97,125,'pagalpan nahi'],[134,154,'prepaid'],[155,190,'business hai!'],
 [198,229,'Pehle paisa'],[230,248,'baad mein'],[249,277,'pani puri!'],
 [278,317,'Thele wale ko'],[323,347,'₹99,000 cash'],[349,388,'haatho-haath'],[394,419,'bina byaaj'],
 [420,450,'Board dekh kar'],[466,494,'news aur reels'],[497,518,'ne muft ki'],[519,560,'publicity de di!'],
 [563,593,'Ab maths dekho'],[595,617,'maan lo roz'],[618,655,'₹30 ki plate'],
 [658,676,'tab bhi'],[677,708,'₹99,000 wasool'],[710,758,'9 saal lagenge'],
 [760,805,'Unlimited ki'],[806,842,'ek hi limit'],[850,886,'insaan ka pet'],
 [887,918,'Plate ₹30 ki'],[920,960,'banane mein'],[961,996,'aadhi bhi nahi'],[998,1043,'risk bahut kam'],
 [1045,1088,'Pass wala'],[1090,1135,'dosto ko laata'],[1156,1194,'jo poore'],[1195,1233,'paise dete hain'],
 [1235,1282,'Vendor kehta'],[1290,1358,'inflation se bachna'],[1362,1400,'Business model:'],[1401,1431,'PREPAID!'],
 [1433,1468,'Tum ₹99,000 mein'],[1469,1533,'lifetime loge?'],[1536,1569,'Haan ya Nahi'],[1574,1610,'comment karo!']
]

function caption(f){
 const cue=captions.find(([a,b])=>f>=a&&f<=b)
 if(!cue)return
 c.save();c.textAlign='center';c.lineJoin='round';c.font='900 40px Arial Black, Arial';c.strokeStyle='#190e1a';c.lineWidth=10;c.fillStyle='#fffcee'
 const yPos=(f>=563&&f<=759)||(f>=1235&&f<=1432)?150:770
 c.strokeText(cue[2],270,yPos);c.fillText(cue[2],270,yPos);c.restore()
}

export function draw(f,challenge=0){
 const t=f/30,shot=stage.frame(f),worldId=shotWorld(shot)
 switchWorld(worldId)
 const b=(i,j)=>{const x=Math.min(1,Math.max(0,(f-i)/(j-i)));return x*x*(3-2*x)}
 animate(t)

 // Visibility of main cast & hero props per shot
 for(const g of allGrips)g.arm.visible=false
 P.passTap.visible=shot==='prepaid_turn'
 P.phone.visible=shot==='reels_phone'
 P.mic.visible=shot==='news_mic'
 P.cashBox.visible=shot==='pay_cash'||shot==='lockbox'||shot==='prepaid_model'
 P.cashBundle.visible=shot==='pay_cash'||shot==='lockbox'
 P.samplePlate.visible=shot==='pay_cash'||shot==='maths_plate'
 P.coin.visible=shot==='maths_plate'
 P.placardUpfront.visible=shot==='pay_cash'||shot==='lockbox'||shot==='maths_plate'||shot==='prepaid_model'
 P.calendar.visible=shot==='maths_calendar'
 P.prepaidSign.visible=shot==='prepaid_model'
 P.servePaddle.visible=shot==='stomach_limit'||shot==='garry_cta'
 P.scale.visible=shot==='mandi_cost'
 P.passFlash.visible=shot==='friends_pay'
 P.payNote.visible=shot==='friends_pay'
 P.tokens.visible=shot==='garry_cta'
 P.garryCard.visible=shot==='garry_cta'
 sets.bench.visible=shot==='stomach_limit'
 sets.crate.visible=shot==='garry_cta'
 for(const p of P.plateStack)p.visible=shot==='stomach_limit'

 // Placard updates cleanly between upfront cash / maths / inflation tags
 if(shot==='pay_cash'||shot==='lockbox') P.updatePlacard('₹99,000 CASH','BINA BYAAJ • UPFRONT')
 else if(shot==='maths_plate') P.updatePlacard('₹30 / PLATE','₹99,000 ÷ ₹30 = 3,300 DAYS')
 else if(shot==='prepaid_model'){
  const step=f<1295?0:f<1340?1:2
  P.updatePlacard(['2024: ₹20','2026: ₹30','2029: ₹40?'][step],'INFLATION HEDGE • PREPAID')
 }

 // Actor defaults
 chef.root.visible=false;chirag.root.visible=false;asha.root.visible=false;anu.root.visible=false
 for(const p of crowd)p.person.root.visible=false

 // Common active actor placeholders
 let aChef=null,aChirag=null,aAsha=null,aAnu=null

 // -------------------------------------------------------------------------
 // SHOT-BY-SHOT ACTING & STAGING
 // -------------------------------------------------------------------------
 if(shot==='disbelief'){
  chirag.root.visible=asha.root.visible=true
  chirag.root.position.set(-.29,0,1.35);chirag.root.rotation.y=.22+.12*Math.sin(t*3)
  asha.root.position.set(.29,0,1.38);asha.root.rotation.y=-.26-.1*Math.sin(t*2.6)
  const rec=reaction(f,3,1,1.15),echo=reaction(f,16,-1,1.05),wave=Math.sin(t*6)
  aChirag=chirag.update(t,{expr:f<42?'shock':'sus',face:.18+.35*b(10,48),look:[.6*rec.gaze+.3*b(20,50),-.15],roll:rec.roll+.28*wave,tilt:.07*wave,headTilt:-.11+.18*b(15,58),bend:.14*b(5,28),pelvisShift:rec.hip,r:[34,-76+16*wave],l:[-32,-70-16*wave]},camera)
  aAsha=asha.update(t,{expr:f<32?'sus':'shock',face:-.22-.3*b(18,58),look:[-.65*echo.gaze,.15],roll:echo.roll-.24*Math.sin(t*5.2),tilt:-.06*b(10,40),headTilt:.11-.14*b(25,65),bend:.09*b(12,45),pelvisShift:echo.hip,l:[-32,-68-18*b(15,50)],r:[30,-62+14*Math.sin(t*4.5)]},camera)
  for(const cr of crowd){
   cr.person.root.visible=true
   const dir=cr.i%2?1:-1,walk=t*.9+cr.i*2.1
   const xTravel=(act(cr.id,'Walk',walk+10).x-act(cr.id,'Walk',10).x)*.01
   cr.person.root.position.set(dir*(1.05-(walk*.42+xTravel)%2.1),0,-2.0-(cr.i%3)*1.0)
   cr.person.root.rotation.y=dir>0?Math.PI:0
   cr.person.update(walk+10,{action:'Walk',look:[dir,.2],tilt:.03*Math.sin(walk*3)},camera)
  }
 }
 else if(shot==='prepaid_turn'){
  chef.root.visible=true
  chef.root.position.set(0,0,.08);chef.root.rotation.y=0
  const lean=b(84,128),rise=b(130,185),sway=Math.sin(t*3.2)
  aChef=chef.update(t,{hideArms:[false,true],expr:f<125?'focus':'joy',face:-.12+.24*lean,look:[.2*sway,.2-.3*lean],tilt:.06*lean+.03*sway,headTilt:.09-.13*rise,bend:.12*lean,pelvisShift:-1+2*rise,l:[-28,-54-22*lean+8*sway],r:[22,-50],blink:f>=112&&f<=115},camera)
  P.passTap.position.set(-.05+.04*lean,.91+.04*rise+.015*sway,.42)
  P.passTap.rotation.set(-.10,.14-.16*lean,-.05+.05*rise)
 }
 else if(shot==='pay_cash'){
  chef.root.visible=true
  chef.root.position.set(-.18,0,-.06);chef.root.rotation.y=.12
  const slide=b(200,242),nod=b(245,275),bob=Math.sin(t*4)
  aChef=chef.update(t,{hideArms:[true,false],expr:f<240?'focus':'joy',face:.15-.14*nod,look:[.3-.3*slide,-.2],tilt:.05*slide+.03*bob,headTilt:-.08*nod,bend:.13*slide,r:[26,-52-20*nod+8*bob],l:[-26,-50],blink:f>=228&&f<=231},camera)
  P.cashBundle.position.set(.10-.14*slide,.88+.04*(slide*(1-slide)*4)+.03*slide,.34)
  P.cashBundle.rotation.set(.06,.22-.16*slide,-.08*slide)
  P.lockboxLid.rotation.x=-.65
  P.samplePlate.position.set(.36,.735,.48+.05*(1-b(242,272)))
 }
 else if(shot==='lockbox'){
  chef.root.visible=asha.root.visible=true
  chef.root.position.set(-.28,0,-.06);chef.root.rotation.y=.14
  asha.root.position.set(.28,0,-.05);asha.root.rotation.y=-.32
  const put=b(282,338),shut=b(346,388),pat=b(388,415),echo=reaction(f,335,-1,1.0)
  aChef=chef.update(t,{hideArms:[true,false],expr:f<355?'focus':'joy',face:.10+.12*pat,look:[.2-.2*pat,-.2],tilt:.04*Math.sin(t*3.5),bend:.12*(1-shut)+.06*pat,headTilt:-.06*shut+.05*pat,r:[24,-50-16*shut+12*pat],l:[-24,-50],blink:f>=370&&f<=373},camera)
  aAsha=asha.update(t,{expr:f<338?'focus':f<375?'shock':'joy',face:-.26+.18*pat,look:[-.55+.4*echo.gaze,.1],roll:echo.roll,tilt:-.04*pat,bend:.09*shut,headTilt:.09*shut,pelvisShift:echo.hip,l:[-26,-50-12*pat],r:[26,-52-24*shut]},camera)
  P.cashBundle.position.set(-.04-.26*put,.94-.06*put+.07*shut,.34)
  P.cashBundle.rotation.set(0,.15*(1-put),0)
  P.lockboxLid.rotation.x=-.65*(1-shut)
 }
 else if(shot==='reels_phone'){
  chirag.root.visible=chef.root.visible=true
  chirag.root.position.set(-.22,0,1.24);chirag.root.rotation.y=Math.PI+.25
  chef.root.position.set(.42,0,.08);chef.root.rotation.y=-.22
  const zoom=b(424,475)
  aChirag=chirag.update(t,{hideArms:[true,false],expr:'focus',face:.18,look:[.25,.15],bend:.06,headTilt:-.04*zoom,r:[22,-50],l:[-24,-50],blink:f>=450&&f<=453},camera)
  aChef=chef.update(t,{expr:'joy',face:-.10,look:[-.15,0],tilt:.04*Math.sin(f*.1),r:[24,-54-16*zoom],l:[-24,-52],blink:f>=468&&f<=471},camera)
  // Phone extended out left/front (-0.45, z=1.20) so LIVE REEL screen & phone_cam grip clear left safe margin
  P.phone.position.set(-.45,1.02+.02*zoom,1.20)
  P.phone.rotation.set(-.05,.18,0)
 }
 else if(shot==='news_mic'){
  chef.root.visible=anu.root.visible=true
  chef.root.position.set(-.34,0,.08);chef.root.rotation.y=.18
  anu.root.position.set(.30,0,1.04);anu.root.rotation.y=-2.45
  const ask=b(494,545),rec=reaction(f,502,1,.85)
  aAnu=anu.update(t,{hideArms:[true,false],expr:f<530?'focus':'joy',face:-.22,look:[-.45,-.1],tilt:.05*ask,bend:.08*ask,headTilt:.06*ask,r:[22,-50],l:[-24,-50],blink:f>=520&&f<=523},camera)
  aChef=chef.update(t,{expr:'joy',face:.24,look:[.45,.1*rec.gaze],roll:rec.roll,bend:.05,headTilt:.08*ask,pelvisShift:rec.hip,l:[-26,-52-18*ask],r:[24,-52]},camera)
  P.mic.position.set(.10+.02*ask,.94+.02*Math.sin(f*.12),.72)
  P.mic.rotation.set(.18,.28,-.12)
 }
 else if(shot==='maths_plate'){
  chef.root.visible=true
  chef.root.position.set(-.22,0,-.06);chef.root.rotation.y=.14
  const point=b(578,635),dropCoin=b(625,650)
  aChef=chef.update(t,{expr:'focus',face:.14,look:[.3,-.35],bend:.11*point,headTilt:-.06*point,r:[26,-54-20*point],l:[-26,-50],blink:f>=605&&f<=608},camera)
  P.samplePlate.position.set(.36,.735,.44)
  P.coin.position.set(.46,.745+.09*(1-dropCoin)*(dropCoin>0?1:0),.56)
  P.lockboxLid.rotation.x=0
 }
 else if(shot==='maths_calendar'){
  asha.root.visible=true
  asha.root.position.set(-.34,0,-.05);asha.root.rotation.y=.22
  const flipU=b(672,738),rec=reaction(f,718,-1,1.1)
  const yr=Math.min(2035, 2026 + Math.floor(flipU*9.2))
  P.setCalendarYear(yr)
  // Curl single page flip per year change
  const sub=(flipU*9)%1
  P.flipPivot.rotation.x=flipU>=.98 ? -Math.PI*.96 : -sub*Math.PI*.92
  P.flipPivot.visible=flipU<.99
  aAsha=asha.update(t,{expr:f<715?'focus':'shock',face:.24,look:[.45+.3*rec.gaze,-.15],roll:rec.roll,tilt:-.05*rec.gaze,bend:.10*b(665,705),headTilt:.10*rec.gaze,pelvisShift:rec.hip,r:[28,-54-22*b(715,745)],l:[-24,-50],blink:f>=690&&f<=693},camera)
 }
 else if(shot==='stomach_limit'){
  chef.root.visible=chirag.root.visible=true
  chef.root.position.set(-.42,0,1.04);chef.root.rotation.y=.42
  chirag.root.position.set(.44,0,1.44);chirag.root.rotation.y=-.58
  const full=b(795,860),leanBack=b(818,868)
  const platesShown=Math.min(5, 1 + Math.floor(b(760,828)*4.5))
  P.plateStack.forEach((p,idx)=>{p.visible=idx<platesShown})
  // Chirag lowers onto right side of bench (plates sit cleanly to his left with zero waist overlap)
  aChirag=chirag.update(t,{expr:f<808?'joy':f<845?'sus':'focus',face:-.24,look:[-.45,.15-.3*leanBack],tilt:-.09*leanBack,bend:-.08-.12*leanBack,headTilt:.12*leanBack,pelvisShift:-24,r:[18,-42+14*leanBack],l:[-28,-54-24*full],blink:f>=848&&f<=855},camera)
  aChef=chef.update(t,{hideArms:[false,true],expr:f<835?'joy':'sus',face:.28,look:[.5,-.1],bend:.12,headTilt:-.06*full,r:[22,-50],l:[-24,-52]},camera)
  P.servePaddle.position.set(-.22+.02*b(775,830),.90,1.24+.04*b(775,830))
  P.servePaddle.rotation.set(.08,.35,-.06)
 }
 else if(shot==='mandi_cost'){
  chef.root.visible=true
  chef.root.position.set(-.18,0,-.01);chef.root.rotation.y=.08
  const weigh=b(900,975),steady=b(980,1040)
  aChef=chef.update(t,{hideArms:[true,false],expr:f<960?'focus':'joy',face:.14+.10*steady,look:[.32,-.15+.1*steady],tilt:.04*Math.sin(t*3.2),bend:.08*weigh,headTilt:-.07*steady,r:[28,-54-22*steady+8*Math.sin(t*5)],l:[-24,-50],blink:f>=940&&f<=943},camera)
  const tiltAmt=.22*weigh + .035*Math.sin(t*4.5)
  P.scaleBeam.rotation.z=-tiltAmt
  P.panL.rotation.z=tiltAmt; P.panR.rotation.z=tiltAmt
  P.scale.position.set(.08,1.02+.028*Math.sin(t*2.6), .17)
  // Morning market shoppers strolling across distant Sabzi Mandi lane behind stall
  for(const idx of [0, 2]){
   const cr=crowd[idx]; cr.person.root.visible=true
   const dir=idx===0?1:-1,walk=t*1.05+idx*1.8
   cr.person.root.position.set(dir*(1.35-(walk*.52)%2.7),0,-2.6-idx*.45)
   cr.person.root.rotation.y=dir>0?Math.PI:0
   cr.person.update(walk+10,{action:'Walk',look:[dir,.2],tilt:.03*Math.sin(walk*3)},camera)
  }
 }
 else if(shot==='friends_pay'){
  chef.root.visible=chirag.root.visible=true
  chef.root.position.set(.46,0,.08);chef.root.rotation.y=-.18
  const walkU=b(1045,1145),flash=b(1145,1195),pay=b(1180,1230)
  const cx=-.38 + .04*walkU, cz=1.75 - .37*walkU
  chirag.root.position.set(cx,0,cz);chirag.root.rotation.y=.48
  const wt=walkU<1 ? t*2.4 : 0
  aChirag=chirag.update(t,{action:walkU<.96?'Walk':'Idle',hideArms:[true,false],expr:'joy',face:.16+.12*pay,look:[.3,.1],tilt:.04*(1-walkU)+.03*Math.sin(t*3),bend:.06*flash,headTilt:-.08*flash,r:[24,-50-22*pay],l:[-24,-50],blink:f>=1160&&f<=1163},camera)
  aChef=chef.update(t,{expr:'joy',face:0,look:[-.15,0],tilt:.05*Math.sin(f*.14),l:[-26,-54-22*pay],r:[26,-54-22*pay]},camera)
  P.passFlash.position.set(cx+.02,1.00+.06*flash,cz+.18)
  P.passFlash.rotation.set(-.04,.18,-.04)
  P.payNote.position.set(.20-.16*pay,.73+.05*(pay*(1-pay)*4),.55-.10*pay)
  // Friends aligned in center lane (-0.10 & +0.06) so Mohan (+0.46) remains completely visible on right
  for(const idx of [1,3]){
   const cr=crowd[idx]; cr.person.root.visible=true
   const ox=idx===1?-.10:.06, oz=idx===1?1.40-.34*walkU:1.62-.38*walkU
   cr.person.root.position.set(ox,0,oz); cr.person.root.rotation.y=Math.PI+.05
   cr.person.update(wt+10,{action:walkU<.96?'Walk':'Idle',look:[-.1,.1],tilt:.03*Math.sin(t*3+idx)},camera)
  }
 }
 else if(shot==='prepaid_model'){
  chef.root.visible=true
  chef.root.position.set(-.22,0,-.06);chef.root.rotation.y=.12
  const holdSign=b(1265,1345),lockSign=b(1385,1425),sway=Math.sin(t*3.5)
  aChef=chef.update(t,{hideArms:[false,true],expr:f<1375?'focus':'joy',face:.12+.14*lockSign,look:[.2,-.15+.15*lockSign],tilt:.04*sway,bend:.09*holdSign,headTilt:-.07*lockSign,l:[-26,-54-16*holdSign+8*sway],r:[22,-50],blink:f>=1315&&f<=1318},camera)
  P.prepaidSign.position.set(-.12, .735+.05*holdSign*(1-lockSign*.85), .34)
  P.prepaidSign.rotation.set(0, .10*(1-lockSign), 0)
  P.placardUpfront.visible=true
  P.lockboxLid.rotation.x=0
 }
 else if(shot==='garry_cta'){
  chef.root.visible=asha.root.visible=true
  chef.root.position.set(-.56,0,.06);chef.root.rotation.y=.16
  asha.root.position.set(.04,0,1.15);asha.root.rotation.y=Math.PI-.15
  const offer=b(1445,1510),popH=b(1534,1548),popN=b(1550,1566),bob=Math.sin(t*3.6)
  const rec=reaction(f,1485,1,1.05)
  aChef=chef.update(t,{hideArms:[false,true],expr:'joy',face:.18,look:[.25,-.1],tilt:.05*bob,bend:.10*offer,headTilt:-.06*offer,l:[-26,-52-14*offer],r:[22,-50],blink:f>=1505&&f<=1508},camera)
  aAsha=asha.update(t,{expr:f<1515?'focus':'shock',face:-.22+.42*b(1505,1555),look:[rec.gaze*.5,.1],roll:rec.roll,bend:.05+.05*Math.sin(t*3),headTilt:.12*rec.gaze,pelvisShift:rec.hip,r:[26,-54-20*offer],l:[-24,-52]},camera)
  P.servePaddle.position.set(-.40+.02*offer,.88+.02*offer+.01*bob,.42)
  P.servePaddle.rotation.set(0,.12,0)
  P.tokens.position.set(-.42,.68+.06*(popH+popN)*.5,.92)
  P.tokens.scale.set(1, Math.max(.08, (popH+popN)*.5), 1)
  P.updateGarry(t,{
   expr:f<1535?'Deadpan':'Suspicious',
   look:[f<1520?-.35:.18, f<1520?.05:.0],
   headTilt:f>1538?.08*b(1538,1585):0,
   blinkOverride:f>=1490&&f<=1494,
   l:[-22,-46+6*bob],r:[22,-48]
  })
  // Dusk background bazaar pedestrians strolling past far lantern lane
  for(const idx of [0, 2]){
   const cr=crowd[idx]; cr.person.root.visible=true
   const dir=idx===0?1:-1,walk=t*.95+idx*2.0
   cr.person.root.position.set(dir*(1.4-(walk*.48)%2.8),0,-2.6-idx*.6)
   cr.person.root.rotation.y=dir>0?Math.PI:0
   cr.person.update(walk+10,{action:'Walk',look:[dir,.2],tilt:.03*Math.sin(walk*3)},camera)
  }
 }

 // -------------------------------------------------------------------------
 // IK CONTACT RESOLUTION & SPATIAL AUDIT (`capture.js` + `verify_cast.py`)
 // -------------------------------------------------------------------------
 const contacts=[],targets=[],W=renderer.domElement.width,H=renderer.domElement.height
 const target=(id,point,radius,kind='object')=>targets.push({id,point,radius,kind})
 function hold(grip,id,socket,sh,pole){
  grip.arm.visible=true
  const hit=grip.solve({socket,shoulder:sh,pole,offset:challengeOffset(T,socket,camera,challenge,W)})
  contacts.push(grip.evidence(id,hit,camera,W,H))
  target(id,socket.getWorldPosition(V()),.038)
 }

 if(shot==='prepaid_turn'){ hold(gripPass,'pass_tap',P.passTapShaft,aChef.shoulders[1],V(.22,-1,-.15)); target('vendor',aChef.head,.22,'face') }
 else if(shot==='disbelief'){ target('chirag',aChirag.head,.21,'face'); target('asha',aAsha.head,.21,'face') }
 else if(shot==='pay_cash'){ hold(gripCash,'cash_hold',P.cashGrip,aChef.shoulders[0],V(-.45,-1,-.15)); target('vendor',aChef.head,.22,'face'); target('plate',P.samplePlate.position.clone().add(V(0,.06,0)),.11) }
 else if(shot==='lockbox'){ hold(gripCash,'cash_hold',P.cashGrip,aChef.shoulders[0],V(-.45,-1,-.15)); target('vendor',aChef.head,.21,'face'); target('asha',aAsha.head,.21,'face') }
 else if(shot==='reels_phone'){ hold(gripPhone,'phone_cam',P.phoneHandle,aChirag.shoulders[0],V(-.45,-1,-.15)); target('chirag',aChirag.head,.21,'face'); target('vendor',aChef.head,.21,'face') }
 else if(shot==='news_mic'){ hold(gripMic,'mic_press',P.micStem,aAnu.shoulders[0],V(-.45,-1,-.18)); target('anu',aAnu.head,.21,'face'); target('vendor',aChef.head,.21,'face') }
 else if(shot==='maths_plate'){ target('plate',P.samplePlate.position,.12); target('vendor',aChef.head,.22,'face') }
 else if(shot==='maths_calendar'){ target('calendar',P.calendar.position.clone().add(V(0,.16,0)),.18); target('asha',aAsha.head,.22,'face') }
 else if(shot==='stomach_limit'){ hold(gripServe,'serve_plate',P.serveHandle,aChef.shoulders[1],V(.45,-1,-.15)); target('vendor',aChef.head,.21,'face'); target('chirag',aChirag.head,.21,'face') }
 else if(shot==='mandi_cost'){ hold(gripScale,'scale_beam',P.scaleHandle,aChef.shoulders[0],V(-.45,-1,-.15)); target('vendor',aChef.head,.22,'face'); target('scale',P.scale.position.clone().add(V(0,-.15,0)),.22) }
 else if(shot==='friends_pay'){ hold(gripFlash,'pass_flash',P.passFlashShaft,aChirag.shoulders[0],V(-.45,-1,-.15)); target('chirag',aChirag.head,.21,'face'); target('vendor',aChef.head,.21,'face') }
 else if(shot==='prepaid_model'){ hold(gripPrep,'prepaid_plaque',P.prepaidHandle,aChef.shoulders[1],V(.45,-1,-.15)); target('vendor',aChef.head,.22,'face'); target('sign',P.prepaidSign.position.clone().add(V(0,.14,0)),.18) }
 else if(shot==='garry_cta'){ hold(gripCta,'cta_serve',P.serveHandle,aChef.shoulders[1],V(.45,-1,-.15)); target('vendor',aChef.head,.20,'face'); target('asha',aAsha.head,.20,'face'); target('garry',P.garryCard.position.clone().add(V(0,.08,0)),.17,'face') }

 scene.updateMatrixWorld(true)
 const blockers=[]
 root.traverseVisible(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.type!=='PlaneGeometry')blockers.push(m)})
 const activeActors=[chef,chirag,asha,anu].filter(p=>p.root.visible)
 const boxes=activeActors.map(p=>new T.Box3(V(-.15,.01,-.115),V(.15,1.43,.115)).translate(p.root.position))
 const obsFilter=m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&(m.parent===laneGroup||m.parent===sets.cashdesk||m.parent===sets.mandi||m.parent===sets.dusk_stall)
 const clearance=probe(T,scene,camera,boxes,obsFilter)
 const regions=stage.inspect(targets,blockers)

 const focusTarget =
  shot==='reels_phone'?aChirag.head.clone().lerp(aChef.head,.35) :
  shot==='maths_plate'?P.samplePlate.position :
  shot==='maths_calendar'?P.calendar.position.clone().add(V(0,.16,0)) :
  shot==='mandi_cost'?P.scale.position :
  shot==='pay_cash'?P.cashBundle.position :
  shot==='prepaid_model'?P.prepaidSign.position.clone().add(V(0,.14,0)) :
  shot==='friends_pay'?aChirag.head.clone().lerp(aChef.head,.35) :
  shot==='stomach_limit'?aChirag.head.clone().lerp(aChef.head,.45) :
  shot==='garry_cta'?aAsha.head :
  (aChef?aChef.head:aAsha.head)

 const world={id:worldId,...grade.render(camera,focusTarget)}
 c.drawImage(renderer.domElement,0,0,540,960);caption(f)
 const activeSoles=[aChef,aChirag,aAsha,aAnu].filter(Boolean).flatMap(s=>s.soles.map(p=>p.clone().add(V(0,-.012,0)).toArray()))
 return {f,shot,regions,world,...clearance,feet:activeSoles,contacts,contactErrorPx:Math.max(0,...contacts.map(x=>x.px))}
}
