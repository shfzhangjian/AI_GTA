import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {WEAPONS,statsFor} from './sim.js'
import {applyMods} from './modArt.js'

const loader=new GLTFLoader(), models={}, pending={}
const slots=WEAPONS.map((_,i)=>i)
const mounts={
  ar:{left:-.23,right:.09,eye:.133,depth:.486,front:-.58,kick:.94},
  vx:{left:-.177,right:.08,eye:.126,depth:.431,front:-.425,kick:.63},
  sr:{left:-.25,right:.106,eye:.14,depth:.536,front:-.80,kick:1.9},
  awm:{left:-.25,right:.106,eye:.14,depth:.536,front:-.80,kick:2.15},
  nova:{left:-.177,right:.08,eye:.126,depth:.431,front:-.425,kick:1.55,color:0xff473a,flash:.095,size:.43},
  volt:{left:-.23,right:.09,eye:.133,depth:.486,front:-.58,kick:.52,color:0xbb91ff,flash:.034,size:.21},
  titan:{left:-.27,leftY:-.092,right:.09,rightY:-.121,eye:.145,depth:.526,front:-.70,kick:1.3,color:0xffbe5b,flash:.073,size:.34},
}
export const thumbs=[]
export function load(i){
  return pending[i]??=loader.loadAsync('assets/'+(i==='unit'?'unit':WEAPONS[i].key)+'.glb')
    .then(g=>models[i]=g.scene).catch(e=>{pending[i]=null;throw e})
}
export function model(i){return models[i].clone()}
export function lightRig(scene,renderer){
  const generator=new T.PMREMGenerator(renderer), room=new RoomEnvironment()
  const env=generator.fromScene(room,.04)
  room.dispose();generator.dispose()
  scene.environment=env.texture;scene.environmentIntensity=.48
  const sky=new T.HemisphereLight(0xe1f3ff,0x7e7572,1)
  const key=new T.DirectionalLight(0xffefd6,2.07)
  key.position.set(-3,4,2)
  const edge=new T.DirectionalLight(0xafdfff,3.1)
  edge.position.set(2,3,-4)
  scene.add(sky,key,edge)
  return {env,key,edge}
}

let studio
const emptySlots=[0,0,0]
export function preview(canvasHolder,index,angle=.18,tilt=.09,scale=1,mods=emptySlots){
  if(!studio){
    const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
    const scene=new T.Scene(), cam=new T.PerspectiveCamera(26,1,.01,12)
    const pivot=new T.Group()
    scene.add(pivot)
    const rigs=slots.map(i=>{
      const prop=model(i), bounds=new T.Box3().setFromObject(prop)
      const center=bounds.getCenter(new T.Vector3())
      prop.position.sub(center)
      const mount=new T.Group()
      mount.add(prop);pivot.add(mount);mount.scale.setScalar(1/bounds.getSize(new T.Vector3()).z)
      return mount
    })
    lightRig(scene,r)
    studio={r,scene,cam,pivot,rigs}
  }
  const {r,scene,cam,pivot,rigs}=studio
  const w=canvasHolder?.clientWidth||600,h=canvasHolder?.clientHeight||246
  if(!w||!h)return
  if(canvasHolder&&r.domElement.parentElement!==canvasHolder)canvasHolder.prepend(r.domElement)
  const row=Array.isArray(mods?.[0])?mods[index]:mods
  applyMods(rigs[index].children[0],WEAPONS[index].key,row)
  if(studio.active!==index){
    for(let i=0;i<rigs.length;i++)rigs[i].visible=i===index
    studio.active=index
  }
  pivot.rotation.set(tilt,Math.PI/2+angle,-.035,'XYZ')
  cam.aspect=w/h
  cam.position.z=(.12+Math.max(.919,2.47/cam.aspect))/scale
  cam.updateProjectionMatrix()
  const density=Math.min(1.45,1800/w,1400/h)
  const width=Math.floor(w*density),height=Math.floor(h*density)
  if(r.domElement.width!==width||r.domElement.height!==height)r.setSize(width,height,false)
  r.render(scene,cam)
  if(!canvasHolder)thumbs[index]=r.domElement.toDataURL('image/webp',.94)
}
export async function warmup(mods){
  await Promise.all(slots.map(load))
  for(const i of slots)preview(null,i,.05,.025,1.07,mods)
}

// A segmented sleeve, padded cuff and glove. Batch the small panels into three surfaces per hand.
const textiles=[0x292f33,0x12181f,0x596358,0xd57023].map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===3?.45:.87}))
function glove(left){
  const group=new T.Group(), parts=textiles.map(()=>[])
  function block(mat,x,y,z,w,h,d,b,rx=0,ry=0,rz=0){
    const g=new RoundedBoxGeometry(w,h,d,2,b)
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
    parts[mat].push(g)
  }
  function tube(mat,a,b,r1,r2){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const offset=end.clone().sub(start), c=start.lerp(end,.5)
    const g=new T.CylinderGeometry(r2,r1,offset.length(),14).toNonIndexed()
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),offset.normalize()))
    g.translate(c.x,c.y,c.z)
    parts[mat].push(g)
  }
  const s=left?-1:1, el=left?[-.34,-.27,.43]:[.23,-.23,.39]
  const at=t=>el.map((x,i)=>x*t+(1-t)*[s*.037,-.018,.021][i])
  tube(2,at(.21),at(1.38),.067,.108)
  for(let j=0;j<5;j++)tube(j%3===0?0:2,at(.27+j*.113),at(.31+j*.113),.072+j*.004,.074+j*.004)
  tube(0,at(0),at(.25),.049,.06)
  tube(1,at(.13),at(.21),.063,.068)
  tube(3,at(.16),at(.173),.066,.066)
  if(left){
    block(0,-.024,0,.008,.076,.065,.123,.021,0,-.16,-.28)
    block(1,-.055,.015,.002,.02,.044,.093,.009,0,-.16,-.28)
    for(let j=0;j<4;j++){
      const z=.039-j*.027
      block(1,.015,.002,z,.076,.033,.026,.011)
      block(0,.045,.027,z,.026,.066,.026,.012,0,0,-.05)
      block(2,-.06,.025,z,.014,.03,.019,.006)
    }
    block(0,-.046,.043,-.016,.031,.041,.085,.015,.38,0,0)
  }else{
    block(0,.032,.001,.025,.075,.108,.083,.023)
    for(let j=0;j<4;j++)block(j%2,0,.038-j*.027,-.02,.093,.029,.043,.012)
  }
  parts.forEach((list,i)=>{
    if(!list.length)return
    group.add(new T.Mesh(mergeGeometries(list),textiles[i]))
    list.forEach(g=>g.dispose())
  })
  return group
}

export class Hands{
  constructor(renderer){
    this.scene=new T.Scene()
    this.cam=new T.PerspectiveCamera(57,1,.025,6)
    this.lighting=lightRig(this.scene,renderer)
    this.lighting.key.intensity=1.68;this.lighting.edge.intensity=1.83
    this.mount=new T.Group()
    this.scene.add(this.mount)
    this.items=slots.map(i=>{
      const prop=model(i);this.mount.add(prop)
      return prop
    })
    this.left=glove(true);this.right=glove(false)
    this.mount.add(this.left,this.right)
    const c=document.createElement('canvas');c.width=c.height=128
    const ctx=c.getContext('2d'), grad=ctx.createRadialGradient(64,64,2,64,64,64)
    for(const [x,color] of [[0,'#ffffff'],[.17,'#fff6cf'],[.41,'#ffae41ce'],[1,'#fa350000']])grad.addColorStop(x,color)
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
    ctx.fillStyle='#fff8ca';ctx.translate(64,64)
    for(let j=0;j<7;j++){ctx.rotate(.89);ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(0,40+j%3*9);ctx.lineTo(6,0);ctx.fill()}
    this.flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}))
    this.glow=new T.PointLight(0xff982c,0,1.1)
    this.mount.add(this.flare,this.glow)
    this.phase=this.kick=this.flash=this.toss=this.zoom=this.dip=0
    this.current=-1
  }
  reset(id){
    this.current=-1;this.zoom=this.flash=this.kick=this.toss=this.phase=0
    this.lighting.key.color.set([0xfff2cf,0xdfeeff,0x8ccaff,0xffefcc,0xffd4a8,0xe2f2ff][id])
    this.lighting.edge.color.set([0xb5e2ff,0xf6fcff,0xff52ae,0xb9e5ff,0xa3d1ff,0xffe3b1][id])
    this.scene.environmentIntensity=id===2?.25:.46
  }
  update(p,dt,t,aspect,slide=0,dash=0){
    const i=p.weapon, mount=mounts[WEAPONS[i].key]
    applyMods(this.items[i],WEAPONS[i].key,p.mods)
    const charge=p.mods?.[1]??0
    if(this.current!==i||charge!==this.charge){
      this.charge=charge
      this.reloadTime=statsFor(i,p.mods).reload
    }
    if(this.current!==i){
      this.items.forEach((m,j)=>m.visible=i===j)
      this.left.position.set(0,mount.leftY??-.077,mount.left)
      this.right.position.set(0,mount.rightY??-.122,mount.right)
      this.glow.color.setHex(mount.color??0xff982c)
      this.flare.material.color.setHex(mount.color??0xffffff)
      this.flare.position.set(0,0,mount.front-.09)
      this.glow.position.set(0,.03,mount.front-.025)
      this.dip=this.current===-1?.05:.23;this.current=i
    }
    this.cam.aspect=aspect;this.cam.fov=aspect<1.2?70:57;this.cam.updateProjectionMatrix()
    this.zoom=T.MathUtils.damp(this.zoom,p.ads&&!p.reload&&!this.toss?1:0,19,dt)
    const a=this.zoom, hip=1-a, speed=Math.min(1,Math.hypot(p.vx,p.vz)/5)
    this.phase+=dt*(p.sprint?15:10)*speed*(1-slide)
    const roll=Math.sin(this.phase)*speed, lift=Math.cos(this.phase*2)*speed
    const reload=p.reload?Math.sin(Math.PI*p.reload/this.reloadTime):0
    const throwAnim=Math.sin(this.toss/.45*Math.PI)
    this.toss=Math.max(0,this.toss-dt);this.dip=Math.max(0,this.dip-dt)
    const pose=reload+.88*throwAnim+this.dip*3.2
    const k=this.kick, sprint=p.sprint?1:0
    this.mount.position.set(
      hip*(Math.min(.214,aspect*.154)+roll*.012-.04*pose),
      -mount.eye*a+hip*(-.218-.023*slide-.055*dash+.005*Math.sin(t*1.83)+lift*.007-.045*sprint)-pose*.14+k*.01,
      -mount.depth-.045*a+.028*k+pose*.028)
    this.mount.rotation.set(.104*hip+.05*k-.32*pose-.106*sprint,.245*hip+.18*pose+.32*sprint,.031*hip+roll*.024*hip-.76*reload-.15*sprint+hip*(.24*slide-.19*dash),'YXZ')
    this.left.position.y=(mount.leftY??-.077)-reload*.18
    this.glow.intensity=this.flash>0?.98:0
    this.flare.visible=this.flash>0&&a<.8
    if(this.flare.visible){this.flare.scale.setScalar(mount.size??(WEAPONS[i].scope ? .47 : .27+Math.random()*.1));this.flare.material.rotation=Math.random()*6}
    this.kick*=Math.exp(-dt*23)
    this.flash=Math.max(0,this.flash-dt)
  }
  fire(i){
    const mount=mounts[WEAPONS[i].key]
    this.flash=mount.flash??.062
    this.kick=mount.kick
  }
  render(renderer){if(WEAPONS[this.current]?.scope&&this.zoom>.74)return;renderer.clearDepth();renderer.render(this.scene,this.cam)}
}
