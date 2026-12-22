// Public-domain carols, arranged here for a small synthesized music box.
const tunes=[
 ['Silent Night','平安夜',.39,'g3a1g2e6g3a1g2e6D4D2b6C4C2g6a4a2C3b1a2g3a1g2e6a4a2C3b1a2g3a1g2e6D4D2F3D1b2C6E6C2g2e2g3f1d2c6-6','ccgccgccfcccfcccgccgc-'],
 ['Jingle Bells','铃儿响叮当',.32,'e2e2e4e2e2e4e2g2c3d1e8f2f2f3f1f2e2e2e1e1e2d2d2e2d4g4e2e2e4e2e2e4e2g2c3d1e8f2f2f2f2f2e2e2e1e1g2g2f2d2c8-8','ccccffggccccffgcc',8],
 ['O Christmas Tree','圣诞树',.44,'g2C3C1C4D2E2E4E3D1E2F2b2D2C4g2C3C1C4D2E2E4E3D1E2F2b2D2C4G2G2E2A3G1G4F2F2D2G3F1F4E2g2C3C1C4D2E2E4E3D1E2F2b2D2C6-6','ccccggccccggccffggccccggc']
]
const midi={c:60,d:62,e:64,f:65,g:67,a:69,b:71,C:72,D:74,E:76,F:77,G:79,A:81}
export function music(onUpdate,unavailable=()=>{}){
 function play(i){
  const pause=i===undefined&&playing
  clearTimeout(repeat)
  if(notes){notes.disconnect();notes=ctx.createGain();notes.connect(bus)}
  playing=false
  if(pause){update();return}
  current=i??current
  if(!init()){update();return unavailable()}
  playing=true;schedule();update()
 }
 let ctx,bus,notes,air,noise,fireOn=false,current=0,playing=false,distance=6,repeat,crackle
 function init(){
  if(!ctx){
   try{ctx=new (window.AudioContext||window.webkitAudioContext)()}
   catch{return false}
   bus=ctx.createGain();bus.gain.value=.58;bus.connect(ctx.destination)
   notes=ctx.createGain();notes.connect(bus)
   const delay=ctx.createDelay();delay.delayTime.value=.28
   const echo=ctx.createGain();echo.gain.value=.18;notes.connect(delay);delay.connect(echo);echo.connect(bus);echo.connect(delay)
   air=ctx.createGain();air.gain.value=0;air.connect(bus)
   const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0)
   let x=0
   for(let i=0;i<data.length;i++){x=.974*x+.025*(Math.random()-.5);data[i]=x}
   noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.connect(air);noise.start()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  return true
 }
 function note(out,n,start,len,volume){
  let f=440*2**((n-69)/12)
  for(let [k,v] of [[1,1],[2.008,.19],[3.012,.075]]){
   let osc=ctx.createOscillator(),env=ctx.createGain()
   osc.frequency.value=f*k;env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(volume*v,start+.013)
   env.gain.exponentialRampToValueAtTime(.00008,start+len/k+.12)
   osc.connect(env);env.connect(out);osc.start(start);osc.stop(start+len/k+.17)
  }
 }
 function schedule(){
  let [,,tempo,score,bass,beat=6]=tunes[current]
  let t=ctx.currentTime+.05,units=0
  for(let [,p,d] of score.matchAll(/([a-gA-G-])(\d)/g)){
   if(midi[p])note(notes,midi[p]+12,t+units*tempo,2.25,.082)
   units+=Number(d)
  }
  for(let i=0;i<units/beat;i++){
   let n=midi[bass[i%bass.length]]
   if(n){note(notes,n-12,t+i*beat*tempo,3.55,.069);note(notes,n-5,t+(i*beat+2)*tempo,2.25,.044)}
  }
  repeat=setTimeout(()=>{if(playing)schedule()},tempo*units*1000)
 }
 function fire(next=!fireOn){
  if(!init()){unavailable();return false}
  fireOn=next
  clearInterval(crackle)
  if(fireOn)crackle=setInterval(()=>{
   if(!fireOn||Math.random()>.38)return
   let t=ctx.currentTime,g=ctx.createGain(),s=ctx.createBufferSource()
   s.buffer=noise.buffer;s.playbackRate.value=1+Math.random()*1.2
   g.gain.setValueAtTime(.9+Math.random()*2.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.079)
   s.connect(g);g.connect(air);s.start(t,Math.random()*2);s.stop(t+.09)
  },130)
  adjust(distance);update();return true
 }
 function adjust(d){
  distance=d
  if(ctx)air.gain.setTargetAtTime(fireOn?.14+.95/(1+d*.85):0,ctx.currentTime,.14)
 }
 function chime(seq=[76,79,83,88]){if(!init())return;seq.forEach((n,i)=>note(bus,n,ctx.currentTime+i*.12,1.75,.058))}
 function update(){onUpdate({playing,current,fireOn,tunes})}
 update()
 return {play,fire,chime,adjust,info:()=>({playing,current,fireOn,tunes})}
}
