import * as T from 'three'
import {V,PI,tau} from './builders.js'
const {cos,sin,pow,abs,sign,sqrt}=Math
// Two gently puffed fabric panels meet along a gathered perimeter cord.
export function cushion(a,x,y,z,w,h,depth,rot,col,cloth){
 const ang=new T.Euler(...rot),center=V(x,y,z)
 const world=(...q)=>V(...q).applyEuler(ang).add(center).toArray()
 function panel(u,v,s){
  const q=(1-u*u)*(1-v*v)
  const pinch=.04*(sin(23*u+v*4)+.67*sin(31*v-8*u)+.37*sin(62*u+4*v))
  const gather=pinch*Math.exp(-q*6.)
  const fold=(.66+.32*cos(v*9))*Math.pow(Math.max(0,sin(18*u+v*3)),6)*Math.exp(-q*5)
  const zz=.49*Math.pow(Math.max(q,0),.48)+.028+gather*.27-.073*fold
  return [u*w*(.461+.037*v*v+gather*.26),v*h*(.46+.043*u*u+.12*gather),depth*s*zz]
 }
 for(let s of [-1,1]){
  const g=new T.PlaneGeometry(2,2,32,32),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,...panel(s*p.getX(i),p.getY(i),s))
  g.computeVertexNormals()
  a.mesh(g,x,y,z,col,cloth,rot)
 }
 const seam=[]
 for(let j=0;j<4;j++)for(let i=0;i<32;i++){
  let t=i/16-1
  let [u,v]=[[t,1],[1,-t],[-t,-1],[-1,t]][j]
  seam.push(world(...panel(u,v,0)))
 }
 seam.push(seam[0])
 a.pipe(seam,.009,cloth==='knit'?0xddb78a:0x841e18,.003,5,'knit')
 return (u,v,extra=0)=>{
  const p=panel(u/(w*.461),v/(h*.46),1)
  p[2]+=extra
  return world(...p)
 }
}
// The wool throw bends over the front edge of the window seat.
export function throwBlanket(a){
 const g=new T.PlaneGeometry(1,1,72,52),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),t=p.getY(i)+.5,top=Math.max(0,t-.492),drop=Math.max(0,.492-t)
  let fold=.018*cos(x*48+2*t)+.014*sin(31*x+1.4)+.0025*sin(94*x+4*t)
  p.setXYZ(i,-.206+1.55*x+.022*cos(t*13+x*3),.736-1.19*drop+.48*fold+.019*sin(x*21)*(1.-t),-2.377-1.87*top+fold*1.38-.018*drop+.029*sin(x*13))
 }
 g.computeVertexNormals()
 a.mesh(g,0,0,0,0xf9cbb4,'plaid',undefined,undefined,[.02,.03,1.262,1.4])
 for(let i=0;i<=72;i++){
  const v=V().fromBufferAttribute(p,52*73+i)
  let [x,y,z]=v
  for(let s of [-1,1])a.pipe([[x,y,z],[x+.005*s,y-.037,z+.009],[x+.009*s+.008*cos(i),y-.096-.025*sin(i*34),z+.006*cos(i)]],.0047,i%7===0?0x94231b:0xd3b890,0,4,'knit')
 }
}
