import * as T from 'three'
import {PI,tau} from './builders.js'
const {sin,cos}=Math
// Seen facing the cabinet, the leftmost drawer is next to the door.
export const centers=[-.915,-1.645,-2.375,-3.105]
const travel=.515
export function cabinet(a){
 const {box,soft,stick,ball,pipe,cyl,mesh,shadow}=a
 const walnut=0x925037,edge=0xbe7750,brass=0xe6ac55
 soft(-2.01,.769,3.787,3.22,.105,.696,.025,walnut,'table')
 soft(-2.01,.706,3.785,3.123,.037,.662,.011,edge,'wood')
 soft(-2.01,.116,3.775,3.104,.092,.66,.016,walnut,'wood')
 box(-2.01,.44,4.07,3.05,.58,.047,0x492012,'wood')
 for(let k=0;k<=4;k++)box(-.55-k*.73,.432,3.775,k===0||k===4?.091:.046,.567,.596,0x6b351f,'wood')
 for(let x of [-3.412,-2.01,-.608])for(let z of [3.535,3.996]){
  cyl(x,.053,z,.082,.057,.105,walnut,undefined,'wood',20)
  cyl(x,.021,z,.065,.061,.021,brass,undefined,'brass',20)
 }
 shadow(-2.01,.012,3.7,1.88,.5,.84)
 const drawers=centers.map((x,i)=>{
  const key='drawer'+i
  a.channel(key)
  soft(x,.423,3.455,.689,.508,.064,.014,0xb16b46,'table')
  soft(x,.421,3.417,.609,.43,.027,.014,walnut,'wood')
  soft(x,.424,3.401,.53,.334,.022,.009,0xb97446,'table')
  for(let s of [-1,1]){
   box(x+s*.279,.423,3.398,.006,.393,.007,brass,'brass')
   box(x,.423+s*.194,3.398,.566,.006,.007,brass,'brass')
   for(let d of [-1,1])ball(x+s*.245,.424+d*.149,3.383,.01,.01,.006,brass,undefined,10,.18,'brass')
  }
  // Inset satin and wooden rails surround a lined compartment.
  box(x,.423,3.754,.648,.037,.538,edge,'wood')
  box(x,.447,3.746,.579,.018,.493,[0x25534a,0x702c2a,0x25534a,0x702c2a][i],'velvet',undefined,null,.39)
  for(let s of [-1,1]){
   soft(x+.305*s,.502,3.752,.036,.164,.539,.006,0xd69358,'wood',undefined,null,.163)
   stick([x+s*.266,.457,3.518],[x+s*.266,.457,3.97],.0026,brass,.0026,6,'brass',.55)
   stick([x-.266,.457,3.744+.226*s],[x+.266,.457,3.744+.226*s],.0026,brass,.0026,6,'brass',.55)
  }
  box(x,.504,4.004,.585,.156,.034,edge,'wood',undefined,null,.24)
  // Cast brass ring pull, screws, and a punched numeral on a backing plate.
  soft(x,.49,3.377,.193,.085,.023,.012,brass,'brass',undefined,null,.09)
  soft(x,.49,3.364,.157,.061,.011,.006,0x462318,'wood')
  for(const s of [-1,1])ball(x+s*.084,.49,3.36,.006,.006,.004,0xffdd97,undefined,9,.41,'brass')
  const numeral=['I','II','III','IV'][i]
  for(let j=0;j<numeral.length;j++){
   const u=x+((numeral.length-1)*.5-j)*.029
   const ink=(x0,y0,x1,y1)=>stick([u+x0,.49+y0,3.356],[u+x1,.49+y1,3.356],.0028,0xffde91,.0028,7,'brass',.78)
   if(numeral[j]==='I'){ink(0,-.019,0,.019);ink(-.008,.019,.008,.019);ink(-.008,-.019,.008,-.019)}
   else{ink(-.012,.019,0,-.019);ink(.012,.019,0,-.019)}
  }
  for(const r of [.055,.036])cyl(x,.393,3.372-(.055-r),r,r,.035,brass,[PI/2,0,0],'brass',32,.205)
  ball(x,.394,3.325,.03,.033,.029,brass,undefined,20,.3,'brass')
  mesh(new T.TorusGeometry(.055,.009,10,46),x,.344,3.311,brass,'brass',[.23,0,0],undefined,null,.36)
  if(i===0){
   const z=3.756
   const xy=(u,v,h=.474)=>[x+u*cos(.068)+v*sin(.068),h,z+v*cos(.068)-u*sin(.068)]
   soft(x,.459,z,.46,.009,.278,.004,0x593a2e,'paper')
   soft(x,.467,z,.452,.011,.272,.004,0xffe4b1,'paper',[0,.068,0],null,.809)
   for(let s of [-1,1]){
    stick(xy(s*.219,.128),xy(0,-.033),.0022,0xa8693b,.0022,6,'',.41)
    stick(xy(s*.22,-.13),xy(s*.085,.027),.0019,0xd19765,.0019,6,'',.48)
    stick(xy(s*.211,-.119),xy(s*.211,.119),.0016,brass,.0016,6,'brass',.6)
    stick(xy(-.211,s*.119),xy(.211,s*.119),.0016,brass,.0016,6,'brass',.6)
   }
   const seal=z-.017
   cyl(x,.48,seal,.046,.048,.014,0xa61024,undefined,'china',36,.61)
   mesh(new T.TorusGeometry(.039,.004,9,44),x,.489,seal,0xe62c2e,'china',[PI/2,0,0],undefined,null,.48)
   let heart=[]
   for(let k=0;k<=48;k++){
    let u=tau*k/48
    heart.push([x+.024*sin(u)**3,.491,seal+.00145*(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u))])
   }
   pipe(heart,.0028,0xffce6a,.94,6,'brass')
  }
  a.channel()
  return {i,key,x,open:false,amount:0,dz:0}
 })
 let last=0
 a.dynamic.push(t=>{
  const dt=Math.max(0,Math.min(.1,t-last));last=t
  for(const d of drawers){
   if(d.amount===Number(d.open))continue
   d.amount=Math.max(0,Math.min(1,d.amount+(d.open?1:-1)*dt*2.03))
   d.dz=-travel*d.amount*d.amount*(3-2*d.amount)
   for(let m of a.props[d.key])m.position.z=d.dz
  }
 })
 a.drawers=drawers
}
// Intersect the actual translated front or lining. Paper takes precedence over the lining only.
const box=new T.Box3(),point=new T.Vector3()
export function drawerHit(ray,drawers,maxDistance=Infinity){
 let key=null
 for(const {x,i,dz,open} of drawers){
  function test(name,left,base,near,right,top,far){
   box.min.set(x+left,base,near+dz);box.max.set(x+right,top,far+dz)
   if(ray.intersectBox(box,point)){
    const dist=point.distanceTo(ray.origin)
    if(dist<maxDistance){maxDistance=dist;key=name}
   }
  }
  test('drawer'+i,-.348,.162,3.342,.348,.686,3.493)
  if(dz<-.09){
   test('drawer'+i,-.334,.404,3.486,.334,.456,3.985)
   if(!i&&open&&dz<-.34)test('envelope',-.245,.457,3.599,.245,.492,3.909)
  }
 }
 return key
}
