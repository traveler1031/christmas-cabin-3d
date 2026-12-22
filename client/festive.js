import {hearth} from './hearth.js'
import {ribbon,dressTree} from './trimmings.js'
import * as T from 'three'
import {V,PI,tau} from './builders.js'
import {cream,gold,red,forest,oak} from './room.js'
const {sin,cos,abs,max,sqrt}=Math
export function festivities(a){
 const {box,ball,soft,stick,cyl,pipe,mesh,glow,shadow,light,rnd,scene,dynamic,swag,slots}=a
 const fx=-3.04, X=2.62,Z=-2.39
 hearth(a,fx)
 // A real string of Polaroids. Each print is a replaceable textured mesh.
 function row(cx,y,z,count,spread,side=false){
  const angle=side?PI:0,dir=side?-1:1
  const point=u=>[cx+dir*(u-.5)*spread,y-.15*sin(u*PI),z]
  let line=new Array(17).fill().map((_,i)=>point(i/16))
  pipe(line,.012,0xcfa167)
  for(let i=0;i<15;i++){
   let [x,y,z]=point(i/14)
   ball(x,y,z+dir*.04,.022,.03,.022,0xffdea0,undefined,6,2)
   glow(x,y,z+dir*.07,.32,0xffbd54,.74,2)
  }
  for(let i=0;i<count;i++){
   let [x,yy,z]=point((i+.5)/count),th=sin(i*4.36+y)*.135
   let r=[0,angle,th],w=side?.58:.49,h=w*1.16
   let cy=yy-h*.43
   box(x,cy,z,w,h,.016,0xfff4d5,'paper',r,null,.38)
   let ph=new T.Mesh(new T.PlaneGeometry(w*.865,w*.845),new T.MeshBasicMaterial({color:0xffeed6}))
   ph.position.set(x-dir*.036*sin(th),cy+.036,z+dir*.016);ph.rotation.set(...r);scene.add(ph);slots.push(ph)
   box(x-dir*sin(th)*h*.4,yy+.015,z+dir*.051,.047,.145,.053,0xebad5b,'wood',r)
  }
 }
 row(-3.12,3.3,-3.42,3,2.11);row(-3.12,2.562,-3.42,2,1.49)
 row(-2.03,2.95,3.98,4,3.16,true);row(-2.03,2.06,3.98,3,2.64,true)
 dressTree(a,X,Z)
 a.bow=(x,y,z,d,c)=>ribbon(a,x,y,z,d,c,PI)
 // Parcels tied in two directions, with dimensional loops.
 function parcel(x,z,w,h,d,c,tie,y=0){
  const angle=.227*sin(x*12+z),rot=[0,angle,0]
  soft(x,y+h/2,z,w,h,d,.008,c,'giftwrap',rot,[.01,.08,1.34,1.2])
  soft(x,y+h-.04,z,w+.029,.096,d+.029,.01,c,'paper',rot)
  soft(x,y+h*.5,z,w*.115,h+.028,d+.036,.007,tie,'satin',rot)
  soft(x,y+h*.5,z,w+.035,h+.03,d*.125,.008,tie,'satin',rot)
  ribbon(a,x,y+h+.053,z,w*.29,tie,angle-.253,true)
  for(let sign of [-1,1]){
   const edge=sign*w*.045,fc=d*.5+.019
   const px=x+cos(angle)*edge+sin(angle)*fc,pz=z-sin(angle)*edge+cos(angle)*fc
   stick([px,y+.008,pz],[px,y+h+.01,pz],.0017,cream,.0017,5,'satin')
  }
  shadow(x,0,z,w,d,.85)
 }
 parcel(3.52,-2.13,.71,.61,.65,red,gold)
 parcel(3.09,-1.59,.56,.39,.5,cream,red)
 parcel(2.43,-1.32,.766,.5,.67,0xa41021,0xe7be79)
 parcel(1.83,-1.61,.51,.39,.48,forest,gold)
 parcel(1.86,-1.58,.38,.215,.38,cream,red,.412)
 parcel(3.071,-1.045,.39,.267,.39,0xede5bf,red)
}
