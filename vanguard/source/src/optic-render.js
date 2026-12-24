import * as T from 'three'

// HDR compositing, at half/quarter/eighth resolution for the light scatter.
// Depth is kept separate from the view model so its near plane cannot affect the world.
const vertexShader=`varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`
function shader(uniforms,fragment){
  return new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,
    fragmentShader:'varying vec2 vUv;\n'+fragment})
}
const band=`
uniform sampler2D image;
uniform vec2 pixel;
uniform float extract;
void main(){
 vec2 p=pixel;
 vec3 c=texture2D(image,vUv+p).rgb+texture2D(image,vUv-p).rgb+
        texture2D(image,vUv+vec2(p.x,-p.y)).rgb+texture2D(image,vUv+vec2(-p.x,p.y)).rgb;
 c=(c+texture2D(image,vUv).rgb*2.)/6.;
 float bright=max(c.g,max(c.r,c.b));
 c*=mix(1.,smoothstep(.65,2.1,bright),extract);
 gl_FragColor=vec4(min(c,vec3(12.)),1.);
}`
const composite=`
uniform sampler2D frame,zbuffer,weapon,halo0,halo1,halo2;
uniform vec2 pixel;
uniform float fp,showGun,aim,shock,heat,night;
uniform vec2 clipPlanes;
uniform vec4 pressure;
float depth(vec2 p){
 float d=texture2D(zbuffer,p).r;
 return mix(mix(clipPlanes.x,clipPlanes.y,d),clipPlanes.x*clipPlanes.y/(clipPlanes.y-d*(clipPlanes.y-clipPlanes.x)),fp);
}
// Symmetric pairs reject depth slopes on flat ground. Limit samples across silhouettes.
float shade(vec2 p,vec2 delta,float z,float radius){
 vec2 q=(vec2(depth(p+delta),depth(p-delta))-z)/radius;
 vec2 w=1.-smoothstep(vec2(.3),vec2(1.35),abs(q));
 vec2 s=clamp(q*4.,-1.,1.)*w;
 return clamp(-s.x-s.y-.06,0.,1.);
}
vec3 displayCurve(vec3 v){
 v=max(v,vec3(.0));
 vec3 toe=smoothstep(vec3(.0),vec3(.20),v);
 v*=mix(vec3(.79),vec3(1.03),toe);
 vec3 hot=max(vec3(0.),v-.65);
 return min(v,vec3(.65))+.36*(1.-exp(-hot*2.72));
}
void main(){
 vec2 p=vUv,q=p-.5;
 // Expanding pressure front in world space. Distort the scenery before compositing the cockpit.
 if(pressure.w>0.){
   vec2 aspect=vec2(pixel.y/pixel.x,1.);
   vec2 a=(p-pressure.xy)*aspect;
   float rim=(length(a)-pressure.z)/max(.006,pressure.z*.15);
   p+=a*rim*exp(-rim*rim)*.069*pressure.w;
 }
 float r=dot(q,q);
 vec2 offset=q*(.00035+shock*.009+aim*r*.001);
 float z=depth(p);
 float k=mix(1.,clamp(9./max(z,1.),.36,2.),fp);
 vec2 stepv=pixel*(3.5*k)*max(1.,1./(900.*pixel.y));
 float rad=mix(.85,clamp(.1+z*.024,.14,.98),fp);
 float ao=0.;
 if(z<clipPlanes.y*.985){
   ao=shade(p,stepv*vec2(.82,.37),z,rad)+shade(p,stepv*vec2(-.37,.82),z,rad)
     +shade(p,stepv*vec2(.55,-1.96),z,rad*1.8)+shade(p,stepv*vec2(1.96,.55),z,rad*1.8)
     +shade(p,stepv*vec2(3.73,-1.18),z,rad*3.1)+shade(p,stepv*vec2(1.18,3.73),z,rad*3.1);
 }
 vec3 c=texture2D(frame,p).rgb;
 c.r=texture2D(frame,p+offset).r;c.b=texture2D(frame,p-offset).b;
 c*=1.-ao*.071;
 vec3 bloom=texture2D(halo0,p).rgb*.145+texture2D(halo1,p).rgb*.125+texture2D(halo2,p).rgb*.205;
 vec3 flare=texture2D(halo2,p+pixel*vec2(19.,0.)).rgb+texture2D(halo2,p-pixel*vec2(19.,0.)).rgb;
 c+=bloom+.032*flare;
 if(showGun>.5){
   vec4 gun=texture2D(weapon,p);
   c=c*(1.-gun.a)+gun.rgb+bloom*.18;
 }
 float lum=dot(c,vec3(.2126,.7152,.0722));
 vec3 crossTone=mix(vec3(.87,.97,1.10),vec3(1.05,1.005,.944),smoothstep(.025,.53,lum));
 c=mix(c,c*crossTone,.82)*mix(1.,1.085,night);
 c=mix(vec3(lum),c,1.045);
 c*=1.-r*(.24+fp*.36+aim*.6);
 c+=vec3(.003,.005,.009)+heat*vec3(.11,.046,.007);
 c=displayCurve(c);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 c+=grain*(.004+.008*min(1.,lum));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
export function makeOptics(gl){
 const cam=new T.Camera(),plane=new T.PlaneGeometry(2,2)
 const hdr=gl.extensions.has('EXT_color_buffer_float')
 const opts={type:hdr?T.HalfFloatType:T.UnsignedByteType}
 const samples=hdr&&gl.capabilities.maxSamples>=4?4:0
 const frame=new T.WebGLRenderTarget(2,2,{...opts,samples,depthTexture:new T.DepthTexture(2,2)})
 const gun=new T.WebGLRenderTarget(2,2,{...opts,samples})
 const chain=Array.from({length:4},()=>new T.WebGLRenderTarget(2,2,{...opts,depthBuffer:false}))
 const blur=shader({image:{value:null},pixel:{value:new T.Vector2()},extract:{value:1}},band)
 const u={frame:{value:frame.texture},zbuffer:{value:frame.depthTexture},weapon:{value:gun.texture},
   halo0:{value:chain[1].texture},halo1:{value:chain[2].texture},halo2:{value:chain[3].texture},
   pressure:{value:new T.Vector4(0,0,0,0)},pixel:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()},fp:{value:0},showGun:{value:0},aim:{value:0},shock:{value:0},heat:{value:0},night:{value:0}}
 const center=new T.Vector3()
 const grade=shader(u,composite),quad=new T.Mesh(plane,blur)
 quad.frustumCulled=false
 return function(w){
   const fp=w.view.fps>0,W=gl.domElement.width,H=gl.domElement.height
   frame.setSize(W,H);u.pixel.value.set(1/W,1/H)
   gl.setRenderTarget(frame);gl.clear();gl.render(w.scene,w.cam)
   if(fp&&!w.chase){
     gun.setSize(W,H)
     gl.setRenderTarget(gun);gl.clear()
     gl.render(w.gunScene,w.gunCam)
   }
   let input=frame
   quad.material=blur
   for(let i=0;i<chain.length;i++){
     const out=chain[i]
     out.setSize(Math.ceil(W/2**(i+1)),Math.ceil(H/2**(i+1)))
     blur.uniforms.image.value=input.texture
     blur.uniforms.extract.value=i===0?1:0
     blur.uniforms.pixel.value.set(.98/input.width,.98/input.height)
     gl.setRenderTarget(out);gl.render(quad,cam)
     input=out
   }
   const front=w.front
   u.pressure.value.w=0
   if(front&&w.clock-front.start<.48){
     const t=(w.clock-front.start)/.48
     center.set(front.x,front.y,front.z).applyMatrix4(w.cam.matrixWorldInverse)
     const diameter=fp?-2*center.z*Math.tan(w.cam.fov*Math.PI/360):w.height
     if(diameter>5&&center.z<0){
       center.applyMatrix4(w.cam.projectionMatrix)
       u.pressure.value.set((1+center.x)*.5,(1+center.y)*.5,
         (1-(1-t)**2)*9*front.weight/diameter,(1-t)**2)
     }
   }
   u.clipPlanes.value.set(w.cam.near,w.cam.far)
   u.fp.value=Number(fp);u.showGun.value=Number(fp&&!w.chase);u.aim.value=w.view.ads
   u.shock.value=Math.min(1,w.shake*5);u.heat.value=w.blastHeat
   u.night.value=Number(w.map.id===3)
   quad.material=grade
   gl.setRenderTarget(null);gl.clear();gl.render(quad,cam)
 }
}
