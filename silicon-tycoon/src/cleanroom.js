// Fab inspection uses the same editable Blender asset and lighting on all plots.
// The view is created once, only when an operator opens the shop floor.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {wip} from './lines.js'
import {capacity,goods} from './engine.js'

export const nextBatch=s=>s.orders.find(o=>!o.paused&&o.fab<o.qty&&o.design>=goods[o.g][3])
export function floorStatus(s,i){
  const l=s.lots[i]
  if(!l.shift)return '停机'
  if(l.cells?.some(c=>c.shift===0))return '部分停机'
  if(l.hp<25||l.cells?.some(c=>c.hp<25))return '需保养'
  if(!nextBatch(s))return '等待排产'
  if(!s.wafer&&!s.orders.some(o=>!o.paused&&wip(o,'fab')))return '等待硅片'
  return '生产中'
}
function transporter(){
  const cart=new T.Group()
  function part(color,x,y,z,w,h,d){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;cart.add(m)
  }
  part(0x20344a,0,.08,0,.95,.16,.55)
  part(0xfff2d6,0,.22,0,1.12,.21,.63)
  part(0x2377a9,0,.24,0,1.13,.08,.65)
  part(0x173457,0,.35,0,.88,.095,.55)
  part(0xfda925,0,.618,0,.64,.47,.49)
  part(0xda6413,0,.598,.25,.53,.38,.03)
  part(0x2581a0,0,.86,0,.35,.06,.23)
  part(0xd0f8ff,0,.63,.27,.31,.11,.02)
  for(let x of [-.515,.515])part(0x38ffd0,x,.342,0,.056,.052,.4)
  cart.position.set(-5.1,.361,1.26)
  return cart
}
let view,loading
async function create(){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,6.35,-6.35,.1,120)
  const file=window.MODELS?.cleanroom,loader=new GLTFLoader()
  const asset=file?await loader.parseAsync(Uint8Array.from(atob(file),c=>c.charCodeAt(0)).buffer,''):await loader.loadAsync('./public/models/cleanroom.glb')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(1100,776,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  asset.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  const cart=transporter()
  const sky=new T.HemisphereLight(0xe2f3ff,0xdcefff,1.88)
  const light=new T.DirectionalLight(0xfff3db,2.16)
  light.position.set(-11,27,17);light.castShadow=true
  Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:2,far:60});light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.008;light.shadow.bias=-.00018;light.shadow.radius=2
  const rim=new T.DirectionalLight(0xb8e3ff,.62);rim.position.set(15,12,6)
  scene.add(sky,light,rim,asset.scene,cart)
  const el=renderer.domElement
  el.setAttribute('aria-label','晶圆厂洁净车间，左右拖动可转动视角')
  let t=0,az=.58,x=null,dirty=true,prev=0
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);x=e.clientX}
  el.onpointermove=e=>{
    if(x===null)return
    az=Math.min(1.36,Math.max(-.42,az+(x-e.clientX)*.008))
    x=e.clientX;dirty=true
  }
  el.onpointercancel=el.onpointerup=()=>x=null
  el.ondblclick=()=>{az=.58;dirty=true}
  return (holder,s,i,dt)=>{
    if(!holder.contains(el)){holder.replaceChildren(el);dirty=true}
    const l=s.lots[i]
    const running=nextBatch(s)&&(s.wafer||s.orders.some(o=>!o.paused&&wip(o,'fab')))&&capacity(s,l)>0
    prev+=dt
    if(!dirty&&(!running||prev<1/36))return
    if(running)t+=Math.min(.11,prev)*(l.shift===2?1.5:1)
    cart.position.x=-5.16*Math.cos(t*.54)
    cam.position.set(Math.sin(az)*40,31.3,Math.cos(az)*40);cam.lookAt(0,2,0)
    renderer.render(scene,cam)
    prev=0;dirty=false
  }
}
export function showFloor(s,i,dt){
  const holder=document.getElementById('floor')
  if(!holder)return
  if(view)view(holder,s,i,dt)
  else if(!loading)loading=create().then(cb=>view=cb).catch(e=>{console.error(e);holder.textContent='暂时无法显示车间模型'})
}
