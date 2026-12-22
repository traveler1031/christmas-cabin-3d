const keyPattern=/^[\w-]{43}$/
export const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
export const fresh=()=>encode(crypto.getRandomValues(new Uint8Array(32)))
export async function address(token){
 return encode(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))
}
export async function encrypt(draft,secret){
 const key=await crypto.subtle.importKey('raw',decode(secret),'AES-GCM',false,['encrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(draft)))
 let cipher=new Uint8Array(data.byteLength+12);cipher.set(iv);cipher.set(new Uint8Array(data),12)
 return cipher
}
export async function decrypt(bytes,secret){
 if(!keyPattern.test(secret)||bytes.length>1024*1024*7)throw Error()
 const key=await crypto.subtle.importKey('raw',decode(secret),'AES-GCM',false,['decrypt'])
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
 return JSON.parse(new TextDecoder().decode(data))
}
export function validate(draft){
 if(!draft||!Array.isArray(draft.photos)||draft.photos.length>12||draft.photos.some(p=>typeof p.src!=='string'||p.src.length>1000000||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(p.src)||typeof p.caption!=='string'||p.caption.length>100))throw Error()
 for(let [k,n] of [['letter',1600],['wish',120],['gift',180],['to',36],['from',36]])if(typeof draft[k]!=='string'||draft[k].length>n)throw Error()
 if(draft.drawerLetter!==undefined&&(typeof draft.drawerLetter!=='string'||draft.drawerLetter.length>1600))throw Error()
 if(JSON.stringify(draft).length>6950000)throw Error()
 return {...(draft.drawerLetter!==undefined?{drawerLetter:draft.drawerLetter}:{}),letter:draft.letter,wish:draft.wish,gift:draft.gift,to:draft.to,from:draft.from,photos:draft.photos.map(p=>({caption:p.caption,src:p.src}))}
}
