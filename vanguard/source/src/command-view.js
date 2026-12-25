import {DEFS} from './sim.js'
import {major} from './scale.js'

// The orthographic camera compresses the ground along Z. Use the same
// projection when framing high aircraft, terrain and ground forces together.
export const pitch=.693
const altitude=1/Math.tan(pitch)
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const groundZ=e=>e.z-(e.y||0)*altitude

// Enlarge small silhouettes only at command distances. A cap per class
// prevents a distant soldier from growing into the next formation slot.
export function modelScale(w,e){
  if(w.closeup?.city||e.bunker||!w.classic||w.view.fps||e.deck||e.kind==='carrier'||e.kind==='landing')return 1
  const d=DEFS[e.kind]
  if(d.building&&e.kind!=='turret')return 1
  const size=clamp(w.h/900,.72,1.45)/w.ppm
  if(d.r<.6)return clamp(18*size,1,5.8)
  if(e.kind==='drone')return clamp(14*size,1,6)
  if(major(e))return clamp(144*size/d.length,1,2.4)
  if(e.naval)return clamp(46*size/d.length,1,3.8)
  if(e.air)return clamp(68*size/d.length,1,1.8)
  return clamp((d.r>4?56:48)*size/d.length,1,2.75)
}

function setFrame(w,x,z,zoom){
  w.view.zoom=clamp(zoom,.003,5.2)
  w.focus(x,z)
  w.lens()
}

// Fit both axes, including narrow touch screens. Leave room below the
// formation for orders and production, and above it for the resource bar.
export function fit(w,x,z,width,depth){
  const scale=w.height*w.view.zoom
  const height=Math.max(width*w.h/w.w,depth*Math.sin(pitch))
  setFrame(w,x,z,scale/height)
}

export function homeView(w,hq){
  if(w.classic)fit(w,hq.x,hq.z+(hq.team?-1:1)*16,358,374)
  else setFrame(w,hq.x,hq.z,.195)
}

export function openingView(w,net){
  const {map,team,state}=w,id=map.id,defense=state.defense
  const hq=state.entities.find(e=>e.team===team&&e.kind==='hq')
  if(!hq)return
  if(id===22)return fit(w,hq.x+45,hq.z,826,864)
  const carrier=state.entities.find(e=>e.team===team&&e.kind==='carrier')
  if(!defense&&map.scenario){
    const {type,focus:f,bases,approach}=map.scenario
    const k=w.classic?1:.73
    if(type==='quartet')return fit(w,f.x+95,f.z-48,790*k,835*k)
    if(type==='city')return fit(w,f.x,f.z+7,352*k,302*k)
    if(type==='air'){
      const dx=bases[0].x-f.x,dz=bases[0].z-f.z,r=490/Math.hypot(dx,dz)
      return fit(w,f.x+r*dx,f.z+r*dz-128,1430*k,1740*k)
    }
    if(type==='islands')return fit(w,f.x,f.z,940*k,1130*k)
    const lead=state.entities.find(e=>e.assault===1&&e.team===team)
    if(lead){
      const fleet=state.entities.filter(e=>e.team===team&&e.assault&&e.assault<=3)
      const x=fleet.reduce((sum,e)=>sum+e.x,0)/fleet.length
      const z=fleet.reduce((sum,e)=>sum+e.z,0)/fleet.length
      const portrait=w.h>w.w
      return fit(w,x+(f.x-x)*(portrait?.105:.21),z+(f.z-z)*.18+14,portrait?390:615*k,580*k)
    }
    const ship=approach[type==='defend'?0:1]
    const x=f.x+(f.x-ship.x)*.88,z=f.z+(f.z-ship.z)*.88
    return fit(w,x,z,451*k,518*k)
  }
  if(!w.classic){
    if(defense)return setFrame(w,hq.x,hq.z,.131)
    if(carrier)return setFrame(w,carrier.x,carrier.z,.106)
    if(id===1&&!net)return setFrame(w,0,160,.11)
    if(id===6&&!net)return setFrame(w,-80,230,.217)
    return setFrame(w,hq.x,hq.z-(team?1:1.4),id===1?.11:.217)
  }
  if(!defense){
    if(id===7)return fit(w,0,1680,2860,2480)
    if(id===8)return fit(w,team?4140:-4140,3250,2500,3740)
    if(id===6&&!team)return fit(w,-178,276,336,305)
    if(id===1)return fit(w,0,141,566,408)
    if(id===3&&!team)return fit(w,hq.x,hq.z+52,357,409)
  }
  homeView(w,hq)
}

// Changing the preset mid-battle keeps the current point of interest.
// Only switch between map-specific opening shots on an untouched camera.
export function atOpening(w){
  return w.opening&&['x','z','zoom'].every(k=>Math.abs(w.view[k]-w.opening[k])<1e-5)
}
export function toggleView(w,net){
  const v=w.view,initial=atOpening(w)
  w.classic=!w.classic
  try{localStorage.setItem('vanguard-view',w.classic?'classic':'scale')}catch{}
  if(initial){
    openingView(w,net)
    w.opening={...v}
  }else w.zoom(w.classic?.6:1/.6)
}

export function frameGroup(w,units){
  if(!units.length)return
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(const e of units){
    const d=DEFS[e.kind],r=Math.max(d.r,(d.length||0)*.5),z=groundZ(e)
    left=Math.min(left,e.x-r);right=Math.max(right,e.x+r)
    top=Math.min(top,z-r-d.height*altitude);bottom=Math.max(bottom,z+r)
  }
  const width=Math.max(190,(right-left+24)*1.22)
  const depth=Math.max(188,(bottom-top+30)*(w.h<550?2.05:1.58))
  fit(w,(left+right)/2,(top+bottom)/2+depth*.049,width,depth)
}

// Zoom to the selected force and its live opponents. Without a selection,
// prefer the closest active exchange, then the nearest two opposing squads.
export function battleView(w,chosen){
  const troops=w.state.entities.filter(e=>!e.down&&!e.evac&&!e.deck&&DEFS[e.kind].damage)
  // On the strait the deck controls stay available at spawn while the
  // escort group engages beyond the carrier's range.
  const selected=chosen.filter(e=>!DEFS[e.kind].building)
  if(selected.length===1&&selected[0].kind==='carrier'&&!selected[0].target)selected.length=0
  let pair,score=Infinity
  for(const u of selected.length?selected:troops){
    if(u.team!==w.team)continue
    for(const target of troops){
      if(target.team===u.team)continue
      const dist=Math.hypot(u.x-target.x,u.z-target.z)
      const active=u.target===target.id||target.target===u.id
      if(!active&&dist>Math.max(DEFS[u.kind].range,DEFS[target.kind].range)+80)continue
      const cost=dist+.32*Math.hypot(u.x-w.view.x,groundZ(u)-w.view.z)-(active?3000:0)
      if(cost<score){score=cost;pair=[u,target]}
    }
  }
  if(!pair){
    if(selected.length)frameGroup(w,selected)
    else openingView(w,false)
    return
  }
  const radius=pair.some(major)?450:125
  const near=troops.filter(e=>pair.some(t=>Math.hypot(t.x-e.x,groundZ(t)-groundZ(e))<radius))
  frameGroup(w,[...selected,...near,...pair])
}
