// Each contact owns the control it started on, even after sliding off the button.
// Use one event stream per device so a single tap never triggers two actions.
export function bindTouch(game,canvas,doc=document){
  const stick=doc.getElementById('stick')
  const knob=stick.firstElementChild
  const contacts=new Map()
  const nativeTouch='ontouchstart' in doc.defaultView
  const signal=game.life.signal
  const pad={right:0,forward:0,fire:false,ads:false,reset}
  const on=(type,fn)=>doc.addEventListener(type,fn,{capture:true,passive:false,signal})
  function active(key){
    for(const c of contacts.values())if(c.key===key)return true
    return false
  }
  function begin(id,target,x,y){
    if(game.paused||!game.started||contacts.has(id))return false
    const el=target.closest?.('#stick, #touch [data-key]')||target
    const key=el===stick?'stick':el===canvas?'look':el.dataset?.key
    if(!key)return false
    if((key==='stick'||key==='look')&&active(key))return true
    const c={key,el,x,y}
    contacts.set(id,c)
    if(key==='stick')move(id,x,y)
    else if(key!=='look'){
      el.classList.add('pressed')
      if(key==='fire')pad.fire=game.edge.fire=true
      else if(key==='ads')pad.ads=!pad.ads
      else if(key==='weapon')game.cycle(1)
      else game.edge[key]=true
    }
    return true
  }
  function move(id,x,y){
    const c=contacts.get(id)
    if(!c)return false
    if(c.key==='stick'){
      const b=stick.getBoundingClientRect()
      const dx=x-b.left-b.width/2,dy=y-b.top-b.height/2
      const reach=b.width*.34
      const dist=Math.max(1,reach,Math.hypot(dx,dy))
      pad.right=dx/dist;pad.forward=-dy/dist
      knob.style.transform='translate('+pad.right*reach+'px,'+(-pad.forward*reach)+'px)'
    }else if(c.key==='look'||c.key==='fire'){
      // A third finger can take over looking. Keep the other anchor up to date.
      if(c.key==='look'||!active('look'))game.look((x-c.x)*2.35,(y-c.y)*2.35)
      c.x=x;c.y=y
    }
    return true
  }
  function end(id,cancelled=false){
    const c=contacts.get(id)
    if(!c)return false
    contacts.delete(id)
    if(c.key==='stick'){
      pad.forward=pad.right=0
      knob.style.transform=''
    }else if(c.key!=='look'&&!active(c.key)){
      c.el.classList.remove('pressed')
      if(c.key==='fire'){
        pad.fire=false
        // Preserve a quick intentional tap between two simulation ticks.
        if(cancelled&&!game.mouseFire)delete game.edge.fire
      }
    }
    return true
  }
  function reset(){
    for(const id of contacts.keys())end(id,true)
    pad.ads=false
  }
  signal.addEventListener('abort',reset,{once:true})
  if(nativeTouch){
    // Touch.target belongs to this finger. The event's own target can be the
    // first finger's element when the browser groups simultaneous changes.
    const handle=e=>{
      let used=false
      for(let i=0;i<e.changedTouches.length;i++){
        const t=e.changedTouches[i],id=t.identifier
        if(e.type==='touchstart'){
          if(begin(id,t.target,t.clientX,t.clientY)){game.touch=true;used=true}
        }else if(e.type==='touchmove'){
          if(move(id,t.clientX,t.clientY))used=true
        }else if(end(id,e.type==='touchcancel'))used=true
      }
      if(e.type==='touchcancel'&&!e.touches.length){
        for(const id of contacts.keys())if(typeof id==='number')end(id,true)
      }
      if(used&&e.cancelable)e.preventDefault()
    }
    for(const type of ['touchstart','touchmove','touchend','touchcancel'])on(type,handle)
  }
  // Pointer-only browsers, pen input and mouse clicks on the virtual controls.
  on('pointerdown',e=>{
    if(e.pointerType==='touch'&&nativeTouch)return
    if(e.target===canvas&&e.pointerType==='mouse')return
    if(!begin('p'+e.pointerId,e.target,e.clientX,e.clientY))return
    if(e.pointerType==='touch')game.touch=true
    if(e.cancelable)e.preventDefault()
    // The document listeners still work when capture isn't available.
    try{e.target.setPointerCapture?.(e.pointerId)}catch{}
  })
  on('pointermove',e=>move('p'+e.pointerId,e.clientX,e.clientY))
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    on(type,e=>end('p'+e.pointerId,type!=='pointerup'))
  }
  return pad
}
