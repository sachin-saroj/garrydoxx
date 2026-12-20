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
 const swing=(n%2?1:-1)==i,q=swing?ease(u):0
 const x=stride*(n+(swing?mix(-.5,1.5,q):.5))
 const y=swing?(run?68:29)*S(pi*u)**1.4+(run&&n>0?15*(1-ease(u/.2)):0):run&&n<times.length-2?15*ease((u-.7)/.3):0
 return {i,x,y,roll:swing?.44*S(2*pi*u)*S(pi*u):.24*ease((u-.61)/.32)*(1-ease((u-.93)/.07))}
 })
 return {feet,phase,bob:6*C(2*pi*(u-.62))+(run?14*S(pi*clamp((u-.7)/.3)):0),swing:C(pi*phase)}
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
 const {at,path,line,oval,ink}=K,fill='#fff6de'
 at(p.x,p.y,theta,()=>{
 const parts=[]
 for(let j=0;j<4;j++){
 const x=(j-1.5)*5.2,h=[13,16,15,12][j]*(1-.77*curl)
 parts.push('M'+x+' 0 q'+(x*spread*.3)+' '+(h*.6)+' '+(x*spread*.75+curl*2)+' '+h)}
 parts.push('M7 -4 Q'+(16+spread*2)+' 0 '+(15-10*pinch)+' '+(5+pinch*4))
 for(let w of [9,5])for(let s of parts)line(s,w,w===9?ink:fill)
 oval(0,-2,10,8,fill)
 path('M-9 -12 Q0 -8 9 -12 L9 -6 Q0 -3 -9 -6Z','#ffe2a4',ink,2)
 line('M-4 2 Q1 0 4 3',1.3,'#be8966')
 },side,1)
}
module.exports={pi,S,C,clamp,ease,mix,keys,spring,solve,gait,angle,hand,kit}


