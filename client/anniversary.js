import * as T from 'three'
import {texture,PI} from './builders.js'

const startDate='2025-12-25'
export const since=startDate.replaceAll('-','.')
export const epoch=Date.parse(startDate+'T00:00:00+08:00')
const two=n=>String(n).padStart(2,'0')
export function duration(now=Date.now()){
 const elapsed=Math.max(0,Math.floor((now-epoch)/1000))
 const days=Math.floor(elapsed/86400)
 const remaining=Math.max(0,Math.ceil((epoch-now)/86400000))
 return {remaining,days,ordinal:remaining?0:days+1,h:two(Math.floor(elapsed/3600)%24),m:two(Math.floor(elapsed/60)%60),s:two(elapsed%60)}
}
export const words=d=>d.remaining?'还有 '+d.remaining+' 天相遇':'相爱第 '+d.ordinal+' 天'
export function portrait(a){
 const {soft,mesh,pipe,ball,glow,light,maps,scene,dynamic}=a
 const z=.157,y=2.626
 // Narrow brass rails and a walnut shadow box.
 for(const [w,h,d,x,r,c,material] of [
  [2.35,1.27,.145,-4.493,.036,0x915433,'table'],
  [2.31,1.23,.071,-4.407,.022,0xc9974d,'gilded'],
  [2.266,1.189,.066,-4.389,.021,0x4c271a,'wood'],
  [2.195,1.131,.059,-4.373,.018,0xfee09a,'brass'],
  [2.15,1.09,.026,-4.336,.012,0x162e2c,'linen']
 ])soft(x,y,z,d,h,w,r,c,material)
 for(const s of [-1,1])for(const t of [-1,1]){
  ball(-4.313,y+s*.49,z+t*1.016,.012,.022,.022,0xdfbb71,undefined,12,0,'brass')
 }
 for(let k=0;k<2;k++){
  const arc=[]
  for(let j=0;j<=12;j++){
   let t=j/12,u=(k+t)*1.19-1.19
   let v=3.30-.148*Math.sin(PI*t)
   arc.push([-4.304,v,z+u])
   if(j%2===0){ball(-4.30,v-.016,z+u,.012,.017,.015,0xffca76,undefined,9,1.5);glow(-4.29,v-.017,z+u,.251,0xffbd67,.96,1.08+j*.21)}
  }
  pipe(arc,.006,0x715532)
 }
 light(-3.59,3.03,.16,1.1,1,.69,.38,.7)
 if(!maps.canvas)return
 const c=maps.canvas(1440,720),g=c.getContext('2d')
 const face=texture(c)
 const obj=new T.Mesh(new T.PlaneGeometry(2.082,1.04),new T.MeshBasicMaterial({map:face}))
 obj.rotation.y=PI/2;obj.position.set(-4.312,y,z);obj.name='anniversary';scene.add(obj)
 const gold='#e5bb78',ivory='#fff2ce'
 function ink(c,width=2){g.lineWidth=width;g.strokeStyle=c;g.stroke()}
 function line(x,y,X,Y,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);ink(gold,w)}
 function diamond(x,y,r){
  g.fillStyle=gold;g.beginPath()
  for(let i=0;i<8;i++){
   let a=i*PI/4,t=i%2?.26*r:r
   g[i?'lineTo':'moveTo'](x+Math.sin(a)*t,y+Math.cos(a)*t)
  }
  g.closePath();g.fill()
 }
 function type(text,x,y,size,color=ivory,font='"Songti SC","Noto Serif CJK SC","SimSun",serif'){
  g.font=`500 ${size}px ${font}`;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
 }
 let stamp='',checked=-10
 function paint(){
  let d=duration(),id=words(d)
  if(stamp===id)return
  stamp=id
  let bg=g.createRadialGradient(655,224,20,710,308,808)
  bg.addColorStop(0,'#204740');bg.addColorStop(1,'#0a2324')
  g.fillStyle=bg;g.fillRect(0,0,1440,720)
  let seed=12
  function noise(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let j=0;j<5400;j++){
   g.fillStyle=j%2?'#d5bda70b':'#01222215';g.fillRect(noise()*1440,noise()*720,noise()*34,1.7)
  }
  for(const pad of [18,27]){
   g.lineWidth=pad===18?3:1;g.strokeStyle='#be9d63';g.strokeRect(pad,pad,1440-2*pad,720-2*pad)
  }
  for(let s of [-1,1])for(let v of [-1,1]){
   g.save();g.translate(720+s*667,360+v*308);g.scale(-s,-v)
   for(let i=0;i<4;i++){
    let x=i*36+24
    for(let j=0;j<2;j++){
     g.save();if(j)g.transform(0,1,1,0,0,0)
     line(9,10,x,18+i*6,2)
     g.beginPath();g.ellipse(x,24+i*6,18,6,.87,0,2*PI);g.fillStyle='#b99457';g.fill()
     g.restore()
    }
   }
   for(let k=0;k<3;k++){
    g.fillStyle='#ba5341';g.beginPath();g.arc(38+17*Math.cos(k*2.09),38+17*Math.sin(k*2.09),10,0,PI*2);g.fill()
   }
   diamond(120,120,20)
   g.restore()
  }
  type('我 们 在 一 起',720,145,67,gold)
  for(let s of [-1,1]){line(720+s*254,146,720+s*425,146);diamond(720+s*449,146,10)}
  const n=String(d.remaining||d.ordinal)
  const spacing=105+n.length*62
  type(d.remaining?'还 剩':'第',720-spacing,340,d.remaining?56:78)
  type(n,720,346,n.length>5?163:226,ivory,'Georgia,"DejaVu Serif",serif')
  type('天',720+spacing,340,78)
  line(336,487,670,487);line(770,487,1104,487)
  g.beginPath();g.moveTo(720,511);g.bezierCurveTo(646,460,700,439,720,470);g.bezierCurveTo(740,439,794,460,720,511);g.fillStyle='#e69a81';g.fill()
  type(startDate.replaceAll('-','  ·  '),720,584,67,gold,'Georgia,"DejaVu Serif",serif')
  face.needsUpdate=true
 }
 paint()
 dynamic.push(t=>{if(t-checked>=.5){checked=t;paint()}})
}
