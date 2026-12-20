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
module.exports=world