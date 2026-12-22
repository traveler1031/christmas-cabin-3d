import * as T from 'three'
const {min,max,exp,sin,PI}=Math
const V=(...p)=>new T.Vector3(...p)
// A single set of meshes travels from its place on the table into the viewer's hands.
const items={
 red:['红杯里的热可可',[-.69,.918,-.49],.469],
 green:['绿杯里的热可可',[.69,.918,-.49],.469],
 cookies:['一盘星星饼干',[-.193,.805,-.688],.625],
 cane:['薄荷拐杖糖',[.535,.774,-.18],.492]
}
export function hands(house,camera,ui,slow){
 let hold=null
 const turn=new T.Quaternion(),frame=new T.Quaternion(),target=V(),pos=V(),offset=V()
 function clear(){
  if(!hold)return
  for(let m of hold.parts){m.position.set(0,0,0);m.quaternion.identity();m.scale.setScalar(1)}
  house.steam.value.set(1,1)
  hold=null;ui.hidden=true
 }
 function take(id){
  if(!items[id])return false
  clear()
  const [name,center,size]=items[id]
  hold={center:V(...center),size,parts:house.props[id],id,amount:0,goal:1,yaw:0,pitch:id==='cookies'?.91:id==='cane'?1.01:.199}
  ui.hidden=false;ui.querySelector('strong').textContent=name
  ui.querySelector('small').textContent='拖动旋转 · 轻点放回'
  if(id==='red')house.steam.value.x=0
  if(id==='green')house.steam.value.y=0
  return true
 }
 function put(){
  if(!hold)return
  hold.goal=0
  ui.hidden=true
 }
 function rotate(dx,dy){
  if(hold&&hold.goal){
   hold.yaw+=dx*.009
   hold.pitch=max(-1.4,min(1.54,hold.pitch+dy*.009))
  }
 }
 function tick(dt){
  if(!hold)return
  const k=hold
  k.amount=slow?k.goal:k.amount+(k.goal?k.goal:-1)*dt*2.8
  if(k.amount<=0&&!k.goal){clear();return}
  k.amount=min(1,k.amount)
  const u=k.amount*k.amount*(3-2*k.amount)
  const distance=k.size/(2*Math.tan(camera.fov*PI/360)*min(.495,.68*camera.aspect))
  target.set(0,.034,-distance).applyQuaternion(camera.quaternion).add(camera.position)
  frame.setFromEuler(new T.Euler(k.pitch,k.yaw,0,'YXZ')).premultiply(camera.quaternion)
  turn.identity().slerp(frame,u)
  pos.copy(k.center).lerp(target,u);pos.y+=.17*sin(PI*u)
  offset.copy(k.center).applyQuaternion(turn)
  for(let part of k.parts){
   part.quaternion.copy(turn);part.position.copy(pos).sub(offset)
  }
 }
 return {get active(){return !!hold},get id(){return hold?.id},take,rotate,put,tick,clear}
}
