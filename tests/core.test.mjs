import {test} from 'node:test'
import {drawerHit,centers} from '../client/drawers.js'
import {wallArt} from '../client/furniture.js'
import {Vector3,Ray} from 'three'
import {duration,epoch} from '../client/anniversary.js'
import assert from 'node:assert/strict'
import {cabin} from '../client/room.js'
import {legal,step,points,homePose} from '../client/walk.js'
import {address,fresh,encrypt,decrypt,validate} from '../client/seal.js'
import {handle} from '../worker/service.mjs'
import {readFileSync} from 'node:fs'
test('Anniversary begins at midnight in China, including the first day',()=>{
 assert.equal(duration(epoch-1).ordinal,0)
 assert.equal(duration(epoch).ordinal,1)
 assert.equal(duration(epoch+86400000-1).ordinal,1)
 assert.equal(duration(epoch+86400000).ordinal,2)
 assert.deepEqual(duration(epoch+147*86400000+3723000),{remaining:0,ordinal:148,days:147,h:'01',m:'02',s:'03'})
})
const draft={to:'',from:'',letter:'圣诞快乐。',gift:'电影票',wish:'一起看雪',photos:[{src:'data:image/jpeg;base64,AA==',caption:'❄️'}]}
test('No scripts in photos and no extra properties',()=>{
 assert.deepEqual(validate({...draft,token:42}),draft)
 assert.throws(()=>validate({...draft,photos:[{src:'javascript:test',caption:'hi'}]}))
})
test('Only ciphertext stored, update in place, reject other writers and cross-site requests, revoke',async()=>{
 const token=fresh(),secret=fresh(),id=await address(token)
 const origin='https://winter.example',path=origin+'/api/gifts/'+id
 const storage=new Map(),env={BUCKET:{async put(k,v){storage.set(k,{body:v})},async get(k){return storage.get(k)},async delete(k){storage.delete(k)}}}
 const request=(method,body,auth=token,site=origin)=>handle(new Request(path,{method,headers:{Origin:site,'x-cabin-owner':auth,'Content-type':'application/octet-stream','Content-Length':body?.length||0},body}),env,()=>'')
 const first=await encrypt(draft,secret)
 assert(!new TextDecoder().decode(first).includes(draft.letter))
 assert.equal((await request('PUT',first)).status,204)
 assert.equal((await request('PUT',first,fresh())).status,403)
 assert.equal((await request('PUT',first,token,'https://invalid.example')).status,403)
 let data=new Uint8Array(await (await request('GET')).arrayBuffer())
 assert.deepEqual(await decrypt(data,secret),draft)
 await assert.rejects(decrypt(data,fresh()))
 const updated={...draft,letter:'第二封信'}
 assert.equal((await request('PUT',await encrypt(updated,secret))).status,204)
 assert.deepEqual(await decrypt(new Uint8Array(await (await request('GET')).arrayBuffer()),secret),updated)
 assert.equal((await request('DELETE',undefined,fresh())).status,403)
 assert.equal((await request('DELETE')).status,204)
 assert.equal((await request('GET')).status,404)
})
test('Phone and desktop starts permit movement in every direction with the cabinet closed',()=>{
 for(const aspect of [360/800,390/844,412/794,.679,.68,768/1024,844/390,16/9]){
  const p=homePose(aspect)
  assert(legal(p.x,p.z))
  for(const [x,z] of [[0,-1],[0,1],[-1,0],[1,0]]){
   const pos={...p}
   step(pos,.02*(x*Math.cos(p.yaw)+z*Math.sin(p.yaw)),.02*(z*Math.cos(p.yaw)-x*Math.sin(p.yaw)))
   assert(Math.hypot(pos.x-p.x,pos.z-p.z)>.019)
  }
 }
})
test('Restoring portrait view with the first drawer open leaves room to walk away',()=>{
 const pos=homePose(390/844), first={x:centers[0],dz:0}
 for(let i=1;i<=10;i++){
  first.dz=-.515*i/10
  step(pos,0,0,[first])
  assert(legal(pos.x,pos.z,[first]))
 }
 assert(pos.z<2.76)
 const restored=homePose(390/844)
 step(restored,0,0,[first])
 assert.equal(restored.z,pos.z)
 step(restored,0,-1,[first]);assert(restored.z<1.7)
 step(restored,0,2,[first]);assert(restored.z<=pos.z)
 first.dz=0
 step(restored,0,1,[first]);assert(restored.z>3.05)
})
test('Walk around the table and return, stop at walls, no tunneling through furniture',()=>{
 const pos={x:0,z:3.26}
 assert(legal(pos.x,pos.z))
 step(pos,0,-6);assert(pos.z>=.47)
 step(pos,-2.1,0);step(pos,0,-5)
 assert(pos.z< -2&&pos.z>=-2.14)
 step(pos,2,0);assert(Math.abs(pos.x)<.2)
 step(pos,20,0);assert(pos.x<1.24)
 step(pos,-3,0);step(pos,0,4);step(pos,1.9,0)
 assert(pos.z>1.7&&Math.abs(pos.x)<.25)
})
test('Real room geometry has matching ambient light, 12 prints, animated particles and a waking, blinking ragdoll',()=>{
 let count=0
 let ao=readFileSync('assets/ambient.bin')
 const world=cabin({ao,collect:b=>{count=Object.values(b).reduce((a,v)=>a+v.pos.length/3,0)}})
 assert.equal(ao.length,count*5);assert.equal(world.slots.length,12)
 world.tick(1,890,1);assert(world.snow.isPoints);assert(world.scene.children.some(m=>m.isMesh))
 assert(points.length>=8)
 const eyes=world.scene.children.filter(o=>o.name==='ragdoll-eye')
 assert.equal(eyes.length,2)
 const checkEyes=open=>assert(eyes.every(o=>o.children[0].visible===open&&o.children[1].visible===!open))
 checkEyes(false)
 world.pet()
 world.tick(1.65,890,0);checkEyes(true)
 world.tick(2.94,890,0);checkEyes(false)
 world.tick(3.4,890,0);checkEyes(true)
 world.tick(5.2,890,0);checkEyes(false)
 for(let id of ['red','green','cookies','cane'])assert(world.props[id].length>0)
 for(let id of ['red','green'])for(let m of world.props[id]){
  const vertices=m.geometry.getAttribute('position')
  for(let i=0;i<vertices.count;i++)assert(vertices.getX(i)*(id==='red'?-1:1)>0)
 }
 assert.deepEqual(world.lights,{fire:true,lamp:true,floorLamp:true})
 world.wave()
 world.tick(5.7,890,0)
 assert(world.props.mitten.every(m=>Math.abs(m.rotation.z)>.1))
 world.lights.lamp=false
 world.tick(6.7,890,0)
 assert(world.power.value.y<.001&&world.power.value.x===1&&world.power.value.z===1)
 world.lights.fire=false;world.lights.lamp=true;world.lights.floorLamp=false
 world.tick(7.7,890,0)
 assert(world.power.value.y>.999&&world.power.value.x<.001&&world.power.value.z<.001)
 world.tick(7.9,890,0)
 let now=7.9
 const settle=()=>{for(let i=0;i<8;i++)world.tick(now+=.09,890,0)}
 assert.equal(world.drawers.length,4)
 const rayAt=(x,y,z)=>{
  const from=new Vector3(x,1.775,2.198)
  return new Ray(from,new Vector3(x,y,z).sub(from).normalize())
 }
 for(const [i,d] of world.drawers.entries()){
  assert.equal(drawerHit(rayAt(centers[i],.4,3.4),world.drawers),'drawer'+i)
  assert(!d.open)
  d.open=true;settle()
  assert.equal(d.amount,1)
  assert(world.props[d.key].every(m=>m.position.z===d.dz))
  assert(world.drawers.every(o=>o===d||o.dz===0))
  assert.equal(drawerHit(rayAt(centers[i],.48,3.241),world.drawers),i?'drawer'+i:'envelope')
  assert.equal(drawerHit(rayAt(centers[i],.41,2.895),world.drawers),'drawer'+i)
  d.open=false;settle()
  assert.equal(d.amount,0)
  assert.notEqual(drawerHit(rayAt(centers[i],.48,3.241),world.drawers),'envelope')
 }
 assert(world.props.mitten.every(m=>m.rotation.z===0&&m.position.length()===0))
})
test('Picture frames are fully inside their wall bays',()=>{
 for(const {side,z} of wallArt){
  const span=side>0?[.2,1.96]:[-3.26,-1.532]
  assert(z-.72>span[0] && z+.72<span[1])
 }
})
test('An older backup is accepted and a second letter survives a sealed round trip',async()=>{
 const message='给你，抽屉里的一封信。',key=fresh()
 const next=validate({...draft,drawerLetter:message})
 assert.equal(validate(draft).drawerLetter,undefined)
 assert.throws(()=>validate({...draft,drawerLetter:[]}))
 const saved=validate(await decrypt(await encrypt(next,key),key))
 assert.equal(saved.drawerLetter,message)
 assert.equal(saved.letter,draft.letter)
})
test('Standalone build can open without external requests',()=>{
 const src=readFileSync('out/index.html','utf8')
 assert(src.includes('data:image/webp;base64,'))
 assert(!src.match(/@@\w+@@|<script [^>]*src=|<link [^>]*stylesheet/))
 assert(src.includes('我们的圣诞小屋'))
 assert(!src.includes('流畅画质'))
 assert(!src.includes('data:audio/'))
})
