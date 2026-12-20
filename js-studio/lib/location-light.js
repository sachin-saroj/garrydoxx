import {cinema} from './world.js'
// In metres, +Y up. Maintain one shadow key across reverse angles.
export function locationLight(T,renderer,scene,{inside=false,sun=[-7,4.7,4.5],...overrides}={}){
 const preset=inside?{power:3.1,exposure:1.22,saturation:1.06,contrast:1.035,aperture:3.1,density:.012,haze:0xc6dadc}
 :{power:3.68,exposure:1.16,saturation:1.09,contrast:1.048,aperture:5.4,density:.023,haze:0xffe3cb}
 const grade=cinema(T,renderer,scene,{...preset,inside,sun,...overrides})
 grade.fill.intensity=inside?1.37:1.68
 const rim=new T.DirectionalLight(inside?0xc7dfff:0xffd58b,inside?.84:1.35)
 rim.position.set(2,3,-5)
 const soft=new T.DirectionalLight(0xffe5c7,inside?.93:.74)
 soft.position.set(2,4,5)
 scene.add(rim,soft)
 return {...grade,rim,soft,dispose(){scene.remove(rim,soft);grade.dispose()}}
}
