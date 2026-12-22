import * as T from 'three'
// Keep fine edges on the full-size render. Only the soft light scatter is downsampled.
export function lens(renderer){
 const gl=renderer.getContext()
 const maxSamples=gl.getParameter(gl.MAX_SAMPLES)||0

 const frame=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,samples:Math.min(4,maxSamples)})
 const low=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const small=low(),medium=low(),large=low()
 const card=new T.PlaneGeometry(2,2)
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const res=new T.Vector2()
 function pass(src,body){
  const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,
   uniforms:{picture:{value:src.texture},px:{value:new T.Vector2()},middle:{value:medium.texture},broad:{value:large.texture}},
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 st;
    uniform sampler2D picture,middle,broad;
    uniform vec2 px;
    vec3 fetchColor(float x,float y){return texture2D(picture,st+vec2(x,y)*px).rgb;}
    vec3 blur(){
     vec3 result=fetchColor(0.,0.)*4.;
     result+=2.*(fetchColor(-1.6,0.)+fetchColor(1.6,0.)+fetchColor(0.,1.6)+fetchColor(0.,-1.6));
     result+=fetchColor(-1.5,1.5)+fetchColor(1.5,-1.5)+fetchColor(1.5,1.5)+fetchColor(-1.5,-1.5);
     return result*.0625;
    }
    void main(){${body}
    }
   `})
  let quad=new T.Mesh(card,mat)
  quad.frustumCulled=false
  return dest=>{
   mat.uniforms.px.value.set(1/src.width,1/src.height)
   renderer.setRenderTarget(dest)
   renderer.render(quad,camera)
  }
 }
 const extract=pass(frame,`
  vec3 l=blur();
  float k=max(l.r*.78+l.g*.22,l.b*.73);
  gl_FragColor=vec4(l*smoothstep(.30,.935,k),1.);`)
 const down=pass(small,`gl_FragColor=vec4(blur(),1.);`)
 const scatter=pass(medium,`gl_FragColor=vec4(blur(),1.);`)
 const develop=pass(frame,`
  vec3 e=fetchColor(0.,0.);
  vec3 neighbors=(fetchColor(-1.,0.)+fetchColor(1.,0.)+fetchColor(0.,1.)+fetchColor(0.,-1.))*.25;
  e=max(vec3(0.),e+.168*clamp(e-neighbors,-.068,.068));
  vec3 glow=texture2D(middle,st).rgb*.14+texture2D(broad,st).rgb*.22;
  e+=glow*vec3(1.11,.745,.478);
  vec2 offset=st-.5;
  e*=1.02-.72*dot(offset,offset);
  float y=dot(e,vec3(.243,.697,.06));
  vec3 film=mix(vec3(y),e,.926);
  film=film*vec3(1.011,1.036,1.046);
  film=film*(film*1.859+.238)/(film*(film*1.304+.80)+.298);
  float shade=1.-smoothstep(0.,.12,y);
  film+=vec3(.0011,.0021,.0041)*shade;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
  film+=grain*(.00065+.0045*sqrt(clamp(y*2.,0.,1.)));
  gl_FragColor=vec4(clamp(film,0.,1.),1.);
  #include <colorspace_fragment>
 `)
 return function render(scene,view){
  renderer.getDrawingBufferSize(res)
  let w=res.x,h=res.y
  if(frame.width!==w||frame.height!==h){
   frame.setSize(w,h)
   small.setSize(Math.ceil(w/3),Math.ceil(h/3))
   medium.setSize(Math.ceil(w/6),Math.ceil(h/6))
   large.setSize(Math.ceil(w/15),Math.ceil(h/15))
  }
  renderer.setRenderTarget(frame)
  renderer.render(scene,view)
  extract(small);down(medium);scatter(large);develop(null)
 }
}
