import {cabin} from '../client/room.js'
import {writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('out',{recursive:true})
let offset=0,ps=[],ns=[],faces=[],colors=[],emission=[]
cabin({collect(batches,lights){
 writeFileSync('out/lights.json',JSON.stringify(lights))
 for(const [name,{pos,nor,index,c,em}] of Object.entries(batches)){
  colors.push(new Float32Array(c));emission.push(new Float32Array(em));ps.push(new Float32Array(pos));ns.push(new Float32Array(nor))
  if(!['sprig','frost','sky'].includes(name))faces.push(new Int32Array(index.map(i=>i+offset)));offset+=pos.length/3
 }
 for(let [name,arr] of Object.entries({ps,ns,faces,colors,emission}))writeFileSync('out/'+name,Buffer.concat(arr.map(a=>Buffer.from(a.buffer))))
}})
