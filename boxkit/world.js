import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {makeProp} from './stationery.js'
import {wood,mat} from './table.js'
import {stock,packageArt} from './pack.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeAnimal} from './animals.js'
import {makeVehicle} from './vehicles.js'
import {sample,toyNames} from './catalog.js'
const $=s=>document.querySelector(s)
export const G=()=>new T.Group()
export const papers=[], thumbs=[], decals=['★','♥','✿','✦','⚡','●']
export const colors=[0xf64732,0xf9b220,0x22a58e,0x3087e6,0xc067cf,0x503332]
export const ents=['body','earL','earR','face','charm']
const tex=(c,repeat=false)=>{
 const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8
 if(repeat)x.wrapT=x.wrapS=T.RepeatWrapping
 return x
}
const canvas=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const textures=[], inks={}, stash=[]
export const renderer=new T.WebGLRenderer({canvas:$('#stage'),alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const pm=new T.PMREMGenerator(renderer)
const studio=pm.fromScene(new RoomEnvironment(),.023).texture
pm.dispose()
const createScene=(s)=>{
 const scene=new T.Scene()
 scene.environment=studio;scene.environmentIntensity=.26
 const sun=new T.DirectionalLight(0xfff0da,2.14);sun.position.set(-4.4,7.8,6.4)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.009;sun.shadow.bias=-.00028
 Object.assign(sun.shadow.camera,{top:s,bottom:-s,right:s,left:-s,near:.3,far:38});sun.shadow.camera.updateProjectionMatrix()
 const rim=new T.DirectionalLight(0xfff9ed,1.04);rim.position.set(4,6,-4)
 const fill=new T.HemisphereLight(0xfff8ed,0xf2baa3,1.12)
 scene.add(sun,rim,fill)
 return scene
}
export const world=createScene(5), cam=new T.OrthographicCamera(-8,8,4,-4,.1,100)
const table=createScene(12);cam.position.z=24
const itemScene=createScene(4)
const viewCam=new T.OrthographicCamera(-3,3,3,-3,.01,50);viewCam.position.z=15
export const pivot=G();world.add(pivot)
let deskMade=false, props=[],board,plank,stagePlane
function smudge(){
 let cv=canvas(256),ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(128,128,0,128,128,128)
 for(const [x,v] of [[0,.9],[.3,.72],[.58,.34],[.8,.08],[1,0]])gr.addColorStop(x,'rgba(36,20,11,'+v+')')
 ctx.fillStyle=gr;ctx.fillRect(0,0,256,256);return tex(cv)
}
const fuzz=smudge()
export function shadow(w,h,opacity=.48){
 const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:fuzz,transparent:true,opacity,depthWrite:false}))
 q.renderOrder=-5;return q
}
export const pool=shadow(4.6,1.49,.49), hard=shadow(3.16,.578,.66)
world.add(pool,hard)
function surf(map,w=1,h=1){
 let q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:1}))
 q.rotation.x=-Math.PI/2;q.receiveShadow=true;return q
}
function initDesk(){
 deskMade=true
 stagePlane=G();stagePlane.rotation.x=.977;table.add(stagePlane)
 plank=surf(tex(wood()));stagePlane.add(plank)
 const mc=mat(),c=canvas(mc.width,mc.height),ctx=c.getContext('2d')
 ctx.beginPath();ctx.roundRect(0,0,c.width,c.height,42);ctx.clip();ctx.drawImage(mc,0,0)
 board=surf(tex(c));board.material.alphaTest=.4;board.castShadow=true
 board.position.y=.069;stagePlane.add(board)
 const under=board.clone();under.material=new T.MeshBasicMaterial({map:board.material.map,color:0x405758,alphaTest:.4})
 under.position.y=.029;stagePlane.add(under);board.userData.under=under
 for(const [n,x,y,s,a] of [['cup',.052,.31,.655,.13],['pencils',.102,.87,1.22,-.92],['tape',.849,.914,.932,.04],['scissors',.954,.894,1.21,.62],['glue',.915,.216,.72,.25],['scraps',.267,.934,.87,-.46],['scraps',.759,.18,.71,.34]]){
    const obj=makeProp(n),base=G(),ao=shadow(n==='pencils'?1.52:2,n==='scissors'?3.8:n==='pencils'?3.41:1.96,.47)
    ao.rotation.x=-Math.PI/2;ao.position.y=.006;base.add(obj,ao);stagePlane.add(base)
    props.push({n,x,y,s,a,base})
 }
}
export function layout(){
 if(!deskMade)initDesk()
 const w=innerWidth,h=innerHeight,k=w/h,H=8,W=8*k,mobile=k<1.04
 Object.assign(cam,{left:-W/2,right:W/2,top:4,bottom:-4});cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,2100/w));renderer.setSize(w,h,false)
 plank.scale.set(Math.max(W*1.04,11),11.13,1)
 board.scale.set(mobile?W*.99:Math.min(10.86,Math.max(W*.707,8.33)),mobile?6.4:7.98,1)
 board.position.set(mobile?0:-W*.017,.069,mobile?-.318:.432);board.rotation.z=.028
 let under=board.userData.under;under.scale.copy(board.scale);under.position.copy(board.position);under.position.y=.029;under.rotation.z=.028
 for(let {n,x,y,s,a,base} of props){
  base.visible=!mobile||['pencils','tape','scraps'].includes(n)
  base.position.set((x-.5)*W,.085,((y-.5)*8+.085*.55)/.829)
  base.rotation.y=a;base.scale.setScalar(s*(mobile?.48:Math.min(1,k*.59)))
 }
 renderer.render(table,cam)
 let dest=$('#desk')
 dest.width=renderer.domElement.width;dest.height=renderer.domElement.height
 dest.getContext('2d').drawImage(renderer.domElement,0,0)
 renderer.clear()
}
export function toScreen(p){
 let v=p.clone().project(cam)
 return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
}
export function toWorld(x,y){
 return new T.Vector3((x-innerWidth/2)*8/innerHeight,(innerHeight/2-y)*8/innerHeight,0)
}
function pattern(){
 const c=canvas(512),ctx=c.getContext('2d'),im=ctx.createImageData(512,512)
 let seed=96
 for(let i=0;i<im.data.length;i+=4){
  seed=seed*16807%2147483647
  let v=92+seed%78+13*Math.sin(.34*((i/4)%512))
  im.data.set([v,v,v,255],i)
 }
 ctx.putImageData(im,0,0)
 const p=tex(c,true);p.colorSpace=T.NoColorSpace;return p
}
const bumps=pattern()
function processModel(root){
 root.position.set(0,0,0)
 root.traverse(o=>{
  if(!o.isMesh)return
  o.receiveShadow=o.castShadow=true
  let m=o.material
  if(m.userData.extra)return
  m.userData.extra=true
  if(!/Eye|Bell|fffd/.test(m.name)){
    m.roughness=.88
    m.bumpMap=bumps;m.bumpScale=.009
  }
  if(m.name==='M_Bell'){m.metalness=.39;m.roughness=.25;m.envMapIntensity=2.7}
  if(m.name==='M_Eye'){m.roughness=.24;m.envMapIntensity=.73}
 })
}
function stickTex(type,color){
 let id=type+'-'+color
 if(inks[id])return inks[id]
 let c=canvas(256),p=c.getContext('2d')
 p.beginPath()
 if(Array.isArray(type)){for(const [x,y] of type)p.lineTo(x*2.56,y*2.56)}
 else if(type===1){p.moveTo(128,220);p.bezierCurveTo(-86,82,84,-22,128,78);p.bezierCurveTo(188,-22,344,79,128,220)}
 else if(type===4){for(let [x,y] of [[145,20],[49,144],[116,144],[93,235],[207,105],[145,105],[170,20]])p.lineTo(x,y)}
 else if(type===5)p.arc(128,128,86,0,Math.PI*2)
 else {
 let n=type===3?4:5;for(let i=0;i<2*n;i++){
  let a=i*Math.PI/n,r=i%2?(type===3?31:54):102
  if(type===2){p.moveTo(128+Math.cos(a)*61+48,128+Math.sin(a)*61);p.arc(128+Math.cos(a)*61,128+Math.sin(a)*61,48,0,Math.PI*2);i++}
  else p.lineTo(128+Math.sin(a)*r,128-Math.cos(a)*r)
 }}
 p.closePath();p.strokeStyle='#fff6dc';p.lineJoin='round';p.lineWidth=22;p.stroke();p.fillStyle='#'+colors[color].toString(16).padStart(6,'0');p.fill()
 if(type===2){p.beginPath();p.arc(128,128,32,0,7);p.fillStyle='#ffe485';p.fill()}
 return inks[id]=tex(c)
}
const stickerGeo=new T.PlaneGeometry(.46,.46),stickerMat={}
export function sticker(o){
 const {type,color,x,y}=o
 let m=stickerMat[type+'-'+color]??=new T.MeshStandardMaterial({map:stickTex(type,color),transparent:true,alphaTest:.45})
 let obj=new T.Mesh(stickerGeo,m);obj.position.set(x,y,o.z||.936)
 obj.rotation.z=.17*Math.sin(x*7+y);return obj
}
export function assemble(cfg){
 const {id,stock:idx,color,smile,stickers}=cfg
 if(id>=4){
  const piece=id>=8?makeVehicle(cfg):makeAnimal(cfg)
  for(let s of stickers||[]){
   const obj=sticker(s)
   if(s.normal)obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...s.normal))
   obj.scale.setScalar(id>=8?.7:.85)
   piece.root.add(obj)
   if(s.joint){
    let target=piece.root
    for(let index of s.joint)target=target?.children[index]
    if(target&&target!==obj)target.attach(obj)
   }
  }
  return piece
 }
 const root=stash[id].clone(true),parts={}
 for(let e of root.children)parts[e.name.slice(3)]=e
 const paint=new T.Color(colors[color])
 let stockMat,paintMat
 root.traverse(o=>{
    if(!o.isMesh)return
    let m=o.material
    if(m.name==='M_Stock'){
      if(!stockMat){stockMat=m.clone();stockMat.map=textures[idx];stockMat.color.set(0xffffff)}
      o.material=stockMat
    }
    if(m.name==='M_Paint'){
     if(!paintMat){paintMat=m.clone();paintMat.color.copy(paint)}
     o.material=paintMat
    }
 })
 parts.happy.visible=!!smile;parts.eyes.visible=!smile
 for(let s of stickers||[])root.add(sticker(s))
 return {root,parts,drop(){stockMat?.dispose();paintMat?.dispose()}}
}
export function capture(obj,w=242,h=234,rx=.22,ry=-.32,margin=1.1){
 const a=G(),pivot=G()
 a.add(pivot);pivot.add(obj)
 let b=new T.Box3().setFromObject(obj),mid=b.getCenter(new T.Vector3())
 pivot.position.copy(mid).multiplyScalar(-1);a.rotation.set(rx,ry,0,'YXZ')
 itemScene.add(a);a.updateMatrixWorld(true)
 b=new T.Box3().setFromObject(a);let size=b.getSize(new T.Vector3()),d=Math.max(size.y,size.x*h/w)*margin/2
 mid=b.getCenter(new T.Vector3())
 Object.assign(viewCam,{top:mid.y+d,bottom:mid.y-d,left:mid.x-d*w/h,right:mid.x+d*w/h});viewCam.updateProjectionMatrix()
 const old=renderer.getSize(new T.Vector2()),dp=renderer.getPixelRatio()
 renderer.setPixelRatio(1);renderer.setSize(w,h,false)
 renderer.render(itemScene,viewCam)
 let c=canvas(w,h);c.getContext('2d').drawImage(renderer.domElement,0,0)
 renderer.setSize(old.x,old.y,false);renderer.setPixelRatio(dp)
 itemScene.remove(a);pivot.remove(obj)
 return c.toDataURL('image/png')
}
export function portrait(cfg,w=244,h=234){
 let {root,drop}=assemble(cfg)
 let result=capture(root,w,h,.197,-.28,1.038);drop();return result
}
function carton(i){
 const obj=G(),a=packageArt(i),front=tex(a),side=[0xc0884d,0xf98599,0x48ae93,0x577bca][i]
 let m=new T.MeshStandardMaterial({color:side}),f=new T.MeshStandardMaterial({map:front})
 const cube=new T.Mesh(new T.BoxGeometry(1.44,1.8,.794),[m,m,m,m,f,m]);obj.add(cube)
 const seam=new T.Mesh(new T.BoxGeometry(1.453,.042,.809),new T.MeshStandardMaterial({color:0xffdfa8}));seam.position.y=.892;obj.add(seam)
 for(let j=0;j<3;j++){
   let l=new T.Mesh(new T.BoxGeometry(1.455,.043,.305),seam.material)
   l.position.y=-.448-j*.128;obj.add(l)
 }
 return capture(obj,197,206,.18,-.35,1.048)
}
export async function assets(){
 let bytes=Uint8Array.from(atob(boxModels),x=>x.charCodeAt(0))
 let raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let tree=(await new GLTFLoader().parseAsync(raw,'')).scene
 for(let i=0;i<4;i++){
  let t=tree.getObjectByName('Toy'+i)
  processModel(t);stash.push(t);textures.push(tex(stock(i),true))
 }
 for(let id=0;id<toyNames.length;id++){
   thumbs.push(portrait(sample(id)))
   if(id<4)papers.push(carton(id))
 }
}
export const mapFor=i=>textures[i]
export function draw(){renderer.render(world,cam)}
