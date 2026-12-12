import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {rigFrom,keys,pose} from './dance.js'

export const roster=[
  {file:'dancer',name:'橘焰',code:'FLUX',color:'#ff8a38',style:'电子街头'},
  {file:'neko',name:'霓猫',code:'NEKO',color:'#23e9ce',style:'霓虹猫耳'},
  {file:'bass',name:'磁带',code:'BASS',color:'#ff65b9',style:'复古嘻哈'},
  {file:'aero',name:'疾风',code:'AERO',color:'#c2fa54',style:'极速机甲'}
]
const crew=[]
const attachments=new WeakMap()
export async function loadCrew(base){
  crew[0]=base.clone()
  await Promise.all(roster.slice(1).map(async({file},i)=>{
    const gltf=await new GLTFLoader().loadAsync(window.BS_CREW?.[i]||'./'+file+'.glb')
    const root=gltf.scene
    rigFrom(root)
    root.traverse(o=>{if(o.isMesh&&o.material.name.includes('visor'))o.material.envMapIntensity=2.1})
    crew[i+1]=root
  }))
}

// All models share the 15 named pivots. Change only the rigid attachments,
// leaving the live animation, skateboard rig and trails bound to those pivots.
export function dress(root,hero=0,ghost=false){
  const old=attachments.get(root)
  if(old?.hero===hero)return old.materials
  const rig=rigFrom(root),base=rigFrom(crew[hero]||crew[0])
  const attached=(obj)=>obj.children.filter(c=>!keys.includes(c.name))
  for(const key of keys){
    for(const piece of attached(rig[key]))rig[key].remove(piece)
    for(const piece of attached(base[key]))rig[key].add(piece.clone())
  }
  if(old)for(const mat of old.materials)mat.dispose()
  const isolated=new Map()
  if(ghost)root.traverse(o=>{
    if(!o.isMesh)return
    if(!isolated.has(o.material)){
      const mat=o.material.clone()
      mat.transparent=true
      isolated.set(o.material,mat)
    }
    o.material=isolated.get(o.material)
  })
  const materials=[...isolated.values()]
  attachments.set(root,{hero,materials})
  return materials
}

export function portraits(stage){
  const {renderer}=stage
  const scene=new T.Scene()
  scene.environment=stage.scene.environment
  scene.environmentIntensity=.7
  for(const obj of stage.scene.children)if(obj.isLight)scene.add(obj.clone())
  const camera=new T.PerspectiveCamera(32,1,.05,12)
  camera.position.set(.13,1.89,1.91)
  camera.lookAt(0,1.63,0)
  const size=renderer.getSize(new T.Vector2())
  renderer.setSize(238,238,false)
  try{
    return crew.map((template,i)=>{
      const model=template.clone()
      const rig=rigFrom(model)
      pose(rig,.55+i*.22)
      model.rotation.y=i%2?-.31:.34
      scene.add(model)
      renderer.render(scene,camera)
      const url=renderer.domElement.toDataURL('image/png')
      scene.remove(model)
      return url
    })
  }finally{renderer.setSize(size.x,size.y,false)}
}

const $=s=>document.querySelector(s)
export function characterPicker(storage,choose){
  const ids=[0,1].map(i=>{
    const id=storage.read('hero'+i,i)
    return Number.isInteger(id)&&roster[id]?id:i
  })
  const dialog=$('#crewDialog')
  const list=$('.crewCards')
  let faces=[],slot=0
  function paint(){
    for(const btn of document.querySelectorAll('[data-player-select]')){
      const side=Number(btn.dataset.playerSelect)
      const id=ids[side],meta=roster[id]
      btn.style.setProperty('--hero',meta.color)
      btn.querySelector('img').src=faces[id]
      btn.querySelector('b').textContent=meta.name
      btn.setAttribute('aria-label',(side?'右侧玩家':'当前玩家')+'选择角色，'+meta.name)
      btn.onclick=()=>open(side)
    }
  }
  function open(i){
    slot=i
    $('.crewCards').querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',String(ids[slot]===k)))
    $('#crewDialog h2').textContent=(slot?'2P · ':'')+'选择角色'
    dialog.showModal()
  }
  function init(stage){
    faces=portraits(stage)
    list.replaceChildren(...roster.map((meta,i)=>{
      const card=document.createElement('button')
      card.style.setProperty('--hero',meta.color);card.dataset.id=i
      card.innerHTML='<strong>'+meta.code+'</strong><img alt=""><span><b>'+meta.name+'</b><small>'+meta.style+'</small></span><i>✓</i>'
      card.querySelector('img').src=faces[i]
      card.onclick=()=>{
        ids[slot]=i
        storage.write('hero'+slot,i)
        dialog.close();paint()
        choose(i,slot)
      }
      return card
    }))
    paint()
  }
  $('#crewDialog .sheetX').onclick=()=>dialog.close()
  return {ids,init,paint,open}
}
export const miniHero=(side=0)=>'<button class="miniHero" data-player-select="'+side+'"><img alt=""><b></b><svg><use href="#ic-right"/></svg></button>'
