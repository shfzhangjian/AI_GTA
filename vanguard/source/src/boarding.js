// Keep the cargo on the same deck before and after the authoritative spawn.
// Everything below is indexed by simulation time, including at 30x and on join.
import {Vector3} from 'three'
import {groundHeight,coastDistance} from './maps.js'
import {makeModel,animateModel} from './models.js'
import {wave} from './ocean-waves.js'
import {sound} from './audio.js'

export const clearance=7.2
export const unloading=(e,time)=>e?.landingFrom!=null&&time-e.landedAt<clearance-1e-6
const clamp=t=>Math.min(1,Math.max(0,t))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const ramp=52.2
const rail=new Vector3()
const slots=[
  // lateral position, fore position, starts moving, crosses hinge, reaches water, clear
  [0,45.74,.58,1.57,2.65,5.38],
  [0,38.34,1.31,3.03,4.13,6.02],
  [2.24,50.4,2.36,3.12,5.14,6.67],
  [2.69,46.65,2.55,3.93,6.04,7.14],
  [-2.26,48.2,2.59,3.61,5.65,7.13],
  [-2.58,46.2,2.82,4.37,6.37,7.2],
  [-2.47,43.3,2.51,4.69,6.54,7.2]
]
export const seat=3
export function onDeck(root,slot,out){
  const [lane,start]=slots[slot]
  return out.set(lane,3.22,start).applyQuaternion(root.quaternion).add(root.position)
}
export function loadDeck(item,state,clock,passenger,high){
  const {root,e}=item
  if(!e.manifest?.length||!e.cargo){
    if(item.load){
      for(const obj of item.load)root.remove(obj)
      item.load=null
    }
    return
  }
  if(!root.visible)return
  if(!item.load){
    item.load=e.manifest.slice(0,slots.length).map((kind,i)=>{
      const obj=makeModel(kind,e.team,state.players[e.team].race)
      obj.name=kind
      const [lane,z]=slots[i]
      obj.position.set(lane,3.22,z)
      root.add(obj)
      return obj
    })
  }
  for(const [i,obj] of item.load.entries()){
    obj.visible=passenger!==e.id||i!==seat
    // During embarkation the same manifest crosses the bow in reverse order.
    // The visual is derived from host time, including on reconnect and seek.
    const [lane,z]=slots[i],left=e.loadingUntil-state.time
    let walking=false
    if(left>0){
      const track=i===1?0:i===0?1:i-2
      const armor=i<2
      const k=clamp((14.7-left-track*(armor?3.45:1.31)-(armor?0:4.38))/(armor?3.29:4))
      const start=armor?73+track*11:69+track*2.45
      const fore=start+(z-start)*k
      const lift=clamp((61-fore)/8.8)
      const spread=armor?0:lane*(1.7-.7*lift)
      obj.position.set(spread,.08+lift*3.14,fore)
      obj.rotation.y=armor?0:Math.PI*(1-ease((k-.87)/.13))
      obj.rotation.x=lift>0&&lift<1?(armor?.30:-.30):0
      walking=k>0&&k<1
    }else if(e.loadingUntil){
      obj.position.set(lane,3.22,z)
      obj.rotation.set(0,0,0)
    }
    if(obj.visible)animateModel(obj,clock+i*.73,walking,0,0,high&&!!passenger)
  }
}

export function landUnit(item,ship,w){
  const {root,e}=item
  const t=w.state.time-e.landedAt
  const [lane,start,go,hinge,wet,clear]=slots[e.landingSlot]||slots[2]
  const armor=e.kind==='tank'||e.kind==='scout'
  const a=ship.e.yaw,dx=Math.sin(a),dz=Math.cos(a)
  const fromDeck=clamp((t-go)/(hinge-go))
  const slope=clamp((t-hinge)/(wet-hinge)),u=clamp((t-wet)/(clear-wet))
  const z=start+(ramp-start)*fromDeck+8.48*slope
  const rootShip=ship.root
  const x=lane*(1-.11*ease(fromDeck))
  const deck=rail.set(x,3.22,z).applyQuaternion(rootShip.quaternion).add(rootShip.position)
  const px=deck.x+(e.x-deck.x)*u,pz=deck.z+(e.z-deck.z)*u
  const depth=coastDistance(w.map,px,pz)
  const foot=depth>0?-.12+wave(px,pz,w.clock)*.26:groundHeight(w.map,px,pz)
  const rollOff=armor?clamp((t-hinge+.23)/.5)*clamp((wet+.28-t)/.5):0
  const rise=armor?.185*rollOff:0
  const y=deck.y*(1-slope)+slope*foot+rise
  root.position.set(px,y,pz)
  const turn=u>0?Math.atan2(e.x-deck.x,e.z-deck.z):a
  root.rotation.set(.33*rollOff,a+Math.atan2(Math.sin(turn-a),Math.cos(turn-a))*ease(u*2),0,'YXZ')
  root.scale.setScalar(1)
  if(root.visible)animateModel(root,w.clock+.31*e.id,t>go&&t<clear,0,0,w.high&&!!w.view.fps,e)
  if(t>wet-.29&&depth>-.95){
    const {foam,mist}=w.ocean.spray
    for(const sign of [-1,1]){
      const d=sign*(armor?1.21:.15)
      const sx=px+dz*d,sz=pz-dx*d
      foam(sx,.14,sz,armor?1.52:.47,armor?3.38:1.05,a,0xeefaff,.75)
      for(let j=0;j<(armor?7:2);j++){
        const k=(w.clock*2.7+.29*j)%1
        mist(sx+dz*d*k*.52,.13+(armor?3.5:1.4)*k*(1-k),sz-dx*d*k*.52,armor?.68:.25,armor?.83:.27,0,0xf1ffff,.77*(1-k))
      }
    }
  }
  if(w.view.fps===e.id){
    const step=Math.floor((t-go)*3.45)
    if(t>go&&t<clear&&step!==item.stride){
      sound(t<wet?'tools':'splash',t<wet?.13:.29,step%2?.09:-.09,false,1.23)
      item.stride=step
    }
  }
}

// The passenger looks around freely without steering the ship. Transfer to
// the very same place in the squad when its network entities become available.
export function findMarine(a,ship){
  const squad=a.own.filter(e=>e.landingFrom===ship.id&&a.available(e.id)&&e.kind==='infantry')
  const preferred=seat+(a.net?.id?1:0)
  return squad.find(e=>e.landingSlot===preferred)||squad[0]
}
export function takeSeat(a,ship){
  const w=a.world
  if(!ship?.assault||ship.kind!=='landing'||ship.team!==a.team)return
  if(ship.loadingUntil>a.state.time)return a.hud.flash('部队正在登船，请等待跳板收起')
  const soldier=findMarine(a,ship)
  if(!ship.cargo&&!soldier)return a.hud.flash('该舰已无可接管的步兵')
  a.stopInput()
  a.rate=1
  a.select([soldier?.id||ship.id])
  w.enter(soldier||ship,!soldier)
  a.lastControl=0
  a.hud.mode()
  a.hud.sync()
  if(matchMedia('(pointer:fine)').matches&&w.canvas.requestPointerLock){
    try{w.canvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
}
export function rideUpdate(a){
  const w=a.world,v=w.view
  if(!v.fps||a.observing)return
  const unit=w.units.get(v.fps)?.e
  if(w.passenger&&unit){
    const ship=unit
    const delta=ship.yaw-w.passenger.yaw
    v.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))
    w.passenger.yaw=ship.yaw
    if(ship.cargo)return
    const soldier=findMarine(a,ship)
    if(!soldier){
      a.stopInput();w.leave();a.hud.mode()
      if(document.pointerLockElement)document.exitPointerLock()
      return
    }
    a.ids=[soldier.id]
    w.passenger=null
    v.fps=soldier.id
    a.hud.mode();a.hud.sync()
  }
  const aboard=!!unloading(w.units.get(v.fps)?.e,a.state.time)
  if(w.onRamp!==aboard){
    w.onRamp=aboard
    a.lastControl=0
    a.hud.mode();a.hud.sync()
    if(!aboard)a.hud.flash('已上岸 · 可自由移动与射击',1700)
  }
}

export function landingTeam(a){
  const s=a.world.map.scenario
  return s?.type==='landing'?0:s?.type==='defend'?1:a.team
}
export function updateWaves(a,bar){
  const {state,world:w}=a
  const team=landingTeam(a)
  const group=state.entities.filter(e=>e.assault<=3&&e.team===team)
  bar.hidden=!!(state.quartet||a.observing||state.defense||w.view.fps||!group.length||a.attack||a.bombard||a.build)
  if(bar.hidden)return
  const own=team===a.team
  const secured=state.beachheads?.some(b=>b.team===team&&b.secured)
  const label=secured?(own?'已占滩头':'滩头失守'):(own?'登陆梯队':'敌方梯队')
  const start=bar.firstElementChild
  start.classList.toggle('start',!a.live)
  start.textContent=a.live?label:'▶ 开始行动'
  start.title=a.live?'定位交战海滩':'指挥舰队与岸防部队'
  for(const b of bar.querySelectorAll('[data-wave]')){
    const n=Number(b.dataset.wave)
    const ship=group.find(e=>e.assault===n)
    const damaged=!ship||ship.hp<ship.maxHp*.32
    const dist=ship?Math.max(0,Math.hypot(ship.shoreX-ship.x,ship.shoreZ-ship.z)-61):0
    const phase=!ship?'沉没':!ship.cargo?(state.time-ship.landedAt<clearance?'离舰':'上岸'):
      !ship.autoLand?'手动':state.time<ship.depart?'集结':dist<50?'靠岸':'航行'
    b.disabled=!ship
    b.title='第 '+n+' 批 · '+phase
    b.classList.toggle('selected',a.ids.includes(ship?.id))
    b.classList.toggle('danger',damaged)
    b.lastElementChild.textContent=phase
    b.style.setProperty('--progress',(ship?.cargo?100*clamp(1-dist/(n===1?136:n===2?245:257)):100)+'%')
  }
}

// Reconstruct the objective from the authoritative snapshot even on a
// late join. Keep a shorter status in the flotilla bar after the banner.
export function beachReport(a,panel){
  const team=landingTeam(a)
  const {state}=a
  const b=state.beachheads?.find(x=>x.team===team)
  panel.hidden=!b||(!b.secured&&!(b.progress>0))||(b.secured&&state.time-b.securedAt>8&&!(state.time<a.beachViewUntil))
  if(panel.hidden)return
  const enemy=!a.observing&&team!==a.team
  const who=a.observing?(team?'红方 · ':'蓝方 · '):''
  panel.classList.toggle('hostile',enemy)
  panel.classList.toggle('secured',!!b.secured)
  panel.firstElementChild.textContent=who+(b.secured?(enemy?'滩头失守':'抢滩成功'):(enemy?'敌军抢滩':'争夺滩头'))
  panel.querySelector('span').textContent=b.secured?
    (enemy?'敌军已建立滩头阵地':'滩头阵地已建立 · 补给到达'):
    b.count+' 个单位在岸 · '+Math.floor(b.progress*100)+'%'
  panel.style.setProperty('--held',(b.secured?100:b.progress*100)+'%')
}
