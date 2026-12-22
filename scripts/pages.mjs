import fs from 'node:fs'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {createHash,randomBytes,createCipheriv} from 'node:crypto'
import {fresh,address} from '../client/seal.js'
const root='out/pages'
const read=path=>fs.readFileSync(path,'utf8')
const write=(name,body)=>fs.writeFileSync(root+'/'+name,body)
const file='.private/edition.json'
fs.mkdirSync('.private',{recursive:true,mode:0o700})
if(!fs.existsSync(file))fs.writeFileSync(file,JSON.stringify({editor:fresh(),key:fresh()}),{flag:'wx',mode:0o600})
const {editor,key}=JSON.parse(read(file))
const staging='out/pages-staging'
if(fs.existsSync(root))fs.renameSync(root,staging+'-'+Date.now())
fs.mkdirSync(root+'/media',{recursive:true})
function media(bytes,ext){
 const stamp=createHash('sha256').update(bytes).digest('hex').slice(0,20)
 const name='media/'+stamp+'.'+ext
 write(name,bytes)
 return '/'+name
}
function sealed(bytes){
 const iv=randomBytes(12)
 const enc=createCipheriv('aes-256-gcm',Buffer.from(key,'base64url'),iv)
 return media(Buffer.concat([iv,enc.update(bytes),enc.final(),enc.getAuthTag()]),'bin')
}
const mediaFiles={brush:'title.ttf',portrait:'portrait.webp',landscape:'cabin.webp',timber:'stained_pine.webp',walnut:'wood_table.webp',woven:'knitted_fleece.webp',stone:'brick_wall_08.webp',bark:'pine_bark.webp',velvet:'velour_velvet.webp',memories:'memories.webp',probe:'probe.webp',materials:'materials.webp',snow:'snow.webp'}
const urls={ao:''}
for(const [id,file] of Object.entries(mediaFiles))urls[id]=media(fs.readFileSync('assets/'+file),file.split('.').pop())
const link=src=>src.replace(/@@(\w+)@@/g,(_,k)=>{if(!Object.hasOwn(urls,k))throw Error(k);return urls[k]})
const options={bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline',charset:'utf8'}
const compile=async(file,opts={})=>(await build({...options,entryPoints:[file],...opts})).outputFiles[0].text
const client=link(await compile('client/app.js'))
const ao=fs.readFileSync('assets/ambient.bin')
const cfg={
 ao:media(ao,'bin'),compressed:media(gzipSync(ao,{level:8}),'bin'),
 publicJS:media(client,'js'),privateJS:sealed(client),
 offline:sealed(fs.readFileSync('out/index.html'))
}
const js=media(await compile('client/entry.js',{define:{__FILES__:JSON.stringify(cfg)}}),'js')
const css=media(link(read('client/style.css')),'css')
const html=link(read('client/index.html'))
 .replace('<style>/* STYLE */</style>',`<link rel="stylesheet" href="${css}">`)
 .replace('<script>\n/* SCRIPT */\n</script>',`<script src="${js}"></script>`)
write('index.html',html)
write('licenses.txt',read('LICENSE')+'\n'+read('assets/OFL.txt')+'\n'+read('node_modules/three/LICENSE')+'\n'+read('assets/CREDITS.md'))
write('_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex, nofollow, noarchive
  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; img-src 'self' data: blob:; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self' blob:; frame-ancestors 'none'
/media/*
  Cache-Control: public, max-age=31536000, immutable
/
  Cache-Control: no-cache
`)
write('_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
write('_worker.js',await compile('worker/pages.mjs',{format:'esm',define:{__EDITOR_HASH__:JSON.stringify(await address(editor))}}))
console.log('Pages site built. Web assets',fs.readdirSync(root+'/media').length,'compressed lighting',fs.statSync(root+cfg.compressed).size)
