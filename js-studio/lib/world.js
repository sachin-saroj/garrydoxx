// The caller owns the WebGL renderer and scene. Units are metres, Y up.
export function cinema(T,r,scene,{inside=false,warm=1,exposure=1.08,contrast=1.04,saturation=1.06,aperture=4,sun=[-4,6,2],power=2.5,haze=0xbedeee,density=.027}={}){
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 const key=new T.DirectionalLight(0xffe1ae,power),fill=new T.HemisphereLight(0xd3ebff,0xe9b186,inside?1.05:1.32)
 key.position.set(...sun);key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 const k=inside?4.5:8
 Object.assign(key.shadow.camera,{left:-k,right:k,top:k,bottom:-k,near:.1,far:32})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.009;key.shadow.bias=-.00022;key.shadow.radius=3
 scene.add(key,key.target,fill)
 const oldFog=scene.fog;scene.fog=new T.FogExp2(haze,density)
 const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:2})
 const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={}
 for(const [name,value] of Object.entries({img:rt.texture,zmap:rt.depthTexture,size:new T.Vector2(),focus:3,zn:.05,zf:100,warm,exposure,contrast,saturation,aperture}))uniforms[name]={value}
 const plane=new T.PlaneGeometry(2,2)
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D img,zmap;uniform vec2 size;
 uniform float zn,zf,focus,aperture,exposure,contrast,saturation,warm;
 float distAt(vec2 uv){return zn*zf/(zf-texture2D(zmap,uv).x*(zf-zn));}
 void main(){
 float d=distAt(v),blur=clamp((abs(1.-focus/d)-.115)*1.45,0.,1.)*aperture*size.y/960.;
 vec3 rgb=texture2D(img,v).rgb;float total=1.;
 if(blur>.28)for(int i=1;i<=18;i++){
 float n=float(i),a=n*2.399963;vec2 q=v+vec2(cos(a),sin(a))*sqrt(n/18.)*blur/size;
 float w=smoothstep(.76,.99,distAt(q)/d);
 rgb+=w*texture2D(img,q).rgb;total+=w;}
 rgb=max(rgb/total*exposure*vec3(warm,1.,2.-warm),vec3(0.));
 // Soft highlight shoulder in linear space. Preserve pastel whites.
 vec3 h=max(rgb-.58,vec3(0.));rgb=min(rgb,vec3(.58))+.42*h/(h+.42);
 float y=dot(rgb,vec3(.2126,.7152,.0722));
 rgb=mix(vec3(y),rgb,saturation);rgb=(rgb-.24)*contrast+.24;
 rgb*=1.-.13*dot(v-.5,v-.5);
 gl_FragColor=vec4(max(vec3(0.),rgb),1.);
 #include <colorspace_fragment>
 }`})
 post.add(new T.Mesh(plane,mat))
 const size=uniforms.size.value
 function render(camera,target){
  if(!camera.isPerspectiveCamera||!target?.isVector3)throw Error('Perspective camera and world focus point required')
  camera.updateMatrixWorld()
  const z=-target.clone().applyMatrix4(camera.matrixWorldInverse).z
  if(!(z>camera.near&&z<camera.far))throw Error('Focus outside camera depth')
  r.getDrawingBufferSize(size);rt.setSize(size.x,size.y)
  uniforms.zn.value=camera.near;uniforms.zf.value=camera.far;uniforms.focus.value=z
  const prev=r.getRenderTarget()
  try{r.setRenderTarget(rt);r.clear();r.render(scene,camera)}finally{r.setRenderTarget(prev)}
  const draws=r.info.render.calls
  r.render(post,cam)
  return {focus:z,draws}
 }
 function dispose(){scene.remove(key,key.target,fill);scene.fog=oldFog;key.shadow.dispose();rt.dispose();mat.dispose();plane.dispose()}
 return {render,dispose,key,fill,uniforms}
}

// Seeded material workshop. Build once per location, animate by absolute time.
export function workshop(T,scene,seed=42){
 const root=new T.Group();scene.add(root)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cache=new Map(),materials=new Map(),textures=new Set()
 function tex(size,paint,repeat=1){
  const el=document.createElement('canvas');el.width=el.height=size;paint(el.getContext('2d'),size)
  const t=new T.CanvasTexture(el);textures.add(t);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;return t
 }
 function finish(color,style='plain',repeat=1){
  if(color.isMaterial)return color
  const id=[color,style,repeat].join('/')
  if(materials.has(id))return materials.get(id)
  let map
  if(!['plain','metal','glaze'].includes(style)){
   if(!cache.has(style))cache.set(style,tex(512,c=>{
    c.fillStyle='#dedcdb';c.fillRect(0,0,512,512)
    for(let i=0;i<26000;i++){
     c.fillStyle=rand()<.5?'#25130628':'#fffffe59'
     c.fillRect(rand()*512,rand()*512,style==='wood'?rand()*55:rand()*4,rand()*2+.3)
    }
    if(style==='wood')for(let i=0;i<80;i++){
     const y=rand()*512;c.strokeStyle='#41221335';c.beginPath();c.moveTo(0,y);c.bezierCurveTo(160,y+rand()*24,320,y-rand()*20,512,y);c.stroke()
    }
    if(style==='tile')for(let x=0;x<512;x+=128)for(let y=0;y<512;y+=128){
     c.strokeStyle='#524938';c.lineWidth=3;c.strokeRect(x,y,128,128)
     c.save();c.translate(x+64,y+64);c.fillStyle='#44656d'
     for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,34,8,25,0,0,7);c.fill()}
     c.fillStyle='#fff6cd';c.fillRect(-9,-9,18,18);c.restore()
    }
   }))
   map=cache.get(style).clone();textures.add(map);map.repeat.set(repeat,repeat);map.needsUpdate=true
  }
  const m=new T.MeshStandardMaterial({color,map,roughness:style==='glaze'?.24:style==='metal'?.36:.83,metalness:style==='metal'?.36:0})
  materials.set(id,m);return m
 }
 function mesh(g,m,x,y,z,parent=root){
  const a=new T.Mesh(g,finish(m));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;parent.add(a);return a
 }
 const cube=new T.BoxGeometry()
 function box(x,y,z,w,h,d,m,p){const a=mesh(cube,m,x,y,z,p);a.scale.set(w,h,d);return a}
 function tube(x,y,z,top,base,h,m,p){return mesh(new T.CylinderGeometry(top,base,h,32),m,x,y,z,p)}
 function ring(x,y,z,r,b,m,p){const a=mesh(new T.TorusGeometry(r,b,8,40),m,x,y,z,p);a.rotation.x=Math.PI/2;return a}
 function batch(g,items){
  const a=new T.InstancedMesh(g,finish(0xffffff),items.length),o=new T.Object3D()
  items.forEach(([x,y,z,w,h,d,col,tilt=0],i)=>{
   o.position.set(x,y,z);o.rotation.set(0,rand()*6.28,tilt);o.scale.set(w,h,d);o.updateMatrix()
   a.setMatrixAt(i,o.matrix);a.setColorAt(i,new T.Color(col))
  });a.castShadow=a.receiveShadow=true;root.add(a);return a
 }
 function dispose(){
  const gs=new Set(),ms=new Set(materials.values())
  root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);if(o.isInstancedMesh)o.dispose()})
  for(const a of [...gs,...ms,...textures])a.dispose()
  scene.remove(root)
 }
 return {root,rand,tex,finish,mesh,box,tube,ring,batch,dispose}
}
