import * as T from 'three'
import {reflection} from './glass.js'
// Hand-tuned materials share precomputed irradiance. The reflected light,
// velvet rim and flame response are evaluated again whenever the camera moves.
const finish={
 wood:[.14,22,.24],floor:[.33,28,.235],table:[.51,52,.226],bark:[.1,12,.09],
 brass:[1.55,56,0],bauble:[2.1,116,0],satin:[.6,25,0],china:[.88,96,0],
 velvet:[.14,21,.03],stone:[.071,12,.42],brick:[.055,9,.08],linen:[.1,12,.04],
 knit:[.09,8,.04],fur:[.09,12,.022],ragdoll:[.065,11,.018],coat:[.08,14,.02],
 giftwrap:[.27,49,0],wool:[.08,8,.02],wax:[.38,28,0],ink:[.12,30,0],
 rug:[.04,12,.025],plaid:[.08,12,.03],paper:[.085,10,.009],gilded:[1.09,42,0]
}
export function surface(name,map,clock,probe,lightPower,bank,movable){
 if(name==='sky'||name==='memory')return new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide})
 const [spec,sharp,bump]=finish[name]||[.13,26,0]
 const sprig=name==='sprig'||name==='frost'
 const fuzzy=['knit','velvet','linen','fur','ragdoll','plaid','coat','wool'].includes(name)
 const mirror=['china','brass','bauble','satin','gilded'].includes(name)
 const metallic=['brass','bauble','gilded'].includes(name)
 const defines={}
 if(bank>=0)defines.SWITCHED=bank
 if(movable)defines.HELD=1
 if(probe)defines.ROOM_REFLECTION=1
 if(name==='powder')defines.SNOWPACK=1
 if(name==='rug')defines.TAPESTRY=1
 if(name==='endgrain')defines.RINGS=1
 if(name==='rug'||name==='knit'||name==='plaid'||name==='linen')defines.WOVEN=1
 if(map)defines.TEXTURE_MAP=1
 if(bump)defines.BUMPED=1
 if(fuzzy)defines.SOFT_EDGE=1
 if(mirror)defines.GLOSS=1
 if(metallic)defines.LUSTRE=1
 if(name==='ragdoll')defines.MASKED_FACE=1
 if(name==='bauble')defines.MERCURY=1
 if(sprig)defines.SPRUCE=1
 if(name==='wood'||name==='floor'||name==='table')defines.TIMBER=1
 if(name==='giftwrap')defines.GIFT=1
 if(name==='wax')defines.WAX=1
 if(name==='fur'||name==='coat'||name==='ragdoll')defines.CAT=1
 return new T.ShaderMaterial({
  side:T.DoubleSide,defines,vertexColors:true,uniforms:{lightPower,roomProbe:{value:probe||null},albedo:{value:map},clock,finish:{value:new T.Vector3(spec,sharp,bump)}},
  vertexShader:`
  attribute float occlusion;
  attribute float power;
  attribute float influence;
  uniform vec3 lightPower;
  varying vec2 tex;
  varying vec3 tint,P,N;
  varying float shadowing,emission;
  uniform float clock;
  void main(){
   P=position; N=normal; tint=color;
   #ifdef CAT
    float factor=smoothstep(.78,1.11,P.y)*(1.-smoothstep(-.19,.19,P.x));
    P.y+=factor*.008*sin(1.89*clock);
   #endif
   tex=uv;shadowing=occlusion;emission=power;
   int circuit=int(floor(influence/64.));
   float w=mod(influence,64.)/63.;
   float off=1.-lightPower[circuit];
   tint*=max(vec3(.04),1.-off*w*vec3(1.,.91,.77));
   #ifdef SWITCHED
    float lampOn=lightPower[SWITCHED];
    tint*=mix(SWITCHED==0?.009:.148,1.,lampOn);
    emission*=lampOn;
   #endif
   gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
   #ifdef HELD
    P=(modelMatrix*vec4(position,1.)).xyz;
    N=mat3(modelMatrix)*normal;
   #endif
  }`,
  fragmentShader:`
  varying vec2 tex;
  varying vec3 tint,P,N;
  varying float shadowing,emission;
  uniform sampler2D albedo;
  ${reflection}
  uniform vec3 finish;
  uniform vec3 lightPower;
  uniform float clock;
  float satur(float v){return clamp(v,0.,1.);}
  float sqr(float v){return v*v;}
  float key(vec3 R,vec3 v,float size){return pow(max(dot(R,normalize(v)),0.),size);}
  float glint(vec3 r,vec3 l,float n){return key(r,l,n)*.7+key(r,l,n*.14)*.14;}
  vec3 coat(vec3 x){
   float peak=max(max(x.r,x.g),x.b);
   float white=max(0.,peak-.69);
   return x*(1.-white/max(peak,.001)*white/(white+.37))+.085*max(0.,peak-1.)*vec3(.56,.42,.33);
  }
  void main(){
   vec3 n=normalize(N);
   vec3 eye=normalize(cameraPosition-P);
   if(dot(n,eye)<0.)n=-n;
   vec3 diffuse=tint;
   #ifdef SNOWPACK
    vec2 grains=(P.xy+P.z*.634)*482.;
    float q=fract(646.6*fract(dot(floor(grains),vec2(.0827,.0321))));
    diffuse*=(.88+.23*q)*vec3(1.26,1.12,.92);
    diffuse+=vec3(.139,.104,.08)*max(0.,dot(n,normalize(vec3(.56,.29,1.))));
   #endif
   #ifdef TAPESTRY
    vec2 wool=vec2(P.x,P.z)*442.;
    float grains=fract(402.6*fract(dot(floor(wool),vec2(.0407,.03385))));
    diffuse*=.83+.41*grains;
   #endif
   #ifdef RINGS
    vec2 loc=tex-vec2(.48,.51);
    float phi=atan(loc.y,loc.x);
    float rings=length(loc)*106.+sin(phi*5.)*.47+sin(phi*10.)*.28+sin(phi*12.5)*.11+sin(105.*loc.y)*.219;
    diffuse*=vec3(.92,.758,.68)*(.81+.18*sin(rings)+.035*sin(rings*3.));
   #endif
   #ifdef WOVEN
    vec2 cloth=tex*vec2(690.,590.);
    float weave=sin(cloth.x+1.9*cos(cloth.y))*sin(cloth.y+1.41*sin(cloth.x));
    diffuse*=1.+.21*weave;
   #endif
   float time=clock;
   float emit=smoothstep(.73,1.,emission);
   float fire=.086*sin(7.7*time)+.05*sin(time*13.7)+.043*sin(time*3.41);
   vec3 firePos=vec3(-3.03,.67,-2.69)-P;
   float heat=lightPower.x/(.58+dot(firePos,firePos));
   #ifdef TEXTURE_MAP
    vec4 c=texture2D(albedo,tex);
    #ifdef SPRUCE
     if(c.a<.406)discard;
     diffuse*=c.rgb;
     diffuse+=c.rgb*(.011+.114*pow(1.-abs(dot(n,eye)),2.))*vec3(1.,.72,.28);
    #else
     #ifdef GIFT
      diffuse=mix(diffuse,mix(vec3(.83,.46,.121),diffuse,.19),.72*(1.-c.r)*shadowing);
     #elif defined(CAT)
      diffuse*=.627+.236*c.rgb;
     #else
      diffuse*=c.rgb;
     #endif
     #ifdef BUMPED
      float h=dot(c.rgb,vec3(.32,.56,.12));
      vec2 d=vec2(dFdx(h),dFdy(h));
      vec3 tangent=normalize(dFdx(P)+vec3(1e-8));
      vec3 binormal=normalize(cross(n,tangent)+vec3(1e-8));
      n=normalize(n-(tangent*d.x+binormal*d.y)*finish.z*3.);
     #endif
    #endif
   #endif
   #ifdef MASKED_FACE
    vec3 v=(P-vec3(.222,.978,-2.64))/vec3(.234,.209,.211);
    float blaze=smoothstep(-.124,.178,abs(v.x)-.179+.50*v.y+.16*v.y*v.y+.018*sin(12.*v.x)*sign(v.x));
    float mask=blaze*smoothstep(-.48,-.18,v.y+.12*abs(v.x))*smoothstep(.04,.43,v.z);
    diffuse*=mix(vec3(1.),vec3(.127,.15,.179),mask);
   #endif
   vec3 R=reflect(-eye,n);
   float coatEdge=pow(1.-satur(dot(n,eye)),3.);
   vec3 candle=vec3(.452,1.12,-.7)-P;
   vec3 keyLight=vec3(1.,.74,.39);
   vec3 lamp=vec3(2.41,2.4,-1.85)-P;
   vec3 blue=vec3(0.,2.1,-3.75)-P;
   vec3 lit=diffuse*(1.+heat*fire);
   #ifndef SPRUCE
    float m=finish.x,sp=finish.y;
    vec3 reflections=vec3(.89,.36,.09)*.67*key(R,firePos,sp*.58)*heat*2.2;
    reflections+=vec3(.61,.76,.95)*.56*key(R,blue,sp*.3)/(1.2+dot(blue,blue));
    reflections+=keyLight*(.58*key(R,candle,sp)/(.32+dot(candle,candle))+.51*key(R,lamp,sp)/(.83+dot(lamp,lamp)));
    reflections+=keyLight*.25*key(R,vec3(-.9,2.,1.6),sp);
    #ifdef SOFT_EDGE
      lit+=mix(vec3(.063,.03,.021),sqrt(max(diffuse,vec3(0.)))*.49,.73)*coatEdge*shadowing;
    #endif
    #ifdef GLOSS
     vec3 room=vec3(.011,.005,.003);
     room+=vec3(.19,.078,.029)*satur(.52+R.y*.42);
     room+=vec3(.14,.26,.54)*smoothstep(.64,1.,dot(R,normalize(vec3(-.72,.2,-.85))));
     room+=vec3(.25,.103,.042)*smoothstep(.91,.98,dot(R,normalize(vec3(.4,.3,.85))));
     room*=.64+.36*smoothstep(-.02,.08,abs(R.y));
     #ifdef ROOM_REFLECTION
      #ifdef MERCURY
       room=reflectionRay(P,R,.42)*1.14;
      #else
       room=reflectionRay(P,R,1.7)*.88;
      #endif
     #endif
     vec3 lights=vec3(.99,.73,.37)*(
      glint(R,vec3(-.66,.82,.73),155.)+glint(R,vec3(.55,.78,.98),218.)+
      glint(R,vec3(-.46,.28,-.75),320.)+glint(R,vec3(1.47,.18,-.93),170.)+
      glint(R,vec3(-1.38,-.35,.45),240.));
     #ifdef LUSTRE
       vec3 metal=mix(vec3(1.,.55,.14),normalize(max(tint,vec3(.001))),.65);
       #ifdef MERCURY
        metal=normalize(max(tint,vec3(.001)));
        float red=1.-smoothstep(.04,.25,metal.g);
        lit*=.332;
        vec3 decor=vec3(.0);
        for(int j=0;j<9;j++){
         float q=float(j)*.6981+P.x*.35;
         decor+=keyLight*pow(max(0.,dot(R,normalize(vec3(cos(q),.47+.23*sin(q*3.),sin(q))))),540.);
        }
        lights+=decor*.375;
        room+=vec3(.053,.021,.004)*smoothstep(.75,.98,abs(sin(R.y*7.+.65*R.x)));
        lit+=.12*pow(1.-satur(dot(n,eye)),1.48)*tint;
       #endif
       lit+=shadowing*(room*metal+lights*mix(metal,vec3(1.,.87,.65),.468)*1.41);
     #else
      lit+=shadowing*(room*(.15+coatEdge*.56)+lights*.32);
     #endif
    #endif
    #ifdef TIMBER
     reflections*=.42+dot(diffuse,vec3(.72,.68,.59));
     #ifdef ROOM_REFLECTION
      if(m>.2)reflections+=(.055+.31*coatEdge)*reflectionRay(P,R,4.9);
     #endif
    #endif
    #ifdef WAX
     lit+=vec3(.18,.083,.024)*min(1.,.53+tex.y);
    #endif
    lit+=reflections*m*shadowing;
   #endif
   // Preserve strong practical lights against a film-like shoulder.
   vec3 rgb=mix(coat(lit),tint,emit);
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
  }`
 })
}
