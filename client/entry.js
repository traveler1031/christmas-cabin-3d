import {decrypt} from './seal.js'
const config=__FILES__
const message=document.getElementById('waiting')
const keyPart='[a-zA-Z0-9_-]{43}'
async function read(path,privateData=false){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const options={cache:privateData?'no-store':'default'}
   if(AbortSignal.timeout)options.signal=AbortSignal.timeout(45000)
   const r=await fetch(path,options)
   if(r.status===404&&privateData)throw new Error('revoked')
   if(!r.ok)throw new Error('http')
   return new Uint8Array(await r.arrayBuffer())
  }catch(e){
   if(attempt===2||e.message==='revoked')throw e
   await new Promise(r=>setTimeout(r,550*(attempt+1)))
  }
 }
}
async function unpack(data){
 return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
async function boot(){
 const edit=location.hash.match(/^#edit=([\w-]{43})\.([\w-]{43})(?:\.([\w-]{43})\.([\w-]{43}))?$/)
 const view=location.hash.match(new RegExp('^#gift=('+keyPart+')\\.('+keyPart+')$'))
 if(!edit&&!view&&/^#(gift|edit)/.test(location.hash))throw new Error('incomplete')
 const demo=!edit&&!view
 let light
 const state={demo,light:()=>light??=('DecompressionStream'in globalThis?read(config.compressed).then(unpack).catch(()=>read(config.ao)):read(config.ao))}
 if(!demo){
  message.textContent='正在打开小屋…'
  if(view){
   state.gift=await decrypt(await read('/api/gifts/'+view[1],true),view[2])
   state.key=state.gift.edition
  }else{
   state.auth={'x-cabin-editor':edit[1]}
   state.key=edit[2]
   if(edit[3])state.owner={token:edit[3],secret:edit[4]}
  }
  const cryptoKey=await crypto.subtle.importKey('raw',Uint8Array.from(atob(state.key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt'])
  async function open(path){
   const data=await read(path)
   return crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},cryptoKey,data.subarray(12))
  }
  if(edit)state.offline=async()=>new TextDecoder().decode(await open(config.offline))
  state.script=URL.createObjectURL(new Blob([await open(config.privateJS)],{type:'text/javascript'}))
 }
 globalThis.cabinEdition=state
 const script=document.createElement('script')
 script.src=state.script||config.publicJS
 script.onerror=()=>failure(new Error('script'))
 if(state.script)script.onload=()=>URL.revokeObjectURL(state.script)
 document.body.append(script)
}
function failure(err){
 message.style.cssText='text-align:center;align-content:center;gap:1em;padding:2rem'
 message.textContent=err.message==='revoked'?'这份礼物已撤销，或暂时还没送达。':'暂时没能打开小屋，请检查网络和链接是否完整。'
 const b=document.createElement('button')
 b.textContent='再试一次';b.className='cream';b.onclick=()=>location.reload()
 message.append(b)
}
boot().catch(failure)
