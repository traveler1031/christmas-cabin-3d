import * as T from 'three'
import {V,PI} from './builders.js'
const {cos,sin,sqrt}=Math
export function ragdoll(a){
 const {scene,mesh,ball,pipe,shadow,light,dynamic}=a
 const cloud=0xfaf6eb,grey=0x807c82,dark=0x4f4748,frost=0xe0ddd9
 const cx=.222,cy=.978,cz=-2.64
 const coat=(x,y,z,w,h,d,col,r,n=24,m='fur')=>ball(x,y,z,w,h,d,col,r,n,0,m)
 // Contour of a curled adult Ragdoll and its downy chest ruff.
 coat(-.207,.948,-2.819,.49,.274,.323,0xf6e5d6,[0,-.09,-.101],36,'coat')

 coat(.123,.90,-2.74,.309,.247,.29,cloud,[0,.05,-.22],33)
 for(let j=0;j<10;j++){
  let u=j*.41-.22
  coat(.147-.235*cos(u),.909-.102*sin(u),-2.75+.231*sin(u),.117,.114,.105,cloud,[.04,.06,u],13)
 }
 // Bushy tail follows a spline, with a tapered tip.
 const path=new T.CatmullRomCurve3([V(-.426,.867,-2.97),V(-.685,.866,-2.767),V(-.54,.809,-2.506),V(-.238,.816,-2.411),V(.016,.817,-2.432)])
 const tail=new T.TubeGeometry(path,57,1,26,false)
 let p=tail.attributes.position
 for(let i=0;i<p.count;i++){
  let u=tail.attributes.uv.getX(i),c=path.getPointAt(u),v=V().fromBufferAttribute(p,i).sub(c)
  let w=(.11+.033*sin(u*PI))*sqrt(Math.max(.001,1-u**7))
  v.multiplyScalar(w);v.y*=.844;v.add(c);p.setXYZ(i,...v)
 }
 tail.computeVertexNormals()
 for(let i=0;i<=57;i++){
  const norm=tail.attributes.normal
  let n=V().fromBufferAttribute(norm,i*27).add(V().fromBufferAttribute(norm,i*27+26)).normalize()
  norm.setXYZ(i*27,...n);norm.setXYZ(i*27+26,...n)
 }
 mesh(tail,0,0,0,grey,'fur',undefined,undefined,[0,0,3,1])
 for(let side of [-1,1]){
  const x=cx+.102*side
  coat(x,.791,-2.446,.106,.069,.135,cloud,[0,side*.23,0],22)
  for(let j=-1;j<=1;j++)coat(x+.038*j,.776,-2.356,.041,.04,.045,cloud,undefined,12)
  // Rounded triangular ears with warm inner folds.
  const shape=new T.Shape()
  shape.moveTo(-.119,0)
  shape.bezierCurveTo(-.091,.049,.012,.158,.086,.177)
  shape.bezierCurveTo(.109,.176,.107,.067,.092,.034)
  shape.bezierCurveTo(.081,-.025,-.015,-.047,-.119,0)
  const geo=new T.ExtrudeGeometry(shape,{depth:.028,bevelThickness:.031,bevelSize:.026,bevelSegments:4,curveSegments:9})
  mesh(geo,cx+side*.135,cy+.112,cz-.039,dark,'fur',[-.24,side*.06,0],[side,1,1])
  const inner=new T.ShapeGeometry(shape,10)
  mesh(inner,cx+side*.154,cy+.128,cz+.036,0xbb8180,'',[-.22,side*.06,0],[side*.659,.814,1])
  for(let j=0;j<6;j++){
   const g=new T.ConeGeometry(.003,.023+j*.003,5)
   mesh(g,cx+side*(.146+.01*j),cy+.17,cz+.024,0xb59e8d,'',[-.31,.06,-.4*side])
  }
 }
 // White inverted V and blue-grey points are shaded on the curved face.
 const head=new T.SphereGeometry(1,64,42),p0=head.attributes.position
 for(let i=0;i<p0.count;i++){
  const u=p0.getX(i),v=p0.getY(i),z=p0.getZ(i)
  const muzzle=Math.exp(-u*u*11-(v+.224)**2*13)*Math.max(0,z)
  p0.setXYZ(i,u*(1-.11*v-.10*Math.max(0,-v-.28)),v,z+.123*muzzle)
 }
 head.computeVertexNormals()
 mesh(head,cx,cy,cz,cloud,'ragdoll',undefined,[.234,.209,.211])
 coat(cx,.885,-2.459,.101,.06,.06,cloud,undefined,22)
 const blink=[]
 for(let s of [-1,1]){
  coat(cx+.048*s,.922,-2.433,.068,.057,.057,cloud,[0,.17*s,0],24)
  let base=new T.Group();base.position.set(cx+s*.092,cy+.032,cz+.191);base.rotation.y=s*.355;base.rotation.z=s*.051;base.rotation.x=-.142
  base.name='ragdoll-eye';scene.add(base)
  const eye=new T.Group(),closed=new T.Group()
  base.add(eye,closed)
  function jewel(parent,g,col,x,y,z,scale){
   const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col}));parent.add(m)
   m.position.set(x,y,z);m.scale.set(...scale);return m
  }
  // A convex cornea with a limbal ring, radial iris fibers and two catchlights.
  const sphere=new T.SphereGeometry(1,34,26)
  const iris=new T.ShaderMaterial({
   vertexShader:`varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 q;
   void main(){
    vec2 v=vec2(q.x,q.y*.893);
    float r=length(v),phi=atan(v.y,v.x);
    vec2 p=v-vec2(0.,.09);
    float fiber=.42+.23*sin(phi*112.+r*3.)+.07*cos(phi*239.+1.)+.18*sin(phi*44.-r*5.);
    vec3 col=mix(vec3(.085,.22,.33),vec3(.34,.695,.86),clamp(.53-q.y*.87+fiber*.35,0.,1.));
    col*=.77+.5*fiber;col+=.07*vec3(.15,.4,.63)*sin(phi*23.);
    col=mix(col,vec3(.054,.073,.096),smoothstep(.667,.829,r));
    col=mix(vec3(.023,.038,.055),col,smoothstep(.502,.563,length(p*vec2(1.21,.87))));
    col+=vec3(.115,.135,.17)*smoothstep(.0,.69,v.y)*(1.-smoothstep(.42,.77,r));
    col+=vec3(1.,.968,.855)*(1.-smoothstep(.085,.139,distance(v,vec2(-.19,.251))));
    col+=vec3(.85,.73,.47)*(1.-smoothstep(.02,.064,distance(v,vec2(-.376,.172))));
    col+=vec3(.16,.22,.28)*(1.-smoothstep(.026,.081,distance(v,vec2(.333,-.34))));
    gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.05)),1.);
    #include <colorspace_fragment>
   }`})
  const eyeBall=new T.Mesh(sphere,iris);eyeBall.scale.set(.043,.035,.016)
  eye.add(eyeBall)
  const line=new T.CatmullRomCurve3([V(-.043,.003,0),V(-.022,-.006,.006),V(0,-.009,.007),V(.024,-.006,.006),V(.042,.003,0)])
  jewel(closed,new T.TubeGeometry(line,22,.004,8,false),0x261b1a,0,0,.005,[1,1,1])
  blink.push({eye,closed})
  pipe([[cx,.936,-2.375],[cx+s*.017,.91,-2.386],[cx+s*.036,.916,-2.39]],.0026,0x79514e)
  for(let j=0;j<8;j++){
   pipe([[cx+s*.067,.948-j*.006,-2.387],[cx+s*.184,.981-j*.017,-2.353],[cx+s*(.268+.043*sin(j*7)),.979-j*.024,-2.389+.049*sin(j*17)]],.00076,0xfdf2da,.15,4)
  }
 }
 const nose=new T.Shape()
 nose.moveTo(0,-.018);nose.bezierCurveTo(-.049,.008,-.024,.017,0,.01)
 nose.bezierCurveTo(.024,.017,.049,.008,0,-.018)
 mesh(new T.ExtrudeGeometry(nose,{depth:.009,bevelSize:.003,bevelThickness:.003,bevelSegments:3}),cx,.953,-2.381,0xb96569,'satin')
 for(let s of [-1,1])ball(cx+s*.016,.952,-2.369,.006,.0028,.002,0x723736,[0,0,s*.44],11)
 shadow(-.08,.733,-2.727,.87,.53,.95)
 light(.26,1.38,-2.09,.36,1,.835,.724,.45)
 let start=-50,now=0
 const ease=n=>Math.min(1,Math.max(0,n))
 dynamic.push(t=>{
  now=t
  const d=t-start,b=ease(d*4)*ease((3.6-d)*2.1)*(1-Math.exp(-((d-1.94)**2)*156))
  for(let {eye,closed} of blink){eye.visible=b>.06;eye.scale.y=Math.max(.01,b);closed.visible=b<.15}
 })
 return ()=>{start=now}
}
