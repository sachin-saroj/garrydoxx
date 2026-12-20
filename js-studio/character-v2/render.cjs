const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),draw=require('./puppet.js')
const canvas=createCanvas(1080,1920),c=canvas.getContext('2d'),bg=createCanvas(1080,1920),b=bg.getContext('2d')
b.scale(2,2);c.scale(2,2)
function rect(x,y,w,h,col){b.fillStyle=col;b.fillRect(x,y,w,h)}
function poly(s,col){b.fillStyle=col;b.fill(new Path2D(s))}
function grad(y,h,...cols){let g=b.createLinearGradient(0,y,0,y+h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
rect(0,0,540,960,grad(0,660,'#70c7d7','#ffe1a5'))
for(let x of [-100,145,385])poly('M'+x+' 418 q14 -25 43 -19 q30 -64 91 -9 q56 -7 62 28Z','#fffbe767')
let seed=193
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let x=-10;x<540;x+=45){let y=462+rand()*66;rect(x,y,48,120,'#86a5a5');rect(x+4,y-4,40,7,'#739298');for(let j=0;j<3;j++)rect(x+6+j*13,y+11,8,17,'#729196')}
for(let i=0;i<100;i++){b.beginPath();b.arc(rand()*550,507+rand()*65,rand()*31+15,0,Math.PI*2);b.fillStyle=i%3?'#608f82':'#7caa88';b.fill()}
rect(0,536,540,131,'#406473');rect(0,545,540,98,'#479199');rect(0,602,540,15,'#ffe4ac')
for(let x=-50;x<580;x+=86){
 rect(x,527,84,16,'#9fb8b3');rect(x+9,553,63,40,'#b3d6cd');rect(x+12,556,57,34,'#325567');rect(x+39,554,3,38,'#aac7bc')
 poly('M'+(x+17)+' 558 h24 l-22 30 h-7 v-23Z','#8dd3d133')
 rect(x+2,544,2,98,'#30707b')
}
rect(0,649,540,311,grad(649,311,'#efc394','#de986f','#bc785f'))
for(let y of [653,679,721,783,878])rect(0,y,540,2,'#a063574d')
for(let x=-500;x<=1100;x+=180)poly('M'+(270+(x-270)*.3)+' 650 L'+x+' 960 h3 L'+(271+(x-270)*.3)+' 650Z','#8d535337')
rect(0,650,540,8,'#ffdc87')
poly('M0 0 H540 V92 Q290 68 0 123Z','#244252')
for(let i=0;i<16;i++)rect(i*36,10,5,69,'#375664')
rect(0,72,540,24,'#192f40');rect(0,96,540,7,'#bf6d48');rect(0,103,540,5,'#ffcf87')
for(let i of [0,1]){
 b.save();if(i){b.translate(540,0);b.scale(-1,1)}
 poly('M0 106 H194 C90 133 23 191 0 256Z','#315463')
 poly('M31 116 H129 Q65 139 31 183Z','#8fcfd4')
 rect(-6,101,31,607,'#2a5060');rect(16,115,7,582,'#57767a')
 rect(0,200,33,14,'#e19c58');rect(0,643,37,71,'#345160');b.restore()
}
rect(71,105,4,39,'#354756');rect(148,105,4,39,'#354756')
rect(52,139,120,81,'#254555');rect(56,143,112,73,'#ffd384');rect(59,146,106,67,'#264455')
b.textAlign='center';b.fillStyle='#ffeaaf';b.font='bold 12px Arial';b.fillText('PLATFORM',112,161);b.font='bold 43px Arial';b.fillText('02',112,202)
poly('M0 819 L540 717 V765 L0 888Z','#fff6bd44');poly('M0 944 L540 823 V960 H0Z','#723f4933')
rect(0,0,540,960,'#ffefcf26')
let cached=createCanvas(1080,1920),cc=cached.getContext('2d');cc.filter='blur(4px)';cc.drawImage(bg,0,0)

const {pose}=require('./delivery'),{kit,keys,ease}=require('./rig'),K=kit(c,Path2D)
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
function frame(f){
 let t=f/30,P=pose(t),k=a=>keys(t,a),{at,oval,path,line,text}=K
 let screen=k([0,140,2.4,274,3.6,274,5,270,7.5,270,8.8,181,11.5,188,13.6,192])
 let dx=screen-(t<2.37||t>8.76&&t<11.47?P.hip.x-14*ease((t-11.1)/.37):t<8.76?320:1310),zoom=k([0,1.03,2.3,1,3.4,1.18,4.1,1.12,5.95,1.58,7.43,1.68,8.76,1,11.41,1,12.2,1.13,13.59,1.19])
 c.save();c.translate(270,440);c.scale(zoom,zoom);c.translate(-270,-440)
 for(let j=-1;j<=1;j++)c.drawImage(cached,(dx*.54)%540+j*540,0,541,960)
 c.translate(dx,0)
 for(let j=-6;j<=14;j++)line('M'+(j*101)+' 655 l-97 315',1.5,'#7a363333')
 oval(1468,749,108,13,'#63362b66')
 at(1468,426,0,()=>{
 path('M-65 -60 Q0 -142 65 -60 V307 H-65Z','#cb3830','#60263a',4)
 path('M38 -66 L65 -60 V308 H38Z','#a1282b',null)
 path('M-76 -64 H76 V-46 H-76Z M-74 292 H74 V320 H-74Z','#4d3435')
 line('M-56 -42 V285',5,'#f96d47')
 path('M-56 -7 H56 V8 H-56Z','#28152a')
 text('POST',0,61,31,'#ffeaa1')
 path('M-30 85 H30 V125 H-30Z M-30 85 L0 107 L30 85','#fff2ba','#752332',3)
 oval(0,163,10,10,t>12.29?'#97ffa4':'#803838','#ffd775')
 })
 oval(P.hip.x-58,752,141,13,'#6c2d3840')
 for(let a of P.feet)oval(a.x,750,29,5,'rgba(69,28,38,'+(.45*Math.exp(-a.lift/17))+')')
 draw(K,P,letter);c.restore()
 fs.writeFileSync('frames/'+String(f).padStart(3,'0')+'.jpg',canvas.toBuffer('image/jpeg',94))
}
for(let f of process.argv[2]==='test'?[0,12,35,62,79,92,123,145,157,165,182,201,228,251,269,285,310,345,358,367,393]:Array.from({length:408-Number(process.argv[2]||0)},(_,i)=>i+Number(process.argv[2]||0)))frame(f)
