import {cabinet} from './drawers.js'
import {library} from './library.js'
import {loveseat,tableLamp} from './loveseat.js'
import {cushion,throwBlanket} from './tailor.js'
import {cocoa} from './cocoa.js'
import {ragdoll} from './ragdoll.js'
import * as T from 'three'
import {V,PI,tau} from './builders.js'
import {cream,gold,red,forest,oak} from './room.js'
const {sin,cos}=Math
export const wallArt=[{side:1,z:1.066},{side:-1,z:-2.405}]
export function furniture(a){
 const {box,soft,ball,cyl,stick,pipe,mesh,shadow,light,glow,candle,bow,rnd}=a
 // Oval coffee table and rug.
 box(0,.012,.01,4.46,.036,3.49,0xffffff,'rug')
 for(let s of [-1,1])for(let i=0;i<271;i++){
  let x=i*.0162-2.18
  stick([x,.021,1.74*s],[x+.021*sin(i*2.3),.016,(1.835+.016*sin(i))*s],.0061,0xc9ae8d,.0049,5,'knit')
 }
 light(.3,.71,0,.68,1,.52,.22,.52)
 light(-.45,1.61,-1.86,.68,1,.68,.38,.46)
 light(-.49,1.51,.5,.82,1,.72,.37,.92)
 light(2.74,.95,-.49,.78,1,.59,.27,.57)
 let z=-.49
 shadow(0,.03,z,1.85,1.13,.95)
 for(let s of [-1,1])for(let k of [-1,1]){
  stick([s*.93,.03,z+k*.43],[s*.76,.677,z+k*.34],.072,0x8b5a3c,.091,10,'wood')
 }
 cocoa(a,z)
 // Window seat
 soft(0,.27,-3.024,3.66,.54,1.032,.086,0x916047,'wood')
 soft(0,.578,-2.994,3.69,.228,1.06,.101,0xd3ae82,'linen')
 for(let y of [.55,.64])pipe([[-1.733,y,-2.454],[0,y,-2.454],[1.733,y,-2.454]],.006,0x9e6d45,0,5,'knit')
 shadow(0,0,-2.98,3.2,1.09,.93)
 for(let s of [-1,1]){
  cushion(a,s*1.32,1.003,-3.066,.749,.727,.353,[-.215,s*-.36,-s*.15],0xfff6e4,'plaid')
  const local=cushion(a,s*.916,.95,-2.85,.524,.546,.277,[-.23,s*-.35,-s*.14],s<0?0x9b1f2e:cream,'knit')
  if(s===1){
   for(let j=0;j<6;j++){
    const theta=j*PI/3
    const line=(v,d=0)=>local(v*sin(theta)+d*cos(theta),v*cos(theta)-d*sin(theta),.005)
    pipe([line(0),line(.071),line(.10),line(.149)],.005,0x963024,0,6,'knit')
    for(let q of [-1,1])stick(line(.077),line(.111,q*.034),.005,0xb03c32,.006,7,'knit')
    ball(...line(.144),.009,.009,.009,0x9d1a22)
   }
  }else{
   const heart=[]
   for(let j=0;j<=52;j++){
    let q=j*tau/52
    heart.push(local(.131*sin(q)**3,.008*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q)),.006))
   }
   pipe(heart,.0075,0xe8c38f,.02,6,'knit')
  }
 }
 throwBlanket(a)
 a.pet=ragdoll(a)
 // Engraved nameplate on the window bench.
 soft(1.228,.369,-2.492,.54,.193,.049,.018,0xb27d42,'gilded')
 if(a.maps.canvas){
  const c=a.maps.canvas(512,172),ctx=c.getContext('2d')
  ctx.fillStyle='#492522';ctx.fillRect(0,0,512,172);ctx.fillStyle='#ffdda2'
  ctx.font='bold 95px "Noto Serif CJK SC","Songti SC",serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText('雪 球',256,83)
  for(const x of [70,442]){
   for(let [u,v,r] of [[0,12,19],[-22,-7,7],[-8,-21,8],[8,-21,8],[22,-7,7]]){
    ctx.beginPath();ctx.arc(x+u,86+v,r,0,tau);ctx.fill()
   }
  }
  const paint=new T.CanvasTexture(c);paint.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(.512,.168),new T.MeshBasicMaterial({map:paint}))
  plaque.position.set(1.228,.369,-2.465);a.scene.add(plaque)
 }
 // Reading nook
 loveseat(a)
 tableLamp(a,-3.94,-1.784)
 function lamp(x,z){
  cyl(x,.06,z,.245,.309,.114,0x835532,undefined,'brass')
  cyl(x,.97,z,.024,.036,1.87,gold);ball(x,1.53,z,.073,.109,.073,gold)
  a.channel('floorLamp')
  cyl(x,1.899,z,.224,.38,.527,0xffc688,undefined,'linen',42,1.47)
  for(let i=0;i<56;i++){let t=tau*i/56;stick([x+.377*cos(t),1.642,z+.377*sin(t)],[x+.225*cos(t),2.155,z+.225*sin(t)],.0045,0xb48a59,.003,4,'linen',.73)}
  for(let y of [1.636,2.159]){let r=y<2?.387:.229;cyl(x,y,z,r,r,.026,0xca812b)}
  glow(x,1.9,z+.246,1.8,0xff9131,.53,1)
  light(x,1.85,z,2.65,1,.49,.134,.54)
  a.channel()
 }
 lamp(3.95,2.819)
 library(a,4.174,-.934);library(a,-4.17,2.884)
  // Rear wall with a carved pine door, wreath, the rest of the photo gallery and a console.
 box(1.04,1.261,4.128,1.668,2.662,.21,0x704126,'wood')
 for(let i=0;i<7;i++)box(.403+i*.212,1.24,4.003,.206,2.473,.094,0x83543a,'wood',[0,0,0],[.1*i,0,.1,1])
 ball(.508,1.11,3.894,.08,.08,.08,gold)
 for(let i=0;i<42;i++){
  const x=1.04+.392*sin(i*tau/42),y=1.755+.392*cos(i*tau/42)
  ball(x,y,3.919,.108,.111,.078,i%2?forest:0x28763b)
  if(i%3===0)ball(x,y,3.832,.041,.041,.041,red)
 }
 bow(1.04,2.16,3.74,.252,red)
 cabinet(a)
 for(let i=0;i<3;i++)candle(-1.283+i*.15,.822,3.711,.187+rnd()*.172)
 light(-2,2,3.1,2.5,1,.7,.4,1)
 a.swag(t=>[(t-.5)*8.8,3.74-.44*Math.abs(Math.sin(t*PI*3)),3.72],44,false)
 light(1.5,2.65,3.26,1.6,1,.52,.12,.56)
 // A basket of split firewood next to the fireplace.
 for(let k=0;k<8;k++){
  let x=-3.85+(k%3)*.196,y=.119+Math.floor(k/3)*.19
  cyl(x,y,-2.22,.098,.1,.59,0xb49d8a,[PI/2,0,0],'bark',24)
  cyl(x,y,-1.92,.086,.089,.019,0xcdab7d,[PI/2,0,0],'endgrain',24)
 }
 for(let y of [.04,.29])box(-3.644,y,-2.21,.717,.065,.576,0x422316)
 for(let x of [-3.987,-3.315])box(x,.265,-2.171,.042,.45,.52,0x432321)
 shadow(-3.614,0,-2.21,.812,.74,.82)
 // Both prints fit inside clear spans between posts. Each layer meets the next at its face.
 for(const {side:s,z} of wallArt){
  box(s*4.533,2.39,z,.134,1.079,1.44,0xb47a34,'gilded')
  box(s*4.452,2.39,z,.028,1.015,1.372,0x512319,'table')
  box(s*4.429,2.39,z,.018,.945,1.274,cream,'paper')
  const uv=s>0?[.09,.1,.76,.77]:[.679,.72,.309,.224]
  mesh(new T.PlaneGeometry(1.162,.842),s*4.416,2.39,z,0xfff5ec,s>0?'sky':'memory',[0,-s*PI/2,0],undefined,uv,.35)
  light(s*3.64,2.65,z,.58,1,.54,.27,.45)
 }
}
