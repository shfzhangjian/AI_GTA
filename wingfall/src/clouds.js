import * as T from 'three'
import {height} from './terrain.mjs'

// Propagate the horizon of every sun-facing ridge through the valley. Height
// is encoded relative to the cloud shelf so a single byte resolves ~2 metres.
function ridgeShadow(sun){
 const nx=304,nz=262,pitch=20,heights=new Float32Array(nx*nz),data=new Uint8Array(nx*nz)
 const rise=-sun.y/sun.x*pitch,shift=sun.z/sun.x
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const k=j*nx+i,x=-3650+i*pitch,s=-2430+j*pitch
  const t=j+shift,lo=Math.floor(t),f=t-lo
  let h=height(x,s)
  if(i&&lo>=0&&lo+1<nz){
   const m=lo*nx+i-1
   h=Math.max(h,heights[m]*(1-f)+heights[m+nx]*f-rise)
  }
  heights[k]=h
  data[k]=Math.round(Math.max(0,Math.min(255,(h-1890)*.5)))
 }
 const tex=new T.DataTexture(data,nx,nz,T.RedFormat,T.UnsignedByteType)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

// Tileable cellular and value fields. Padding one cell around each lattice
// makes the 27-cell distance search continuous through all six volume faces.
function weatherNoise(){
 let seed=81927
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const n=64,bytes=new Uint8Array(n*n*n*4)
 function field(m,channel,cellular){
  const d=m+2,m2=d*d,points=new Float32Array(4*m2*d)
  for(let z=0;z<m;z++)for(let y=0;y<m;y++)for(let x=0;x<m;x++){
   const o=4*(x+d*y+m2*z)
   for(let a=0;a<4;a++)points[o+a]=rand()
  }
  for(let z=0;z<d;z++)for(let y=0;y<d;y++)for(let x=0;x<d;x++){
   if(z<m&&x<m&&y<m)continue
   const from=4*(x%m+d*(y%m)+m2*(z%m)),to=4*(x+d*y+m2*z)
   for(let a=0;a<4;a++)points[to+a]=points[from+a]
  }
  let t=channel
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,t+=4){
   const X=m*x/n,Y=m*y/n,Z=m*z/n,i=X|0,j=Y|0,k=Z|0
   let u=X-i,v=Y-j,w=Z-k
   const start=4*(i+d*j+m2*k)
   if(cellular){
    let dst=2
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
     let o=start+4*(c+1+(b+1)*d+(a+1)*m2)
     let x0=points[o]+c-u,y0=points[o+1]+b-v,z0=points[o+2]+a-w
     dst=Math.min(dst,x0*x0+y0*y0+z0*z0)
    }
    bytes[t]=Math.round(Math.max(0,1-Math.sqrt(dst))*255)
   }else{
    u*=u*(3-2*u);v*=v*(3-2*v);w*=w*(3-2*w)
    let f=0
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
     let o=start+4*(d*b+m2*a)
     f+=((1-u)*points[o]+u*points[o+4])*(a?w:1-w)*(b?v:1-v)
    }
    bytes[t]=Math.round(255*f)
   }
  }
 }
 field(4,0,false);field(7,1,true);field(14,2,true);field(23,3,true)
 const noise=new T.Data3DTexture(bytes,n,n,n)
 noise.format=T.RGBAFormat;noise.type=T.UnsignedByteType
 noise.minFilter=noise.magFilter=T.LinearFilter
 noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping;noise.needsUpdate=true
 return noise
}

// Sample the broad cloud field at the helmet. The last few metres in front
// of the lens are omitted by the low-res pass, so this short path restores
// their gentle extinction without blurring the near silhouette of the suit.
function nearVeil(data,p,t){
 const {x,y,s}=p
 if(y<1994||y>2334||s>1290)return 0
 const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
 const X=64*((x-t*1.48)*.001115+.37)-.5
 const Y=64*((y-2052)*.001115+.45)-.5
 const Z=64*((-s+t*.65)*.001115+.158)-.5
 const ix=Math.floor(X),iy=Math.floor(Y),iz=Math.floor(Z)
 const fx=X-ix,fy=Y-iy,fz=Z-iz
 let body=0
 for(let i=0;i<8;i++){
  const a=i&1,b=(i>>1)&1,c=i>>2
  const k=4*((ix+a&63)+64*(iy+b&63)+4096*(iz+c&63))
  const sample=(data[k]*.96+data[k+1]*.71+data[k+2]*.37+data[k+3]*.19)/255
  body+=sample*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz)
 }
 const alt=y-2094
 body-=.96*.5+1.27*.47+Math.max(.0053*alt,-.013*(alt+12))
 body+=.315+smooth(85,440,Math.abs(x))*.239-smooth(750,1145,s)*.62
 body+=.356*(1-smooth(.02,1,((x+32)/100)**2+((710-s)/72)**2))
 return .169*smooth(-.094,.175,body)
}

const vertexShader=`
 varying vec2 coord;
 void main(){
  coord=uv;
  gl_Position=vec4(position.xy,0.,1.);
 }`
const fragmentShader=`
uniform highp sampler3D shapeMap;
uniform highp sampler2D surface,shadowMapLow;
uniform float cutNear;
uniform mat4 projectionInv,fromCamera;
uniform vec3 eye,sun,lightColor,haze;
uniform float weatherTime;
uniform vec2 clips;
varying vec2 coord;
float base(vec3 p){
 float alt=p.y-2094.;
 vec3 q=(p-vec3(weatherTime*1.48,2052.,-.65*weatherTime))*.001115;
 vec4 h=textureLod(shapeMap,q+vec3(.37,.45,.158),0.);
 float body=dot(h-vec4(.5,.47,.47,.47),vec4(.96,.71,.37,.19));
 float deck=.315+smoothstep(85.,440.,abs(p.x))*.239;
 vec2 veil=(p.xz-vec2(-32.,-710.))/vec2(100.,72.);
 deck+=.356*(1.-smoothstep(.02,1.,dot(veil,veil)));
 deck-=smoothstep(750.,1145.,-p.z)*.62;
 deck-=smoothstep(1250.,2050.,p.z)*.75;
 float cut=max(.0053*alt,-.013*(alt+12.));
 return body+deck-cut;
}
float extinction(vec3 p){
 float a=base(p);
 if(a<-.16)return 0.;
 vec3 uvw=(p+vec3(-weatherTime*1.29,7.,weatherTime*.67))*.00495;
 vec4 details=textureLod(shapeMap,uvw.yzx,0.);
 a+=dot(details-vec4(.5,.47,.47,.47),vec4(.126,.281,.176,.116));
 a+=.164*(textureLod(shapeMap,uvw*3.77,0.).g-.48);
 return smoothstep(-.021,.147,a);
}
float shade(vec3 p){
 float h0=smoothstep(-.06,.18,base(p+sun*5.));
 float h1=smoothstep(-.06,.24,base(p+sun*15.));
 float h2=smoothstep(-.06,.24,base(p+sun*42.));
 float h3=smoothstep(-.06,.24,base(p+sun*94.));
 float od=h0*.59+h1*1.15+h2*1.95+h3*2.88;
 float hMountain=1890.+510.*texture2D(shadowMapLow,(p.xz*vec2(1.,-1.)+vec2(3660.,2440.))/vec2(6080.,5240.)).r;
 float irradiance=mix(.21,.57,smoothstep(2110.,2240.,p.y))+.72*smoothstep(-48.,58.,p.y-hMountain);
 return (exp(-od)*.84+.16*exp(-od*.32))*irradiance;
}
float linearZ(float depth){
 return clips.x/(1.-depth+depth*clips.x/clips.y);
}
void main(){
 vec4 local=projectionInv*vec4(coord*2.-1.,.5,1.);
 vec3 facing=normalize(local.xyz);
 vec3 ray=mat3(fromCamera)*facing;
 vec3 t0=(vec3(-2290.,1994.,-1290.)-eye)/ray;
 vec3 t1=(vec3(2290.,2334.,2110.)-eye)/ray;
 vec3 near3=min(t0,t1),far3=max(t0,t1);
 float start=max(7.,max(near3.x,max(near3.y,near3.z)));
 float end=min(4000.,min(far3.x,min(far3.y,far3.z)));
 float z=linearZ(texture2D(surface,coord).r);
 if(z>cutNear)end=min(end,z/-facing.z);
 if(start>=end){gl_FragColor=vec4(0.);return;}
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float lengthRay=end-start,stepLen=lengthRay/54.;
 float shape=mix(.69,.05,smoothstep(0.,680.,start));
 float g=max(0.,dot(ray,sun));
 float glow=pow(g,6.);
 vec3 beam=lightColor*(1.30+.64*glow+3.8*pow(g,30.));
 vec4 accum=vec4(0.);
 for(int i=0;i<54;i++){
  float f=(float(i)+jitter)/54.;
  float ds=stepLen*(1.+shape*(f*2.-1.));
  float t=start+lengthRay*f*(1.+shape*(f-1.));
  vec3 p=eye+ray*t;
  float den=extinction(p);
  den*=1.-smoothstep(1800.,2290.,abs(p.x));
  den*=1.-smoothstep(1040.,1290.,-p.z);
  if(den>.002){
   float scattering=shade(p);
   float level=smoothstep(2040.,2200.,p.y);
   vec3 ambient=mix(vec3(.068,.109,.162),vec3(.201,.299,.436),level);
   vec3 bright=ambient+beam*scattering*(1.+.71*(1.-den));
   float air=1.-exp(-.000337*t);
   vec3 light=mix(bright,haze+glow*vec3(.4,.23,.083),air);
   float opacity=1.-exp(-den*ds*.052*(.48+.52*smoothstep(22.,138.,t)));
   accum+=vec4(light,1.)*(opacity*(1.-accum.a));
   if(accum.a>.992)break;
  }
 }
 gl_FragColor=accum;
}`

export function createClouds(scene,uniforms){
 const target=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false})
 const quad=new T.PlaneGeometry(2,2)
 const eye=new T.Vector3(),depth=new T.Vector2()
 const params={shadowMapLow:{value:ridgeShadow(uniforms.sun.value)},cutNear:{value:7},surface:{value:null},eye:{value:eye},shapeMap:{value:weatherNoise()},clips:{value:depth},
   sun:uniforms.sun,haze:uniforms.haze,lightColor:uniforms.lightColor,weatherTime:{value:0},
   projectionInv:{value:null},fromCamera:{value:null}}
 const volume=new T.ShaderMaterial({uniforms:params,vertexShader,fragmentShader,depthWrite:false,depthTest:false})
 const merge=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,
  uniforms:{mist:{value:target.texture},zref:{value:1},fade:{value:1},texel:{value:new T.Vector2()}},
  vertexShader:`
    uniform float zref;
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,zref,1.);}
  `,
  fragmentShader:`
   uniform sampler2D mist;
   uniform float fade;
   uniform vec2 texel;
   varying vec2 coord;
   void main(){
     vec4 cloud=texture2D(mist,coord)*.4;
     vec2 o=texel*.71;
     cloud+=.15*(texture2D(mist,coord+o)+texture2D(mist,coord-o)+texture2D(mist,coord+vec2(o.x,-o.y))+texture2D(mist,coord+vec2(-o.x,o.y)));
     gl_FragColor=cloud*fade;
   }`})
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const marchScene=new T.Scene(),resolveScene=new T.Scene()
 const layer=new T.Mesh(quad,volume),blend=new T.Mesh(quad,merge)
 layer.frustumCulled=blend.frustumCulled=false;blend.renderOrder=1
 marchScene.add(layer);resolveScene.add(blend)
 let active=true
 scene.userData.compositeClouds=function(renderer,rt,camera){
  if(!active||!rt.depthTexture)return
  const scale=Math.min(rt.samples?1/2:1/3,920/rt.width)
  const width=Math.ceil(rt.width*scale),height=Math.ceil(rt.height*scale)
  target.setSize(width,height)
  params.surface.value=rt.depthTexture
  params.projectionInv.value=camera.projectionMatrixInverse
  params.fromCamera.value=camera.matrixWorld
  eye.setFromMatrixPosition(camera.matrixWorld)
  depth.set(camera.near,camera.far)
  const proj=camera.projectionMatrix.elements
  // Resolve at full hardware depth around the pilot and the aircraft so
  // their silhouettes stay sharp even when the volume runs at 1/3 scale.
  const cutNear=Math.min(80,Math.max(7,Math.abs(eye.y-2164)-196))
  params.cutNear.value=cutNear
  merge.uniforms.zref.value=-proj[10]+proj[14]/cutNear
  merge.uniforms.texel.value.set(1/width,1/height)
  const clear=renderer.autoClear
  renderer.autoClear=false
  renderer.setRenderTarget(target)
  renderer.render(marchScene,ortho)
  renderer.setRenderTarget(rt)
  renderer.render(resolveScene,ortho)
  renderer.autoClear=clear
 }
 return function update(camera,t,p){
  merge.uniforms.fade.value=(1-T.MathUtils.smoothstep(p.s,2220,2880))*T.MathUtils.smoothstep(p.y,1030,1290)
  active=merge.uniforms.fade.value>.001
  params.weatherTime.value=t
  return active?nearVeil(params.shapeMap.value.image.data,p,t):0
 }
}
