import {follow,rim,optics} from './cinema.mjs'
const cinema=location.search.includes('cinema')
import {props} from './contact.mjs'
import {shot} from './blocking.mjs'
import * as T from './three.module.js'
import {shop} from './shop.mjs'
import {sceneAt} from './story.mjs'
import {act,cast} from './acting.mjs'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(cinema?720:1080,cinema?1280:1920);
const fx=cinema?optics(renderer,720,1280):null
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,9/16,5,3000),counter=shop(scene)
const cv=document.createElement('canvas');cv.width=2880;cv.height=1776
const ctx=cv.getContext('2d'),atlas=new T.CanvasTexture(cv);atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
const hero=new T.Mesh(new T.PlaneGeometry(360,222),new T.MeshBasicMaterial({map:atlas,transparent:true,alphaTest:.17,side:T.DoubleSide}))
hero.castShadow=true;scene.add(hero);hero.position.set(0,104,0)
const layers=[-84,-83,-79,-39,-36,3,5].map(z=>{
 const tile=document.createElement('canvas');tile.width=1800;tile.height=1010
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const mesh=new T.Mesh(new T.PlaneGeometry(360,202),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.2,side:T.DoubleSide}))
 mesh.castShadow=true;mesh.position.set(0,94,z);scene.add(mesh)
 const shadow=new T.Mesh(new T.CircleGeometry(22,32),new T.MeshBasicMaterial({color:0x562326,transparent:true,opacity:.31,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.y=.38;shadow.position.set(0,.5,z);scene.add(shadow)
 return {ctx:tile.getContext('2d'),mesh,tex,shadow}
})
if(cinema){
 rim(hero.material,1/2400,.31)
 layers.forEach(l=>rim(l.mesh.material,1/1500,.36))
 scene.background=new T.Color(0xffdfaa)
 const trim=new T.MeshStandardMaterial({color:0x423040})
 for(let n=0;n<3;n++){
 const curve=new T.QuadraticBezierCurve3(new T.Vector3(-400,390+26*n,-190),new T.Vector3(0,210+16*n,-190),new T.Vector3(400,355-14*n,-190))
 scene.add(new T.Mesh(new T.TubeGeometry(curve,42,1,6,false),trim))
 }
 for(let i=0;i<9;i++){
 const h=250+Math.sin(i*7)*56
 const block=new T.Mesh(new T.BoxGeometry(127,h,66),new T.MeshBasicMaterial({color:i%2?0xd99c76:0xeab585}))
 block.position.set((i-4)*133,h/2,-262);scene.add(block)
 for(let j=-1;j<2;j++){
 const a=new T.Mesh(new T.BoxGeometry(18,27,5),new T.MeshBasicMaterial({color:0xb37b62}))
 a.position.set(block.position.x+j*34,h-26,-226);scene.add(a)
 }
 }

}
const grip=props(scene,cinema)
const cuts=[20.69,21.78,22.73,26.04,27.41,29.35,30.03,33.38]
function path(t){
 const p=shot(t)
 if(t<20.69){
 const u=Math.max(0,1-(t-17.8)/.92)
 p[0]=p[0]*.46;p[1]+=7;p[2]+=7+10*u;p[4]+=13*u
 }else if(t<21.78){
 p[0]*=.15;p[1]+=5;p[2]+=42
 }else if(t<22.73){p[0]=-48;p[1]=93;p[2]=99}
 else if(t<26.04){
 const u=Math.max(0,Math.min(1,(t-24.08)/.38))
 p[0]=10-41*u;p[2]=205-84*u;p[1]=103
 }else if(t>=27.41&&t<29.35){
 const u=(t-27.41)/1.94
 p[0]=-4+9*u;p[1]+=3-6*u;p[2]-=4*u;p[3]=14-28*u
 }else if(t>=30.03&&t<33.38){p[0]*=.3;p[1]+=5;p[2]+=24+Math.max(0,1-(t-30.03)/1.4)*25}
 return p
}
export const trace=[]

export const stats={humans:cast.length-2,errors:[],crowd:{}}
export function frame(f,check=false){
 const t=17.8+f/30
 if(!cinema)return expose(t,check,0)
 const row={f,t,actors:[],cam:follow(path,t,cuts)}
 globalThis.__performanceProbe=a=>row.actors.push(a)
 trace.push(row)
 expose(t,check,0)
 globalThis.__performanceProbe=null
 if(check)return
 const dt=.006
 const twice=!cuts.some(c=>t<c&&t+dt>=c)&&((t<22.6)||(t>=23.2&&t<24.7)||(t>27.4&&t<29.34)||t>=30)
 if(twice)expose(t+dt,false,1)
 fx.finish(twice)
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
function expose(t,check,i){
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height)
 ctx.save();ctx.scale(8,8);ctx.translate(180,215)
 const [x,y,width,ang,height]=cinema?follow(path,t,cuts):shot(t)
 camera.position.set(x+ang,y+height,width*2);camera.lookAt(x,y,0);camera.updateMatrixWorld()
 for(const layer of layers){
 const {ctx:c,mesh,shadow,tex}=layer;mesh.visible=shadow.visible=t>=30.03&&t<33.38
 if(mesh.visible){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1800,1010);c.setTransform(5,0,0,5,900,975);tex.needsUpdate=true}
 }
 const objects=grip(t,camera)
 if(cinema&&!i)trace.at(-1).objects=objects
 sceneAt(ctx,t,i?{errors:[],crowd:{}}:stats,objects,layers,cinema)
 ctx.restore();atlas.needsUpdate=true
 counter((t<30.03||t>=33.38)&&!(t>=27.41&&t<29.35))

 if(check)return
 if(cinema)return fx.sample(scene,camera,i,camera.position.distanceTo(new T.Vector3(x,y,0)))
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
export function testCast(){
 const cv=document.createElement('canvas');cv.width=1440;cv.height=13*170
 const c=cv.getContext('2d');c.fillStyle='#aacace';c.fillRect(0,0,cv.width,cv.height)
 let count=0
 for(const [j,s] of cast.entries()){
 let x=60+j%12*120,y=Math.floor(j/12)*170+146
 const score={attention:[[0,[1,.5]],[.42,[-1,-.5]]],accents:[[.32,1]],tracks:{r:[[0,[22,-42]],[.48,[42,-80]]]},states:{expr:[[0,'Curious'],[.29,'Shocked']]}}
 for(let i=0;i<=12;i++){
 c.save();if(i<12)c.globalAlpha=0
 act(c,s,i/25,x,y,.9,score)
 c.restore();count++
 }
 c.fillStyle='#102136';c.fillText(s.id,x-16,y+16)
 }
 stats.samples=count
 return cv.toDataURL('image/jpeg',.93).split(',')[1]
}
