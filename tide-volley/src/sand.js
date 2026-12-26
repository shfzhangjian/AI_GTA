// One unit = one metre. Marks lie below the court tape. Their tangent frame
// follows the planted foot, not the athlete's travel direction or camera.
import {
 DataTexture, RGBAFormat, LinearFilter, LinearMipmapLinearFilter,
 Mesh, ShaderMaterial, PlaneGeometry, InstancedBufferGeometry,
 InstancedBufferAttribute, DynamicDrawUsage, Vector3
} from 'three'
import {diving} from './motions.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const FOOT=0,TOES=1,SCUFF=2,SHADOW=3,PALM=4,HEEL=5
const N=128,TILES=6
let atlas

// Bake low relief into one small linear atlas. Red and green are signed
// slopes, blue is exposed darker sand, alpha the loose lip of a depression.
// The shader relights the slopes after rotating/mirroring each impression.
function relief(){
 if(atlas)return atlas
 const pixels=new Uint8Array(N*N*TILES*4),h=new Float32Array(N*N)
 let seed=1073
 function noise(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 for(let k=0;k<TILES;k++){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const a=(i+.5)*2/N-1,b=(j+.5)*2/N-1
   const x=a+.014*Math.sin(23*b+13*a)+.023*(noise()-.5)
   const y=b+.012*Math.cos(24*a-31*b)+.02*(noise()-.5)
   function pad(u,v,w,l,skew=0){
    const dx=(x-u)/w,dy=(y-v+skew*(x-u))/l
    return 1-dx*dx-dy*dy
   }
   let depth,lip
   if(k===FOOT||k===TOES||k===HEEL){
    const back=Math.max(pad(.018,-.54,.37,.247),pad(.247,-.17,.17,.41,-.19))
    const front=Math.max(pad(-.06,.286,.54,.195,.108),pad(.235,.128,.211,.21))
    let digits=-10
    for(let t=0;t<5;t++){
     const u=[-.444,-.181,.04,.234,.404][t],v=[.666,.66,.609,.543,.455][t]
     digits=Math.max(digits,pad(u,v,.133-.014*t,.104-.009*t,.15))
    }
    const f=k===HEEL?back:Math.max(front,digits,k===FOOT?back:-10)
    depth=clamp(f*1.54+.26)*(1-.28*clamp(1-Math.abs(y)*3))
    lip=clamp(1-Math.abs(f+.19)*2.36)
   }else if(k===SCUFF){
    // Side banks and parallel furrows running along the path of a skid.
    const track=x+.036*Math.sin(y*6+x*9)
    const fall=clamp((1-y*y)*1.52)
    depth=fall*clamp(1-track*track*2.32)*(.78+.19*Math.sin(track*41)+.13*Math.sin(track*93+y))
    lip=fall*clamp(1-9*Math.abs(Math.abs(track)-.64))
   }else if(k===PALM){
    let f=Math.max(pad(0,-.19,.48,.41),pad(-.44,.023,.161,.35,.52))
    for(let t=0;t<4;t++)f=Math.max(f,pad((t-1.5)*.24,.378-t*t*.012,.106,.37-t*t*.008))
    depth=clamp(f*1.57+.18)
    lip=clamp(1-Math.abs(f+.14)*2.2)
   }else{
    depth=Math.pow(clamp(1-a*a-b*b),2)
    lip=0
   }
   const idx=j*N+i
   if(k!==SHADOW){
    depth*=.69+noise()*.30
    lip*=.41+noise()*.59
   }
   h[idx]=lip*.58-depth
   const out=(j*N*TILES+k*N+i)*4
   pixels[out+2]=clamp(depth)*255
   pixels[out+3]=lip*255
  }
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
   const p=j*N+i,o=(j*N*TILES+k*N+i)*4
   pixels[o]=clamp(.502+(h[p+1]-h[p-1])*.66)*255
   pixels[o+1]=clamp(.502+(h[p+N]-h[p-N])*.66)*255
  }
 }
 atlas=new DataTexture(pixels,N*TILES,N,RGBAFormat)
 atlas.magFilter=LinearFilter;atlas.minFilter=LinearMipmapLinearFilter
 atlas.generateMipmaps=true;atlas.needsUpdate=true
 return atlas
}

const markVertex=`
 attribute vec4 centre, direction, charge;
 uniform float clock;
 varying vec2 vMap;
 varying vec2 vLight;
 varying float vWeight;
 varying float vShadow;
 void main(){
   float life=charge.y;
   float age=clock-charge.x;
   float fade=life>0.?1.-smoothstep(life*.42,life,age):1.;
   vWeight=direction.w*fade*step(-.0001,age);
   vShadow=1.-step(.25,abs(direction.z-3.));
   vec2 longitudinal=direction.xy;
   vec2 lateral=vec2(longitudinal.y,-longitudinal.x);
   vec2 p=centre.xy+lateral*position.x*abs(centre.z)-longitudinal*position.y*centre.w;
   float side=sign(centre.z);
   vec2 sun=vec2(-.8,.6);
   vLight=vec2(side*dot(lateral,sun),dot(longitudinal,sun));
   vec2 sampleUV=vec2(position.x*side,-position.y)*.475+.5;
   vMap=(sampleUV+vec2(direction.z,0.))*vec2(1./${TILES}.,1.);
   gl_Position=vWeight>.001?projectionMatrix*viewMatrix*vec4(p.x,.006,p.y,1.):vec4(2.,2.,2.,1.);
 }
`
const markFragment=`
 uniform sampler2D relief;
 varying vec2 vMap;
 varying vec2 vLight;
 varying float vWeight;
 varying float vShadow;
 void main(){
   vec4 field=texture2D(relief,vMap);
   float light=-dot(field.rg-.5,vLight);
   float trough=field.b*.61;
   float edge=field.a*.62;
   float height=clamp(field.b+field.a,0.,1.);
   float value=mix(edge-trough+1.5*light*height,-field.b,vShadow);
   float alpha=abs(value)*vWeight;
   if(alpha<.004)discard;
   vec3 recessed=mix(vec3(.251,.095,.032),vec3(.073,.034,.019),vShadow);
   vec3 sand=value>0.?vec3(1.,.953,.686):recessed;
   gl_FragColor=vec4(sand,min(alpha,.74));
   #include <colorspace_fragment>
 }
`
const grainVertex=`
 attribute vec4 source, speed, style;
 uniform float clock;
 varying vec3 vTint;
 varying float vAlpha;
 varying float vDust;
 varying vec2 vUv;
 varying float vSeed;
 void main(){
   float age=clock-source.w;
   float u=clamp(age/style.y,0.,1.);
   float dust=style.z;
   float t=max(age,0.);
   vec3 p=source.xyz+speed.xyz*vec3(t/(1.+t*.72),t,t/(1.+t*.72));
   p.y-=mix(4.905,1.62,dust)*t*t;
   vec4 viewPos=viewMatrix*vec4(p,1.);
   // The visible axes come from the live camera, even during a freeze.
   vec2 drift=(mat3(viewMatrix)*(speed.xyz-vec3(0.,9.81*t,0.))).xy;
   vec2 tangent=normalize(drift+vec2(.0001,0.));
   vec2 across=vec2(-tangent.y,tangent.x);
   float r=max(-viewPos.z*.00117,speed.w);
   r*=mix(1.-u*.33,.38+1.43*u,dust);
   float aspect=mix(1.+min(length(drift)*.24,.95),1.45,dust);
   viewPos.xy+=r*(tangent*position.x*aspect+across*position.y);
   vTint=mix(vec3(.53,.245,.074),vec3(1.,.906,.62),style.x);
   vAlpha=style.w*(1.-smoothstep(mix(.62,.08,dust),1.,u));
   vDust=dust;
   vSeed=source.z*29.3+source.x*15.7;
   vUv=position.xy;
   bool visible=age>=0.&&age<style.y&&p.y>-.006;
   gl_Position=visible?projectionMatrix*viewPos:vec4(2.,2.,2.,1.);
 }
`
const grainFragment=`
 varying vec3 vTint;
 varying float vAlpha;
 varying float vDust;
 varying vec2 vUv;
 varying float vSeed;
 void main(){
   float d=dot(vUv,vUv);
   if(d>=1.)discard;
   vec2 grain=abs(vUv+vec2(.18,-.11)*vUv.yx);
   float edge=max(grain.x*.79+grain.y*.65,grain.y*.97);
   float mask=1.-smoothstep(.69,1.,edge);
   if(vDust>.5){
     float noise=.8+.12*cos(9.*vUv.x+vSeed)*sin(16.*vUv.y-vSeed)+.08*sin(27.*vUv.x-11.*vUv.y);
     mask=(1.-d)*(1.-d)*noise;
   }
   gl_FragColor=vec4(vTint*(1.-.15*d),mask*vAlpha);
   #include <colorspace_fragment>
 }
`

function batch(scene,name,limit,fields,vertexShader,fragmentShader,uniforms,order){
 const geometry=new InstancedBufferGeometry().copy(new PlaneGeometry(2,2))
 const attributes=fields.map(key=>{
  const a=new InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(DynamicDrawUsage)
  geometry.setAttribute(key,a)
  return a
 })
 geometry.instanceCount=0
 const material=new ShaderMaterial({transparent:true,depthWrite:false,vertexShader,fragmentShader,uniforms})
 const mesh=new Mesh(geometry,material)
 mesh.name=name
 mesh.frustumCulled=false
 mesh.renderOrder=order
 mesh.visible=false
 scene.add(mesh)
 return {attributes,flush(n,dirty=true){
  mesh.visible=n>0
  geometry.instanceCount=n
  if(dirty)for(const a of attributes)a.needsUpdate=true
 }}
}
const V=()=>new Vector3()
function probe(){
 return {point:V(),last:V(),rear:V(),toe:V(),front:V(),origin:V(),standing:false,valid:false,
         low:0,rolled:false,lastStamp:-10,lastSpray:-10,serial:0}
}
function subject(g){
 const parts={}
 for(const k of ['FootL','FootR','Pelvis','Spine','HandL','HandR'])parts[k]=g.getObjectByName(k)
 return {parts,origin:V(),valid:false,feet:[probe(),probe()],body:[probe(),probe(),probe(),probe()]}
}
function sample(out,bone,x,y,z){return out.set(x,y,z).applyMatrix4(bone.matrixWorld)}

// Ground and spray are rendered in two instanced draws for all players.
// Past events remain in bounded rings. A paused clock never deposits new sand,
// and seeking backwards shows the unexpired marks from that point in time.
export function createSand(scene){
 const compact=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
 const MAX_MARKS=compact?136:216,MAX_GRAINS=compact?384:704,CONTACTS=32
 // Keep compact burst descriptors behind the shorter GPU particle ring.
 // A reverse scrub can revisit a dive even after all its grains were reused.
 const history=Array.from({length:384},()=>({born:-Infinity}))
 let cursor=0,events=0
 const clock={value:0}
 const marks=batch(scene,'Sole impressions',MAX_MARKS+CONTACTS,['centre','direction','charge'],
   markVertex,markFragment,{clock,relief:{value:relief()}},-2)
 const grains=batch(scene,'Displaced sand',MAX_GRAINS,['source','speed','style'],grainVertex,grainFragment,{clock},3)
 const [centre,direction,charge]=marks.attributes
 const [source,speed,style]=grains.attributes
 const local=V(),motion=V(),drift=V()
 let subjects=new WeakMap()
 let index=0,stamps=0,contacts=0,head=0,count=0,dirty=false,expires=-Infinity
 let previous=NaN,latest=-Infinity,now=0
 function clear(){
  subjects=new WeakMap()
  index=stamps=contacts=head=count=cursor=events=0;dirty=false
  direction.array.fill(0)
  previous=NaN;latest=expires=-Infinity
  marks.flush(0,false);grains.flush(0,false)
 }
 function mark(type,x,z,dx,dz,width,length,weight,life=6){
  if(z< -8.97||weight<.003)return
  const live=type===SHADOW
  if(live&&contacts===CONTACTS)return
  const k=live?contacts++:CONTACTS+index
  centre.setXYZW(k,x,z,width*.5,length*.5)
  direction.setXYZW(k,dx,dz,type,weight)
  charge.setXYZW(k,now,live?0:life,0,0)
  if(!live){
   index=(index+1)%MAX_MARKS
   stamps=Math.min(stamps+1,MAX_MARKS)
  }
 }
 function skid(a,b,width,weight){
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
  if(l<.023||l>1.35)return
  mark(SCUFF,(a.x+b.x)*.5,(a.z+b.z)*.5,dx/l,dz/l,width,l+width*.71,weight,5.5)
 }
 // A deterministic fan of granular particles and a few softer, slower
 // clumps. Flight is evaluated analytically on the replay clock in the GPU.
 function spray(p,x,z,dx,dz,strength,scatter=1){
  if(strength<.14||now-p.lastSpray<.047)return
  p.lastSpray=now
  const burst=history[cursor]
  burst.seed=(Math.round(x*107)*19571^Math.round(z*113)*71330^(++p.serial)*7717)>>>0
  burst.x=x;burst.z=z;burst.dx=dx;burst.dz=dz
  burst.strength=strength;burst.scatter=scatter;burst.born=now
  cursor=(cursor+1)%history.length
  events=Math.min(history.length,events+1)
  emit(burst)
 }
 function emit(burst){
  let {seed,dx,dz}=burst
  const {x,z,strength,scatter}=burst
  function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
  const power=Math.min(1.2,strength)
  const total=Math.ceil((10+power*48)*(compact?.60:1))
  const len=Math.max(.05,Math.hypot(dx,dz))
  dx/=len;dz/=len
  for(let j=0;j<total;j++){
   const dust=j%11===0
   const a=rand()*Math.PI*2
   const u=Math.sin(a),v=Math.cos(a)
   const spread=.021+rand()*.055
   const push=(.22+rand())*(.38+power*1.2)
   const side=scatter*(.55+rand()*.61),force=.25+rand()*.87
   const vertical=dust?.27+rand()*.41*power:.37+(2.13*power+.24)*Math.pow(rand(),1.52)
   const radius=dust?.072+power*.103:.0019+rand()*(.0031+power*.0042)
   const born=burst.born+(j<7?0:.031*rand())
   const life=dust?.19+.22*power:(vertical*.20+.037)
   source.setXYZW(head,x+u*spread,.012+rand()*.012,z+v*spread,born)
   speed.setXYZW(head,(u*side+dx*force)*push,vertical,(v*side+dz*force)*push,radius)
   style.setXYZW(head,dust?.81+.19*rand():rand(),life,dust?1:0,dust?.19+power*.17:.91)
   expires=Math.max(expires,born+life)
   head=(head+1)%MAX_GRAINS;count=Math.min(count+1,MAX_GRAINS)
  }
  dirty=true
 }
 function rewind(t){
  count=head=0;expires=-Infinity
  for(let j=events;j>0;j--){
   const k=(cursor-j+history.length)%history.length
   const b=history[k]
   if(b.born<=t&&b.born>t-.75)emit(b)
  }
 }
 function step(p,bone,s,dt,advance,reset){
  if(!bone)return
  // The GLB Foot pivot is 86 mm above the sole. Contact probes sample
  // the heel pad, metatarsal heads, great toe pad and front of the toe cap.
  const heel=sample(p.rear,bone,s*.002,-.0858,-.031)
  const front=sample(p.front,bone,-s*.009,-.0856,.122)
  const toe=sample(p.toe,bone,-s*.045,-.085,.186)
  const edge=sample(local,bone,-s*.046,-.071,.204)
  const low=Math.min(heel.y,front.y,toe.y,edge.y)
  const point=p.point.copy(heel).lerp(front,.65)
  let dx=front.x-heel.x,dz=front.z-heel.z
  const len=Math.max(.001,Math.hypot(dx,dz))
  dx/=len;dz/=len
  const near=clamp(1-low/.159)
  if(near>0){
   mark(SHADOW,front.x,front.z,dx,dz,.237,.252,.39*clamp(1-front.y/.155))
   mark(SHADOW,heel.x,heel.z,dx,dz,.194,.225,.36*clamp(1-heel.y/.136))
   mark(SHADOW,toe.x+s*.031*dz,toe.z-s*.031*dx,dx,dz,.156,.121,.26*clamp(1-toe.y/.072))
  }
  const planted=low<(p.standing?.045:.023)
  const ok=p.valid&&!reset
  const horizontal=ok?Math.hypot(point.x-p.last.x,point.z-p.last.z)/dt:0
  const vertical=ok?(low-p.low)/dt:0
  const carried=ok?Math.hypot(point.x-p.origin.x,point.z-p.origin.z):0
  const lifting=heel.y-front.y>.034
  if(advance&&planted&&(!ok||!p.standing)){
   const force=clamp(-vertical*.27+horizontal*.071)
   // Use the actual pressure point on a rolled foot, not an ankle projection.
   const px=lifting?front.x-.055*dx:point.x,pz=lifting?front.z-.055*dz:point.z
   mark(lifting?TOES:FOOT,px,pz,dx,dz,s*.222,.365,ok?.64+.34*force:.48,7.3)
   if(ok){
    const q=lifting?toe:point
    spray(p,q.x,q.z,point.x-p.last.x,point.z-p.last.z,force,1.2)
   }
   p.origin.copy(point);p.lastStamp=now;p.rolled=lifting
  }else if(advance&&ok&&p.standing){
   if(!planted){
    const impulse=clamp(vertical*.235+horizontal*.085+.11)
    const x=p.last.x+.089*dx,z=p.last.z+.089*dz
    spray(p,x,z,-motion.x-.24*dx,-motion.z-.24*dz,impulse,.81)
    // On push-off the existing toe pads deepen in place. A short worn
    // furrow at their leading edge replaces a second, offset set of toes.
    if(now-p.lastStamp>4.2)mark(FOOT,p.last.x,p.last.z,dx,dz,s*.222,.365,.54)
    if(impulse>.36)mark(SCUFF,x,z,dx,dz,.158,.105,.24,5.8)
   }else if(p.rolled&&heel.y<.021){
    mark(HEEL,point.x,point.z,dx,dz,s*.222,.365,.58,6.3)
    p.rolled=false
   }else if(carried>.126&&now-p.lastStamp>.052){
    skid(p.origin,point,.169,.29)
    spray(p,front.x,front.z,point.x-p.origin.x,point.z-p.origin.z,Math.min(.58,horizontal*.109),.53)
    p.origin.copy(point);p.lastStamp=now
   }
  }
  if(!ok||!planted||!advance)p.origin.copy(point)
  p.last.copy(point);p.low=low;p.standing=planted;p.valid=true
 }
 function slide(p,bone,index,dt,advance,reset){
  if(!bone)return
  const hand=index>=2
  const point=hand?sample(p.point,bone,0,-.073,.012):index===0?
       sample(p.point,bone,0,.018,.128):sample(p.point,bone,0,.254,.154)
  const height=hand?.061:.076
  const near=clamp(1-point.y/(height*2.6))
  const on=point.y<height
  const ok=p.valid&&!reset
  let dx=bone.matrixWorld.elements[4],dz=bone.matrixWorld.elements[6]
  const len=Math.max(.001,Math.hypot(dx,dz));dx/=len;dz/=len
  if(near>0)mark(SHADOW,point.x,point.z,dx,dz,hand?.207:.53,hand?.282:.63,near*(hand?.4:.44))
  if(on&&advance&&ok){
   const fall=clamp((p.low-point.y)/dt*.34)
   const travel=Math.hypot(point.x-p.origin.x,point.z-p.origin.z)
   if(!p.standing){
    mark(hand?PALM:SCUFF,point.x,point.z,-dx,-dz,hand?.18:.5,hand?.284:.57,hand?.67:.55)
    spray(p,point.x,point.z,motion.x,motion.z,(hand?.34:.74)+fall*.35,1.35)
    p.origin.copy(point);p.lastStamp=now
   }else if(travel>(hand?.049:.067)){
    skid(p.origin,point,hand?.138:.51,hand?.39:.47)
    if(now-p.lastSpray>.092)spray(p,point.x,point.z,point.x-p.origin.x,point.z-p.origin.z,hand?.29:.57,1.12)
    p.origin.copy(point);p.lastStamp=now
   }
  }else p.origin.copy(point)
  p.low=point.y;p.standing=on;p.valid=true
 }
 function update(t,actors,poses,camera){
  if(!Number.isFinite(t)||!actors?.length)return clear()
  if(t===previous)return
  const first=!Number.isFinite(previous)
  const dt=first?0:t-previous
  const reset=first||dt<=0||dt>.24
  const advance=t>latest
  if(!advance)rewind(t)
  latest=Math.max(t,latest)
  now=t;clock.value=t;previous=t;contacts=0
  for(let i=0;i<actors.length;i++){
   const g=actors[i]
   if(!g?.visible)continue
   let a=subjects.get(g)
   if(!a){a=subject(g);subjects.set(g,a)}
   g.updateWorldMatrix(true,true)
   drift.setFromMatrixPosition(g.matrixWorld)
   motion.subVectors(drift,a.origin)
   const changed=reset||!a.valid||motion.lengthSq()>1.69
   if(changed)motion.set(0,0,0)
   a.origin.copy(drift);a.valid=true
   step(a.feet[0],a.parts.FootR,-1,dt,advance,changed)
   step(a.feet[1],a.parts.FootL,1,dt,advance,changed)
   if(diving(poses[i]?.action)){
    slide(a.body[0],a.parts.Pelvis,0,dt,advance,changed)
    slide(a.body[1],a.parts.Spine,1,dt,advance,changed)
    slide(a.body[2],a.parts.HandR,2,dt,advance,changed)
    slide(a.body[3],a.parts.HandL,3,dt,advance,changed)
   }else for(const q of a.body)q.valid=false
  }
  // Reserve the leading slots for the live contact patches. The remainder
  // contains only the historical stamps that have actually been deposited.
  direction.array.fill(0,contacts*4,CONTACTS*4)
  marks.flush(stamps?CONTACTS+stamps:contacts)
  grains.flush(t<=expires?count:0,dirty);dirty=false
 }
 return {update,clear}
}
