import * as T from 'three'
import {tau,PI,V} from './builders.js'
const {sin,cos}=Math
export function snowfriend(a){
 const {mesh,stick,pipe,ball}=a
 const x=-.409,z=-6.22,blue=0xe2eeff,coal=0x221f28,cranberry=0xb61f30,ivory=0xffedcc
 function snow(x,y,z,r,h,tint,seed){
  const g=new T.SphereGeometry(1,52,38),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const v=V().fromBufferAttribute(p,i)
   const scale=1+.008*sin(v.x*12+seed)*cos(v.y*14)*sin(v.z*11)+.0037*sin(38*v.y+21*v.z)*sin(v.x*29)
   v.multiplyScalar(scale);p.setXYZ(i,...v)
  }
  g.computeVertexNormals()
  mesh(g,x,y,z,tint,'powder',undefined,[r,h,r],null,.084)
 }
 snow(x,.679,z,.522,.657,0xd2e4ff,6)
 const hx=x+.023,hy=1.468
 snow(hx,hy,z,.33,.316,blue,1)
 // A soft ribbed wool hat with a rolled hem, a tilted tip and a snowball pom.
 let cap=new T.LatheGeometry([[.317,0],[.308,.06],[.289,.121],[.226,.197],[.125,.242],[.006,.285]].map(v=>new T.Vector2(...v)),72)
 let p=cap.attributes.position
 for(let i=0;i<p.count;i++){
  let y=p.getY(i),k=1+.017*cos(i*PI/6)
  p.setXYZ(i,p.getX(i)*k+y*y*1.71,y,p.getZ(i)*k)
 }
 cap.computeVertexNormals()
 mesh(cap,hx,1.626,z,cranberry,'knit',[0,0,-.14],undefined,[0,0,2,.4],.38)
 for(let [h,r,t,c] of [[1.655,.302,.049,ivory],[1.697,.296,.013,cranberry],[1.713,.287,.014,ivory]]){
  mesh(new T.TorusGeometry(r,t,14,58),hx,h,z,c,'knit',[PI/2,0,-.14,'ZXY'],undefined,[0,0,2,.28],.36)
 }
 for(let i=0;i<54;i++){
  const u=tau*i/54
  ball(hx+.315*cos(u),1.651-.047*cos(u),z+.315*sin(u),.019,.041,.019,ivory,[0,0,-.18],9,.4,'knit')
 }
 snow(hx+.179,1.934,z,.089,.093,ivory,7)
 for(let i=0;i<24;i++){
  const th=tau*i/24
  ball(hx+.179+.079*sin(th),1.934+.077*cos(th),z,.019,.021,.02,ivory,undefined,6,.28,'knit')
 }
 for(let s of [-1,1]){
  let dx=hx+s*.112
  ball(dx,hy+.032,z+.31,.025,.033,.019,coal,[0,0,.06],20,.088)
  ball(dx-.006,hy+.044,z+.328,.0066,.0078,.003,0xfefcea,undefined,8,1.04)
  ball(hx+s*.177,hy-.036,z+.274,.039,.024,.01,0xe97f78,[0,s*.571,0],22,.36)
 }
 for(let j=-3;j<=3;j++){
  let dy=-.096+j*j*.0042
  ball(hx+j*.036,hy+dy,z+Math.sqrt(.328**2-dy*dy-(j*.036)**2),.0095,.011,.01,coal,undefined,9,.1)
 }
 stick([hx,hy-.004,z+.322],[hx+.104,hy-.03,z+.495],.037,0xe76c20,.008,25,'',.87)
 for(let i=0;i<3;i++)ball(x,.99-i*.18,z+.49-i*.002,.03,.03,.022,coal,undefined,10,.13)
 for(let i=0;i<3;i++){
  const ring=new T.TorusGeometry(.29+i*.014,.049,15,58)
  mesh(ring,x,1.256-i*.047,z,cranberry,'knit',[PI/2,0,-.112,'ZXY'],undefined,[0,0,3,.26],.47)
 }
 for(let j=0;j<2;j++){
  const p0=new T.CatmullRomCurve3([V(x-.112,1.212,z+.302),V(x-.141-j*.073,1.09,z+.371),V(x-.133-j*.123,.961,z+.42-j*.049),V(x-.172-j*.12,.805+j*.07,z+.469-j*.073)])
  const g=new T.PlaneGeometry(.115,1,6,30),v=g.attributes.position
  for(let i=0;i<v.count;i++){
   const t=.5-v.getY(i),s=v.getX(i),l=p0.getPointAt(t)
   v.setXYZ(i,l.x+s,l.y,l.z+sin(s*39)*.005)
  }
  g.computeVertexNormals()
  mesh(g,0,0,0,cranberry,'knit',undefined,undefined,[0,0,.27,.65],.44)
  for(let t of [.745,.821]){
   const l=p0.getPointAt(t);stick([l.x-.058,l.y,l.z+.007],[l.x+.058,l.y,l.z+.007],.008,ivory,.008,7,'knit',.33)
  }
  const l=p0.getPointAt(1)
  for(let i=-3;i<=3;i++)stick([l.x+i*.016,l.y,l.z],[l.x+i*.019,l.y-.056,l.z+.01],.006,cranberry,.004,5,'knit',.48)
 }
 for(let s of [-1,1]){
  if(s===1)a.channel('mitten')
  const y=s===1?1.343:1.086,px=x+.657*s
  pipe([[x+.347*s,.914,z],[x+.55*s,1.02,z+.067],[px,y,z+.094]],.023,0x66372a,.15,8,'bark')
  ball(px,y,z+.094,.085,.115,.063,cranberry,[0,0,-.42*s],25,.48,'knit')
  ball(px-.066*s,y+.023,z+.105,.041,.058,.042,cranberry,[0,0,.548*s],16,.48,'knit')
  ball(px-.034*s,y-.086,z+.088,.086,.034,.074,ivory,[0,0,-.4*s],17,.38,'knit')
 }
 a.channel()
 // The twig pivots at the shoulder. The mitten follows it as one rigid piece.
 const hinge=V(x+.347,.914,z),offset=V()
 let last=0,began=-10
 a.wave=()=>{began=last}
 a.dynamic.push(t=>{
  const u=(t-began)/2.08
  last=t
  if(u>1&&began===-10)return
  const angle=u<1?sin(PI*u)*(.06+.385*sin(PI*6*u)):0
  if(u>=1)began=-10
  for(const part of a.props.mitten){
   part.rotation.z=angle
   part.position.copy(hinge).sub(offset.copy(hinge).applyQuaternion(part.quaternion))
  }
 })
}
