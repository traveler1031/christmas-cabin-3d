import {snowfriend} from './snowfriend.js'
import {glazing} from './glass.js'
import {spray} from './trimmings.js'
import * as T from 'three'
import {V,PI,tau,atelier} from './builders.js'
import {festivities} from './festive.js'
import {furniture} from './furniture.js'
const {sin,cos,abs,max,sqrt}=Math
export const forest=0x255639,gold=0xffc262,cream=0xffedca,red=0xce1c29,oak=0xae7a60
export function cabin(maps){
 const scene=new T.Scene()
 scene.background=new T.Color(0x14235a)
 const a=atelier(scene,maps)
 const {ball,box,cyl,mesh,soft,stick,pipe,light,glow,shadow,rnd,dynamic}=a
 light(-.86,3.14,.27,1.98,1,.733,.505,2)
 light(0,2.64,-3.57,4.3,.272,.568,1.41,1.74)
 for(let s of [-1,1])light(1.25*s,1.73,-3.58,1.12,.24,.49,1.24,.76)
 light(-3,1.95,-2.56,.57,1,.53,.245,.52)
 light(2.4,2.65,-1.26,1.14,1,.53,.23,.95)
 light(1.4,2.85,3,2,1,.65,.36,1)
 light(-3.2,2.8,2.7,2,1,.6,.29,1)
 const wood=(x,y,z,w,h,d,c=0xb18f80,r,uv=[rnd(),rnd(),Math.max(.05,w*.33),h*.54])=>box(x,y,z,w,h,d,c,y<0?'floor':'wood',r,uv)
 // Tongue-and-groove walls, floor, corner posts and rafters.
 for(let i=0;i<27;i++){
  let z=-3.625+i*.3
  let tint=[0xe1af93,0xd6b69f,0xc29e8e,0xf2c7b0][i%4]
  wood(0,-.06,z,9.4,.12,.296,tint,[0,0,0],[.07*i,.175*i,2.6,.16])
 }
 for(let i=0;i<16;i++){
  let y=i*.26+.13, c=[0xba998b,0xc7a396,0xa78473,0xcea082,0xb3958b][i%5]
  for(const s of [-1,1]){
   wood(s*4.68,y,.25,8.2,.255,.16,c,[0,PI/2,0])
   if(i>=3&&i<13)wood(3.35*s,y,-3.8,2.7,.255,.2,c)
  }
  if(i<3||i>=13)wood(0,y,-3.8,9.4,.255,.2,c)
  wood(0,y,4.31,9.4,.255,.2,c)
  wood(0,4.17,i*.52-3.58,9.5,.18,.51,0xa58578)
 }
 for(let s of [-1,1]){
  box(s*4.775,2.06,.25,.03,4.12,8.2,0x341d13)
  for(let x of [2.04,4.5])wood(x*s,2.01,-3.61,4.15,.22,.25,0x88644e,[0,0,PI/2])
  for(let z of [-3.4,-1.392,2.1,4.1]){
   wood(s*4.5,2,z,4.2,.25,.28,0x99705b,[0,0,PI/2])
   wood(0,3.96,z,9.32,.27,.32,0x946e57)
   stick([s*4.48,3.04,z],[s*3.51,3.96,z],.14,0x825141,.14,8,'wood')
  }
  wood(4.5*s,.12,.22,8,.24,.18,oak,[0,PI/2,0])
 }
 for(let z of [-3.62,4.17])wood(0,.115,z,9.3,.23,.17,oak)
 // Window. A distant view behind real mullions, snow banks, spruces and moving snow.
 // Wrap the village behind the window so oblique views still show mountains.
 const view=new T.CylinderGeometry(15,15,54,150,1,true)
 const uvs=view.attributes.uv
 for(let i=0;i<uvs.count;i++)uvs.setXY(i,(.5-uvs.getX(i))*4.44+.556,.5+(uvs.getY(i)-.5)*(54/10.05))
 if(maps.sky){maps.sky.wrapS=T.MirroredRepeatWrapping;maps.sky.wrapT=T.ClampToEdgeWrapping}
 mesh(view,0,2.89,-3.7,0xffffff,'sky',[0,0,0],undefined,null,1)
 light(-3,4,-6,14,.36,.6,1,3)
 light(3.6,3,-7.4,13,.23,.52,1,1.5)
 for(let i=0;i<18;i++)ball(rnd()*14-7,-.44+rnd()*.27,-5-rnd()*3,1.89,.58,2.1,0x849aca,undefined,21,.12)
 box(0,-.41,-9,24,.61,12,0x7388af,'',undefined,null,.18)
 for(let [x,z,h] of [[-3.2,-6.9,3.1],[3.52,-8,2.91],[2.91,-7.8,2.15],[-4.3,-9.3,3],[-2.88,-6.7,2.26],[4.7,-8,2.55],[-2.43,-7.75,1.65]]){
  for(let i=0;i<8;i++){
   let r=(1-i*.106)*h*.27,sy=h*(.076+.116*i)
   for(let j=0;j<12;j++){
    let th=tau*j/12+i,rv=r*(.94+.11*sin(j*237.19+i)),y=sy+h*.029*cos(j*34+i*20)
    let p=[x+rv*sin(th),y,z+rv*cos(th)],q=[x,sy+.184*h,z]
    stick(q,p,r*.195,0x18263c,r*.041,5,'',.09)
    ball(x+rv*sin(th)*.58,y+h*.101,z+rv*cos(th)*.58, .141*r, .071*r+.018,.457*rv,0x7c95ad,[.46,th,0,'YXZ'],10,.06)
    spray(a,q,[x+rv*1.16*sin(th),y+.037,z+rv*1.16*cos(th)],r*.72,0xbed4ff,j*.72,true)
    spray(a,q,[x+rv*1.04*sin(th),y+.069,z+rv*1.04*cos(th)],r*.61,0xafd6ff,j*.72+1.1,true)
   }
  }
  for(let k=0;k<17;k++){
   const th=k*2.4,r=h*(.023+.027*cos(k*7)),y=h*(1.137-.0065*k)
   spray(a,[x,y-.12*h,z],[x+sin(th)*r,y,z+cos(th)*r],.057*h,0xc6d4dd,k*.9,true)
  }
 }
 // Snow-covered rail fence and a small visitor in a red scarf
 for(let i=0;i<12;i++){
  const x=i*.835-4.72
  cyl(x,.25,-7.13,.062,.07,.913,0x533742,undefined,'',8,.45)
  ball(x,.71,-7.13,.097,.071,.099,0xcddef0,undefined,13,.19)
 }
 for(let y of [.22,.53]){
  box(0,y,-7.19,10,.128,.104,0x674452,'',undefined,null,.48)
  box(0,y+.075,-7.19,10,.046,.121,0xc8e1ff,'',undefined,null,.13)
 }
 snowfriend(a)
 light(.675,2.23,-4.92,.8,.95,.78,.67,1.32)
 for(let y of [.78,3.38,2.01])wood(0,y,-3.72,4.08,y===2.01?.081:.17,.23,0xbb9764)
 for(let x of [-.7,.7]){
  wood(x,2.08,-3.72,2.66,.086,.2,0xbfa38c,[0,0,PI/2])
  for(let s of [-1,1])soft(x+.053*s,2.08,-3.67,.023,2.54,.092,.009,0xe4c4a1,'wood',[0,0,0],[.72,.02,.03,1.39])
 }
 for(let y of [1.963,2.057,.891,3.282])soft(0,y,-3.665,4.04,.023,.128,.01,0xd6bc99,'wood',undefined,[0,.32,1.37,.02])
 for(let y of [.749,.777,.822])soft(0,y,-3.237,4.25,.04,.06,.014,0xd6a677,'table')

 wood(0,.79,-3.52,4.28,.12,.54,0xe6c6aa)
 stick([-2.3,3.59,-3.4],[2.3,3.59,-3.4],.045,gold)
 // Draped velvet curtains with carved tiebacks.
 for(let s of [-1,1]){
  ball(s*2.27,3.59,-3.4,.095,.095,.095,gold)
  let g=new T.PlaneGeometry(1,1,86,40),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let u=p.getX(i)+.5,v=p.getY(i)+.5,w=.32+.42*abs(v-.33)*2+.11*cos(v*tau)
   p.setXYZ(i,s*(2.18-u*w),.66+v*2.92+.024*sin(u*30),-3.39+.078*cos(32*u+v*1.1)+.012*cos(58*u-.26*v)+.11*sin(v*PI)+.012*sin(17*u+9*v))
  }
  g.computeVertexNormals()
  if(s>0){const n=g.attributes.normal.array;for(let j=0;j<n.length;j++)n[j]*=-1}
  const edging=[]
  for(let i=0;i<=40;i++){
   let pt=V().fromBufferAttribute(p,i*87+86)
   edging.push([pt.x,pt.y,pt.z+.012])
  }
  pipe(edging,.009,0xd09850,.05,6,'brass')
  mesh(g,0,0,0,0x972e36,'velvet',undefined,undefined,[0,0,2,4])
  soft(s*1.995,1.62,-3.28,.46,.115,.36,.055,0xf4b543,'gilded')
  for(let i=0;i<6;i++)cyl(s*(2.1-.135*i),3.59,-3.4,.045,.045,.1,gold,[PI/2,0,0])
  stick([s*1.95,1.61,-3.04],[s*1.96,1.32,-3.06],.02,gold)
  cyl(s*1.96,1.27,-3.06,.035,.07,.16,gold)
 }
 // Small scalloped bulbs along the beams
 function swag(path,count,leafy=true){
  let prev
  for(let i=0;i<=count;i++){
   let p=path(i/count),[x,y,z]=p
   if(i)stick(prev,p,.011,0x423222,.011,5)
   prev=p
   if(leafy){
    for(let j=0;j<11;j++){
     let q=rnd()*tau
     let x2=x-.254+.24*rnd(),y2=y+sin(q)*.165,z2=z+cos(q)*.135
     spray(a,[x+.097,y+.04,z],[x2,y2,z2],.17,[0xc5d1a7,0xd1d4be,0xb8c299][j%3],j*1.063)
    }
    if(i%5===1)for(let j=0;j<3;j++)ball(x+.06*j,y+.032*sin(j*4),z+.135,.042,.043,.041,red,undefined,12,0,'bauble')
   }
   const fz=z+(leafy?.14:.02)
   ball(x,y-.06,fz,.014,.019,.014,0xffdfa2,undefined,7,1.6)
   glow(x,y-.06,fz+.04,.48,0xffbd70,1.08,1.2+i%5)
   if(i%4===1)light(x,y-.1,fz+.14,.187,1,.575,.24,.071)
  }
 }
 a.swag=swag
 swag(t=>[(t-.5)*9,3.92-.39*abs(sin(t*PI*3)),-3.26],48)
 for(let s of [-1,1])swag(t=>[4.31*s,3.83-.35*abs(sin(t*PI*3)),t*7.8-3.5],41,false)
 // Real 3D flakes in the air beyond the window.
 const drift=new T.BufferGeometry(),flakes=new Float32Array(1450*3)
 for(let i=0;i<flakes.length;i+=3){flakes[i]=rnd()*15-7.5;flakes[i+1]=rnd()*7;flakes[i+2]=-4-rnd()*9}
 drift.setAttribute('position',new T.BufferAttribute(flakes,3))
 const snow=new T.Points(drift,new T.ShaderMaterial({uniforms:{t:{value:0},h:{value:800}},transparent:true,depthWrite:false,
 vertexShader:`uniform float t,h;varying float a;void main(){vec3 v=position;v.x+=.32*sin(v.y+t*.53);v.y=mod(v.y-t*(.29+.37*fract(position.x*73.)),7.);
 vec4 p=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*p;float f=fract(position.x*61.5);a=.24+.66*f;gl_PointSize=clamp(h*(.009+.026*f)/-p.z,1.,12.);}`,
 fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.90,.95,1.,a*(1.-smoothstep(.16,.5,length(gl_PointCoord-.5))));}`}))
 scene.add(snow)
 dynamic.push((t,h)=>{snow.material.uniforms.t.value=t;snow.material.uniforms.h.value=h})
 festivities(a)
 furniture(a)
 a.finish()
 glazing(a)
 // Thin steam above both cups and motes in the light, all depth-tested.
 const dust=new T.BufferGeometry(),pts=[]
 for(let i=0;i<282;i++)pts.push(rnd()*8-4,rnd()*3.7,rnd()*5.22-3.2)
 for(let i=0;i<84;i++)pts.push(i%2?.689:-.689,5+i/84,-.49)
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const steam={value:new T.Vector2(1,1)}
 const motes=new T.Points(dust,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{steam,t:{value:0},h:{value:1}},
  vertexShader:`uniform vec2 steam;uniform float t,h;varying float a;varying vec3 tint;void main(){
  vec3 p=position; float size;float k=fract(p.x*94.1+p.y*4.);
  if(p.y<4.){
   tint=vec3(1.,.69,.3);a=.36*pow(.5+.5*sin(t*.94+position.z*46.),3.);p.x+=sin(t*.28+p.y*16.)*.08;p.y+=.12*cos(t*.47+position.z*5.);size=.005+.031*k;
  }else{
   float f=fract(p.y+t*.31);p.y=1.08+.54*f;p.x+=f*.073*sin(t*2.+f*9.+p.x)+.023*sin(p.y*85.+k*44.);p.z+=.033*cos(t+f*31.);
   a=.037*(1.-f)*(position.x<0.?steam.x:steam.y);tint=vec3(1.,.94,.84);size=.052+f*.119;
  }
  vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(h*size/-v.z,1.,71.);}`,
  fragmentShader:`varying vec3 tint;varying float a;void main(){gl_FragColor=vec4(tint,a*(1.-smoothstep(.06,.5,length(gl_PointCoord-.5))));}`}))
 scene.add(motes);dynamic.push((t,h)=>{motes.material.uniforms.t.value=t;motes.material.uniforms.h.value=h})
 return {scene,snow,steam,props:a.props,drawers:a.drawers,lights:a.switches,power:a.lightPower,wave:a.wave,pet:a.pet,slots:a.slots,tick(t,h,b){for(let f of dynamic)f(t,h,b)}}
}
