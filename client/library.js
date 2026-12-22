import * as T from 'three'
import {PI,texture,tau} from './builders.js'
const {sin,cos}=Math
export const stories=[
 ['北风来信','窗玻璃上开出一片冰花。北风又寄来一张没有邮票的明信片。'],
 ['猫的脚印','雪地里一串梅花脚印，绕过松树，停在了厨房门口。'],
 ['树梢的星','小松鼠第一次爬到树顶，发现星星是用金纸折的。'],
 ['末班雪橇','铃铛响过山谷，最后一辆雪橇带着满车松枝回家了。'],
 ['初雪','早晨推开门，院子里所有的石头都戴上了白帽子。'],
 ['热可可','两勺可可，一杯热牛奶，再让棉花糖在上面漂一会儿。']
]
const names=[...stories.map(v=>v[0]),'小王子','冬日来信','飞鸟集','小森林','夜航西飞','瓦尔登湖','仲夏夜之梦','长夜星光','窗边小记','小猫日记','浮生六记','冬日诗集','月亮与六便士','山茶花','傲慢与偏见','胡桃夹子','山间小屋','银河铁道之夜','茶花女','海底两万里','彼得潘','雪国','远方','北欧童话','冬夜旅人','枕边故事']
const colors=[0x6e1c22,0x194133,0x284563,0x88462e,0x874341,0x3f2527,0x59422f,0x425649,0x2d5356,0x463649,0x8d5829,0x4e6849]
export function bindings(canvas){
 const c=canvas(1536,2048),g=c.getContext('2d')
 let seed=456;function rand(){return (seed=seed*16807%2147483647)/2147483647}
 const gold='#ffda89'
 for(let i=0;i<names.length;i++){
  g.save();g.translate((i%8)*192,Math.floor(i/8)*512)
  const ink='#'+colors[i%colors.length].toString(16)
  g.fillStyle=ink;g.fillRect(0,0,192,512)
  for(let k=0;k<3100;k++){
   g.fillStyle=rand()>.39?'#ffeabd18':'#110c0b24';g.fillRect(rand()*190,rand()*510,rand()*4,rand()*3)
  }
  for(let y of [29,39,90,411,468,479]){
   g.fillStyle='#100704a1';g.fillRect(0,y+3,192,4);g.fillStyle=gold;g.fillRect(0,y,192,y===39?4:2)
  }
  g.strokeStyle=gold;g.lineWidth=2
  if(i%3!==0){g.strokeRect(24,109,144,283);g.strokeRect(30,115,132,271)}
  g.fillStyle=gold;g.font='bold 27px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText(['I','II','III','IV','V','VI','VII','VIII'][i%8],96,66)
  const letters=names[i],step=Math.min(60,247/letters.length)
  g.font=`bold ${step*.915}px "Noto Serif CJK SC","Songti SC","SimSun",serif`
  for(let k=0;k<letters.length;k++)g.fillText(letters[k],96,249+(k-(letters.length-1)/2)*step)
  g.beginPath()
  for(let j=0;j<12;j++){
   const t=tau*j/12
   g[j?'lineTo':'moveTo'](96+sin(t)*(j%2?6:21),441+cos(t)*(j%2?5:18))
  }
  g.fill()
  const fade=g.createLinearGradient(0,0,192,0)
  for(let [t,k] of [[0,'#090508aa'],[.1,'#0903082c'],[.24,'#ffd29129'],[.5,'#ffffff04'],[.89,'#22040435'],[1,'#170500b8']])fade.addColorStop(t,k)
  g.fillStyle=fade;g.fillRect(0,0,192,512)
  g.restore()
 }
 return texture(c)
}
export function library(a,x,z){
 const {box,cyl,stick,shadow,mesh,light,candle}=a
 const s=Math.sign(x),walnut=0x9c633c,metal=0xc8924b
 let seed=x<0?329:808
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 box(x+.237*s,1.521,z,.115,2.94,2.119,0x754122,'wood')
 for(let k of [-1,1]){
  box(x,1.53,z+k,.599,3.02,.13,walnut,'wood')
  for(let j=-1;j<=1;j++)cyl(x-.31*s,1.523,z+k+j*.034,.016,.016,2.91,0xc4854c,undefined,'table',10)
 }
 shadow(x,0,z,1.24,2,.77)
 box(x,3.086,z,.69,.127,2.26,0xc18a5c,'table')
 box(x,3.021,z,.732,.038,2.28,metal,'brass')
 for(let i=0;i<6;i++){
  const y=.159+.565*i,bottom=y+.054
  box(x,y,z,.62,.104,2.155,0xc69267,'wood')
  box(x-.314*s,y+.023,z,.011,.008,2.153,metal,'brass')
  if(i===5)continue
  if(i===3){
   for(let j=-1;j<=1;j++)candle(x-.084*s,bottom,z+.16*j,.164+.086*(j+1))
   light(x-.61*s,y+.348,z,.27,1,.58,.24,.37)
  }
  const stacked=i==1||i===4
  if(stacked){
   for(let j=0;j<4;j++){
    let zz=z-.677+.023*sin(j*3.8),yy=bottom+.045+j*.09,rot=[0,.023*cos(j*2.4),0],tint=colors[(i*7+j)%12]
    box(x-.038*s,yy,zz,.357,.068,.42,0xf2daa0,'paper',rot)
    for(let k of [-1,1])box(x-.05*s,yy+k*.039,zz,.403,.01,.456,tint,'linen',rot)
    box(x-.238*s,yy,zz,.025,.089,.454,tint,'linen',rot)
    for(let k of [-1,1])box(x-.253*s,yy,zz+k*.169,.006,.076,.011,metal,'brass')
   }
  }
  let start=stacked?-.418:-.911,j=0
  while(start<.866){
   let w=.077+.062*rand(),id=(j*7+i*15+(s==1?5:11))%32
   if(i===2&&j<6)id=j
   if(i===3&&start+w>-.334&&start<.336)start=.35
   if(start+w>.925)break
   let zz=z+start+w*.5,h=.308+rand()*.132,yy=bottom+h/2,d=.314+.071*rand(),xf=x-s*(.224+rand()*.057),mid=xf+s*(d/2)
   const tint=colors[id%12]
   box(mid,yy,zz,d-.024,h-.024,w-.015,0xead7ad,'paper')
   for(let side of [-1,1])box(mid,yy,zz+side*(w*.5-.004),d,h,.008,tint,'linen')
   const cover=new T.PlaneGeometry(w,h,6,2),p=cover.attributes.position
   for(let k=0;k<p.count;k++)p.setZ(k,.013*(1-(p.getX(k)*2/w)**2))
   cover.computeVertexNormals()
   mesh(cover,xf,yy,zz,0xffffff,'book',[0,-s*PI/2,0],undefined,[(id%8)/8+.001,1-(1+Math.floor(id/8))/4+.001,.123,.248],.49)
   for(let height of [.073,.918]){
    const u=bottom+height*h
    stick([xf-.009*s,u,zz-w*.47],[xf-.009*s,u,zz+w*.47],.0049,metal,.0049,6,'brass')
   }
   if(j%4===0){
    for(let t of [-1,0,1])box(mid,yy+h/2-.010,zz+t*w*.2,d*.91,.002,.0019,0xc8ad75)
    box(xf+.067*s,bottom+h-.011,zz,.08,.005,.018,0xaa3231,'satin')
   }
   start+=w+.006;j++
  }
 }
 light(x-s*1.16,2.36,z,.864,1,.661,.343,.98)
}
