import {texture} from './builders.js'
export function prints(slots,images,pictures,canvas){
 for(let i=0;i<slots.length;i++){
  let obj=slots[i],img=pictures[i],w=img?768:416,h=Math.round(w*.976)
  const c=canvas(w,h),ctx=c.getContext('2d')
  if(img){
   const s=Math.max(w/img.width,h/img.height),pw=img.width*s,ph=img.height*s
   ctx.drawImage(img,(w-pw)/2,(h-ph)/2,pw,ph)
  }else if(i<9&&i!==7){
   const tile=images.memories.width/3
   ctx.drawImage(images.memories,tile*(i%3)+5,Math.floor(i/3)*tile+5,tile-10,tile-10,0,0,w,h)
  }else{
   ctx.drawImage(images.snow,...[[110,445,415,410],[967,300,423,412],[720,430,365,360]][i===7?0:i-9],0,0,w,h)
  }
  const falloff=ctx.createLinearGradient(0,0,0,h)
  falloff.addColorStop(0,'#ffc76418');falloff.addColorStop(.62,'#28120b12');falloff.addColorStop(1,'#260e041c')
  ctx.fillStyle=falloff;ctx.fillRect(0,0,w,h)
  obj.material.map?.dispose()
  obj.material.map=texture(c);obj.material.needsUpdate=true
 }
}
