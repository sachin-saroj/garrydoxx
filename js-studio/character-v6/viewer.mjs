import {signature,act,cast,track,choice,stride,ramp} from './acting.mjs'
import {role} from './roles.mjs'
const sel=document.querySelector('select'),canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
for(const who of cast)sel.add(new Option(who.id+' · '+who.name,who.id))
sel.value='C033'
const scrub=document.querySelector('input'),pause=document.querySelector('button')
const mode=document.querySelector('#mode')
mode.onchange=()=>{start=performance.now();scrub.value=0;paint(0)}
sel.onchange=()=>paint(Number(scrub.value))
let start=performance.now(),playing=true
pause.onclick=()=>{playing=!playing;pause.textContent=playing?'Pause':'Play';start=performance.now()-Number(scrub.value)*1000}
scrub.oninput=()=>{playing=false;pause.textContent='Play';paint(Number(scrub.value))}
const score={finish:4.27,attention:[[0,[1,0]],[.67,[.87,.3]],[.8,[1,.94]],[1.76,[1,.94]],[2.32,[.8,.44]],[2.48,[1,-.4]],[3.44,[1,.53]],[3.86,[1,-.08]],[4.31,[0,0]],[4.84,[0,0]]],
accents:[[.84,-1],[1.41,.68],[2.42,-.8],[3.23,.8],[3.98,-.74]],
tracks:{bend:[[0,0],[1.04,0],[1.53,.87],[1.74,.87],[2.13,0]],r:[[0,[24,-54]],[1,[23,-49]],[1.55,[42,-19]],[1.71,[42,-19]],[2.15,[31,-82]],[2.42,[29,-79]],[2.8,[20,-69]],[3.26,[45,-68]],[3.51,[45,-68]],[3.94,[22,-43]]]},
states:{expr:[[0,'Determined'],[.8,'Surprised'],[1.29,'Focussed'],[2.16,'Confused'],[2.56,'Hopeful'],[3.87,'Relieved'],[4.32,'Smug']],rPose:[[0,'Relaxed'],[1.07,'Open palm'],[1.49,'Pinch'],[3.5,'Open palm'],[3.92,'Relaxed']]}}
function paint(t,id=sel.value){
 c.setTransform(3,0,0,3,0,0);c.fillStyle='#eddfbb';c.fillRect(0,0,380,230);c.fillStyle='#b8cfc8';c.fillRect(0,0,380,195)
 for(let i=0;i<15;i++){c.fillStyle='#937763';c.fillRect(i*30,194,25,1)}
 const style=role(id),d=72*ramp(t,0,1.05/style.rate**.32),walk=stride(d),ease=ramp(t,.7,1.02)
 const X=47+d,who=cast.find(o=>o.id===id)
 if(mode.value==='solo'){
 const o=signature(id,t)
 act(c,who,t,153,192,1.07,{},{...o})
 c.fillStyle='#142638';c.font='bold 10px Arial';c.fillText(style.mood.toUpperCase(),253,62)
 style.moves.forEach((m,i)=>{c.fillStyle=Math.abs(t-[.77,2.28,3.84][i])<.62?'#ad3320':'#304252';c.fillText(m.toUpperCase(),253,95+19*i)})
 return 0
 }
 const size=who.build==='child'?1.15:1
 const a=act(c,who,t,X,194,size,score,t<1.02?{...walk,r:[walk.r[0]*(1-ease)+23*ease,walk.r[1]*(1-ease)-49*ease]}:{})
 const A=a.point('handR')||[X+43,126]
 const b=act(c,id==='C025'?'C026':'C025',t,207,194,1,{turn:-1,attention:[[0,[1,.1]],[1.09,[.84,.97]],[2.04,[1,.64]],[3.04,[1,.64]],[3.88,[1,-.13]]],accents:[[2.09,-.7],[3.42,1],[4.12,-.7]],states:{expr:[[0,'Suspicious'],[2.04,'Curious'],[3.34,'Shocked'],[3.9,'Happy']]},tracks:{r:[[0,[24,-44]],[2.46,[21,-52]],[3.24,[207-A[0]-14,A[1]-194]],[3.48,[207-A[0]-14,A[1]-194]],[3.91,[33,-91]],[4.65,[35,-68]]] }},{rPose:'Pinch'})
 const B=b.point('handR')
 let [x,y]=t<1.55?[161,183]:t<3.39?[A[0]+7,A[1]]:[B[0]-7,B[1]]
 if(t<1.55&&t>1.38){let u=ramp(t,1.38,1.55);x+=(A[0]-x)*u;y+=(A[1]-y)*u}
 c.fillStyle='#bb3538';c.fillRect(x-7,y-11,15,21);c.fillStyle='#fff0bc';c.fillRect(x-7,y-6,15,5)
 c.fillStyle='#1b3541';c.font='bold 10px Arial';c.fillText(choice(t,[[0,'APPROACH'],[.8,'NOTICE'],[1.25,'PICK UP'],[2.19,'CHECK'],[2.83,'OFFER'],[3.42,'RECEIVE'],[4.3,'REACT']]),275,58)
 c.font='bold 8px Arial';c.fillText(style.mood.toUpperCase(),268,100);style.moves.forEach((m,j)=>c.fillText((j+1)+'   '+m,268,118+j*13))
 c.font='9px Arial';c.fillText(t.toFixed(2)+' s',275,75)
 return Math.hypot(A[0]+14-B[0],A[1]-B[1])
}
window.probe=()=>{
 playing=false
 mode.value='exchange';let tests=[]
 for(let spec of cast){
 let set=new Set(),gap=0
 for(let t of [.41,.83,1.54,2.23,3.39,4.52]){
 let d=paint(t,spec.id);if(t===3.39)gap=d
 const px=c.getImageData(35,26,478,564).data;let hash=0;for(let i=0;i<px.length;i+=124)hash=(hash*31+px[i])|0
 set.add(hash)
 }
 tests.push([spec.id,set.size,gap,role(spec.id).moves.join('/')])}
 mode.value='solo'
 for(const [i,spec] of cast.entries()){
 const poses=new Set()
 for(let t of [.77,2.28,3.84]){
 paint(t,spec.id)
 const px=c.getImageData(170,36,558,552).data
 let hash=0;for(let n=0;n<px.length;n+=92)hash=(hash*31+px[n])|0
 poses.add(hash)}
 tests[i].push(poses.size)}
 return tests
}
function loop(){if(playing){const t=(performance.now()-start)/1000%4.95;scrub.value=t;paint(t)}requestAnimationFrame(loop)}
loop()
