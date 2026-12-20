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
export const stats={humans:cast.length-2}
export function frame(f){
 const t=17.8+f/30
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height)
 ctx.save();ctx.scale(8,8);ctx.translate(180,215)
 const [x,y,width,ang]=sceneAt(ctx,t,stats)
 ctx.restore();atlas.needsUpdate=true
 counter((t<30.03||t>=33.38)&&!(t>=27.41&&t<29.35))
 camera.position.set(x+ang,y+11,width*2);camera.lookAt(x,y,0);camera.updateMatrixWorld()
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