import {lines,groupCaps,migrate,projectStage} from './lines.js'
import {showTool} from './tool-view.js'
import {showFloor} from './cleanroom.js'
import {createCampus} from './campus.js'
import {fresh,nextDay,action,types,works,goals,goods} from './engine.js'
import {hud,modal,money,date,ic} from './ui.js'
import './style.css'

const $=id=>document.getElementById(id)
const canvas=$('park'),layer=$('hud'),overlay=$('overlay')
const saveKey='silicon-tycoon-1'
const today=()=>performance.now()
let campus,positions=[],scale=1,pins=[],toastTimer,time=0,previous=today(),lastSpeed=1,warned=false
const v={page:'',i:null,plan:0,speed:1,labels:true,build:null,unread:false,qty:1,back:[]}
let s=loadGame()
function toast(msg,bad=false){
  if(!msg)return
  const node=$('toast')
  node.textContent=msg
  node.className=bad?'show error':'show'
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>node.className='',3100)
}
function parseSave(json){
  if(json.length>1e6)throw Error()
  const state=JSON.parse(json,(k,v)=>{
    if(typeof v==='string'&&(/[<>&"'\x00-\x1f]/.test(v)||v.length>300))throw Error()
    if(['__proto__','constructor','prototype'].includes(k)||typeof v==='number'&&!Number.isFinite(v))throw Error()
    return v
  })
  if(![1,2].includes(state.version)||!Number.isSafeInteger(state.day)||state.day<1||!Number.isFinite(state.cash)||state.lots?.length!==12||state.tech?.length!==4||state.stocks?.length!==5||state.goal<0||state.goal>goals.length)throw Error()
  for(let i=0;i<12;i++){
    const l=state.lots[i]
    if(l==null&&i>4)continue
    if(!types.includes(l.type)||!Array.isArray(l.gear)||l.gear.length!==2||![0,1,2].includes(l.shift))throw Error()
  }
  for(const o of [...state.orders,...state.market,...state.archive]){
    if(!goods[o.g]||!Number.isSafeInteger(o.id)||![0,1,2].includes(o.plan)||o.qty<1||o.qty>1e4)throw Error()
  }
  if(!state.stocks.every(c=>c.price>0&&Array.isArray(c.history)&&c.history.length>=2&&c.history.every(Number.isFinite)))throw Error()
  if(!['orders','market','news','ledger','records','archive'].every(k=>Array.isArray(state[k])))throw Error()
  migrate(state)
  for(const l of state.lots){
    if(!l?.cells)continue
    if(l.cells.length!==lines[l.type]?.length)throw Error()
    for(const c of l.cells){
      if(![-1,0,1,2].includes(c.shift)||![0,1,2].includes(c.recipe)||![0,1,2].includes(c.pace)||!Number.isFinite(c.hp)||!Number.isInteger(c.gear)||!Array.isArray(c.history)||!Array.isArray(c.jobs))throw Error()
    }
  }
  if(state.project?.key){
    const d=projectStage(state.project)
    if(!d||![1,2].includes(state.project.route)||!['study','ready','pilot'].includes(state.project.status))throw Error()
    if(state.project.status==='pilot'&&state.lots[state.project.lot]?.type!==d.type)throw Error()
  }
  nextDay(structuredClone(state))
  return state
}
function loadGame(){
  try{
    const json=localStorage.getItem(saveKey)
    if(json){
      const data=JSON.parse(json)
      const loaded=parseSave(json)
      v.labels=data.labels!==false;v.speed=[0,1,2,4].includes(data.speed)?data.speed:1
      return loaded
    }
  }catch{toast('无法读取本地存档，已加载初始园区。',true)}
  return fresh()
}
function save(notify=false){
  try{
    localStorage.setItem(saveKey,JSON.stringify({...s,labels:v.labels,speed:v.speed}))
    if(notify)toast('进度已保存 · 第 '+s.day+' 天')
  }catch{
    if(!warned||notify)toast('浏览器未允许本地存储，请在设置中导出存档。',true)
    warned=true
  }
}
function importSave(){
  const input=document.createElement('input')
  input.type='file';input.accept='.json'
  input.onchange=async()=>{
    if(!input.files.length)return
    try{v.incoming=parseSave(await input.files[0].text());open('restore')}
    catch{toast('无法读取该存档，请检查文件格式。',true)}
  }
  input.click()
}
function exportSave(){
  const a=document.createElement('a')
  const uri=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
  a.href=uri;a.download='芯片大亨-'+date(s.day)+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(uri),1000)
}
function positionPins(){
  const used=[],w=innerWidth,h=innerHeight
  for(const b of pins){
    const i=Number(b.dataset.site),p=positions[i]
    if(!p)continue
    const occupied=s.lots[i]
    if(v.build&&occupied||!v.build&&!occupied&&i>=6||(!v.labels&&!v.build)){b.hidden=true;continue}
    const safe=w<=700?43:51
    let x=p.x<0||p.x>w?p.x:Math.max(safe,Math.min(w-safe,Math.round(p.x)))
    let y=Math.round(p.y-(occupied?Math.min(96,Math.max(22,scale*48*(w<=700?.7:Math.min(1,h/820)))):0))
    const overlap=()=>used.some(([a,b])=>Math.abs(x-a)<(w<=700?(occupied?81:58):105)&&Math.abs(y-b)<(w<=700?30:36))
    if(overlap()&&!occupied&&x+20<w-17)x+=20
    if(overlap())y+=occupied?37:-38
    const crowded=overlap()
    b.hidden=y<5||x<0||x>w||y>h||crowded
    if(!b.hidden){b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';used.push([x,y])}
  }
}
function render(keep=false){
  const strip=overlay.querySelector('.stationList')?.scrollLeft||0
  const topstrip=overlay.querySelector('.plantTabs')?.scrollLeft||0
  const scroll=keep?overlay.querySelector('.content')?.scrollTop:0
  const oldFocus=keep?document.activeElement.dataset.a:null
  layer.innerHTML=hud(s,v,campus.images)
  layer.inert=!!v.page
  pins=[...document.querySelectorAll('.pin')]
  positionPins()
  overlay.innerHTML=modal(s,v,campus.images)
  if(v.page){
    const toFocus=oldFocus?[...overlay.querySelectorAll('button')].find(b=>b.dataset.a===oldFocus):null
    ;(toFocus||overlay.querySelector('[data-a="close"]'))?.focus({preventScroll:true})
    overlay.querySelector('.content').scrollTop=scroll||0
    if(v.page==='line'){
      for(const [key,prev] of [['.stationList',strip],['.plantTabs',topstrip]]){
        const stripEl=overlay.querySelector(key),selected=stripEl.querySelector('.active')
        stripEl.scrollLeft=prev
        if(selected&&stripEl.scrollWidth>stripEl.clientWidth){
          const r=selected.getBoundingClientRect(),bounds=stripEl.getBoundingClientRect()
          if(r.left<bounds.left||r.right>bounds.right)stripEl.scrollLeft+=r.left-bounds.left-10
        }
      }
    }
  }
}
function open(page,i=null,noPush=false,j=undefined,tab=undefined){
  if(v.page&&!noPush&&v.page!==page){
    const previous=v.back.findIndex(([name,index])=>name===page&&i===index)
    if(previous>=0)v.back.length=previous
    else v.back.push([v.page,v.i,v.qty,v.plan,v.j,v.tab,v.path])
  }
  if(page==='line'){
    const l=s.lots[i],caps=groupCaps(s,l.type)
    v.j=lines[l.type][j]?j:caps.indexOf(Math.min(...caps))
    v.tab=tab||'ops'
    v.path=routeFor(i,v.j)
  }
  if(page==='news')v.unread=false
  Object.assign(v,{page,i,plan:0,qty:page==='purchase'?20:1})
  render()
}
function close(){
  v.page='';v.i=null;v.back=[]
  if(v.build){v.build='';campus.control('build',false)}
  campus.hover(-1);render()
}
function back(){
  if(!v.back.length||v.page==='confirm')return close()
  ;[v.page,v.i,v.qty,v.plan,v.j,v.tab,v.path]=v.back.pop()
  render()
}
function select(i){
  if(v.page)return
  if(v.build){
    if(!s.lots[i])open('confirm',i)
  }else open(s.lots[i]?'factory':'site',i)
}
function startBuilding(t,lot){
  if(s.lots.every(Boolean))return toast('地块已满，请先转让扩建的厂房。',true)
  if(s.cash<works[t].price)return toast('建设资金不足，需要 '+money(works[t].price),true)
  v.build=t;v.back=[];v.page=''
  if(Number.isInteger(lot)){open('confirm',lot);return}
  campus.control('build',true);render()
}
function doAction(key,i,n){
  const res=action(s,key,i,n)
  if(typeof res==='string'){toast(res,true);return}
  save();toast(res.msg)
  if(key==='build'||key==='sellLot'){
    campus.sync();close()
    if(key==='build'&&i>5)campus.control('focus',i)
    return
  }
  if(key==='accept'){v.back=[];return open('queue',null,true)}
  if(key==='stock'||key==='material')v.qty=key==='stock'?1:20
  render(true)
}
function advance(){
  time=0
  const count=s.orders.length,prev=s.done
  const msg=nextDay(s)
  if(msg){v.unread=true;toast(msg)}
  if(prev!==s.done&&s.goal===0)toast('完成首次交付！点击左上角奖杯领取奖励。')
  if(count&&!s.orders.length&&(!s.project||s.project.status==='ready')){
    v.speed=0;toast('订单已全部交付，已暂停。可前往订单市场接单。')
  }
  if(!s.orders.length&&!s.project&&prev===s.done&&msg.includes('中试通过'))v.speed=0
  if(s.cash<0&&s.records.at(-2)?.cash>=0){v.speed=0;toast('资金已透支，请检查财务或卖出持仓。',true)}
  if(s.cash< -2000&&s.debt>=5000){v.speed=0;toast('资金危机，请转让厂房、卖出股票或重新开局。',true)}
  if(s.lots.some(l=>l?.hp<25&&l.hp+l.shift**2>=25||l?.cells?.some(c=>c.hp<25&&c.hp>=22&&c.used)))toast('设备磨损，产能下降。请在生产管理中安排保养。',true)
  save();render(!!v.page)
}
function speed(rate){
  if(rate)lastSpeed=rate
  v.speed=rate;save();render()
}
function routeFor(i,j){
  const l=s.lots[i],key=lines[l.type][j].key
  return s.project?.key===key?s.project.route:l.cells[j].recipe||s.qualified[key]?.at(-1)||1
}
function click(a){
  const [op,arg,arg2]=a.split(':'),i=arg===undefined?null:Number(arg),n=Number(arg2)
  switch(op){
    case 'line':return open('line',i??4,false,n,a.split(':')[3])
    case 'lineTab':v.tab=arg;render(true);return
    case 'path':v.path=i;render(true);return
    case 'station':v.j=i;v.path=routeFor(v.i,i);render(true);return
    case 'cellShift':case 'pace':case 'machine':case 'service':
      return doAction(op,v.i,{j:v.j,value:i})
    case 'develop':case 'pilot':case 'deploy':
      return doAction(op,v.i,{j:v.j,value:v.path===i?i:0})
    case 'abandonCheck':open(op,v.i);return
    case 'abandon':back();return doAction('abandon',v.i,{j:v.j,value:v.path})
    case 'waferBuy':return doAction(op,i)
    case 'close':case 'cancel':return close()
    case 'back':return back()
    case 'home':close();campus.control('reset');return
    case 'cam':return campus.control(arg)
    case 'focus':close();campus.control('focus',i);return
    case 'place':return startBuilding(arg,n)
    case 'site':return select(i)
    case 'labels':v.labels=!v.labels;save();render(true);return
    case 'speed':return speed(i)
    case 'step':return advance()
    case 'save':return save(true)
    case 'export':return exportSave()
    case 'import':return importSave()
    case 'restoreNow':case 'restart':
      s=op==='restart'?fresh():v.incoming
      v.speed=op==='restart'?1:0;time=0;v.unread=false;v.labels=true;v.incoming=null
      campus.sync();campus.control('reset');save();close();toast(op==='restart'?'新园区已准备好':'存档已导入');return
    case 'proposal':v.plan=i;render(true);return
    case 'qty':case 'count':v.qty=Math.max(1,Math.min(999999,op==='qty'?v.qty+i:i));render(true);return
    case 'stock':return doAction(op,v.i||0,i*v.qty)
    case 'material':return doAction(op,v.qty)
    case 'accept':return doAction(op,i,v.plan)
    case 'build':return doAction(op,i,v.build)
    case 'feedLimit':case 'sellLot':case 'buyGear':case 'shift':case 'repair':case 'auto':case 'plan':case 'pause':case 'first':case 'study':case 'reward':case 'debt':
      return doAction(op,i,n)
    default:
      if(v.build)close()
      open(op,i)
  }
}
document.addEventListener('click',e=>{
  if(!campus)return
  if(e.target.matches('.veil'))return close()
  const b=e.target.closest('[data-a]')
  if(b&&!b.disabled)click(b.dataset.a)
})
// Chart quotes correspond to the same discrete simulation days as order pricing.
overlay.addEventListener('pointermove',e=>{
  const box=$('historyplot')
  if(!box)return
  const cursor=box.querySelector('i')
  cursor.hidden=!box.contains(e.target)
  if(cursor.hidden)return
  const data=s.stocks[Number(box.dataset.symbol)].history.slice(-60)
  const rect=box.getBoundingClientRect()
  const idx=Math.min(data.length-1,Math.max(0,Math.round((e.clientX-rect.left)*(data.length-1)/rect.width)))
  cursor.style.left=100*idx/(data.length-1)+'%'
  cursor.classList.toggle('opposite',idx>data.length*.6)
  cursor.firstElementChild.textContent=date(s.day-data.length+idx+1,true)+'  ¥'+data[idx].toFixed(2)
})
document.addEventListener('input',e=>{
  if(e.target.id!=='qty')return
  const q=Number(e.target.value)
  v.qty=Number.isInteger(q)&&q>0&&q<=999999?q:0
  $('total').textContent=v.qty?money(v.qty*Number(e.target.dataset.price),2):'数量无效'
})
document.addEventListener('mouseover',e=>{const pin=e.target.closest('.pin');if(pin)campus.hover(Number(pin.dataset.site))})
document.addEventListener('mouseout',e=>{if(e.target.closest('.pin'))campus.hover(-1)})
document.addEventListener('keydown',e=>{
  if(!campus||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape'){e.preventDefault();if(v.page)back();else if(v.build)close();return}
  if(v.page||e.repeat)return
  if(e.code==='Space'){e.preventDefault();speed(v.speed?0:lastSpeed)}
  if(['1','2','4'].includes(e.key))speed(Number(e.key))
  if(e.code==='KeyN')advance()
  if(e.code==='KeyR')campus.control('turn')
  if(e.key==='+'||e.key==='=')campus.control('in')
  if(e.key==='-')campus.control('out')
})
document.addEventListener('visibilitychange',()=>{previous=today()})
function frame(t){
  requestAnimationFrame(frame)
  if(document.hidden)return
  const dt=Math.min(.3,Math.max(0,(t-previous)*.001));previous=t
  const rate=v.page||v.build?0:v.speed
  time+=dt*rate
  if(time>=12)advance()
  if(v.page==='line')showTool()
  if(v.page==='workshop')showFloor(s,v.i,dt)
  campus.tick(dt,rate?Math.sqrt(rate):0)
}
layer.innerHTML='<div class="loading">'+ic('Microchip',48)+'<h1>芯片大亨</h1><span>正在载入临港科技园</span></div>'
try{
  campus=await createCampus({canvas,select,onView:(data,zoom)=>{positions=data;scale=zoom;positionPins()},readState:()=>s})
  render()
  previous=today()
  requestAnimationFrame(frame)
  window.ready=true
}catch(e){
  console.error(e)
  layer.innerHTML='<div class="loading">'+ic('TriangleAlert',36)+'<h1>无法载入园区</h1><span>请使用启用硬件加速的新版 Chrome 或 Safari，并检查模型文件是否完整。</span></div>'
}
