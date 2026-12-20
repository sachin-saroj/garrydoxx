import {makeLetterGrip} from './grip.mjs'
import * as T from './three.module.js'
import {station} from './station.mjs'
import {solve,kit,pose,draw,keys,ease} from './actor.mjs'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1080,1920);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,9/16,5,6200),env=station(scene)
const cv=document.createElement('canvas');cv.width=1152;cv.height=1480
const ctx=cv.getContext('2d'),K=kit(ctx,Path2D)
const atlas=new T.CanvasTexture(cv);atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
const hero=new T.Mesh(new T.PlaneGeometry(576,740),new T.MeshBasicMaterial({map:atlas,transparent:true,alphaTest:.17,side:T.DoubleSide}))
hero.castShadow=true;scene.add(hero)
const shade=env.tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#321723b0');g.addColorStop(1,'#24102800');c.fillStyle=g;c.fillRect(0,0,128,128)})
shade.transparent=true;shade.depthWrite=false
const shadows=[0,1].map(()=>{const s=env.mesh(new T.PlaneGeometry(76,47),shade,0,.8,0);s.rotation.x=-Math.PI/2;s.castShadow=false;return s})
export const stats={reach:0,gap:0,contacts:0,drift:0}
const hold=makeLetterGrip(scene,camera,env,stats)
export function frame(f){
 let t=f/30,P=pose(t),k=a=>keys(t,a)
 const x=k([0,93,2.4,320,3.6,320,5,336,7.5,316,8.76,402,9.11,500,9.86,796,10.58,1097,11.47,1383,13.6,1372],true)
 const y=k([0,449,2.4,449,3.25,395,4.34,431,6,415,7.6,411,8.7,448,11.3,447,12.13,414,13.58,436])
 const z=k([0,935,2.4,944,3.18,809,4.4,888,5.96,535,7.47,492,8.7,984,10.9,976,11.6,906,12.28,727,13.6,826])
 const orbit=k([0,238,2.6,60,4.67,-105,7.65,77,8.7,182,11.36,62,13.6,-143])
 camera.position.set(x+orbit,748-y+30*Math.sin(t),z)
 camera.lookAt(x,748-y,0);camera.updateMatrixWorld()
 env.tick(t);hold(P)
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height)
 ctx.save();ctx.scale(2,2);ctx.translate(288-P.hip.x,-30);draw(K,P);ctx.restore()
 const x0=Math.round(2*(P.neck.x-P.hip.x+288)),y0=Math.round(2*(P.neck.y-30))
 const pixels=ctx.getImageData(x0-6,y0-56,12,88).data
 let empty=0
 for(let row=0;row<88;row++){
  let a=0;for(let col=0;col<12;col++)a+=pixels[(row*12+col)*4+3]
  if(!a)empty++
 }
 stats.gap=Math.max(stats.gap,empty)
 atlas.needsUpdate=true;hero.position.set(P.hip.x,348,0)
 P.feet.forEach((a,i)=>{shadows[i].position.x=a.x;shadows[i].scale.setScalar(.3+.7*Math.exp(-a.lift/21))})
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
