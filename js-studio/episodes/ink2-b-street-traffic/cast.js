export const c=document.querySelector('canvas').getContext('2d'),ink='#291c30'
c.scale(1.5,1.5);c.lineCap=c.lineJoin='round'
export function E(x,y,w,h,col,b=0,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);fill(col,b)}
function fill(col,b){if(col){c.fillStyle=col;c.fill()}if(b){c.strokeStyle=ink;c.lineWidth=b;c.stroke()}}
function B(x,y,w,h,r,col,b=0){c.beginPath();c.roundRect(x,y,w,h,r);fill(col,b)}
function P(path,col,b=0,line=ink){let p=new Path2D(path);if(col){c.fillStyle=col;c.fill(p)}if(b){c.strokeStyle=line;c.lineWidth=b;c.stroke(p)}}
function line(x,y,x2,y2,w,col=ink){P('M'+x+' '+y+' L'+x2+' '+y2,null,w,col)}
const shades=['#12a69b','#d44643','#e89c23','#47598a','#c34472','#508348','#ea6725']
export function packet(x,y,ang,j=0,sz=1){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(sz,sz)
 let col=['#ce3451','#2879b7','#078778','#ef8b1e','#e23c32'][j]
 P('M-7 0 L-5 1 -3 0 0 2 3 0 5 1 7 0 7 20 -7 20Z',col,.7)
 line(-6,3,6,3,.85,'#ffe48d');line(-6,18,6,18,.75,'#ffe48d')
 E(0,10,5.7,5.7,'#fff8da');c.fillStyle=col;c.font='900 8px Georgia';c.textAlign='center';c.fillText(['✦','●','❋','◆','5'][j],0,13)
 P('M-7 6L6 13L-5 11Z','#ffffff48')
 c.restore()
}
function head(id,turn,look,mood,t){
 c.save();c.scale(turn,1)
 const hair=id===4?'#837580':'#352330'
 if(id===4||id===6)E(-21,-21,14,15,hair,1.8)
 if(id===2)E(-6,1,33,34,hair,2)
 E(0,0,31,30,'#fff8ef',2)
 P('M-29 -6 Q-25 24 6 26 Q-20 30 -29 -6','#f0d6c8')
 if(id===1){
 P('M-32 1 Q-40 -31 -6 -36Q23 -39 32 -16Q11 -18 0 -28Q-4 -12 -23 -12 L-23 2Z',hair,1.6)
 P('M-29 0Q-47 13 -24 45L-19 39Q-30 15 -22 6Z',hair,1.4)
 E(-26,6,2.5,4,'#fbd574',1)
 }else if(id===6){
 P('M-32 -3 Q-33 -36 -5 -35 Q17 -38 31 -17 Q8 -16 1 -24 Q-6 -12 -23 -13 L-24 0Z','#4d3030',2)
 P('M-33 -3 Q-36 -44 3 -39Q27 -38 32 -13Q7 -29 -17 -20 L-29 0Z','#f4be42',1.6)
 E(-24,7,3,4,'#ffce61',1)
 }else if(id===0){
 P('M-29 2 Q-39 -12 -29 -22 Q-34 -31 -20 -29 Q-19 -41 -5 -34 Q6 -43 12 -34 Q29 -36 27 -25 Q39 -17 23 -11 Q15 -10 10 -17 Q5 -7 -7 -14 Q-16 -7 -21 -10 L-23 1Z',hair,1.8)
 P('M-26 -22Q-21 -27 -16 -24 M-10 -29Q-3 -32 0 -27 M10 -26Q16 -29 20 -25',null,2.2,'#624142')
 }else if(id===3){
 P('M-32 -9Q-33 -40 8 -35Q31 -33 32 -11L-15 -7Z','#e95428',1.8)
 P('M-29 -19Q-9 -12 22 -27M-28 -27Q-14 -17 30 -17',null,2,'#ffa34a')
 }else if(id===5){P('M-30 -9L-24 -31 L27 -35 L31 -11Z','#ffffec',1.8)}
 else P('M-31 2Q-35 -28 -11 -31Q14 -39 29 -15Q9 -16 1 -24Q-11 -12 -23 -10L-25 0Z',hair,1.7)
 if(id===1||id===6)E(5,-9,1.7,1.9,'#cf3734')
 let blink=(t*1.4+id*.72+.54)%4.1<.105
 for(let i of [-1,1]){
 let x=5+i*10,y=-1
 E(x+i*4,8,5,2.35,'#ffb09a99')
 if(blink)line(x-3,y,x+3,y,1.6)
 else{
 E(x,y,5.2,5.85,'white',1.3);E(x+look*1.9,y+Math.abs(look)*1.9,2.65,3.5,ink);E(x+.8+look*1.9,y-1+Math.abs(look)*1.9,.83,1,'white')
 }
 line(x-3.7,-10-i*1.7*mood,x+3.5,-10+i*1.7*mood,1.9)
 if(id===4||id===5){E(x,y,8,7,null,1.25);line(3,-2,7,-2,1)}
 }
 if(id===3||id===5)P('M6 7Q-2 3 -8 10Q-5 14 6 9Q14 15 19 9Q13 4 6 7',hair,1)
 if(mood>.42){E(5,13,5,3+mood*2,ink);E(5,15,3,1.6,'#ff7774')}
 else P('M0 12 Q6 '+(13+5*mood)+' 11 11',null,1.45)
 if(!id){for(let i of [-1,1])for(let j=0;j<3;j++)E(4+i*(15+j*2),5+j%2,.48,.48,'#9d6555')}
 c.restore()
}
function leg(x,y,foot,lift,col){
 let knee=(x+foot)/2+(y+47)*.85
 P('M'+x+' '+y+' Q'+knee+' '+(y*.52-lift)+' '+foot+' '+(-5-lift),null,4)
 B(foot-3,-11-lift,6,7,1,'#fff6dc',.7)
 B(foot-4,-7-lift,13,6,3,col,1.45);line(foot-3,-2-lift,foot+8,-2-lift,1.6,'#ffeccc')
}
function arm(x,y,end,side){
 let [X,Y]=end,mx=(x+X)/2,my=(y+Y)/2
 let slack=Math.min(22,Math.sqrt(Math.max(0,64**2-((X-x)**2+(Y-y)**2)))*.34)
 let eX=mx+side*slack*(X>x&&side>0?-.34:.6),eY=my+slack*.84
 P('M'+x+' '+y+' Q'+eX+' '+eY+' '+X+' '+Y,null,4.1)
}
export function actor(id,t,opt){
 let {bend=0,turn=1,feet=[0,0],lift=[0,0],l,r,tilt=0,mood=0,look=0,fan=0,grip=0,headTilt=0}=opt
 const col=shades[id],hip=-45+bend*23,rot=tilt+bend*.59
 let X=Math.sin(rot),Y=Math.cos(rot)
 function bone(x,y){return [x*Y-y*X,hip+x*X+y*Y]}
 const shL=bone(-14,-39),shR=bone(14,-39)
 c.save();c.scale(turn,1)
 leg(-8,hip,feet[0]-10,lift[0],id?'#493341':'#e95336');leg(8,hip,feet[1]+10,lift[1],id?'#493341':'#e95336')
 arm(...shL,l,-1)
 c.save();c.translate(0,hip);c.rotate(rot)
 B(-17,-11,34,16,5,'#283e65',1.5)
 P('M-14 -46 Q0 -54 14 -46 Q19 -44 19 -35 L21 -7Q0 0 -21 -7L-19 -35Q-20 -44 -14 -46',col,1.8)
 P('M-15 -37 L-11 -14Q-6 -8 19 -10L19 -7Q-1 -2 -20 -8Z','#24132e31')
 if(id===0){
 P('M-17 -45 L-10 -49 L0 -37 L-11 -33Z M17 -45 L10 -49 L0 -37 L10 -33Z','#ffe9b6',1)
 line(0,-36,0,-6,.8,'#136365')
 for(let k=0;k<3;k++)E(2,-31+k*10,1,1,'#fff2ba')
 B(-14,-29,10,10,2,'#72d1be',.7)
 line(-14,-26,-4,-26,1,'#fff1c7')
 }else if([1,4].includes(id)){
 P('M-15 -46Q-12 -24 20 -15L20 -6Q-14 -9 -19 -34Z','#ffb934',.8)
 for(let y=-27;y<-9;y+=7)E(12,y,1.3,1.3,'#fff5a2')
 }else{line(0,-43,0,-7,.9);for(let j=0;j<3;j++)E(3,-34+9*j,1,1,'#fff')}
 c.translate(0,-76);c.rotate(-rot*.55+headTilt);head(id,1,look,mood,t);c.restore()
 arm(...shR,r,1)
 if(fan){for(let i=0;i<fan;i++)packet(l[0]+(i-1.5)*8.7,l[1]-15+Math.abs(i-1.5)*2-5*Math.exp(-(((t*30-84-i*3)/2.8)**2)),(1.5-i)*.155,i,.69)}
 E(...l,5.2,4.8,ink)
 E(...r,4.8,4.35,ink)
 if(grip)E(r[0]+2,r[1]+2,2.5,3.5,'#53303a',.8)
 c.restore()
 return [shR,r]
}