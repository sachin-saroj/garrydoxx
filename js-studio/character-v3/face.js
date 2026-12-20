const {pi,S,C,ease,mix}=require('./rig')
module.exports=function face(K,p,dir,tilt,m){
const {at,c,ink,path,line,oval}=K,y=S(dir),z=C(dir),a=Math.abs(y),back=ease((.16-z)/1.12),side=y<0?-1:1
const {gasp,doubt,smile,blink,look,down}=m
at(p.x,p.y,tilt,()=>{
 const g=c.createLinearGradient(0,-40,25,80);g.addColorStop(0,'#fffef5');g.addColorStop(.72,'#fffdf6');g.addColorStop(1,'#f4d9cb')
 oval(0,0,82,81,g,ink,4.5)
 c.save();c.beginPath();c.arc(0,0,81,0,pi*2);c.clip()
 at(0,0,0,()=>{
 let h=116*back
 path('M-95 -70 H100 V'+(-42+h)+' Q60 '+(-36+h)+' 20 '+(-45+h)+' L-8 '+(-32+h)+' L-4 '+(-43+h)+' Q-57 '+(-33+h)+' -58 '+(12+h)+' L-64 '+(4+h)+' L-76 '+(28+h)+' L-91 '+(4+h)+'Z','#382535',ink,2)
 line('M-72 -21 Q-64 -37 -49 -41',5,'#613e39')
 },side,1)
 if(z>-.49){
 c.globalAlpha=1-ease((-z-.06)/.43)
 let mid=y*(55+25*back)
 for(let i of [-1,1]){
 const far=i*y>0?1-ease((a-.46)/.39):1
 if(far<.01)continue
 at(mid+i*(27-a*16),5+down*6+3*smile,0,()=>{
 oval(1,16,13,4.6,'#fc9b8e75')
 const by=-19-9*gasp+6*i*doubt
 line('M-13 '+(by+3*i*doubt)+' Q0 '+(by-3-6*gasp)+' 13 '+(by-4*i*doubt),4.5)
 const closed=Math.max(blink,smile*.99)
 if(gasp>.005)oval(0,0,(6+9*gasp),(8+8*gasp)*(1-closed),'#fff',ink,2*gasp)
 at(look*5,down*3,0,()=>{
 oval(0,1,5-1.3*gasp,7-2*gasp,ink)
 oval(1.6,-1,1.4,1.4,'#fff')
 },1,Math.max(.001,1-closed))
 if(gasp<.95)line('M-11 '+(-5+6*closed)+' Q0 '+(-5-12*smile+6*blink)+' 11 '+(-5+6*closed),3.7*(1-gasp))
 },far*(1-.11*a),1)
 }
 at(mid,34+down*4,0,()=>{
 let w=10+8*smile-3*gasp,b=5-13*doubt
 path('M'+(-w)+' 0 Q0 '+(b-20*gasp)+' '+w+' -1 Q0 '+(b+24*smile+22*gasp)+' '+(-w)+' 0',ink,ink,2.9)
 if(smile>.38)line('M-12 2 Q0 5 12 1',3.5*smile,'#fff')
 if(gasp>.6)oval(0,7,3*gasp,2*gasp,'#ff867c')
 },1-.31*a,1)
 }
 c.restore()
 if(a>.06)at(-side*(79-37*a+17*back),15,0,()=>{
 oval(0,0,11,13,'#ffe8d9',ink,3);line('M-6 -1 q5 -6 9 2',2,'#be7861')
 },side*ease((a-.06)/.5),ease((a-.06)/.5))
 const brim=48*y
 path('M-83 -35 Q-87 -65 -60 -80 Q-31 -99 9 -96 Q75 -95 81 -42 Q-6 -22 -83 -35Z','#d64032',ink,4.6)
 path('M-79 -43 Q-80 -71 -46 -80 Q-72 -50 -20 -42Z','#ab2932',null)
 line('M-50 -80 Q-24 -93 8 -90',4,'#fd8a55')
 line('M'+(brim*.43)+' -94 Q'+(brim*.9)+' -76 '+brim+' -52',2,'#a42426')
 oval(brim*.43,-96,8,4,'#f9ac39',ink,2.8)
 path('M-81 -50 Q0 -62 81 -50 L80 -34 Q-3 -40 -81 -31Z','#902632',ink,3)
 line('M-76 -41 Q0 -52 77 -42',4,'#ffca4a')
 if(z>-.75)at(brim,-39,y*.06,()=>{
 path('M-57 3 Q0 -6 58 1 Q74 12 49 16 Q-4 10 -61 16 Q-70 12 -57 3Z','#b83230',ink,3.5)
 line('M-51 11 Q-6 4 50 11',2.1,'#ff9258')
 },(.99-.11*a)*ease((z+.75)/.86),1)
 if(z>-.22)at(y*54,-58,0,()=>{
 path('M-23 -5 H23 L19 2 H-19Z','#ffca4a',ink,2.2)
 path('M-13 -9 H13 V9 H-13Z','#ffe6a0',ink,2.6)
 line('M-12 -7 L0 2 L12 -7',2)
 },(1-.36*a)*ease((z+.22)/.48),1)
 if(gasp>.1)at(-83,-12,.21,()=>path('M0 -9 Q-15 10 0 11 Q13 9 0 -9Z','#7ce4ed',ink,2),gasp,gasp)
})
}
