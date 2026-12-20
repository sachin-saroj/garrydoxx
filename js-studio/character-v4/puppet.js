const {S,C,pi,solve,angle,hand,ease}=require('./rig'),face=require('./face')
module.exports=function draw(K,P,prop,style={}){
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
 if(A.elbow){elbow.x=A.elbow.x;elbow.y=A.elbow.y}
 if(layer!==2){
 link(a,elbow,p,armWidth)
 at(a.x,a.y,angle(a,elbow),()=>{
 path('M-14 0 Q-12 -21 11 -11 Q21 0 13 39 H-14Z','#ffb83c',ink,3)
 path('M-15 31 H15 V42 H-15Z','#ffe099',ink,2.6)
 })
 }
 if(layer===1){
 // Rear palm is behind paper. Foreground contact pads are on the prop mesh.
 oval(p.x,p.y,11,10,'#ffefd8',ink,2.6);return
 }
 if(layer===2)return
 let t=angle(elbow,p)
 hand(K,p,t+.12*P.swing*(1-pinch),i,curl*(1-spread)*(1-pinch)+.57*pinch,spread,pinch)
}
let behind=A=>A.i*side>.39&&A.control<.001&&P.shock<.1
arms.filter(behind).forEach(a=>arm(a))
at(neck.x,neck.y,.15*side,()=>{
 let h=8*S(12*P.t)*(P.walking+P.speed)
 path('M0 0 Q-42 6 -95 '+(19+h)+' l14 8 -8 14 Q-42 42 0 18Z',teal)
 line('M-70 20 l5 14',3,'#88ecd1')
},scarf||.001,1)
at(hip.x,hip.y,-lean,()=>{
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
},bodyWidth-.19*profile,(hip.y-neck.y)/151/C(lean))
const width=ease((z+.73)/.82)
function satchel(fn){if(width>.001)at(bag.x,bag.y,0,fn,width,1)}
let strap='M'+(neck.x-41*z)+' '+(neck.y+11)+' L'+bag.x+' '+bag.y
line(strap,16);line(strap,11,'#884535');line(strap,1.6,'#ffe09a')
satchel(()=>{
 path('M-43 -31 H43 V28 H-43Z','#522b30')
 if(flap>.5)at(0,-30,0,()=>path('M-43 0 H43 V29 Q0 46 -43 29Z','#934029'),1,1-2*flap)
})
at(neck.x,neck.y,-lean,()=>{
 oval(0,6,36,19,teal,ink,3)
 line('M-30 12 Q0 28 30 12',3,'#8cddd1')
})

const under=a=>a.pinch>.55
 if(P.flap>.05)arms.filter(under).forEach(a=>arm(a,1))
if(prop&&(P.propVisible))prop(K,P)
satchel(()=>{
 path('M-44 -25 Q0 -18 44 -25 L43 28 Q43 37 31 37 H-32 Q-44 37 -44 25Z','#a34a2c')
 line('M-38 -15 V28 H37 V-15',1.5,'#f99453')
 if(flap<.5)at(0,-30,0,()=>{
 path('M-44 0 H44 V29 Q0 46 -44 29Z','#c56435')
 path('M-7 21 H7 V43 H-7Z','#75312a',ink,2);line('M-9 28 H9 V39 H-9Z',3,'#ffda76')
 },1,1-2*flap)
})
if(P.flap<=.05)arms.filter(under).forEach(a=>arm(a,1))
arms.filter(A=>!behind(A)).forEach(a=>arm(a,under(a)?2:0))
at(P.head.x,P.head.y,0,()=>face(K,{x:0,y:0},P.yaw,P.headTilt,P.face),headWidth,headHeight)
}
