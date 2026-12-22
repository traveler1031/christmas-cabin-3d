import {handle} from './service.mjs'
import {address} from '../client/seal.js'
export default {async fetch(req,env){
 const {pathname}=new URL(req.url)
 if(!pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
 if(req.method!=='GET'){
  const token=req.headers.get('x-cabin-editor')||''
  if(!/^[a-zA-Z0-9_-]{43}$/.test(token)||await address(token)!==__EDITOR_HASH__)return new Response(null,{status:403})
 }
 // Namespace is private. Each URL exposes only an opaque ciphertext, never a write capability.
 const kv=env.BUCKET
 return handle(req,{BUCKET:{
  async get(id){const body=await kv.get(id,'arrayBuffer');return body?{body}:null},
  put:(id,bytes)=>kv.put(id,bytes),
  delete:id=>kv.delete(id)
 }},()=>null)
}}
