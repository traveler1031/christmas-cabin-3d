import {start,img,points} from './walk.js'
import {icon} from './icons.js'
import {stories} from './library.js'
import {duration,words,since} from './anniversary.js'
import {music} from './audio.js'
import {fresh,address,encrypt,decrypt,validate} from './seal.js'
const $=q=>document.querySelector(q),by=id=>document.getElementById(id)
const modal=$('#modal'),paper=$('#paper'),notice=$('#notice')
const tucked='这里可以藏一封信。'
const blank={drawerLetter:tucked,to:'',from:'',letter:'在这里写下你的圣诞祝福。',photos:[],wish:'等一场雪',gift:'一杯热可可'}
const online=location.protocol.startsWith('http')
const web=globalThis.cabinEdition
const enclosed=JSON.parse($('#seed').textContent)
const received=!!enclosed||location.hash.startsWith('#gift=')||!!web?.demo
const offlineTemplate=!online&&!received?'<!doctype html>'+document.documentElement.outerHTML:null
let viewer=received,preview=false,draft=structuredClone(blank),room,db,credentials,mutedSnow=false,changed=false
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let toastTimer
function toast(msg,time=2700){
 clearTimeout(toastTimer)
 notice.textContent=msg
 if(typeof notice.showPopover==='function'){try{notice.showPopover()}catch{}}
 notice.classList.add('on')
 toastTimer=setTimeout(()=>{notice.classList.remove('on');setTimeout(()=>{if(!notice.classList.contains('on'))notice.hidePopover?.()},240)},time)
}
const btn=(label,id,k,cls='action')=>`<button id="${id}" class="${cls}">${k?icon(k):''}${label}</button>`
function panel(title,glyph,content,wide=false){
 modal.classList.toggle('wide',wide)
 paper.innerHTML=`<button class="close" id="dismiss" aria-label="关闭">${icon('close')}</button><div class="topper">${icon(glyph)}</div><h2 id="heading">${title}</h2>${content}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 by('dismiss').onclick=()=>modal.close()
}
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
function bind(id,fn){if(by(id))by(id).onclick=fn}
function fireworks(x=innerWidth/2,y=innerHeight/2,hearts=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<(hearts?10:32);i++){
  let star=document.createElement('i')
  star.textContent=hearts&&i%3===1?'♥':i%2?'✦':'✧'
  star.style.cssText=`left:${x}px;top:${y}px;--dx:${(Math.random()-.5)*415}px;--dy:-${50+Math.random()*306}px;--spin:${Math.random()*105-50}deg;animation-delay:${Math.random()*.28}s;font-size:${14+Math.random()*18}px`
  $('#burst').append(star);setTimeout(()=>star.remove(),2000)
 }
}
function openStore(){
 return new Promise((ok,fail)=>{
  let request=indexedDB.open('christmas-cabin-3d-v1',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('personal')
  request.onsuccess=()=>ok(request.result);request.onerror=fail
 })
}
function saved(){
 return new Promise((ok,fail)=>{
  let q=db.transaction('personal').objectStore('personal').get('draft')
  q.onsuccess=()=>ok(q.result);q.onerror=fail
 })
}
function persist(edit=true){
 if(edit)changed=true
 if(viewer)return
 return new Promise(resolve=>{
  try{
   const tx=db.transaction('personal','readwrite')
   tx.objectStore('personal').put({draft,credentials,changed},'draft')
   tx.oncomplete=()=>resolve(true)
   tx.onabort=()=>resolve(false)
  }catch{resolve(false)}
 }).then(ok=>{if(!ok)toast('浏览器未能保存，请在「分享小屋」中导出存档。',4600);return ok})
}
async function updatePhotos(){await room?.photos(draft.photos)}
function editPanel(title,key,fields,after){
 panel(title,key,`<form id="editForm">${fields.map(([k,label,len,rows])=>`<label>${label}${rows?`<textarea name="${k}" rows="${rows}" maxlength="${len}" required>${esc(draft[k])}</textarea>`:`<input name="${k}" maxlength="${len}" value="${esc(draft[k])}" placeholder="可以留空">`}</label>`).join('')}<div class="actions">${btn('保存','submit','save')}</div></form>`)
 $('#editForm').onsubmit=e=>{
  e.preventDefault();const fd=new FormData(e.target)
  for(let [k,,,rows] of fields)if(rows&&!String(fd.get(k)).trim()){toast('先写下一句话吧');return}
  for(let [k] of fields)draft[k]=String(fd.get(k)).trim()
  persist();after()
 }
}

function album(){
 let list=draft.photos
 panel('我们的照片墙','album',`<p class="small">${list.length?`${list.length} 张照片${viewer?'':' · 最多 12 张'}`:viewer?'把这个冬天，留在这一刻。':'选几张喜欢的合照，挂在壁炉和门边。'}</p><div class="gallery">${list.map((p,i)=>`<button class="polaroid" data-view="${i}"><img alt="第 ${i+1} 张照片" src="${p.src}"><span>${esc(p.caption||'♡')}</span></button>`).join('')}${!viewer&&list.length<12?`<button id="addpic" class="addpic">${icon('plus')}添加照片</button>`:''}</div>${viewer&&!list.length?'<p>窗边的小猫也在等我们的第一张合照。</p>':''}${viewer?'':'<p class="small">可多选，也可以把照片拖到这里。点击照片写下回忆。</p>'}`,true)
 paper.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>view(+el.dataset.view))
 bind('addpic',()=>$('#photos').click())
}
function view(i){
 const p=draft.photos[i]

 panel('我们的照片','album',`<img class="photo-view" alt="我们的照片 ${i+1}" src="${p.src}"><div class="photo-controls">${btn('','prevPhoto','prevPhoto','')}<span>${i+1} / ${draft.photos.length}</span>${btn('','nextPhoto','nextPhoto','')}</div>${viewer?`<p class="wrap">${esc(p.caption)}</p>`:`<label>这一刻的故事<input id="caption" maxlength="100" placeholder="那天，我们一起……" value="${esc(p.caption)}"></label>`}<div class="actions">${viewer?'':btn('取下照片','remove',null,'plain')}${btn('返回照片墙','goBack','album','ghost')}${viewer?'':btn('保存','saveCap','check')}</div>`,true)
 for(let [k,d] of [['prevPhoto',-1],['nextPhoto',1]]){
  by(k).setAttribute('aria-label',d<0?'前一张':'后一张')
  by(k).hidden=draft.photos.length<=1
  bind(k,()=>view((i+d+draft.photos.length)%draft.photos.length))
 }
 if(!viewer)by('caption').oninput=e=>{p.caption=e.target.value;persist()}
 bind('goBack',album)
 bind('saveCap',()=>{p.caption=$('#caption').value.trim();persist();album()})
 bind('remove',()=>{
  panel('取下这张照片？','album',`<p>只从小屋中移除，原照片仍在你的设备上。</p><div class="actions">${btn('取消','cancel',null,'ghost')}${btn('取下','removeNow')}</div>`)
  bind('cancel',()=>view(i))
  bind('removeNow',()=>{draft.photos.splice(i,1);persist();updatePhotos();album()})
 })
}
async function compress(f){
 if(!f.type.startsWith('image/')||f.type==='image/svg+xml')throw Error()
 let url=URL.createObjectURL(f)
 try{
  const el=await img(url),c=document.createElement('canvas')
  let fct=Math.min(1,1360/Math.max(el.width,el.height))
  c.width=Math.max(1,Math.round(el.width*fct));c.height=Math.max(1,Math.round(el.height*fct))
  let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(el,0,0,c.width,c.height)
  for(let q=.88;q>.28;q-=.12){
   let src=c.toDataURL('image/jpeg',q)
   if(src.length<555000)return {src,caption:''}
  }
  throw Error()
 }finally{URL.revokeObjectURL(url)}
}
let adding=false
async function addFiles(files){
 if(viewer||adding||!files.length)return
 adding=true
 const left=12-draft.photos.length
 let count=0,err=0
 try{
  for(let f of [...files].slice(0,left)){
   toast(`正在冲洗照片　${count+err+1} / ${Math.min(files.length,left)}`)
   try{draft.photos.push(await compress(f));count++}catch{err++}
  }
  if(count){persist();await updatePhotos()}
  album()
  toast(err?'有照片无法读取，请换用 JPG 或 PNG。':files.length>left?'照片墙最多可以挂 12 张。':`已挂上 ${count} 张照片`)
 }finally{adding=false}
}
$('#photos').onchange=e=>{const fs=[...e.target.files];e.target.value='';addFiles(fs)}
window.addEventListener('dragover',e=>e.preventDefault())
window.addEventListener('drop',e=>{e.preventDefault();if(!modal.open||$('#addpic'))addFiles([...e.dataTransfer.files])})
function letter(){
 panel('一封圣诞信','letter',`<div class="letter">${draft.to?esc(draft.to)+'\n\n':''}${esc(draft.letter)}${draft.from?`<div class="signature">${esc(draft.from)}</div>`:''}</div><div class="actions">${viewer?'':btn('修改信件','editLetter','edit','ghost')}${btn('收好信件','keep','heart')}</div>`)
 bind('keep',()=>{modal.close();fireworks(undefined,innerHeight*.77,true)})
 bind('editLetter',()=>editPanel('写一封圣诞信','letter',[['to','称呼',36],['letter','想说的话',1600,8],['from','署名',36]],letter))
}
function envelope(){
 panel('藏在抽屉里的信','letter',`<div class="letter tucked">${esc(draft.drawerLetter||tucked)}</div><div class="actions">${viewer?'':btn('修改这封信','editEnvelope','edit','ghost')}${btn('放回抽屉','shelveLetter','heart')}</div>`)
 bind('editEnvelope',()=>{
  draft.drawerLetter??=tucked
  editPanel('写给发现它的人','letter',[['drawerLetter','藏在第一格里的话',1600,8]],envelope)
 })
 bind('shelveLetter',()=>{modal.close();if(!room.flat)room.drawer(0);sound.chime([72,79])})
}
function drawers(){
 if(room.flat)return envelope()
 room.drawer(0,true)
 toast('第一格里，藏着一封信。',1750)
}
function tree(){
 panel('圣诞树下的心愿','tree',`<div class="voucher wrap">${icon('star')}${esc(draft.wish)}</div><div class="actions">${viewer?'':btn('写下心愿','editWish','edit','ghost')}${btn('点亮心愿','shine','star')}</div>`)
 bind('editWish',()=>editPanel('写下心愿','tree',[['wish','心愿卡',120,4]],tree))
 bind('shine',()=>{modal.close();room.light();sound.chime();let el=buttons[1].getBoundingClientRect();fireworks(el.width?el.left+el.width/2:innerWidth/2,el.width?el.bottom:innerHeight*.66);toast('愿你许下的心愿，都有回音。')})
}
function gift(){
 panel('树下的礼物','gift',`<button id="openBox" aria-label="拆开礼物" class="present"><b></b>${icon('heart')}</button><p>有一份礼物在等你拆开。</p><div class="actions">${viewer?'':btn('准备礼物','editGift','edit','ghost')}${btn('拆开礼物','unwrap','gift')}</div>`)
 const edit=()=>editPanel('准备一份礼物','gift',[['gift','写一张兑换券，或藏一句悄悄话',180,5]],gift)
 function reveal(){
  sound.chime([72,76,79,84,88])
  panel('圣诞快乐','heart',`<div class="voucher wrap">${icon('gift')}${esc(draft.gift)}</div><div class="actions">${viewer?'':btn('修改礼物','editGift','edit','ghost')}${btn('收下礼物','take','heart')}</div>`)
  bind('editGift',edit);bind('take',()=>{modal.close();fireworks(undefined,innerHeight*.64,true)})
 }
 bind('openBox',reveal);bind('unwrap',reveal);bind('editGift',edit)
}
const sound=music(({playing,current,fireOn,tunes})=>{
 const play=$('#play')
 play.innerHTML=icon(playing?'pause':'play');play.title=playing?'暂停音乐':'播放音乐'
 play.setAttribute('aria-label',play.title)
 $('#track').textContent=tunes[current][0]
 $('.player').classList.toggle('playing',playing)
},()=>toast('此浏览器无法播放声音，仍然可以探索小屋。'))
bind('play',()=>sound.play())
bind('next',()=>sound.play((sound.info().current+1)%sound.info().tunes.length))
bind('track',playlist);$('.disc').onclick=playlist
function playlist(){
 let {tunes,current,playing,fireOn}=sound.info()
 panel('圣诞音乐盒','music',tunes.map(([title,subtitle],i)=>`<button class="song" id="song${i}">${icon(playing&&current===i?'pause':'play')}<span>${title}</span>${subtitle}</button>`).join('')+`<div class="actions">${btn(fireOn?'关闭炉火声':'聆听炉火','fireSound','fire','ghost')}</div>`)
 tunes.forEach((_,i)=>bind('song'+i,()=>{sound.play(playing&&current===i?undefined:i);playlist()}))
 bind('fireSound',()=>{
  if(room&&!room.flat&&!room.lights.fire){room.toggle('fire');sound.fire(true)}
  else sound.fire()
  playlist()
 })
}
function snow(){
 mutedSnow=!mutedSnow
 room.snow(!mutedSnow)
 const el=by('snow')
 el.setAttribute('aria-pressed',String(!mutedSnow));el.title=mutedSnow?'开启飘雪':'关闭飘雪';el.setAttribute('aria-label',el.title)
 toast(mutedSnow?'雪停了。':'窗外又下雪了。')
}
function guide(){
 const names={album:'照片墙',letter:'圣诞信',drawers:room?.flat?'抽屉里的信':'打开抽屉',tree:'圣诞树',gift:'拆礼物',music:'音乐盒',anniversary:'相爱时光',library:'翻开一本书',cat:'摸摸雪球'}
 if(room&&!room.flat)Object.assign(names,{nook:'看纪念墙',sofa:room.seated?'从沙发起身':'坐上沙发',lamp:room.lights.lamp?'关台灯':'开台灯',floorLamp:room.lights.floorLamp?'关落地灯':'开落地灯',fire:room.lights.fire?'熄灭炉火':'点燃炉火',pickup:'拿起小物件'})
 const today=new Date(),christmas=new Date(today.getFullYear(),11,25)
 today.setHours(0,0,0,0)
 if(christmas<today)christmas.setFullYear(christmas.getFullYear()+1)
 let days=Math.round((christmas-today)/86400000)
 panel('小屋导览','guide',`<p>${days?`距离圣诞节还有 ${days} 天`:'今天是圣诞节，圣诞快乐！'}</p><div class="tiles">${Object.keys(names).map(k=>btn(names[k],'find-'+k,k,'')).join('')}</div>${room?.flat?'':`<p class="small" style="margin:20px auto 0">${matchMedia('(pointer:coarse)').matches?'左下摇杆移动，滑动转身，点地面走近。':'WASD 或方向键移动，拖动环顾，Q / E 转身。<br>点击地板走近，按 H 回到初始视角。'}<br>点杯子或点心拿起来看看，摸摸雪球，或向窗外的雪人打个招呼。</p><div class="actions">${btn(by('targets').hidden?'显示互动标记':'隐藏互动标记','hide-tags','eye','ghost')}</div>`}`)
 bind('hide-tags',()=>{by('targets').hidden=!by('targets').hidden;modal.close()})
 for(let k of Object.keys(names))bind('find-'+k,()=>{modal.close();act(k)})
}
let meowTimer,naps=0
function cat(x=innerWidth/2,y=innerHeight*.58){
 room?.pet?.()
 let el=$('#petNote');el.hidden=false
 el.textContent=['雪球说，喵，给你留了个暖和的位置。','嘘，雪球在梦里追雪花。','雪球今天的抱抱还没领呢。'][naps++%3]
 el.style.left=Math.max(123,Math.min(innerWidth-123,x))+'px';el.style.top=Math.max(110,y-Math.min(160,innerHeight*.17))+'px'
 clearTimeout(meowTimer);meowTimer=setTimeout(()=>el.hidden=true,2900)
 fireworks(x,y-30,true);sound.chime([79,84])
}
function fire(){
 const on=room.toggle('fire')
 if(on||sound.info().fireOn)sound.fire(on)
 toast(on?'炉火点着了。':'炉火熄灭了。')
}
function light(key,name){
 const on=room.toggle(key)
 sound.chime(on?[76,83]:[71,64]);toast(name+(on?'亮了。':'关上了。'),1400)
}
function sofa(){
 room.sit()
}
function pickup(){
 const items={red:'红杯热可可',green:'绿杯热可可',cookies:'星星饼干',cane:'拐杖糖'}
 panel('拿起来看看','pickup','<div class="tiles">'+Object.entries(items).map(([k,v])=>btn(v,'take-'+k,k==='cookies'?'star':k==='cane'?'gift':'pickup','')).join('')+'</div><p>也可以直接点桌上的小物件。</p>')
 for(let k of Object.keys(items))bind('take-'+k,()=>{modal.close();room.take(k)})
}
function nook(){
 if(!room||room.flat)return anniversary()
 room.nook();toast('点纪念牌看相爱时光，点沙发坐下。',2600)
}
function timeTick(){
 const d=duration(),text=words(d)
 if(by('ourTime').textContent!==text)by('ourTime').innerHTML=icon('heart')+text
 if(by('memoryDate')){
  by('memoryDate').textContent=text
  by('elapsed').textContent=d.remaining?'一起等这一天到来':`已经一起走过 ${d.days} 天 ${d.h} 时 ${d.m} 分 ${d.s} 秒`
 }
}
function anniversary(){
 panel('我们的相爱时光','heart',`<div class="kept"><small>${since}</small><strong id="memoryDate"></strong><span id="elapsed"></span></div><p class="small">按北京时间计算，牵手那天是第 1 天。</p><div class="actions">${room&&!room.flat?btn('去看纪念墙','seeNook','anniversary','ghost'):''}${btn('收好这一天','keepDay','heart')}</div>`)
 timeTick()
 bind('seeNook',()=>{modal.close();nook()})
 bind('keepDay',()=>{modal.close();fireworks(innerWidth/2,innerHeight*.58,true);sound.chime([76,79,83,88])})
}
bind('ourTime',nook);timeTick();setInterval(timeTick,1000)
function library(){
 panel('书架上的小故事','library',`<p>挑一本，翻到写给你的那一页。</p><div class="tiles">${stories.map(([title],i)=>btn(title,'read-'+i,i===1?'cat':'library','')).join('')}</div>`)
 stories.forEach((_,i)=>bind('read-'+i,()=>readStory(i)))
}
function readStory(i){
 const [title,line]=stories[i]
 panel(title,'library',`<div class="story">${line}</div><div class="actions">${btn('放回书架','shelve',null,'ghost')}${btn('再读一本','nextBook','library')}</div>`)
 bind('shelve',()=>modal.close());bind('nextBook',()=>readStory((i+1)%stories.length))
}
function snowman(){
 room.wave()
 sound.chime([74,78,81])
 toast('雪人托我带句话，冬天也要记得牵手。',2800)
}
const actions={drawers,envelope,snowman,library,tree,gift,snow,letter,album,cat,fire,music:playlist,nook,sofa,pickup,anniversary,lamp:()=>light('lamp','台灯'),floorLamp:()=>light('floorLamp','落地灯')}
function act(key,x,y){
 if(/^drawer[0-3]$/.test(key)){
  const i=Number(key.at(-1))
  if(room.drawer(i)&&i===0)toast('碰一下火漆印，拆开信封。',1900)
  return
 }
 actions[key](x,y)
}
const buttons=points.slice(0,5).map(([k],i)=>{
 let b=document.createElement('button')
 b.className='marker'+(k==='album'?' up':'')
 b.innerHTML=`<span class="tag">${icon(k)}${({tree:'圣诞树',album:'照片墙',letter:'圣诞信',gift:'拆礼物'})[k]}</span><span class="pin"></span>`
 b.hidden=true;b.onclick=()=>act(k)
 $('#targets').append(b);return b
})
const paperTag=document.createElement('button')
paperTag.className='marker'
paperTag.innerHTML='<span class="tag">'+icon('letter')+'拆开信封</span><span class="pin"></span>'
paperTag.hidden=true;paperTag.onclick=envelope
$('#targets').append(paperTag);buttons.push(paperTag)
for(let k of ['home','snow','expand','guide','next'])by(k).innerHTML=icon(k)
bind('quickAlbum',album);by('quickAlbum').innerHTML=icon('album');bind('guide',guide);bind('snow',()=>room&&snow())
if(!document.fullscreenEnabled)by('expand').hidden=true
bind('expand',async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}
})
document.addEventListener('fullscreenchange',()=>{
 const b=by('expand');b.innerHTML=icon(document.fullscreenElement?'restore':'expand')
 b.title=document.fullscreenElement?'退出全屏':'全屏';b.setAttribute('aria-label',b.title)
})
function header(){
 let el=$('#share');el.hidden=received
 el.innerHTML=preview?icon('edit')+'继续布置':icon('share')+'分享小屋'
 el.onclick=()=>{if(preview){viewer=preview=false;header();toast('回到了你的小屋')}else sharing()}
}
async function giveFile(){
 const b=by('offlineGift')
 b.disabled=true;b.textContent='正在整理礼物…'
 try{
  const html=offlineTemplate||await web.offline()
  const seed='<script id="seed" type="application/json">null</script>'
  if(!html.includes(seed))throw Error()
  const content=JSON.stringify(validate(draft)).replaceAll('<','\\u003c')
  const file=html.replace(seed,()=>seed.replace('null',()=>content))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([file],{type:'text/html;charset=utf-8'}))
  link.download='给你的圣诞小屋.html'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),45000)
  toast('离线礼物已备好，只发给你想送的人。')
 }catch{toast('暂时没能打包，请检查网络后重试。')}
 finally{b.disabled=false;b.textContent='下载离线礼物'}
}
function transfer(){
 let link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(validate(draft))],{type:'application/json'}))
 link.download='我们的圣诞小屋-布置存档.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
by('backup').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f||viewer)return
 try{
  if(f.size>7340032)throw Error()
  let restored=validate(JSON.parse(await f.text()))
  panel('导入小屋存档','save',`<p>用存档中的 ${restored.photos.length} 张照片、信件和礼物替换当前布置？</p><div class="actions">${btn('取消','cancel',null,'ghost')}${btn('确认导入','importNow')}</div>`)
  bind('cancel',sharing);bind('importNow',()=>{draft=restored;persist();updatePhotos();modal.close();toast('欢迎回家，布置已恢复。')})
 }catch{toast('存档格式不正确，请选择从小屋导出的 JSON 文件。')}
}
function sharing(){
 const published=credentials?.url
 panel('分享小屋','share',`<p>已挂上 ${draft.photos.length} 张照片，信和礼物都在小屋里。</p>
 <div class="actions">${btn('预览礼物','preview','eye','ghost')}${online?btn(published?'更新礼物':'生成专属链接','publish','share'):btn('导出存档','export','save')}</div>
 ${online?`<p class="small" style="margin-top:18px">照片和文字会先在此设备加密。拿到完整链接的人都能查看，请只发给信任的人。</p>
 ${published?`<label>专属链接<input id="address" readonly value="${esc(published)}"></label>${changed?'<p class="small">有新布置，点击「更新礼物」后原链接才会同步。</p>':''}<div class="actions">${btn('复制链接','copy','share','ghost')}${btn('撤销链接','revoke',null,'plain')}</div>`:''}`:`<p class="small" style="margin-top:18px">现在是本地版。导出存档可以保留照片和文字，等小屋上线后导入，即可生成专属链接。</p>`}
 <div>${offlineTemplate||web?.offline?btn('下载离线礼物','offlineGift',null,'plain'):''}${online?btn('导出存档','export',null,'plain'):''}${btn('导入存档','import',null,'plain')}</div><p class="small">草稿只保存在当前浏览器。离线礼物和存档含照片、信件原文，请妥善保管。</p>`)
 bind('preview',()=>{viewer=preview=true;header();modal.close();room?.reset();toast('正在预览对方看到的小屋。')})
 bind('offlineGift',giveFile);bind('export',transfer);bind('import',()=>by('backup').click())
 bind('copy',async()=>{
  try{await navigator.clipboard.writeText(published);toast('已复制完整链接')}catch{by('address').select();toast('已选中链接，请手动复制')}
 })
 bind('publish',publish)
 bind('revoke',()=>{
  panel('撤销专属链接？','share',`<p>这会删除服务器上的加密副本，旧链接将无法再打开。你的本地布置会保留。</p><div class="actions">${btn('取消','cancel',null,'ghost')}${btn('撤销链接','removeNow')}</div>`)
  bind('cancel',sharing);bind('removeNow',async()=>{
   try{
    const id=await address(credentials.token)
    const res=await fetch('/api/gifts/'+id,{method:'DELETE',headers:{'x-cabin-owner':credentials.token,...web?.auth}})
    if(!res.ok)throw Error()
    credentials=null;await persist();sharing();toast('旧链接已撤销。')
   }catch{toast('撤销失败，原链接可能仍然有效。')}
  })
 })
}
let uploading=false
async function publish(){
 if(!online||viewer||uploading||adding)return
 const b=by('publish');b.disabled=true;b.textContent='正在打包…';uploading=true
 try{
  credentials??={token:fresh(),secret:fresh()}
  if(!await persist(false))throw Error()
  const {token,secret}=credentials,id=await address(token),savedCopy=JSON.stringify(draft)
  const body=await encrypt({...validate(draft),...(web?{edition:web.key}:{})},secret)
  const res=await fetch('/api/gifts/'+id,{method:'PUT',headers:{'Content-Type':'application/octet-stream','x-cabin-owner':token,...web?.auth},body})
  if(!res.ok)throw Error()
  credentials.url=location.origin+'/#gift='+id+'.'+secret
  changed=JSON.stringify(draft)!==savedCopy
  await persist(false);sharing();toast('专属链接已准备好。')
 }catch{toast('生成失败，请确认网站已上线，且浏览器允许保存数据。',4200);b.disabled=false;b.textContent='重试'}
 finally{uploading=false}
}
async function openGift(){
 const m=location.hash.match(/^#gift=([\w-]{43})\.([\w-]{43})$/)
 if(!m||!online)throw Error()
 const res=await fetch('/api/gifts/'+m[1],{cache:'no-store'})
 if(!res.ok)throw Error()
 draft=validate(await decrypt(new Uint8Array(await res.arrayBuffer()),m[2]))
}
window.addEventListener('hashchange',()=>location.reload())
async function restoreEdition(){
 const {token,secret}=web.owner,id=await address(token)
 const res=await fetch('/api/gifts/'+id,{cache:'no-store'})
 if(res.status===404){
  if(credentials?.token===token){credentials=null;await persist(false)}
  return
 }
 if(!res.ok)throw Error()
 const original=await decrypt(new Uint8Array(await res.arrayBuffer()),secret)
 if(original.edition!==web.key)throw Error()
 draft=validate(original)
 credentials={token,secret,url:location.origin+'/#gift='+id+'.'+secret}
 changed=false
 await persist(false)
}
async function init(){
 header()
 const config={buttons,act,openPrint:view,onMove:sound.adjust,source:{probe:'@@probe@@',materials:'@@materials@@',timber:'@@timber@@',walnut:'@@walnut@@',woven:'@@woven@@',stone:'@@stone@@',bark:'@@bark@@',velvet:'@@velvet@@',memories:'@@memories@@',snow:'@@snow@@',ao:'@@ao@@'}}
 const gettingRoom=start(config)
 let failure=false
 if(received){
  try{
   if(enclosed)draft=validate(enclosed)
   else if(web?.gift)draft=validate(web.gift)
   else if(!web?.demo)await openGift()
  }catch{failure=true}
 }else{
  try{
   db=await openStore()
   const old=await saved()
   if(old){draft=validate(old.draft);changed=old.changed;credentials=old.credentials}
   if(web?.owner&&(!old||(!changed&&credentials?.token===web.owner.token))){
    try{await restoreEdition()}catch{toast('暂时无法同步已发布的礼物，请检查网络后刷新。',5200)}
   }
  }catch{toast('当前环境无法读取草稿，请记得导出存档。')}
 }
 room=await gettingRoom
 by('waiting').hidden=true
 if(draft.photos.length)await updatePhotos()
 if(room.flat){by('snow').hidden=true;toast('此浏览器未开启 WebGL 2，已切换为静态模式。',5000)}
 if(failure){
  panel('暂时没能打开礼物','heart',`<p>请检查网络和链接是否完整，或确认链接是否已撤销。</p>${btn('再试一次','retry')}`)
  bind('retry',()=>location.reload())
 }
}
init().catch(e=>{by('waiting').hidden=true;console.error(e);panel('小屋未能载入','home','<p>请用新版 Chrome、Safari 或 Edge 打开，确认已开启硬件加速。</p>'+btn('重新载入','retry'));bind('retry',()=>location.reload())})
