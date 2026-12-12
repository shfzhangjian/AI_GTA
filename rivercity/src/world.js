import * as T from 'three'
import {atmosphere} from './atmosphere.js'
import {cityMaterial,meshes,riverMesh,composite} from './materials.js'
import {landscape,coord,trees,traffic} from './landscape.js'
import {layout,road} from './layout.js'
import {size} from './map.js'
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const vec=(...a)=>new T.Vector3(...a)
const TAU=2*Math.PI
const up=vec(0,1,0)
const plane=new T.Plane(up,0)
function thumbnails(renderer,geo,mat){
 const thumbs={}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,500)
 const sun=new T.DirectionalLight(0xfff4dc,2.93)
 sun.position.set(50,80,35);scene.add(sun,new T.HemisphereLight(0xe7f4ff,0xe5dedd,1.9))
 renderer.setSize(176,152,false);renderer.setClearColor(0x000000,0)
 for(const id in geo){
    if(/^(oak|car|ferry|buscar|stays|rd(?!5$))/.test(id))continue
    const o=new T.Mesh(geo[id],mat);scene.add(o)
    const h=geo[id].boundingBox.max.y,r=Math.max(26,(h+15)*.465)
    cam.top=r;cam.bottom=-r;cam.left=-r*1.158;cam.right=-cam.left
    cam.position.set(112,100+h*.25,169)
    cam.lookAt(0,h*.38,0);cam.updateProjectionMatrix()
    renderer.render(scene,cam)
    thumbs[id]=renderer.domElement.toDataURL()
    scene.remove(o)
 }
 thumbs.road=thumbs.rd5;thumbs.bridge=thumbs.span
 return thumbs
}
export async function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 const geo=await meshes(),night={value:0},mat=cityMaterial(night)
 const icons=thumbnails(renderer,geo,mat)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,2,4400)
 scene.background=new T.Color(0xc7e2ee)
 scene.fog=new T.FogExp2(0xc7e2ee,.00048)
 const sun=new T.DirectionalLight(0xfff0da,2.6)
 const fill=new T.HemisphereLight(0xd4eaff,0xe5d7c8,1.84)
 scene.add(sun,sun.target,fill)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 sun.shadow.mapSize.set(4096,4096)
 Object.assign(sun.shadow.camera,{left:-780,right:780,top:780,bottom:-780,near:10,far:2950})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.000085;sun.shadow.normalBias=.18;sun.shadow.radius=1.55
 sun.position.set(-875,1060,368)
 const water=riverMesh(night)
 scene.add(water)
 landscape(scene)
 const plant=trees(scene,geo,mat),cars=traffic(scene,geo,mat)
 const post=composite(renderer,scene,camera)
 const air=atmosphere(scene,night),events={}
 let high=true
 function resize(){
   const w=innerWidth,h=innerHeight
   const ratio=high?Math.min(1.65,devicePixelRatio,Math.sqrt(4100000/(w*h))):Math.min(1,Math.sqrt(1700000/(w*h)))
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   camera.aspect=w/h;camera.updateProjectionMatrix()
   post.resize(canvas.width,canvas.height,high);water.dirty=true
 }
 window.addEventListener('resize',resize);resize()
 const grid=new T.GridHelper(size*42,size,0xeafffa,0xf4fff2);grid.position.y=.44
 grid.material.transparent=true;grid.material.opacity=.39;grid.material.depthWrite=false;grid.visible=false
 scene.add(grid)
 const layer=new T.InstancedMesh(new T.PlaneGeometry(41.6,41.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide}),size*size)
 layer.frustumCulled=false;layer.visible=false;scene.add(layer)
 function overlay(colors){
   layer.visible=!!colors
   if(!colors)return
   colors.forEach((c,i)=>{
     const p=coord(i);layer.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,.67,p.z));layer.setColorAt(i,new T.Color(c))
   })
   layer.instanceColor.needsUpdate=true;layer.instanceMatrix.needsUpdate=true
 }
 const ring=new T.Group(),edgeMat=new T.MeshBasicMaterial({color:0x68ffdb,depthTest:false,transparent:true,opacity:.98,depthWrite:false})
 for(let k=0;k<4;k++){
   const side=new T.Mesh(new T.BoxGeometry(41.86,.45,.92),edgeMat)
   side.rotation.y=k*Math.PI/2;side.position.set(Math.sin(side.rotation.y)*20.5,0,Math.cos(side.rotation.y)*20.5);side.renderOrder=14;ring.add(side)
 }
 ring.visible=false;scene.add(ring)
 const ghost=new T.Mesh(geo.rd0,new T.MeshBasicMaterial({transparent:true,opacity:.48,color:0x8bffe1,depthWrite:false,side:T.DoubleSide}))
 ghost.visible=false;ghost.renderOrder=10;scene.add(ghost)
 const block=new T.Mesh(new T.PlaneGeometry(41.8,41.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x49eec9,transparent:true,opacity:.23,depthTest:false,depthWrite:false}))
 block.renderOrder=12;ring.add(block)
 const buildings=new T.Group();scene.add(buildings)
 let objs=[],tiles,goNight=0,tool=false
 const rises=new Map()
 const pierGeometry=new T.BoxGeometry(41.93,1.68,41.93)
 const pierMaterial=new T.MeshStandardMaterial({color:0x9da8ac})
 function rebuild(newtiles,access,idx){
   tiles=newtiles;buildings.clear();objs=[];rises.clear()
   tiles.forEach((t,i)=>{
    if(!t)return
    const {name,angle,scale,stays}=layout(tiles,i)
    const obj=new T.Mesh(geo[name],mat)
    obj.position.copy(coord(i));obj.rotation.y=angle*TAU/4;obj.scale.y=scale
    obj.userData.id=t.id;obj.userData.index=i;obj.castShadow=obj.receiveShadow=true
    buildings.add(obj);objs.push(obj)
    if(idx===i&&!road(t))rises.set(obj,[performance.now(),scale])
    if(t.id==='bridge'&&name!=='span'){
       const pier=new T.Mesh(pierGeometry,pierMaterial)
       pier.position.copy(obj.position);pier.position.y=-.9;buildings.add(pier)
    }
    if(stays){
       const cable=new T.Mesh(geo.stays,mat);cable.position.copy(obj.position);cable.castShadow=true;buildings.add(cable)
    }
   })
   const heights=mat.userData.heights
   heights.image.data.fill(0)
   for(const o of objs)heights.image.data[o.userData.index]=Math.round(o.geometry.boundingBox.max.y*o.scale.y)
   heights.needsUpdate=true
   buildings.updateMatrixWorld(true);plant(tiles);cars.rebuild(tiles,access)
   renderer.shadowMap.needsUpdate=true;water.dirty=true
 }
 const pathMat=new T.MeshBasicMaterial({transparent:true,opacity:.4,depthTest:false,depthWrite:false})
 const routePreview=new T.InstancedMesh(new T.PlaneGeometry(39,39).rotateX(-Math.PI/2),pathMat,size*2)
 routePreview.frustumCulled=false;routePreview.renderOrder=11;scene.add(routePreview);routePreview.count=0
 function route(ids,valid){
    routePreview.count=ids.length
    pathMat.color.setHex(valid?0x57f6cc:0xff754f)
    ids.forEach((i,j)=>{let v=coord(i);routePreview.setMatrixAt(j,new T.Matrix4().makeTranslation(v.x,1,v.z))})
    routePreview.instanceMatrix.needsUpdate=true
 }
 function mark(i,good=true,id='',angle=0){
    if(i<0||!id)routePreview.count=0
    ring.visible=i>=0
    ghost.visible=!!(ring.visible&&id&&good&&geo[id]&&!tiles[i])
    if(i<0)return
    const c=good?0x5fffe0:0xff674b
    edgeMat.color.setHex(c);block.material.color.setHex(c)
    ring.position.copy(coord(i));ring.position.y=.89
    if(ghost.visible){
       ghost.geometry=geo[id];ghost.position.copy(ring.position);ghost.rotation.y=angle*TAU/4
    }
 }
 let center=vec(0,0,0),yaw=.52,pitch=.682,distance=745,drag=null,dest=null
 const keys=new Set(),ray=new T.Raycaster()
 function updateCamera(){
    center.x=clamp(center.x,-580,580);center.z=clamp(center.z,-580,580)
    camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(center)
    camera.lookAt(center);camera.updateMatrixWorld();water.dirty=true
    if(!drag)events.camera?.()
 }
 function home(mode='normal'){
   dest=null;center.set(0,12,mode==='empty'?45:22)
   distance=(mode==='empty'?445:670)*Math.max(1,1.49/camera.aspect)
   distance=clamp(distance,290,1450)
   yaw=.49;pitch=.618;updateCamera()
 }
 home()
 function focus(i,dist=365){
    dest=coord(i);dest.y=12;dest.distance=dist
 }
 function resetRay(x,y){
   ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,-y/innerHeight*2+1),camera)
 }
 function planeAt(x,y){
    resetRay(x,y);return ray.ray.intersectPlane(plane,vec())
 }
 function tile(x,y,hit=true){
    const p=planeAt(x,y)
    if(hit){
       const obj=ray.intersectObjects(objs,false)[0]
       if(obj)return obj.object.userData.index
    }
    if(!p)return -1
    const u=Math.floor(p.x/42+14),v=Math.floor(p.z/42+14)
    return u>=0&&u<size&&v>=0&&v<size?u+v*size:-1
 }
 function zoom(k,x=innerWidth/2,y=innerHeight/2){
   dest=null
   const before=planeAt(x,y)
   distance=clamp(distance*k,120,1650);updateCamera()
   const after=planeAt(x,y)
   if(before&&after)center.add(before.sub(after).multiplyScalar(.83))
   updateCamera()
 }
 function rotate(h,v=0){
   yaw+=h;pitch=clamp(pitch+v,.29,1.43);updateCamera()
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-200,200)*.00113),e.clientX,e.clientY)},{passive:false})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,b:e.button}
    dest=null;canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   const x=e.clientX,y=e.clientY
   if(!drag){events.hover?.(x,y);return}
   if(Math.hypot(x-drag.startX,y-drag.startY)>4)drag.moved=true
   if(!drag.moved)return
   if(drag.b===2||drag.b===1||e.altKey)rotate((drag.x-x)*.0065,(y-drag.y)*.0046)
   else{
     const a=planeAt(drag.x,drag.y),b=planeAt(x,y)
     if(a&&b)center.add(a.sub(b))
     updateCamera()
   }
   drag.x=x;drag.y=y;events.leave?.()
 }
 canvas.onpointerup=e=>{
   if(drag&&!drag.moved){if(drag.b===0)events.click?.(e.clientX,e.clientY,e.shiftKey);else events.cancel?.()}
   drag=null
 }
 canvas.onpointercancel=()=>{drag=null}
 canvas.onpointerleave=()=>{events.leave?.()}
 window.addEventListener('blur',()=>{drag=null;keys.clear()})
 const day=new T.Color(0xfff0da),moon=new T.Color(0x85acfc),sky=new T.Color(0xc7e2ee),dark=new T.Color(0x112548)
 let time=0,prev=performance.now()
 function run(cb){
 renderer.setAnimationLoop(()=>{
    const now=performance.now(),dt=clamp((now-prev)/1000,0,.13);prev=now;time+=dt
    const held=k=>Number(keys.has(k))
    if(keys.size){
      dest=null
      const v=held('s')-held('w'),h=held('d')-held('a')
      center.addScaledVector(vec(h,0,v).applyAxisAngle(up,yaw),distance*dt*.56)
      rotate((held('e')-held('q'))*dt*1.43,(held('f')-held('g'))*dt)
    }
    if(dest){
      const f=1-Math.exp(-dt*6)
      center.lerp(dest,f);distance+=(dest.distance-distance)*f
      if(center.distanceTo(dest)<.02&&Math.abs(dest.distance-distance)<.05)dest=null
      updateCamera()
    }
    if(night.value!==goNight){
      night.value=clamp(night.value+dt*(goNight?1.5:-1.5),0,1)
      const n=night.value;sun.color.copy(day).lerp(moon,n)
      sun.intensity=3.48-2.96*n;fill.intensity=1.46-1.12*n
      scene.background.copy(sky).lerp(dark,n);scene.fog.color.copy(scene.background)
      water.dirty=true
    }
    scene.fog.density=.000269*Math.min(1,860/distance)*air.move(time,distance)
    for(const [o,[start,scale]] of rises){
       const f=clamp((now-start)/440,0,1)
       o.scale.y=scale*(.03+.97*(1-(1-f)**3))
       if(f>=1){rises.delete(o);renderer.shadowMap.needsUpdate=true;water.dirty=true}
    }
    const speed=cb(dt,yaw)
    cars.move(dt*speed,time)
    if(high&&Math.floor(time*3)!==Math.floor((time-dt)*3))water.dirty=true
    water.material.uniforms.clock.value=time
    post.draw(high)
 })
 }
 return {icons,events,rebuild,zoom,rotate,home,focus,tile,keys,mark,run,overlay,canvas,route,event:e=>air.event(e,objs),
    night(){goNight=1-goNight;return goNight},
    quality(){high=!high;resize();return high},
    grid(active){grid.visible=active},
    screen(i){const v=coord(i).project(camera);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]},
    view(){return {yaw,pitch,distance,center:center.toArray()}}
 }
}
