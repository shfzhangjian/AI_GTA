// Positions are fractions of the playable safe area, independent of screen pixels.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const mode=()=>matchMedia('(orientation:landscape)').matches?'landscape':'portrait'
const nameOf=el=>el.dataset.key||'stick'
const storageKey='rift.touchLayout.v1'
function read(){
  if(window.riftPad&&window.webkit?.messageHandlers?.riftline)return window.riftPad
  try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}
}

export function setupLayout(){
  const pad=document.getElementById('touch')
  const keys=Array.from(pad.querySelectorAll('#stick,[data-key]'))
  const additions=keys.filter(el=>['skill','slide'].includes(nameOf(el)))
  const originalParent=pad.parentNode
  let saved=read(),draft,editor,selected,drag,orientation=mode()
  const current=()=> (draft||saved)[mode()]||{}
  function place(el){
    const p=current()[nameOf(el)]
    const style=el.style
    if(!p){
      for(const attr of ['left','right','bottom','top','opacity','transform'])style.removeProperty(attr)
      return
    }
    const w=pad.clientWidth,h=pad.clientHeight
    if(!w||!h)return
    const scale=clamp(p.scale||100,65,160)/100
    const width=el.offsetWidth,height=el.offsetHeight
    const rx=width*scale/2+2,ry=height*scale/2+2
    style.opacity=String(clamp(p.opacity||100,15,100)/100)
    style.transform='scale('+scale+')'
    style.right=style.bottom='auto'
    style.left=(clamp(p.x*w,rx,w-rx)-width/2)+'px'
    style.top=(clamp(p.y*h,ry,h-ry)-height/2)+'px'
  }
  // Earlier layouts may already use the new column. Keep the original controls
  // in place and move only the new actions to nearby clear spots. Preserve the
  // saved anchors so the layout can expand back when the screen gets wider.
  function fitNewKeys(){
    const layout=current()
    if(!additions.length||!Object.keys(layout).length)return
    const free=[...additions].sort((a,b)=>Number(!!layout[nameOf(b)])-Number(!!layout[nameOf(a)]))
    const frame=pad.getBoundingClientRect(),w=frame.width,h=frame.height
    if(!w||!h)return
    const circle=el=>{
      const b=el.getBoundingClientRect()
      return {x:b.left-frame.left+b.width/2,y:b.top-frame.top+b.height/2,
        r:b.width*(el.id==='stick' ? .65 : .5)}
    }
    const busy=keys.filter(el=>!free.includes(el)).map(circle)
    busy.push({x:w/2,y:h/2,r:23})
    for(const el of free){
      const preferred=circle(el),{r}=preferred
      if(!r)continue
      const clear=(x,y)=>busy.every(c=>Math.max(Math.abs(x-c.x),Math.abs(y-c.y))>=r+c.r+4)
      let best=preferred
      if(!clear(preferred.x,preferred.y)){
        let cost=Infinity
        const step=Math.max(5,r*.3)
        for(let y=r+Math.max(52,h*.17);y<=h-r-42;y+=step){
          for(let x=r+4;x<=w-r-4;x+=step){
            const d=(x-preferred.x)**2+(y-preferred.y)**2
            if(d<cost&&clear(x,y)){cost=d;best={x,y,r}}
          }
        }
        el.style.right=el.style.bottom='auto'
        el.style.left=(best.x-el.offsetWidth/2)+'px'
        el.style.top=(best.y-el.offsetHeight/2)+'px'
      }
      busy.push(best)
    }
  }
  function render(){
    if(orientation!==mode()){
      orientation=mode();drag=null
      if(editor){editor.classList.remove('lower');select(selected)}
    }
    keys.forEach(place)
    fitNewKeys()
  }
  if(window.ResizeObserver){
    const observer=new ResizeObserver(render)
    for(const el of [pad,...keys])observer.observe(el)
  }
  window.addEventListener('resize',render)
  function profile(el){
    const values=draft[mode()]??={}
    const key=nameOf(el)
    if(!values[key]){
      const b=el.getBoundingClientRect(),frame=pad.getBoundingClientRect()
      values[key]={x:(b.left+b.width/2-frame.left)/frame.width,y:(b.top+b.height/2-frame.top)/frame.height,scale:100,opacity:100}
    }
    return values[key]
  }
  function select(el){
    selected?.classList.remove('editing')
    selected=el
    el.classList.add('editing')
    const props=current()[nameOf(el)]
    editor.querySelector('strong').textContent=el.id==='stick'?'摇杆':el.getAttribute('aria-label')||el.textContent
    for(const slider of editor.querySelectorAll('input')){
      slider.value=props?.[slider.name]??100
      slider.nextElementSibling.textContent=slider.value+'%'
    }
  }
  function edit(onClose){
    if(editor)return
    draft=JSON.parse(JSON.stringify(saved))
    editor=document.createElement('section')
    editor.id='layoutEditor'
    editor.setAttribute('role','dialog')
    editor.setAttribute('aria-label','自定义触控按键')
    editor.innerHTML=`
      <div class="padBackground"></div>
      <div class="padGuide"><b>拖动调整位置 · 点选调整样式</b><span>＋</span></div>
      <div class="padBar">
        <strong></strong>
        <label>大小<input type="range" name="scale" min="65" max="160" step="5"><output></output></label>
        <label>不透明度<input type="range" name="opacity" min="15" max="100" step="5"><output></output></label>
        <div><button data-edit="dock" aria-label="上下移动工具栏">⇅</button>
        <button data-edit="reset">重置</button><button data-edit="cancel">取消</button><button data-edit="save">保存</button></div>
      </div>`
    const background=editor.querySelector('.padBackground')
    background.style.backgroundImage='url("'+document.getElementById('mapImage').src+'")'
    document.body.appendChild(editor)
    editor.prepend(pad)
    render()
    select(pad.querySelector('[data-key=fire]'))
    const life=new AbortController()
    const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:life.signal})
    const close=commit=>{
      if(commit){
        saved=draft
        try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
        window.webkit?.messageHandlers?.riftline?.postMessage(saved)
      }
      life.abort()
      selected.classList.remove('editing')
      originalParent.appendChild(pad)
      editor.remove();draft=editor=selected=drag=null
      render()
      onClose(commit)
    }
    listen(window,'keydown',e=>{if(e.key==='Escape'){e.stopImmediatePropagation();close(false)}})
    listen(pad,'pointerdown',e=>{
      const el=e.target.closest('#stick,[data-key]')
      if(!el||drag)return
      e.preventDefault();select(el)
      const b=el.getBoundingClientRect()
      drag={id:e.pointerId,x:e.clientX-b.left-b.width/2,y:e.clientY-b.top-b.height/2}
      try{el.setPointerCapture(e.pointerId)}catch{}
    })
    listen(document,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const b=pad.getBoundingClientRect(),p=profile(selected)
      p.x=clamp((e.clientX-b.left-drag.x)/b.width,0,1)
      p.y=clamp((e.clientY-b.top-drag.y)/b.height,0,1)
      place(selected)
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(document,event,e=>{
      if(e.pointerId===drag?.id){drag=null;render()}
    })
    listen(editor,'input',e=>{
      const slider=e.target
      if(!slider.matches('input[type=range]'))return
      profile(selected)[slider.name]=Number(slider.value)
      slider.nextElementSibling.textContent=slider.value+'%'
      render()
    })
    listen(editor,'click',e=>{
      e.stopPropagation()
      const action=e.target.closest('button')?.dataset.edit
      if(action==='dock')editor.classList.toggle('lower')
      if(action==='reset'){delete draft[mode()];render();select(selected)}
      if(action==='cancel'||action==='save')close(action==='save')
    })
    listen(editor,'contextmenu',e=>e.preventDefault())
  }
  return {edit,render}
}
