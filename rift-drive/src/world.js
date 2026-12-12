import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const norm=(x,y,z)=>vec(x,y,z).normalize();
export function rng(n=71){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}

function noiseTexture(){
  const rand=rng(),data=new Uint8Array(256*256);
  for(let i=0;i<data.length;i++)data[i]=rand()*255;
  const tex=new T.DataTexture(data,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

const noiseCode=`
  uniform sampler2D grain;
  uniform float clock;
  uniform vec3 solar;
  varying vec3 vP;
  float noise(vec2 p){return texture2D(grain,(p+.5)/256.).x;}
  float fbm(vec2 p) {
    float f=0.;
    mat2 m=mat2(1.72,1.16,-1.16,1.72);
    f+=noise(p)*.5; p=m*p+33.;
    f+=noise(p)*.25; p=m*p-12.;
    f+=noise(p)*.125; p=m*p-64.;
    f+=noise(p)*.065; p=m*p+32.;
    f+=noise(p)*.035;
    return f;
  }
`;
const vert=`
  varying vec3 vP;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    vP=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`;
function atmosphere(scene) {
  const uniforms={clock:{value:0},grain:{value:noiseTexture()},solar:{value:norm(-.18,.25,-1)}};
  const sky=new T.Mesh(new T.SphereGeometry(4200,40,24),new T.ShaderMaterial({
    uniforms, side:T.BackSide,depthWrite:false,
    vertexShader:vert,
    fragmentShader:noiseCode+`
    void main(){
      vec3 d=normalize(vP-cameraPosition);
      float h=max(d.y,0.);
      float s=length(d-solar);
      float warmth=exp(-1.7*s);
      vec3 horizon=mix(vec3(.38,.27,.46),vec3(1.4,.42,.14),warmth);
      vec3 c=mix(horizon,vec3(.034,.095,.26),smoothstep(.025,.46,h));
      c=mix(c,vec3(.012,.041,.154),smoothstep(.48,1.,h));
      c+=vec3(1.,.2,.038)*warmth*.75;
      vec2 uv=d.xz/(.14+h)*vec2(1.5,3.)+vec2(clock*.008,clock*.003);
      vec2 q=uv*1.7+vec2(103.,61.);
      float f=fbm(q+fbm(uv)*1.3);
      float edge=smoothstep(.41,.62,f);
      float thick=smoothstep(.5,.77,f);
      vec3 cl=mix(vec3(.19,.18,.30),vec3(.047,.085,.18),thick);
      cl+=vec3(.99,.32,.136)*warmth*(1.-thick)*1.75;
      cl+=vec3(.6,.23,.17)*pow(1.-thick,4.)*(.36+warmth);
      c=mix(c,cl,edge*smoothstep(-.01,.19,h)*.93);
      c+=vec3(.65,.14,.012)*exp(-s*6.);
      c+=vec3(1.,.31,.04)*exp(-s*20.)*1.65;
      c+=vec3(5.,3.1,1.3)*(1.-smoothstep(.051,.052,s))*(1.-edge*.69);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  sky.frustumCulled=false; sky.renderOrder=-1000; scene.add(sky);
  const sea=new T.Mesh(new T.PlaneGeometry(7500,7500),new T.ShaderMaterial({
    uniforms, vertexShader:vert,
    fragmentShader:noiseCode+`
    void main(){
      vec3 v=vP-cameraPosition;
      vec3 d=normalize(v);
      vec2 p=vP.xz*vec2(.034,.11);
      float w=fbm(p+vec2(clock*.14,0.))+fbm(p*2.7-vec2(0.,clock*.25))*.35;
      vec3 c=mix(vec3(.014,.049,.102),vec3(.103,.215,.352),w);
      float light=pow(max(dot(normalize(d.xz),normalize(solar.xz)),0.),24.);
      c+=vec3(1.,.34,.11)*light*(.16+smoothstep(.69,.91,w)*2.);
      c=mix(c,vec3(.46,.37,.46),smoothstep(190.,2400.,length(v)));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  sea.rotation.x=-Math.PI/2;sea.position.y=-2;scene.add(sea);
  const rand=rng(153);
  for (let k=0;k<2;k++){
    const positions=[],indices=[];
    for(let i=0;i<=400;i++){
      const a=i*Math.PI/200,r=1580+rand()*225+k*700;
      const y=40+145*Math.pow(Math.sin(a*4+k),2)+Math.sin(a*33)*38+rand()*44+k*65;
      for(let j=0;j<4;j++){
        const rn=r+j*123;
        positions.push(Math.sin(a)*rn,[-3,y*.48,y,-8][j],-Math.cos(a)*rn);
        if(j&&i){const f=i*4+j;indices.push(f-5,f-1,f,f-5,f,f-4)}
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    scene.add(new T.Mesh(g,new T.MeshLambertMaterial({color:k?0xb78d93:0x756882,flatShading:true,side:T.DoubleSide})));
  }
  const farCanvas=document.createElement('canvas');farCanvas.width=128;farCanvas.height=256;
  const facade=farCanvas.getContext('2d');facade.fillStyle='#3c4664';facade.fillRect(0,0,128,256);
  for(let y=1;y<255;y+=9){
    facade.fillStyle='#22273a';facade.fillRect(0,y,128,6);
    for(let x=1;x<128;x+=8)if(rand()<.31){
      facade.fillStyle=rand()<.38?'#ffce95':'#89bbe1';facade.fillRect(x,y,6,4)
    }
  }
  const shore=new T.Mesh(new T.RingGeometry(1455,2020,96),new T.MeshLambertMaterial({color:0x34405b}));
  shore.rotation.x=-Math.PI/2;shore.position.y=-.7;scene.add(shore);
  const farMap=new T.CanvasTexture(farCanvas);farMap.colorSpace=T.SRGBColorSpace;
  const skyline=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({map:farMap}),630);
  const mat=new T.Matrix4();
  for(let i=0;i<skyline.count;i++){
    const a=Math.PI*2*rand(),r=1496+rand()*356,h=28+rand()**3*141+Math.cos(a*8)*20;
    mat.makeScale(24+rand()*25,h,21+rand()*26).setPosition(Math.sin(a)*r,h/2-2,Math.cos(a)*r);
    skyline.setMatrixAt(i,mat);
  }
  scene.add(skyline);
  return (time,cam)=>{sky.position.copy(cam.position);uniforms.clock.value=time};
}

// A hand-painted lighting panorama made in memory keeps the chrome readable from every heading.
function environment(renderer,scene) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);
  ['#476bb8','#85b5fc','#ffe6c3','#636581','#1c2133','#6c7090'].forEach((c,i)=>g.addColorStop([0,.32,.485,.508,.64,1][i],c));
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
  const rand=rng();
  for(let x=0;x<1024;){
    const w=14+rand()*51,h=40+rand()*113;
    ctx.fillStyle=['#252743','#343948','#44568a','#0d1229'][Math.floor(rand()*4)];
    ctx.fillRect(x,268-h,w,h+25);
    ctx.fillStyle=rand()>.4?'#ffeed5':'#a6dfff';ctx.fillRect(x,268-h,3,h);
    x+=w+rand()*32;
  }
  ctx.fillStyle='#ffffff';ctx.fillRect(0,92,1024,15);ctx.fillRect(12,185,160,41);ctx.fillRect(677,148,232,46);
  const pano=new T.CanvasTexture(canvas);pano.colorSpace=T.SRGBColorSpace;pano.mapping=T.EquirectangularReflectionMapping;
  const generator=new T.PMREMGenerator(renderer);
  const map=generator.fromEquirectangular(pano);
  scene.environment=map.texture;scene.environmentIntensity=1.18;
  pano.dispose();generator.dispose();
}

export function createWorld(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.97;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const camera=new T.PerspectiveCamera(57,1,.16,5100);
  const scene=new T.Scene();
  scene.fog=new T.FogExp2(0xbc90a0,.00123);
  const updateSky=atmosphere(scene);
  environment(renderer,scene);
  const sun=new T.DirectionalLight(0xffd3a0,3.6);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-79,right:79,top:79,bottom:-79,near:1,far:640});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00018;sun.shadow.normalBias=.098;
  const rim=new T.DirectionalLight(0x92d9ff,1.95);
  rim.position.set(1,.65,.6);
  scene.add(sun,sun.target,rim,new T.HemisphereLight(0xc0d9ff,0x8b788d,1.05));
  const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
  let low=dbg&&/swift|llvmpipe|basic render/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
  const composer=new EffectComposer(renderer,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}));
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.125,.18,1.3);
  composer.addPass(new RenderPass(scene,camera));
  composer.addPass(bloom);composer.addPass(new OutputPass());
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt((low?865000:2650000)/(innerWidth*innerHeight)));
    renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
    composer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio));
  }
  function quality(reduced) {
    low=reduced;sun.castShadow=!low;resize();
  }
  quality(!!low);
  addEventListener('resize',resize);
  const lightOffset=norm(-.28,.42,-1).multiplyScalar(350);
  function render(time,p,dir){
    updateSky(time,camera);
    sun.target.position.copy(p).addScaledVector(dir,28);
    sun.target.position.y=Math.min(42,p.y*.58);
    sun.position.copy(sun.target.position).add(lightOffset);
    if(low)renderer.render(scene,camera);else composer.render();
  }
  return {scene,camera,renderer,render,quality,low};
}
