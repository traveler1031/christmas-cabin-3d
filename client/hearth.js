import * as T from 'three'
import {V,PI,tau} from './builders.js'
const {sin,cos}=Math
// Flickering layers sit at different depths between the charred logs.
function flames(a,x){
 const clock={value:0},active=[]
 const g=new T.PlaneGeometry(1.34,.82,18,1)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.085*sin(p.getX(i)*10))
 for(let k=0;k<3;k++){
  const material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{clock,seed:{value:k+1}},
   vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
   varying vec2 coord;
   uniform float seed,clock;
   float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1157,.1799,.1669));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
   float noise(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),u.x),u.y);}
   void main(){
    vec2 p=coord;
    float t=clock*(1.85+seed*.35),y=p.y;
    float fall=1.-smoothstep(.26,.5,abs(p.x-.5));
    p.x+=(noise(vec2(p.x*3.+seed,2.*y-t*.63))-.5)*(.28*y+.052);
    vec2 q=p*vec2(16.,3.31)+vec2(seed*11.,-t);
    q+=.47*vec2(noise(q*2.1-t),noise(q*2.7+t));
    float n=.54*noise(q)+.257*noise(q*2.2+21.)+.133*noise(q*4.67)+.07*noise(q*11.);
    float body=n+.162-y*.98-.15*seed*.26-.8*(1.-fall);
    float opacity=smoothstep(-.039,.097,body)*fall*smoothstep(0.,.135,y)*(1.-smoothstep(.8,1.,y));
    vec3 color=mix(vec3(.68,.087,.014),vec3(1.,.436,.078),smoothstep(.0,.22,body));
    color=mix(color,vec3(1.,.807,.398),smoothstep(.23,.55,body));
    gl_FragColor=vec4(pow(color,vec3(1.4)),opacity*.727);
   }`})
  const f=new T.Mesh(g,material)
  f.position.set(x,.795-k*.032,-3.247+.172*k);f.scale.set(1-.082*k,1-.089*k,1)
  f.renderOrder=2+k;a.scene.add(f);active.push(f)
 }
 const ember=new T.BufferGeometry()
 const pts=[]
 for(let i=0;i<62;i++)pts.push(a.rnd()-.5,a.rnd(),a.rnd())
 ember.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const sparks=new T.Points(ember,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{clock,h:{value:1000}},
  vertexShader:`varying float w;uniform float clock,h;
  void main(){float f=fract(position.y+clock*(.31+position.z*.64));
   vec3 v=vec3(position.x+sin(clock*5.+f*8.+position.y*23.)*.028,.434+f*.667,position.z*.28);
   w=(1.-f)*(.65+.35*cos(position.x*89.+clock*8.));
   vec4 p=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(.014*h*w/-p.z,1.,6.);}`,
  fragmentShader:`varying float w;void main(){gl_FragColor=vec4(1.,.57,.13,w*(1.-smoothstep(.18,.5,length(gl_PointCoord-.5))));}`}))
 sparks.position.set(x,0,-3.048);sparks.renderOrder=5;sparks.frustumCulled=false;a.scene.add(sparks)
 a.dynamic.push((t,h)=>{clock.value=t;for(let f of active)f.visible=a.switches.fire;sparks.visible=a.switches.fire;sparks.material.uniforms.h.value=h})
}
export function hearth(a,fx){
 const {box,ball,soft,stick,cyl,mesh,shadow,light,glow,rnd,swag,pipe}=a
 shadow(fx,0,-3.16,2,1.1,.94)
 box(fx,.14,-3.1,2.53,.26,1.07,0xa5856b,'stone',undefined,[0,0,1.48,.17])
 soft(fx,.267,-3.1,2.62,.098,1.1,.023,0xf9dab8,'stone',undefined,[.1,.32,.123,.035])
 const stone=[0xc6a98b,0xb08c77,0xae7f67,0xc29a7c,0xb19276,0xd9ba9e]
 const chip=()=>[rnd()*.76,rnd()*.66,.167,.11]
 box(fx,.822,-3.61,2.26,1.129,.106,0x734134,'stone',undefined,[.16,.17,1.15,.73])
 for(let s of [-1,1]){
  box(fx+s*.979,.829,-3.18,.454,1.11,.92,0x8d6851,'stone',undefined,[0,0,.49,.77])
  for(let i=0;i<6;i++){
   let x=fx+s*.967
   soft(x,.4+i*.179,-2.732,.493,.175,.226+.027*rnd(),.019,stone[i],'stone',[rnd()*.013,.018*rnd(),.018*(rnd()-.5)],chip())
   if(i<5)soft(fx+s*.84,.399+i*.179,-3.176,.242,.172,.73,.021,0x934a31,'stone',undefined,chip())
  }
 }
 box(fx,1.373,-3.185,2.34,.21,.975,0x975234,'stone',undefined,[.31,.52,.875,.16])
 for(let i=-5;i<=5;i++){
  const th=i*.155
  let x=fx+1.18*sin(th)
  soft(x,1.303-1.02*(1-cos(th)),-2.775,.186,.275,.36,.014,stone[(i+6)%6],'stone',[0,0,-th],chip())
 }
 soft(fx,1.5,-3.16,2.64,.159,1.14,.039,0xffd5a4,'table')
 soft(fx,1.414,-3.13,2.494,.066,1.057,.022,0xd69c6c,'wood')
 soft(fx,1.39,-3.165,2.416,.071,1.008,.016,0x995c36,'wood')
 for(let i=0;i<7;i++){
  let x=fx+(i-3)*.156
  stick([x-.116,.469,-3.41],[x+.047,.441,-2.849],.082,0x682814,.086,12,'bark',.085)
  ball(x+.047,.441,-2.849,.062,.068,.014,0x964423,undefined,12,.25)
 }
 for(let i=0;i<4;i++){
  const x=fx-.287+(i%2)*.55
  stick([x-.294,.459+i*.022,-3.023+i*.036],[x+.211,.554-i*.025,-2.958+i*.05],.064,0x4e2615,.068,13,'bark',.07)
 }
 a.channel('fire')
 for(let i=0;i<89;i++){
  ball(fx+(rnd()-.5)*1.28,.337+rnd()*.046,-3.04+rnd()*.26,.078,.043,.045,rnd()<.34?0xff3d05:0x792208,undefined,6,1.09)
 }
 a.channel()
 for(let y of [.372,.462])stick([fx-.65,y,-2.75],[fx+.65,y,-2.75],.019,0x341e18,.019,10,'brass')
 for(let i=-4;i<=4;i++)stick([fx+i*.16,.334,-2.75],[fx+i*.16,.507,-2.75],.013,0x251a18,.014,7,'brass')
 for(let s of [-1,1]){
  const x=fx+s*.638
  cyl(x,.494,-2.729,.028,.035,.38,0x392625,undefined,'brass')
  cyl(x,.343,-2.729,.046,.078,.069,0x644531,undefined,'brass')
  ball(x,.686,-2.729,.049,.063,.049,0xb37b44,undefined,11,0,'brass')
 }
 a.channel('fire')
 light(fx,.639,-2.918,3.26,1,.29,.03,.15)
 light(fx,.41,-2.306,1.17,1,.33,.06,.32)
 glow(fx,.635,-2.71,2.61,0xff590f,.961,10.1);glow(fx,.485,-2.78,1.32,0xff951a,.913,13.5)
 a.channel()
 flames(a,fx)
 function candle(x,y,z,h,r=.073){
  const g=new T.LatheGeometry([[.001,0],[r*.95,0],[r,.008],[r,h-.024],[r*.95,h],[r*.83,h+.001],[r*.72,h-.006],[r*.48,h-.018],[0,h-.018]].map(v=>new T.Vector2(...v)),24)
  mesh(g,x,y,z,0xffe2a0,'wax')
  cyl(x,y+h,z,.003,.006,.058,0x523631)
  for(let i=0;i<3;i++){
   let u=rnd()*5
   ball(x+r*.97*sin(u),y+h-.021,z+r*.965*cos(u),.008,.025+rnd()*.028,.009,0xffe6b9,undefined,8,.28)
  }
  ball(x,y+h+.038,z,.022,.047,.02,0xffe3b1,undefined,16,1.61)
  glow(x,y+h+.06,z+.023,.575,0xffb45f,1.08,4.7+rnd()*3)
  light(x,y+h+.052,z,.186,1,.55,.19,.041)
 }
 a.candle=candle
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)candle(fx+s*(.79+.149*j),1.585,-2.993+j%2*.168,.216+j*.082,.066)
  const x=fx+s*.803
  pipe([[x,1.49,-2.457],[x+.049*s,1.295,-2.46],[x+.095*s,1.109,-2.471],[x+.205*s,1.082,-2.474]],.121,0x962133,0,24,'knit')
  ball(x+s*.227,1.087,-2.476,.118,.109,.115,0xffefdc,undefined,18,0,'knit')
  soft(x,1.466,-2.453,.346,.158,.289,.063,0xfff3db,'knit',[0,0,s*.213])
  for(let j=0;j<3;j++){
   const phi=PI*j/3
   box(x+.057*s,1.272,-2.333,.126,.008,.01,0xffd794,'',[0,0,phi])
   for(let d of [-1,1])ball(x+.057*s+d*.056*cos(phi),1.272+d*.056*sin(phi),-2.33,.012,.012,.008,0xffecc3)
  }
 }
 swag(t=>[fx-1.2+2.4*t,1.65-.086*Math.abs(sin(t*tau)),-2.655],17)
}
