import * as T from 'three/webgpu'
import {Arena} from './arena.js'
import {Showroom} from './showroom.js'
import {Battlefield} from './combat.js'
class Renderer extends Battlefield {
 constructor(el,mini,audio){
  super(el,mini,audio)
  this.hangar=new Showroom()
  this.canvas=document.getElementById('space')
  this.boot()
 }
 init(index,land){
  this.arena?.release();this.arena=null
  if(index<3){
   super.init(index,land)
   document.getElementById('camera').textContent=['斜视 C','俯视 C','低空 C'][this.mode]
   return
  }
  this.stage?.release();this.stage=null
  this.arena=new Arena(this,index,land)
  this.land=this.arena.land;this.base=true
 }
 draw(...args){if(this.arena)return this.arena.draw(...args);return super.draw(...args)}
 target(...args){return this.arena?this.arena.target(...args):super.target(...args)}
 switchCamera(){if(this.arena)this.arena.switchCamera();else super.switchCamera()}
 async boot(){
  const out=document.getElementById('loading')
  try{
   const r=this.device=new T.WebGPURenderer({canvas:this.canvas,alpha:true,antialias:false,forceWebGL:location.search.includes('gl=1')})
   await r.init()
   r.setClearColor(0x000000,0)
   this.resize()
   this.thumbs=[]
   const preview=new T.Scene(),cam=new T.OrthographicCamera(-35,35,27,-27,.1,300)
   cam.position.z=130
   r.setSize(252,195,false)
   for(const model of this.hangar.models){
    const clone=model.clone();clone.visible=true;clone.rotation.set(.76,-2.25,.1)
    if(this.thumbs.length>=3){clone.position.y=-6;clone.scale.setScalar(1.17);clone.rotation.set(.63,-2.26,0)}
    preview.clear();preview.add(clone)
    r.render(preview,cam)
    const pic=Raid.surface(252,195);pic.getContext('2d').drawImage(this.canvas,0,0);this.thumbs.push(pic)
   }
   document.querySelectorAll('[data-ship] canvas').forEach((c,i)=>this.thumbnail(c,i+(document.body.classList.contains("ground")?3:0)))
   this.resize()
   this.ready=true
   this.hangar.draw(r,performance.now()/1000,.016)
   out.hidden=true
   document.body.dataset.backend=r.backend.isWebGPUBackend?'webgpu':'webgl2'
  }catch(e){this.ready=false;out.textContent='3D 初始化失败，请启用硬件加速并使用新版 Chrome 或 Edge';console.error(e)}
 }
 thumbnail(c,i){
  if(!this.thumbs?.[i])return
  c.width=252;c.height=195
  c.getContext('2d').drawImage(this.thumbs[i],0,0)
 }
 resize(){
  let ratio=Math.min(1,950/innerWidth,690/innerHeight)
  this.w=this.el.width=Math.round(innerWidth*ratio)
  this.h=this.el.height=Math.round(innerHeight*ratio)
  if(this.device?.backend)this.device.setSize(this.w,this.h,false)
 }
 title(now,dt){if(this.ready)this.hangar.draw(this.device,now*.001,dt)}
}
Object.assign(Raid,{Renderer,palette:['#ffbf3b','#64ffb4','#76dafe','#ffa1e2']})
