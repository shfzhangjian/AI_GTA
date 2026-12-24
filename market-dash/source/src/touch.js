import {ico} from './symbols.js'
import {cashier,staff} from './jobs.js'

// Contextual actions (pickup, payment, lifts, pricing, bills) use the same
// buttons as the desktop HUD. Only continuous controls need pointer tracking.
export function mountTouch(hud,p,command){
 const view=hud.querySelector('.view')
 const media=matchMedia('(any-pointer: coarse), (max-width: 820px)')
 const controller=new AbortController()
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal})
 const pad=document.createElement('div')
 pad.className='touch-pad'
 pad.innerHTML=cashier(p)?'':`
  <button type="button" class="touch-stick" aria-label="拖动摇杆移动">
    ${['Up','Right','Down','Left'].map(direction=>ico('Chevron'+direction,18)).join('')}
    <span>${ico('Move',24)}</span>
  </button>
  <button type="button" class="touch-dash" aria-label="按住加速" aria-pressed="false">${ico('Gauge',26)}加速</button>
  ${staff(p)?'':'<button type="button" class="touch-undo" aria-label="退回最后一件商品">'+ico('Undo2',17)+'退货</button>'}`
 view.append(pad)
 const stick=pad.querySelector('.touch-stick'),thumb=stick?.querySelector('span')
 const dash=pad.querySelector('.touch-dash'),undo=pad.querySelector('.touch-undo')
 let x=0,z=0,running=false,origin
 const releases=[]
 const locked=()=>!media.matches||p.finish||p.choice!=null||p.audit||p.adjust||hud.querySelector('#overlay')?.firstElementChild
 function hold(button,start,move,end){
  let id=null
  const release=()=>{
   if(id==null)return
   const prev=id
   id=null
   if(button.hasPointerCapture(prev))button.releasePointerCapture(prev)
   button.classList.remove('held')
   end()
  }
  releases.push(release)
  on(button,'pointerdown',e=>{
   if(e.button!==0||id!=null||locked())return
   e.preventDefault()
   id=e.pointerId
   button.setPointerCapture(id)
   button.classList.add('held')
   start(e)
  })
  if(move)on(button,'pointermove',e=>{if(id===e.pointerId)move(e)})
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
   on(button,event,e=>{if(id===e.pointerId)release()})
  }
 }
 const steer=e=>{
  const dx=e.clientX-origin.x,dz=e.clientY-origin.y
  const len=Math.hypot(dx,dz),range=origin.radius
  const divisor=Math.max(range,len)
  x=len<range*.22?0:dx/divisor
  z=len<range*.22?0:dz/divisor
  thumb.style.transform='translate('+x*range+'px,'+z*range+'px)'
 }
 if(stick){
  hold(stick,e=>{
   const r=stick.getBoundingClientRect()
   origin={x:r.left+r.width/2,y:r.top+r.height/2,radius:r.width*.31}
   steer(e)
  },steer,()=>{
   x=z=0
   thumb.style.transform=''
  })
  const sprint=v=>{running=v;dash.setAttribute('aria-pressed',String(v))}
  hold(dash,()=>sprint(true),null,()=>sprint(false))
 }
 if(undo)on(undo,'click',()=>{if(!locked())command('undo')})
 on(pad,'contextmenu',e=>e.preventDefault())
 function clear(){for(const release of releases)release()}
 function layout(){
  clear()
  hud.classList.toggle('touch-active',media.matches)
 }
 on(media,'change',layout)
 on(window,'resize',clear)
 on(window,'blur',clear)
 on(window,'pagehide',clear)
 on(document,'visibilitychange',clear)
 layout()
 return {
  input(){
   if((x||z||running)&&locked())clear()
   return {x,z,dash:running}
  },
  clear,
  dispose(){
   clear()
   controller.abort()
   hud.classList.remove('touch-active')
   pad.remove()
  }
 }
}
