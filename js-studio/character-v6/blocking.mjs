import {track,ramp,choice,stride,act,mix} from './acting.mjs'
export function shot(t){
 const k=(...a)=>track(t,a)
 if(t<20.69)return k([17.8,[-43,84,243,39,25]],[18.59,[-11,83,190,22,8]],[19.39,[-4,86,179,-17,2]],[20.68,[4,86,162,-36,4]])
 if(t<21.78)return k([20.68,[13,80,139,8,23]],[21.54,[0,78,128,0,9]],[21.78,[-7,77,120,-6,6]])
 if(t<22.73)return k([21.78,[-39,91,119,-18,5]],[22.72,[-41,94,125,4,2]])
 if(t<26.04)return k([22.73,[9,96,195,42,8]],[23.77,[0,100,179,24,2]],[24.43,[-20,103,131,0,-6]],[25.96,[-29,103,114,-18,-10]])
 if(t<27.41)return k([26,[-21,102,129,-18,12]],[27.41,[5,85,163,6,28]])
 if(t<29.35)return [0,106,116,0,10]
 if(t<30.03)return k([29.35,[-7,92,147,14,10]],[30.03,[-13,96,128,5,7]])
 if(t<33.38)return k([30.03,[-8,76,285,65,69]],[31.16,[0,73,248,10,119]],[32.18,[5,78,227,-32,96]],[33.38,[-5,86,221,-48,58]])
 return k([33.38,[0,107,108,6,-9]],[33.91,[2,99,126,15,10]],[34.48,[5,64,155,29,17]],[35.12,[0,88,163,22,4]],[35.82,[0,85,138,0,1]],[36.23,[0,93,125,-6,0]])
}
// id, start, landing, row height, size, pickup time, raise time, target, mood, free arm, call duration
const people=[
 ['C009',-126,-82,-56,.74,30.29,31.58,[31,-91],'Suspicious',[-9,-65],.48],
 ['C005',116,80,-56,.78,30.64,31.91,[26,-122],'Delighted',[-31,-105],.67],
 ['C003',23,0,-60,.75,30.51,31.34,[32,-117],'Concerned',[-13,-84],.32],
 ['C032',-61,-34,-24,.91,30.95,32.13,[36,-96],'Impatient',[-27,-57],.55],
 ['C028',81,39,-24,.9,30.37,31.68,[31,-114],'Angry',[-36,-94],.38],
 ['C006',-118,-73,0,.87,30.72,32.33,[27,-83],'Hopeful',[-24,-109],.5],
 ['C033',111,74,0,.87,31.05,32.04,[34,-77],'Determined',[-11,-63],.64]]
export function crowd(c,t,pack,stats,layers,cinema=false){
 for(let j=0;j<people.length;j++){
 const [id,start,end,offset,s,pick,call,high,mood,free,duration]=people[j],dir=start<0?1:-1
 const y=0
 c=layers[j].ctx
 const g=(a,b)=>ramp(t,a,b),dip=g(pick-(cinema?.42:.31),pick)-g(pick+.1,pick+.49),rise=g(call-.2,call+.1),settle=g(call+duration,call+duration+.26)
 const distance=Math.abs(end-start),progress=g(pick+.14,Math.max(pick+.64,call+.11)),x=start+(end-start)*progress
 layers[j].shadow.position.x=x;layers[j].shadow.scale.x=s
 const w=stride(distance*progress/s,distance/s/2,cinema)
 const base=[34,-10],ready=[28,-62]
 const hand=track(t,[[pick-.28,[24,-43]],[pick,base],[pick+.09,base],[pick+.52,ready],[call-(cinema?.23:.13),ready],[call+(cinema?.18:.12),high],[call+duration,high],[call+duration+.32,[high[0]+3,high[1]+19]]])
 const score={turn:dir,attention:[[0,[.82,1]],[pick+.21,[.82,1]],[call-.22,[1,-.47]],[call+.18,[.1,-.28]],[call+duration,[.4,.22]]],accents:[[pick,.9],[call,-.94],[call+duration,.4]],speech:[[call,call+.18],[call+.21,call+duration]]}
 const a=act(c,id,t,x,y,s,score,{...w,tilt:.05+.12*dip-.13*rise+.08*settle,bend:dip*.83,r:hand,l:mix(w.l,cinema&&j===2?[-32,-68]:free,rise),rPose:'Pinch',lPose:j%2?'Open palm':'Fist',expr:choice(t,[[0,'Curious'],[pick,'Focussed'],[call-.15,mood],[call+duration+.2,j%2?'Hopeful':'Determined']]),hipBob:w.hipBob+rise*(1-settle)*(j%2?3:1)})
 const p=a.point('handR'),side=dir*5*s
 const target=[start+dir*39*s,y-10*s]
 const u=g(pick-.04,pick+.06),anchor=mix(target,[p[0]+side,p[1]],u)
 c.save();c.translate(...anchor);c.scale(s*.68,s*.68);c.rotate(dir*(.17+.9*(1-u)));pack(c,1+j%5);c.restore()
 if(u>.5){c.fillStyle='#ffefdb';c.strokeStyle='#20182c';c.lineWidth=.65;c.beginPath();c.ellipse(...p,2.7,1.65,.1,0,Math.PI*2);c.fill();c.stroke()}
 stats.crowd[id]=[pick,call,mood]
 }
}
