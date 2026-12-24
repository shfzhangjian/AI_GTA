import {createLan} from './lan.js'
import {staff,setupError} from './jobs.js'
import {unlock,changeTheme,toggleMute,playMarket,stopMarket} from './audio.js'
import {initRenderer,portraits,resize,lobby,disposeScene} from './store.js'
import {home,setup,startSetup,layout,mission,help} from './menu.js'
import {fresh,stock,clamp,checkPlan,goods,round,needed,carts} from './sim.js'
import {session} from './game.js'
let game=null
let plan=fresh(),players=startSetup(),n=1,pick=0,screen,mode='home',season=false,editing,previous,fromHelp,floor=0,slot=0
const ui=document.getElementById('ui'),canvas=document.querySelector('canvas')
const saved='marketDash-v1'
try{const data=JSON.parse(localStorage.getItem(saved));if(data)({plan,players,n}=data)}catch{}
function persist(){try{localStorage.setItem(saved,JSON.stringify({plan,players,n}))}catch{notice('无法保存到浏览器，本次修改暂时有效')}}
let toast
function notice(text){
 toast?.remove();const el=toast=document.createElement('div')
 el.className='toast';el.textContent=text;document.body.append(el);setTimeout(()=>el.remove(),2700)
}
function show(dest=mode){
 const scroll=dest===mode&&ui.querySelector('.body')?.scrollTop||0
 mode=dest
 if(dest==='home'){
  if(!screen){screen=lobby(plan.theme);lastDraw=0}
  ui.innerHTML=home(plan,season)
 }
 if(dest==='lan')lan.render()
 if(dest==='setup')ui.innerHTML=setup(plan,players,n,pick)
 if(dest==='layout')ui.innerHTML=layout(editing,floor,slot)
 if(dest==='mission')ui.innerHTML=mission(editing)
 if(dest==='help')ui.innerHTML=help('backHelp')
 if(scroll)ui.querySelector('.body').scrollTop=scroll
}
function stopSession(){
 if(game){game.dispose();game=null;stopMarket()}
}
const lan=createLan(ui,{
 plan:()=>plan,notice,follow:i=>game?.follow(i),receive:data=>game?.receive(data),blur:()=>game?.blur(),
 lobby(next,host){
  stopSession()
  if(host){plan=next;persist()}
  changeTheme(next.theme)
  if(!editing)show('lan')
 },
 start(next,setup,net){
  stopSession();toast?.remove();editing=null;mode='play'
  if(screen){disposeScene(screen.scene);screen=null}
  changeTheme(next.theme);playMarket()
  game=session(ui,next,setup,setup.length,null,net)
 },
 exit(home){
  stopSession();toast?.remove();editing=null;changeTheme(plan.theme)
  show(home?'home':'lan')
 }
})
function begin(){
 const err=setupError(players.slice(0,n))||checkPlan(plan)
 if(err)return notice(err)
 const index=players.slice(0,n).findIndex(v=>!staff(v)&&carts[v.cart].cap<needed(plan.mission))
 if(index>=0){pick=index;show('setup');return notice('请更换更大容量的推车')}
 mode='play'
 if(screen){disposeScene(screen.scene);screen=null}
 playMarket()
 game=session(ui,plan,players,n,again=>{
  game.dispose();game=null;stopMarket()
  if(again)begin()
  else{screen=lobby(plan.theme);show('home');lastDraw=0}
 })
}
window.addEventListener('keydown',e=>{
 if(game)return game.key(e,true)
 if(mode==='lan'&&e.code==='Enter'&&ui.querySelector('#joinName'))return lan.event('join')
 if(e.code==='Escape'){
  if(season){season=false;show()}
  else if(mode==='help')event('backHelp')
  else if(editing)event('cancel')
  else if(mode==='setup')event('home')
 }
})
window.addEventListener('keyup',e=>game?.key(e,false))
window.addEventListener('blur',()=>game?.blur())
document.addEventListener('visibilitychange',()=>{if(document.hidden&&lan.linked)game?.blur()})
canvas.addEventListener('pointerdown',e=>{if(e.button===0)game?.click(e.clientX,e.clientY)})
function event(action){
 if(action.startsWith('net:'))return lan.event(...action.split(':').slice(1))
 if(game){
   const [key,index,...args]=action.split(':')
   return game.action(key,index,key==='instructions'?help('pause'):args.join(':'))
 }
 const [key,v]=action.split(':'),i=Number(v),m=editing?.mission,f=editing?.floors[floor],s=f?.slots[slot],p=players[pick]
 if(key!=='season')season=false
 switch(key){
  case 'home':return show('home')
  case 'lan':
   if(screen){disposeScene(screen.scene);screen=null}
   mode='lan';return lan.open()
  case 'setup':pick=0;return show('setup')
  case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();return
  case 'season':season=!season;break
  case 'sound':toggleMute();break
  case 'theme':plan.theme=v;changeTheme(v);disposeScene(screen.scene);screen=lobby(v);break
  case 'help':fromHelp=mode;return show('help')
  case 'backHelp':return show(fromHelp)
  case 'layout':case 'mission':editing=structuredClone(plan);floor=slot=0;previous=mode;return show(key)
  case 'cancel':editing=null;return show(previous)
  case 'job':p.job=v;break
  case 'count':n=i;if(n===1)players[0].job='shopper';pick=Math.min(n-1,pick);break
  case 'player':pick=i;break
  case 'person':p.id=v;break
  case 'cart':p.cart=v;break
  case 'nav':p.nav=v==='guide';break
  case 'floor':floor=i;slot=0;break
  case 'slot':slot=i;break
  case 'stock':if(s?.id!==v)f.slots[slot]=stock(v,undefined,0,60,s?.rot);break
  case 'rotate':s.rot=!s.rot;break
  case 'clearSlot':f.slots[slot]=null;break
  case 'addFloor':floor=editing.floors.length;slot=0;editing.floors.push({name:'新楼层',slots:Array(12).fill(null)});break
  case 'delFloor':if(confirm('删除本层及所有货架？')){editing.floors.splice(floor,1);floor=slot=0}break
  case 'resetLayout':if(confirm('用默认两层超市替换当前布局？保存后生效。')){editing.floors=fresh().floors;floor=slot=0}break
  case 'mode':m.mode=v;break
  case 'less':m.list[i].qty=Math.max(m.list[i].qty-1,1);break
  case 'more':m.list[i].qty=Math.min(m.list[i].qty+1,14);break
  case 'del':m.list.splice(i,1);break
  case 'resetTask':editing.mission=fresh().mission;break
  case 'saveLayout':case 'saveTask':{
    const err=checkPlan(editing)
    if(err&&(key==='saveTask'||err.includes('特卖价')))return notice(err)
    if(previous==='lan'){
     lan.publish(editing);editing=null
     notice(err?'已提交布局，'+err:key==='saveTask'?'采购任务已下达':'超市规划已提交')
     return show(previous)
    }
    plan=editing;editing=null;persist();notice(err?'已保存布局，'+err:key==='saveTask'?'采购任务已下达':'超市规划已保存')
    return show(previous)
  }
  case 'play':return begin()
 }
 if(!editing)persist()
 show()
}
let drag
ui.addEventListener('dragstart',e=>{drag=e.target.closest('[data-slot]')?.dataset.slot;if(drag!=null)e.dataTransfer.setData('text/plain',drag)})
ui.addEventListener('dragover',e=>{if(e.target.closest('[data-slot]'))e.preventDefault()})
ui.addEventListener('drop',e=>{
 e.preventDefault()
 const to=e.target.closest('[data-slot]')?.dataset.slot
 if(drag==null||to==null||mode!=='layout')return
 const a=editing.floors[floor].slots
 ;[a[to],a[drag]]=[a[drag],a[to]]
 slot=Number(to);drag=null;show()
})
ui.addEventListener('change',e=>{
 const box=e.target
 if(box.matches('[data-queue]')){plan.queues=box.checked;persist();return}
 if(!box.dataset.change||!editing)return
 const [key,no]=box.dataset.change.split(':'),m=editing.mission,f=editing.floors[floor],s=f.slots[slot],v=box.value
 const val=round(clamp(Number(v),Number(box.min),Number(box.max)))
 switch(key){
  case 'floorName':f.name=v.trim()||'新楼层';break
  case 'price':case 'sale':s[key]=val;break
  case 'seconds':s.seconds=Math.round(val);break
  case 'offer':s.sale=box.checked?round(s.price*.7):0;break
  case 'budget':m.budget=val;break
  case 'kinds':m.kinds=Math.round(val);break
  case 'max':m.list[no].max=val;break
  case 'append':if(goods[v])m.list.push({id:v,qty:1,max:goods[v].price});break
 }
 if(box.matches('[type=number], [type=text]')){
   if(box.type==='number')box.value=val
   const refresh=()=>{if(editing&&box.isConnected)show()}
   setTimeout(refresh,160)
 }else show()
})
document.addEventListener('pointerdown',()=>unlock(lan.theme||plan.theme),{capture:true})
document.addEventListener('keydown',()=>unlock(lan.theme||plan.theme),{capture:true})
ui.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el)event(el.dataset.act)
 else if(season){season=false;show()}
})
document.addEventListener('fullscreenchange',()=>{if(mode==='home')show()})
window.addEventListener('resize',()=>{resize();lastDraw=0})
let last=0
function frame(ms){
 const dt=Math.max(.001,Math.min(.066,(ms-last)/1000));last=ms
 if(game)game.frame(dt)
 else if(screen&&(mode==='home'||!lastDraw))screen.draw(dt,ms/1000)
 lastDraw=ms
 requestAnimationFrame(frame)
}
let lastDraw=0
try{
 await initRenderer(canvas);portraits();resize()
 if(lan.direct)event('lan')
 else{show('home');screen.draw(0,0)}
 document.querySelector('#load').remove()
 requestAnimationFrame(frame)
}catch(e){
 console.error(e);document.querySelector('#load span').textContent='载入失败，请用支持 WebGL 2 的浏览器打开。'+e.message
}
