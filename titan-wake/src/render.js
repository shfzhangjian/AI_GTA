import * as T from 'three';
import sky from './sky.jpg';

const vertexShader=`varying vec2 vUv;
void main(){ vUv=uv;gl_Position=vec4(position.xy,0.,1.); }`;
const downsample=`varying vec2 vUv;
uniform sampler2D src;
uniform vec2 texel;
uniform float bright;
void main(){
  vec2 v=texel;
  vec3 c=texture2D(src, vUv).rgb*4.;
  c+=texture2D(src,vUv+v).rgb+texture2D(src,vUv-v).rgb;
  v.x=-v.x;
  c+=texture2D(src,vUv+v).rgb+texture2D(src,vUv-v).rgb;
  c*=.125;
  if(bright>0.)c=min(vec3(6.),max(vec3(0.), c-.57));
  gl_FragColor=vec4(c,1.);
}`;
const grade=`varying vec2 vUv;
uniform sampler2D src;
uniform sampler2D nearGlow;
uniform sampler2D midGlow;
uniform sampler2D farGlow;
uniform sampler2D fogGlow;
uniform float t,boost,damage,impact,power;
uniform vec2 pixel;
vec3 soften(sampler2D map,vec2 texel){
  vec2 uv=vUv;
  vec2 a=texel*.85;
  return .25*(texture2D(map,uv+a).rgb+texture2D(map,uv-a).rgb
        + texture2D(map,uv+vec2(a.x,-a.y)).rgb + texture2D(map,uv+vec2(-a.x,a.y)).rgb);
}
void main(){
  vec2 uv=vUv,dir=uv-.5;
  float edge=dot(dir,dir)*1.9;
  float k=edge*(.0015+boost*.004+damage*.012);
  vec3 col=texture2D(src,uv).rgb;
  col.r=texture2D(src,uv-dir*k).r;
  col.b=texture2D(src,uv+dir*k).b;
  if(boost>.05){
    vec3 trail=vec3(0.);
    for(int i=1;i<6;i++)trail+=texture2D(src,uv-dir*float(i)*.008*edge*boost).rgb;
    col=mix(col,.2*trail,boost*edge*.68);
  }
  vec3 bloom=soften(nearGlow,2.*pixel)*.23+soften(midGlow,4.*pixel)*.27+
             soften(farGlow,8.*pixel)*.33+soften(fogGlow,16.*pixel)*.45;
  col+=bloom*.70;
  col=col*(1.-.39*edge*edge);
  col*=.81+.19*power;
  col+=impact*vec3(.85,.55,.22);
  col+=damage*edge*vec3(.87,.04,.023)*1.4;
  // Gentle shoulder above white. Preserve blue in shadows and red in hot enamel.
  vec3 x=max(vec3(0.),col-.68);
  col=min(col,vec3(.68))+x/(1.+2.8*x);
  col=pow(max(vec3(.00001),col),vec3(.47));
  float l=dot(col,vec3(.22,.69,.09));
  col=mix(vec3(l),col,1.12);
  col=(col-.4)*1.065+.394;
  col+=vec3(-.009,.006,.018)*max(.0,1.-l*1.5);
  float n=fract(52.982*fract(dot(gl_FragCoord.xy+fract(t)*58.,vec2(.06711,.005837))));
  col+=(n-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;
function post(r,full){
  const high=r.extensions.has('EXT_color_buffer_float');
  const tex=depth=>new T.WebGLRenderTarget(8,8,{type:high?T.HalfFloatType:T.UnsignedByteType,
    depthBuffer:depth, samples:depth && full ? Math.min(r.capabilities.maxSamples,4):0});
  const source=tex(true),mips=[tex(false),tex(false),tex(false),tex(false)];
  const plane=new T.PlaneGeometry(2,2),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=(frag,props)=>new T.ShaderMaterial({vertexShader,fragmentShader:frag,depthTest:false,
    depthWrite:false,uniforms:Object.fromEntries(Object.entries(props).map(([k,value])=>[k,{value}]))});
  const down=mat(downsample,{src:source.texture,texel:new T.Vector2(),bright:1});
  const output=mat(grade,{src:source.texture,nearGlow:mips[0].texture,midGlow:mips[1].texture,
    farGlow:mips[2].texture,fogGlow:mips[3].texture,pixel:new T.Vector2(),t:0,damage:0,impact:0,power:1,boost:0});
  const quad=new T.Mesh(plane,down);quad.frustumCulled=false;
  return {
    size(w,h){
      source.setSize(w,h);output.uniforms.pixel.value.set(1/w,1/h);
      mips.forEach((target,i)=>target.setSize(w>>(i+1),h>>(i+1)))
    },
    render(scene,camera,cockpit,s){
      r.info.reset();r.setRenderTarget(source);r.clear();r.render(scene,camera);
      r.clearDepth();r.render(cockpit.scene,cockpit.camera);
      let prev=source;
      quad.material=down;
      for(const target of mips){
        down.uniforms.src.value=prev.texture;down.uniforms.texel.value.set(1/prev.width,1/prev.height);
        down.uniforms.bright.value=prev===source?1:0;
        r.setRenderTarget(target);r.render(quad,cam);prev=target;
      }
      quad.material=output;
      for(const key of ['damage','impact','power','boost'])output.uniforms[key].value=s[key];
      output.uniforms.t.value=s.time;
      r.setRenderTarget(null);r.render(quad,cam);
    }
  }
}
export async function makeView(canvas,full){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false});
  renderer.autoClear=false;renderer.info.autoReset=false;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(64,16/9,.55,4200);
  const skyTexture=await new T.TextureLoader().loadAsync(sky);
  skyTexture.mapping=T.EquirectangularReflectionMapping;skyTexture.colorSpace=T.SRGBColorSpace;
  scene.background=scene.environment=skyTexture;
  scene.environmentIntensity=.75;
  scene.fog=new T.FogExp2(0xffcfab,.00145);
  const key=new T.DirectionalLight(0xffda9c,2.72);
  key.position.set(-.48,.26,-1);
  const blue=new T.DirectionalLight(0xa8d9ff,1.32);blue.position.set(.8,.54,.9);
  const fill=new T.HemisphereLight(0xd5ecff,0x847273,1.75);
  scene.add(key,blue,fill);
  const fx=post(renderer,full);
  function resize(w,h){
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    fx.size(w,h);
  }
  return {scene,camera,renderer,resize,key,blue,fill,render:fx.render};
}
