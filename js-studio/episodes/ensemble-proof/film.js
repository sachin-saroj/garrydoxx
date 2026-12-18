import {c} from './cast.js'
import {scene,camera,T,drawWorld,project} from './market.js'
import {drawActor} from './lib/ensemble.js'
import {probe} from './lib/clearance.js'
const blend=(a,b,u)=>a.map((v,i)=>v+u*(b[i]-v))
function parcel(x,y){
 c.save();c.translate(x,y)
 function rect(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();c.strokeStyle='#351b30';c.lineWidth=3;c.stroke()}
 rect(-62,-41,124,74,6,'#b83846');rect(-65,-50,130,18,4,'#ffbc56')
 rect(-50,-25,100,49,8,'#ffefd1')
 c.fillStyle='#78313f';c.font='bold 25px Georgia';c.textAlign='center';c.fillText('CAKE',0,5)
 c.font='bold 9px sans-serif';c.fillText('F A R A H   •   B A K E S',0,17)
 for(let d of [-1,1]){
  rect(d*65-6,-10,12,20,5,'#ffcc6a')
  c.beginPath();c.moveTo(0,-49);c.bezierCurveTo(d*38,-97,d*48,-42,0,-49);c.lineWidth=6;c.strokeStyle='#ad2448';c.stroke()
 }
 c.restore()
}
export function draw(f,offsetPx=0){
 const t=f/30,S=(a,b)=>{const p=Math.max(0,Math.min(1,(f-a)/(b-a)));return p*p*(3-2*p)}
 const give=S(13,32),take=S(49,67),pull=S(89,101),drop=S(113,119)-S(128,153),lift=S(146,157)-S(166,176)
 const bx=236-6*S(2,11)+40*give+35*pull,by=494-36*give-16*Math.sin(give*Math.PI)+14*pull+86*drop-24*lift
 const zoom=S(20,63)-S(67,91),close=S(146,158)-S(197,209)
 const z=3.2-.17*zoom-1.37*close,cy=.837+.25*zoom+.46*close,cx=.42*close
 drawWorld(c,t,cx,cy,z,cx,cy)
 // All actors and grip sockets share the same vertical stage, z=0.
 const world=([x,y])=>[(x-270)/300,(731-y)/300,0]
 const centre=project(...world([270,480])),scale=(project(...world([370,480]))[0]-centre[0])/100
 c.save();c.translate(...centre);c.scale(scale,scale);c.translate(-270,-480)
 const front=[],contacts=[],bounds=[],feet=[]
 for(const x of [114,426]){
  const grad=c.createRadialGradient(x,731,0,x,731,106);grad.addColorStop(0,'#251237a8');grad.addColorStop(1,'#28132b00')
  c.save();c.translate(x,731);c.scale(1,.19);c.translate(-x,-731);c.fillStyle=grad;c.fillRect(x-106,625,212,212);c.restore()
 }

 for(const d of [1,-1]){
  const chef=d===1,x=270-156*d,k=3.12,id=chef?'GD10':'GD06',locked=chef?f<=73:f>=67
  const socket=[bx-d*65,by],target=[d*(socket[0]-x+offsetPx/(scale*2))/k,(by-731)/k]
  const reach=chef?1-S(73,89):take,tilt=chef?.12*give-.18*S(77,94)+.13*S(122,135):.12*take-.19*pull+.11*drop
  const pose={deferFront:true,turn:d,r:blend([23,chef?-37:-44],target,reach),hands:['rest',locked?'grip':'open'],poles:[1,1],
   tilt,bend:chef?.16*(S(113,124)-S(138,155)):.64*drop,headTilt:chef?-.16*S(139,154):.18*drop-.19*lift,
   look:chef?[1,f<42?.7:0]:[.96,f<153?.85:-.25],sweat:chef?0:S(102,111)-S(161,172),
   expr:chef?(f<32?'focused':f<109?'proud':f<140?'shocked':f<189?'laugh':'smug'):(f<34?'curious':f<101?'smug':f<142?'shocked':f<174?'focused':'uneasy')}
  pose.l=chef?blend([-24,-37],[-30,-91],S(130,147)-S(185,202)):blend([-22,-44],[-25,-69],S(110,117)-S(133,154))
  c.save();c.translate(x,731);c.scale(k,k);const body=drawActor(c,id,t,pose);c.restore()
  front.push(()=>{c.save();c.translate(x,731);c.scale(k,k);body.paintFront();c.restore()})
  const pt=([u,v])=>world([x+d*k*u,731+k*v])
  const a=pt(body.handR),b=world([bx-d*65,by])
  if(locked)contacts.push({id,hand:a,anchor:b,screen:project(...a).map(x=>x*2),goal:project(...b).map(x=>x*2),px:Math.hypot(...project(...a).map((v,i)=>v-project(...b)[i]))*2})
  feet.push(pt(body.footL),pt(body.footR))
  bounds.push(new T.Box3(new T.Vector3((x-344)/300,.02,-.08),new T.Vector3((x-196)/300,pt(body.head)[1]+.28,.08)))
 }
 parcel(bx,by);front.forEach(paint=>paint())
 c.restore()
 const check=probe(T,scene,camera,bounds)
 return {f,...check,feet,contacts,contactErrorPx:Math.max(...contacts.map(v=>v.px))}
}
