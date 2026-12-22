import * as T from 'three'
import {cushion} from './tailor.js'
import {PI,tau,V} from './builders.js'
import {portrait} from './anniversary.js'
const {sin,cos,sqrt,abs,max,pow}=Math
const ivory=0xf1d9b8,tea=0xc99258,cocoa=0x854525

export function loveseat(a){
 const {mesh,pipe,ball,soft,stick,cyl,shadow,light}=a
 const Z=.157
 portrait(a)
 // Low walnut plinth, four splayed legs and brass ferrules.
 for(const sign of [-1,1])for(const side of [-1,1]){
  const z=Z+1.095*side,x=-3.764+.43*sign
  stick([x+.055*sign,.047,z+.048*side],[x,.282,z],.058,cocoa,.092,16,'table')
  cyl(x+.055*sign,.049,z+.048*side,.063,.055,.087,tea,undefined,'brass')
  shadow(x,0,z,.37,.34,.8)
 }
 soft(-3.79,.267,Z,1.214,.19,2.669,.067,0xa6693e,'table')
 soft(-3.766,.389,Z,1.22,.272,2.659,.117,ivory,'linen')
 soft(-3.17,.289,Z,.028,.031,2.55,.009,tea,'gilded')
 soft(-4.227,.878,Z,.321,1.29,2.735,.156,ivory,'linen')
 // Diamond-buttoned back, individually pulled in at each tuft.
 function point(u,v){
  const x=6*u,y=v*2.3
  let f=cos(x*PI)*cos(y*PI)
  const dip=pow(max(f,0),4),fold=pow(abs(cos((x+y)*PI/2)),20)+pow(abs(cos((x-y)*PI/2)),20)
  const welt=.025*pow((1-u*u)*(1-v*v),.4)
  return [-4.009-.119*v+.094+welt-.059*dip-.008*fold,.986+.566*v+.061*cos(u*PI/2)+.004*sin(4*PI*u),Z+u*1.266]
 }
 const back=new T.PlaneGeometry(2,2,132,53),p=back.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...point(-p.getX(i),p.getY(i)))
 back.computeVertexNormals()
 mesh(back,0,0,0,ivory,'linen',undefined,undefined,[.1,.2,3.8,1.68])
 for(let j=-1;j<=2;j++)for(let k=-5;k<=5;k++)if((k+j)%2===0){
  let [x,y,z]=point(k/6,j/2.3)
  ball(x+.017,y,z,.029,.025,.025,0xcfa775,undefined,14,0,'knit')
 }
 let points=[]
 for(let j=0;j<=60;j++)points.push(point(j/30-1,1))
 pipe(points,.024,0xe3ba88,.006,8,'knit')
 for(let side of [-1,1]){
  let end=Z+1.219*side
  soft(-3.69,.644,Z+.52*side,1.013,.303,1.032,.124,0xfbe1ba,'linen')
  for(let h of [.577,.714])pipe([[-3.276,h,Z+.009*side],[-3.201,h,Z+.057*side],[-3.184,h,Z+.21*side],[-3.184,h,Z+.829*side],[-3.213,h,Z+.974*side],[-3.27,h,Z+1.019*side]],.008,0xdfb583,.007,6,'knit')
  soft(-3.766,.673,end,1.284,.716,.339,.153,ivory,'linen')
  const q=.043*side
  stick([-4.253,1.007,end+q],[-3.191,.945,end+q],.22,ivory,.202,44,'linen')
  ball(-3.172,.945,end+q,.081,.201,.201,ivory,undefined,32,0,'knit')
  const arc=[]
  for(let i=0;i<=44;i++){
   const r=i*tau/44
   arc.push([-3.14,.945+.188*sin(r),end+q+.188*cos(r)])
  }
  pipe(arc,.008,0xd4a978,.008,6,'knit')
  for(let i=0;i<21;i++){
   const r=i*tau/21
   ball(-3.131,.945+.174*sin(r),end+q+.174*cos(r),.011,.011,.011,tea,undefined,7,0,'brass')
  }
  cushion(a,-3.702,1.068,Z+.764*side,.643,.672,.26,[-.283,PI/2+.31*side,.17*side,'YXZ'],side>0?0xfff4dc:0x174639,side>0?'plaid':'velvet')
 }
 const pillow=cushion(a,-3.457,.994,Z-.467,.548,.478,.236,[-.28,PI/2-.15,.09,'YXZ'],0x972a36,'velvet')
 const heart=[]
 for(let i=0;i<=48;i++){
  const q=tau*i/48
  heart.push(pillow(.118*sin(q)**3,.007*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q)),.008))
 }
 pipe(heart,.0067,0xf5d5a2,.033,7,'knit')
 // A ribbed throw follows the seat edge and drapes almost to the floor.
 const cloth=new T.PlaneGeometry(1,1,62,64),aPos=cloth.attributes.position
 for(let i=0;i<aPos.count;i++){
  const u=aPos.getX(i),v=aPos.getY(i)+.5
  const fall=max(.535-v,0),onSeat=max(v-.535,0),waves=.026*cos(24*u+v)+.012*cos(53*u+2*v)+.012*sin(11*v+14*u)
  const bend=sqrt((v-.535)**2+.004)-abs(v-.535)
  aPos.setXYZ(i,-3.092-1.44*onSeat-.055*fall+.9*waves-.58*bend,.867-1.202*fall+.66*waves-.37*bend+.038*sin(6*u),Z+.489+u*.675+.097*sin(4*v)+.021*sin(v*12+u))
 }
 cloth.computeVertexNormals()
 mesh(cloth,0,0,0,0xca5954,'knit',undefined,undefined,[0,0,1.15,2.17])
 for(const j of [58,60,61]){
  let edge=[]
  for(let i=0;i<=62;i++){const v=V().fromBufferAttribute(aPos,j*63+i);v.x+=.003;edge.push(v.toArray())}
  pipe(edge,j===60?.009:.0036,0xe8bd8f,.01,5,'knit')
 }
 for(let i=0;i<=62;i++){
  const [x,y,z]=V().fromBufferAttribute(aPos,64*63+i)
  pipe([[x,y,z],[x-.005,y-.056,z+.013*sin(i)],[x+.016*cos(i),y-.13+.022*cos(7*i),z+.011*sin(i)]],.0048,0xf4debf,.01,4,'knit')
 }
 shadow(-3.82,0,Z,1.35,2.72,.942)
 light(-2.46,2.02,.64,.934,1,.667,.392,.89)
}
export function tableLamp(a,x,z){
 const {soft,cyl,glow,light,ball,stick,mesh,shadow}=a
 const gold=0xd9a85e
 // Walnut end table with a fluted brass pedestal and pleated shade.
 for(let h of [.115,.759,.802])cyl(x,h,z,.364,.37,.061,0xd4995f,undefined,'table',44)
 for(let s of [-1,1])for(let t of [-1,1])stick([x+.208*s,.035,z+.208*t],[x+.173*s,.733,z+.173*t],.031,0x714326,.036,14,'wood')
 cyl(x,.704,z,.334,.319,.098,0x744024,undefined,'wood',42)
 cyl(x,.839,z,.171,.202,.035,gold,undefined,'brass',36)
 cyl(x,.97,z,.038,.068,.256,gold,undefined,'brass',22)
 ball(x,1.058,z,.119,.153,.119,0x214737,undefined,24,0,'china')
 for(let h of [.926,1.198,1.226])cyl(x,h,z,.073,.076,.023,gold,undefined,'brass',32)
 cyl(x,1.31,z,.021,.021,.236,gold,undefined,'brass',18)
 let shade=new T.CylinderGeometry(.191,.308,.415,104,5,true)
 let p=shade.attributes.position
 for(let i=0;i<p.count;i++){
  let f=(i%105)%2?.96:1.025
  p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f)
 }
 shade.computeVertexNormals()
 a.channel('lamp')
 mesh(shade,x,1.55,z,0xffcd8b,'linen',undefined,undefined,null,1.42)
 ball(x,1.545,z,.069,.101,.069,0xffcd7a,undefined,16,1.56)
 glow(x,1.47,z+.22,1.23,0xffb16b,.64,2)
 light(x+.093,1.43,z,2.71,1,.547,.236,.43)
 light(x+.032,1.22,z,.326,1,.55,.213,.083)
 a.channel()
 for(let [h,r] of [[1.342,.311],[1.757,.193]])mesh(new T.TorusGeometry(r,.009,8,64),x,h,z,gold,'brass',[PI/2,0,0])
 stick([x+.11,1.47,z],[x+.12,1.207,z],.003,gold,.003,6,'brass')
 ball(x+.12,1.198,z,.014,.03,.014,gold,undefined,10,0,'brass')
 shadow(x,0,z,.58,.57,.897)
}
