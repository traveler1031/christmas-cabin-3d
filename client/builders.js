import {bindings} from './library.js'
import {groom} from './fibers.js'
import {surface} from './look.js'
import {decor,sprig} from './patterns.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI, tau=2*PI
const {sin,cos,max,min,sqrt}=Math
export function atelier(scene,maps){
 let seed=32
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const batches={}, lights=[], shines=[], sinks=[], dynamic=[], slots=[]
 let group=''
 const props={},banks=['fire','lamp','floorLamp']
 const lightPower={value:new T.Vector3(1,1,1)},switches={fire:true,lamp:true,floorLamp:true}
 const channel=(k='')=>group=k
 let prev=0
 dynamic.push(t=>{
  const step=1-Math.exp(-Math.max(0,t-prev)*10)
  prev=t
  banks.forEach((key,i)=>{
   const v=lightPower.value.getComponent(i)
   lightPower.value.setComponent(i,v+(Number(switches[key])-v)*step)
  })
 })
 const cache=new Map(), up=V(0,1,0), origin=V(0,0,0)
 function geo(k,create){if(!cache.has(k))cache.set(k,create());return cache.get(k)}
 function light(x,y,z,power,r,g,b,spread=.5){lights.push([x,y,z,power,r,g,b,spread,banks.indexOf(group)])}
 // Bake the bounce from lamps and hearth into the static geometry, including occlusion under props.
 function shadow(x,y,z,w,d,a=.7){sinks.push([x,y,z,w,d,a])}
 function glow(x,y,z,size,color=0xffaf40,opacity=.6,rate=1){shines.push([x,y,z,size,color,opacity,rate,banks.indexOf(group)])}
 function mesh(g,x,y,z,col,map='',rot=[0,0,0],scale=[1,1,1],uv=null,emission=0){
  const q=rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot))
  const m=new T.Matrix4().compose(V(x,y,z),q,V(...scale)),nm=new T.Matrix3().getNormalMatrix(m)
  const {position,normal,uv:tx}=g.attributes
  const b=batches[group?group+'|'+map:map]??={pos:[],nor:[],uv:[],c:[],index:[],em:[]},off=b.pos.length/3
  const color=new T.Color(col),p=V(),n=V()
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(m); n.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
   b.pos.push(p.x,p.y,p.z); b.nor.push(n.x,n.y,n.z)
   b.c.push(color.r,color.g,color.b);b.em.push(emission)
   if(tx){let u=tx.getX(i),v=tx.getY(i);b.uv.push(uv?uv[0]+u*uv[2]:u,uv?uv[1]+v*uv[3]:v)}
  }
  if(!tx)for(let i=0;i<position.count;i++)b.uv.push(0,0)
  if(g.index)for(let i of g.index.array)b.index.push(i+off)
  else for(let i=0;i<position.count;i++)b.index.push(i+off)
 }
 function box(x,y,z,w,h,d,col,map='',rot,uv,em){
  let unit=map==='rug'?.048:map==='wood'||map==='floor'?.104:.14
  let a=Math.ceil(w/unit),b=Math.ceil(h/unit),c=Math.ceil(d/unit)
  mesh(geo('b'+[a,b,c],()=>new T.BoxGeometry(1,1,1,a,b,c)),x,y,z,col,map,rot,[w,h,d],uv,em)
 }
 function soft(x,y,z,w,h,d,r,col,map='',rot,uv,em){
  mesh(geo('s'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,2,r)),x,y,z,col,map,rot,[1,1,1],uv,em)
 }
 function ball(x,y,z,w,h,d,col,rot,n=10,em=0,material=''){
  mesh(geo('o'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.7))),x,y,z,col,material,rot,[w,h,d],null,em)
 }
 function cyl(x,y,z,rt,rb,h,col,rot,map='',n=16,em=0){
  let a=rt/rb
  mesh(geo('c'+[a,n],()=>new T.CylinderGeometry(a,1,1,n)),x,y,z,col,map,rot,[rb,h,rb],null,em)
 }
 function stick(a,b,r,col,top=r,n=7,map='',em=0){
  const v=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(v,.5)
  cyl(...mid,top,r,v.length(),col,new T.Quaternion().setFromUnitVectors(up,v.normalize()),map,n,em)
 }
 function pipe(points,r,col,em=0,n=6,material=''){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  mesh(new T.TubeGeometry(path,points.length*3,r,n,false),0,0,0,col,material,undefined,undefined,null,em)
 }
 function halo(){
  const g=new T.BufferGeometry(),p=[],colors=[],settings=[],controls=[]
  for(let [x,y,z,w,col,a,f,id] of shines){
   p.push(x,y,z);let c=new T.Color(col);colors.push(c.r,c.g,c.b)
   settings.push(w,a,f);controls.push(id)
  }
  for(let [k,v] of Object.entries({position:p,tint:colors,params:settings}))g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  g.setAttribute('switchId',new T.Float32BufferAttribute(controls,1))
  const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{lightPower,t:{value:0},height:{value:900},boost:{value:0}},
   vertexShader:`uniform vec3 lightPower;attribute float switchId;attribute vec3 tint; attribute vec3 params;uniform float t,height,boost;varying vec4 shine;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   float k=params.z;float a=params.y*(1.+.17*sin(t*k+position.x*6.+position.y*5.)+.08*sin(t*3.*k+position.z*17.));
   if(position.x>1.3&&position.z<-1.) a*=1.+boost;
   if(switchId>=0.)a*=lightPower[int(switchId)];shine=vec4(tint,a);gl_PointSize=clamp(params.x*height*projectionMatrix[1][1]*.5/max(.1,-p.z),1.,880.);}`,
   fragmentShader:`varying vec4 shine;void main(){vec2 uv=abs(gl_PointCoord-0.5)*2.;float r=length(uv);float f=pow(max(0.,1.-r),3.6);
   float gleam=.105*exp(-min(abs(uv.x-uv.y),abs(uv.x+uv.y))*76.-r*6.);
   gl_FragColor=vec4(shine.rgb,shine.a*.395*(f+gleam+.38*exp(-28.*r)));}`
  })
  const cloud=new T.Points(g,mat);cloud.frustumCulled=false;cloud.renderOrder=5;scene.add(cloud)
  dynamic.push((t,h,b)=>{mat.uniforms.t.value=t;mat.uniforms.height.value=h;mat.uniforms.boost.value=b})
 }
 function finish(){
  maps.collect?.(batches,lights)
  if(maps.ao&&maps.ao.length!==Object.values(batches).reduce((n,b)=>n+b.em.length*5,0)) throw Error('Rebuild light data after changing geometry')
  const clock={value:0};dynamic.push(t=>clock.value=t)
  let vi=0
  for(const [key,b] of Object.entries(batches)){
   const [part,map]=key.includes('|')?key.split('|'):['',key]
   const bank=banks.indexOf(part)
   const movable=part&&bank===-1
   let {pos:p,nor:n,c:rgb,em,uv,index}=b
   let shade=new Float32Array(p.length/3),driven=new Float32Array(p.length/3)
   for(let i=0;i<p.length;i+=3){
    let x=p[i],y=p[i+1],z=p[i+2],nx=n[i],ny=n[i+1],nz=n[i+2],s=em[i/3]
    const data=maps.ao
    let ao=data?data[vi]/255:1
    let R=data?(data[vi+1]/102)**2:.68,G=data?(data[vi+2]/102)**2:.57,B=data?(data[vi+3]/102)**2:.43
    driven[i/3]=data?data[vi+4]:0;vi+=5
    let contact=1.
    if(y>.047&&y<.18)contact*=.54+.46*min(1,y*5.5)
    if(ny>.35&&s<1)for(let j=0;j<sinks.length;j++){
     let h=sinks[j]
     if(y<h[1]-.045||y>h[1]+.025)continue
     let d=((x-h[0])/h[3])**2+((z-h[2])/h[4])**2
     if(d<1)contact*=1-h[5]*(1-d)**2
    }
    ao*=contact;shade[i/3]=ao
    if(map==='wood'||map==='floor'){R*=1.97;G*=2.82;B*=3.48}
    if(map==="table"){R*=1.68;G*=1.77;B*=1.92}
    if(map==="sprig"||map==="frost"){R*=1.04;G*=1.25;B*=1.68}
    if(map==="knit"||map==="linen"){R*=1.1;G*=1.06;B*=1.08}
    if(map==="stone"){R*=2.32;G*=1.96;B*=1.7}
    if(map==="fur"||map==="ragdoll"||map==="coat"){R*=1.16;G*=1.34;B*=1.6}
    rgb[i]*=s>=1?s:contact*R+s;rgb[i+1]*=s>=1?s:contact*G+s;rgb[i+2]*=s>=1?s:contact*B+s
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index)
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setAttribute('occlusion',new T.BufferAttribute(shade,1))
   g.setAttribute('power',new T.Float32BufferAttribute(em,1))
   g.setAttribute('influence',new T.BufferAttribute(driven,1))
   const mat=surface(map,maps[map]||null,clock,maps.probe,lightPower,bank,movable)
   const obj=new T.Mesh(g,mat)
   obj.name=key;scene.add(obj)
   if(movable)(props[part]??=[]).push(obj)
   if(!maps.collect&&!['fur','ragdoll','coat'].includes(map))delete batches[key]
  }
  if(!maps.collect)groom(scene,batches,clock)
  halo()
 }
 return {scene,maps,props,switches,channel,lightPower,dynamic,slots,mesh,box,soft,ball,stick,cyl,pipe,light,shadow,glow,rnd,finish}
}
export function texture(image){
 let t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
}
export function materials(images,canvas){
 let maps={canvas,book:bindings(canvas)}
 for(const [name,[x,y,w,h]] of Object.entries({wood:[3,2,622,572],rug:[630,1,621,573],brick:[3,581,620,669],plaid:[630,581,620,669]})){
  let c=canvas(w,h);c.getContext('2d').drawImage(images.materials,x,y,w,h,0,0,w,h)
  maps[name]=texture(c)
 }
 function toned(im,weight,offset){
  const w=im.width,h=im.height,c=canvas(w,h),ctx=c.getContext('2d')
  ctx.drawImage(im,0,0);const data=ctx.getImageData(0,0,w,h),p=data.data
  for(let j=0;j<p.length;j+=4){p[j]=p[j+1]=p[j+2]=p[j]*weight+offset}
  ctx.putImageData(data,0,0)
  return texture(c)
 }
 maps.sky=texture(images.snow)
 if(images.probe)maps.probe=texture(images.probe)
 maps.memory=texture(images.memories)
 maps.wood=texture(images.timber);maps.floor=maps.table=texture(images.walnut)
 maps.bark=texture(images.bark)
 maps.stone=texture(images.stone)
 maps.knit=maps.linen=toned(images.woven,3.35,65)
 maps.velvet=toned(images.velvet,1.23,-29)
 maps.fur=maps.ragdoll=maps.coat=texture(decor(canvas,'fur'))
 maps.paper=texture(decor(canvas,'paper'))
 maps.giftwrap=texture(decor(canvas,'flake'))
 maps.sprig=texture(sprig(canvas))
 maps.frost=texture(sprig(canvas,true))
 return maps
}
