import * as T from 'three'
export function compositor(renderer){
 const rt=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:2})
 rt.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const glowA=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false})
 const glowB=glowA.clone()
 const pass=new T.Scene(),kernel=new T.ShaderMaterial({
  uniforms:{source:{value:rt.texture},delta:{value:new T.Vector2()},threshold:{value:1}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 uv0;uniform sampler2D source;uniform vec2 delta;uniform float threshold;
  void main(){
   vec3 c=vec3(0.);
   if(threshold>0.){
    for(int i=0;i<4;i++)for(int j=0;j<4;j++){
     vec2 v=uv0+(vec2(i,j)-1.5)*delta;
     vec3 p=texture2D(source,v).rgb;
     float y=max(p.r,max(p.g,p.b));
     c+=min(p*max(0.,y-threshold)/max(.1,y),vec3(4.))*.0625;
    }
   }else{
    c+=texture2D(source,uv0).rgb*.144;
    for(int i=1;i<=8;i++){
     float x=float(i);vec2 s=delta*x;
     c+=(texture2D(source,uv0+s).rgb+texture2D(source,uv0-s).rgb)*exp(-x*x*.066)*.145;
    }
   }
   gl_FragColor=vec4(c,1.);
  }`
 })
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),kernel))
 const uniforms={halation:{value:glowA.texture},night:{value:0},wet:{value:0},gold:{value:0},clipNear:{value:.045},depthMap:{value:rt.depthTexture},drift:{value:new T.Vector3()},focal:{value:new T.Vector2()},nearby:{value:0},protect:{value:3.3},screenMap:{value:rt.texture},speed:{value:0},cloud:{value:0},helmet:{value:0},time:{value:0},exposure:{value:1},pixel:{value:new T.Vector2()}}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D screenMap,depthMap,halation;
 uniform vec3 drift;
 uniform vec2 focal;
 uniform float nearby,protect,clipNear,night,wet,gold;
 float distanceAt(vec2 uv){
 float z=texture2D(depthMap,uv).x;
 return clipNear/(1.-z+z*clipNear/18500.);
 }
 uniform float speed,cloud,helmet,time,exposure;
 uniform vec2 pixel;
 varying vec2 v;
 vec3 film(vec3 x){
 x=max(vec3(0.),x*.79-.006);
 return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 }
 float h21(vec2 p){return fract(sin(dot(p,vec2(314.17,113.51)))*845.171);}
 vec3 drop(vec2 p,float scale){
  vec2 a=p*vec2(1.78,1.)*scale;
  vec2 id=floor(a);
  float k=h21(id);
  float life=fract(time*(.45+k*.83)+k*71.);
  float mask=smoothstep(.0,.07,life)*(1.-smoothstep(.51,.99,life));
  vec2 offset=vec2(.39+.27*fract(k*44.),.64-.29*life*life);
  vec2 d=fract(a)-offset;
  d.y*=.76;
  float radius=(.037+.098*fract(k*13.))*mask;
  float z=length(d)/max(.0001,radius);
  float intensity=(1.-smoothstep(.79,1.,z))*smoothstep(.41,.78,k);
  return vec3(d*intensity,(-.19+smoothstep(.52,.91,z)*.65)*intensity);
 }
 void main(){
 vec2 p=v-.5;
 float rad=dot(p,p);
 vec2 uv=v-p*rad*(helmet*.14+.009);
 vec3 lensDrops=vec3(0.);
 if(wet*helmet>.01){
  lensDrops=(drop(v,16.3)+drop(v+vec2(.34,.64),33.6))*wet*helmet*smoothstep(.015,.21,rad);
  uv+=lensDrops.xy*.14;
 }
 vec3 col=texture2D(screenMap,uv).rgb;
 float z=distanceAt(uv);
 // Reproject the ground along actual camera-space velocity. Suppress blur on
 // the suit and the horizon. Only scenery with matching depth contributes.
 float a=0.;
 if(z<175.){
   vec2 r=pixel*clamp(265./z,2.5,12.);
   for(int i=0;i<5;i++){
     float phase=float(i)*2.40;
     vec2 off=r*vec2(cos(phase),sin(phase));
     float front=distanceAt(uv+off);
     float back=distanceAt(uv-off);
     float delta=(z-(front+back)*.5)/z;
     a+=smoothstep(.002,.042,delta)*(1.-smoothstep(.062,.21,delta));
   }
 }
 if(speed>.01&&z>mix(2.34,.68,helmet)){
  float gate=mix(smoothstep(protect,protect+1.4,z),smoothstep(.7,2.35,z),helmet);
  vec2 vel=-drift.xy*focal-(uv-.5)*drift.z;
  vec2 smear=vel*min(.086,(.37+.18*nearby)/z)*speed*gate;
  float norm=1.;
  for(int i=0;i<7;i++){
   vec2 q=uv-smear*(float(i)-2.)*.152;
   float neighbor=distanceAt(q);
   float weight=1.-smoothstep(.18,.62,abs(neighbor-z)/z);
   col+=texture2D(screenMap,q).rgb*weight;
   norm+=weight;
  }
  col/=norm;
 }
 col*=max(.55,1.-a*.091);
 // Integrate highlights over a broad, smooth lens kernel. Keeping the
 // downsampled energy separate prevents halos repeating individual letters.
 vec3 glow=texture2D(halation,uv).rgb;
 col+=glow*(.21+.62*night+.26*gold);
 col+=lensDrops.z*vec3(.18,.26,.42);
 col=mix(col,vec3(1.04,1.21,1.34),cloud*.78);
 col=film(col*exposure);
 col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.018);
 col*=mix(vec3(.947,1.,1.035),vec3(1.046,1.007,.954),smoothstep(.09,.88,col.g));
 col*=1.-rad*(.72+.56*helmet);
 col+=vec3(.003,.008,.014)*(1.-col);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(v+fract(time),vec2(21.31,47.19)))*41237.113)-.5)*.009;
 }`})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 function resize(w,h,quality=1){rt.samples=quality?2:0;rt.setSize(w,h);glowA.setSize(Math.ceil(w/5),Math.ceil(h/5));glowB.setSize(glowA.width,glowA.height);uniforms.pixel.value.set(1/w,1/h)}
 function draw(world,camera,p,first,cloud,t){
 const proximity=Math.max(1-T.MathUtils.smoothstep(p.agl??530,4,29),p.buffet??0)
 uniforms.clipNear.value=camera.near
 uniforms.night.value=world.userData.weather?.night||0;uniforms.wet.value=world.userData.weather?.rain||0;uniforms.gold.value=world.userData.weather?.gold||0
 uniforms.nearby.value=proximity*(1-p.chute)
 uniforms.speed.value= T.MathUtils.smoothstep(p.time,1.7,3.25)*Math.max(0,(p.v-17)*.022)*(1-p.chute)
 const v=uniforms.drift.value
 v.set(Math.cos(p.gamma)*Math.sin(p.heading),-Math.sin(p.gamma),-Math.cos(p.gamma)*Math.cos(p.heading))
 v.transformDirection(camera.matrixWorldInverse)
 uniforms.focal.value.set(camera.projectionMatrix.elements[0]*.5,camera.projectionMatrix.elements[5]*.5)
 uniforms.protect.value=Math.min(21,Math.hypot(camera.position.x-p.x,camera.position.y-p.y,camera.position.z+p.s)+.83)
 uniforms.helmet.value=first?1:0;uniforms.cloud.value=cloud
 uniforms.time.value=t;uniforms.exposure.value=(.94+.1*T.MathUtils.smoothstep(p.time,-.6,1.4))*(1+.29*(1-T.MathUtils.smoothstep(p.wall??1000,2,37))+.083*(p.buffet??0))
 renderer.setRenderTarget(rt);renderer.render(world,camera);world.userData.compositeClouds?.(renderer,rt,camera)
 const u=kernel.uniforms
 function blur(src,dst,x,y,a=0){
   u.source.value=src.texture;u.threshold.value=a;u.delta.value.set(x/src.width,y/src.height)
   renderer.setRenderTarget(dst);renderer.render(pass,cam)
 }
 blur(rt,glowA,1.25,1.25,1.08-.57*uniforms.night.value-.21*uniforms.gold.value)
 blur(glowA,glowB,1.21,0);blur(glowB,glowA,0,.83)
 renderer.setRenderTarget(null);renderer.render(scene,cam)
 }
 return {draw,resize}
}
