// Original Three.js implementations for the studio. Time is in seconds.
import {observe} from './lived.mjs'
import * as T from './three.module.js'
export function follow(path,t,cuts,soft=.065){
 const index=cuts.filter(c=>t>=c).length
 const lo=cuts[index-1]??-Infinity, hi=cuts[index]??Infinity
 const out=path(t).map(()=>0)
 let sum=0
 for(let i=-5;i<=5;i++){
  const u=Math.min(hi-1e-6,Math.max(lo,t+i*soft*.5)), w=Math.exp(-i*i/8)
  path(u).forEach((v,j)=>out[j]+=v*w);sum+=w
 }
 return out.map(x=>x/sum)
}
export function rim(material,texel,amount=.45){
 material.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float border=0.;
 for(int i=1;i<=4;i++){
  float a=texture2D(map,vMapUv+vec2(-1.,.7)*float(i)*${Number(texel).toFixed(7)}).a;
  border+=(1.-a)*.25;
 }
 float lit=smoothstep(.18,.8,1.-vMapUv.x);
 diffuseColor.rgb*=mix(vec3(.79,.84,.97),vec3(1.08,1.,.89),lit);
 diffuseColor.rgb+=vec3(1.,.54,.17)*border*${Number(amount).toFixed(3)};
 `)
 }
 material.customProgramCacheKey=()=>String(texel)+'/'+amount
 material.needsUpdate=true
}
export function optics(renderer,w,h){
 const targets=[0,1].map(()=>{
  const a=new T.WebGLRenderTarget(w,h,{samples:2})
  a.depthTexture=new T.DepthTexture(w,h)
  return a
 })
 const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={a:{value:targets[0].texture},b:{value:targets[1].texture},z:{value:targets[0].depthTexture},lens:{value:new T.Vector3()},mixB:{value:0},grade:{value:new T.Vector3(1,1,1)},clock:{value:0}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;
 uniform sampler2D a,b,z;uniform vec3 lens;uniform float mixB,clock;uniform vec3 grade;
 float distanceAt(vec2 p){return lens.x*lens.y/(lens.y-texture2D(z,p).r*(lens.y-lens.x));}
 vec3 rgb(vec2 p){return mix(texture2D(a,p).rgb,texture2D(b,p).rgb,mixB);}
 void main(){
 float d=distanceAt(v),blur=smoothstep(.11,.55,abs(d-lens.z)/lens.z);
 vec3 c=rgb(v);float n=1.;
 if(blur>.02)for(int i=0;i<10;i++){
 float t=float(i)*2.4;vec2 p=v+vec2(cos(t),.5625*sin(t))*sqrt(float(i)+1.)*.0019*blur;
 float k=1.-smoothstep(.08,.31,abs(distanceAt(p)-d)/max(1.,d));c+=rgb(p)*k;n+=k;}
 c/=n;
 c=mix(c,vec3(.14,.22,.36),.065*blur*step(lens.z,d));
 float ao=0.;vec3 halo=vec3(0.);
 for(int j=0;j<8;j++){
  float theta=float(j)*2.4;
  vec2 uv=v+vec2(cos(theta),.5625*sin(theta))*(.004+.002*float(j));
  float dz=(d-distanceAt(uv))/max(d,1.);
  ao+=smoothstep(.002,.013,dz)*(1.-smoothstep(.022,.07,dz));
  halo+=max(vec3(0.),rgb(uv)-.86);
 }
 c=c*grade*(1.-ao*.038)+.044*halo;
 c+=.003*(fract(sin(dot(gl_FragCoord.xy+clock,vec2(12.9898,78.233)))*43758.54)-.5);
 c*=vec3(1.045,1.015,1.01);
 c=pow(max(c,vec3(0.)),vec3(1.095));
 c+=vec3(.002,.003,.008)*(1.-smoothstep(.05,.34,c.g));
 c+=.046*vec3(1.,.68,.3)*pow(v.y*(1.-v.x),3.);
 c*=1.04-.48*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return {setGrade(rgb,t){uniforms.grade.value.fromArray(rgb);uniforms.clock.value=t},sample(scene,camera,i,focus){
 if(!i)uniforms.lens.value.set(camera.near,camera.far,focus)
 renderer.setRenderTarget(targets[i]);renderer.render(scene,camera)
 const binding=camera.userData.worldFrame
 if(!i&&binding){
  delete camera.userData.worldFrame
  const {art,shot,t}=binding,{key,rim}=art.light
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let mapped=0,casters=0,receivers=0,near=Infinity,far=0
  const layers={},maps=new Set(),pos=new T.Vector3()
  art.root.traverseVisible(o=>{
   if(!o.isMesh||!o.material.visible||!frustum.intersectsObject(o))return
   if(o.castShadow)casters++
   if(o.receiveShadow)receivers++
   if(!o.material.map||o.material.isMeshBasicMaterial)return
   observe(T,o,camera,binding,layers)
   mapped++;maps.add(o.material.map)
   const d=-pos.setFromMatrixPosition(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
   if(d>0){near=Math.min(d,near);far=Math.max(d,far)}
  })
  globalThis.__worldProof={at:shot.at,f:Math.round(t*30),palette:shot.lighting.palette,
   layers,mapped,maps:maps.size,casters,receivers,range:Math.max(0,far-near),eye:camera.position.toArray(),
   shadows:renderer.shadowMap.enabled&&key.castShadow&&!!key.shadow.map,
   key:key.intensity,rim:rim.intensity,focus,air:art.skyline?.offset.x}
 }
 },finish(double){uniforms.mixB.value=double?.5:0;renderer.setRenderTarget(null);renderer.render(screen,cam)},
 dispose(){targets.forEach(t=>t.dispose());material.dispose();screen.children[0].geometry.dispose()}}
}
