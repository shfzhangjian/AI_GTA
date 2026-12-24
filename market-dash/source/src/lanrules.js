import {carts,people,tasks,themes,goods,round,count,destination,gap,walkTo,use,undo,hint,goFloor} from './sim.js'
import {jobs,staff,cashier,stocker,review,stockCommand,cashCommand,tills,alternatives} from './jobs.js'

const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v))
const known=(table,key)=>typeof key==='string'&&Object.hasOwn(table,key)
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const price=(v,min=.1,max=9999)=>Number.isFinite(v)&&v>=min&&v<=max&&round(v)===v
function ensure(ok,message){if(!ok)throw new Error(message)}

export function validatePlayer(v){
 ensure(record(v),'玩家设置格式错误')
 const {id,cart,job='shopper',nav}=v
 ensure(known(people,id)&&known(carts,cart)&&known(jobs,job)&&typeof nav==='boolean','请选择有效的人物、推车、身份和导航模式')
 return {id,cart,job,nav}
}

function readSlot(slot){
 if(slot===null)return null
 ensure(record(slot)&&known(goods,slot.id),'货架商品无效')
 const {id,price:regular,sale,seconds,rot}=slot
 ensure(price(regular)&&typeof rot==='boolean','请检查售价和货架方向')
 ensure(price(sale,0)&&sale<regular,'特卖价应低于原价')
 ensure(int(seconds,5,1800),'特卖时间应为 5 至 1800 秒')
 return {id,price:regular,sale,seconds,rot}
}

// A layout edit may temporarily leave a task unfulfillable. checkPlan is run at start.
export function validatePlan(v){
 ensure(record(v)&&known(themes,v.theme),'超市主题无效')
 ensure(Array.isArray(v.floors)&&int(v.floors.length,1,5),'请设置 1 至 5 个楼层')
 const floors=Array.from(v.floors,f=>{
  ensure(record(f)&&typeof f.name==='string'&&f.name.trim()&&f.name.length<=10&&!/[\x00-\x1f\x7f]/.test(f.name),'楼层名称应为 1 至 10 个字符')
  ensure(Array.isArray(f.slots)&&f.slots.length===12,'每层应有 12 个货架位置')
  return {name:f.name.trim(),slots:Array.from(f.slots,readSlot)}
 })
 const m=v.mission
 ensure(record(m)&&known(tasks,m.mode)&&price(m.budget,.1,99999)&&int(m.kinds,1,14),'请检查任务类型、预算和商品种类')
 ensure(Array.isArray(m.list)&&m.list.length<=Object.keys(goods).length,'任务清单格式错误')
 const ids=new Set()
 const list=Array.from(m.list,row=>{
  ensure(record(row)&&known(goods,row.id)&&int(row.qty,1,14)&&price(row.max),'清单中的商品、数量或单价上限无效')
  ensure(!ids.has(row.id),'请合并清单中的重复商品')
  ids.add(row.id)
  return {id:row.id,qty:row.qty,max:row.max}
 })
 const plan={theme:v.theme,floors,mission:{mode:m.mode,budget:m.budget,kinds:m.kinds,list}}
 if(v.queues!==undefined){
  ensure(typeof v.queues==='boolean','排队设置无效')
  plan.queues=v.queues
 }
 return plan
}

export function validateSteering(input){
 if(!record(input))return null
 const {x,z,dash=false}=input
 if(!Number.isFinite(x)||Math.abs(x)>1||!Number.isFinite(z)||Math.abs(z)>1||typeof dash!=='boolean')return null
 return {x,z,dash}
}

const active=(run,p)=>!!p&&run?.players?.[p.n]===p&&!run.done&&!p.finish&&!p.absent
// Only resolve references in the authoritative scene. Never pass a client object to walkTo.
export function walkCommand(run,p,target){
 if(!active(run,p)||cashier(p)||p.choice!=null||p.adjust||p.audit||!record(target)||target.floor!==p.floor)return false
 const level=run.levels[p.floor],keys=Object.keys(target).length
 let o
 if(keys===2&&int(target.index,0,level.length-1))o=level[target.index]
 else if(keys===2&&int(target.uid,1,run.serial)&&!staff(p)){
  o=run.drops.find(d=>d.owner===p.n&&d.floor===p.floor&&d.item.uid===target.uid)
 }else if(keys===3&&Number.isFinite(target.x)&&Number.isFinite(target.z)&&Math.abs(target.x)<=10.58&&Math.abs(target.z)<=10.66){
  o={x:target.x,z:target.z}
 }
 if(!o||stocker(p)&&o.type==='cash')return false
 walkTo(run,p,o)
 return true
}

// Local HUD indices are decimal strings. Do not coerce arbitrary JSON values.
function index(arg,length){
 if(typeof arg==='string'&&/^(0|[1-9][0-9]?)$/.test(arg))arg=Number(arg)
 return int(arg,0,length-1)?arg:-1
}

export function dispatch(run,p,action,arg){
 if(!active(run,p)||typeof action!=='string')return false
 if(arg!=null&&!['verify','select','desk','floor','pin','undo'].includes(action))return false
 const level=run.levels[p.floor]
 if(p.audit){
  if(staff(p)||!['next','prev','use','verify'].includes(action))return false
  const i=index(arg,p.bag.length)
  if(action==='verify'&&i<0)return false
  review(run,p,action,i)
 }else if(p.adjust){
  if(!stocker(p)||!['close','undo','next','prev','nav','select','use'].includes(action))return false
  if(action==='undo'&&arg!=null)return false
  const i=index(arg,alternatives(run,p).length)
  if(action==='select'&&(!p.adjust.menu||i<0))return false
  stockCommand(run,p,action,i)
 }else if(cashier(p)){
  if(!['prev','next','desk','use','undo'].includes(action)||action==='undo'&&arg!=null)return false
  if(action==='desk'&&index(arg,tills(run).length)!==1-p.counterIndex)return false
  cashCommand(run,p,action)
 }else if(p.choice!=null){
  if(['close','nav','undo'].includes(action)&&arg==null)p.choice=null
  else if(action==='floor'||action==='use'){
   const lift=level.find(o=>o.type==='lift')
   const i=index(action==='floor'?arg:p.choice,run.levels.length)
   if(i<0||i===p.floor||!lift||gap(p,lift)>2.03)return false
   goFloor(run,p,i)
  }else if(action==='next'||action==='prev'){
   const n=run.levels.length,delta=action==='next'?1:-1
   if(n<2)return false
   do{p.choice=(p.choice+n+delta)%n}while(p.choice===p.floor)
  }else return false
 }else if(action==='use')use(run,p)
 else if(action==='stop'){p.auto=null;p.pin='';p.step=0}
 else{
  if(stocker(p))return false
  switch(action){
   case 'desk':{
    const desk=tills(run)[index(arg,tills(run).length)]
    if(p.floor!==0||!desk)return false
    walkTo(run,p,desk)
    break
   }
   case 'nav':
    p.nav=!p.nav;p.auto=null;p.pin='';p.step=0;hint(run,p,p.nav?'导航已开启':'自由探索',1.1)
    break
   case 'undo':{
    const i=arg==null?p.bag.length-1:index(arg,p.bag.length)
    if(i<0)return false
    undo(run,p,i)
    break
   }
   case 'move':{
    const {local}=destination(run,p)
    if(!local)return false
    walkTo(run,p,local)
    break
   }
   case 'pin':{
    const row=run.m.list.find(o=>o.id===arg)
    if(run.m.mode==='open'||!row||count(p,arg)>=row.qty)return false
    p.nav=true;p.pin=arg;p.step=0;p.auto=null
    walkTo(run,p,destination(run,p).local)
    break
   }
   case 'cash':{
    const where=p.floor===0?tills(run).sort((a,b)=>gap(p,a)-gap(p,b))[0]:level.find(o=>o.type==='lift')
    if(!where)return false
    walkTo(run,p,where)
    break
   }
   default:return false
  }
 }
 return true
}
