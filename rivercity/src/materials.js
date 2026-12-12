import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import packed from '../assets/city.bin.gz'
export async function meshes(){
 const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const view=new DataView(raw),geo={},lin=Array.from({length:256},(_,x)=>new T.Color().setRGB(x/255,0,0,T.SRGBColorSpace).r)
 let off=4
 for(let j=0;j<view.getUint32(0,true);j++){
   const id=new TextDecoder().decode(new Uint8Array(raw,off,24)).replace(/\x00/g,'')
   const nv=view.getUint32(off+24,true),nt=view.getUint32(off+28,true)
   off+=32
   const normals=off+nv*6,colors=normals+nt*3,tris=colors+nt*4
   const p=new Float32Array(nt*9),n=new Int8Array(nt*9),c=new Float32Array(nt*9),glass=new Uint8Array(nt*3)
   for(let i=0;i<nt;i++)for(let l=0;l<3;l++){
     let k=3*i+l,idx=off+6*view.getUint32(tris+k*4,true)
     for(let d=0;d<3;d++){
       p[k*3+d]=view.getInt16(idx+2*d,true)/128
       n[k*3+d]=view.getInt8(normals+3*i+d)
       c[k*3+d]=lin[view.getUint8(colors+i*4+d)]
     }
     glass[k]=view.getUint8(colors+i*4+3)
   }
   off=tris+nt*12
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3))
   g.setAttribute('normal',new T.BufferAttribute(n,3,true))
   g.setAttribute('color',new T.BufferAttribute(c,3))
   g.setAttribute('glass',new T.BufferAttribute(glass,1,true))
   g.computeBoundingBox()
   geo[id]=g
 }
 return geo
}

export function cityMaterial(night){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84})
 const heights=new T.DataTexture(new Uint8Array(28*28),28,28,T.RedFormat)
 heights.needsUpdate=true
 m.userData.heights=heights
 m.onBeforeCompile=shader=>{
   shader.uniforms.night=night
   shader.uniforms.heights={value:heights}
   shader.vertexShader='attribute float glass;varying float glazing; varying vec3 wp;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   glazing=glass;
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
      p=instanceMatrix*p;
   #endif
   wp=(modelMatrix*p).xyz;
   `)
   shader.fragmentShader='varying float glazing; varying vec3 wp; uniform float night; uniform sampler2D heights;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(.85,.24,glazing);
    `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    vec3 wnorm=inverseTransformDirection(normal,viewMatrix);
    vec3 R=reflect(normalize(wp-cameraPosition),wnorm);
    float glassSky=smoothstep(-.85,.2,R.y+.34+wp.y*.004);
    float stripe=floor((wp.x+wp.z)*.41);
    float pane=fract(sin(dot(vec2(stripe,floor(wp.y/3.12)),vec2(15.432,43.233)))*552.82);
    float variation=.82+.22*pane;
    if(glazing>.5 && abs(wnorm.y)<.2){
      float skyline=0.;
      for(int i=0;i<9;i++){
         vec3 samplePoint=wp+R*(20.+float(i)*11.);
         vec2 p=samplePoint.xz/42.+14.;
         if(samplePoint.y<0.||any(lessThan(p,vec2(0.)))||any(greaterThanEqual(p,vec2(28.))))break;
         float h=texture2D(heights,p/28.).r*255.;
         if(h>samplePoint.y && max(abs(fract(p.x)-.5),abs(fract(p.y)-.5))<.315){
           skyline=(1.-float(i)*.065)*(.66+.22*step(.76,fract(samplePoint.y/3.4)));
           break;
         }
      }
      glassSky=clamp(glassSky+.14*sin(1.8*R.x+2.*R.z)+.08*sin(6.*R.y+3.*R.x)-skyline*.57,0.,1.);
      variation*=1.-skyline*.22;
    }
    diffuseColor.rgb*=mix(1.,variation*(.57+.73*glassSky),glazing);
    vec3 sky=mix(vec3(.025,.082,.13),vec3(.27,.48,.63),glassSky);
    totalEmissiveRadiance+=glazing*sky*(.19+.09*variation)*(1.-night*.95);
    totalEmissiveRadiance+=night*glazing*(1.-abs(wnorm.y))*step(4.,wp.y)*step(.55,pane)*mix(vec3(.41,.62,.86),vec3(1.,.63,.26),smoothstep(.64,.89,pane))*(.23+.78*pane);
    if(wp.y>7.4&&wp.y<8.1&&diffuseColor.r>.9&&diffuseColor.g>.84)totalEmissiveRadiance+=night*vec3(3.,1.87,.8);
    vec2 tile=mod(wp.xz,42.)-21.;
    float street=1.-smoothstep(.0,13.,length(abs(tile)-vec2(9.85,16.2)));
    if(wp.y<.35)totalEmissiveRadiance+=night*street*street*vec3(.158,.094,.03);
    diffuseColor.rgb*=mix(.79,1.,smoothstep(.12,6.,wp.y));
    `)
 }
 return m
}

export function riverMesh(night){
 const sh=Reflector.ReflectorShader
 const shader={...sh,vertexShader:sh.vertexShader.replace('void main() {','varying vec2 surface; void main() { surface=position.xy;'),
 fragmentShader:`uniform sampler2D tDiffuse;
 varying vec4 vUv;
 varying vec2 surface;
 uniform float clock;
 uniform float night;
 float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
   vec2 uv=surface*vec2(.42,1.8);
   float r=noise(uv*.76+vec2(-clock*.53,clock*.31));
   float h=noise(uv*1.7-r-vec2(clock*.87,clock*.22));
   float k=noise(uv*.14+clock*.25);
   vec3 mirror=texture2D(tDiffuse,vUv.xy/vUv.w+vec2(.012*(r-.5),.029*(r+h-1.))).rgb;
   float shore=pow(clamp(abs(surface.y)/63.,0.,1.),5.);
   vec3 water=mix(vec3(.014,.162,.239),vec3(.054,.42,.423),shore*.74);
   water*=.82+.13*k+.14*r+.1*h;
   float sun=smoothstep(.78,.96,.65*r+.35*h)*.54;
   vec3 col=mix(water,mirror,.29+.09*k)+sun;
   col=mix(col,vec3(.007,.032,.062)+mirror*.44+sun*.08,night);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`}
 const obj=new Reflector(new T.PlaneGeometry(5200,126),{shader,textureWidth:1024,textureHeight:600,multisample:0,clipBias:.0003})
 obj.position.set(0,-5,231);obj.rotation.x=-Math.PI/2
 obj.material.uniforms.clock={value:0}
 obj.material.uniforms.night=night
 const render=obj.onBeforeRender
 obj.onBeforeRender=function(...args){if(obj.dirty){obj.dirty=false;render.apply(obj,args)}}
 obj.dirty=true
 return obj
}

// Depth-aware contact shadows in view space. The MSAA depth buffer stays on the GPU.
export function composite(renderer,scene,camera){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:4})
 let mat=new T.ShaderMaterial({
 uniforms:{img:{value:target.texture},depth:{value:target.depthTexture},inv:{value:camera.projectionMatrixInverse},size:{value:new T.Vector2()},strength:{value:1}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D img,depth; uniform mat4 inv; uniform vec2 size;uniform float strength; varying vec2 st;
 vec3 pos(vec2 uv){vec4 v=inv*vec4(uv*2.-1.,texture2D(depth,uv).x*2.-1.,1.);return v.xyz/v.w;}
 void main(){
    vec3 col=texture2D(img,st).rgb;
    vec3 p=pos(st);
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 N=normalize(cross(dx,dy));
    float a=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.28318;
    float occ=0.;
    float radius=clamp(size.y*14./(-p.z),4.,32.);
    for(int j=0;j<14;j++){
      float f=(float(j)+.6)/14.;
      vec2 sampleUV=st+vec2(cos(a),sin(a))*max(1.3,f*f*radius)/size;
      vec3 delta=pos(sampleUV)-p;
      float d=length(delta);
      occ+=max(0.,dot(N,delta)/max(.01,d)-.10)*max(0.,1.-d/24.);
      a+=2.39996;
    }
    col*=1.-min(.46,occ*.112)*strength;
    col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.083);
    vec2 v=st-.5;
    col*=1.04-.39*dot(v,v);
    gl_FragColor=vec4(max(col,vec3(0.)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`,depthWrite:false,depthTest:false})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 quad.frustumCulled=false
 return {
  resize(w,h,high){target.samples=high?4:0;target.setSize(w,h);mat.uniforms.size.value.set(w,h);mat.uniforms.strength.value=high?1:0},
  draw(high){
    if(!high){renderer.render(scene,camera);return}
    renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
    renderer.render(quad,ortho)
  }
 }
}
