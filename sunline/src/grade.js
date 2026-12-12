import * as T from 'three'
// Work in scene-linear HDR. Blur a quarter-resolution highlight buffer, then
// apply exposure, a mild cool shadow tint and the display transform once.
export class Grade{
 constructor(renderer){
  this.r=renderer
  this.enabled=!!renderer.extensions.get('EXT_color_buffer_float')
  if(!this.enabled)return
  this.frame=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4})
  this.bright=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false})
  this.blur=this.bright.clone()
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
  this.uniforms={img:{value:this.frame.texture},halo:{value:this.bright.texture},px:{value:new T.Vector2()},time:{value:0},shake:{value:0},axis:{value:new T.Vector2()}}
  const mat=fragmentShader=>new T.ShaderMaterial({uniforms:this.uniforms,vertexShader:vs,depthWrite:false,depthTest:false,
    fragmentShader:'varying vec2 v;uniform sampler2D img,halo;uniform float time,shake;uniform vec2 px,axis;\n'+fragmentShader})
  this.luma=mat(`
    void main(){
      vec3 c=vec3(0.);
      for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)c+=min(texture2D(img,v+vec2(float(x),float(y))*px).rgb,vec3(9.))*.25;
      float l=dot(c,vec3(.28,.57,.15));
      gl_FragColor=vec4(c*smoothstep(.65,2.4,l),1.);
    }`)
  this.gauss=mat(`
    void main(){
      vec3 c=texture2D(img,v).rgb*.196;
      for(int i=1;i<=5;i++){
        vec2 d=axis*float(i)*1.24;
        c+=(texture2D(img,v-d).rgb+texture2D(img,v+d).rgb)*(.204*exp(-.123*float(i*i)));
      }
      gl_FragColor=vec4(c,1.);
    }`)
  this.finish=mat(`
    float grain(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711,.00584))));}
    void main(){
      vec2 loc=v-.5;
      vec3 c=texture2D(img,v).rgb;
      vec3 haloColor=texture2D(halo,v).rgb;
      if(shake>.08){
        vec2 ray=loc*shake*.007;
        c=(c*3.+texture2D(img,v+ray).rgb+texture2D(img,v-ray).rgb)*.2;
      }
      c+=haloColor*.18;
      c*=1.08-dot(loc,loc)*.29;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 rgb=clamp(gl_FragColor.rgb,0.,1.);
      float l=dot(rgb,vec3(.28,.58,.14));
      rgb=mix(vec3(l),rgb,1.04);
      rgb+=vec3(-.009,.012,.023)*(1.-l);
      rgb+=vec3(.021,.009,-.012)*smoothstep(.52,1.,l);
      rgb+=.115*(smoothstep(.05,.95,rgb)-rgb);
      rgb+=.016*(grain(gl_FragCoord.xy+fract(time)*27.)-.5);
      gl_FragColor=vec4(rgb,1.);
    }`)
  this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.finish)
  this.quad.frustumCulled=false
 }
 begin(){
  if(!this.enabled)return
  const w=this.r.domElement.width,h=this.r.domElement.height
  this.frame.setSize(w,h)
  this.bright.setSize(Math.ceil(w/4),Math.ceil(h/4));this.blur.setSize(this.bright.width,this.bright.height)
  this.uniforms.px.value.set(1/w,1/h)
  this.r.setRenderTarget(this.frame)
 }
 end(b){
  if(!this.enabled)return
  const u=this.uniforms
  const pass=(m,src,target)=>{u.img.value=src.texture;this.quad.material=m;this.r.setRenderTarget(target);this.r.render(this.quad,this.cam)}
  u.time.value=b.time;u.shake.value=b.shake*b.settings.shake
  pass(this.luma,this.frame,this.bright)
  u.axis.value.set(1/this.bright.width,0);pass(this.gauss,this.bright,this.blur)
  u.axis.value.set(0,1/this.bright.height);pass(this.gauss,this.blur,this.bright)
  pass(this.finish,this.frame,null)
 }
}
