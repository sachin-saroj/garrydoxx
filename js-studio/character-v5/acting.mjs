import {drawActor,CHARACTERS,GARRY_SPEC,resolveCharacter} from './cast/ink2-cast.js'
import {Nandu,nandu} from './nandu.mjs'
export const cast=[...CHARACTERS,GARRY_SPEC,Nandu]
export const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
export const ramp=(t,a,b)=>smooth((t-a)/(b-a))
export const mix=(a,b,q)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],q)):a+(b-a)*q
export function track(t,keys){
 if(t<=keys[0][0])return keys[0][1]
 for(let i=1;i<keys.length;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],ramp(t,keys[i-1][0],keys[i][0]))
 return keys.at(-1)[1]
}
export function choice(t,keys){return keys.reduce((v,[s,x])=>t>=s?x:v,keys[0][1])}
const signatures={shuffle:[.79,.64],bounce:[1.14,1.36],hurry:[1.23,1.12],brisk:[1.08,.92],measured:[.89,.83],march:[1,1.2],heavy:[.83,1.14]}
export function direct(id,t,score){
 const who=typeof id==='string'?(id==='NANDU'?Nandu:resolveCharacter(id)):id
 const [tempo,weight]=signatures[who.gait]||[1,1]
 const seed=Number(who.id.slice(1))||13
 const out={idSeed:(seed*.271)%3.8,turn:score.turn||1}
 for(const [key,list] of Object.entries(score.tracks||{}))out[key]=track(t,list)
 for(const [key,list] of Object.entries(score.states||{}))out[key]=choice(t,list)
 const attention=score.attention||[[0,[0,0]]]
 out.look=track(t+.095*tempo,attention)
 const head=track(t,attention)
 out.yaw=head[0]
 const lagged=track(t-.118,attention)
 out.tilt=(out.tilt||0)+lagged[0]*.047
 out.headTilt=(out.headTilt||0)+.075*head[0]+.075*head[1]
 for(const beat of score.accents||[]){
 const [on,amp,length=.42]=beat,phase=(t-on)*tempo/length
 const hit=track(phase,[[-.32,0],[-.12,-.25],[.2,1],[.68,-.15],[1,0]])*amp
 out.tilt=(out.tilt||0)+hit*.103
 out.hipBob=(out.hipBob||0)-hit*weight*2.5
 out.pelvisShift=(out.pelvisShift||0)-hit*1.7
 out.headTilt+=.058*hit
 }
 if(score.speech)out.talk=score.speech.reduce((v,[a,b])=>Math.max(v,Math.sin(Math.PI*Math.max(0,Math.min(1,(t-a)/(b-a))))),0)
 return out
}
export function stride(distance,step=24){
 let q=distance/step,n=Math.floor(q),u=q-n,feet=[],lift=[],footAngles=[]
 for(let i=0;i<2;i++){
 const swing=n%2===i
 feet.push(step*((swing?(-.5+2*smooth(u)):.5)-u)+(i?-8:8))
 lift.push(swing?11*Math.sin(Math.PI*u)**1.4:0)
 footAngles.push(swing?.35*Math.sin(2*Math.PI*u):0)
 }
 return {feet,lift,footAngles,hipBob:-2.2*Math.cos(2*Math.PI*u),r:[19+17*Math.cos(Math.PI*q),-49],l:[-16-17*Math.cos(Math.PI*q),-48],tilt:.13}
}
export function act(ctx,id,t,x,y,size,score,opts={}){
 const pose={...direct(id,t,score),...opts}
 ctx.save();ctx.translate(x,y);ctx.scale(size,size)
 const joints=(id.id||id)==='NANDU'?nandu(ctx,t,pose):drawActor(ctx,id,t,pose);ctx.restore()
 const point=key=>joints?.[key]&&[x+joints[key][0]*size*pose.turn,y+joints[key][1]*size]
 return {pose,point,joints}
}
// Beat-level timing is authored. Never guess the verb from motion or camera velocity.
export function handoff(t,source,receiver,when){
 const a=source.point('handR'),b=receiver.point('handR')
 return {owner:t<when?'source':'receiver',gap:Math.hypot(a[0]-b[0],a[1]-b[1]),socket:t<when?a:b}
}
