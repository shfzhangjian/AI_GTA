import {createVisitors} from './visitors.js'
import * as T from 'three'
import {S} from './store.js'
import {createRoam} from './roam.js'
import {makeHero} from './hero.js'
import binary from '../assets/toys.bin'
import table from '../assets/toys.json'
import {bridge,land,paths,plots,pets,randgen,river,width,cropOffsets,theme,maps,free} from './layout.mjs'
const V=(...v)=>new T.Vector3(...v), clamp=T.MathUtils.clamp
const rng=randgen(53115)
const models={}
for(const [id,[off,n,m]] of Object.entries(table)){
 const g=new T.BufferGeometry(),p=new Int16Array(binary.buffer,off,n*3),nn=new Int8Array(binary.buffer,off+6*n,3*n),c=binary.subarray(off+n*9,off+n*13),rgb=new Float32Array(n*3)
 for(let j=0;j<n;j++){
   const k=c[j*4+3]/255
   for(let i=0;i<3;i++)rgb[j*3+i]=(c[j*4+i]/255)**2.18*k*(i===2?.98:1)
 }
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/4096),3))
 g.setAttribute('normal',new T.BufferAttribute(nn,3,true))
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(binary.buffer,off+n*13+(n%2),m),1))
 g.computeBoundingBox()
 models[id]=g
}
const toyMat=new T.MeshLambertMaterial({vertexColors:true})
// Fade a small opening in foreground foliage while the farmer walks behind it.
const cutaway=toyMat.clone(),farmerInView={value:V(500,500,0)}
cutaway.onBeforeCompile=shader=>{
 shader.uniforms.farmerInView=farmerInView
 shader.fragmentShader='uniform vec3 farmerInView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
  #include <clipping_planes_fragment>
  vec3 offsetFromFarmer=-vViewPosition-farmerInView;
  if(offsetFromFarmer.z>.52){
   float radius=length(offsetFromFarmer.xy*vec2(1.1,.82));
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711,.005838))));
   if(radius<.765+grain*.39)discard;
  }
 `)
}
const tall=new Set(['cottage','mill','sails','beacon','palm','fir','apple','lime','cherry','parasol','arch','well'])
function toy(k,x=0,y=0,z=0,a=0,s=1){
 const m=new T.Mesh(models[k],toyMat)
 m.position.set(x,y,z); m.rotation.y=a;m.scale.setScalar(s)
 m.castShadow=m.receiveShadow=true;return m
}
function texture(n,draw){
 const c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d')
 draw(ctx,n)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function dot(c,x,y,w,h,fill,a=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
}
function ground(scene){
 const rng=randgen(53115)
 const snow=theme===maps.snow,beach=theme===maps.beach
 const map=texture(2048,(ctx,n)=>{
  const sz=n/32
  ctx.translate(n*.5,n*.5);ctx.scale(sz,sz)
  ctx.fillStyle='#'+theme.ground;ctx.fillRect(-16,-16,32,32)
  for(let i=0;i<2200;i++)dot(ctx,rng()*32-16,rng()*32-16,.12+rng()*.755,.15+rng()*.62,snow?['#ffffff78','#bfd9fe5c'][i%2]:beach?['#ffb56332','#fff9dd53'][i%2]:['#e9f77021','#7bca5928','#f2f97020','#70be5b2a'][i%4])
  for(let i=0;i<15580;i++)dot(ctx,rng()*32-16,rng()*32-16,.022+rng()*.069,.016+rng()*.036,snow?['#ffffffcf','#93bdff52'][i%2]:beach?['#f7ac5c62','#fff7e4ad'][i%2]:['#e6f98975','#72be415c','#fffcc758','#81c84750'][i%4],rng()-.5)
  ctx.lineJoin=ctx.lineCap='round'
  for(const [w,c] of [[1.4,snow?'#b2d5ff':beach?'#dfb66e':'#98c852'],[1.33,'#dfb66e'],[1.276,'#'+theme.road]]){
   ctx.strokeStyle=c;ctx.lineWidth=w
   for(let p of paths){ctx.beginPath();p.forEach(([x,z])=>ctx.lineTo(x,z));ctx.stroke()}
  }
  for(const p of paths)for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],a=Math.atan2(v-z,u-x),len=Math.hypot(u-x,v-z)
   for(let j=0;j<len*28;j++){
    let d=rng()*len,f=(rng()-.5)*1.315
    dot(ctx,x+Math.cos(a)*d-Math.sin(a)*f,z+Math.sin(a)*d+Math.cos(a)*f,.03+rng()*.101,.025+rng()*.045,['#dea36190','#ffeeb49f','#ecbe759e'][j%3],rng())
   }
  }
  for(let s of [-1,1])for(let [w,c] of [[.54,snow?'#b9d8ff':beach?'#f8c374':'#95c442'],[.406,snow?'#fafaff':'#ffe89d'],[.247,snow?'#93c3e6':'#db9855']]){
   ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath()
   for(let z=-14;z<=14;z+=.094)ctx.lineTo(river(z)+s*width(z),z)
   ctx.stroke()
  }
 })
 const water=texture(1024,(ctx,n)=>{
  ctx.fillStyle='#'+theme.water;ctx.fillRect(0,0,n,n)
  if(beach){const hue=ctx.createLinearGradient(580,0,1010,0);hue.addColorStop(0,'#2ae6e0');hue.addColorStop(1,'#1da5ef');ctx.fillStyle=hue;ctx.fillRect(0,0,n,n)}
  for(let i=0;i<1250;i++)dot(ctx,rng()*n,rng()*n,2+rng()*29,1+rng()*7,['#bdffff55','#298adb25','#e8ffff50'][i%3],-.22)
  for(let s of [-1,1])for(let [w,c] of [[47,'#58cddd8e'],[25,'#8af6dcaa'],[12,'#fffedea0']]){
   ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath()
   for(let z=-14;z<=14;z+=.097)ctx.lineTo((16+river(z)+s*width(z))*32,(z+16)*32)
   ctx.stroke()
  }
 })
 for(let [name,verts,faces] of land()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(([x,y,z])=>[.5+x/32,.5-z/32]),2))
  g.setIndex(faces.flatMap(([a,b,c,d])=>[a,b,c,c,d,a]));g.computeVertexNormals()
  map.wrapT=T.MirroredRepeatWrapping;map.wrapS=T.MirroredRepeatWrapping;water.wrapT=T.MirroredRepeatWrapping
  const m=new T.Mesh(g,new T.MeshLambertMaterial({map:name==='河水'?water:map}))
  m.receiveShadow=true;scene.add(m)
 }
}
const shadowTx=texture(64,(c,n)=>{
 const g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(79,46,17,.50)');g.addColorStop(.57,'rgba(68,57,27,.29)');g.addColorStop(1,'rgba(40,51,13,0)')
 c.fillStyle=g;c.fillRect(0,0,64,64)
})
const shadowMat=new T.MeshBasicMaterial({map:shadowTx,transparent:true,depthWrite:false})
const sheet=new T.PlaneGeometry().rotateX(-Math.PI/2)
function shadow(x,z,w,d,y=.014){
 const obj=new T.Mesh(sheet,shadowMat);obj.position.set(x,y,z);obj.scale.set(w,1,d||w);return obj
}
function batch(scene,items){
 const by=new Map()
 for(let m of items){
  if(!by.has(m.geometry))by.set(m.geometry,[])
  by.get(m.geometry).push(m)
 }
 for(let [g,all] of by){
  const chunks=new Map()
  for(const m of all){
   const tile=all.length<16?'':Math.floor(m.position.x/10)+'-'+Math.floor(m.position.z/8)
   if(!chunks.has(tile))chunks.set(tile,[])
   chunks.get(tile).push(m)
  }
  for(const ms of chunks.values()){
  let obj=new T.InstancedMesh(g,ms[0].material,ms.length)
  obj.castShadow=ms[0].castShadow;obj.receiveShadow=ms[0].receiveShadow
  ms.forEach((m,i)=>{m.updateMatrix();obj.setMatrixAt(i,m.matrix)})
  if(ms[0].userData.type)obj.userData.pick=ms.map(m=>m.userData)
  obj.computeBoundingSphere();scene.add(obj)
  }
 }
}
function light(scene,power=1){
 scene.add(new T.HemisphereLight(0xfffafc,0xffdfd7,2.101*power))
 const sun=new T.DirectionalLight(0xfff5e2,1.747*power)
 sun.position.set(-7,12,4)
 sun.castShadow=true
 const d=sun.shadow;d.mapSize.set(2048,2048);d.bias=-.00042;d.normalBias=.028;d.radius=5.3
 Object.assign(d.camera,{left:-15,right:15,top:15,bottom:-15,near:.05,far:42})
 scene.add(sun)
 return sun
}
const sx={palm:3.07,beacon:3.78,parasol:2.58,snowman:1.585,candy:.86,fir:2.69,snowbush:1.65,shells:1.17,cottage:6.5,mill:4.41,bunny:1.48,sheep:1.95,chick:1.02,apple:3.78,cherry:3.937,lime:3.82,well:2.374,bench:2.361,arch:2.956,lamp:.782,mail:.949,pot:1.697,choco:2.147,fence:2.125}
export function createWorld(canvas,events){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,6,-6,.1,75)
 scene.background=new T.Color('#'+theme.ground)
 scene.fog=new T.Fog(theme===maps.snow?'#dceaff':'#fff8db',31.48,43)
 light(scene)
 const targets=[],animals=[],focus=V(0,1.025,0)
 let zoom=1,span=20,yaw=.225,tilt=.653
 function resize(){
  const w=innerWidth,h=innerHeight,r=w/h
  tilt=r<.8?.762:.653
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.max(1,1850/w)))
  renderer.setSize(w,h,false)
  span=clamp(14.078*r, r<.8?Math.min(r*26.22,12.13):16.07,Math.max(26.99,13.45*r))/zoom
  camera.left=-(camera.right=span*.5)
  camera.bottom=-(camera.top=span*.5/r)
  view()
 }
 function view(){
  camera.position.copy(focus).addScaledVector(V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)),28)
  camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 window.addEventListener('resize',resize);resize()
 function follow(x,z,dt,initial=false){
  const u=x-focus.x,v=z-focus.z,c=Math.cos(yaw),s=Math.sin(yaw),right=c*u-s*v,down=s*u+c*v
  const safeX=span*(initial?.35:.223),safeZ=camera.top*.399/Math.sin(tilt)
  const dx=right-clamp(right,-safeX,safeX),dz=down-clamp(down,-safeZ,safeZ)
  if(Math.abs(dx)+Math.abs(dz)<.001)return
  const k=initial?1:1-Math.exp(-dt*8)
  focus.x=clamp(focus.x+(dx*c+dz*s)*k,-10.36,10.36)
  focus.z=clamp(focus.z+(dz*c-dx*s)*k,-8.43,8.37)
  view()
 }
 function zoomBy(f){zoom=clamp(zoom*f,.85,2.25);resize()}
 function reset(){zoom=1;focus.set(0,1.025,0);resize()}
 function refresh(){renderer.shadowMap.needsUpdate=true}
 function target(m,type,index){m.userData={type,index};targets.push(m);return m}
 const terrain=new T.Group(),scenery=new T.Group()
 scene.add(terrain,scenery)
 const fixed=[],shadows=[]
 let cottage,roof='original',wheel,hiddenPet=-1
 function buildScenery(edit={}){
  if(wheel)scene.remove(wheel)
  wheel=null;cottage=null
  scenery.children.forEach(m=>m.dispose?.())
  scenery.clear()
  fixed.length=0
  const items=[]
  for(let i=targets.length-1;i>=0;i--)if(['scenery','crossing'].includes(targets[i].userData.type))targets.splice(i,1)
  S.scenery.forEach(([k,x,z,a,s=1],i)=>{
   if(i===edit.scenery)return
   const m=toy(k,x,0,z,a,s)
   if(tall.has(k))m.material=cutaway
   if(sx[k]||k.startsWith('bush'))fixed.push([k,x,z,a,s])
   if(k==='cottage'){cottage=m;m.geometry=paintable}
   if(k==='mill')spinAt(x,z,a)
   if(['mill','beacon','cottage'].includes(k))scenery.add(target(m,'scenery',i))
   else {m.userData={type:'scenery',index:i};items.push(m)}
   const w=sx[k]||(k.startsWith('bush')?2.219:k.startsWith('flower')?.632:0)
   if(w){
    const shade=shadow(x,z,w*s,(k==='fence'?.565:w*.839)*s);shade.rotation.y=a;items.push(shade)
   }
  })
  if(bridge&&!edit.crossing)scenery.add(target(toy('bridge',bridge[0],0,bridge[1],bridge[2],bridge[3]),'crossing',0))
  batch(scenery,items)
  if(wheel)wheel.userData={type:'scenery',index:S.scenery.findIndex(([k])=>k==='mill')}
  hiddenPet=edit.pet??-1
  refresh()
 }
 const paintable=models.cottage.clone()

 function paint(hex){
  roof=hex
  const {position:p,color:source}=models.cottage.attributes,out=paintable.attributes.color
  const dye=new T.Color(hex==='original'?0xffffff:hex)
  for(let i=0;i<source.count;i++){
   let r=source.getX(i),g=source.getY(i),b=source.getZ(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(r>g*2.1&&b>g&&y>1.72&&!(Math.abs(x)<.73&&z>1.974&&y>2.2&&y<3.45)){
    if(hex==='original')out.setXYZ(i,r,g,b)
    else out.setXYZ(i,Math.min(1,dye.r*r+g*.38),Math.min(1,dye.g*r+g*.38),Math.min(1,dye.b*r+b*.31))
   }
  }
  out.needsUpdate=true
 }
 function spinAt(x,z,a){
  wheel=toy('sails',x+1.48*Math.sin(a),2.972,z+1.48*Math.cos(a),a)
  wheel.material=cutaway;scene.add(wheel)
 }
 const ripples=[]
 const sparkShape=new T.CircleGeometry(1,8)
 for(let i=0;i<48;i++){
  let z=rng()*16-9,x=theme===maps.beach?river(z)-width(z)+.18+rng()*6:river(z)+(rng()-.5)*width(z)*1.516
  const m=new T.Mesh(sparkShape,new T.MeshBasicMaterial({color:0xe8fffc,transparent:true,opacity:.67}))
  m.rotation.set(-Math.PI/2,0,.211);m.position.set(x,-.191,z);m.scale.set(.06+rng()*.264,.016+rng()*.014,1);scene.add(m);ripples.push(m)
 }
 const soilGroup=new T.Group()
 scene.add(soilGroup)
 function rebuildTiles(held=-1){
  soilGroup.clear()
  for(let i=targets.length-1;i>=0;i--)if(targets[i].userData.type==='plot')targets.splice(i,1)
  for(let i=0;i<plots.length;i++){
   if(i===held)continue
  const [x,z]=plots[i]
  let soil=target(toy('soil',x,0,z),'plot',i);soilGroup.add(soil)
  soilGroup.add(shadow(x,z,2.633,2.633))
  }
  refresh()
 }
 function reloadGround(){
  terrain.children.forEach(m=>{m.material.map?.dispose();m.material.dispose();m.geometry.dispose()})
  terrain.clear()
  ground(terrain)
  ripples.forEach(m=>{
   const z=m.position.z,u=m.userData.waterU??(m.userData.waterU=rng())
   m.position.x=theme===maps.beach?river(z)-width(z)+.18+u*6:river(z)+(u-.5)*width(z)*1.516
  })
  refresh()
 }
 reloadGround();rebuildTiles();buildScenery()
 for(let i=0;i<pets.length;i++){
  const [k,x,z,a,s]=pets[i]
  let m=target(toy(k,x,k==='duck'?-.31:0,z,a,s),'pet',i)
  m.castShadow=false
  animals.push(m);scene.add(m)
  const shade=k==='duck'?null:shadow(x,z,sx[k]*s)
  shadows.push(shade);if(shade)scene.add(shade)
 }
 function petStyle(index,meals){
  const m=animals[index]
  const [k,,,,s]=pets[index]
  if(k==='bunny')m.geometry=models[meals>=3?'peach':'bunny']
  const size=s*(1+Math.min(3,meals)*.049)
  m.scale.setScalar(size);m.fedScale=size;refresh()
 }
 const cropBatch=new T.Group(),furniture=new T.Group()
 scene.add(cropBatch,furniture)
 let lastField=''
 function crops(fields,stage,held=-1){
  const sig=JSON.stringify(plots)+held+fields.map((f,i)=>f?f.kind+stage(f)+(f.wet?'w':''):'_').join(',')
  if(sig===lastField)return
  lastField=sig
  cropBatch.children.forEach(m=>m.dispose?.())
  cropBatch.clear()
  const ms=[]
  fields.forEach((f,i)=>{
   if(!f||i===held)return
   let [x,z]=plots[i],status=stage(f),type=status===0?'sprout':f.kind
   cropOffsets.forEach(([u,v],j)=>{
    ms.push(toy(type,x+u,.264,z+v,.49*Math.sin(i+j),status===0?.774:status===1?.627:.99))
    ms.push(shadow(x+u,z+v,f.wet?1.13:.942,f.wet?1.1:.942,.298))
   })
  })
  batch(cropBatch,ms);refresh()
 }
 function decorate(props,edit=null){
  const held=edit?.index??-1
  furniture.clear()
  buildScenery(edit||{})
  rebuildTiles(edit?.tile??-1)
  for(let i=targets.length-1;i>=0;i--)if(targets[i].userData.type==='decor')targets.splice(i,1)
  props.forEach(([k,x,z,a,s=1],i)=>{
   if(i===held)return
   let m=target(toy(k,x,0,z,a,s),'decor',i),d=shadow(x,z,(sx[k]||1.15)*s,['choco','fence'].includes(k)?.624:undefined)
   if(tall.has(k))m.material=cutaway
   if(k==='mill')spinAt(x,z,a)
   if(k==='cottage'){cottage=m;m.geometry=paintable;paint(roof)}
   d.rotation.y=a
   furniture.add(m,d)
  })
  if(!edit){player.rebuild();roam.reset(player.map())}
  refresh()
 }
 const spot=new T.InstancedMesh(new T.RingGeometry(.081,.129,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xfffee2,depthTest:true,transparent:true,opacity:.97}),256)
 spot.frustumCulled=false;spot.renderOrder=6;spot.count=0;scene.add(spot)
 function sites(options){
  spot.count=Math.min(options.length,256)
  for(let i=0;i<spot.count;i++){
   const [x,z]=options[i]
   spot.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.074,z))
  }
  spot.instanceMatrix.needsUpdate=true
 }
 function focusOn(x,z){focus.x=clamp(x,-19,19);focus.z=clamp(z,-19,22);zoom=1;resize()}
 const ghost=new T.Group();scene.add(ghost)
 const badge=new T.Mesh(new T.RingGeometry(.879,1,56).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.93,depthTest:false}))
 badge.renderOrder=8
 function preview(spec,ok,r){
  ghost.clear()
  if(!spec)return
  let [k,x,z,a,s=1]=spec
  let m=toy(k,x,k==='duck'?-.233:.091,z,a,s);m.castShadow=false;if(k==='cottage')m.geometry=paintable;ghost.add(m)
  badge.material.color.set(ok?0xfbffe6:0xff4054)
  badge.position.set(x,.129,z);badge.scale.setScalar(r+.23);ghost.add(badge)
 }
 const marker=new T.Mesh(new T.RingGeometry(.9,1,4,1,Math.PI*.25).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xfffad1,depthTest:false,transparent:true,opacity:.8}))
 marker.renderOrder=4;marker.visible=false;marker.scale.setScalar(1.169);scene.add(marker)
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0)
 function project(x,y,z){
  let v=V(x,y,z).project(camera)
  return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 function hit(x,y,tap=false){
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
  let p=ray.ray.intersectPlane(plane,V()),q=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.371),V())
  const build=events.building()
  const visible=targets.filter(m=>m.visible)
  if(tap&&build&&!events.holding()){
   for(const m of scenery.children)if(m.userData.pick)visible.push(m)
   if(wheel)visible.push(wheel)
  }
  const picked=ray.intersectObjects(visible,false)[0]
  let data=picked?.object.userData
  if(data?.pick)data=data.pick[picked.instanceId]
  if(picked?.object===wheel&&wheel){
   const i=S.furniture.findIndex(([k])=>k==='mill')
   data=i<0?{type:'scenery',index:S.scenery.findIndex(([k])=>k==='mill')}:{type:'decor',index:i}
  }
  const i=plots.findIndex(([u,v])=>Math.abs(q.x-u)<.861&&Math.abs(q.z-v)<.861)
  if(i>=0&&(!data||data.type==='plot'))data={type:'plot',index:i}
  if(!data&&!build){
   const w=ray.ray.intersectPlane(new T.Plane(V(0,1,0),.2),V())
   if(Math.abs(w.x-river(w.z))<width(w.z)-.05)data={type:'water'}
  }
  return {...data,x:p.x,z:p.z,clientX:x,clientY:y}
 }
 let pointers=new Map(),base=0,drag=false,down
 canvas.onpointerdown=e=>{
  player.stop();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);down=e;drag=pointers.size>1
  if(drag){let [a,b]=pointers.values();base=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 }
 canvas.onpointermove=e=>{
  if(pointers.has(e.pointerId)){
   let old=pointers.get(e.pointerId);pointers.set(e.pointerId,e)
   if(pointers.size>1){
    const [a,b]=pointers.values(),d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
    if(d>1&&base>1)zoomBy(d/base)
    base=d;return
   }
   if(Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6)drag=true
   if(drag){
    marker.visible=false
    let dx=(old.clientX-e.clientX)*span/innerWidth,dz=(old.clientY-e.clientY)*span/innerWidth/Math.sin(tilt)
    focus.x=clamp(focus.x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,events.building()?-19:-10.36,events.building()?19:10.36)
    focus.z=clamp(focus.z+Math.cos(yaw)*dz-Math.sin(yaw)*dx,events.building()?-19:-8.43,events.building()?22:8.37)
    view();return
   }
  }
  const h=hit(e.clientX,e.clientY)
  marker.visible=h.type==='plot'&&!events.building()
  if(marker.visible){const [x,z]=plots[h.index];marker.position.set(x,.289,z)}
  events.hover(h);canvas.style.cursor=h.type?'pointer':'grab'
 }
 canvas.onpointerleave=()=>marker.visible=false
 canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.onpointerup=e=>{
  if(pointers.has(e.pointerId)&&!drag)events.tap(hit(e.clientX,e.clientY,true))
  pointers.delete(e.pointerId);if(e.pointerType==='touch')marker.visible=false
 }
 canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0014)) }
 const roam=createRoam({animals,shadows})
 const player=makeHero({scene,toy,shadow,fixed,events,follow,project,yaw,positions:roam.positions})
 roam.reset(player.map())
 const visitors=createVisitors({scene,toy,shadow,project,walk:()=>player.map()})
 const motes=[],winter=theme===maps.snow
 for(let i=0;i<(winter?157:59);i++){
  const m=new T.Mesh(new T.SphereGeometry(.021+rng()*.026,6,4),new T.MeshBasicMaterial({color:winter?0xffffff:i%2?0xfffbc0:0xffddeb,transparent:true}))
  m.position.set(rng()*27-13.5,rng()*(winter?6:3),rng()*21-10.5);scene.add(m);motes.push(m)
 }
 const bubbles=[]
 for(let i=0;i<4;i++){
  let m=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshBasicMaterial({color:0xfff8e9,transparent:true,depthWrite:false}))
  bubbles.push(m);scene.add(m)
 }
 let last=0,prev=0,paused=false,raf=0
 function frame(ms){
  raf=requestAnimationFrame(frame)
  if(paused||document.hidden||ms-prev<1000/45-1)return
  const dt=Math.max(.001,Math.min(.083,(ms-prev)*.001));prev=ms
  const t=ms*.001
  if(wheel)wheel.rotation.z=.291-t*.401
  player.update(dt,t)
  visitors.update(dt,t,events.building())
  if(events.building())farmerInView.value.set(500,500,0)
  else farmerInView.value.copy(player.origin).setY(player.origin.y+1.08).applyMatrix4(camera.matrixWorldInverse)
  roam.update(dt,t,ms,events.building(),player.pos())
  animals.forEach((m,i)=>{
   m.visible=!pets[i][5]&&i!==hiddenPet
   if(shadows[i])shadows[i].visible=m.visible
  })
  ripples.forEach((m,i)=>m.material.opacity=.39+.313*Math.sin(i*1.232+t*2.08))
  motes.forEach((m,i)=>{
   m.position.x+=.003*Math.sin(i+t);m.position.y+=winter?-dt*.89:.003*Math.cos(t*.584+i)
   if(winter&&m.position.y<0)m.position.y=6
   m.material.opacity=.4+.4*Math.sin(i*18+t*2.5)
  })
  bubbles.forEach((m,i)=>{
   m.visible=!!cottage
   if(!cottage)return
   const a=cottage.rotation.y,u=(t/4.7+i*.25)%1
   m.position.set(cottage.position.x+1.18*Math.cos(a)-.89*Math.sin(a)+u*1.41,4.76+u*2.18,cottage.position.z-1.18*Math.sin(a)-.89*Math.cos(a))
   m.scale.setScalar(.179+u*.307);m.material.opacity=(1-u)*.849
  })
  if(ms-last>150){events.tick();last=ms}else events.align()
  renderer.render(scene,camera)
 }
 const thumbnails={}
 function thumb(k){
  if(thumbnails[k])return thumbnails[k]
  const sc=new T.Scene(),m=toy(k)
  const b=models[k].boundingBox,center=b.getCenter(V()),size=b.getSize(V()),side=Math.max(size.x,size.y,size.z)*.69
  const cam=new T.OrthographicCamera(-side,side,side,-side,.01,99)
  cam.position.copy(center).add(V(2,3,5));cam.lookAt(center)
  sc.add(m);light(sc,1.075)
  const rt=new T.WebGLRenderTarget(144,144,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace
  const px=new Uint8Array(144*144*4)
  renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.readRenderTargetPixels(rt,0,0,144,144,px);renderer.setRenderTarget(null);rt.dispose()
  const cv=document.createElement('canvas');cv.width=cv.height=144
  let c=cv.getContext('2d'),img=c.createImageData(144,144)
  for(let j=0;j<144;j++)img.data.set(px.subarray(j*576,(j+1)*576),(143-j)*576)
  c.putImageData(img,0,0)
  return thumbnails[k]=cv.toDataURL()
 }
 function dispose(){
  cancelAnimationFrame(raf);visitors.dispose();player.dispose()
  window.removeEventListener('resize',resize)
  const kept=new Set([...Object.values(models),sheet])
  scene.traverse(o=>{
   if(o.geometry&&!kept.has(o.geometry))o.geometry.dispose()
   if(o.material&&o.material!==toyMat&&o.material!==shadowMat){
    o.material.map?.dispose()
    o.material.dispose()
   }
   if(o.isInstancedMesh)o.dispose()
   if(o.shadow)o.shadow.dispose()
  })
  const gl=renderer.getContext()
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  paintable.dispose();renderer.resetState();renderer.dispose()
 }
 raf=requestAnimationFrame(frame)
 return {player,visitors,dispose,returnToFarm(){if(Math.abs(focus.x)>10.36||Math.abs(focus.z)>8.4)reset()},reloadGround,positions:roam.positions,project,sites,focusOn,paint,petStyle,fixed,rebuildTiles,reset,zoomBy,crops,decorate,thumb,preview,refresh,jump(i){animals[i].jump=performance.now()},pause(v){player.stop();paused=v}}
}
