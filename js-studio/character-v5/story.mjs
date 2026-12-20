import {act,track,choice,ramp,mix,stride,handoff} from './acting.mjs'
function countInsert(c,t){
 const q=5*Math.min(1,Math.max(0,(t-27.47)/1.74))
 at(c,0,-112,-.03,()=>{
 rect(c,-128,-189,256,380,'#95482b')
 for(let j=-6;j<7;j++){rect(c,-132,j*34,264,34,j%2?'#bd7442':'#b26738',0,'#673121')
 for(let z=0;z<11;z++)rect(c,98*Math.sin(z*75+j),j*34+z*3,20+17*Math.cos(z),.45,'#ffbf713d',0,null)}
 rect(c,-51,17,102,95,'#fff4d2',2)
 for(let i=0;i<7;i++)rect(c,-49,33+i*11,98,.55,'#8ba8bb',0,null)
 txt(c,'DAILY  COUNT',0,30,10,ink)
 const step=Math.floor(q),x=-44+22*Math.min(4,step+ramp(q-step,.62,1))
 for(let j=0;j<5;j++){
 const push=ramp(q,j,j+.68)
 at(c,-44+22*j,-22-26*push,(1-push)*.19*(j-2),()=>{c.scale(1.19,1.19);pack(c,j+1)})
 if(push>.1)at(c,j===4?23:-36+14*j,45,j===4?1.35:.09,()=>rect(c,0,0,2.4,(j===4?65:26)*push,'#253b6a',1,null))
 }
 const phase=q-Math.floor(q)
 at(c,x-22*ramp(q,4.8,5),-7-26*(ramp(phase,0,.68)-ramp(phase,.69,1))+62*ramp(q,4.79,5),0,()=>{
 const p=new Path2D('M16 211 Q54 80 16 33 L-1 33 Q26 74 -5 211Z')
 c.fillStyle=ink;c.fill(p)
 rect(c,-6,9,22,30,'#fff5df',8)
 rect(c,-6,-7,8,29,'#fff5df',4)
 for(let j=0;j<3;j++)rect(c,1+j*6,8+j*2,6,15,'#fff5df',3)
 rect(c,-11,18,9,15,'#fff5df',4)
 })
 })
}
const ink='#20182c',gold='#ffcf49',red='#bf2540'
function at(c,x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
function rect(c,x,y,w,h,color,r=1,stroke=ink){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.85;c.stroke()}}
function txt(c,s,x,y,size,color){c.fillStyle=color;c.font='900 '+size+'px Arial';c.textAlign='center';c.fillText(s,x,y)}
function pack(c,num=0){
 let b=num?['','#8277bf','#de8746','#5eac92','#c74754','#4285ac'][num]:red
 rect(c,-9,-13,18,26,b,.7)
 for(let y of [-12,10])rect(c,-8,y,16,1.5,gold,0,null)
 if(num){txt(c,String(num),0,4,11,'white');c.beginPath();c.moveTo(-8,-9);c.lineTo(6,-5);c.lineTo(-5,8);c.strokeStyle='#ffffff85';c.stroke()}
 else{rect(c,-8,-7,16,9,'#fff2bd',1,null);txt(c,'CHIK',0,.2,6.1,red);txt(c,'✦',0,8,7,gold)}
}
function fan(c,u){for(let j=0;j<5;j++)at(c,(j-2)*14*u,-9+Math.abs(j-2)*3,(j-2)*.23*u,()=>pack(c,j+1))}
const child='C033',clerk='C026',boss='C025'
export function sceneAt(c,t,stats){
 const k=(...a)=>track(t,a),e=(a,b)=>ramp(t,a,b),v=(...a)=>choice(t,a)
 const eye=[[0,[.9,.64]],[19.74,[.8,.7]],[20.04,[1,-.64]],[20.58,[.8,.6]],[21.63,[.5,.45]],[22.18,[0,0]]]
 let view=[0,88,188,0]
 function play(id,x,s,turn,expr,attention,accents,opts,y=0,speech=[]){return act(c,id,t,x,y,s,{turn,attention,accents,speech}, {expr,...opts})}
 if(t<22.73){
 const q=e(19.43,20.19),give=e(20.42,21.46),away=e(21.52,22.5)
 const pr=k([17.75,[25,-53]],[18.1,[21,-47]],[18.62,[36,-66]],[19.1,[37,-69]],[19.56,[34,-73]],[20.14,[45,-68]],[20.24,[45,-68]],[20.47,[33,-56]],[21.47,[46,-73]],[21.64,[44,-66]],[22.22,[27,-81]],[22.73,[32,-78]])
 const approach=e(17.78,18.57),dash=stride(56*approach,18)
 const a=play(child,-102+56*approach,1,1,v([0,'Determined'],[19.93,'Hopeful'],[21.44,'Surprised'],[21.82,'Delighted']),eye,[[18.54,1],[20.16,1],[21.53,-1]],{...dash,r:pr,rPose:'Pinch',l:k([0,[-21,-45]],[18.38,[-15,-50]],[19.06,[12,-71]],[19.76,[-24,-51]],[21.53,[-16,-45]],[22.25,[6,-74]]),hipBob:away*4+(1-approach)*dash.hipBob*2,tilt:.18*(1-approach)+.13*q-.16*away})
 const b=play(clerk,48,1,-1,v([0,'Curious'],[19.65,'Focussed'],[20.62,'Happy']),[[0,[.9,.55]],[20.29,[-.6,1]],[20.7,[1,.6]]],[[20.09,1],[20.82,-.8]],{r:k([0,[26,-54]],[19.46,[21,-63]],[20.15,[49,-68]],[20.23,[49,-68]],[20.6,[2,-65]],[21.45,[48,-73]],[21.76,[40,-67]],[22.38,[25,-57]]),l:[-21,-46],rPose:'Pinch',tilt:.08*q})
 const A=a.point('handR'),B=b.point('handR')
 if(Math.abs(t-20.15)<.02)stats.returns=Math.hypot(A[0]-B[0],A[1]-B[1]);if(t<20.18)at(c,...A,0,()=>fan(c,e(18.08,18.76)*(1-.85*q)))
 else {let dest=mix(B,[54,-57],e(20.51,20.65));at(c,...dest,0,()=>fan(c,.14))}
 if(t>=20.67){const h=handoff(t,b,a,21.47)
 if(Math.abs(t-21.47)<.018)stats.exchange=h.gap
 at(c,...h.socket,-.18+give*.19,()=>pack(c))}
 view=k([17.8,[-46,83,222,12]],[18.6,[-5,85,181,4]],[19.18,[-6,84,186,-6]],[20.3,[0,87,184,-12]],[21.43,[0,90,171,0]],[22.6,[-44,92,123,8]])
 }else if(t<26.04){
 const laugh=e(23.21,23.48)-e(24.03,24.37),shake=laugh*Math.sin((t-23.2)*27)
 play('C034',56,.94,-1,v([0,'Confused'],[23.53,'Laughing tears'],[24.68,'Smug']),[[0,[1,0]],[23.6,[.7,.5]]],[[23.72,-1],[24.04,-1]],{r:[22,-79],rPose:'Fist',headTilt:.09*shake,hipBob:shake*2})
 play(boss,-34,1,1,v([0,'Suspicious'],[23.23,'Laughing tears'],[24.24,'Smug'],[25.33,'Arrogant']),[[0,[1,.1]],[23.48,[.1,-.9]],[24.25,[-.8,.6]],[25.4,[0,0]]],[[23.41,-1],[24.4,1],[25.54,1.2]],{hipBob:shake*4,tilt:-.21*laugh+.04*shake,headTilt:-.2*laugh+.06*shake,l:[-13,-61],r:k([0,[21,-53]],[23.24,[38,-69]],[23.56,[13,-87]],[24.17,[13,-84]],[24.5,[53,-86]],[25.28,[49,-88]],[25.7,[43,-50]]),rPose:t>24.2?'Point':'Fist'},0,[[24.21,24.49],[24.58,24.97],[25,25.21],[25.22,25.59],[25.61,25.89]])
 view=k([22.72,[9,99,197,-14]],[23.53,[-5,100,181,-3]],[24.37,[-32,98,126,10]],[26.04,[-32,101,123,10]])
 }else if(t<30.03){
 const n=e(27.1,29.52)*5
 const hand=play(clerk,-20,1,1,v([0,'Deadpan'],[26.6,'Thinking'],[27.31,'Focussed'],[29.37,'Realisation']),[[0,[0,0]],[26.71,[.5,.96]],[27.85,[1,1]],[29.3,[.6,.4]],[29.61,[0,0]]],[[26.86,.8],[29.48,-1]],{l:[-11,-66],tilt:.14+.06*Math.sin(n*Math.PI*2),r:[19+6*n,-60-8*Math.abs(Math.sin(Math.PI*n))],rPose:'Point',headTilt:.085*Math.cos(n*6)})
 for(let j=0;j<5;j++)at(c,-25+20*j,-58,.08*(j-2),()=>pack(c,j+1))
 view=k([26,[-22,103,144,5]],[27.38,[7,78,166,-8]],[29.18,[16,74,155,1]],[29.93,[-19,91,190,12]])
 if(t>=27.41&&t<29.35){countInsert(c,t);view=[0,106,116,0]}
 }else if(t<33.38){
 const order=['C005','C009','C003','C032','C006','C033','C028']
 for(let j=0;j<order.length;j++){
 const dir=j%2?1:-1,delay=j*.094,u=e(30.04+delay,31.42+delay),grab=e(30.13+delay,30.47+delay)-e(30.51+delay,30.91+delay),shout=e(31.56+delay,31.94+delay)
 const x0=[-120,131,10,-41,67,-105,110][j],x=x0*(1-.39*u),s=j<3?.76:1,base=j<3?-45:0
 const w=stride(Math.abs(x-x0)/s)
 let a=play(order[j],x,s,dir,v([0,'Curious'],[30.36+delay,'Determined'],[31.61+delay,'Impatient']),[[0,[.7,.9]],[30.95+delay,[1,-.5]],[32.19+delay,[0,0]]],[[31.88+delay,-.8],[32.45+delay,1]],{...w,tilt:.08+.41*grab,bend:grab*.95,r:mix([32,-21],[24+8*Math.sin(t*8+j),-115+8*Math.sin(t*16+j)],Math.max(shout,u*.53)),rPose:'Pinch',hipBob:w.hipBob+shout*3*Math.sin(12*t+j)},base,[[31.85+delay,32.14+delay],[32.22+delay,32.58+delay]])
 const p=a.point('handR')
 at(c,...mix([x0+dir*34*s,base-12*s],p,e(30.39+delay,30.57+delay)),.21*dir,()=>pack(c,1+j%5))
 }
 view=k([30,[0,67,272,33]],[31.54,[0,84,242,0]],[32.7,[1,98,183,-28]],[33.38,[-6,93,201,-20]])
 }else{
 const pull=e(33.83,34.36),raise=e(34.44,35.13),place=e(35.19,35.83),drop=e(35.86,36.19)
 let a=play(boss,0,1,1,v([0,'Shocked'],[33.93,'Worried'],[34.67,'Exhausted'],[35.76,'Embarrassed']),[[0,[-1,0]],[33.72,[.6,1]],[34.95,[0,1]],[35.73,[0,0]]],[[33.57,-1],[34.85,-1],[35.79,1]],{bend:.8*(pull-raise),r:[29+17*drop,-70+37*pull-60*raise+29*place],l:[-29-17*drop,-70+37*pull-60*raise+29*place],rPose:'Open palm',lPose:'Open palm',headTilt:.06*Math.sin(t*11)*(1-raise)})
 if(t>34.27)at(c,0,-27-60*raise+25*place,0,()=>{
 for(let j=-2;j<=2;j++)at(c,j*13,-8+(j%2)*4,j*.14,()=>pack(c))
 rect(c,-32,-3,64,19,'#cb8949');txt(c,'CHIK',0,11,13,'#6e221c')
 })
 view=k([33.38,[0,108,124,12]],[34.49,[0,65,176,3]],[35.08,[0,91,167,0]],[36.21,[0,92,143,-4]])
 }
 return view
}
