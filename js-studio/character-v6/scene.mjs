import {props} from './contact.mjs'
import {shot} from './blocking.mjs'
import * as T from './three.module.js'
import {shop} from './shop.mjs'
import {sceneAt} from './story.mjs'
import {act,cast} from './acting.mjs'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1080,1920);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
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
const grip=props(scene)
export const stats={humans:cast.length-2,errors:[],crowd:{}}
export function frame(f,check=false){
 const t=17.8+f/30
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height)
 ctx.save();ctx.scale(8,8);ctx.translate(180,215)
 const [x,y,width,ang,height]=shot(t)
 camera.position.set(x+ang,y+height,width*2);camera.lookAt(x,y,0);camera.updateMatrixWorld()
 for(const layer of layers){
 const {ctx:c,mesh,shadow,tex}=layer;mesh.visible=shadow.visible=t>=30.03&&t<33.38
 if(mesh.visible){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1800,1010);c.setTransform(5,0,0,5,900,975);tex.needsUpdate=true}
 }
 sceneAt(ctx,t,stats,grip(t,camera),layers)
 ctx.restore();atlas.needsUpdate=true
 counter((t<30.03||t>=33.38)&&!(t>=27.41&&t<29.35))

 if(check)return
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
