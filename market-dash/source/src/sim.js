import {initCrew,staff,cashier,stocker,openStock,cashCommand,startAudit,review,stockCommand} from './jobs.js'
import {queueInfo} from './queues.js'
export const goods = Object.fromEntries([
  ['apple','红苹果',5.8,0],['orange','蜜橘',6.5,0],['melon','西瓜',16.8,0],['carrot','胡萝卜',3.5,0],
  ['milk','鲜牛奶',8.9,1],['yogurt','酸奶',6,1],['juice','橙汁',7.9,1],['cola','可乐',4.5,1],
  ['bread','法棍',9.9,2],['cake','小蛋糕',13.5,2],['donut','甜甜圈',7.5,2],['biscuit','曲奇',11.8,2],
  ['rice','香米',25,3],['chips','薯片',9.5,3],['tea','茗茶',29.9,3],['oil','食用油',36.9,3]
].map(([id,name,price,cat])=>[id,{id,name,price,cat}]))
export const cats=['新鲜果蔬','乳品饮料','烘焙甜点','粮油零食']
export const colors=['#6eab43','#388cb0','#e99538','#e56146']
export const carts={
  swift:{name:'轻巧快车',speed:5.5,cap:6,grip:.52,note:'转向灵活，急弯易掉货'},
  classic:{name:'经典推车',speed:4.5,cap:9,grip:.76,note:'速度与容量兼顾'},
  max:{name:'加深货车',speed:3.7,cap:14,grip:1.12,note:'大容量，深车斗更稳'}
}
export const people={mom:'妈妈',gran:'奶奶',student:'女大学生',man:'爸爸'}
export const tasks={list:'清单采购',limit:'精打细算',open:'自由配货'}
export const themes={christmas:'圣诞季',spring:'春节年货',daily:'日常营业'}
export const money=n=>Number(n).toFixed(2).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1')
export const round=n=>Math.round(n*100)/100
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const diffAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export const cell=i=>({x:(i%4-1.5)*5.5,z:(Math.floor(i/4)-1)*5.5})
export const stock=(id,price=goods[id].price,sale=0,seconds=60,rot=false)=>({id,price,sale,seconds,rot})
export const fresh=()=>({
 theme:'christmas',
 floors:[
  {name:'生鲜集市',slots:['melon','orange','carrot','juice','apple','milk','bread','yogurt','orange','donut','apple','cola'].map((id,i)=>i===10?stock(id,6.8,3.9,60):i===5?stock(id,8.9,6.5,90):i===8?stock(id,5.9):stock(id))},
  {name:'生活百货',slots:['oil','tea','rice','juice','chips','cake','biscuit','bread','rice','milk','tea','chips'].map((id,i)=>i===5?stock(id,13.5,8.9,120):i===8?stock(id,21.8):i===9?stock(id,7.8):stock(id))}
 ],
 mission:{mode:'list',budget:45,kinds:4,list:[['apple',1,6],['milk',1,8],['bread',1,10],['cake',1,14]].map(([id,qty,max])=>({id,qty,max}))}
})
export const fmtTime=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':')
export const count=(p,id)=>p.bag.filter(i=>i.id===id).length
export const spent=p=>round(p.bag.reduce((n,i)=>n+i.paid,0))
export const left=(s,t)=>s?.sale>0?Math.max(0,Math.ceil(s.seconds-t)):0
export const override=(s,t)=>s.override?.until>t
export const priceAt=(s,t)=>override(s,t)?s.override.price:left(s,t)?s.sale:s.price
export const distinct=p=>new Set(p.bag.map(i=>i.id)).size
export function report(m,p){
 const total=spent(p),types=distinct(p)
 const missing=m.mode==='open'?[]:m.list.filter(i=>count(p,i.id)<i.qty)
 const extra=m.mode!=='open'&&p.bag.some(i=>!m.list.some(row=>row.id===i.id&&count(p,i.id)<=row.qty))
 const over=m.mode!=='list'&&total>m.budget
 const costly=m.mode==='limit'&&p.bag.find(i=>m.list.some(row=>row.id===i.id&&row.max<i.paid))
 const error=over?'超出预算 ¥'+money(total-m.budget):costly?goods[costly.id].name+' 单价超限':extra?'请退回清单外或多余商品':m.mode==='open'?(types!==m.kinds?'需要恰好 '+m.kinds+' 种商品':''):missing.length?'还有 '+missing.length+' 种商品没买齐':''
 return {total,types,missing,error,over,costly,extra}
}
export const needed=m=>m.mode==='open'?m.kinds:m.list.reduce((n,i)=>n+i.qty,0)
export function checkPlan(plan){
 const m=plan.mission,prices=new Map()
 for(const s of plan.floors.flatMap(f=>f.slots).filter(Boolean)){
   if(s.sale>=s.price)return goods[s.id].name+' 特卖价应低于原价'
   prices.set(s.id,Math.min(prices.get(s.id)??Infinity,priceAt(s,0)))
 }
 if(m.mode!=='open'&&!m.list.length)return '请在任务中添加商品'
 if(needed(m)>14)return '任务超过最大推车容量（14 件）'
 if(m.mode==='open'){
   if(prices.size<m.kinds)return '店内商品种类不足'
   if(round([...prices.values()].sort((a,b)=>a-b).slice(0,m.kinds).reduce((a,b)=>a+b,0))>m.budget)return '总预算不足，请调整任务'
 }else{
   let cost=0
   for(const row of m.list){
     const val=prices.get(row.id)
     if(!val)return '请先上架'+goods[row.id].name+'，或调整清单'
     if(m.mode==='limit'&&val>row.max)return goods[row.id].name+' 的单价上限过低'
     cost+=val*row.qty
   }
   if(m.mode==='limit'&&round(cost)>m.budget)return '预算不足，至少需要 ¥'+money(round(cost))
 }
 return ''
}

export function fixtures(plan,floor){
 const list=[]
 plan.floors[floor].slots.forEach((s,i)=>{
   if(s)list.push({...cell(i),i,type:'shelf',s,floor,w:s.rot?.71:1.7,h:s.rot?1.7:.71})
 })
 if(plan.floors.length>1)list.push({type:'lift',floor,x:0,z:-10.57,w:1.74,h:.65})
 if(!floor)for(const x of [-3.25,3.25])list.push({type:'cash',floor,x,z:10.38,w:1.38,h:.74})
 return list
}
const rectDist=(v,o)=>Math.hypot(Math.max(0,Math.abs(o.x-v.x)-o.w),Math.max(0,Math.abs(o.z-v.z)-o.h))
export const gap=(v,o)=>o.type==='drop'?dist(v,o):rectDist(v,o)
export function clear(obs,x,z,r=.73){
 return Math.abs(x)<11.3-r&&Math.abs(z)<11.38-r&&!obs.some(o=>rectDist({x,z},o)<r)
}
export function move(obs,v,dx,dz,r=.72){
 if(clear(obs,v.x+dx,v.z+dz,r)){v.x+=dx;v.z+=dz;return}
 if(clear(obs,v.x+dx,v.z,r))v.x+=dx
 if(clear(obs,v.x,v.z+dz,r))v.z+=dz
}
function pass(list,a,b,r=.745){
 const steps=Math.ceil(dist(a,b)/.19)
 for(let i=1;i<=steps;i++)if(!clear(list,a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,r))return false
 return true
}
// A shared half-metre walkable grid for each layout. Stopping at the near edge
// keeps pickup paths valid for both orientations of a display.
const grids=new WeakMap()
function graph(obs){
 if(grids.has(obs))return grids.get(obs)
 const nodes=new Map()
 for(let x=-21;x<=21;x++)for(let z=-21;z<=21;z++)if(clear(obs,x/2,z/2,.785))nodes.set((x+21)*50+z+21,{x:x/2,z:z/2,adj:[]})
 for(const [k,n] of nodes)for(const j of [1,-1,50,-50,49,51,-49,-51]){
   const v=nodes.get(k+j)
   if(v&&pass(obs,n,v))n.adj.push(v)
 }
 grids.set(obs,nodes)
 return nodes
}
export function route(obs,from,to,r=.8){
 const end=to.w?1.14:to.type==='drop'?1:.39
 const close=n=>to.w?rectDist(n,to):dist(n,to)
 if(close(from)<end)return []
 const nodes=graph(obs)
 let root,best=Infinity
 for(const n of nodes.values()){
   const d=dist(n,from)
   if(d<best&&pass(obs,from,n,.718)){root=n;best=d}
 }
 if(!root)return []
 const q=[root],prev=new Map([[root,null]])
 let dest=root
 for(let i=0;i<q.length;i++){
   const pt=q[i]
   if(close(pt)<close(dest))dest=pt
   if(close(pt)<=end){dest=pt;break}
   for(const next of pt.adj)if(!prev.has(next)){prev.set(next,pt);q.push(next)}
 }
 const path=[]
 for(let a=dest;a;a=prev.get(a))path.unshift({x:a.x,z:a.z})
 const line=[]
 let a=from
 while(path.length){
   let i=path.length-1
   while(i>0&&!pass(obs,a,path[i],.723))i--
   a=path[i]
   line.push(a)
   path.splice(0,i+1)
 }
 return line
}
export function makeRun(plan,setup){
 const queues=plan.queues??setup.length>1
 plan=structuredClone(plan)
 for(const f of plan.floors)for(const s of f.slots)if(s)s.idName=goods[s.id].name
 const levels=plan.floors.map((_,i)=>fixtures(plan,i))
 const players=setup.map((info,i)=>({
  ...info,n:i,x:[-.95,.95,-5.95,5.95][i],z:8.35,angle:Math.PI,speed:0,vx:0,vz:0,turn:0,floor:0,
  bag:[],finish:0,spills:0,cd:0,msg:'',until:0,reach:0,step:0,auto:null,path:[],navpath:[],pin:'',choice:null
 }))
 const run={plan,m:plan.mission,levels,players,time:0,events:[],drops:[],serial:0,done:false,queues}
 initCrew(run);return run
}
export function hint(run,p,str,seconds=2){
 p.msg=str;p.until=run.time+seconds
}
export function focus(run,p){
 const nearest=[...run.drops.filter(d=>d.owner===p.n&&p.floor===d.floor),...run.levels[p.floor]].filter(v=>gap(p,v)<(v.type==='drop'?1.55:v.type==='shelf'?1.57:v.type==='cash'?1.48:2.03))
 return nearest.sort((a,b)=>focusCost(p,a)-focusCost(p,b))[0]||null
}
function focusCost(p,o){
 return o.type==='drop'?-1:gap(p,o)-.34*Math.cos(p.angle-Math.atan2(o.x-p.x,o.z-p.z))
}
export function destination(run,p){
 const m=run.m,rep=report(m,p),all=run.levels.flat()
 const cash=run.levels[0].filter(o=>o.type==='cash').sort((a,b)=>dist(p,a)-dist(p,b))[0]
 let target
 if(p.pin)target=all.filter(o=>o.s?.id===p.pin).sort((a,b)=>priceAt(a.s,run.time)-priceAt(b.s,run.time)||dist(p,a)-dist(p,b))[0]
 if(!target&&(!rep.error||rep.extra||rep.over||rep.costly||m.mode==='open'&&rep.types>m.kinds))target=cash
 const useful=o=>m.mode==='open'?!count(p,o.id):rep.missing.some(i=>i.id===o.id&&(m.mode!=='limit'||o.paid<=i.max))
 if(!target)target=run.drops.find(o=>o.owner===p.n&&useful(o.item))
 if(!target){
  const list=all.filter(o=>o.s&&useful({id:o.s.id,paid:priceAt(o.s,run.time)}))
  const score=o=>(o.floor===p.floor?0:36)+gap(p,o)
  let best=list
  if(m.mode!=='list'){
    const cheap=new Map()
    for(const o of list){
     const val=priceAt(o.s,run.time)
     if(!cheap.has(o.s.id)||val<cheap.get(o.s.id))cheap.set(o.s.id,val)
    }
    const ids=[...cheap.keys()].sort((a,b)=>cheap.get(a)-cheap.get(b))
    if(m.mode==='open')ids.splice(Math.max(0,m.kinds-rep.types))
    best=list.filter(o=>ids.includes(o.s.id)&&cheap.get(o.s.id)===priceAt(o.s,run.time))
  }
  target=best.sort((a,b)=>score(a)-score(b))[0]
 }
 const local=target?.floor!==p.floor&&target?run.levels[p.floor].find(o=>o.type==='lift'):target
 return {target,local}
}
export function undo(run,p,index=p.bag.length-1){
 if(p.audit||p.finish||index<0||index>=p.bag.length)return
 const [item]=p.bag.splice(index,1)
 hint(run,p,'已退回 '+goods[item.id].name+'  −¥'+money(item.paid))
 p.navpath=[];p.step=0
}
function stop(p){p.auto=null;p.path=[];p.vx=p.vz=p.speed=0}
export function use(run,p,o=focus(run,p)){
 if(p.finish)return
 if(p.audit)return review(run,p,'use')
 if(p.adjust)return stockCommand(run,p,'use')
 if(cashier(p))return cashCommand(run,p,'use')
 if(p.cd>0)return
 if(p.choice!=null){goFloor(run,p,p.choice);return}
 if(!o){hint(run,p,'靠近货架、收银台或电梯再操作');return}
 stop(p);p.cd=.46
 if(stocker(p)&&o.type!=='lift')return openStock(run,p,o)
 if(o.type==='cash'){
  if(p.floor!==0||!run.levels[0].includes(o)||gap(p,o)>1.63)return hint(run,p,'请先将推车送到一楼收银台')
  const rep=report(run.m,p)
  if(rep.error)return hint(run,p,rep.error)
  const q=queueInfo(run,o)
  if(q.count&&!p.reviewed)return hint(run,p,'前方 '+q.count+' 位顾客，等 '+q.seconds+' 秒或换台')
  if(startAudit(run,p,o))return
  p.finish=run.time||.01;p.counter=o;p.reach=0;p.turn=0;run.events.push({type:"pay",p,o})
  run.done=run.players.every(v=>staff(v)||v.finish)
  return
 }
 if(o.type==='lift'){
  const d=destination(run,p).target?.floor
  p.choice=d!=null&&d!==p.floor?d:(p.floor+1)%run.levels.length
  return
 }
 if(p.bag.length>=carts[p.cart].cap)return hint(run,p,'车已满，先退回一件商品')
 let item
 if(o.type==='drop'){
   if(o.owner!==p.n||!run.drops.includes(o))return
   item=o.item
   run.drops.splice(run.drops.indexOf(o),1)
 }else item={id:o.s.id,paid:priceAt(o.s,run.time),uid:++run.serial}
 p.bag.push(item);p.ground=o.type==='drop';p.reach=.001;p.side=Math.sign((o.x-p.x)*Math.cos(p.angle)-(o.z-p.z)*Math.sin(p.angle))||1
 if(p.pin===item.id)p.pin=''
 run.events.push({type:'take',p,o,item})
 hint(run,p,(o.type==='drop'?'捡回 ':'已装入 ')+goods[item.id].name+'  ¥'+money(item.paid),1.32)
 p.step=0
}
export function goFloor(run,p,floor){
 if(floor!==p.floor&&run.levels[floor]&&p.choice!=null){
  stop(p);p.floor=floor;p.x=(p.n-1.5)*.68;p.z=-8.49;p.angle=0
  p.cd=.58;p.step=0;p.navpath=[]
  hint(run,p,(floor+1)+'F · '+run.plan.floors[floor].name)
 }
 p.choice=null
}
export function walkTo(run,p,o){
 if(p.finish||p.choice!=null||p.audit||p.adjust||cashier(p)||!o)return
 if(o.type&&gap(p,o)<1.47){use(run,p,o);return}
 stop(p);p.auto=o;p.path=route(run.levels[p.floor],p,o)
}
export function update(run,inputs,dt){
 if(run.done)return
 run.time+=dt
 for(const p of run.players){
   if(p.finish)continue
   const input=inputs[p.n]||{},obs=run.levels[p.floor],cart=carts[p.cart]||carts.classic
   p.cd-=dt
   if(p.reach>0&&(p.reach+=dt*1.45)>=1)p.reach=0
   if(p.choice!=null||p.audit||p.adjust||cashier(p))continue
   if(p.reviewed&&gap(p,p.reviewed)>1.66)p.reviewed=null
   let dx=input.x||0,dz=input.z||0
   if(dx||dz)p.auto=null
   if(p.auto){
    while(p.path.length&&dist(p,p.path[0])<.14)p.path.shift()
    const node=p.path[0]
    if(!node){
     const target=p.auto
     stop(p)
     if(target.type==='cash'&&gap(p,target)<1.62){
       hint(run,p,report(run.m,p).error||'已到收银台，请确认结账')
     }else if(target.type&&gap(p,target)<1.8)use(run,p,target)
    }else{dx=node.x-p.x;dz=node.z-p.z}
   }
   const mag=Math.hypot(dx,dz)
   const speed=cart.speed*(input.dash?1:.67)*(1-.13*p.bag.length/cart.cap)
   const delta=mag?diffAngle(Math.atan2(dx,dz),p.angle):0
   const steering=clamp(delta,-dt*5.8,dt*5.8)
   if(mag&&p.bag.length&&p.cd<0&&p.speed>cart.speed*.69&&Math.abs(delta)>1.04){
    const top=p.bag.at(-1)
    const slip=['melon','apple','orange','cola'].includes(top.id)?1.26:['bread','chips','donut'].includes(top.id)?.82:1
    const force=Math.min(1.5,Math.abs(delta)/1.57)*(p.speed/cart.speed)**2*(.68+.63*p.bag.length/cart.cap)*slip
    if(force>cart.grip){
     const item=p.bag.pop(),side=Math.sign(delta)
     let x=p.x-Math.cos(p.angle)*side*1.1,z=p.z+Math.sin(p.angle)*side*1.1
     if(!clear(obs,x,z,.23)){x=p.x;z=p.z}
     const drop={type:'drop',item,x,z,owner:p.n,floor:p.floor,born:run.time}
     run.drops.push(drop);run.events.push({type:'fall',p,item,o:drop})
     p.spills++;p.cd=.7;p.step=0
     hint(run,p,'急弯掉货！靠近捡回'+goods[item.id].name)
    }
   }
   p.angle+=steering;p.turn=steering/(dt*5.8||1)
   const ease=1-Math.exp(-dt*(mag?13:20))
   const maxV=mag?speed*Math.max(.16,Math.cos(delta)):0
   p.vx+=((mag?dx/mag*maxV:0)-p.vx)*ease
   p.vz+=((mag?dz/mag*maxV:0)-p.vz)*ease
   const x=p.x,z=p.z
   move(obs,p,p.vx*dt,p.vz*dt)
   p.speed=Math.hypot(p.x-x,p.z-z)/(dt||1)
   if(p.auto&&p.speed<.1&&mag){p.stuck=(p.stuck||0)+dt;if(p.stuck>.25){p.path=route(obs,p,p.auto);p.stuck=0}}else p.stuck=0
   if(!staff(p)&&(p.step-=dt)<=0){
    p.step=.32
    const {target,local}=destination(run,p)
    p.goal=target;p.local=local
    p.navpath=local&&p.nav?route(obs,p,local):[]
   }
 }
}
