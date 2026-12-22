import {address} from '../client/seal.js'
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; img-src 'self' data: blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; media-src 'self' data: blob:; frame-ancestors 'self'"}
export async function handle(req,env,html){
 const {pathname,origin}=new URL(req.url)
 const reply=(status,data=null,mime='application/octet-stream')=>new Response(data,{status,headers:{...headers,'Content-Type':mime}})
 if(pathname==='/'||pathname==='/index.html')return reply(200,await html(),'text/html;charset=utf-8')
 const result=pathname.match(/^\/api\/gifts\/([\w-]{43})$/)
 if(!result)return reply(404)
 const id=result[1],path='winter/'+id
 if(req.method==='GET'){
  const gift=await env.BUCKET.get(path)
  return gift?reply(200,gift.body):reply(404)
 }
 if(req.method!=='PUT'&&req.method!=='DELETE')return reply(405)
 // A write capability only authorizes its own independent namespace. The viewer only knows the digest.
 const token=req.headers.get('x-cabin-owner')||''
 if(!/^[\w-]{43}$/.test(token)||await address(token)!==id||req.headers.get('Origin')!==origin)return reply(403)
 if(req.method==='DELETE'){await env.BUCKET.delete(path);return reply(204)}
 const limit=7*1024*1024
 const length=Number(req.headers.get('content-length'))
 if(req.headers.get('Content-Type')!=='application/octet-stream'||length<50||length>limit)return reply(413)
 const bytes=await req.arrayBuffer()
 if(bytes.byteLength!==length||bytes.byteLength>limit)return reply(413)
 await env.BUCKET.put(path,bytes,{httpMetadata:{contentType:'application/octet-stream'}})
 return reply(204)
}
