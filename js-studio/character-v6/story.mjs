import {crowd} from './blocking.mjs'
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
 if(push>.001)at(c,j===4?23:-36+14*j,45,j===4?1.35:.09,()=>rect(c,0,0,2.4,(j===4?65:26)*push,'#253b6a',1,null))
 }
 // The pen tip follows the exact last point of each tally.
 const j=Math.min(4,step),progress=ramp(q,j,j+.68),length=(j===4?65:26)*progress,angle=j===4?1.35:.09
 const tip=[(j===4?23:-36+14*j)-Math.sin(angle)*length,45+Math.cos(angle)*length]
 const next=j===3?23:-36+14*(j+1)
 const [px,py]=mix(tip,[next,45],j===4?0:ramp(q-j,.68,1))
 at(c,px,py,-.86,()=>{
 rect(c,-1,33,11,159,ink,5);rect(c,-2,6,4,56,'#214c80',1)
 rect(c,-1,8,1,49,'#78d1ee',0,null)
 const tip=new Path2D('M0 0 L-2 7 H2 Z');c.fillStyle=ink;c.fill(tip)
 rect(c,-8,17,19,32,'#fff3de',7)
 for(let i=0;i<3;i++)rect(c,-10,17+6*i,15,6,'#fff3de',3)
 rect(c,2,12,7,22,'#fff3de',3)
 })
 const phase=q-Math.floor(q)
 at(c,x-135*ramp(q,4.73,5),-7-26*(ramp(phase,0,.68)-ramp(phase,.69,1))-17*ramp(q,4.79,5),0,()=>{
 const p=new Path2D('M-182 94 Q-58 60 12 33 L-1 33 Q-78 56 -182 77Z')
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
 else{rect(c,-8,-7,16,9,'#fff2bd',1,null);txt(c,'CHIK',0,.2,6.1,red);txt(c,'ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦',0,8,7,gold)}
}
function fan(c,u){for(let j=0;j<5;j++)at(c,(j-2)*14*u,-9+Math.abs(j-2)*3,(j-2)*.23*u,()=>pack(c,j+1))}
const child='C033',clerk='C026',boss='C025'
export function sceneAt(c,t,stats,grips,layers,cinema=false){
 const k=(...a)=>track(t,a),e=(a,b)=>ramp(t,a,b),v=(...a)=>choice(t,a)
 const eye=[[0,[.9,.64]],[19.74,[.8,.7]],[20.04,[1,-.64]],[20.58,[.8,.6]],[21.63,[.5,.45]],[22.18,[0,0]]]
 let view=[0,88,188,0]
 function play(id,x,s,turn,expr,attention,accents,opts,y=0,speech=[]){return act(c,id,t,x,y,s,{turn,attention,accents,speech}, {expr,...opts})}
 if(t<22.73){
 const q=e(19.43,20.19),give=e(20.42,21.46),away=e(21.52,22.5)
 const [used,fresh]=grips,arrive=e(17.8,18.57),x=-99+53*arrive
 const hand=(j,X,d)=>{const [a,b]=[used.points[j],fresh.points[j]],u=used.holds[j],w=fresh.holds[j]
 const idle=j?(cinema?[23,-53]:[15,-36]):[26,-51]
 return mix(mix(idle,[(a[0]-X)*d,a[1]],u),[(b[0]-X)*d,b[1]],w)}
 const a=play(child,x,1,1,v([0,'Determined'],[19.89,'Hopeful'],[21.37,'Surprised'],[21.86,'Delighted']),eye,[[18.52,1],[20.12,.85],[21.6,-1]],{...stride(53*arrive,53/3,cinema),meshHandR:cinema&&Math.max(used.holds[0],fresh.holds[0])>.86,r:hand(0,x,1),rPose:'Pinch',l:cinema?k([0,[-24,-45]],[18.58,[-24,-52]],[19.32,[-9,-48]],[20.15,[-28,-49]],[22.3,[-9,-52]]):k([0,[-24,-45]],[18.6,[-14,-62]],[19.18,[9,-68]],[20.15,[-28,-49]],[22.3,[2,-67]]),tilt:.14*(1-arrive)+.09*q-.19*away})
 const b=play(clerk,48,1,-1,v([0,'Curious'],[19.7,'Focussed'],[20.71,'Happy']),[[0,[.9,.55]],[20.29,[-.6,1]],[20.7,[1,.6]]],[[20.09,1],[20.82,-.8]],{meshHandR:cinema&&Math.max(used.holds[1],fresh.holds[1])>.86,r:hand(1,48,-1),l:[-16,-52],rPose:'Pinch',tilt:.12*q-.24*(e(20.27,20.61)-e(20.74,21.03)),bend:.51*(e(20.37,20.68)-e(20.82,21.08))})
 for(let [i,obj] of [used,fresh].entries())for(let j of [0,1])if(obj.holds[j]===1){
 const p=[a,b][j].point('handR'),target=obj.points[j]
 stats.errors.push([t,i,j,Math.hypot(p[0]-target[0],p[1]-target[1])])}
 }else if(t<26.04){
 const laugh=e(23.21,23.48)-e(24.03,24.37),shake=laugh*Math.sin((t-23.2)*27)
 play('C034',56+(cinema?28*e(23.98,24.51):0),.94,-1,v([0,'Confused'],[23.53,'Laughing tears'],[24.68,'Smug']),[[0,[1,0]],[23.6,[.7,.5]]],[[23.72,-1],[24.04,-1]],{r:cinema?k([22.73,[21,-50]],[23.45,[40,-68]],[23.87,[12,-87]],[24.86,[24,-53]]):[22,-79],rPose:'Fist',headTilt:.09*shake,hipBob:shake*2})
 play(boss,-34,1,1,v([0,'Suspicious'],[23.23,'Laughing tears'],[24.24,'Smug'],[25.33,'Arrogant']),[[0,[1,.1]],[23.48,[.1,-.9]],[24.25,[-.8,.6]],[25.4,[0,0]]],[[23.41,-1],[24.4,1],[25.54,1.2]],{hipBob:shake*4,tilt:-.21*laugh+.04*shake,headTilt:-.2*laugh+.06*shake,l:[-13,-61],r:k([0,[21,-53]],[23.24,[38,-69]],[23.56,[13,-87]],[24.17,[13,-84]],[24.5,[48,-86]],[25.28,[49,-88]],[25.7,[43,-50]]),rPose:t>24.2?'Point':'Fist'},0,[[24.21,24.49],[24.58,24.97],[25,25.21],[25.22,25.59],[25.61,25.89]])
 view=k([22.72,[9,99,197,-14]],[23.53,[-5,100,181,-3]],[24.37,[-32,98,126,10]],[26.04,[-32,101,123,10]])
 }else if(t<30.03){
 const n=e(27.1,29.52)*5
 const hand=play(clerk,-20,1,1,v([0,'Deadpan'],[26.6,'Thinking'],[27.31,'Focussed'],[29.37,'Realisation']),[[0,[0,0]],[26.71,[.5,.96]],[27.85,[1,1]],[29.3,[.6,.4]],[29.61,[0,0]]],[[26.86,.8],[29.48,-1]],{l:[-11,-66],tilt:.14+.06*Math.sin(n*Math.PI*2),r:[19+6*n,-60-8*Math.abs(Math.sin(Math.PI*n))],rPose:'Point',headTilt:.085*Math.cos(n*6)})
 for(let j=0;j<5;j++)at(c,-26+19*j,-58,.08*(j-2),()=>pack(c,j+1))
 view=k([26,[-22,103,144,5]],[27.38,[7,78,166,-8]],[29.18,[16,74,155,1]],[29.93,[-19,91,190,12]])
 if(t>=27.41&&t<29.35){countInsert(c,t);view=[0,106,116,0]}
 }else if(t<33.38){
 crowd(c,t,pack,stats,layers,cinema)
 }else{
 const pull=e(33.83,34.36),raise=e(34.44,35.13),place=e(35.19,35.83),drop=e(35.86,36.19)
 const box=grips[2],wrists=box.points.map((p,i)=>mix([i?32:-32,-69+34*pull-26*raise],p,box.holds[i]))
 const a=play(boss,0,1,1,v([0,'Shocked'],[33.93,'Worried'],[34.67,'Exhausted'],[35.76,'Embarrassed']),[[0,[-1,0]],[33.72,[.6,1]],[34.95,[0,1]],[35.73,[0,0]]],[[33.57,-1],[34.85,-.7],[35.79,1]],{bend:.91*(pull-raise),tilt:-.49*(pull-raise),r:wrists[1],l:wrists[0],rPose:'Open palm',lPose:'Open palm',headTilt:.05*Math.sin(t*10)*(pull-raise)})
 for(let j of [0,1])if(box.holds[j]===1){const p=a.point(j?'handR':'handL'),b=box.points[j];stats.errors.push([t,2,j,Math.hypot(p[0]-b[0],p[1]-b[1])])}
 view=k([33.38,[0,108,124,12]],[34.49,[0,65,176,3]],[35.08,[0,91,167,0]],[36.21,[0,92,143,-4]])
 }
 return view
}
