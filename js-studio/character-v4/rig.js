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
// Local coordinates use +y down. A forward lean is negative.
function spine(hip,lean,length){
 const axis=(x,y)=>({x:hip.x+x*C(lean)+y*S(lean),y:hip.y-x*S(lean)+y*C(lean)})
 const neck=axis(0,-length)
 return {neck,axis,shoulder:(side,width,drop)=>axis(side*width,drop-length)}
}
module.exports={spine,pi,S,C,clamp,ease,mix,keys,spring,solve,gait,angle,hand,kit}


