import * as T from 'three'
import {PI,tau} from './builders.js'
import {spray} from './trimmings.js'
const {sin,cos,sqrt}=Math
export function cocoa(a,z){
 const {ball,box,soft,pipe,stick,cyl,mesh,shadow,light,rnd,candle}=a
 const pearl=0xffefda,gold=0xe7aa4e,red=0xad1020
 function turn(x,y,z,profile,col,style='china',n=48){
  const geom=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n)
  mesh(geom,x,y,z,col,style)
 }
 function ring(x,y,z,r,t,color,sty='brass'){
  mesh(new T.TorusGeometry(r,t,6,54),x,y,z,color,sty,[PI/2,0,0])
 }
 // Rolled tabletop edge and inlaid brass, with a continuous plank grain on top.
 const g=new T.RingGeometry(0,1,112,42)
 mesh(g,0,.75,z,0xffe3c4,'table',[-PI/2,0,0],[1.22,.648,1],[-.18,.12,1.24,.69])
 const rim=[[1,.75],[1.006,.747],[1.012,.74],[1.015,.728],[1.015,.714],[1.012,.7],[1.009,.696],[1.002,.689],[1,.674],[.995,.65],[.99,.638],[.943,.625],[.942,.579],[.928,.573],[.895,.571],[.001,.571]]
 const rimGeo=new T.LatheGeometry(rim.map(pair=>new T.Vector2(...pair)),112)
 mesh(rimGeo,0,0,z,0xddad82,'table',undefined,[1.22,1,.648],[0,.62,3,.25])
 for(let y of [.692,.618]){
   let r=y>.68?1.008:.945
   mesh(new T.TorusGeometry(r,.004,6,112),0,y,z,gold,'brass',[PI/2,0,0],[1.22,.648,1])
 }
 for(let j=0;j<2;j++){
  mesh(new T.TorusGeometry(.953-.018*j,.0028,5,112),0,.75,z,0xe2a759,'brass',[PI/2,0,0],[1.22,.648,1])
 }
 function saucer(x,y,z,w){
  let size=w/.21
  turn(x,y,z,[[0,0],[.098,.001],[.11,.003],[.138,.009],[.191,.024],[.204,.03],[.21,.039],[.203,.044],[.183,.04],[.116,.021],[.076,.021],[0,.021]].map(p=>[p[0]*size,p[1]]),pearl)
  ring(x,y+.044,z,w*.957,.0025,gold)
  ring(x,y+.037,z,w*.831,.002,0x9f422a,'china')
  shadow(x,.75,z,1.59*w,w*1.59,.89)
 }
 for(let s of [-1,1]){
  let x=.69*s,color=s===1?0x0e594f:0xb81924
  saucer(x,.751,z,.218)
  a.channel(s===1?'green':'red')
  const profile=[[0,0],[.087,0],[.096,.006],[.1,.021],[.116,.034],[.127,.056],[.134,.089],[.137,.13],[.138,.161],[.137,.2],[.134,.226],[.138,.24],[.139,.25],[.137,.256],[.13,.257],[.126,.253],[.125,.239],[.122,.232],[.12,.208],[.119,.17],[0,.168]]
  turn(x,.773,z,profile,color,'china',52)
  turn(x,.773,z,[[.125,.247],[.125,.226],[.123,.17],[.122,.16],[0,.16]],pearl)
  for(let [h,r] of [[.026,.104],[.049,.125],[.223,.135],[.244,.139]])ring(x,.773+h,z,r,.0023,gold)
  ring(x,1.027,z,.134,.005,pearl,'china')
  cyl(x,1.004,z,.124,.12,.031,0x492114,undefined,'china',48)
  ring(x,1.019,z,.121,.0034,0xb98354,'wax')
  pipe([[x+.131*s,.978,z],[x+.198*s,.977,z],[x+.222*s,.936,z],[x+.206*s,.89,z],[x+.162*s,.861,z],[x+.11*s,.851,z]],.019,color,0,12,'china')
  for(let i=0;i<5;i++){
   let r=i*1.62
   soft(x+.069*cos(r),1.029+(i%2)*.012,z+.062*sin(r),.058,.04,.054,.014,0xfff0d7,'wax',[r,r,.18*r])
  }
  // Six branching arms of gilded enamel, curved along the mug.
  const pt=(u,v)=>[x+.14*sin(u/.14-s*.135),.911+v,z+.14*cos(u/.14-s*.135)]
  for(let i=0;i<6;i++){
   const d=i*PI/3
   const polar=(r,w=0)=>pt(r*sin(d)+w*cos(d),r*cos(d)-w*sin(d))
   for(let j=0;j<4;j++)stick(polar(.016*j),polar(.016*(j+1)),.0035,pearl,.0035,5,'',.21)
   for(let sign of [-1,1])stick(polar(.034),polar(.05,.016*sign),.0029,pearl,.0022,5,'',.21)
   ball(...polar(.064),.005,.005,.005,pearl,undefined,7,.25)
  }
  for(let j=-3;j<=3;j++)for(let y of [.837,.985]){
   const th=j*.3
   ball(x+.132*sin(th),y,z+.132*cos(th),.005,.005,.005,gold,undefined,5,.224)
  }
  a.channel()
 }
 // Letter, paper fold and heart pressed into the warm wax.
 const lz=z+.28
 const page=(u,v,h)=>[u*cos(.116)-v*sin(.116),h,lz+u*sin(.116)+v*cos(.116)]
 soft(0,.759,lz,.638,.017,.368,.005,0xffe5bb,'paper',[0,-.116,0],null,.10)
 shadow(0,.751,lz,.471,.297,.73)
 for(let s of [-1,1]){
  stick(page(s*.313,-.174,.771),[0,.771,lz+.051],.0028,0xa97641,.0028,5)
  stick(page(s*.31,.176,.77),page(s*.134,-.036,.77),.0019,0xd6ab72,.0019,5)
  stick(page(s*.292,.162,.769),page(s*.292,-.145,.769),.0016,0xcf923d,.0016,5)
 }
 stick(page(.291,.162,.77),page(-.291,.162,.77),.0016,0xce913c,.0016,5)
 const seal=lz+.037
 turn(0,.767,seal,[[0,0],[.065,0],[.071,.007],[.07,.014],[.067,.019],[.056,.021],[.052,.018],[0,.016]],red)
 ring(0,.787,seal,.056,.006,red,'china')
 let shape=new T.Shape()
 shape.moveTo(0,-.032);shape.bezierCurveTo(-.082,.022,-.015,.05,0,.021);shape.bezierCurveTo(.015,.05,.082,.022,0,-.032)
 mesh(new T.ExtrudeGeometry(shape,{bevelEnabled:true,depth:.002,bevelSize:.001,bevelThickness:.002}),0,.786,seal,0xfbb955,'brass',[-PI/2,0,0])
 // Hand iced shortbread.
 const tz=z-.198
 a.channel('cookies')
 saucer(-.193,.752,tz,.274)
 for(let i=0;i<6;i++){
  let x=-.193+.155*sin(i*PI/3),d=tz+.155*cos(i*PI/3)
  const star=new T.Shape()
  for(let n=0;n<=10;n++){
   let r=n%2?.05:.077
   star[n?'lineTo':'moveTo'](sin(n*PI/5+i)*r,cos(n*PI/5+i)*r)
  }
  mesh(new T.ExtrudeGeometry(star,{depth:.021,bevelSize:.008,bevelThickness:.007,bevelSegments:3}),x,.791,d,0xd68837,'paper',[-PI/2,0,0])
  const icing=[]
  for(let n=0;n<=10;n++){
   let r=n%2?.036:.059
   icing.push([x+sin(n*PI/5+i)*r,.821,d-cos(n*PI/5+i)*r])
  }
  pipe(icing,.004,pearl,.08)
  ball(x,.822,d,.013,.007,.013,i%2?red:pearl,undefined,9)
 }
 for(let i=0;i<3;i++){
  let x=-.194+.014*i
  turn(x,.78+i*.029,tz,[[.001,0],[.069,.001],[.085,.012],[.083,.023],[.075,.031],[0,.035]],0xb36a31,'paper',17)
  if(i===2)for(let j=0;j<8;j++)ball(x+.052*sin(j*2.4),.872,tz+.053*cos(j*2.4),.008,.008,.008,0x542519)
 }
 a.channel()
 // Candle, holly and a tiny striped candy cane.
 const qx=.456,qz=z-.202
 turn(qx,.75,qz,[[0,.001],[.132,.001],[.137,.011],[.134,.018],[.117,.022],[.065,.032],[.05,.048],[.047,.055],[.105,.068],[.118,.079],[.118,.09],[.098,.089],[.061,.076],[0,.075]],gold,'brass')
 candle(qx,.835,qz,.209,.076)
 shadow(qx,.75,qz,.238,.237,.94)
 for(let i=0;i<8;i++){
  let x=.829+.187*rnd()
  spray(a,[.76,.766,z+.183],[x,.79,z-.194+.442*rnd()],.129,0x84b482,-.4+1.3*rnd())
 }
 for(let i=0;i<5;i++)ball(.828+.086*sin(i*1.28),.795+rnd()*.024,z+.143+.058*cos(i*1.28),.027,.026,.028,red,undefined,14,.055,'bauble')
 a.channel('cane')
 const bend=new T.CatmullRomCurve3([[.353,.774,z+.365],[.475,.774,z+.316],[.654,.774,z+.25],[.697,.774,z+.306],[.659,.774,z+.344]].map(p=>new T.Vector3(...p)))
 for(let i=0;i<17;i++){
  const pa=bend.getPointAt(i/17),pb=bend.getPointAt((i+1)/17)
  stick([...pa],[...pb],.016,i%2?pearl:red,.016,11,'china')
 }
 a.channel()
}
