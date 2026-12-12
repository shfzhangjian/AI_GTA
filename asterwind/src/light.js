import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {loadWorld} from './world.js'
import {treeSites,height} from './land.js'
export const mobile=matchMedia('(pointer:coarse)').matches
export function sceneKit(scene,renderer){
 const sun=new T.DirectionalLight(0xfff5db,3.2)
 scene.add(new T.HemisphereLight(0xfff9e5,0x91aece,1.55),sun,sun.target)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(mobile?1024:2048)
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:94})
 sun.shadow.normalBias=.032;sun.shadow.bias=-.00026;sun.shadow.radius=2
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 base=diffuseColor.rgb;
   float exposure=dot(reflectedLight.directDiffuse,vec3(.35,.53,.12))/max(.002,dot(base,vec3(.35,.53,.12)));
   vec3 light=mix(vec3(.34,.46,.65),vec3(.59,.70,.79),smoothstep(.01,.22,exposure));
   light=mix(light,vec3(.96,.95,.88),smoothstep(.26,.325,exposure));
   light+=vec3(.20,.15,.12)*smoothstep(.36,.9,exposure);
   float rim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.0);
   outgoingLight=base*light+vec3(.005,.011,.022)+rim*vec3(.12,.09,.034)*smoothstep(.22,.54,exposure);
   float d=length(vViewPosition);
   outgoingLight=mix(outgoingLight,vec3(.162,.512,.815),clamp((d-9.)/230.,0.,.6)*.65);
   outgoingLight=mix(outgoingLight,vec3(.628,.864,.951),smoothstep(85.,365.,d)*.64);
   #include <opaque_fragment>
   `)
 }
 const objects=loadWorld(material)
 for(const [n,o] of Object.entries(objects)){
    if(n==='tree')continue
    if(n==='clouds'||n==='falls')o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    if(n==='sanctuary'||n==='cliffs'){o.castShadow=true;o.receiveShadow=true}
    scene.add(o)
 }
 const canopy=objects.tree
 const focusDepth={value:6.55}
 canopy.material=material.clone()
 canopy.material.onBeforeCompile=sh=>{
   material.onBeforeCompile(sh)
   sh.uniforms.focusDepth=focusDepth
   sh.fragmentShader='uniform float focusDepth;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     vec2 screen=abs(vViewPosition.xy)/max(.1,vViewPosition.z);
     float keep=smoothstep(.31,.48,length(screen*vec2(.84,1.)));
     keep=max(keep,smoothstep(focusDepth-.7,focusDepth-.14,vViewPosition.z));
     if(keep<1. && keep<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
   `)
 }
 for(const [x,s,k] of treeSites){
   let o=canopy.clone()
   o.position.set(x,height(x,s)-.075,-s)
   o.rotation.y=s*.105
   o.scale.setScalar(k);o.receiveShadow=true;o.castShadow=true;scene.add(o)
 }
 for(let i=1;i<4;i++){
    let o=objects.mountains.clone()
    o.rotation.y=i*Math.PI/2;o.scale.set(1.04,.69+.22*Math.sin(i*13),1.07)
    o.position.set(80*Math.sin(i*Math.PI/2),-6,92*Math.cos(i*Math.PI/2));scene.add(o)
    o=objects.clouds.clone();o.rotation.y=i*Math.PI/2;o.position.y=13*i;scene.add(o)
 }
 let sky=new T.Mesh(new T.SphereGeometry(740,32,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 dir;
   void main(){
   vec3 ray=normalize(dir);float h=max(0.,ray.y);
   vec3 c=mix(vec3(.94,.922,.714),vec3(.28,.766,.961),smoothstep(-.05,.16,h));
   c=mix(c,vec3(.028,.35,.835),smoothstep(.10,.48,h));
   c=mix(c,vec3(.016,.13,.49),smoothstep(.39,.95,h));
   float d=dot(ray,normalize(vec3(.82,.68,.28)));
   c+=vec3(1.,.76,.4)*(.33*pow(max(d,0.),10.)+1.25*pow(max(d,0.),240.)+2.*smoothstep(.9992,.99935,d));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-9;sky.frustumCulled=false;scene.add(sky)
 let water=makeLake()
 scene.add(water)
 const waterfall=objects.falls
 waterfall.material.onBeforeCompile=sh=>{
   sh.uniforms.time=water.material.uniforms.time
   sh.vertexShader='varying vec3 at;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position;')
   sh.fragmentShader='varying vec3 at;uniform float time;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    float k=sin(at.y*1.77+time*6.+sin(at.x*24.)*4.);
    outgoingLight = mix(outgoingLight,vec3(.9,1.,1.),.46*smoothstep(.55,.73,k));
    #include <opaque_fragment>
   `)
 }
 return {material,objects,update(t,hero,camera,arm){
    focusDepth.value=arm
    const tx=Math.round(hero.x*2)*.5,tz=Math.round(hero.z*2)*.5
    sun.target.position.set(tx,0,tz); sun.position.set(tx+32,27,tz+11)
    sky.position.copy(camera.position);objects.clouds.position.x=7*Math.sin(t*.088)
    water.material.uniforms.time.value=t
 }}
}
function makeLake(){
 let opts={
   ...Reflector.ReflectorShader,
   uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0}},
   vertexShader:`uniform mat4 textureMatrix;varying vec4 proj;varying vec3 point;
   void main(){proj=textureMatrix*vec4(position,1.);point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
   fragmentShader:`uniform float time;uniform sampler2D tDiffuse;varying vec4 proj;varying vec3 point;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   void main(){
    vec2 q=point.xz;float dist=length(point-cameraPosition);
    float r=noise(q*vec2(.67,3.9)+vec2(-time*.54,time*.67));
    float f=noise(q*vec2(1.42,6.6)+vec2(time*.42,-time*.73));
    float k=.57*r+.43*f;
    vec2 uv=proj.xy/proj.w+vec2(.009*(f-.5),.037*(k-.5));
    vec3 ref=texture2D(tDiffuse,clamp(uv,0.,1.)).rgb;
    vec3 base=mix(vec3(.009,.34,.49),vec3(.075,.677,.75),smoothstep(.1,.96,k));
    vec3 c=mix(base,ref*vec3(.68,.9,.93),.37+.21*smoothstep(8.,94.,dist));
    c+=vec3(.038,.133,.132)*smoothstep(.63,.65,k);
    c+=vec3(.84,1.,.87)*smoothstep(.825,.864,k)* (1.-smoothstep(48.,96.,dist));
    c=mix(c,vec3(.54,.857,.91),smoothstep(90.,340.,dist));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }
 let o=new Reflector(new T.PlaneGeometry(1100,1100),{shader:opts,textureWidth:mobile?384:768,textureHeight:mobile?240:432,multisample:0,clipBias:.002})
 o.rotation.x=-Math.PI/2;o.position.set(0,-9.5,-30);o.name='天镜湖'
 return o
}
