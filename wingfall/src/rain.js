import * as T from 'three'
import {random,smooth} from './flight.mjs'

// Planar reflection of the actual city and moving traffic. Reflect the
// optical basis across the road plane and project the hit point a second time.
export function boulevard(g,atlas,root,weather,place){
 const wet=weather==='rain',gold=weather==='dusk',china=place!=='paris'
 const target=wet?new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}):null
 const reflected=new T.PerspectiveCamera(),forward=new T.Vector3(),up=new T.Vector3(),proj=new T.Matrix4()
 const uniforms={atlas:{value:atlas},image:{value:target?.texture||atlas},mirror:{value:proj},uClock:{value:0},gloss:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,defines:{WET:+wet,SUNSET:+gold,CHINA:+china},vertexShader:`
 varying vec3 P;varying vec2 v;
 void main(){P=position;v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
 `,fragmentShader:`
 varying vec3 P;varying vec2 v;
 uniform sampler2D atlas,image;uniform mat4 mirror;uniform float uClock,gloss;
 float hash(vec2 u){return fract(52.982*fract(dot(u,vec2(.06711056,.00583715))));}
 void main(){
  vec2 d=vec2(P.x-36.,-P.z);
  vec3 rgb=texture2D(atlas,v).rgb;
  vec3 view=normalize(cameraPosition-P);
  float dist=distance(cameraPosition,P);
  #if CHINA == 1
   float shade=1.-.64*(1.-smoothstep(4.,7.,min(abs(d.y-5650.),abs(d.y-5760.))));
   rgb*=shade;
  #endif
  #if SUNSET == 1
   float side=smoothstep(-1.,.4,sin(.081*d.y+d.x*.04));
   rgb*=mix(vec3(.41,.51,.76),vec3(1.24,.664,.41),side);
   rgb+=vec3(1.,.38,.084)*pow(max(0.,dot(reflect(-view,vec3(0,1,0)),normalize(vec3(-.48,.25,-.86)))),42.)*.36;
  #endif
  #if WET == 1
   float rough=hash(floor(P.xz*22.));
   float puddle=sin(.73*d.x+.72*sin(.72*d.y))*.56+sin(2.43*d.y+4.87*d.x)*.30+rough*.32;
   vec4 q=mirror*vec4(P,1.);vec2 st=q.xy/max(.01,q.w)*.5+.5;
   vec2 u=P.xz*3.24;
   float k=hash(floor(u)),f=fract(uClock*1.8+k);
   float wave=sin(33.*(length(fract(u)-.5)-f*.43))*(1.-f)*step(.76,k);
   st+=vec2(hash(floor(P.xz*14.1))-.5,(rough-.5)*1.9+wave)*(.0008+.0044*smoothstep(-.62,.66,puddle));
   vec2 smear=vec2(.00037,.0025+.008*rough);
   vec3 sceneLight=texture2D(image,st).rgb*.34;
   for(int i=1;i<=3;i++){
     vec2 offset=smear*float(i)*.57;
     sceneLight+=.11*(texture2D(image,st+offset).rgb+texture2D(image,st-offset).rgb);
   }
   float fresnel=.17+.65*pow(1.-max(0.,view.y),2.35);
   rgb*=vec3(.084,.119,.2)*(.66+rough*.45);
   vec3 city=mix(vec3(.058,.077,.14),min(sceneLight,vec3(4.)),gloss);
   rgb+=city*fresnel*(.56+.21*rough+.38*smoothstep(-.15,.29,puddle));
   float lamp=pow(.5+.5*cos(.41*d.y+.39*d.x),6.)*exp(-.047*abs(10.-abs(d.x)));
   rgb+=lamp*vec3(.089,.049,.026);
   rgb=mix(rgb,vec3(.032,.064,.13),1.-exp(-dist*.0017));
  #endif
  gl_FragColor=vec4(rgb,1.);
 }`})
 const road=new T.Mesh(g,mat)
 road.name='Avenue | mirror';root.add(road)
 function reflect(renderer,scene,cam,s,t,high){
  if(!wet)return
  uniforms.uClock.value=t
  const weight=uniforms.gloss.value=smooth(5220,5470,s)*(1-smooth(5870,5910,s))
  if(weight<.002||cam.position.y<198.15)return
  const h=high?456:234
  target.setSize(Math.ceil(h*cam.aspect),h)
  cam.getWorldDirection(forward);forward.y*=-1
  up.set(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1
  reflected.up.copy(up);reflected.position.copy(cam.position);reflected.position.y=396.16-cam.position.y
  reflected.lookAt(forward.add(reflected.position))
  reflected.projectionMatrix.copy(cam.projectionMatrix)
  reflected.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
  reflected.layers.set(5);reflected.updateMatrixWorld()
  proj.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
  const prior=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate
  renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target)
  renderer.render(scene,reflected);renderer.setRenderTarget(prior);renderer.shadowMap.autoUpdate=shadow
 }
 reflect.dispose=()=>target?.dispose()
 return reflect
}

export function rainfall(scene){
 const rng=random(318),n=3750,xyz=new Float32Array(n*6),seed=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  const x=rng(),y=rng(),z=rng()
  xyz.set([x,y,z,x,y,z],6*i);seed[2*i]=rng();seed[2*i+1]=seed[2*i]+1
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('phase',new T.BufferAttribute(seed,1))
 const u={fall:{value:0},time:{value:0},flight:{value:new T.Vector3()}}
 const mat=new T.ShaderMaterial({uniforms:u,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`attribute float phase;uniform vec3 flight;uniform float time;varying float alpha;
 void main(){
  vec3 displacement=vec3(2.4,-14.-fract(phase)*4.,3.2)*time;
  vec3 v=(fract(position+(displacement-cameraPosition)/48.)-.5)*48.;
  alpha=smoothstep(1.,3.4,length(v))*(1.-smoothstep(12.,23.,length(v)))*(.46+.54*fract(phase));
  v+=step(1.,phase)*(flight+vec3(-2.,16.,-3.))*(.003+.007*fract(phase));
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+v,1.);
 }`,fragmentShader:`varying float alpha;uniform float fall;void main(){gl_FragColor=vec4(.58,.71,.98,.32*alpha*fall);}`})
 const lines=new T.LineSegments(geo,mat);lines.frustumCulled=false;lines.renderOrder=13;lines.visible=false
 scene.add(lines)
 return (p,t,night)=>{
   lines.visible=night>.01&&p.s>4350
   if(!lines.visible)return
   u.time.value=t
   const cover=Math.min(Math.abs(p.s-5650),Math.abs(p.s-5760))
   u.fall.value=night*(.1+.9*smooth(1,10,cover))
   u.flight.value.set(Math.sin(p.heading)*Math.cos(p.gamma),-Math.sin(p.gamma),-Math.cos(p.heading)*Math.cos(p.gamma)).multiplyScalar(p.v)
 }
}
