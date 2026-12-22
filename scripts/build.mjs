import fs from 'node:fs'
import {build} from 'esbuild'
const read=name=>fs.readFileSync(name,'utf8')
const asset=(name,contentType='image/webp')=>(contentType?'data:'+contentType+';base64,':'')+fs.readFileSync('assets/'+name).toString('base64')
const data={
 probe:asset('probe.webp'),brush:asset('title.ttf','font/ttf'),portrait:asset('portrait.webp'),landscape:asset('cabin.webp'),
 timber:asset('stained_pine.webp'),walnut:asset('wood_table.webp'),woven:asset('knitted_fleece.webp'),stone:asset('brick_wall_08.webp'),bark:asset('pine_bark.webp'),velvet:asset('velour_velvet.webp'),memories:asset('memories.webp'),
 materials:asset('materials.webp'),snow:asset('snow.webp'),ao:asset('ambient.bin','')
}
const options={bundle:true,write:false,legalComments:'inline',target:'es2020',minify:true}
const js=(await build({...options,entryPoints:['client/app.js']})).outputFiles[0].text
const contents=read('client/index.html').replace('/* STYLE */',()=>read('client/style.css')).replace('/* SCRIPT */',()=>js.replace(/<\/script/gi,'<\\/script'))
  .replace(/@@(\w+)@@/g,(_,k)=>data[k]).replace('</html>',()=>`<!-- ${read("LICENSE")}\nFont license\n${read('assets/OFL.txt').replaceAll('--','—')}\nThree.js\n${read('node_modules/three/LICENSE')} -->\n</html>`)
fs.mkdirSync('out',{recursive:true})
fs.writeFileSync('out/index.html',contents)
console.log('Standalone cabin built:',contents.length,'characters')
