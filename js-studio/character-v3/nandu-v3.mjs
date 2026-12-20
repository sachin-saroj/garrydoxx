// Metric world. z positive behind the actors. Off-axis frustum centered on their plane.
function world(K,t,dx,zoom){
 const {c,oval,path,line,at,text}=K
 const eye=440,focus=270-dx,F=830/zoom,cx=focus+255*Math.sin(.62*t+.6),cy=eye+84*Math.sin(.8*t)
 const project=(x,y,z)=>[cx+(x-cx)*F/(F+z),cy+(y-cy)*F/(F+z)]
 function poly(col,...pts){path('M'+pts.map(p=>project(...p).join(' ')).join(' L')+'Z',col,null)}
 function panel(x,y,z,w,h,col){poly(col,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z])}
 function box(x,y,z,w,h,d,col,dark,top){
 const a=x+(cx>x+w?w:0)
 poly(dark,[a,y,z],[a,y,z+d],[a,y+h,z+d],[a,y+h,z])
 let b=y+(cy>y+h?h:0)
 poly(top,[x,b,z],[x+w,b,z],[x+w,b,z+d],[x,b,z+d])
 panel(x,y,z,w,h,col)
 }
 function layer(z,fn){let s=F/(F+z);at(...project(0,0,z),0,fn,s,s)}
 const g=c.createLinearGradient(0,120,0,638);g.addColorStop(0,'#298cd3');g.addColorStop(.58,'#97daed');g.addColorStop(1,'#ffe6b1')
 c.fillStyle=g;c.fillRect(focus-500,-200,1000,1450)
 layer(2100,()=>{
 for(let x=-2600;x<4000;x+=840)at(x+10*t,-60+140*Math.sin(x),0,()=>path('M0 0 Q23 -69 86 -50 Q162 -220 304 -84 Q425 -90 490 0Z','#ffffefb3',null))
 for(let x=-2300;x<3900;x+=170){
 let y=311+Math.sin(x)*95;panel(x,y,0,165,460,'#78a6b4')
 for(let j=0;j<4;j++)panel(x+11+j*38,y+27,0,21,44,'#618f9f')
 }
 })
 for(let x=-1500;x<3100;x+=85)layer(1300,()=>{oval(x,438+Math.sin(x)*50,126,124,'#508b79');oval(x-25,410+Math.sin(x)*50,98,68,'#82b779')})
 for(let x=-1400;x<3400;x+=700){
 box(x,-80,1020,15,810,20,'#4d646c','#364e58','#bac9c5')
 layer(1000,()=>{line('M'+x+' 46 q350 119 700 0 M'+x+' 94 h700',5,'#495d66')})
 }
 const ground=(x,z,w,d,col)=>poly(col,[x,748,z],[x+w,748,z],[x+w,748,z+d],[x,748,z+d])
 ground(-1200,480,4800,1000,'#615154')
 for(let x=-700;x<2700;x+=70)ground(x,490,39,390,'#917662')
 for(let z of [520,704])ground(-900,z,3900,14,'#e3cbab')
 // Passing express, with recessed glass, passengers, coach seams, bogies and rails.
 layer(680,()=>{
 let shift=(t*97+7*t*t)%1200
 for(let j=-2;j<=3;j++)at(j*1200-shift,0,0,()=>{
 path('M0 683 V306 Q0 265 51 265 H1141 Q1190 265 1190 306 V683Z','#26628a','#25415a',6)
 path('M0 313 Q2 263 53 263 H1140 Q1180 264 1190 313Z','#cbdad8',null)
 path('M0 380 H1190 V553 H0Z','#8ac4cd',null)
 line('M0 577 H1190',12,'#ffbf52')
 for(let i=0;i<7;i++)at(23+i*139,406,0,()=>{
 path('M0 0 H112 V118 H0Z','#243c53','#e2eee3',5)
 oval(61,86,20,21,'#506477');oval(61,118,35,13,'#506477')
 path('M0 0 H67 L0 89Z','#bde9fa32',null)
 line('M56 0 V115 M0 37 H112',4,'#87a8b3')
 })
 path('M1000 337 H1162 V665 H1000Z','#204366','#91c2ce',5)
 path('M1026 368 H1135 V495 H1026Z','#182e44',null)
 line('M1013 538 V620 M1149 538 V620',6,'#e1d9bb')
 for(let i of [107,201,923,1017])oval(i,697,47,47,'#32313e','#5c6170',10)
 text('INDIAN RAILWAYS',500,638,27,'#ffefc6')
 })
 })
 ground(-1100,-300,4400,780,'#e5b583')
 for(let i=-8;i<22;i++)for(let j=-2;j<4;j++){
 let x=i*143+(j%2)*71,z=j*147
 if(Math.abs(x-focus)>850)continue
 ground(x,z,141,145,['#edbf8b','#f4c995','#efba88','#f2c18f'][(i+3*j+60)%4])
 ground(x+3,z,135,2,'#ffe5ad')
 }
 ground(-850,409,3700,43,'#f9af32')
 for(let x=-750;x<2400;x+=37)ground(x,420,19,22,'#e39126')
 for(let x=-1000;x<2400;x+=525)poly('#764e6245',[x,748,-285],[x+104,748,-285],[x+530,748,478],[x+426,748,478])
 // Timber benches and iron uprights
 for(let x of [-321,495,1190]){
 for(let a of [x,x+264])box(a,551,256,17,197,29,'#334956','#212f43','#a7c0b8')
 for(let a of [552,588,624])box(x-14,a,249,308,28,12,'#ae563a','#673432','#f99b58')
 box(x-20,656,197,322,22,84,'#934536','#613034','#dc8351')
 }
 for(let x of [-300,565,1050,1810]){
 box(x,-45,308,39,793,45,'#2d596c','#1b3949','#96aea8')
 box(x-11,637,300,61,111,60,'#284152','#162e42','#608591')
 box(x-9,198,300,57,19,61,'#d38d45','#875239','#ffd48a')
 layer(306,()=>{line('M'+x+' 207 l174 -177 M'+x+' 207 l-174 -177',19,'#254858')})
 }
 for(let z=340;z>=-100;z-=84)box(-780,-160,z,3300,184,80,'#18354a','#253b4a',z%3?'#365b68':'#2f5062')
 box(-780,19,249,3300,46,70,'#223f53','#365869','#f2a659')
 layer(225,()=>{
 for(let x of [-124,825,1650])at(x,36,0,()=>{
 line('M-55 -15 V47 M55 -15 V47',6,'#283343')
 path('M-101 37 H101 V138 H-101Z','#172e4a','#ffca64',6)
 text('PLATFORM',0,70,21,'#fff1c2');text('02',0,125,55,'#ffcb56')
 })
 })
 layer(275,()=>{
 for(let x of [174,660,1190]){
  line('M'+x+' 27 v91',5,'#24384d')
  at(x,120,0,()=>{
   oval(0,0,49,49,'#ffe6b6','#273a4b',8)
   for(let i=0;i<12;i++)at(0,0,i*Math.PI/6,()=>line('M0 -38 v6',3,'#472b34'))
   line('M-21 7 L0 0 L13 -29',5,'#382736')
   at(0,0,t*.105,()=>line('M0 8 v-44',2,'#c33e29'))
  })
 }
 })
 return project
}
const pi=Math.PI,{sin:S,cos:C}=Math,mix=(a,b,u)=>a+(b-a)*u,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function keys(t,a,lin=false){
 for(let i=2;i<a.length;i+=2)if(t<a[i])return mix(a[i-1],a[i+1],(lin?clamp:ease)((t-a[i-2])/(a[i]-a[i-2])))
 return a.at(-1)
}
function spring(fn,t,w=24,z=.55){
 let p=fn(t-.8),v=0
 for(let i=95;i>=0;i--){v+=((fn(t-i/120)-p)*w*w-2*z*w*v)/120;p+=v/120}
 return p
}
function solve(a,b,r,s,pole){
 const x=b.x-a.x,y=b.y-a.y,d=Math.max(.001,Math.hypot(x,y)),l=Math.min(r+s-.05,Math.max(Math.abs(r-s)+.05,d)),u=(r*r-s*s+l*l)/2/l,h=Math.sqrt(Math.max(0,r*r-u*u))*pole
 return {x:a.x+(u*x-h*y)/d,y:a.y+(u*y+h*x)/d,reach:d/(r+s)}
}
function gait(t,times,stride,run){
 const phase=keys(t,times.flatMap((x,i)=>[x,i]),true),n=Math.min(times.length-2,Math.floor(phase)),u=phase-n
 const feet=[-1,1].map(i=>{
 const swing=(n%2?1:-1)==i,q=swing?ease((u-(run?.09:.035))/(run?.86:.925)):0
 const x=stride*(n+(swing?mix(-.5,1.5,q):.5))
 const y=swing?(run?84:34)*S(pi*u)**1.32*(1+.27*C(pi*u))+(run&&n>0?15*(1-ease(u/.2)):0):run&&n<times.length-2?15*ease((u-.7)/.3):0
 return {i,x,y,roll:swing?(run?.73:.47)*S(2*pi*u)*S(pi*u):.24*ease((u-.61)/.32)*(1-ease((u-.93)/.07))}
 })
 return {feet,phase,bob:(run?10:5)*C(2*pi*(u-(run?.85:.57)))+(run?6:0),swing:C(pi*phase)}
}
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)-pi/2
function kit(c,Path2D){
const ink='#211b2c'
c.lineCap=c.lineJoin='round'
function paint(p,f,l,w){if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}}
const path=(s,f,l=ink,w=3)=>paint(new Path2D(s),f,l,w),line=(s,w=3,l=ink)=>path(s,null,l,w)
function oval(x,y,a,b,f,l=null,w=2){let p=new Path2D;p.ellipse(x,y,Math.abs(a),Math.abs(b),0,0,pi*2);paint(p,f,l,w)}
function at(x,y,a,fn,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
const text=(s,x,y,n,col,font='Arial')=>{c.fillStyle=col;c.font='bold '+n+'px '+font;c.textAlign='center';c.fillText(s,x,y)}
function link(a,b,d,w,color=ink){
 const v=(p,q,t)=>mix(p.x,q.x,t)+' '+mix(p.y,q.y,t)
 line('M'+v(a,b,0)+' L'+v(a,b,.84)+' Q'+v(a,b,1)+' '+v(b,d,.16)+' L'+v(b,d,1),w,color)
}
return {c,ink,path,line,oval,at,text,link}
}
function hand(K,p,theta,side,curl,spread,pinch){
 const {at,oval,path,line,ink}=K
 const skin='#fff3db'
 at(p.x,p.y,theta,()=>{
  const finger=(s,w)=>{line(s,w+3.5,ink);line(s,w,skin)}
  if(pinch>.56){
   // Only the thumb overlaps the paper. Palm and fingers draw in the rear pass.
   finger('M-4 -4 Q5 -7 8 1 Q10 6 3 8',7)
   line('M1 0 Q4 0 5 3',1.2,'#d29a77')
   return
  }
  oval(0,0,10,10,skin,ink,2.5)
  for(let j=0;j<4;j++){
   let x=7.5-j*5,y=[14,17,15,12][j]*(1-.55*curl)
   let s='M'+x+' 3 q'+x*.48*spread+' '+(y*.72)+' '+(x*.77*spread-2*curl)+' '+y
   finger(s,4.9)
  }
  oval(0,1,9,6,skin)
  finger('M8 -2 Q'+(18+spread*3)+' 2 '+(14-11*curl)+' '+(6+4*curl),6)
  line('M-4 0 q4 -2 7 0',1.1,'#d29a77')
  path('M-9 -12 Q0 -9 9 -12 L9 -7 Q0 -3 -9 -7Z','#ffcb75',ink,2)
 },side,1)
}





function face(K,p,dir,tilt,m){
const {at,c,ink,path,line,oval}=K,y=S(dir),z=C(dir),a=Math.abs(y),back=ease((.16-z)/1.12),side=y<0?-1:1
const {gasp,doubt,smile,blink,look,down}=m
at(p.x,p.y,tilt,()=>{
 const g=c.createLinearGradient(0,-40,25,80);g.addColorStop(0,'#fffef5');g.addColorStop(.72,'#fffdf6');g.addColorStop(1,'#f4d9cb')
 oval(0,0,82,81,g,ink,4.5)
 c.save();c.beginPath();c.arc(0,0,81,0,pi*2);c.clip()
 at(0,0,0,()=>{
 let h=116*back
 path('M-95 -70 H100 V'+(-42+h)+' Q60 '+(-36+h)+' 20 '+(-45+h)+' L-8 '+(-32+h)+' L-4 '+(-43+h)+' Q-57 '+(-33+h)+' -58 '+(12+h)+' L-64 '+(4+h)+' L-76 '+(28+h)+' L-91 '+(4+h)+'Z','#382535',ink,2)
 line('M-72 -21 Q-64 -37 -49 -41',5,'#613e39')
 },side,1)
 if(z>-.49){
 c.globalAlpha=1-ease((-z-.06)/.43)
 let mid=y*(55+25*back)
 for(let i of [-1,1]){
 const far=i*y>0?1-ease((a-.46)/.39):1
 if(far<.01)continue
 at(mid+i*(27-a*16),5+down*6+3*smile,0,()=>{
 oval(1,16,13,4.6,'#fc9b8e75')
 const by=-19-9*gasp+6*i*doubt
 line('M-13 '+(by+3*i*doubt)+' Q0 '+(by-3-6*gasp)+' 13 '+(by-4*i*doubt),4.5)
 const closed=Math.max(blink,smile*.99)
 if(gasp>.005)oval(0,0,(6+9*gasp),(8+8*gasp)*(1-closed),'#fff',ink,2*gasp)
 at(look*5,down*3,0,()=>{
 oval(0,1,5-1.3*gasp,7-2*gasp,ink)
 oval(1.6,-1,1.4,1.4,'#fff')
 },1,Math.max(.001,1-closed))
 if(gasp<.95)line('M-11 '+(-5+6*closed)+' Q0 '+(-5-12*smile+6*blink)+' 11 '+(-5+6*closed),3.7*(1-gasp))
 },far*(1-.11*a),1)
 }
 at(mid,34+down*4,0,()=>{
 let w=10+8*smile-3*gasp,b=5-13*doubt
 path('M'+(-w)+' 0 Q0 '+(b-20*gasp)+' '+w+' -1 Q0 '+(b+24*smile+22*gasp)+' '+(-w)+' 0',ink,ink,2.9)
 if(smile>.38)line('M-12 2 Q0 5 12 1',3.5*smile,'#fff')
 if(gasp>.6)oval(0,7,3*gasp,2*gasp,'#ff867c')
 },1-.31*a,1)
 }
 c.restore()
 if(a>.06)at(-side*(79-37*a+17*back),15,0,()=>{
 oval(0,0,11,13,'#ffe8d9',ink,3);line('M-6 -1 q5 -6 9 2',2,'#be7861')
 },side*ease((a-.06)/.5),ease((a-.06)/.5))
 const brim=48*y
 path('M-83 -35 Q-87 -65 -60 -80 Q-31 -99 9 -96 Q75 -95 81 -42 Q-6 -22 -83 -35Z','#d64032',ink,4.6)
 path('M-79 -43 Q-80 -71 -46 -80 Q-72 -50 -20 -42Z','#ab2932',null)
 line('M-50 -80 Q-24 -93 8 -90',4,'#fd8a55')
 line('M'+(brim*.43)+' -94 Q'+(brim*.9)+' -76 '+brim+' -52',2,'#a42426')
 oval(brim*.43,-96,8,4,'#f9ac39',ink,2.8)
 path('M-81 -50 Q0 -62 81 -50 L80 -34 Q-3 -40 -81 -31Z','#902632',ink,3)
 line('M-76 -41 Q0 -52 77 -42',4,'#ffca4a')
 if(z>-.75)at(brim,-39,y*.06,()=>{
 path('M-57 3 Q0 -6 58 1 Q74 12 49 16 Q-4 10 -61 16 Q-70 12 -57 3Z','#b83230',ink,3.5)
 line('M-51 11 Q-6 4 50 11',2.1,'#ff9258')
 },(.99-.11*a)*ease((z+.75)/.86),1)
 if(z>-.22)at(y*54,-58,0,()=>{
 path('M-23 -5 H23 L19 2 H-19Z','#ffca4a',ink,2.2)
 path('M-13 -9 H13 V9 H-13Z','#ffe6a0',ink,2.6)
 line('M-12 -7 L0 2 L12 -7',2)
 },(1-.36*a)*ease((z+.22)/.48),1)
 if(gasp>.1)at(-83,-12,.21,()=>path('M0 -9 Q-15 10 0 11 Q13 9 0 -9Z','#7ce4ed',ink,2),gasp,gasp)
})
}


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
 const X=64*W.phase+99*R.phase+k([0,0,2.36,0,2.72,-6,3.07,16,3.46,-3,4.6,4,6.18,-4,7.25,2,8.45,-7,8.8,2,9.36,0,11.1,0,11.54,14,11.94,4,12.18,10,12.87,-2,13.6,0])
 const floor=748,hip=v(X,floor-179+crouch-phase.bob*(walking+speed)+1.6*S(4*t))
 const lean=-.078*walking+.024*swing-.18*shock+.09*down+.08*read-.31*speed-.145*post+k([0,0,8.1,0,8.5,-.24,9,0,11.2,0,11.51,.22,11.91,0])
 const h=151-crouch*.32,neck=v(X-h*S(lean),hip.y-h*C(lean)),head=v(neck.x-58*S(lean)+S(yaw)*11-25*post,neck.y-75+8*down+1.8*swing-6*shock)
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
 const squeeze=pulse(4.18,4.67,5.42,5.85),flap=pulse(4.45,4.97,5.43,5.93),grip=pulse(4.51,5.09,7.97,8.42),hold=pulse(5.46,5.87,12.19,12.48)
 const sway=spring(u=>S(keys(u-.16,turn)*pi/180),t,17)
 const bag=v(X+18*C(body)-20*sway+6*swing,hip.y-44+4*swing+3*speed*S(2*pi*phase.phase))
 const lift=e(5.13,5.91),release=e(12.06,12.36),runArm=e(7.94,8.53)
 const env=lerp(v(bag.x,bag.y-9),v(X-9+6*S(7*t),neck.y+45-12*panic),lift)
 env.x=mix(env.x,neck.x+83-20*R.swing*speed,runArm)
 env.y=mix(env.y,neck.y+41+24*R.swing*speed,runArm)
 env.x=mix(env.x,1468,e(11.36,11.91));env.y=mix(env.y,380+98*release,e(11.34,11.93))
 // Slot center at 428. The envelope crosses it only after reaching the postbox.
 const rot=-.065*(1-lift)+.12*S(t*6)*read+.18*runArm*(1-post)+.08*swing
 const size=.72+.28*lift
 const corner=i=>v(env.x+size*(i*44*C(rot)-8*S(rot)),env.y+size*(i*44*S(rot)+8*C(rot)))
 const arms=[-1,1].map(i=>{
 const a=v(neck.x+i*(48-28*Math.abs(S(body))),neck.y+10+i*6*swing)
 let theta=i*.16-i*.54*swing+.04*S(body)+i*.88*shock-(.57-.21*swing)*speed
 let bend=-.26*i-.18*S(body)+i*.23*shock+speed*1.12
 let p=v(a.x+70*S(theta)+69*S(theta+bend),a.y+70*C(theta)+69*C(theta+bend))
 const anchor=corner(i)
 if(i>0){let slide=e(8.15,8.59);const dx=5-55*e(10.84,11.57),dy=33-48*e(11.49,12.16)
 anchor.x=mix(anchor.x,env.x+dx*C(rot)-dy*S(rot),slide)
 anchor.y=mix(anchor.y,env.y+dy*C(rot)+dx*S(rot),slide)}
 const pinch=i<0?grip:hold
 if(i>0)p=lerp(p,v(bag.x+32,bag.y-24-37*flap),squeeze)
 p=lerp(p,anchor,pinch)
 if(i>0&&t>12.07)p=lerp(p,v(neck.x+89,neck.y+23),pulse(12.17,12.41,12.48,12.86))
 return {i,a,p,anchor,pinch,spread:shock,control:Math.max(pinch,i>0?squeeze:0),curl:.48+.43*speed}
 })
 let blink=Math.max(...[.85,2.39,3.68,5.6,6.8,8.41,10.23,11.53,12.84,13.44].map(u=>pulse(u-.075,u,u+.01,u+.11)))
 const face={blink,look:k([0,.5,1.67,.66,1.83,-1,2.97,-1,3.85,.28,5.8,-.75,6.41,.75,6.64,-.86,7.12,.77,7.45,.84,8.12,.59,12.52,.71,12.8,-.35,13.1,0]),down:down+.6*post,gasp:shock+panic,doubt:pulse(4.1,4.6,7.28,7.47)+speed*.88,smile:pulse(12.48,12.98,13.6,14)}
 return {t,legFacing:2*ease((t-3.46)/.68)-1+2*(1-ease((t-2.22)/.37)),propVisible:flap>.1||t>5.5,hip,head,neck,lean,body,yaw,pelvis,arms,feet,face,bag,flap,rot,size,env,post,speed,swing,walking,shock,down,read,
 headTilt:-.13*shock+.043*swing+.1*down+.09*read*S(6*t)-.14*speed-.12*face.smile+.095*pulse(12.94,13.15,13.15,13.42),
 scarf:spring(u=>S(keys(u-.15,turn)*pi/180)*(1+.48*speed),t,14)}
}




function draw(K,P,prop,style={}){
const {headWidth=.91,headHeight=.93,bodyWidth=1.025,legWidth=8,armWidth=9}=style
const {at,c,ink,path,oval,line,link,text}=K,{hip,neck,feet,arms,bag,lean,body,scarf,flap,swing}=P
let z=C(body),side=S(body),profile=Math.abs(side),cream='#fff3d3',teal='#167879'
for(let f of feet){
 let a={x:hip.x+f.i*(10+15*Math.abs(C(P.pelvis)))*(P.legFacing??1),y:hip.y}
 let d=S(P.pelvis),k=solve(a,f,89,89,-d-f.i*.5*Math.abs(C(P.pelvis))*(1-Math.abs(d)))
 link(a,k,f,legWidth,f.i*d>0?"#594459":ink)
 let turn=d+.66*f.i*(1-Math.abs(d)),x=15+15*Math.max(0,turn),l=-15+15*Math.min(0,turn)
 at(f.x,f.y-Math.max(0,Math.sin(f.roll)*(f.roll>0?x:l)),f.roll,()=>{
 path('M-12 -10 Q0 -6 12 -10 Q13 -5 '+(x-5)+' -3 Q'+x+' -2 '+x+' 8 L'+(x-2)+' 13 H'+(l+2)+' Q'+(l-5)+' -1 -12 -10Z','#693739',ink,3.5)
 path('M'+l+' 6 Q0 9 '+x+' 6 l-2 7 H'+(l+2)+'Z','#ffc87d',ink,2)
 line('M-3 -6 l6 3 M-4 -2 l6 3',2,cream)
 })
}
function arm(A,layer=0){
 const {a,p,i,control,curl,spread,pinch}=A
 const elbow=solve(a,p,71,70,-i*(.81+.19*control))
 // Project towards the viewer when the wrist comes close to the shoulder.
 const fold=control*ease((119-Math.hypot(p.x-a.x,p.y-a.y))/82)
 elbow.x+=(a.x+32*i+(p.x-a.x)*.4-elbow.x)*fold
 elbow.y+=(a.y+57-elbow.y)*fold
 if(layer!==2){
 link(a,elbow,p,armWidth)
 at(a.x,a.y,angle(a,elbow),()=>{
 path('M-14 0 Q-12 -21 11 -11 Q21 0 13 39 H-14Z','#ffb83c',ink,3)
 path('M-15 31 H15 V42 H-15Z','#ffe099',ink,2.6)
 })
 }
 if(layer===1){hand(K,p,angle(elbow,p),i,.72,0,0);return}
 let t=angle(elbow,p)
 hand(K,p,t+.12*P.swing*(1-pinch),i,curl*(1-spread)*(1-pinch)+.57*pinch,spread,pinch)
}
let behind=A=>A.i*side>.46&&A.control<.001&&P.shock<.1
arms.filter(behind).forEach(a=>arm(a))
at(neck.x,neck.y,.15*side,()=>{
 let h=8*S(12*P.t)*(P.walking+P.speed)
 path('M0 0 Q-42 6 -95 '+(19+h)+' l14 8 -8 14 Q-42 42 0 18Z',teal)
 line('M-70 20 l5 14',3,'#88ecd1')
},scarf||.001,1)
at(hip.x,hip.y,lean,()=>{
 path('M-51 -19 L51 -19 L48 10 Q27 21 2 12 L0 3 L-3 12 Q-31 17 -49 10Z','#283552',ink,4)
 path('M-52 -122 Q-49 -150 -26 -151 H28 Q51 -150 52 -119 C53 -85 67 -37 54 -10 Q0 9 -55 -10 C-65 -44 -50 -92 -52 -122Z','#ffb747',ink,4)
 path('M-50 -119 Q-58 -57 -37 -20 Q-6 -6 55 -20 L53 -11 Q0 6 -54 -11 Q-64 -54 -50 -119','#e9942c',null)
 line('M-53 -18 Q0 -3 53 -18',1.7,'#b86429')
 if(z>0)at(side*43,-132,0,()=>{line('M0 0 V117',2,'#bd6522');for(let j=1;j<=4;j++)oval(5,22*j+5,2.4,2.5,'#7f4025')
 path('M9 36 H42 V63 L25 68 L10 63Z','#efa137','#9d5628',1.8);line('M11 41 H41',2,cream)
 },z,1)
 else line('M-50 -111 Q0 -78 50 -111 M0 -94 V-18',2,'#bf722e')
 path('M-49 -145 Q-7 -115 48 -144 L41 -120 Q1 -98 -46 -125Z',teal)
 line('M-37 -127 Q-1 -109 36 -127',2.7,'#81dfc8')
},bodyWidth-.19*profile,(hip.y-neck.y)/145/C(lean))
const width=ease((z+.73)/.82)
function satchel(fn){if(width>.001)at(bag.x,bag.y,0,fn,width,1)}
let strap='M'+(neck.x-41*z)+' '+(neck.y+11)+' L'+bag.x+' '+bag.y
line(strap,16);line(strap,11,'#884535');line(strap,1.6,'#ffe09a')
satchel(()=>{
 path('M-43 -31 H43 V28 H-43Z','#522b30')
 if(flap>.5)at(0,-30,0,()=>path('M-43 0 H43 V29 Q0 46 -43 29Z','#934029'),1,1-2*flap)
})
at(P.head.x,P.head.y,0,()=>face(K,{x:0,y:0},P.yaw,P.headTilt,P.face),headWidth,headHeight)
const under=a=>a.pinch>.6
 arms.filter(under).forEach(a=>arm(a,1))
if(prop&&(P.propVisible))prop(K,P)
satchel(()=>{
 path('M-44 -25 Q0 -18 44 -25 L43 28 Q43 37 31 37 H-32 Q-44 37 -44 25Z','#a34a2c')
 line('M-38 -15 V28 H37 V-15',1.5,'#f99453')
 if(flap<.5)at(0,-30,0,()=>{
 path('M-44 0 H44 V29 Q0 46 -44 29Z','#c56435')
 path('M-7 21 H7 V43 H-7Z','#75312a',ink,2);line('M-9 28 H9 V39 H-9Z',3,'#ffda76')
 },1,1-2*flap)
})
arms.filter(A=>!behind(A)).forEach(a=>arm(a,under(a)?2:0))
}



function letter({at,path,line,text,c},P){
 c.save()
 if(P.t>11.9){c.beginPath();c.rect(0,0,2000,426);c.clip()}
 at(P.env.x,P.env.y,P.rot,()=>{
 path('M-49 -33 H49 V33 H-49Z','#fffbe3')
 for(let i=-45;i<45;i+=12)for(let y of [-29,29])line('M'+i+' '+y+' l4 -2',3,i%24===-21?'#cf3931':'#1f7189')
 text('EXPRESS',0,5,15,'#b42b29')
 line('M-17 13 H17 M-13 18 H13',2,'#90775f')
 },P.size,P.size)
 c.restore()
}
export {world,kit,hand,face,solve,gait,keys,spring,draw,pose,letter,walk,run}
