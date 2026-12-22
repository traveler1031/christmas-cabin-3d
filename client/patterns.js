// Transparent branch cutouts are laid across curved, intersecting boughs.
export function sprig(canvas,icy=false){
 const c=canvas(1024,1024),ctx=c.getContext('2d');ctx.scale(2,2)
 let k=icy?32:128
 const rnd=()=>{k=k*16807%2147483647;return k/2147483647}
 ctx.lineCap='round'
 function foliage(x,y,x1,y1,l){
  let a=Math.atan2(y1-y,x1-x),d=Math.hypot(x1-x,y1-y)
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  ctx.strokeStyle=icy?'#6989af':'#554432'
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(d,0);ctx.stroke()
  for(let j=0;j<2;j++)for(let i=0;i<Math.ceil(d*.42);i++){
   let s=i%2?1:-1,u=rnd(),t=d*u
   let length=l*(.58+.6*rnd())*(1.-u*.34)
   let theta=s*(.16+rnd()*.81+.21*Math.sin(u*3.15))
   let br=(.33+.67*u)*.31+rnd()*.54+j*.23
   let hue=98+42*rnd()
   let shade=icy?`hsl(${212+rnd()*9},54%,${38+br*46}%)`:`hsl(${hue},${18+rnd()*19}%,${6+br*31}%)`
   ctx.beginPath();ctx.moveTo(t,0)
   ctx.quadraticCurveTo(t+length*.48,length*Math.sin(theta)*.73,t+Math.cos(theta)*length,length*Math.sin(theta))
   ctx.strokeStyle=shade;ctx.lineWidth=.74+rnd()*1.43;ctx.stroke()
  }
  ctx.restore()
 }
 ctx.strokeStyle=icy?'#59709a':'#33291c';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(258,511);ctx.lineTo(244,66);ctx.stroke()
 for(let i=0;i<14;i++){
  let t=i/14,s=i%2===1?-1:1,y=463-347*t
  let d=(1.15-t*.72)*(.86+.33*rnd())
  foliage(256,y,256+s*(115+40*rnd())*d,y-(110+77*rnd())*d,47-17*t)
 }
 foliage(251,344,250,48,48)
 return c
}
export function decor(canvas,design){
 const c=canvas(512,512),g=c.getContext('2d')
 g.fillStyle=design==='fur'?'#ecece8':'#ffffff';g.fillRect(0,0,512,512)
 let seed=321
 function rnd(){seed=seed*48271%2147483647;return seed/2147483647}
 if(design==='fur'){
  for(let i=0;i<21000;i++){
   let x=rnd()*512,y=rnd()*512,v=18*Math.sin((x+y*.13)*.065)+8*rnd()
   g.lineWidth=rnd()*1.8+.5;g.strokeStyle=rnd()>.5?'#a49a9355':'#ffffffbb'
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+v,y+12,x+v*.52,y+26+rnd()*26);g.stroke()
  }
 }else if(design==='paper'){
  for(let i=0;i<22000;i++){
   g.fillStyle=rnd()>.5?'#80634328':'#95604814'
   g.fillRect(rnd()*512,rnd()*512,rnd()*6,rnd()*3)
  }
 }else{
  g.lineCap='round'
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.save();g.translate(64+i*128,64+j*128);g.rotate(.22+(i+j)*.9)
   g.strokeStyle='#474849';g.lineWidth=6
   for(let k=0;k<6;k++){
    g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-41)
    g.moveTo(-11,-31);g.lineTo(0,-19);g.lineTo(11,-31);g.stroke()
   }
   g.restore();g.fillStyle='#a2a188';g.beginPath();g.arc(i*128,j*128,6,0,Math.PI*2);g.fill()
  }
 }
 return c
}
