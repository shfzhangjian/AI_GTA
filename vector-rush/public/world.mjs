import {prefab} from './assets.mjs'
import * as T from 'three'
import {skyMap,pineMap,crag,deck,film} from './materials.mjs'
let sunlight
import {colors,wrap,kits} from './sim.mjs'
const V=(...p)=>new T.Vector3(...p)
const lit=(color,opts={})=>new T.MeshPhongMaterial({color,flatShading:true,shininess:22,...opts})
const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
function mesh(parent,g,m,x=0,y=0,z=0){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
}
function tex(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function pose(obj,a,x=0,y=0){
 obj.position.copy(a.p).addScaledVector(a.r,x).addScaledVector(a.u,y)
 obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a.r,a.u,a.f.clone().negate()))
}
function roadPaint(g,w,h){
 g.fillStyle='#445164';g.fillRect(0,0,w,h)
 for(let i=0;i<w;i++){
  g.fillStyle='rgba(10,20,33,'+Math.random()*.24+')';g.fillRect(i,0,1,h)
 }
 for(let i=0;i<35000;i++){
  g.fillStyle=Math.random()<.5?'#000a1830':'#ffffff17';g.fillRect(Math.random()*w,Math.random()*h,1,2)
 }
 for(let x of [64,272,512,752,960]){
  g.fillStyle='#172134';g.fillRect(x-4,0,8,h)
  g.fillStyle='#828d9b';g.fillRect(x+4,0,2,h)
 }
 for(let y=0;y<h;y+=128){
  g.fillStyle='#18212e';g.fillRect(0,y,w,3);g.fillStyle='#8393a1';g.fillRect(0,y+3,w,1)
 }
 for(let i=0;i<2;i++){
  g.fillStyle='#d4dce1';g.fillRect(84,0,8,h);g.fillRect(376,0,6,172)
  g.fillStyle='#ff5915';g.fillRect(44,0,14,h)
  for(let y=0;y<h;y+=16){g.fillStyle='#0f1d28';g.fillRect(8,y,31,10)}
  g.translate(w,0);g.scale(-1,1)
 }
}
function track(scene,c){
 const map=tex(1024,1024,roadPaint);map.wrapT=T.RepeatWrapping
 const road=deck(lit(0xffffff,{map,shininess:28,specular:0x9a9284,envMap:skyMap,reflectivity:c.index===2?.06:.16,combine:T.MixOperation}))
 const steel=lit(0x344356,{envMap:skyMap,combine:T.MixOperation,reflectivity:.18}),edge=flat(0xff611e),glow=flat(0xffecc8),side=lit(0x83929e)
 const circuit=prefab('Circuit'+c.index)
 circuit.traverse(o=>{
  if(!o.isMesh)return
  o.material=o.name.startsWith('SM_Asphalt')?road:o.name.startsWith('SM_Red')?edge:o.name.startsWith('SM_White')?glow:o.name.startsWith('SM_Rim')?side:steel
  o.material.side=T.DoubleSide;o.receiveShadow=true
 })
 scene.add(circuit)
 for(const fraction of [.09,.36,.59,.73,.88]){
  const gate=prefab('Gantry')
  gate.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.envMap=skyMap}})
  pose(gate,c.at(fraction*c.L))
  gate.userData.overhead=true;scene.add(gate)
 }
 const pad=flat(0xffffff,{map:tex(256,512,(g,w,h)=>{
  g.fillStyle='#ff5400';g.fillRect(0,0,w,h)
  for(let j=0;j<4;j++){
   g.beginPath();g.moveTo(0,90+j*125);g.lineTo(128,16+j*125);g.lineTo(256,90+j*125)
   g.lineWidth=42;g.strokeStyle='#922e05';g.stroke();g.lineWidth=26;g.strokeStyle='#fffbd5';g.stroke()
  }
 })})
 for(const drop of c.drops){
  const node=new T.Group()
  pose(node,c.at(drop.s),drop.x,2.15)
  const color=kits[drop.kit][2]
  const label=tex(512,208,g=>{
   g.fillStyle='#061321f2';g.fillRect(0,0,512,208)
   g.strokeStyle=color;g.lineWidth=18;g.strokeRect(0,0,512,208)
   g.fillStyle=color;g.textAlign='center';g.font='900 100px sans-serif';g.fillText(['推进','护盾','脉冲'][drop.kit],256,142)
  })
  mesh(node,new T.PlaneGeometry(4.65,1.96),flat(0xffffff,{map:label}),0,1.25,0)
  const ring=mesh(node,new T.TorusGeometry(1.13,.112,8,6),flat(color),0,-.94,0)
  mesh(node,new T.OctahedronGeometry(.72),lit(color,{emissive:color,emissiveIntensity:.5}),0,-.94,0)
  node.userData.drop=drop;node.userData.ring=ring;scene.add(node)
 }
 const red=flat(0xff1844),warn=flat(0xffffff,{map:tex(256,96,g=>{
  g.fillStyle='#4d0723';g.fillRect(0,0,256,96)
  for(let i=0;i<5;i++){g.fillStyle='#ff2950';g.beginPath();g.moveTo(i*60,0);g.lineTo(i*60+32,0);g.lineTo(i*60-16,96);g.lineTo(i*60-48,96);g.fill()}
 })})
 for(const item of c.items){
  const b=new T.Group();scene.add(b);pose(b,c.at(item.s),item.x,item.boost?.15:1.25)
  if(item.boost)mesh(b,new T.PlaneGeometry(5.8,11),pad).rotation.x=-Math.PI/2
  else{mesh(b,new T.BoxGeometry(4,2.4,1.6),warn);mesh(b,new T.BoxGeometry(4.2,.19,1.8),red,0,1.2)}
 }
 const banner=flat(0xffffff,{map:tex(1024,128,(g,w,h)=>{
  g.fillStyle='#101c2c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 94px Arial';g.textAlign='center';g.fillText('VECTOR  RUSH',512,98)
  for(let x of [0,896])for(let j=0;j<4;j++)for(let k=0;k<4;k++)if((j+k)%2)g.fillRect(x+32*j,32*k,32,32)
 })})
 const gate=new T.Group();gate.userData.overhead=true;scene.add(gate);pose(gate,c.at(0))
 mesh(gate,new T.BoxGeometry(25,3,1),banner,0,10)
 mesh(gate,new T.BoxGeometry(25,.22,1.1),edge,0,8.42)
 for(let d of [-1,1])mesh(gate,new T.BoxGeometry(1.4,10,1.7),steel,d*11.6,5)
 for(let i=0;i<22;i++)for(let j=0;j<2;j++)mesh(gate,new T.PlaneGeometry(1,1),(i+j)%2?glow:steel,i-10.5,.04,j).rotation.x=-Math.PI/2
 const post=batch(scene,new T.BoxGeometry(),lit(0xffffff))
 for(let i=0;i<c.L;i+=12){
  const a=c.at(i)
  for(const d of [-1,1]){
   post.add(a,d*11.34,0,.8,3.2,1,0x263349)
   if(i%48===0){post.add(a,d*11.32,2,.48,2.1,.64,0xc1d4e5);post.add(a,d*11.32,3.1,.59,.72,.75,0xff530c)}
  }
  if(i%60===0&&(i<310||i>950)){
   post.add(a,0,-2,23,1.6,5,0x354052)
   post.add(a,0,-56,5,108,4,0x435066,true)
  }
  if(i>c.L*.61&&i<c.L*.72){
   for(let j=-4;j<=4;j++){
    const ang=j*.35
    const obj=new T.Object3D();pose(obj,a,Math.sin(ang)*13,Math.cos(ang)*13)
    obj.rotateZ(-ang);obj.scale.set(4.95,1.4,1.65);post.put(obj,j%2?0xff652a:0xc4d1e0)
   }
  }
 }
 post.flush()
}
function batch(scene,geo,material){
 const list=[]
 const put=(obj,color)=>{obj.updateMatrix();list.push([obj.matrix.clone(),new T.Color(color)])}
 return {put,add(a,x,y,w,h,l,color,vertical=false){
  const b=new T.Object3D();pose(b,a,x,vertical?0:y)
  if(vertical){b.position.y+=y;b.quaternion.identity()}
  b.scale.set(w,h,l);put(b,color)
 },flush(){
  if(!list.length)return
  const regions=new Map()
  for(const pair of list){
   const m=pair[0].elements
   const key=Math.floor(m[12]/320)+','+Math.floor(m[14]/320)
   if(!regions.has(key))regions.set(key,[])
   regions.get(key).push(pair)
  }
  for(const region of regions.values()){
   const b=new T.InstancedMesh(geo,material,region.length)
   region.forEach(([m,col],i)=>{b.setMatrixAt(i,m);b.setColorAt(i,col)})
   b.receiveShadow=true;b.castShadow=true;scene.add(b)
  }
 }}
}
function nature(scene,c){
 const space=c.index===2,snow=c.index===1
 let seed=84371
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const sky=mesh(scene,new T.SphereGeometry(1400,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{top:{value:new T.Color(space?0x020317:snow?0x165094:0x2164a1)},bottom:{value:new T.Color(space?0x393466:snow?0xe1faff:0xffe3c2)}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 top,bottom;
  void main(){vec3 n=normalize(v); float d=max(0.,dot(n,normalize(vec3(.55,.38,-1.))));
  gl_FragColor=vec4(mix(bottom,top,pow(clamp(n.y*1.3,0.,1.),.55))+vec3(1.,.75,.38)*(pow(d,12.)*.35+pow(d,180.)+pow(d,2600.)*3.),1.);
  #include <colorspace_fragment>
  }`
 }))
 if(!space){sky.visible=false;scene.background=skyMap}
 scene.fog=new T.FogExp2(space?0x263454:snow?0xd3ebff:0xe4cdba,space?.00155:.0023)
 scene.add(new T.HemisphereLight(space?0x96b1ff:0xc0d5fb,space?0x604983:0xbd9886,1.42))
 const sun=sunlight=new T.DirectionalLight(space?0xa5c6ff:snow?0xfff6dc:0xffe1b8,3.6)
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.14;sun.shadow.bias=-.00024
 Object.assign(sun.shadow.camera,{near:1,far:550,left:-92,right:92,top:92,bottom:-92})
 sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target)
 if(!space)mesh(scene,new T.PlaneGeometry(5000,5000),lit(snow?0xedf6ff:0x9c5941),0,-72,0).rotation.x=-Math.PI/2
 const pine=batch(scene,new T.PlaneGeometry(1,1),flat(0xffffff,{map:pineMap,alphaTest:.46,side:T.DoubleSide}))
 const rocks=[]
 for(let j=0;j<5;j++){
  let g=space?new T.DodecahedronGeometry(1,1):new T.CylinderGeometry(snow?.06:.66,1,1,13,10)
  const p=g.attributes.position,cache=new Map()
  for(let i=0;i<p.count;i++){
   const v=V().fromBufferAttribute(p,i),key=v.toArray().map(x=>Math.round(x*1000)).join(',')
   if(!cache.has(key)){
    const k=.88+random()*.21
    v.x*=k;v.z*=k;v.y+=random()*.06
    cache.set(key,v)
   }
   const b=cache.get(key);p.setXYZ(i,b.x,b.y,b.z)
  }
  g.computeVertexNormals();rocks.push(batch(scene,g,crag(c.index)))
 }
 const obj=new T.Object3D()
 for(let j=0;j<(space?1000:800);j++){
  const x=random()*2300-750,z=random()*2300-1400
  let dist=2000
  for(let i=0;i<c.L;i+=16){const p=c.frames[i].p;dist=Math.min(dist,Math.hypot(x-p.x,z-p.z))}
  if(dist<(space?32:49))continue
  const radius=Math.min((dist-18)*.8,12+random()*94)
  const h=Math.min(350,dist*.94)*(random()*.97+.22)
  obj.rotation.set(0,random()*6,0)
  if(space){
   obj.position.set(x,random()*500-160,z);obj.rotation.x=random()*4;obj.scale.setScalar(radius*(.1+random()*.53))
  }else{
   obj.position.set(x,(h-108)*.5,z);obj.scale.set(radius,h+88,radius)
  }
  rocks[j%5].put(obj,new T.Color(space?0xc6ccff:snow?0xe7f3ff:0xffeddb).multiplyScalar(.84+random()*.65))
 }
 if(!space)for(let i=0;i<c.L;i+=9){
  if(i>300&&i<1020)continue
  const a=c.frames[i]
  for(const d of [-1,1]){
   if(Math.sin(i*.008+d*2)<-.3)continue
   const base=a.p.clone().addScaledVector(a.r,(24+random()*7)*d)
   const y=base.y-3+Math.sin(i*.05)*3
   obj.rotation.set(0,random()*5,0);obj.position.set(base.x,y-27,base.z);obj.scale.set(12,54,13)
   rocks[i%5].put(obj,snow?0xeffaff:0xdbc7b9)
   for(let k=0;k<2;k++){
    const size=12+random()*22
    obj.position.set(base.x+random()*4-2,y+size*.5-3,base.z+random()*4-2)
    obj.scale.set(.57*size,size,1);obj.rotation.y=random()*3
    for(let l=0;l<2;l++){obj.rotation.y+=Math.PI/2;pine.put(obj,snow?0xc5d7ed:0xe4ddc9)}
   }
  }
 }
 pine.flush();rocks.forEach(r=>r.flush())
 if(space){
  const points=[]
  for(let i=0;i<6500;i++)points.push(...V(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(1100).toArray())
  sky.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({size:2,fog:false})))
 }
 return sky
}

import {ship} from './ship.mjs'
let renderer,scene,sky,active,ships=[],lineup='',cam=new T.PerspectiveCamera(67,1,.12,1800)
export function render3D(canvas,c,r,id,view,quality){
 if(!renderer)renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const models=r.players.map(p=>p.model??p.id).join(',')
 if(c!==active||lineup!==models){
  lineup=models
  sunlight?.shadow.dispose()
  scene?.traverse(o=>{o.geometry?.dispose();if(o.material?.map!==pineMap)o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
  scene=new T.Scene();sky=nature(scene,c);track(scene,c)
  ships=r.players.map(p=>ship(p.model??p.id));scene.add(...ships);active=c
 }
 const mobile=matchMedia('(pointer:coarse)').matches
 const ratio=Math.min(devicePixelRatio,quality?1.55:1,Math.sqrt((quality?(mobile?940000:2200000):610000)/(innerWidth*innerHeight)))
 if(canvas.width!==Math.floor(innerWidth*ratio)||canvas.height!==Math.floor(innerHeight*ratio)){
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
 }
 const me=r.players[id],a=c.at(me.s)
 for(const obj of scene.children)if(obj.userData.drop){
  obj.visible=wrap(obj.userData.drop.s-me.s,c.L)<450
  obj.userData.ring.rotation.z=r.elapsed*2
 }
 for(let i=0;i<ships.length;i++){
  const p=r.players[i],o=ships[i]
  const gap=p?wrap(p.s-me.s+c.L*.5,c.L)-c.L*.5:0
  const blocking=view===0&&gap< -4&&gap> -21&&Math.abs(me.x-p.x)<7
  o.visible=!!p&&!(view===1&&id===i)&&(!p.finish||id===i)&&!blocking
  if(!o.visible)continue
  pose(o,c.at(p.s),p.x);o.animate(p,r.elapsed)
 }
 renderer.shadowMap.enabled=!!quality
 renderer.shadowMap.type=T.PCFShadowMap
 sunlight.castShadow=!!quality
 sunlight.target.position.copy(a.p).addScaledVector(a.f,36)
 sunlight.position.copy(sunlight.target.position).add(V(108,203,-94))
 const cockpit=view===1,high=view===2,portrait=innerHeight>innerWidth
 const back=cockpit?-1.9:high?21:portrait?15:11.7
 const height=cockpit?2.1:high?11.5:portrait?6.8:5.25
 for(const obj of scene.children)if(obj.userData.overhead){
  const dist=obj.position.clone().sub(a.p)
  obj.visible=!(high&&dist.length()<32&&dist.dot(a.f)<-3)
 }
 const anchor=c.at(me.s-back)
 cam.position.copy(anchor.p).addScaledVector(anchor.u,height).addScaledVector(anchor.r,me.x*(cockpit?1:.86))
 cam.up.copy(anchor.u)
 const aim=c.at(me.s+(cockpit?14:high?13:10))
 cam.lookAt(aim.p.clone().addScaledVector(aim.u,cockpit?1.15:high?0:1.4).addScaledVector(aim.r,me.x*.76))
 cam.rotateZ(-me.vx*.003+me.hit*.034*Math.sin(r.elapsed*70))
 cam.aspect=innerWidth/innerHeight
 const desired=(portrait?78:64)+(me.jet?9:me.v*.022)
 cam.fov+=.18*(desired-cam.fov);cam.updateProjectionMatrix()
 sky.position.copy(cam.position);film(renderer,scene,cam,me,quality)
}

