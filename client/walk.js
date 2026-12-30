import * as T from 'three'
import {drawerHit} from './drawers.js'
import {hands} from './keepsakes.js'
import {lens} from './lens.js'
import {V,PI,materials} from './builders.js'
import {cabin} from './room.js'
import {prints} from './photos.js'
const {min,max,sin,cos,hypot}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const points=[
 ['album',[-3.12,2.21,-3.24],[-4.23,1.6,-3.69,-1.98,3.57,-3.13]],
 ['tree',[2.62,1.84,-2.39],[1.66,.31,-3.47,3.69,3.45,-1.44]],
 ['letter',[0,.773,-.198],[-.37,.729,-.46,.34,.817,.024]],
 ['gift',[2.12,.42,-1.47],[1.45,.04,-2.23,3.98,.64,-.893]],
 ['album',[-2.03,2.06,3.85],[-3.65,1.02,3.84,-.39,3.08,4.12]],
 ['cat',[-.03,.962,-2.49],[-.75,.67,-3,.55,1.38,-2.29]],
 ['fire',[-3,.91,-2.59],[-4.29,0,-3.57,-1.74,1.58,-2.41]],
 ['snow',[0,2,-3.64],[-1.82,1.14,-3.8,1.82,3.45,-3.54]],
 ['music',[.99,1.84,3.77],[.2,.1,3.73,1.93,2.55,4.14]],
 ['anniversary',[-4.3,2.625,.157],[-4.58,1.98,-1.023,-4.299,3.29,1.342]],
 ['sofa',[-3.52,.86,.16],[-4.45,.06,-1.29,-3.057,1.64,1.61]],
 ['lamp',[-3.94,1.54,-1.784],[-4.27,.77,-2.113,-3.601,1.82,-1.467]],
 ['floorLamp',[3.95,1.86,2.819],[3.56,.08,2.44,4.33,2.2,3.22]],
 ['red',[-.69,.908,-.49],[-.94,.764,-.65,-.527,1.085,-.32]],
 ['green',[.69,.908,-.49],[.529,.764,-.65,.928,1.085,-.322]],
 ['cookies',[-.193,.81,-.688],[-.462,.75,-.95,.075,.887,-.457]],
 ['cane',[.534,.775,-.18],[.346,.741,-.30,.736,.826,-.032]],
 ['library',[-3.88,1.68,2.88],[-4.43,.06,1.817,-3.797,3.146,3.968]],
 ['library',[3.88,1.68,-.93],[3.80,.06,-2.02,4.43,3.146,.157]],
 ['cat',[1.22,.372,-2.45],[.94,.268,-2.53,1.51,.472,-2.415]]
]
const obstacles=[
 [-4.6,-3.84,-1.59,-2.14],[-1.89,-3.84,1.92,-2.15],[1.23,-3.85,4.72,-.69],
 [-4.8,-2.195,-2.934,1.767],[-4.69,1.69,-3.58,4.3],[3.54,-1,4.7,.4],[3.38,2.23,4.8,3.44],
 [.015,3.66,2.07,4.31]]
// The cabinet is behind the portrait start. Only extended drawers occupy the floor in front.
function rearLimit(x,drawers){
 if(x<=-3.87||x>=-.14)return 3.86
 let limit=3.12
 for(const d of drawers)if(Math.abs(x-d.x)<.52)limit=min(limit,3.12+d.dz)
 return limit
}
export function homePose(aspect){
 return aspect<.68?{x:-.696,y:1.76,z:3.09,yaw:-.306,pitch:-.07}:
  {x:0,y:1.78,z:3.26,yaw:aspect<.88?-.21:0,pitch:-.043}
}
export function legal(x,z,drawers=[]){
 return z<=rearLimit(x,drawers)&&Math.abs(x)<4.21&&z<3.86&&z> -3.09&&((x/1.51)**2+((z+.49)/.97)**2>1)&&!obstacles.some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b)
}
export function step(p,x,z,drawers=[]){
 // If an opening drawer reaches the player, move with its front instead of getting trapped.
 p.z=min(p.z,rearLimit(p.x,drawers))
 const n=Math.ceil(hypot(x,z)/.052)||1
 for(let i=0;i<n;i++){
  if(legal(p.x+x/n,p.z,drawers))p.x+=x/n
  if(legal(p.x,p.z+z/n,drawers))p.z+=z/n
 }
}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
export const img=src=>new Promise((ok,err)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=err;im.src=src})
export async function start({buttons,act,openPrint,onMove,source}){
 const $=s=>document.querySelector(s),surface=$('#fx'),modal=$('#modal'),hint=$('#hint'),home=$('#home')
 const touch=matchMedia('(pointer:coarse),(max-aspect-ratio:1/1)')
 let images={},boost=0,shown=[],latest=0
 const pics=async list=>{let id=++latest;let result=await Promise.all(list.map(p=>img(p.src).catch(()=>null)));if(id===latest)shown=result}
 const ctx=surface.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!ctx){
  $('#flat').hidden=false;surface.hidden=true;$('#joy').hidden=true;home.hidden=true
  const layout=()=>{
   let port=innerWidth<=innerHeight
   hint.textContent='当前为静态模式 · 3D 漫游需要 WebGL 2'
   buttons.forEach((b,i)=>{
    if(!b||i>3)return
    let [x,y]=(port?[[21,31],[75,43],[42,70],[79,60]]:[[19,46],[82,41],[50,72],[84,67]])[i]
    b.style.left=x+'%';b.style.top=y+'%';b.hidden=false
   })
   $('#photoPrints').replaceChildren()
   if(port)return
   const coords=[[12.8,24.9,1],[19.65,26.3,-7.5],[26.3,24.9,4],[16.15,37.7,-5],[23.45,37.7,-5]]
   shown.slice(0,5).forEach((im,i)=>{if(im){const [x,y,r]=coords[i];im.style.cssText=`left:${x}%;top:${y}%;width:4.1%;height:6.88%;transform:translate(-50%,-50%) rotate(${r}deg)`;$('#photoPrints').append(im)}})
  }
  layout();window.addEventListener('resize',layout)
  return {async photos(p){await pics(p);layout()},snow(){},light(){},reset(){},flat:true}
 }
 const r=new T.WebGLRenderer({context:ctx,canvas:surface,antialias:false})
 const draw=lens(r)
 const camera=new T.PerspectiveCamera(50,1,.033,75)
 let yaw=0,pitch=-.045,ux=0,uz=0,drag,walkTo=null,timer=0,down=new Set(),joyID
 const coords=points.map(([k,p,b])=>({k,p:V(...p),box:new T.Box3(V(...b.slice(0,3)),V(...b.slice(3)))}))
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0)
 const screen=V(),point=V(),cam=camera.position
 let begun=false,held,rest=null
 const stand=$('#stand'),joy=$('#joy')
 function drawer(i,focus=false){
  const d=house.drawers[i]
  if(focus){
   held.clear();stop();depart();startWalking()
   const narrow=camera.aspect<.86
   cam.set(narrow?-.957:-1.342,1.775,narrow?2.4:2.198)
   yaw=PI;pitch=narrow?-.945:-.826
  }
  d.open=focus||!d.open
  return d.open
 }
 function depart(){
  if(!rest)return
  if(rest){cam.copy(rest);rest=null}
  stand.hidden=true
 }
 function nook(){
  held?.clear();stop();depart();startWalking()
  const narrow=camera.aspect<.85
  cam.set(narrow?.835:.536,1.727,.703)
  yaw=1.463;pitch=narrow?.037:-.026
 }
 function sit(){
  if(rest){depart();return false}
  held?.clear();stop();startWalking()
  rest=cam.clone()
  cam.set(-3.345,1.394,.207)
  yaw=-.904;pitch=-.074
  stand.hidden=false
  return true
 }
 stand.onclick=depart
 function startWalking(){begun=true;hint.classList.add('hide')}
 function reset(){
  depart();held?.clear()
  const origin=homePose(innerWidth/innerHeight)
  cam.set(origin.x,origin.y,origin.z);yaw=origin.yaw;pitch=origin.pitch
  stop()
  hint.classList.remove('hide');begun=false
 }
 function resize(){
  const w=innerWidth,h=innerHeight,asp=w/h
  camera.aspect=asp;camera.fov=clamp(2*Math.atan(.778/asp)*180/PI,46,asp<.83?74:66)
  camera.updateProjectionMatrix()
  // One high-resolution profile. Stay within the render target's physical limits.
  const target=3840*2160
  const limit=min(r.capabilities.maxTextureSize,ctx.getParameter(ctx.MAX_RENDERBUFFER_SIZE))
  r.setPixelRatio(min(max(2,devicePixelRatio),Math.sqrt(target/(w*h)),limit/max(w,h)))
  r.setSize(w,h,false)
  hint.innerHTML=touch.matches?'摇杆移动　·　滑动环顾':w<870?'WASD 移动　·　拖动环顾':'<span><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></span> 移动　·　拖动环顾　·　点击互动'
  if(!begun)reset()
 }
 resize()
 window.addEventListener('resize',resize)
 home.onclick=reset
 await Promise.all(Object.keys(source).filter(k=>k!=='ao').map(async k=>{images[k]=await img(source[k])}))
 const maps=materials(images,canvas)
 maps.ao=globalThis.cabinEdition?.light?await globalThis.cabinEdition.light():Uint8Array.from(atob(source.ao),v=>v.charCodeAt(0))
 const house=cabin(maps)
 held=hands(house,camera,$('#hold'),matchMedia('(prefers-reduced-motion:reduce)').matches)
 $('#putBack').onclick=()=>held.put()
 function take(id){stop();startWalking();return held.take(id)}
 const snowman=new T.Box3(V(-1.12,.675,-6.54),V(.355,2.04,-5.76))
 const table=new T.Box3(V(-1.12,.5,-.98),V(1.12,.76,.072))
 prints(house.slots,images,[],canvas)
 const keys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyQ','KeyE']
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||modal.open)return
  if(e.code==='KeyH')reset()
  if(e.code==='Escape'){if(held.active)held.put();else depart()}
  if(held.active)return
  if(rest&&keys.includes(e.code))depart()
  if(e.code==='Space'&&e.target===surface){e.preventDefault();pick(innerWidth/2,innerHeight/2)}
  if(!keys.includes(e.code))return
  e.preventDefault();startWalking();down.add(e.code);walkTo=null
 })
 window.addEventListener('keyup',e=>down.delete(e.code))
 function release(){ux=uz=0;joyID=undefined;joy.classList.remove('active');joy.firstChild.style.transform=''}
 function stop(){down.clear();drag=null;walkTo=null;release()}
 window.addEventListener('blur',stop)
 function steer(e){
  if(joyID!==e.pointerId)return
  let rect=joy.getBoundingClientRect(),rad=rect.width*.32,x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2,k=max(rad,hypot(x,z))
  ux=x/k;uz=z/k;joy.firstChild.style.transform=`translate(${ux*rad}px,${uz*rad}px)`
 }
 joy.onpointerdown=e=>{
  if(held.active||joyID!==undefined||e.button!==0)return
  e.preventDefault()
  depart();startWalking();walkTo=null;joyID=e.pointerId
  joy.classList.add('active');steer(e)
  try{joy.setPointerCapture(e.pointerId)}catch{} // Window listeners also work in WebViews without capture.
 }
 function endStick(e){if(e.pointerId===joyID)release()}
 window.addEventListener('pointermove',steer)
 window.addEventListener('pointerup',endStick)
 window.addEventListener('pointercancel',endStick)
 joy.onlostpointercapture=endStick
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function hit(x,y){
  ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
  let key=null,d=100
  for(let o of coords)if(!(rest&&o.k==='sofa')&&ray.ray.intersectBox(o.box,point)&&point.distanceTo(cam)<d){
   key=o.k;d=point.distanceTo(cam)
  }
  const pulled=drawerHit(ray.ray,house.drawers,d)
  if(pulled)return pulled
  if(key==='snow'&&ray.ray.intersectsBox(snowman))return 'snowman'
  return key
 }
 function pick(x,y){
  if(held.active){held.put();return}
  const key=hit(x,y)
  if(key==='album'){
   const hitPrint=ray.intersectObjects(house.slots,false)[0]
   if(hitPrint){
    const idx=house.slots.indexOf(hitPrint.object)
    if(shown[idx]){openPrint(idx);return}
   }
  }
  if(key){if(held.take(key)){stop();startWalking()}else act(key,x,y);return}
  if(rest){depart();return}
  if(ray.ray.intersectBox(table,point)){act("letter");return}
  if(ray.ray.intersectPlane(plane,point)&&point.distanceTo(cam)<10){
   walkTo=point.clone();startWalking()
  }
 }
 surface.onpointerdown=e=>{
  if(drag||e.button!==0)return
  surface.focus({preventScroll:true});surface.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false,lastX:e.clientX,lastY:e.clientY}
 }
 surface.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse')surface.style.cursor=!held.active&&hit(e.clientX,e.clientY)?'pointer':'grab';return}
  if(drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(hypot(dx,dy)>5)drag.moved=true
  if(!drag.moved)return
  if(held.active){held.rotate(e.clientX-drag.lastX,e.clientY-drag.lastY);drag.lastX=e.clientX;drag.lastY=e.clientY;return}
  startWalking();walkTo=null;surface.style.cursor='grabbing'
  const s=2.67/max(480,min(1180,innerWidth))
  yaw=drag.yaw+dx*s;pitch=clamp(drag.pitch+dy*s,-1.21,1.18)
 }
 surface.onpointerup=e=>{if(drag?.id===e.pointerId){if(!drag.moved)pick(e.clientX,e.clientY);drag=null;surface.style.cursor='grab'}}
 surface.onpointercancel=()=>{drag=null}
 function move(dt){
  if(held.active||rest){onMove(hypot(cam.x+3,cam.z+2.67));return}
  const k=(...arg)=>arg.some(name=>down.has(name))?1:0
  const speed=dt*1.95
  yaw+=dt*1.72*(k('KeyQ')-k('KeyE'))
  let x=ux+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),z=uz+k('KeyS','ArrowDown')-k('KeyW','ArrowUp')
  let l=max(1,hypot(x,z)),dx=(x*cos(yaw)+z*sin(yaw))*speed/l,dz=(z*cos(yaw)-x*sin(yaw))*speed/l
  if(walkTo){
   dx=walkTo.x-cam.x;dz=walkTo.z-cam.z;l=hypot(dx,dz)
   if(l<=speed)walkTo=null
   else{dx*=speed/l;dz*=speed/l}
  }
  let a=cam.x,b=cam.z
  step(cam,dx,dz,house.drawers)
  if(hypot(cam.x-a,cam.z-b)<.00001)walkTo=null
  onMove(hypot(cam.x+3,cam.z+2.67))
 }
 function labels(){
  const w=innerWidth,h=innerHeight,placed=[]
  const letter=buttons[5],first=house.drawers[0]
  const ready=first.open&&first.amount>.83&&!held.active&&cam.z<2.8
  if(ready){
   screen.set(first.x,.489,3.756+first.dz).project(camera)
   const x=(screen.x+1)*w/2,y=(1-screen.y)*h/2-min(55,max(36,h*.047))
   letter.hidden=screen.z>1||screen.z< -1||x<58||x>w-58||y<110||y>h-92
   if(!letter.hidden){letter.style.left=Math.round(x)+'px';letter.style.top=Math.round(y)+'px';placed.push([x,y])}
  }else letter.hidden=true
  for(let i of [0,2,1,3,4]){
   const b=buttons[i],p=coords[i].p
   screen.copy(p)
   const portrait=w/h<.71
   if(portrait&&i===1)screen.x=2.3
   if(portrait&&i===3)screen.x=1.845
   screen.project(camera)
   let x=(screen.x+1)*w/2,y=(1-screen.y)*h/2
   const flip=i===0||i===4||portrait&&(i===2||i===3),pad=w<650?52:68
   b.classList.toggle('up',flip)
   y+=(flip?1:-1)*min(55,max(36,h*.047))
   let hidden=held.active||screen.z>1||screen.z< -1||x<pad||x>w-pad||y<80||y>h-82||placed.some(([a,b])=>Math.abs(x-a)<pad*2&&Math.abs(y-b)<74)
   if((i===1||i===3)&&!hidden&&w/h<.71&&x>w-60)hidden=true
   if(hidden!==b.hidden)b.hidden=hidden
   if(!hidden){
    placed.push([x,y]);b.style.left=Math.round(x)+'px';b.style.top=Math.round(y)+'px'
   }
  }
 }
 const slow=matchMedia('(prefers-reduced-motion:reduce)').matches
 let last=performance.now()
 function animate(now){
  const dt=min(.095,(now-last)/1000)
  if(document.hidden||modal.open){last=now;stop();return}
  if(slow&&!down.size&&!walkTo&&!drag&&!ux&&!uz&&dt<.06)return
  if(!down.size&&!walkTo&&!drag&&!ux&&!uz&&now-last<1000/40)return
  last=now;timer+=dt
  move(dt)
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true)
  held.tick(dt);labels();house.tick(timer,surface.height,boost);boost*=Math.exp(-dt*.45)
  draw(house.scene,camera)
 }
 r.setAnimationLoop(animate)
 return {reset,nook,sit,take,drawer,wave(){if(!slow)house.wave()},get seated(){return !!rest},lights:house.lights,toggle(k){if(!Object.hasOwn(house.lights,k))return;return house.lights[k]=!house.lights[k]},pet:house.pet,async photos(p){await pics(p);prints(house.slots,images,shown,canvas)},snow(flag){house.snow.visible=flag},light(){boost=2.6}}
}
