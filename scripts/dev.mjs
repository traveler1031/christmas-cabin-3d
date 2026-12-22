import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {handle} from '../worker/service.mjs'
const data=new Map()
const bucket={async get(k){const v=data.get(k);return v?{body:v}:null},async put(k,v){data.set(k,v)},async delete(k){data.delete(k)}}
const port=Number(process.argv.includes('--port')&&process.argv[process.argv.indexOf('--port')+1]||process.env.PORT||4173)
createServer(async(req,res)=>{
  try{
    let url=new URL(req.url,'http://'+req.headers.host)
    const chunks=[]
    for await(const chunk of req)chunks.push(chunk)
    const r=new Request(url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined})
    let result
    if (url.pathname==='/qa-phone')result=new Response('<body style="background:#333"><iframe width="393" height="852" src="/"></iframe><iframe width="768" height="900" src="/"></iframe>',{headers:{'content-type':'text/html'}})
    else result=await handle(r,{BUCKET:bucket},()=>readFile('out/index.html','utf8'))
    res.writeHead(result.status,Object.fromEntries(result.headers))
    res.end(Buffer.from(await result.arrayBuffer()))
  }catch(e){console.error(e.message);res.writeHead(500);res.end('Error')}
}).listen(port,'127.0.0.1',()=>console.log('Cabin dev server on '+port))
