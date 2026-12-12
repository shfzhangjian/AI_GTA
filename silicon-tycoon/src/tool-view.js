import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// A single live canvas is shared by all stations. Miniatures are cached for
// the active department, without loading the other GLBs during park startup.
const cache=new Map(),loader=new GLTFLoader()
let screen,scene,cam,model,name,az=.58,drag,dirty=true
const frameSize=1.44
function init(){
  screen=new T.WebGLRenderer({alpha:true,antialias:true})
  screen.setSize(640,444,false)
  screen.shadowMap.enabled=true
  screen.shadowMap.type=T.PCFShadowMap
  const el=screen.domElement
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=e.clientX}
  el.onpointermove=e=>{
    if(drag==null)return
    az+=(drag-e.clientX)*.013
    drag=e.clientX;dirty=true
  }
  el.onpointercancel=el.onpointerup=()=>drag=null
  el.ondblclick=()=>{az=.58;dirty=true}
  el.setAttribute('aria-label','设备模型，拖动旋转，双击复位')
  scene=new T.Scene()
  cam=new T.OrthographicCamera(-4,4,3,-3,.1,150)
  const sun=new T.DirectionalLight(0xfff3dc,2.25)
  sun.position.set(-9,19,14);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:50})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.009;sun.shadow.bias=-.00025;sun.shadow.radius=1.8
  const rim=new T.DirectionalLight(0xbbe2ff,.7);rim.position.set(12,10,1)
  scene.add(new T.HemisphereLight(0xe2f3ff,0xdae6ff,1.9),sun,rim)
}
function modelFor(key){
  if(!cache.has(key)){
    const file=window.MODELS?.[key]
    const source=file?loader.parseAsync(Uint8Array.from(atob(file),c=>c.charCodeAt(0)).buffer,''):loader.loadAsync('./public/models/'+key+'.glb')
    const record={}
    cache.set(key,record)
    source.then(gltf=>{
      gltf.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
      record.object=gltf.scene
    }).catch(e=>{console.error(e);record.error=true})
  }
  return cache.get(key)
}
function draw(rec,angle){
  if(model!==rec.object){if(model)scene.remove(model);model=rec.object;scene.add(model)}
  cam.position.set(35*Math.sin(angle),23,35*Math.cos(angle))
  cam.lookAt(0,0,0)
  cam.updateMatrixWorld()
  // Fit the real mesh rather than a cuboid, leaving enough room for tall tools.
  const box=new T.Box3(),v=new T.Vector3()
  model.updateMatrixWorld(true)
  model.traverse(o=>{
    if(!o.isMesh)return
    const transform=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld)
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(transform))
  })
  const middle=box.getCenter(v),size=box.getSize(new T.Vector3())
  const half=Math.max(size.x/frameSize,size.y)*.545
  cam.left=middle.x-half*frameSize;cam.right=middle.x+half*frameSize
  cam.top=middle.y+half;cam.bottom=middle.y-half
  cam.updateProjectionMatrix()
  screen.render(scene,cam)
}
export function showTool(){
  const holder=document.getElementById('machineView')
  if(!holder)return
  if(!screen)init()
  const key=holder.dataset.model,rec=modelFor(key)
  const thumbs=document.querySelectorAll('[data-thumbnail]')
  let made=false
  for(const node of thumbs){
    const current=modelFor(node.dataset.thumbnail)
    if(!current.thumb&&current.object&&!made){
      draw(current,.58)
      const stamp=document.createElement('canvas')
      stamp.width=136;stamp.height=95
      stamp.getContext('2d').drawImage(screen.domElement,0,0,136,95)
      current.thumb=stamp.toDataURL()
      made=true;dirty=true
    }
    if(current.thumb&&!node.firstChild){
      const img=new Image();img.src=current.thumb;img.alt='';img.draggable=false;node.appendChild(img)
    }
  }
  if(rec.error){holder.textContent='机台模型暂不可用';return}
  if(!rec.object)return
  if(name!==key){name=key;az=.58;dirty=true}
  if(!holder.contains(screen.domElement)){holder.replaceChildren(screen.domElement);dirty=true}
  if(!dirty)return
  draw(rec,az);dirty=false
}
