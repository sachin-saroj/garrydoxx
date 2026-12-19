import * as T from './vendor/three.module.js'
import {interior} from './lib/locations3d.js'
import {cinema} from './lib/world.js'
import {direction} from './lib/direction.js'
export const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,9/16,.045,70)
export const room=interior(T,scene,{seed:735,wall:0xffc774,paint:0x0c7075})
// Shift the complete island and its dressing away from the witness sight line.
for(const m of room.root.children){
 if(m.isMesh&&!m.isInstancedMesh&&m.position.z>.52&&m.position.z<1.52&&m.position.y>.15&&m.position.y<1.5&&m.position.x<-.32&&m.position.x>-2)m.position.x-=.24
}
export const grade=cinema(T,renderer,scene,{inside:true,sun:[-4,4,-6],power:4,density:.022,exposure:1.49,aperture:2.8})
const bounce=new T.DirectionalLight(0xffefdc,1.24)
bounce.position.set(2,3,4);scene.add(bounce)
export const stage=direction(T,camera,[
 {id:'rattle',start:0,end:47,from:[-.87,1.51,2.65,.22,.99,.22,47],to:[-.47,.91,2.11,.23,1.04,.22,46],arc:-.08},
 {id:'doubt',start:48,end:103,from:[1.09,1.6,4.47,-.135,1.07,0,49],to:[.08,1.02,3.62,-.16,1.04,0,49],arc:.33},
 {id:'burst',start:104,end:167,from:[.27,.86,3.26,-.16,1.06,0,54],to:[.75,1.67,4.09,-.15,.82,0,46],arc:-.37},
 {id:'verdict',start:168,end:195,from:[.67,1.31,4.08,-.14,1.1,0,47],to:[.13,1.28,3.54,-.16,1.12,0,46]},
 {id:'sting',start:196,end:239,from:[.25,1.53,1.55,-.59,1.26,-.43,37],to:[-.27,1.28,1.31,-.59,1.22,-.43,38],arc:-.115}
])
export const blockers=[]
room.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.type==='BoxGeometry')blockers.push(o)})
