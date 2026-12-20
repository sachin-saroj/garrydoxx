// Continuous tapered forearm skin. Bones keep their lengths and the wrist is the IK endpoint.
export function armSkin(T,parent,material){
 const N=12,K=10,g=new T.BufferGeometry(),index=[]
 const p=new T.BufferAttribute(new Float32Array((N+1)*K*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',p)
 for(let i=0;i<N;i++)for(let j=0;j<K;j++){
  const a=i*K+j,b=i*K+(j+1)%K;index.push(a,b,a+K,b,b+K,a+K)
 }
 g.setIndex(index)
 const m=new T.Mesh(g,material);parent.add(m);m.frustumCulled=false;m.castShadow=true
 const v=()=>new T.Vector3(),d=v(),n=v(),b=v(),c=v()
 function update(start,elbow,end){
  const u=elbow.clone().sub(start),w=end.clone().sub(elbow)
  const r=Math.min(.071,.32*u.length(),.32*w.length())
  const a=elbow.clone().addScaledVector(u.normalize(),-r),z=elbow.clone().addScaledVector(w.normalize(),r)
  n.crossVectors(u,w)
  if(n.lengthSq()<1e-7)n.crossVectors(u,Math.abs(u.z)<.8?new T.Vector3(0,0,1):new T.Vector3(1,0,0))
  n.normalize()
  for(let i=0;i<=N;i++){
   const f=(i-1)/(N-2)
   if(i===0){c.copy(start);d.copy(u)}
   else if(i===N){c.copy(end);d.copy(w)}
   else{
    c.copy(a).multiplyScalar((1-f)**2).addScaledVector(elbow,2*f*(1-f)).addScaledVector(z,f*f)
    d.lerpVectors(u,w,f).normalize()
   }
   b.crossVectors(d,n).normalize()
   const width=i===0?.014:i===N?.0095:.0127+.0014*Math.sin(f*Math.PI)
   for(let j=0;j<K;j++){
    const x=Math.cos(2*Math.PI*j/K)*width,y=Math.sin(2*Math.PI*j/K)*width
    p.setXYZ(i*K+j,c.x+x*n.x+y*b.x,c.y+x*n.y+y*b.y,c.z+x*n.z+y*b.z)
   }
  }
  p.needsUpdate=true;g.computeVertexNormals();g.boundingSphere=null;g.boundingBox=null
 }
 return {mesh:m,update}
}
// Eye lead precedes a smaller head turn and delayed trunk counterbalance.
export function reaction(frame,onset,side=1,strength=1){
 const ease=(s,e)=>{const u=Math.max(0,Math.min(1,(frame-onset-s)/(e-s)));return u*u*(3-2*u)}
 const q=(a,b,c,d)=>strength*(ease(a,b)-ease(c,d))
 return {gaze:side*q(0,3,17,23),tilt:side*(.079*q(3,9,13,24)-.02*q(15,21,23,31)),
  roll:side*.62*q(5,10,15,26),hip:side*1.45*q(7,14,18,28),dip:.105*q(6,11,12,22)}
}
