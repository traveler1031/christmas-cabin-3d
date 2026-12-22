import * as T from 'three'
// Six interior reflections recorded while the room only contains sample images.
// Box projection keeps the reflected ceiling and window stable as the viewer walks.
export const reflection=`
uniform sampler2D roomProbe;
vec3 reflectionRay(vec3 P,vec3 R,float roughness){
 vec3 safe=sign(R)*max(abs(R),vec3(.00001))+vec3(.000001);
 vec3 plane=max((vec3(4.53,4.09,4.14)-P)/safe,(vec3(-4.53,.01,-3.705)-P)/safe);
 vec3 v=P+R*max(0.,min(min(plane.x,plane.y),plane.z))-vec3(.314,1.55,-1.26);
 vec3 m=abs(v);
 vec2 uv,cell;
 if(m.y>max(m.x,m.z)){
  if(v.y>0.){uv=vec2(v.x,v.z)/m.y;cell=vec2(1.,0.);}
  else{uv=vec2(v.x,-v.z)/m.y;cell=vec2(2.,0.);}
 }else if(m.z>m.x){
  if(v.z<0.){uv=vec2(v.x,v.y)/m.z;cell=vec2(0.,1.);}
  else{uv=vec2(-v.x,v.y)/m.z;cell=vec2(2.,1.);}
 }else{
  if(v.x<0.){uv=vec2(-v.z,v.y)/m.x;cell=vec2(1.,1.);}
  else{uv=vec2(v.z,v.y)/m.x;cell=vec2(0.,0.);}
 }
 uv=clamp(.5+.5*uv,vec2(.0022),vec2(.9978));
 vec3 env=textureLod(roomProbe,(cell+uv)/vec2(3.,2.),roughness).rgb;
 return env*(1.+4.8*pow(max(env.r,max(env.g,env.b)),5.));
}
`
export function glazing(a){
 const probe=a.maps.probe
 if(!probe)return
 const mat=new T.ShaderMaterial({
  uniforms:{roomProbe:{value:probe}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 P;
  void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec3 P;
  ${reflection}
  float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1831,.1012,.1187));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
  float noise(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
  void main(){
   vec2 q=P.xy;
   vec3 eye=normalize(cameraPosition-P);
   float d=min(1.918-abs(P.x),1.202-abs(P.y-2.079));
   d=min(d,min(abs(P.y-2.01)-.042,abs(abs(P.x)-.7)-.041));
   float grain=noise(38.*q)*.6+noise(90.*q)*.25+noise(q*350.)*.15;
   float edge=1.-smoothstep(-.027,.117,d+.046-grain*.073);
   float frost=edge*grain*grain*max(.33,noise(q*11.));
   vec3 r=reflect(-eye,vec3(0.,0.,1.));
   vec3 bounce=reflectionRay(P,r,2.1+2.*grain);
   vec3 color=vec3(.038,.053,.064)+.37*bounce;
   float opacity=.145+.52*pow(1.-eye.z,3.);
   gl_FragColor=vec4(mix(color,vec3(.375,.55,.73),frost),opacity+.58*frost);
   #include <colorspace_fragment>
  }`})
 const pane=new T.Mesh(new T.PlaneGeometry(3.99,2.55),mat)
 pane.position.set(0,2.067,-3.692)
 pane.renderOrder=1
 a.scene.add(pane)
}
