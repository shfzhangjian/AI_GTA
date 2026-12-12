import {shape} from './engine.js'
import {Effects,sound} from './effects.js'
import {icon} from './art.js'

const $=sel=>document.querySelector(sel)
const colors=[
  [],['#10dff9','#8fffff','#0789ed'],['#437fff','#92bfff','#253ddc'],
  ['#ff9029','#ffd260','#e14713'],['#ffdd21','#ffffa2','#f89413'],
  ['#43ed72','#afff99','#06a670'],['#b964ff','#f4b4ff','#7427ed'],
  ['#ff4266','#ffa68f','#d2104a'],['#7587af','#acbdd7','#415780']
]
const set=(sel,value)=>{const el=$(sel);if(el.textContent!==String(value))el.textContent=value}
export const effectsNames=['','极速飞驰','空中连射','疾风飞踢','全员出击']
export const keyGuide=[['← →','移动','left'],['↓','软降','soft'],['↑ / X','右旋','cw'],['Z','左旋','ccw'],['空格','直落','drop'],['C','暂存','hold'],['Tab','换目标','target'],['Esc','暂停','pause']]
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'soft',ArrowUp:'cw',KeyX:'cw',KeyZ:'ccw',Space:'drop',KeyC:'hold',Tab:'target',KeyA:'left',KeyD:'right',KeyS:'soft',KeyW:'cw',ShiftLeft:'hold',ShiftRight:'hold'}
const bindings={left:'左移',right:'右移',soft:'软降',cw:'右旋',ccw:'左旋',drop:'直落'}
const toSound={left:'move',right:'move',cw:'rotate',ccw:'rotate',hold:'hold',target:'click'}
export const clock=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
function getCanvas(el,w,h){
  const ctx=el.getContext('2d')
  ctx.setTransform(el.width/w,0,0,el.height/h,0,0)
  ctx.imageSmoothingEnabled=false
  return ctx
}
function tile(c,color,x,y,n,mini=false) {
  const [base,highlight,shadow]=colors[color]
  const size=mini?n:n-1
  c.fillStyle=shadow
  c.fillRect(x,y,size,size)
  c.fillStyle=base
  const a=Math.ceil(n*.14)
  c.fillRect(x,y,size-a,size-a)
  c.fillStyle=highlight
  c.fillRect(x,y,size-a,a)
  if(mini)return
  c.fillRect(x,y,a,size-a)
  c.fillStyle='#fff9'
  c.fillRect(x+1,y+1,a,a)
  c.fillStyle=shadow
  c.fillRect(x+a,y+size-a*2,size-a*2,a*.7)
  c.fillStyle='#ffffff1a'
  c.fillRect(x+a,y+a,size-a*3,a*1.3)
  if(+color===8){
    c.fillStyle='#0f2448'
    c.fillRect(x+.38*n,y+.38*n,n*.21,n*.21)
  }
}
export function grid(c){
  c.fillStyle='#060f2d'
  c.fillRect(0,0,300,600)
  for(let i=0;i<10;i++) for(let j=0;j<20;j++) {
    c.fillStyle='hsl(224,64%,'+(12+j*.16)+'%)'
    c.fillRect(i*30+1,j*30+1,29,29)
  }
}
export function sampleRow(c,row,n=10){
  for(let i=0;i<n;i++) tile(c,1+(Math.floor((i+row%3)/3)*2+row*3)%7,i*30,row*30,30)
}
function mini(c,p){
  c.fillStyle='#08142f'
  c.fillRect(0,0,100,200)
  if(!p)return
  for(let i=0;i<200;i++)if(+p.board[i])tile(c,p.board[i],i%10*10,Math.floor(i/10)*10,10,true)
  if(p.active)for(const [x,y] of p.active.cells)tile(c,p.active.color,x*10,y*10,10,true)
  if(p.rank>1){
    c.fillStyle='#07122dcc'
    c.fillRect(0,0,100,200)
    c.font='34px Pixel,sans-serif'
    c.fillStyle='#cedeff'
    c.textAlign='center'
    c.fillText('#'+p.rank,50,114)
  }
}
function paintShape(ctx,color,y,n){
  const cells=shape(color)
  if(!cells.length)return
  const dx=40-(Math.max(...cells.map(p=>p[0]))+1)*n/2
  const dy=y-(Math.max(...cells.map(p=>p[1]))+1)*n/2
  for(const [x,y] of cells)tile(ctx,color,dx+x*n,dy+y*n,n)
}
const held=new Map()
function press(key,move,send){
  if(held.has(key))return
  send(move)
  if(['left','right','soft'].includes(move)){
    held.set(key,{move,start:performance.now()+(move==='soft'?50:150)})
  }
}
export function release(){held.clear();document.querySelectorAll('.held').forEach(n=>n.classList.remove('held'))}
export function repeat(now,send){
  for(const item of held.values()){
    if(now<item.start)continue
    item.start=now+(item.move==='soft'?36:43)
    send(item.move)
  }
}
export function controls(send,canPlay,pause){
  $('.keyboard').innerHTML=keyGuide.map(([k,a,move])=>`<button data-${move==='pause'?'do':'move'}="${move}"><kbd>${k}</kbd><span>${a}</span></button>`).join('')
  const left=$('.keyboard [data-move=left]')
  left.outerHTML='<button data-move="left" aria-label="左移"><kbd>←</kbd></button><button data-move="right" aria-label="右移"><kbd>→</kbd><span>移动</span></button>'
  $('.touchbar').innerHTML=['drop','left','right','ccw','cw','soft'].map(move=>`<button aria-label="${bindings[move]}" data-move="${move}">${icon(move)}<span>${bindings[move]}</span></button>`).join('')
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||$('dialog').open||$('#arena').hidden)return
    if(e.code==='Escape'||e.code==='KeyP'){
      if(!e.repeat)pause()
      e.preventDefault()
      return
    }
    if(!keys[e.code])return
    e.preventDefault()
    if(e.repeat||!canPlay())return
    press(e.code,keys[e.code],send)
  })
  window.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',release)
  window.addEventListener('contextmenu',e=>{if(e.target.closest('#arena'))e.preventDefault()})
  const arena=$('#arena')
  arena.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('[data-move]')
    if(!btn||!canPlay()||e.button!==0)return
    e.preventDefault()
    btn.setPointerCapture(e.pointerId)
    btn.classList.add('held')
    press(e.pointerId,btn.dataset.move,send)
  })
  arena.addEventListener('click',e=>{
    const btn=e.target.closest('[data-move]')
    if(btn&&e.detail===0&&canPlay())send(btn.dataset.move)
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])arena.addEventListener(event,e=>{
    held.delete(e.pointerId)
    e.target.closest('[data-move]')?.classList.remove('held')
  })
  // Gestures over the board supplement the buttons on small displays.
  const board=$('#board')
  let touch=null
  board.addEventListener('pointerdown',e=>{
    if(!canPlay()||touch||e.button!==0)return
    e.preventDefault()
    board.setPointerCapture(e.pointerId)
    touch={id:e.pointerId,x:e.clientX,y:e.clientY,y0:e.clientY,t:performance.now(),moved:false,cell:board.clientWidth/10}
  })
  board.addEventListener('pointermove',e=>{
    const a=touch
    if(!a||a.id!==e.pointerId||!canPlay())return
    const dx=Math.trunc((e.clientX-a.x)/(a.cell*.92))
    const dy=Math.trunc((e.clientY-a.y)/a.cell)
    if(dx){
      a.x+=dx*a.cell*.92
      a.moved=true
      for(let i=0;i<Math.min(10,Math.abs(dx));i++)send(dx>0?'right':'left')
    }
    if(dy>0 && performance.now()-a.t>150){
      a.y+=dy*a.cell
      a.moved=true
      for(let i=0;i<Math.min(19,dy);i++)send('soft')
    }
  })
  board.addEventListener('pointerup',e=>{
    const a=touch
    if(!a||a.id!==e.pointerId)return
    touch=null
    if(!canPlay())return
    const dy=e.clientY-a.y0
    if(dy>a.cell*2.5&&performance.now()-a.t<245)send('drop')
    else if(dy< -a.cell*2&&!a.moved)send('hold')
    else if(!a.moved&&Math.abs(dy)<a.cell)send('cw')
  })
  board.addEventListener('lostpointercapture',e=>{if(touch?.id===e.pointerId)touch=null})
}

export class Arena{
  constructor(){
    this.board=getCanvas($('#board'),300,600)
    this.hold=getCanvas($('#hold'),80,50)
    this.next=getCanvas($('#next'),80,199)
    this.victim=getCanvas($('#victim'),100,200)
    const layer=document.createElement('canvas')
    layer.width=600;layer.height=1200
    grid(getCanvas(layer,300,600))
    this.bg=layer
    this.fx=new Effects()
  }
  start(mode,online){
    this.fx.reset()
    this.seq=0
    this.shake=0
    this.endFx=0
    this.lastHUD=''
    this.minis=[]
    this.targetVersion=''
    this.lastCount=-1
    this.lastSnap=null
    this.who=null
    clearTimeout(this.clearAlert)
    $('#home').hidden=true
    $('#arena').hidden=false
    $('#alert').hidden=true
    $('#count').hidden=true
    $('#arena').classList.toggle('net',online)
    set('#modeLabel',mode)
    $('#pauseBtn').innerHTML=icon(online?'home':'pause')
    $('#pauseBtn').setAttribute('aria-label',online?'退出对局':'暂停')
    $('.keyboard [data-do=pause] span').textContent=online?'退出':'暂停'
    $('#rivalsL').replaceChildren()
    $('#rivalsR').replaceChildren()
    release()
  }
  build(s){
    $('#arena').dataset.size=s.total
    for(const [i,p] of s.opponents.entries()){
      const btn=document.createElement('button'), cv=document.createElement('canvas')
      cv.width=100;cv.height=200
      btn.append(cv)
      if(s.total<=25||!p.bot){
        const name=document.createElement('span')
        name.textContent=p.name
        btn.append(name)
      }
      btn.title='锁定 '+p.name
      btn.dataset.move='target:'+p.id
      btn.className='mini'
      $(i<s.opponents.length/2?'#rivalsL':'#rivalsR').append(btn)
      this.minis.push({btn,c:getCanvas(cv,100,200)})
    }
  }
  count(n){
    if(n===this.lastCount)return
    this.lastCount=n
    $('#count').hidden=n===null
    if(n===null)return
    set('#count',n||'GO!')
    sound.play(n?'tick':'go')
    $('#count').animate([{scale:'1.45',opacity:.55},{scale:1,opacity:1}],{duration:250})
  }
  message(text,duration=1000){
    clearTimeout(this.clearAlert)
    set('#alert',text)
    $('#alert').hidden=false
    this.clearAlert=setTimeout(()=>$('#alert').hidden=true,duration)
  }
  feedback(move){if(toSound[move])sound.play(toSound[move])}
  // Trace only attacks involving this player. This also shows where the rows went
  // when the target is one of many small opponent boards.
  trace(s,event){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden||s.me.rank)return
    const outgoing=event.id===s.me.id
    const idx=s.opponents.findIndex(p=>p.id===(outgoing?event.target:event.id))
    const btn=this.minis[idx]?.btn
    if(!btn)return
    let r=btn.getBoundingClientRect()
    if(!r.width){
      if(!outgoing&&event.id!==s.me.target)return
      r=$('#victim').getBoundingClientRect()
    }
    const area=$(outgoing?'#board':'.warn').getBoundingClientRect()
    const remote=[r.x+r.width/2,r.y+r.height*.7]
    const local=[area.x+area.width/2,area.y+area.height*.5]
    if(outgoing){
      const hit=s.events.find(e=>e.type==='clear'&&e.at===event.at)
      local[1]=area.y+area.height*((hit?.rows[0]??16)+.5)/20
      local[0]+=area.width*(remote[0]<local[0]?-.35:.35)
    }
    const [a,b]=outgoing?[local,remote]:[remote,local]
    const hue=outgoing?'#ffdf32':'#ff4267'
    const xy=(x,y)=>`translate(${Math.round(x)}px,${Math.round(y)}px)`
    const bend=xy((a[0]+b[0])*.5,(a[1]+b[1])*.5-45)
    for(let i=0;i<5;i++){
      const dot=document.createElement('i')
      dot.className='spark'
      dot.style.color=hue
      $('#arena').append(dot)
      dot.animate([
        {transform:xy(...a)+' scale(.3)',opacity:.2},
        {transform:bend+' scale('+(1.3-i*.19)+')',opacity:1},
        {transform:xy(...b)+' scale(.65)',opacity:.7}
      ],{delay:(outgoing?310:0)+i*23,duration:310,easing:'ease-out'}).onfinish=()=>dot.remove()
    }
    const hit=document.createElement('b')
    hit.className='hit'
    hit.textContent='+'+event.amount
    hit.style.color=hue
    $('#arena').append(hit)
    hit.animate([
      {transform:xy(...b)+' scale(.6)',opacity:0},
      {transform:xy(b[0],b[1]-12)+' scale(1.15)',opacity:1,offset:.25},
      {transform:xy(b[0],b[1]-34),opacity:0}
    ],{delay:outgoing?620:310,duration:640}).onfinish=()=>hit.remove()
  }
  update(s,settings,now=performance.now()){
    if(!this.minis.length)this.build(s)
    const me=s.me
    this.who=me
    this.settings=settings
    if(this.lastSnap?.elapsed<120000&&s.elapsed>=120000)this.message('决胜时刻 · 地面上升',1800)
    for(const event of s.events){
      if(event.seq<=this.seq)continue
      this.seq=event.seq
      if(event.type==='lock'&&event.id===me.id)sound.play('drop')
      if(event.type==='clear'&&event.id===me.id){
        this.fx.clear(event.rows,event.combo)
        this.endFx=now+1000
        this.shake=now+135
        this.message(effectsNames[event.rows.length]+(event.combo>1?' ×'+event.combo+' 连击':''))
      }
      if(event.type==='ko'&&event.id===me.id){this.message('K.O.  击倒对手');sound.play('ko')}
      if(event.type==='attack')this.trace(s,event)
      if(event.type==='attack'&&event.target===me.id){this.message('来袭 +'+event.amount+' 行');sound.play('danger')}
      if(event.type==='garbage'){this.shake=now+130}
    }
    this.lastSnap=s
    set('#time',clock(s.elapsed))
    set('#alive',s.alive)
    set('#total','/ '+s.total)
    set('#score',String(me.score).padStart(5,'0'))
    set('#lines',me.lines)
    set('#kos',me.ko)
    set('#level','Lv.'+me.level)
    set('#pending',me.pending)
    $('.warn').classList.toggle('live',!!me.pending)
    $('#playfield').classList.toggle('red',!!me.pending)
    const hud=me.next.join('')+me.hold+me.canHold
    if(hud!==this.lastHUD){
      this.lastHUD=hud
      this.hold.clearRect(0,0,80,50)
      this.next.clearRect(0,0,80,199)
      $('.stash').classList.toggle('used',!me.canHold)
      if(me.hold)paintShape(this.hold,me.hold,25,16)
      else{
        this.hold.fillStyle='#6381af'
        this.hold.fillRect(31,24,18,3)
      }
      me.next.forEach((n,i)=>paintShape(this.next,n,23+39*i,i===0?17:13))
    }
    let target
    for(const [i,p] of s.opponents.entries()){
      const m=this.minis[i]
      const selected=me.target===p.id
      const version=p.board+':'+(p.active?.cells.join()||'')+p.active?.color+':'+p.rank
      if(m.version!==version){m.version=version;mini(m.c,p)}
      const state=selected?'locked':p.rank>1?'out':p.target===me.id?'attacking':''
      if(state!==m.state){
        m.state=state
        m.btn.className='mini '+state
        m.btn.disabled=p.rank>1
      }
      if(selected){
        target=p
        if(this.targetVersion!==version){mini(this.victim,p);this.targetVersion=version}
      }
    }
    if(!target)mini(this.victim,null)
    set('#targetName',target?.name||'—')
    this.dirty=true
  }
  draw(now){
    if(!this.who||(!this.dirty&&now>this.endFx))return
    this.dirty=false
    const c=this.board,me=this.who,active=me.active
    c.drawImage(this.bg,0,0,300,600)
    if(active&&this.settings.ghost&&active.ghostY>0)for(const [x,y] of active.cells){
      c.fillStyle=colors[active.color][0]+'33'
      c.fillRect(x*30,(y+active.ghostY)*30,30,30)
      c.strokeStyle=colors[active.color][0]+'aa'
      c.lineWidth=2
      c.strokeRect(x*30+2,(y+active.ghostY)*30+2,26,26)
    }
    for(let i=0;i<200;i++)if(+me.board[i])tile(c,me.board[i],i%10*30,Math.floor(i/10)*30,30)
    if(active)for(const [x,y] of active.cells)tile(c,active.color,x*30,y*30,30)
    if(me.pending){
      c.fillStyle='#ff4767'
      for(let i=0;i<me.pending;i++)c.fillRect(0,600-(i+1)*30+2,5,26)
    }
    this.fx.draw(c,now)
    if(this.shake>now&&this.settings.shake){
      $('#board').style.translate=Math.round(Math.sin(now*.15)*2)+'px '+Math.round(Math.cos(now*.19)*3)+'px'
      this.dirty=true
    }else if($('#board').style.translate)$('#board').style.translate=''
  }
}
