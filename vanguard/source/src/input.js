import {useShelter} from './urban-ui.js'
import {openingView,atOpening} from './command-view.js'
import {major} from './scale.js'
import {chartPoint} from './minimap.js'
import {DEFS} from './sim.js'
import {$} from './hud.js'
import {clamp} from './world.js'
import {sound,unlock} from './audio.js'

export function bind(a){
  const c=$('game'),w=a.world,v=w.view
  const keys=new Set(),pointers=new Map()
  const joy={x:0,y:0}
  let climb=0,lastTap=0,lastId=0,pinch,blockTap=false,drag=null,hold,fire=false,pulseUntil=0,leftAt=0
  const aim=(dx,dy,k=.0028)=>{
    k*=1-v.ads*.61
    if(w.chase)return
    v.yaw-=dx*k
    v.up=clamp(v.up-dy*k,w.units.get(v.fps)?.e.air?-1.46:-1.13,1.06)
  }
  const scope=on=>{
    if(on===v.aim)return
    v.aim=on;a.lastControl=0
    $('ads').classList.toggle('active',on)
    if(on)sound('optic',.75)
  }
  function arm(){
    if(!v.fps||a.dialog.page||v.primed||w.passenger||w.onRamp)return
    if(major(w.units.get(v.fps)?.e))return a.action('torpedo')
    if(w.units.get(v.fps)?.e.air)return a.action('flare')
    if(w.units.get(v.fps)?.e.grenadeCooldown>0)return a.hud.flash('投掷器正在装填',800)
    v.primed=true;fire=false;pulseUntil=0;scope(false)
    sound('prime',.41)
  }
  function release(){
    if(!v.primed)return
    v.primed=false
    if(v.fps&&!a.dialog.page&&!a.lost)a.issue({type:'grenade',id:v.fps,yaw:v.yaw,pitch:v.up})
  }
  const pan=(dx,dy)=>w.pan(-dx*w.width/w.w,-dy*w.depth/w.h)
  const pair=()=>{
    const [p,q]=[...pointers.values()]
    return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(6,Math.hypot(p.x-q.x,p.y-q.y))}
  }
  a.stopInput=()=>{
    keys.clear();climb=0;v.sprint=false;scope(false);v.primed=false;fire=false;pulseUntil=0;a.box=null;joy.x=joy.y=0
    drag=null;pointers.clear();clearTimeout(hold)
    $('stick').firstChild.style.transform=''
  }
  a.poll=(dt,t)=>{
    if(a.dialog.page||a.lost||a.aiUI?.dialog.open||!$('drill-start').hidden)return
    if(w.closeup)return
    const f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-joy.y
    const r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-((keys.has('KeyA')&&(v.fps||t-leftAt>=190))||keys.has('ArrowLeft')?1:0)+joy.x
    if(a.observing&&(v.fps||a.director.active))return
    if(v.fps){
      if(w.passenger||w.onRamp)return
      const unit=w.units.get(v.fps)?.e
      if(unit?.deck){
        if(unit.deck!=='parked'){v.yaw=unit.yaw;v.up=unit.deck==='landing'?-.12:-.035}
        return
      }
      if(unit?.air&&unit.kind!=='heli'&&!w.chase)v.yaw-=dt*r*1.18
      const vertical=climb+(keys.has('ShiftLeft')||keys.has('ShiftRight')?1:0)-(keys.has('KeyQ')||keys.has('ControlLeft')?1:0)
      const trigger=!v.primed&&(fire||t<pulseUntil||keys.has('Space'))
      if(t-(a.lastControl||0)>50||trigger!==a.lastTrigger){
        a.lastControl=t;a.lastTrigger=trigger
        a.issue({type:'control',id:v.fps,climb:vertical,dx:f*Math.sin(v.yaw)-r*Math.cos(v.yaw),dz:f*Math.cos(v.yaw)+r*Math.sin(v.yaw),yaw:v.yaw,pitch:v.up,fire:trigger,aim:v.aim,sprint:keys.has('ShiftLeft')||keys.has('ShiftRight')||v.sprint})
      }
    }else if(f||r){
      const k=dt*27/v.zoom*(keys.has('ShiftLeft')?1.7:1)
      w.pan(r*k,-f*k)
      if(a.pointer)a.preview(a.pointer)
    }
  }
  window.addEventListener('resize',()=>{
    const initial=w.classic&&!v.fps&&!w.closeup&&atOpening(w)
    w.resize();a.hud.resize()
    if(initial){
      openingView(w,a.network)
      w.opening={...v}
    }
    if(w.closeup)w.sizeCloseup()
  })
  window.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()})
  window.addEventListener('blur',a.stopInput)
  document.addEventListener('visibilitychange',()=>{a.stopInput();a.lastTime=0})
  window.addEventListener('pointerdown',e=>{
    if(e.target.closest('.film-links'))return
    if(!$('drill-start').hidden&&!e.target.closest('#drill-start'))$('drill-start').hidden=true
    if(a.followFront&&!e.target.closest('#q-event,#q-follow,#city-tour,[data-action="rate"],[data-action="sound"],[data-action="pause"]'))a.followFront=false
    unlock()
    if(e.target.closest('button'))sound('click',.48)
  },true)
  $('hud').addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.action)a.action(b.dataset.action,Number(b.dataset.wave))
    if(b.dataset.tab){a.cancel();a.hud.tab(b.dataset.tab)}
    if(b.dataset.key)a.produce(b.dataset.key)
    if(b.dataset.cancel)a.issue({type:'cancel',id:+b.dataset.cancel,index:+b.dataset.index})
  })
  c.addEventListener('wheel',e=>{
    a.followFront=false
    e.preventDefault()
    if(a.observing)a.audience.manual()
    if(v.fps||a.dialog.page||w.closeup)return
    w.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-120,120)*.0038),e.clientX,e.clientY)
  },{passive:false})
  document.addEventListener('mousemove',e=>{
    if(v.fps&&document.pointerLockElement===c&&!a.dialog.page)aim(e.movementX,e.movementY)
  })
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement){fire=false;scope(false)}})
  // A second button on a pressed mouse fires mousedown but no new pointerdown.
  c.addEventListener('mousedown',e=>{
    if(a.observing||!v.fps||a.dialog.page||a.lost)return
    if(e.button===2)scope(true)
    if(e.button===0){fire=true;pulseUntil=performance.now()+125}
  })
  window.addEventListener('mouseup',e=>{
    if(a.observing||!v.fps)return
    if(e.button===2)scope(false)
    if(e.button===0)fire=false
  })
  c.addEventListener('pointerdown',e=>{
    if(w.closeup){a.action('cinema');return}
    if(a.dialog.page||a.lost||a.aiUI?.dialog.open)return
    if(a.observing)a.audience.manual()
    const x=e.clientX,y=e.clientY,touch=e.pointerType==='touch'
    if(!document.pointerLockElement)c.setPointerCapture(e.pointerId)
    if(v.fps){
      if(!touch&&e.button===2)scope(true)
      if(!touch&&e.button===0){
        fire=true;pulseUntil=performance.now()+125
        if(!document.pointerLockElement&&c.requestPointerLock){
          try{c.requestPointerLock()?.catch(()=>{})}catch{}
        }
      }
      drag={x,y,id:e.pointerId}
      return
    }
    const p={x,y,sx:x,sy:y,touch,button:e.button,mode:a.observing||e.button===1||e.altKey?'pan':'tap'}
    pointers.set(e.pointerId,p)
    clearTimeout(hold)
    if(pointers.size>1){
      pinch=pair();blockTap=true;a.box=null;return
    }
    blockTap=false
    if(touch&&!a.build&&!a.attack&&!a.bombard)hold=setTimeout(()=>{
      if(p.mode==='tap'){
        p.mode='select'
        a.box={x,y,dx:1,dy:1}
        sound('click',.48)
      }
    },345)
  })
  c.addEventListener('pointermove',e=>{
    const x=e.clientX,y=e.clientY
    if(a.dialog.page)return
    if(v.fps){
      if(!document.pointerLockElement&&drag?.id===e.pointerId){
        aim(x-drag.x,y-drag.y,e.pointerType==='touch'?.0053:.0034)
        drag.x=x;drag.y=y
      }
      return
    }
    const p=pointers.get(e.pointerId)
    a.pointer={x,y}
    if(!p){
      a.hover=w.pick(x,y)?.id
      c.style.cursor=a.build||a.attack?'crosshair':a.hover?'pointer':'default'
      a.preview(a.pointer)
      return
    }
    const dx=x-p.x,dy=y-p.y
    p.x=x;p.y=y
    if(pointers.size>=2){
      const next=pair()
      pan(next.x-pinch.x,next.y-pinch.y)
      w.zoom(next.d/pinch.d,next.x,next.y)
      pinch=next;return
    }
    if(blockTap)return
    if(p.mode==='tap'&&Math.hypot(p.sx-x,p.sy-y)>(p.touch?8:5)){
      clearTimeout(hold)
      p.mode=p.touch||p.button===2?'pan':a.build?'place':'select'
    }
    if(p.mode==='select')a.box={x:p.sx,y:p.sy,dx:x-p.sx,dy:y-p.sy}
    if(p.mode==='pan')pan(dx,dy)
    a.preview(a.pointer)
  })
  c.addEventListener('pointerleave',()=>{a.hover=0;a.pointer=null})
  c.addEventListener('pointercancel',a.stopInput)
  c.addEventListener('pointerup',e=>{
    clearTimeout(hold)
    if(v.fps){if(e.pointerType!=='touch'&&e.button===0)fire=false;if(drag?.id===e.pointerId)drag=null;return}
    const p=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if(!p||blockTap||p.mode==='pan'||a.dialog.page)return
    const x=e.clientX,y=e.clientY,right=p.button===2
    if(p.mode==='select'){
      a.box=null
      const units=a.own.filter(u=>{
        if(DEFS[u.kind].building||u.kind==='hauler')return false
        const pos=w.unitPoint(u)
        return (pos.x-x)*(pos.x-p.sx)<=0&&(pos.y-y)*(pos.y-p.sy)<=0
      })
      if(units.length)a.select(units.map(u=>u.id),e.shiftKey)
      return
    }
    const target=w.pick(x,y,p.touch?9:2)
    const same=target&&target.id===lastId&&performance.now()-lastTap<350
    lastTap=performance.now();lastId=target?.id
    if(right&&(a.build||a.attack||a.bombard)){a.cancel();return}
    const ground=w.ground(x,y)
    if(a.bombard){a.order(ground,null);return}
    if(a.build){a.placeAt(ground);return}
    if(!target&&useShelter(a,{x,y}))return
    const own=target?.team===a.team
    if(!right&&own&&!a.attack&&(target.operator||target.airbridge)){
      if(target.operator&&a.available(target.operator)){
        a.select([target.operator]);a.hud.flash('已选中无人机操作员')
      }else a.hud.flash('运输机正在执行投送任务')
      return
    }
    if(!right&&own&&!a.attack){
      if(same&&!DEFS[target.kind].building){
        a.select(a.own.filter(u=>u.kind===target.kind).map(u=>u.id))
      }else a.select([target.id],e.shiftKey)
    }else if(!own&&target||a.attack||right||a.mobileArmy.length)a.order(ground,own?null:target)
    else if(p.touch&&['hq','factory','airfield','dock'].includes(a.chosen[0]?.kind))a.order(ground,null)
    else a.select([])
  })
  const mini=$('minimap')
  const miniPoint=e=>chartPoint(e,mini,w.map)
  mini.onpointerdown=e=>{
    if(a.observing)a.audience.manual()
    const pt=miniPoint(e)
    if(e.button===2||a.attack||a.bombard)return a.order(pt,null)
    mini.setPointerCapture(e.pointerId)
    w.focus(pt.x,pt.z)
  }
  mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId)){const p=miniPoint(e);w.focus(p.x,p.z)}}
  const stick=$('stick')
  const useStick=e=>{
    const r=stick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.32),dy=(e.clientY-r.top-r.height/2)/(r.height*.32)
    const n=Math.max(1,Math.hypot(dx,dy))
    joy.x=dx/n;joy.y=dy/n;v.sprint=Math.hypot(dx,dy)>1.36
    stick.firstChild.style.transform='translate('+joy.x*r.width*.29+'px,'+joy.y*r.height*.29+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);useStick(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))useStick(e)}
  stick.onlostpointercapture=()=>{v.sprint=false;joy.x=joy.y=0;stick.firstChild.style.transform=''}
  $('shoot').onpointerdown=e=>{$('shoot').setPointerCapture(e.pointerId);fire=true;pulseUntil=performance.now()+125}
  $('shoot').onlostpointercapture=()=>fire=false
  $('ads').onpointerdown=e=>{e.preventDefault();scope(!v.aim)}
  for(const [id,k] of [['ascend',1],['descend',-1]]){
    const btn=$(id)
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);climb=k}
    btn.onlostpointercapture=()=>climb=0
  }
  $('frag').onpointerdown=e=>{e.preventDefault();$('frag').setPointerCapture(e.pointerId);arm()}
  $('frag').onpointerup=release
  $('frag').onpointercancel=()=>{v.primed=false}
  window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyG')release()})
  window.addEventListener('keydown',e=>{
    const k=e.code
    if(e.repeat||document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select'))return
    if(!$('drill-start').hidden){
      $('drill-start').hidden=true
      if(k==='Enter'||k==='Space'){e.preventDefault();a.action('begin-drill');return}
    }
    if(a.followFront&&!['KeyM','KeyP'].includes(k))a.followFront=false
    if(a.observing&&['KeyV','Escape'].includes(k)){
      if(k==='KeyV')a.audience.toggleDirector()
      else a.audience.manual()
      return
    }
    if(a.observing&&!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ShiftLeft','ShiftRight','Space','KeyZ','KeyG'].includes(k))return
    unlock()
    if(a.dialog.page){if(k==='Escape')a.dialog.escape();return}
    if(a.observing&&k!=='ShiftLeft'&&k!=='ShiftRight')a.audience.manual()
    if(w.closeup){
      if(['KeyC','Escape','KeyV'].includes(k))a.action('cinema')
      return
    }
    if(k==='Enter'&&!v.fps&&a.chosen[0]?.assault){
      e.preventDefault();a.action('marine');return
    }
    if(k==='KeyT'){a.voice();return}
    if(k==='Escape'&&!$('voice-menu').hidden){a.closeVoice();return}
    if(k==='Escape'&&!$('field-panel').hidden){a.action('field');return}
    if(v.fps&&w.units.get(v.fps)?.e.kind==='infantry'){
      const mapped={KeyZ:'pose-crouch',KeyX:'pose-prone',KeyC:'pose-stand',Digit1:'kit-uav',Digit2:'kit-aa',Digit3:'kit-jam',Digit4:'kit-rifle',Digit5:'kit-at'}
      if(mapped[k]){e.preventDefault();a.action(mapped[k]);return}
    }
    if(k==='KeyL'){a.action('deck');return}
    if(k==='KeyR'&&v.fps){a.action('special');return}
    if(k==='KeyE'&&(v.fps?w.units.get(v.fps)?.e.kind==='infantry':a.chosen.some(u=>u.kind==='infantry'))){
      a.action('garrison');return
    }
    if(k==='KeyE'&&v.fps){a.action('launch');return}
    if(k==='KeyV'||k==='Escape'&&a.cinema){a.action('cinema');return}
    if(k==='Escape'){
      if(v.fps)a.action('fps')
      else if(a.build||a.attack||a.bombard)a.cancel()
      else a.action('settings')
      return
    }
    if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
    if(k==='KeyC'&&v.fps)a.action('chase')
    if(k==='KeyG'&&v.fps)arm()
    if(k==='Space'&&v.fps)pulseUntil=performance.now()+125
    keys.add(k)
    const acts={KeyC:'closeup',KeyZ:'view',KeyG:'battle',KeyK:'carrier',KeyY:'destroyer',KeyI:'submarine',KeyN:'landing',KeyU:'heli',KeyJ:'fighter',KeyO:'bomber',KeyQ:'all',KeyA:'attack',KeyB:'bombard',KeyX:'stop',KeyR:a.chosen[0]?.kind==='landing'?'special':'repair',KeyF:'fps',Space:'base',Equal:'in',Minus:'out',KeyP:'pause',KeyM:'sound',KeyH:'settings'}
    if(k==='KeyF'||k==='KeyP'||k==='KeyM')a.action(acts[k])
    else if(!v.fps){
      // A is also the pan-left key. Use attack mode on a short press.
      if(k==='KeyA'){
        const start=leftAt=performance.now()
        const up=ev=>{
          if(ev.code!=='KeyA')return
          if(performance.now()-start<190&&!v.fps&&!a.dialog.page)a.action('attack')
          window.removeEventListener('keyup',up)
        }
        window.addEventListener('keyup',up)
      }else if(acts[k])a.action(acts[k])
      else if(/^Digit\d$/.test(k)){
        e.preventDefault()
        if(e.ctrlKey||e.metaKey){a.groups[k]=[...a.ids];a.hud.flash('已保存编队 '+k.slice(5))}
        else if(a.groups[k])a.select(a.groups[k].filter(id=>w.units.has(id)))
      }
    }
  })
}
