// Character art in centimetres. Facial controls use signed gaze and head yaw.
import {createActor3D} from './volume.js'
import {drawGarry} from './ink2-garry.js'
const ink='#22192b'
export const roles={Mohan:'GD02',Chirag:'GD37',Asha:'GD46',Anu:'GD25'}
export function portrait(c,p,t,v,view){
 const chef=p.id==='GD02',boy=p.id==='GD37',lady=p.id==='GD46',press=p.id==='GD25'
 const y=Math.max(-1,Math.min(1,(v.face??0)+view*.58)),d=y<0?-1:1,u=Math.abs(y)
 c.rotate(v.headTilt||0);c.scale(d,1);c.lineJoin=c.lineCap='round'
 const fill=(color,w)=>{if(color){c.fillStyle=color;c.fill()}if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}}
 function oval(x,z,a,b,color,w=0){c.beginPath();c.ellipse(x,z,a,b,0,0,Math.PI*2);fill(color,w)}
 function path(s,color,w=1.15,stroke=ink){const a=new Path2D(s);if(color){c.fillStyle=color;c.fill(a)}if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(a)}}
 const hair=press?'#532338':'#302036'
 if(lady||press){
  oval(-17-6*u,-17,10,10,hair,1.6)
  oval(-1,0,27,26,hair,1.6)
  if(press)for(let j=0;j<4;j++)oval(-21-j,9+5*j,6-j*.72,5,hair,1.1)
 }
 let g=c.createLinearGradient(-12,-17,9,26);g.addColorStop(0,'#fffcf0');g.addColorStop(.68,'#fffaf9');g.addColorStop(1,'#e7d5e6')
 oval(0,0,25,25,g,1.85)
 if(chef){
  path('M-25 -6 Q-31 -16 -21 -23 Q-20 -30 -7 -29 Q2 -36 12 -29 Q26 -29 26 -12 L24 -7 Q3 -16 -25 -6Z','#f75129',1.7)
  path('M-25 -12Q-6 -27 18 -26 M-25 -9 Q-1 -23 24 -19',null,2,'#ffca55')
  path('M-18 -24Q-8 -28 1 -29 M-8 -29L7 -24 M8 -19L22 -14',null,.95,'#9c2631')
  path('M-22 -13L-20 1L-24 1Z',ink)
 }else if(boy){
  path('M-26 -6 Q-25 -30 0 -29 Q22 -29 25 -9Z','#14749f',1.7)
  path('M-13 -10 Q-12 -29 0 -29 Q11 -28 12 -10Z','#258ab6',.75)
  oval(0,-29,3,1.6,ink)
  path('M-26 -9 Q-2 -15 26 -11 Q39 -8 23 -6 Q-7 -8 -26 -5Z','#f6a631',1.5)
  path('M-3 -16L0 -22L3 -16Z','#ffda61',.6)
 }else{
  path('M-24 4 Q-32 -22 -8 -26 Q19 -32 25 -9 L26 0 Q16 -3 12 -16 Q-1 -6 -19 -8Z',hair,1.35)
  path('M-19 -14Q-12 -21 0 -21 M-21 -10Q-14 -16 -9 -16',null,1,'#93605c')
  oval(-22,8,2.1,3.2,'#ffc045',.8)
 }
 if(u>.45){oval(-15+u*9,3,3.4,4.2,'#fff0e6',1.1);path('M23 -1 Q30 2 24 4','#fff5e8',1)}
 const mood=v.expr,shock=mood==='shock',joy=mood==='joy',sus=mood==='sus',down=mood==='focus'
 c.translate(17*u,0);c.scale(1-.38*u,1)
 const eyes=v.look||[0,0]
 for(const side of [-1,1]){
  if(side===1&&u>.79)continue
  c.save();c.translate(8.1*side,1)
  if(lady)oval(0,0,7,6.4,'#d1e8ff45',1.12)
  if(!chef)oval(4*side,5,3.9,1.7,'#f49b876e')
  const lift=shock?-3:sus?side*2:down?1:0
  c.save();c.translate(0,-5.7+lift);c.rotate((down?-.38:sus?.18:shock?.25:.06)*side)
  path('M-4 0 Q0 -1 4 0',null,1.75);c.restore()
  if(joy||v.blink)path(joy?'M-4 1Q0 -5 4 1':'M-4 0L4 0',null,1.8)
  else{
   if(shock)oval(0,.2,4.9,5.6,'#fff',1)
   oval(eyes[0]*d*2,eyes[1]*2,shock?1.7:2.35,shock?2.6:2.8,ink)
   if(!shock)path('M-4 -1.6L4 -1.6',null,1.5)
  }
  c.restore()
 }
 if(lady||press)oval(0,-6,1.35,1.35,'#cc272e')
 if(lady&&u<.79)path('M-1 0Q0 -1 1 0',null,1)
 if(chef)path('M0 6 Q-6 3 -11 7 Q-14 9 -16 5 Q-15 14 0 9 Q15 14 16 5 Q14 9 11 7 Q5 3 0 6',ink,.45)
 c.translate(0,chef?14:10)
 if(shock)oval(0,1,3.3,4.2,ink)
 else if(joy)path('M-7 -1L7 -1Q0 10 -7 -1Z','#fff',1.4)
 else path(sus?'M-3 1L3 -1':down?'M-4 1Q0 -1 4 1':'M-4 0Q0 4 5 -1',null,1.55)
}
export function actor(T,scene,name){
 const a=createActor3D(T,scene,roles[name],{portrait,ink:0x251b2b,fabric(c){
  if(name!=='Mohan')return
  c.fillStyle='#bd3828';c.fillRect(350,38,324,406)
  c.fillStyle='#ffe4ac'
  for(let x of [388,610])c.fillRect(x,30,25,165)
  c.fillRect(374,172,276,249)
  c.strokeStyle='#b23621';c.lineWidth=6;c.strokeRect(434,289,156,85)
  c.fillStyle='#ae2e26';c.font='bold 43px Georgia';c.textAlign='center';c.fillText('CHAAT',512,255)
 }})
 const line=new T.Mesh(a.torso.geometry,new T.MeshBasicMaterial({side:T.BackSide,color:0x241727}))
 line.scale.set(1.055,1.035,1.075);line.position.y=-.009;a.chest.add(line)
 return a
}
export function mascot(c,t,v){
 c.save();c.translate(0,62);c.scale(1.24,1.24)
 drawGarry(c,t,{sweaterColor:'#cb4a26',turn:1,...v});c.restore()
}
