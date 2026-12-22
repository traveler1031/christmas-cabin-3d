import * as T from 'three'
import {V,tau,PI} from './builders.js'
const {sin,cos,sqrt,abs}=Math
// Two curved, interlocking sprays per twig. Their tips lift away from the branch axis.
export function spray(a,base,tip,breadth,tint,roll=0,snow=false){
 const v=V(...tip).sub(V(...base)),h=v.length()
 const dir=v.clone().normalize(),side=V(0,1,0).cross(dir).normalize()
 if(side.lengthSq()<.001)side.set(1,0,0)
 side.applyAxisAngle(dir,roll)
 const m=V().crossVectors(side,dir)
 const g=new T.PlaneGeometry(1,1,2,2),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let u=p.getX(i),f=p.getY(i)+.5
  const pt=V(...base).addScaledVector(v,f).addScaledVector(side,u*breadth).addScaledVector(m,-u*u*breadth*.39)
  pt.y+=h*(.21*f*f-.17*f)
  p.setXYZ(i,...pt)
 }
 g.computeVertexNormals()
 // The two-sided cutout takes soft diffuse light from above on its underside.
 const norm=g.attributes.normal
 for(let i=0;i<norm.count;i++){
  const n=V().fromBufferAttribute(norm,i)
  if(n.y<0)n.negate()
  n.y+=.17
  norm.setXYZ(i,...n.normalize())
 }
 a.mesh(g,0,0,0,tint,snow?'frost':'sprig',undefined,undefined,null,snow?.175:.008)
}
export function ribbon(a,x,y,z,size,tint,angle=0,parcel=false){
 const mat=parcel?'gilded':'satin'
 function panel(n,k,point){
  const g=new T.PlaneGeometry(1,1,n,k),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const [u,v,w]=point(p.getX(i)+.5,p.getY(i)*2)
   p.setXYZ(i,u,v,w)
  }
  g.computeVertexNormals()
  a.mesh(g,x,y,z,tint,mat,[0,angle,0],[size,size,size])
 }
 for(let s of [-1,1]){
  panel(22,5,(u,v)=>{
   let q=PI*u,l=sin(q),curl=cos(q)
   return [s*(.08+.96*l+.06*v*l),.12+.17*l+.18*sin(2*q)+v*(.11+.16*l),.07+.23*sin(2*q)+.12*l-.092*v*v*l+.055*cos(v*5)*(1-l)]
  })
  if(!parcel)panel(14,5,(u,v)=>[s*(.102+.42*u+.146*v+.07*sin(u*4)), -.05-.89*u-.17*abs(v)*u**6,.1+.095*sin(6*u+.3)+v*.087-.032*cos(v*4)])
 }
 a.soft(x+.13*size*sin(angle),y+.045*size,z+.13*size*cos(angle),.42*size,.48*size,.37*size,.11*size,tint,mat,[.02,angle,-.12])
}
export function dressTree(a,X,Z){
 const {rnd,cyl,stick,light,shadow,ball,glow,mesh,pipe}=a
 shadow(X,0,Z,1.9,1.69,.96)
 cyl(X,.55,Z,.118,.174,1.1,0x996c43,undefined,'bark')
 const greens=[0x9fd193,0x819b68,0xe6dfac,0x98ca9c,0xcddd9e,0xbacea3]
 for(let i=0;i<14;i++){
  const y=.416+i*.168,R=1.17-.067*i,N=22-Math.floor(i*.87)
  cyl(X,y+.245,Z,.005,R*.657,.51,0x0c2319,undefined,'',19)
  for(let j=0;j<N;j++){
   const th=(j+rnd()*.2)*tau/N+i*2.339,Y=y+rnd()*.098,r=R*(.796+.326*rnd())
   const point=(l,w,h)=>[X+sin(th)*l+cos(th)*w,Y+h,Z+cos(th)*l-sin(th)*w]
   const len=.257+R*.357
   stick(point(.26*r,0,.258),point(r*.82,0,.048),.026,0x564327,.004,5)
   for(let n=-2;n<=2;n++){
    const w=n*len*.174,h=.192*rnd()-.122+.064*abs(n)
    let tip=point(r*(1.046-.046*abs(n))+.044*rnd(),w,h)
    let start=point(r*.32,w*.084,.19+.12*rnd())
    let col=greens[(j+i+abs(n))%6]
    spray(a,start,tip,len*.54,col,n*.42+.53*(rnd()-.5))
    if(n%2===0)spray(a,start,tip,len*.475,col,n*.42+1.39)
   }
  }
 }
 // Mixed lengths of fanned shoots break the silhouette of the main boughs.
 for(let j=0;j<434;j++){
  let t=j/434,h=.416+t*2.41,th=2.4*j,y=h+.09*cos(j*3.52),r=1.2-t*1.05
  const point=(rad,angle,v)=>[X+sin(angle)*rad,v,Z+cos(angle)*rad]
  let start=point(r*.75,th,h+.071)
  let tip=point(r+.09*sin(3.1*j)+.022,th+.11*cos(j*3.),y)
  spray(a,start,tip,.16+.052*cos(j*2.189),greens[j%6],1.31*sin(j*.153))
  if(j%3===0){
   let [px,py,pz]=point(r+.023,th,y+.033)
   ball(px,py,pz,.007,.009,.007,0xffce80,undefined,6,1.57)
   glow(px,py,pz+.01,.151,0xffb35a,.83,3.2+sin(j))
  }
 }
 for(let j=0;j<9;j++)spray(a,[X,2.66,Z],[X+.123*cos(j),2.959-.06*rnd(),Z+.123*sin(j)],.198,0xb2d6b2,j*.7)
 light(X,2,Z+1,1.54,1,.66,.33,.44)
 light(X-.95,.75,Z+.73,1.01,1,.46,.14,.31)
 let prev
 for(let i=0;i<=266;i++){
  const u=i/266,th=u*tau*7.5+.48,r=1.186-1.006*u+.032*cos(5*th)
  const x=X+r*sin(th),y=.555+u*2.385-.064*cos(3*th),z=Z+r*cos(th)
  if(prev)stick(prev,[x,y,z],.0032,0x624d23,.0032,5,'brass')
  prev=[x,y,z]
  if(i%2===0){
   const size=.01+.0075*rnd()
   ball(x,y,z,size,size*1.13,size,0xffedb1,undefined,8,1.85)
   glow(x,y,z+.023,.285+.22*rnd(),i%8?0xffb968:0xffe6ad,1.27,1.22+3.83*rnd())
   if(i%4===0)light(x,y,z,.041,1,.581,.17,.007)
  }
 }
 // Silvered glass, tiny fluted caps and thin gold hanging thread.
 for(let i=0;i<75;i++){
  const th=i*2.4+.15,y=.583+i/75*2.235+.032*sin(th*3)
  const R=1.212-.41*(y-.48)
  const x=X+R*sin(th),z=Z+R*cos(th)
  if(i%10===2){
   ribbon(a,x,y,z,.162,0x971b2b,th)
   continue
  }
  let r=(.052+rnd()*.054)*(1-.165*(y-.5)/2.4)
  const col=[0xb61221,0xd39b48,0x8e1521,0xe0d2b0,0xb21520,0xc18b46,0xe0c385][i%7]
  ball(x,y,z,r,r,r,col,undefined,26,0,i%5===3?'gilded':'bauble')
  const scale=r/.1
  cyl(x,y+r+.007,z,r*.17,r*.27,r*.22,0xf8b251,undefined,'brass',12)
  stick([x,y+r,z],[x-sin(th)*.14,y+r+.114,z-cos(th)*.14],.003,0xdb922b,.003,4,'brass')
  if(i%4===1){
   for(let s of [-1,1])mesh(new T.TorusGeometry(.995*r,.0028,5,28),x,y+.119*r*s,z,0xffdd8a,'brass',[PI/2,0,0])
  }
 }
 for(let [theta,y] of [[-.59,2.19],[.38,1.47],[-.98,.962],[1.1,1.979]]){
  const radius=1.212-.41*(y-.48)
  let x=X+sin(theta)*radius,z=Z+cos(theta)*radius
  const hook=new T.CatmullRomCurve3([V(x-.074,y-.173,z),V(x-.003,y+.065,z),V(x+.047,y+.104,z),V(x+.094,y+.079,z),V(x+.093,y+.026,z)])
  for(let i=0;i<15;i++){
   let a=hook.getPointAt(i/15),b=hook.getPointAt((i+1)/15)
   stick(a.toArray(),b.toArray(),.016,i%2?0xed1515:0xffedd0,.016,8,'china')
  }
 }
 // Folded gilded paper tree star with raised ridges.
 const top=3.172,coords=[]
 for(let k=0;k<10;k++){
  function p(i){let r=i%2?.131:.324;return [sin(i*PI/5)*r,cos(i*PI/5)*r,0]}
  for(let s of [-1,1])coords.push(0,0,.126*s,...p(k),...p(k+1))
  let aa=p(k),b=p(k+1)
  stick([X+aa[0],top+aa[1],Z+.15],[X+b[0],top+b[1],Z+.15],.003,0xffe4a7,.003,7,'',1.18)
  if(k%2===0)stick([X+aa[0],top+aa[1],Z+.15],[X,top,Z+.276],.002,0xffc36f,.002,5,'',.5)
 }
 const star=new T.BufferGeometry()
 star.setAttribute('position',new T.Float32BufferAttribute(coords,3));star.computeVertexNormals()
 mesh(star,X,top,Z+.15,0xe4b764,'brass',undefined,undefined,null,.25)
 light(X,top+.095,Z+.32,.35,1,.61,.14,.07)
 glow(X,top,Z+.284,1.35,0xffae52,1.045,2.2)
}
