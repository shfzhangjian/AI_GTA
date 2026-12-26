import {createClouds} from './clouds.js'
import * as T from 'three'
import {height,portal,noise,landmarks} from './terrain.mjs'
import {mix,clamp,random,center,path,smooth} from './flight.mjs'
const V=T.Vector3,{abs,sqrt,sin,cos,pow,max,min}=Math

const fogGL=`
uniform vec3 sun;
uniform vec3 haze;
uniform vec3 lightColor;
uniform float dusk,storm;
vec3 mist(vec3 col,vec3 P){
 vec3 d=P-cameraPosition;
 float v=length(d);
 float f=1.-exp(-v*mix(.000365,.000236,smoothstep(600.,2450.,P.y)));
 float angle=pow(max(dot(normalize(d),sun),0.),6.);
 vec3 h=mix(haze*.66,haze*1.18,smoothstep(390.,3800.,v))+vec3(.89,.43,.13)*angle*(1.-storm);
 col*=mix(vec3(1.),vec3(.041,.074,.15),storm);
 vec3 result=mix(col,h,f);
 // Match the far shore to the cloud deck instead of drawing the sea plane's edge.
 vec3 horizon=mix(vec3(.79,.95,1.16),vec3(.71,.216,.108)+vec3(.43,.16,.046)*angle,dusk);
 horizon=mix(horizon,vec3(.064,.102,.15),storm);
 return mix(result,horizon,smoothstep(1850.,6100.,v));
}`
const rockFrag=`
varying vec3 P,N;
varying float lightVal;
varying float occlusion;
uniform vec4 suitShadow;uniform vec2 orientation;
uniform sampler2D rock,cliff,bump,meadow,snow;
`+fogGL+`
vec3 tri(sampler2D tex,vec3 p,vec3 w){
 return texture2D(tex,p.zy).rgb*w.x+texture2D(tex,p.xz).rgb*w.y+texture2D(tex,p.xy).rgb*w.z;
}
void main(){
 vec3 g=normalize(cross(dFdx(P),dFdy(P)));
 vec3 n=normalize(N);
 g*=dot(g,n)<0.?-1.:1.;
 n=normalize(mix(n,g,mix(.26,.072,smoothstep(430.,1340.,length(P-cameraPosition)))));
 vec3 f=pow(abs(n),vec3(4.));
 f/=max(.001,f.x+f.y+f.z);
 vec3 p=P; p.y+=p.x*.19+sin(p.z*.041)*2.1;
 vec3 tex=tri(rock,p*.045,f);
 vec3 coarse=tri(cliff,p*.0079,f);
 vec3 fine=tri(rock,vec3(p.z,p.y,-p.x)*.241,f.zyx);
 vec2 detail=tri(bump,p*.045,f).xy*2.-1.;
 detail+=.37*(tri(bump,p*.239,f).xy*2.-1.);
 vec3 tnormal=f.z*vec3(detail.x,detail.y,0.)+f.x*vec3(0.,detail.y,detail.x)+f.y*vec3(detail.x,0.,detail.y);
 float rough=clamp(1.64*(.58*tex.r+.28*coarse.g+.14*fine.r)-.26,.09,.92);
 float shade=clamp(.56+coarse.r+(fine.r-.54)*.89,.19,1.68);
 vec3 stone=mix(vec3(.085,.09,.099),vec3(.59,.557,.517),rough)*shade;
 stone+=vec3(.088,.047,.013)*max(0.,coarse.r-coarse.b);
 float slope=n.y+tnormal.y*.29+detail.x*.088+(tex.r-.42)*.18;
 float grasses=smoothstep(.50,.82,slope)*(1.-smoothstep(1270.,1770.,P.y-tex.r*114.));
 #ifdef USE_INSTANCING
 grasses*=.12;
 #endif
 // Multiscale grass patches with offset and differently oriented samples.
 vec2 meander=texture2D(cliff, P.zx*.0046).rg-.49;
 vec2 tuft=P.xz+.87*meander;
 vec3 tufts=texture2D(meadow,tuft*.151).rgb;
 vec3 meadowA=texture2D(meadow,tuft*.056).rgb;
 vec2 roll=mat2(.812,-.583,.583,.812)*tuft;
 vec3 meadowB=texture2D(meadow,roll*.033).rgb;
 vec3 grassesFar=texture2D(meadow,roll.yx*.008).rgb;
 float blend=smoothstep(.32,.69,coarse.r+meander.x*.52);
 vec3 field=mix(meadowA,meadowB,blend)*.65+tufts*.16+grassesFar*.19;
 field*=mix(vec3(.71,.854,.837),vec3(1.15,1.11,.95),smoothstep(.24,.64,grassesFar.r+.36*meander.y));
 float strand=1.-smoothstep(2.,7.,P.y);
 float snowLine=P.y+239.*(coarse.r-.5)+133.*(tex.r-.5)+74.*(fine.r-.5);
 float ice=smoothstep(1470.,1745.,snowLine)*smoothstep(.39,.75,slope+min(.205,(snowLine-1740.)*.000145)+(coarse.r-.53)*.57);
 float mask=texture2D(snow,P.xz*.143).r;
 vec3 turf=field*field*vec3(.84,1.045,.66)*(.39+coarse.r*1.07);
 vec3 base=mix(stone*stone,turf,grasses);
 base=mix(base,vec3(.32,.255,.16)*(.52+tex.r),strand);
 vec3 crystal=vec3(.74,.825,.94)*(.31+.45*mask+.36*fine.g+.085*coarse.r);
 base=mix(base,crystal,ice);
 vec3 normal=normalize(n+tnormal*mix(.82,.15,ice));
 float dif=max(0.,dot(normal,sun))*lightVal;
 float ao=(.61+.39*max(n.y,0.))*occlusion;
 vec3 amb=vec3(.285,.427,.594)*ao;
 vec3 col=base*(amb+lightColor*1.63*dif);
 col+=vec3(.12,.16,.18)*ice*pow(max(0.,dot(normal,normalize(sun+normalize(cameraPosition-P)))),14.)*lightVal;
 // FOREST_SHADE
 float below=suitShadow.y-P.y;
 if(below>0.&&below<30.&&suitShadow.w>.01){
 vec2 shadowDelta=P.xz-suitShadow.xz+sun.xz*(below/sun.y);
 vec2 local=mat2(orientation.x,orientation.y,-orientation.y,orientation.x)*shadowDelta;
 float feather=.11+below*.033;
 float wing=max(abs(local.x)-clamp(.67-.45*local.y,.29,.92),max(-.51-local.y+.21*abs(local.x),local.y-.89));
 float head=length(local*vec2(1.,.23))-.224;
 float shape=1.-smoothstep(-feather,feather,min(wing,head));
 col*=1.-shape*suitShadow.w*(1.-smoothstep(3.,26.,below));
 }
 gl_FragColor=vec4(mist(col,P),1.);
}`
export function sunlight(x,y,s){
 let lit=1
 for(let r=6;r<1170;r*=1.96){
 let diff=height(x-r,s+r*.49)-y-r*.91
 lit=min(lit,1-smooth(-.14,.096,diff/r)*.963)
 if(lit<=.038)break
 }
 return lit
}
export function terrain(scene,uniforms,cache){
 let pixel=0
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 varying vec3 P,N;
 attribute float shade;
 varying float lightVal,occlusion;
 void main(){
 #ifdef USE_INSTANCING
 P=(instanceMatrix*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(instanceMatrix)))*normal);
 lightVal=instanceColor.r;
 occlusion=mix(.42,1.,smoothstep(-.60,.95,position.y))*instanceColor.g;
 #else
 P=position; N=normal;
 lightVal=shade;
 occlusion=.81+.19*shade;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:rockFrag})
 mat.name='Mountain'
 let xx=[0]
 for(let x=2.5;x<=10200;x+=x<90?2.5:x<240?5:x<530?11:x<1580?23:x<3000?40:83)xx.push(x)
 xx=xx.slice(1).reverse().map(x=>-x).concat(xx)
 function grid(cols,rows,point,shadows=true){
 const g=new T.BufferGeometry(),arr=new Float32Array(cols*rows*3),shade=new Float32Array(cols*rows),faces=[]
 for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
 const [x,y,z]=point(i,j)
 arr[k*3]=x;arr[k*3+1]=y;arr[k*3+2]=z
 let lit=1
 if(shadows)lit=cache?cache[pixel++]:sunlight(x,y,-z)
 shade[k]=lit
 if(i>0&&j>0)faces.push(k-cols-1,k-cols,k,k-cols-1,k,k-1)
 }
 g.setAttribute('position',new T.BufferAttribute(arr,3));g.setAttribute('shade',new T.BufferAttribute(shade,1));g.setIndex(faces)
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,mat);scene.add(mesh)
 if(shadows&&cache){
  // Submit the visible patches only. Shared normals avoid a seam on tile borders.
  mesh.visible=false
  const segments=[0,cols-1]
  for(const threshold of [-1520,-325,325,1520])segments.push(xx.findIndex(n=>n>=threshold))
  segments.sort((a,b)=>a-b)
  for(let start=0;start<rows-1;start+=180)for(let ix=1;ix<segments.length;ix++){
    const a=segments[ix-1],b=segments[ix],end=min(rows-1,start+180)
    const idx=new Uint32Array((b-a)*(end-start)*6),tile=new T.BufferGeometry(),box=new T.Box3()
    let offset=0
    const point=new T.Vector3()
    for(let j=start;j<=end;j++){
     if(j<end){
      const n=(j*(cols-1)+a)*6
      idx.set(g.index.array.subarray(n,n+6*(b-a)),offset)
      offset+=6*(b-a)
     }
     for(let i=a;i<=b;i++)box.expandByPoint(point.fromArray(arr,(j*cols+i)*3))
    }
    tile.setIndex(new T.BufferAttribute(idx,1))
    for(const [key,value] of Object.entries(g.attributes))tile.setAttribute(key,value)
    tile.boundingSphere=box.getBoundingSphere(new T.Sphere())
    scene.add(new T.Mesh(tile,mat))
  }
 }
 return mesh
 }
 // Calculate each band once, including an extra row of normals along the boundaries.
 for(const [a,b,delta] of [[-8050,-1150,23],[-1150,-150,6.25],[-150,6700,2.5],[6700,13300,30]]){
 let lines=Math.round((b-a)/delta)+1
 const dense=delta===2.5
 let xs=dense?xx:xx.filter((x,i)=>i%2===0 || abs(x)>1400)
 grid(xs.length,lines,(i,j)=>{
 const s=a+j*delta,r=xs[i],x=center(s)+r
 return [x,dense&&cache?cache[pixel++]:height(x,s),-s]
 },dense).userData.bake=dense
 }
 // A rock ridge above the tunnel, with two near-vertical portal faces.
 grid(141,41,(i,j)=>{let x=i*3-210,s=4100+3*j;return[x,portal(x,s),-s]},false)
 for(const s of [4100,4220]){
 for(const [left,right] of [[-210,-24],[-24,24],[24,210]]){
 let count=(right-left)/3+1
 grid(count,27,(i,j)=>{
 let x=left+3*(s===4100?i:count-1-i),u=j/26,y0=left===-24?821:Math.min(720,height(x,s)-52)
 let y=mix(y0,portal(x,s),u)
 let d=sin(u*Math.PI)*(noise(x*.12,y*.13)*4+noise(y*.061,x*.032)*6+3)
 return [x,y,-s+(s===4100?1:-1)*d]
 },false)
 }
 grid(25,4,(i,j)=>{
 let x=3*i-36
 return [s===4100?x:-x,mix(685,777,j/3),-s+(s===4100?-1:1)*.15]
 },false)
 }
}
function sea(scene,uniforms){
 const g=new T.PlaneGeometry(22000,14200,1,1);g.rotateX(-Math.PI/2);g.translate(0,0,-9800)
 const m=new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:fogGL+`
 uniform sampler2D bump;uniform float clock;varying vec3 P;
 void main(){
 vec2 uv=P.xz*vec2(.019,.037);
 vec3 view=normalize(cameraPosition-P);
 float t=clock*.011;
 vec2 a=texture2D(bump,uv*.25+t*.7).rg+texture2D(bump,uv*1.2-t).rg-1.;
 vec3 n=normalize(vec3(a.x*.49,1.,a.y*.51));
 float fres=pow(1.-max(0.,dot(n,view)),3.);
 vec3 spec=lightColor*pow(max(dot(n,normalize(sun+view)),0.),300.)*3.6;
 vec3 c=mix(vec3(.012,.125,.17),vec3(.29,.56,.7),fres+.07*a.y)+spec;
 gl_FragColor=vec4(mist(c,P),1.);}`})
 scene.add(new T.Mesh(g,m))
}
function findTexture(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size)
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t
}
function atmosphere(scene,uniforms){
 const sky=new T.Mesh(new T.SphereGeometry(15200,44,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:fogGL+`
 uniform sampler2D cloudNoise;
 uniform sampler2D panorama;
 varying vec3 D;
 void main(){
 vec3 n=normalize(D);float u=max(n.y,0.);
 vec3 c=mix(haze*1.13,vec3(.034,.154,.365),pow(smoothstep(0.,.67,u),.54));
 float angle=max(dot(n,sun),0.);

 vec2 ep=vec2(atan(n.z,n.x)*.159155+.5,asin(n.y)*.31831+.5);
 vec3 skyTex=texture2D(panorama,ep).rgb;
 c=mix(c,min(skyTex,vec3(2.7))*.64,smoothstep(-.04,.38,u)*.76);
 c+=vec3(1.,.48,.18)*.17*pow(1.-u,6.);
 c+=lightColor*(.25*pow(angle,6.)+.65*pow(angle,70.)+4.*pow(angle,1500.)+22.*smoothstep(.99986,.99996,angle));
 if(dusk>0.){
  vec3 upper=mix(vec3(.84,.249,.105),vec3(.072,.105,.25),smoothstep(.01,.61,u));
  float luma=clamp(dot(skyTex,vec3(.29,.55,.16)),.04,1.3);
  float litCloud=pow(luma,.52);
  vec3 bronze=upper*(.52+.70*litCloud)+vec3(.8,.23,.066)*smoothstep(.38,.86,luma)*pow(1.-u,2.);
  bronze+=vec3(1.,.395,.09)*(.33*pow(angle,10.)+1.15*pow(angle,126.)+5.*pow(angle,1330.)+14.*smoothstep(.99961,.99991,angle));
  c=mix(c,bronze,dusk);
 }
 if(storm>0.){
  float lights=pow(1.-u,9.);
  vec3 deck=vec3(.010,.021,.054)+vec3(.028,.05,.094)*min(vec3(1.),skyTex);
  deck+=lights*mix(vec3(.042,.036,.053),vec3(.052,.103,.155),.5+.5*sin(n.x*10.+n.z*6.));
  c=mix(c,deck,storm);
 }
 vec3 skyline=mix(vec3(.79,.95,1.16),vec3(.71,.216,.108)+vec3(.43,.16,.046)*pow(angle,6.),dusk);
 skyline=mix(skyline,vec3(.064,.102,.15),storm);
 c=mix(skyline,c,smoothstep(-.034,.158,n.y));
 gl_FragColor=vec4(c,1.);}`}))
 sky.renderOrder=-4;sky.frustumCulled=false;scene.add(sky)
 return createClouds(scene,uniforms)
}
export function makeWorld(scene,maps,cache){
 const skyTex=findTexture(512,(ctx,size)=>{
 const im=ctx.createImageData(size,size)
 for(let i=0;i<size*size;i++){
 const x=i%size,y=i>>9;let f=0
 for(let k=0;k<7;k++)f+=noise(x*(1<<k)/85,y*(1<<k)/85)*.55**k
 const u=.5-.5*cos(x/size*6.283),v=.5-.5*cos(y/size*6.283)
 im.data.fill((.5+f*.32*min(1,3*(u+.16))*min(1,3*(v+.16)))*255,i*4,i*4+3);im.data[i*4+3]=255
 }ctx.putImageData(im,0,0)
 })
 const uniforms={storm:{value:0},dusk:{value:0},suitShadow:{value:new T.Vector4()},orientation:{value:new T.Vector2()},panorama:{value:scene.environment},cloudNoise:{value:skyTex},sun:{value:new V(-1,.91,-.49).normalize()},haze:{value:new T.Color(.495,.629,.772)},lightColor:{value:new T.Color(1.39,1.01,.66)},clock:{value:0}}
 for(const [key,val] of Object.entries({...maps,cloudNoise:skyTex})){
 val.wrapS=val.wrapT=T.RepeatWrapping;val.anisotropy=4;uniforms[key]={value:val}
 }
 const atm=atmosphere(scene,uniforms)
 terrain(scene,uniforms,cache);sea(scene,uniforms)
 const light=new T.DirectionalLight(0xffdbaf,2.35),amb=new T.HemisphereLight(0xdceeff,0x88756a,1.27)
 scene.add(light,amb,light.target)
 light.castShadow=true
 light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:1,far:58})
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00017;light.shadow.normalBias=.008;light.shadow.radius=2
 const rim=new T.DirectionalLight(0xb9d8ff,.89);rim.position.set(3,1,-4);scene.add(rim)
 scene.fog=new T.FogExp2(0xc6def8,.00054)
 return (p,camera,t)=>{
 const weather=scene.userData.weather
 const night=uniforms.storm.value=weather?.night||0,gold=uniforms.dusk.value=weather?.gold||0
 const axis=uniforms.sun.value
 axis.set(-1+.52*gold,.91-.66*gold,-.49-.37*gold).normalize()
 uniforms.haze.value.setRGB(.495+gold*.19-night*.448,.629-gold*.224-night*.559,.772-gold*.422-night*.667)
 uniforms.lightColor.value.setRGB(1.39+.64*gold-night*1.218,1.01-.205*gold-night*.758,.66-.37*gold-night*.205)
 scene.fog.color.setRGB(.56+.32*gold-.527*night,.73-.38*gold-.658*night,.92-.75*gold-.797*night)
 scene.fog.density=.00054+.00023*gold+.00085*night
 light.color.setRGB(1-night*.6,.72-.337*gold-night*.14,.43-.31*gold+night*.57)
 amb.color.setRGB(.71-.23*gold-.34*night,.86-.22*gold-.22*night,1)
 rim.intensity=.89-.29*gold-.38*night
 uniforms.clock.value=t;const mist=atm(camera,t,p);light.target.position.set(p.x,p.y,-p.s);light.position.copy(uniforms.sun.value).multiplyScalar(24).add(light.target.position)
 let tunnel=smooth(4096,4112,p.s)*(1-smooth(4209,4229,p.s))*Number(abs(p.x)<22&&p.y<821)
 const direct=sunlight(p.x,p.y,p.s)
 const x=p.x+p.y/.91,z=-p.s+.49*p.y/.91
 const canopyShade=(smooth(1140,1440,p.s)-smooth(5150,5650,p.s))*(1-smooth(8,38,p.agl??520))
 const beam=sin(x*.45+z*.12)*.68+sin(z*.81-x*.24)*.31+sin(z*.1)*.22
 const patch=canopyShade*(.48-.84*smooth(.02,.84,beam))
 light.intensity=mix((.84+direct*2.49)*(1-.38*mist)*(1-patch),.166,tunnel)
 amb.intensity=mix((1.02-.37*patch),.55,tunnel)
 light.intensity=mix(light.intensity+.38*gold,.35,night)
 amb.intensity=mix(amb.intensity-.232*gold,.52,night)
 uniforms.suitShadow.value.set(p.x,p.y,-p.s,(.23+.46*direct)*(1-p.chute))
 uniforms.orientation.value.set(cos(p.heading),-sin(p.heading))
 scene.environmentIntensity=mix(.35-.085*gold-.26*night,.07,tunnel);return mist||0
 }
}
