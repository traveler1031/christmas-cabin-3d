import * as T from 'three'
// Individual tapered locks rooted in area-weighted samples of the lit meshes.
// Their bend follows the local surface, with a separate comb for cheek, tail and back.
export function groom(scene,batches,clock){
 let seed=757
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const g=new T.InstancedBufferGeometry()
 const count=140000
 let root=new Float32Array(count*3), color=new Float32Array(count*3), normals=new Float32Array(count*3), params=new Float32Array(count*2)
 let offset=0
 const A=new T.Vector3(),B=A.clone(),C=A.clone()
 for(let [name,samples] of [['coat',41000],['fur',59000],['ragdoll',40000]]){
  const b=batches[name],idx=b.index,n=idx.length/3,area=new Float64Array(n)
  let sum=0
  for(let i=0;i<n;i++){
   A.fromArray(b.pos,idx[3*i]*3)
   B.fromArray(b.pos,idx[3*i+1]*3).sub(A)
   C.fromArray(b.pos,idx[3*i+2]*3).sub(A)
   sum+=B.cross(C).length()
   area[i]=sum
  }
  function interp(o,data,a,b,c,l,m,r){
   for(let k=0;k<3;k++)o[offset*3+k]=data[a+k]*l+data[b+k]*m+data[c+k]*r
  }
  for(let j=0;j<samples;j++){
   let w=random()*sum,lo=0,hi=n-1
   while(hi>lo){
    const mid=(lo+hi)>>1
    if(area[mid]<w)lo=mid+1
    else hi=mid
   }
   const a=idx[lo*3]*3,c=idx[lo*3+1]*3,d=idx[lo*3+2]*3
   let l=random(),m=random()
   if(l+m>1){l=1-l;m=1-m}
   interp(root,b.pos,a,c,d,l,m,1-l-m)
   interp(color,b.c,a,c,d,l,m,1-l-m)
   interp(normals,b.nor,a,c,d,l,m,1-l-m)
   let x=root[3*offset],y=root[3*offset+1],z=root[3*offset+2]
   let len=name==='coat'?.041:name==='ragdoll'?.034:.033
   if(name==='fur'){
    if(y<.844&&x>.003||z>-2.44&&x>.079)len=.013
    else if(y>1.109&&x>-.036)len=.019
    else if(x<.04&&z>-2.655)len=.039
   }
   if(name==='ragdoll'&&z>-2.523){
    len=.005+.029*Math.min(1,Math.max(0,(Math.abs(x-.222)-.104)*8.3))
    if(y>1.045)len+=.012
   }
   params[2*offset]=len*(.42+.74*random())
   params[2*offset+1]=random()
   offset++
  }
 }
 // Interleave all surfaces so both detail levels keep an even coat.
 for(let i=offset-1;i>=1;i--){
  const j=Math.floor(random()*(i+1))
  for(let arr of [root,color,normals,params]){
   let s=arr===params?2:3
   for(let k=0;k<s;k++){
    let t=arr[i*s+k];arr[i*s+k]=arr[j*s+k];arr[j*s+k]=t
   }
  }
 }
 g.instanceCount=offset
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,.48,0,1,.48,0,0,1,0],3))
 g.setIndex([0,1,2,2,1,3,2,3,4])
 for(let [k,v] of Object.entries({root,strand:color,rootNormal:normals,params}))g.setAttribute(k,new T.InstancedBufferAttribute(v,k==='params'?2:3))
 const material=new T.ShaderMaterial({uniforms:{clock},side:T.DoubleSide,transparent:false,alphaToCoverage:true,
 vertexShader:`
 attribute vec3 root,rootNormal,strand;
 attribute vec2 params;
 uniform float clock;
 varying vec3 fiber;
 varying float span;
 void main(){
  vec3 n=normalize(rootNormal);
  float len=params.x,k=params.y;
  float face=step(.965,root.y)*step(.0,root.x)+step(.8,root.y)*step(.01,root.x)*step(root.y,.965);
  vec3 q=(root-vec3(.222,.978,-2.64))/vec3(.234,.209,.211);
  float mask=smoothstep(-.124,.178,abs(q.x)-.179+.50*q.y+.16*q.y*q.y+.018*sin(12.*q.x)*sign(q.x));
  mask*=smoothstep(-.48,-.18,q.y+.12*abs(q.x))*smoothstep(.04,.43,q.z)*(1.-smoothstep(1.028,1.097,length(q)));
  vec3 comb=vec3(-.84,-.58,-.12);
  if(root.z> -2.689&&root.x<.017&&root.y<1.03)comb=vec3(.98,-.44,.0);
  if(root.x>.012){
   comb=vec3(q.x*1.15,q.y-.47,-.38);
   if(root.y<.854) comb=vec3(.05,-.94,.73);
   if(root.y>1.149) comb.y=1.75;
  }
  vec3 t=comb-n*dot(n,comb);
  t+=vec3(sin(104.*root.y+3.),sin(97.*root.x),cos(135.*root.z))*.16;
  t+=.22*vec3(sin(342.*k),sin(593.*k),cos(458.*k));
  t=normalize(t);
  vec3 eye=normalize(cameraPosition-root);
  float f=position.y;
  vec3 P=root+n*(len*(.102*f+.245*sin(f*1.68))-.0005)+len*(t*f-vec3(0.,.128*f*f,0.));
  vec3 side=normalize(cross(eye,t+n*.4)+vec3(.00001));
  float taper=(1.-.77*f);
  P+=side*(position.x*taper*(.00032+.019*len)*(.62+1.12*k));
  float factor=smoothstep(.78,1.11,P.y)*(1.-smoothstep(-.19,.19,P.x));
  P.y+=factor*.008*sin(1.89*clock);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
  vec3 base=strand*mix(vec3(1.),vec3(.127,.15,.179),mask);
  float rim=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
  base*=.664+.26*f+.286*k;
  base+=vec3(.22,.32,.47)*rim*max(0.,n.y*.91-n.z*.36)*(.44+.56*k);
  fiber=base/(.935+.586*base);
  span=position.x;
 }`,
 fragmentShader:`
 varying vec3 fiber;
 varying float span;
 void main(){
  gl_FragColor=vec4(fiber,1.-smoothstep(.6,1.,abs(span)));
  #include <colorspace_fragment>
 }`})
 const center=new T.Vector3(0,1,-2.6)
 const locks=new T.Mesh(g,material)
 locks.frustumCulled=false;locks.name='Brushed Ragdoll coat'
 locks.onBeforeRender=(r,s,camera)=>{g.instanceCount=Math.round(42000+(offset-42000)*T.MathUtils.smoothstep(5.4-camera.position.distanceTo(center),0,3.3))}
 scene.add(locks)
}
