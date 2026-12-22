import {physical} from './physical.mjs'
import {role} from './roles.mjs'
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
 const [cadence,weight]=signatures[who.gait]||[1,1],tempo=(cadence+role(who.id).rate)*.5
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
export function stride(distance,step=24,planted=true){
 let q=distance/step,n=Math.floor(q),u=q-n,feet=[],lift=[],footAngles=[]
 for(let i=0;i<2;i++){
 const swing=((n%2)+2)%2===i
 if(planted){
  const phase=smooth(u), contact=swing?-.5+2*phase:.5
  feet.push(step*(contact-u)+(i?-5:5))
  lift.push(swing?Math.min(11,.48*step)*Math.sin(Math.PI*phase):0)
  footAngles.push(swing?.29*Math.sin(2*Math.PI*phase):0)
  continue
 }
 feet.push(step*((swing?(-.5+2*smooth(u)):.5)-u)+(i?-8:8))
 lift.push(swing?11*Math.sin(Math.PI*u)**1.4:0)
 footAngles.push(swing?.35*Math.sin(2*Math.PI*u):0)
 }
 return {feet,lift,footAngles,hipBob:-2.2*Math.cos(2*Math.PI*u),r:[19+17*Math.cos(Math.PI*q),-49],l:[-16-17*Math.cos(Math.PI*q),-48],tilt:.13}
}
export function act(ctx,id,t,x,y,size,score,opts={}){
 const cue=direct(id,t,score),pose={...cue,...opts}
 const signature=role(id.id||id),beat=(t-(score.origin??0))*signature.rate
 const beats=signature.targets
 const response=track(beat,[[0,[-20,-48]],[.85,beats[0]],[1.74,beats[1]],[3.13,beats[2]],[4.55,[-20,-46]]])
 if(!pose.l)pose.l=response
 if(opts.tilt!=null)pose.tilt=opts.tilt+(cue.tilt||0)*.63
 if(opts.headTilt!=null)pose.headTilt=opts.headTilt+(cue.headTilt||0)*.55
 if(opts.hipBob!=null)pose.hipBob=opts.hipBob+(cue.hipBob||0)
 if(score.finish&&t>=score.finish)pose.expr=signature.expr
 if(!opts.lockWeight){
 const stance=(pose.feet?.[1]||0)+(pose.feet?.[0]||0)
 const reach=(pose.r?.[0]||20)-20
 pose.pelvisShift=(pose.pelvisShift||0)+.14*stance-.054*reach
 pose.tilt=(pose.tilt||0)+.0016*reach
 }
 pose.headTilt=(pose.headTilt||0)-.14*(pose.tilt||0)

 if(score.physical)Object.assign(pose,physical(id.id||id,t,score.physical,pose,opts.handCommands,opts))
 ctx.save();ctx.translate(x,y);ctx.scale(size,size)
 const joints=(id.id||id)==='NANDU'&&!opts.volumeDesign?nandu(ctx,t,pose):drawActor(ctx,id,t,pose);ctx.restore()
 const point=key=>joints?.[key]&&[x+joints[key][0]*size*pose.turn,y+joints[key][1]*size]
 if(Array.isArray(globalThis.__gdV6)) globalThis.__gdV6.push(id.id||id)
 const report=opts.designProbe??globalThis.__performanceProbe
 if(report&&joints?.headCenter) report({
 id:id.id||id,t,x,y,size,turn:pose.turn,expr:pose.expr,
 ...Object.fromEntries(['headCenter','headTop','neckBase','shL','shR','elbowL','elbowR','handL','handR','footL','footR'].map(k=>[k,point(k)]))})
 return {pose,point,joints}
}
// Beat-level timing is authored. Never guess the verb from motion or camera velocity.
export function handoff(t,source,receiver,when){
 const a=source.point('handR'),b=receiver.point('handR')
 return {owner:t<when?'source':'receiver',gap:Math.hypot(a[0]-b[0],a[1]-b[1]),socket:t<when?a:b}
}

export function signature(id,t){
 const r=role(id),tempo=r.rate
 const beats=[.77,2.28,3.84]
 const neutral=[-18,-44]
 let left=neutral,right=[23,-46],bend=0,tilt=0,bob=0,look=[.24,.12],expr='Neutral',hand='Relaxed',head=0,shift=0
 for(let i=0;i<3;i++){
 const m=r.moves[i],p=(t-beats[i])*(.84+.16*tempo)
 const u=track(p,[[-.59,0],[-.39,-.13],[-.07,1.06],[.09,1],[.38,.91],[.78,0]])
 if(!u)continue
 const target=r.targets[i],low=target[1]>-48,high=target[1]<-94
 const strength=r.mood==='Firm'?1.14:r.mood==='Dry'?.66:1
 const two=['spread','clap','lift','hold','pull','catch','cheer','weigh','type','carry','read','roll','mix','tie','steer','frame','stack','measure','float','bow'].includes(m)
 const tap=['hammer','stir','grind','type','stamp','wave','sweep','brush','strum','twist'].includes(m)
 const side=i===1&&!two?-1:1
 const arc=tap?Math.sin(p*23)*7:0
 const dominant=[-target[0]+arc,target[1]+(tap?6*Math.cos(23*p):0)]
 const support=two?target:[-17+side*9,-51-(high?16:8)]
 left=mix(left,side===1?support:[-dominant[0],dominant[1]],u)
 right=mix(right,side===1?dominant:[-support[0],support[1]],u)
 bend+=u*(low?.64:m==='bow'?.48:.06)
 tilt+=u*strength*(low?.13:high?-.17:.12)*side
 shift-=u*side*(low?3:5)
 bob+=u*(high?3:-2)
 head+=u*(m==='nod'?.15*Math.sin(p*14):-.09*side)
 if(p>-.44&&p<.6){look=[side*.85,low?.84:high?-.52:.17];expr=i===2?r.expr:low?'Focussed':high?'Hopeful':'Curious';hand=['order','point','tap','hush'].includes(m)?'Point':tap?'Fist':'Open palm'}
 }
 return {r:right,l:left,tilt,bend,hipBob:bob,look,yaw:look[0],headTilt:head,expr,pelvisShift:shift,lPose:hand,rPose:hand}
}
