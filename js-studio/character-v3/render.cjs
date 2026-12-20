const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('fs'),draw=require('./puppet.js')
const canvas=createCanvas(1080,1920),c=canvas.getContext('2d')
c.scale(2,2)
const world=require('./world')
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
const stage=createCanvas(675,1200),sc=stage.getContext('2d'),SK=kit(sc,Path2D)
function frame(f){ c.clearRect(0,0,540,960);sc.clearRect(0,0,675,1200);
 let t=f/30,P=pose(t),k=a=>keys(t,a),{at,oval,path,line,text}=K
 let screen=k([0,178,2.4,274,3.6,274,5,270,7.5,270,8.8,181,11.5,190,13.6,196])
 let dx=screen-(t<2.37||t>8.76&&t<11.47?P.hip.x-14*ease((t-11.1)/.37):t<8.76?320:1310),zoom=k([0,1.03,2.3,1,3.4,1.18,4.1,1.12,5.95,1.92,7.43,2.12,8.76,1,11.41,1,12.2,1.34,13.59,1.27])
 function camera(ctx){ctx.translate(270,440);ctx.scale(zoom,zoom);ctx.translate(dx-270,-440)}
 sc.save();sc.scale(1.25,1.25);camera(sc);world(SK,t,dx,zoom);sc.restore()
 c.save();c.filter='blur('+(1.6+(zoom-1)*2.5)+'px)';c.drawImage(stage,-2,-2,544,964);c.restore()
 let glow=c.createLinearGradient(0,0,510,930)
 glow.addColorStop(0,'#0519393d');glow.addColorStop(.45,'#ffdb961f');glow.addColorStop(1,'#85373722')
 c.fillStyle=glow;c.fillRect(0,0,540,960)
 c.save();camera(c)
 path('M1400 748 l-208 -65 h130 l215 65Z','#61374952',null)
 oval(1468,749,108,13,'#63362b66')
 at(1468,426,0,()=>{
 path('M-65 -60 Q0 -142 65 -60 V307 H-65Z','#cb3830','#60263a',4)
 line('M-48 237 H45 M-48 243 H45',2,'#96212b');text('RAIL MAIL',0,217,14,'#ffd586')
 path('M38 -66 L65 -60 V308 H38Z','#a1282b',null)
 path('M-76 -64 H76 V-46 H-76Z M-74 292 H74 V320 H-74Z','#4d3435')
 line('M-56 -42 V285',5,'#f96d47')
 path('M-56 -7 H56 V8 H-56Z','#28152a')
 text('POST',0,61,31,'#ffeaa1')
 path('M-30 85 H30 V125 H-30Z M-30 85 L0 107 L30 85','#fff2ba','#752332',3)
 oval(0,163,10,10,t>12.29?'#97ffa4':'#803838','#ffd775')
 })
 c.save();c.translate(P.hip.x,748);c.transform(1,.015,.39,.15,0,0);c.translate(-P.hip.x,-748)
 oval(P.head.x,P.head.y,75,76,'#63374d44')
 oval(P.hip.x,P.hip.y-66,51,92,'#63374d44')
 for(let f of P.feet)line('M'+P.hip.x+' '+P.hip.y+' L'+f.x+' '+f.y,10,'#63374d44')
 c.restore()
 for(let a of P.feet)oval(a.x,750,29,5,'rgba(69,28,38,'+(.45*Math.exp(-a.lift/17))+')')
 draw(K,P,letter);c.restore()
 fs.writeFileSync('frames/'+String(f).padStart(3,'0')+'.jpg',canvas.toBuffer('image/jpeg',94))
}
for(let f of process.argv[2]==='test'?[0,12,35,62,79,92,123,145,157,165,182,201,228,251,269,285,310,345,358,367,393]:Array.from({length:408},(_,i)=>i).filter(i=>process.argv[2]==="patch"?(i>=71&&i<=131||i>=264):i%Number(process.argv[3]||1)===Number(process.argv[2]||0)))frame(f)

