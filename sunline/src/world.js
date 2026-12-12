import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import sunset from '../assets/sunset.hdr'
import asphalt from '../assets/road-Diffuse.jpg'
import normal from '../assets/road-nor_gl.jpg'
import rough from '../assets/road-Rough.jpg'
export const {sin,cos,PI,sqrt,abs,round,max,min,hypot,atan2}=Math,TAU=PI*2
export const V=(...a)=>new T.Vector3(...a),clamp=(x,l,h)=>min(h,max(l,x)),rng=(s)=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
export const road=x=>clamp(round(x/80),-4,4)*80
export const inside=(x,z,r=0)=>abs(x)<305+r&&abs(z)<305+r&&abs(x-road(x))>15-r&&abs(z-road(z))>15-r
export const sidewalk=(x,z)=>abs(x-road(x))>11&&abs(z-road(z))>11||abs(x)>331||abs(z)>331
export const height=(x,z)=>sidewalk(x,z)?.14:0
export const streets=Array.from({length:9},(_,i)=>80*(i-4))
export const pads=[[-345,125], [180,-345]]
export function canvasMap(w,h,f){
 const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
export function batch(scene){
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,10),std=new T.MeshStandardMaterial({roughness:.72}),lit=new T.MeshBasicMaterial(),flat=new T.MeshStandardMaterial({roughness:.86}),groups=new Map()
 const o=new T.Object3D(),col=new T.Color()
 function part(geo,mat,x,y,z,w,h,d,c,r=0){
   if(!groups.has(geo))groups.set(geo,new Map())
   const m=groups.get(geo);if(!m.has(mat))m.set(mat,[])
   o.position.set(x,y,z);o.scale.set(w,h,d)
   if(r.isQuaternion)o.quaternion.copy(r)
   else if(r.isEuler)o.rotation.copy(r)
   else o.rotation.set(0,r,0)
   o.updateMatrix();m.get(mat).push([o.matrix.clone(),col.set(c).clone()])
 }
 function box(x,y,z,w,h,d,c,r=0,mat=std){part(cube,mat,x,y,z,w,h,d,c,r)}
 function beam(a,b,r,c,mat=std){
   const mid=a.clone().lerp(b,.5),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
   part(cyl,mat,mid.x,mid.y,mid.z,r,a.distanceTo(b),r,c,q)
 }
 function flush(){
  for(const [g,materials] of groups)for(const [m,items] of materials){
   const mesh=new T.InstancedMesh(g,m,items.length)
   items.forEach(([M,C],i)=>{mesh.setMatrixAt(i,M);mesh.setColorAt(i,C)})
   mesh.castShadow=m!==flat&&m!==lit&&m.userData.noShadow!==true;mesh.receiveShadow=m!==lit
   mesh.computeBoundingSphere();scene.add(mesh)
  }
  groups.clear()
 }
 return {box,beam,part,flush,cube,cyl,std,flat,lit}
}
export async function buildWorld(scene){
 const r=rng(345)
 const sky=await new HDRLoader().loadAsync(URL.createObjectURL(new Blob([sunset])))
 sky.mapping=T.EquirectangularReflectionMapping
 scene.environment=sky;scene.environmentRotation.y=2.6;scene.environmentIntensity=.43
 scene.fog=new T.FogExp2(0xdca78f,.00355)
 const dome=new T.Mesh(new T.SphereGeometry(810,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{env:{value:sky}},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
   varying vec3 v;uniform sampler2D env;
   void main(){
    vec3 d=normalize(v),s=normalize(vec3(-.325,.15,-1.));
    float a=atan(d.z,d.x)-atan(-1.,-.325);
    float u=fract(.610+a/6.283185);
    float t=asin(max(-.025,d.y))*.31831+.5;
    vec3 c=texture2D(env,vec2(u,t)).rgb;
    float angle=length(d-s);
    c*=mix(vec3(.48,.256,.207),vec3(.069,.158,.32),smoothstep(.0,.48,d.y));
    c=mix(c,vec3(1.1,.5,.34),.61*(1.-smoothstep(-.04,.065,d.y)));
    c+=vec3(1.,.45,.09)*(.036/(angle+.009)+15.*(1.-smoothstep(.021,.022,angle)));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));dome.renderOrder=-10;scene.add(dome)
 const sun=new T.DirectionalLight(0xffc286,4.05),dir=V(-.44,.405,-.91).normalize().multiplyScalar(158)
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:360})
 sun.shadow.normalBias=.028;sun.shadow.bias=-.000115;sun.shadow.radius=1.45
 scene.add(sun,sun.target,new T.HemisphereLight(0xc0d9ff,0xb78970,1.04))
 const tex=await Promise.all([asphalt,normal,rough].map(async (b,i)=>{
   const t=await new T.TextureLoader().loadAsync(URL.createObjectURL(new Blob([b],{type:'image/jpeg'})))
   if(!i)t.colorSpace=T.SRGBColorSpace
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(85,85);t.anisotropy=8;return t
 }))
 const mat=new T.MeshStandardMaterial({map:tex[0],normalMap:tex[1],roughnessMap:tex[2],normalScale:new T.Vector2(.58,.58),roughness:.81,metalness:.11,color:0xb7b3bc})
 const ground=new T.Mesh(new T.PlaneGeometry(810,810),mat);ground.rotation.x=-PI/2;ground.position.x=48;ground.receiveShadow=true;scene.add(ground)
 const walk=canvasMap(512,512,c=>{
   c.fillStyle='#c9b9a7';c.fillRect(0,0,512,512)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    c.fillStyle='rgba(50,42,30,'+(.01+r()*.08)+')';c.fillRect(128*i,128*j,128,128)
    c.strokeStyle='#79716a';c.strokeRect(128*i,128*j,128,128);c.strokeStyle='#e6dccc';c.strokeRect(128*i+2,128*j+2,124,124)
   }
   for(let i=0;i<56000;i++){c.fillStyle=r()<.5?'#311d1011':'#ffffff20';c.fillRect(r()*512,r()*512,r()*3,2)}
 })
 const paving=new T.MeshStandardMaterial({map:walk,roughness:.92});paving.userData.noShadow=true
 const b=batch(scene),{box,beam,part,flat,std,cube,cyl,lit}=b
 const yellow=0xf3ad28,white=0xe9e6cf
 for(let x=-280;x<=280;x+=80)for(let z=-280;z<=280;z+=80){
   box(x,.056,z,58,.168,58,0xffffff,0,paving)
 }
 walk.repeat.set(1,1)
 const walk2=walk.clone();walk2.repeat.set(11,11);paving.map=walk2
 const border=new T.MeshStandardMaterial({map:walk,roughness:.9});border.userData.noShadow=true
 for(const [x,z,w,d] of [[-344,0,26,720],[391,0,120,800],[0,367,662,72],[0,-367,662,72]]){
   const tile=cube.clone(),uv=tile.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/5,uv.getY(i)*d/5)
   part(tile,border,x,.05,z,w,.18,d,0xffffff)
 }
 for(const axis of [0,1])for(const a of streets){
  const line=(x,z,w,d,color,y=.006,m=flat)=>axis?box(z,y,a+x,d,.009,w,color,0,m):box(a+x,y,z,w,.009,d,color,0,m)
  for(let z=-280;z<=280;z+=80){
   for(const s of [-1,1]){
    line(.165*s,z,.113,49,yellow)
    line(9.25*s,z,.12,48,white)
    for(let k=-20;k<=20;k+=8)line(5.85*s,z+k,.13,3.65,white)
    line(5.05*s,z+s*-24.55,9.25,.43,white)
    for(let i=-9;i<=9;i++)line(i*1.08,z+s*26.6,.55,2.4,white)
    const side=axis?-s:s
    line(3.25*side,z-s*14,.19,3.4,white)
    for(let i=0;i<6;i++)line(3.25*side,z-s*(15.7-i*.16),.18+i*.22,.17,white)
    for(let k=-26;k<=26;k+=2)line(10.99*s,z+k,.18,1.98,abs(k)>=20?0xc63e25:0xb7b3af,.145)
   }
  }
 }
 addPalms(b,r)
 const signal=0x1e2b31
 for(let x of streets)for(let z of streets){
   for(const s of [-1,1]){
    let a=x+11.8*s,l=z+12*s
    beam(V(a,0,l),V(a,6.1,l),.095,signal)
    beam(V(a,5.95,l),V(a-s*8,5.95,l),.075,signal)
    beam(V(a,5.95,l),V(a,5.95,l-s*8),.075,signal)
    for(let u of [0,1]){
     const xx=a-(u?7:0)*s,zz=l-(u?0:7)*s
     box(xx,5.4,zz,u?.53:.26,1.25,u?.26:.53,0x20292c)
     for(let k=0;k<3;k++){
      const color=k===0&&!u?new T.Color(4,.05,.01):k===2&&u?new T.Color(.01,2.3,.76):new T.Color(.13,.1,.08)
      box(xx,5.77-k*.36,zz,u?.28:.277,.242,u?.28:.29,color,0,lit)
     }
    }
   }
 }
 for(let a of streets)for(let z=-280;z<=280;z+=80){
   for(let s of [-1,1]){
    const x=a+12.1*s
    for(let axis=0;axis<2;axis++){
     let p=(i,h)=>axis?V(z,h,x-s*i):V(x-s*i,h,z)
     beam(p(0,.12),p(0,7.1),.076,0x36434d)
     beam(p(0,.12),p(0,1.1),.153,0x434749)
     beam(p(0,6.6),p(1.4,7.55),.069,0x464e51)
     beam(p(1.4,7.55),p(3.7,7.55),.065,0x404b53)
     let q=p(3.5,7.51)
     box(q.x,7.53,q.z,axis?.44:1.4,.17,axis?1.4:.44,0x36434d)
     box(q.x,7.435,q.z,axis?.33:1.32,.032,axis?1.32:.33,new T.Color(3,1.9,.82),0,lit)
    }
   }
 }
 const water=coast(scene,b,r)
 b.flush()
 return (pos,cam,time)=>{
   scene.fog.density=.0036-.00177*clamp(cam.position.y/80,0,1)
   sun.target.position.set(round(pos.x/2)*2,0,round(pos.z/2)*2)
   sun.position.copy(sun.target.position).add(dir);dome.position.copy(cam.position);water.value=time
 }
}

function addPalms(b,r){
 const {beam,part,cyl}=b
 const leaf=canvasMap(256,512,c=>{
   c.fillStyle='#fffdce';c.fillRect(126,0,4,512)
   for(let k=0;k<65;k++)for(let s of [-1,1]){
     const t=(k+r())/66,x=128,y=t*485,w=(.72+r()*.28)*sin(PI*(.13+.87*t))**.6*127*s
     c.fillStyle=['#acb44f','#eff581','#7d9037','#a0b535','#c8cf49'][Math.floor(r()*5)]
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.48,y-7,x+w,y+40+r()*31);c.quadraticCurveTo(x+w*.5,y+7,x,y+15);c.fill()
   }
 })
 const geo=new T.PlaneGeometry(1,1,2,9),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const a=p.getX(i),t=.5-p.getY(i)
   p.setXYZ(i,a,Math.sin(t*PI)*.285-t*t*.31-a*a*.19,t)
 }
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({map:leaf,alphaTest:.52,side:T.DoubleSide,roughness:.8})
 const trunk=canvasMap(128,512,c=>{
  c.fillStyle='#966c46';c.fillRect(0,0,128,512)
  for(let j=0;j<38;j++){
   let y=j*13.5;c.fillStyle='#614529';c.fillRect(0,y,128,3)
   for(let i=0;i<65;i++){c.fillStyle=r()<.5?'#472b1b55':'#f5cd9670';c.fillRect(r()*128,y+r()*11,5,3)}
  }
 })
 const timber=new T.MeshStandardMaterial({map:trunk}),stem=new T.CylinderGeometry(.14,.27,1,9)
 function palm(x,z,h){
  const d=r()*.8-.4,q=r()*.6-.3,l=V(d,h,q),c=new T.Quaternion().setFromUnitVectors(V(0,1,0),l.clone().normalize())
  part(stem,timber,x+d/2,h/2,z+q/2,1,l.length(),1,0xe9e3d5,c)
  part(cyl,timber,x+d,h-.4,z+q,.39,.85,.39,0x867548)
  let off=r()*TAU
  for(let n=0;n<15;n++){
   const l=(n<10?2.6:2)+r()*1.28,rot=new T.Euler(n<6?.36+r()*.38:n<11?-.18-r()*.35:-.68-r()*.53,off+n*2.4,r()*.64-.32,'YXZ')
   part(geo,mat,x+d,h,z+q,l*.4,l,l,[0x789448,0x4d7836,0x677e39,0x819945,0x567330][n%5],rot)
  }
 }
 for(let x of [-332.7,-307.55,-252.6,-227.6,-147.6,-12.4,92.5,227.7,332.6])for(let z=-280;z<=280;z+=80){
  for(let offset of [-17,17])palm(x,z+offset,6.4+r()*5)
 }
 for(let z of [-332.6,-172.4,-67.7,92.5,252.5,332.6])for(let x=-280;x<=280;x+=80)for(let s of [-1,1])palm(x+s*16,z,5.2+r()*4.7)
}
function coast(scene,b,r){
 const {beam,box,part,cyl,flat,lit}=b
 const time={value:0}
 let water=new T.Mesh(new T.PlaneGeometry(1000,1650),new T.ShaderMaterial({
  uniforms:{t:time},vertexShader:'varying vec3 v; void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v;uniform float t;
   float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*438.545);}
   float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
   void main(){
    vec2 p=v.xz;
    float wave=.58*n(p*vec2(.96,.24)+t*.48)+.42*n(p*vec2(2.6,.61)-t*.72);
    vec3 d=normalize(v-cameraPosition);
    float spec=pow(max(dot(normalize(d.xz),normalize(vec2(-.325,-1.))),0.),36.);
    vec3 rgb=mix(vec3(.013,.16,.215),vec3(.15,.43,.46),wave);
    rgb+=spec*vec3(1.,.47,.16)*(.46+smoothstep(.57,.78,wave)*7.);
    rgb=mix(rgb,vec3(.98,.55,.39),.96*smoothstep(30.,480.,distance(cameraPosition,v)));
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 water.rotation.x=-PI/2;water.position.set(-856,-.9,0);scene.add(water)
 for(let i=0;i<180;i++){
  let z=i*4-358
  beam(V(-356,0,z),V(-356,1.1,z),.064,0x35474a)
  for(let y of [.4,.7,1.1])box(-356,y,z+2,.064,.056,4,0x8d9b97)
 }
 for(let [x,z] of pads){
  const mat=new T.MeshStandardMaterial({map:canvasMap(512,512,c=>{
   c.fillStyle='#34414a';c.fillRect(0,0,512,512);c.strokeStyle='#ffb424';c.lineWidth=16;c.beginPath();c.arc(256,256,215,0,TAU);c.stroke()
   c.font='bold 320px Arial';c.fillStyle='#ffffff';c.textAlign='center';c.fillText('H',256,365)
  })})
  part(new T.PlaneGeometry(),mat,x,.155,z,17,17,1,0xffffff,new T.Euler(-PI/2,0,0))
  for(let a=0;a<TAU;a+=PI/4)box(x+cos(a)*8,.235,z+sin(a)*8,.22,.18,.22,new T.Color(4,1,.01),0,lit)
 }
 // Sailboats at anchor and a suspension bridge across the inlet
 const sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.1,1,0,1,0,0,0,-.06,0,.94,-.06,0,.05,-.62],3));sail.computeVertexNormals()
 const fabric=new T.MeshStandardMaterial({side:T.DoubleSide})
 for(let i=0;i<25;i++){
  const x=-383-r()*142,z=r()*670-320,h=5+r()*8
  if(abs(z+109)<18)continue
  box(x,-.38,z,h*.26,1,h*.88,0xfff3e7);box(x,.2,z,h*.18,.6,h*.46,0x455166)
  beam(V(x,0,z),V(x,h,z),.036,0x777777)
  part(sail,fabric,x,1,z,1,h-1,h*.53,i%4?0xfff4dc:0xff572f)
 }
 const burg=0xb94e36,west=-747,east=-360,mid=(west+east)/2
 box(mid,14,-109,east-west,1.3,9,0x5b4a45)
 for(let s of [-4,4])box(mid,15,-109+s,east-west,.74,.28,burg)
 box(mid,14.68,-109,east-west,.04,.18,0xe3c488)
 // The suspension cables drop into concrete abutments at both ends.
 for(let x of [east,west]){
   box(x,6,-109,6.8,17,12,0x817369)
   box(x,1,-109,8.4,4,14.6,0x625552)
   for(let s of [-4,4])box(x,15,-109+s,4,2.6,2.5,burg)
 }
 // A glass lift pavilion connects the elevated span to the promenade.
 box(east-.3,10,-109,7.7,19.6,6.7,0x28516a)
 for(let side of [-1,1]){
   box(east+3.5,10,-109+side*3.3,.56,19.6,.47,burg)
   box(east-.26,6,-109+side*6,7.3,13,.36,burg)
   for(let i=0;i<4;i++)box(east+3.53,7,-109+side*(3.62+i*.67),.25,12,.20,0xb68e71)
 }
 for(let i=0;i<6;i++)box(east+3.58,1.65+i*3,-109,.18,.16,6.5,0x88a6aa)
 box(east,19.95,-109,7.9,.49,7.8,burg)
 box(east,19.59,-109,7.8,.12,7.71,0xffc481,0,lit)
 box(east+3.5,2,-109,.45,3.76,4.32,0x223849)
 box(east+3.72,2,-109,.21,3.74,.14,0xb99a77)
 box(east+3.43,4,-109,.84,.32,5.22,burg)
 box(east+3.77,3.87,-109,.19,.12,5.13,0xffc37a,0,lit)
 const spans=[west,-635,-525,-415,east]
 for(let x of spans.slice(1,-1)){
   box(x,.07,-109,5.1,5,13,0x635656)
   for(let s of [-4,4]){
     box(x,21,-109+s,2.3,46,2.5,burg)
     box(x,44.2,-109+s,.55,.48,.55,new T.Color(4,.05,.03),0,lit)
   }
   for(let y of [20,31,41.6])box(x,y,-109,2,2,9,burg)
 }
 for(let n=0;n<4;n++)for(let s of [-4,4]){
   const a=spans[n],width=spans[n+1]-a,steps=Math.round(width/5)
   function point(i){
     const t=i/steps
     const h=n===0?15+28*t*t:n===3?15+28*(1-t)**2:17+26*(t*2-1)**2
     return V(a+width*t,h,-109+s)
   }
   for(let i=0;i<steps;i++){
     const p=point(i)
     beam(p,point(i+1),.23,burg)
     if(i>0&&p.y>15.41)beam(p,V(p.x,15.2,p.z),.07,burg)
   }
 }
 // Smooth, asymmetric coastal ridges. Shared triangulation, layered silhouettes.
 const hills=new T.PlaneGeometry(2,2,24,17)
 const pos=hills.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=-pos.getY(i)
   const d=(x*x+z*z)*(1+.078*sin(7*x+z*2)+.098*cos(z*9-x*3))
   const ripple=.86+.10*sin(7*x+3*z)+.08*cos(11*z+2*x)+.062*sin(14*x-7*z)+.033*cos(32*x+18*z)
   pos.setXYZ(i,x,Math.pow(max(0,1-d),1.55)*ripple,z)
 }
 hills.computeVertexNormals()
 function ridge(x,z,w,h,d,c,a=0){part(hills,flat,x,-3,z,w,h,d,c,a)}
 ridge(-844,-109,212,39,149,0x4b6964)
 ridge(-861,-69,191,63,205,0x445e62)
 // Striped landmark above the western landing, visible through the sea haze.
 const beacon=new T.CylinderGeometry(3.2,6,38,14)
 part(beacon,flat,-873,56,-76,1,1,1,0xf3e1cc)
 for(let i=0;i<2;i++)part(cyl,flat,-873,59+i*9,-76,4.85-i*.68,4.2,4.85-i*.68,burg)
 part(cyl,flat,-873,74,-76,5.1,2,5.1,0x384151)
 part(cyl,lit,-873,77,-76,3,4,3,new T.Color(4,2,.72))
 part(new T.ConeGeometry(4.9,5,14),flat,-873,81,-76,1,1,1,burg)
 for(let j of [-1,1])for(let layer=0;layer<2;layer++){
   for(let i=0;i<11;i++){
     const x=-385+i*92+r()*32,z=j*(526+layer*183+r()*60)
     const h=(38+r()*47+layer*64)*(x< -270?.62:1)
     ridge(x,z,162+r()*96,h,112+r()*44,layer?0x526681:0x425b62,r()*.35)
   }
   for(let i=0;i<5;i++){
     ridge(550+layer*174+r()*36,j*i*109,112,57+r()*51+layer*40,163,layer?0x637693:0x425a66)
   }
 }
 return time
}
