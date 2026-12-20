const {spine,S,C,pi,ease,mix,gait,spring,keys}=require('./rig')
const walk=[0,.52,.97,1.38,1.82,2.37],run=[8.76,9.11,9.38,9.62,9.86,10.10,10.34,10.58,10.83,11.1,11.47]
const v=(x,y)=>({x,y}),lerp=(a,b,u)=>v(mix(a.x,b.x,u),mix(a.y,b.y,u))
function pose(t){
 const e=(a,b,x=t)=>ease((x-a)/(b-a)),pulse=(a,b,d,f)=>e(a,b)-e(d,f),k=a=>keys(t,a)
 const W=gait(t,walk,64,false),R=gait(t,run,99,true)
 const speed=pulse(8.38,9.08,11.12,11.56),walking=1-e(1.91,2.47)
 const phase=t<6?W:R
 const swing=W.swing*walking+R.swing*speed
 const turn=[0,75,1.69,80,2.05,61,2.33,115,2.62,188,2.96,280,3.17,261,3.72,284,4.29,357,4.65,371,5.4,365,6.04,350,6.59,361,7.1,366,7.72,351,8.14,451,8.49,430,8.91,444,11.15,437,11.73,416,12.45,427,12.97,353,13.23,365,13.6,360]
 const yaw=keys(t,turn)*pi/180, body=keys(t-.159,turn)*pi/180, pelvis=keys(t-.268,turn)*pi/180
 const shock=pulse(2.82,3.04,3.35,3.91),down=pulse(3.86,4.48,6.93,7.7),read=pulse(5.06,5.88,8.13,8.74),panic=pulse(7.36,7.62,8.23,8.6),post=pulse(11.18,11.69,12.45,12.9)
 const crouch=k([0,0,1.99,0,2.23,13,2.56,0,2.96,-4,3.27,17,3.67,0,4.57,18,5.16,21,5.78,0,7.28,4,7.59,-5,8.01,1,8.52,29,8.98,0,11.18,0,11.48,24,11.83,0,12.2,8,12.69,0,12.88,6,13.2,0])
 const X=64*W.phase+99*R.phase+k([0,0,2.36,0,2.72,-6,3.07,16,3.46,-3,4.6,4,6.18,-4,7.25,2,8.45,-7,8.8,2,9.36,0,11.1,0,11.54,14,11.94,0,12.18,4,12.87,-2,13.6,0])
 const floor=748,hip=v(X,floor-179+crouch-phase.bob*(walking+speed)+1.6*S(4*t))
 const lean=-.052*walking+.024*swing-.18*shock+.09*down+.08*read-.236*speed+.015*post+k([0,0,8.1,0,8.5,-.15,9,0,11.2,0,11.51,.118,11.91,0])
 const h=151-crouch*.32,torso=spine(hip,lean,h),neck=torso.neck
 const pitch=-.13*shock+.028*swing+.12*down+.065*read*S(6*t)-.085*speed-.12*pulse(12.48,12.98,13.6,14)+.09*pulse(12.94,13.15,13.15,13.42)
 const head=v(neck.x-55*S(pitch)+S(yaw)*3,neck.y-55*C(pitch)+2*down)
 const feet=W.feet.map(({i,x,y,roll},j)=>{
 let a=i<0?e(2.39,2.72):e(2.65,3.02)
 let b=i<0?e(3.39,3.86):e(3.76,4.22)
 x=mix(x,320-i*36,a); y+=17*S(pi*a)+25*S(pi*b)
 x=mix(x,320+i*33,b)
 const align=i<0?e(8.12,8.45):e(8.41,8.73)
 x=mix(x,320+R.feet[j].x,align);y+=R.feet[j].y+16*S(pi*align)
 roll+=R.feet[j].roll
 const settle=i<0?e(12.42,12.77):e(12.76,13.03)
 x=mix(x,1310+i*35,settle);y+=12*S(pi*settle)
 return {i,x,y:floor-13-y,roll,lift:y}
 })
 const squeeze=pulse(4.18,4.67,5.42,5.85),flap=pulse(4.45,4.97,5.43,5.93),grip=pulse(4.51,5.09,12.14,12.29),hold=pulse(5.46,5.87,7.86,8.29)
 const sway=spring(u=>S(keys(u-.16,turn)*pi/180),t,17)
 const bag=v(X+25*C(body)-18*sway+6*swing,hip.y-29+4*swing+3*speed*S(2*pi*phase.phase))
 const lift=e(5.13,5.91),release=e(12.06,12.36),runArm=e(7.94,8.53)
 const env=lerp(v(bag.x,bag.y-9),v(X-5+5*S(7*t),neck.y+62-12*panic),lift)
 env.x=mix(env.x,neck.x+105-12*R.swing*speed,runArm)
 env.y=mix(env.y,neck.y+63+17*R.swing*speed,runArm)
 env.x=mix(env.x,1468,e(11.47,11.91));env.y=mix(env.y,390+83*release,e(11.55,11.94))
 // Slot center at 428. The envelope crosses it only after reaching the postbox.
 const rot=-.065*(1-lift)+.12*S(t*6)*read+.18*runArm*(1-post)+.08*swing
 const size=.72+.28*lift
 const corner=i=>v(env.x+size*(i*47*C(rot)-8*S(rot)),env.y+size*(i*47*S(rot)+8*C(rot)))
 const arms=[-1,1].map(i=>{
 const a=torso.shoulder(i,40-25*Math.abs(S(body)),23+i*4*swing)
 if(i<0){a.x+=22*post;a.y+=7*post}
 let theta=i*.16-i*.54*swing+.04*S(body)+i*.88*shock-(.5+.18*swing)*speed
 let bend=-.26*i-.18*S(body)+i*.23*shock+speed*1.33
 let p=v(a.x+70*S(theta)+69*S(theta+bend),a.y+70*C(theta)+69*C(theta+bend))
 const anchor=corner(i)
 if(i<0){let slide=e(7.98,8.56);const dx=-47,dy=14-22*e(11.5,12.17)
 anchor.x=mix(anchor.x,env.x+dx*C(rot)-dy*S(rot),slide)
 anchor.y=mix(anchor.y,env.y+dy*C(rot)+dx*S(rot),slide)}
 const pinch=i<0?grip:hold
 if(i>0)p=lerp(p,v(bag.x+32,bag.y-24-37*flap),squeeze)
 p=lerp(p,anchor,pinch)
 if(i<0&&t>12.07)p=lerp(p,v(neck.x+89,neck.y+23),pulse(12.18,12.35,12.44,12.86))
 return {i,a,p,anchor,pinch,spread:shock,control:Math.max(pinch,i>0?squeeze:0),curl:.48+.43*speed}
 })
 let blink=Math.max(...[.85,2.39,3.68,5.6,6.8,8.41,10.23,11.53,12.84,13.44].map(u=>pulse(u-.075,u,u+.01,u+.11)))
 const face={blink,look:k([0,.5,1.67,.66,1.83,-1,2.97,-1,3.85,.28,5.8,-.75,6.41,.75,6.64,-.86,7.12,.77,7.45,.84,8.12,.59,12.52,.71,12.8,-.35,13.1,0]),down:down+.6*post,gasp:shock+panic,doubt:pulse(4.1,4.6,7.28,7.47)+speed*.88,smile:pulse(12.48,12.98,13.6,14)}
 return {t,legFacing:2*ease((t-3.46)/.68)-1+2*(1-ease((t-2.22)/.37)),propVisible:flap>.1||t>5.5,hip,head,neck,lean,body,yaw,pelvis,arms,feet,face,bag,flap,rot,size,env,post,speed,swing,walking,shock,down,read,
 headTilt:pitch,
 scarf:spring(u=>S(keys(u-.15,turn)*pi/180)*(1+.48*speed),t,14)}
}
module.exports={pose,walk,run}

