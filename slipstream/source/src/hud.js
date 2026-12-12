import {icon, $,tool,pad,clock} from './menu.js'
import {clamp,wrap,maps,modes} from './flight.js'
import './hud.css'
const keys=new Set()
const stickLeft={x:0,y:0},stickRight={x:0,y:0}
let pressed=false
export function controls(){
  const press=(...codes)=>codes.some(code=>keys.has(code))?1:0
  return {
    lift:stickLeft.y||press('Space','KeyZ')-press('KeyC','ControlLeft'),
    turn:stickLeft.x||press('KeyD','ArrowRight')-press('KeyA','ArrowLeft'),
    forward:stickRight.y||press('KeyW','ArrowUp')-press('KeyS','ArrowDown'),
    strafe:stickRight.x||press('KeyE')-press('KeyQ'),
    boost:pressed||!!press('ShiftLeft','ShiftRight')
  }
}
export function key(code,down){down?keys.add(code):keys.delete(code)}
export function release(){
  keys.clear();pressed=false
  for(const s of [stickLeft,stickRight]){s.x=s.y=0;s.pid=null}
  document.querySelectorAll('.stick i').forEach(el=>el.style.transform='')
}
function bind(el,stick){
  const move=e=>{
    if(e.pointerId!==stick.pid)return
    const bb=el.getBoundingClientRect()
    const dx=e.clientX-bb.x-bb.width/2,dy=e.clientY-bb.y-bb.height/2
    const max=bb.width*.37,r=Math.hypot(dx,dy)
    const factor=clamp(r/max)/Math.max(r,.01)
    const norm=a=>Math.abs(a)<.11?0:a
    stick.x=norm(dx*factor);stick.y=norm(-dy*factor)
    el.firstElementChild.style.transform=`translate(${dx*factor*max}px,${dy*factor*max}px)`
  }
  el.onpointerdown=e=>{
    if(stick.pid!=null)return
    stick.pid=e.pointerId;el.setPointerCapture(e.pointerId);move(e)
  }
  el.onpointermove=move
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    if(stick.pid!==e.pointerId)return
    stick.x=stick.y=0;stick.pid=null;el.firstElementChild.style.transform=''
  }
}
let hud={},lastSecond,markTime
export function mount(f){
  release()
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0||f.settings.touch
  const stick=(id,help)=>`<div class="stick ${id}" id="${id}"><i></i><small>${help}</small></div>`
  $('#hud').className=touch?'touch':'desk'
  $('#hud').innerHTML=`<div class="flight-info"><div><span>${maps[f.scene].name}　·　${modes[f.mode]}</span><strong id="timer">00:00.00</strong></div>
  <div><span>${f.mode==='rescue'?'补给':'赛门'}</span><strong id="gatecount"></strong></div></div>
  <div class="tools">${tool('switch','切换视角 F','Camera')}${tool('reset','复位 R','RotateCcw')}${tool('pause','菜单 Esc','Pause')}</div>
  <canvas id="compass" width="240" height="240"></canvas>
  <div id="ranking"></div><div id="tags"></div>
  <div id="pin"></div>
  <div class="sight"></div>
  <div class="meters">
   <div><strong id="velocity">0</strong><span>km/h</span></div>
   <div>${icon('MoveUp',16)} <strong id="alt">8</strong><span>m</span></div>
   <div>${icon('BatteryCharging',19)} <strong id="power">100</strong><span>%</span></div>
   <div class="energy"><b id="energy"></b></div>
  </div>
  <div id="feedback"></div><div id="countdown"></div>
  <div id="clue"></div>
  <div id="hint"><kbd>W S</kbd> 前后　<kbd>A D</kbd> 转向　<kbd>空格 C</kbd> 升降　<kbd>Q E</kbd> 平移　<kbd>Shift</kbd> 加速　<kbd>F</kbd> 视角</div>
  ${stick('leftStick','转向 · 升降')}${stick('rightStick','平移 · 前后')}
  <button id="boost">${icon('ChevronsRight',19)}加速</button>`
  for(const id of ['timer','gatecount','compass','ranking','tags','pin','velocity','alt','power','energy','feedback','countdown','clue','hint','boost'])hud[id]=$('#'+id)
  bind($('#leftStick'),stickLeft);bind($('#rightStick'),stickRight)
  hud.boost.onpointerdown=e=>{hud.boost.setPointerCapture(e.pointerId);pressed=true}
  hud.boost.onpointerup=hud.boost.onpointercancel=hud.boost.onlostpointercapture=()=>pressed=false
  lastSecond=undefined;markTime=-100
  $('#hud').hidden=false
}
export function feedback(text){hud.feedback.textContent=text;markTime=performance.now()}
function radar(f,players,id){
  const c=hud.compass.getContext('2d')
  c.clearRect(0,0,240,240);c.save()
  c.translate(120,120)
  c.strokeStyle='#ffffff42';c.lineWidth=1
  for(const r of [55,102]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  c.rotate(-f.yaw)
  const scale=.87
  const x=p=>(p.x-f.x)*scale,y=p=>(p.z-f.z)*scale
  c.beginPath();c.moveTo(0,0)
  for(let i=f.index;i<f.gates.length;i++)c.lineTo(x(f.gates[i]),y(f.gates[i]))
  c.strokeStyle='#ffffff88';c.setLineDash([6,6]);c.lineWidth=2.5;c.stroke()
  for(const [i,p] of f.gates.entries()){
    if(i<f.index)continue
    c.fillStyle=i===f.index?f.mode==='rescue'?'#47ffd4':'#ff6825':'#eee'
    const ratio=Math.min(1,98/Math.hypot(x(p),y(p)))
    if(ratio<1&&i!==f.index)continue
    c.beginPath();c.arc(x(p)*ratio,y(p)*ratio,i===f.index?8:4,0,Math.PI*2);c.fill()
  }
  for(const p of players){
    if(p.id===id)continue
    c.fillStyle=p.color;c.fillRect(x(p)-5,y(p)-5,10,10)
  }
  c.restore();c.fillStyle='white';c.beginPath();c.moveTo(120,102);c.lineTo(108,134);c.lineTo(120,127);c.lineTo(132,134);c.fill()
}
export function refresh(f,display,remaining,elapsed,net,sound){
  const players=net.room?.players||[],id=net.id
  const rescue=f.mode==='rescue'
  hud.timer.textContent=clock(Math.max(0,elapsed))
  hud.gatecount.textContent=pad(f.mode==='free'?f.passed:f.index)+(f.mode==='free'?'':' / '+pad(f.gates.length))
  hud.velocity.textContent=Math.round(f.speed*3.6)
  hud.alt.textContent=Math.round(f.y)
  hud.power.textContent=Math.ceil(f.battery)
  hud.energy.style.width=(100*f.charge)+'%'
  hud.energy.style.background=f.boostWait?'#89949b':''
  hud.feedback.classList.toggle('show',performance.now()-markTime<1080)
  const now=remaining< -630?-1:Math.ceil(remaining/1000)
  if(lastSecond!==now){
    if(now>=0&&(f.mode!=='free'||net.room)){
      sound.fx(now>0?'ready':'go')
      hud.countdown.textContent=now>0?now:'GO'
    }else hud.countdown.textContent=''
    lastSecond=now
  }
  const t=f.target
  if(t){
    const off=display.project(t,rescue?9:8.6)
    const angle=wrap(Math.atan2(t.x-f.x,f.z-t.z)-f.yaw)
    const {w,h}=display
    const edge=off.behind||off.x<48||off.x>w-48
    let left=edge?(angle<0?46:w-46):off.x
    const top=edge?h*.43:clamp(off.y-17,Math.min(100,h*.25),h*.74)
    hud.pin.style.transform=`translate3d(${left}px,${top}px,0) translate(-50%,-50%)`
    hud.pin.style.background=rescue?'#157a65':'#ed5319'
    const diff=t.y-f.y
    hud.pin.textContent=(edge&&angle<0?'◀ ':'')+Math.round(f.remaining)+' m'+(edge&&angle>0?' ▶':Math.abs(diff)>4?(diff>0?' ↑':' ↓'):'')
    let message=''
    if(rescue&&f.remaining<8)message=f.speed>=4?'松开摇杆，减速悬停':'补给中　'+Math.round(f.hold*100)+'%'
    else if(elapsed<4600)message=rescue?'飞入绿色补给圈，减速并悬停':'飞向橙色赛门'+(f.mode==='free'?'　·　自由探索':'　·　按顺序穿越')
    else if(edge&&f.mode!=='free')message=angle<0?'向左转弯':'向右转弯'
    hud.clue.textContent=message
  }
  radar(f,players,id)
  hud.ranking.textContent=players.length?'排名　'+(1+players.findIndex(p=>p.id===id))+' / '+players.length:''
  const tags=hud.tags
  let i=0
  for(const p of players){
    if(!p.updatedAt||p.id===id)continue
    const pos=display.project(p,1)
    if(pos.behind)continue
    if(!tags.children[i])tags.appendChild(document.createElement('span'))
    const tag=tags.children[i++]
    tag.textContent=p.name;tag.style.borderColor=p.color;tag.style.transform=`translate(${pos.x}px,${pos.y}px) translate(-50%,-100%)`
  }
  while(tags.children.length>i)tags.lastChild.remove()
}
