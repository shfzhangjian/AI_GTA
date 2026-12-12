// Balance data for the production game. Loss is measured in basis points.
// On front-end steps it contributes to electrical rejects. Other lines rework
// their defects internally, consuming workstation hours instead of losing lots.
const rows={
  design:[
    ['arch','架构规划','架构仿真站',8,100,135,'规划模块和接口，分解功耗与面积目标。','模块复用','架构校验'],
    ['rtl','逻辑设计','RTL 工作站',7,180,145,'将功能需求转为逻辑模块，完成综合检查。','增量综合','逻辑约束优化'],
    ['verify','功能验证','验证服务器',6,250,180,'执行回归测试，发现失效用例并回修。','并行回归','覆盖率分析'],
    ['layout','版图签核','物理设计站',8,170,195,'完成布局布线、时序收敛与投片前签核。','分区布线','时序收敛']
  ],
  silicon:[
    ['pull','单晶生长','单晶生长炉',10,180,240,'将高纯硅料制成单晶硅棒。','连续拉晶','晶体缺陷控制'],
    ['slice','切片研磨','多线切割机',11,130,160,'将硅棒切为薄片并研磨边缘。','多线联切','薄片减损'],
    ['polish','抛光清洗','硅片抛光机',9,210,210,'去除表面损伤层，清除残余颗粒。','双面抛光','颗粒抑制'],
    ['inspect','硅片检测','表面检测仪',12,110,170,'检查平整度和表面缺陷，硅片合格后入库。','快速扫描','缺陷分类']
  ],
  fab:[
    ['wash','清洗氧化','清洗氧化炉',10,65,255,'去除颗粒和残留，在硅片表面形成氧化层。','批式清洗','界面钝化'],
    ['film','薄膜沉积','薄膜沉积机',9,140,330,'形成后续图形转移需要的薄膜层。','多腔并行','膜厚均匀化'],
    ['litho','涂胶光刻','浸没式光刻机',7,240,580,'涂胶、曝光与显影，将掩膜图案转移到光刻胶上。','双台曝光调度','套刻误差补偿'],
    ['etch','等离子刻蚀','等离子刻蚀机',9,165,380,'按图形去除目标薄膜，形成所需结构。','腔体并行','刻蚀终点控制'],
    ['implant','离子注入','离子注入机',10,110,330,'对指定区域掺杂，改变局部电学特性。','束流调度','剂量均匀化'],
    ['anneal','快速退火','快速退火炉',11,75,210,'激活杂质并修复注入产生的晶格损伤。','热循环调度','热场均匀化'],
    ['cmp','化学机械抛光','CMP 抛光机',9,120,290,'平坦化晶圆表面，减少层间高度差。','磨盘并行','平坦度补偿'],
    ['probe','晶圆电测','晶圆探针台',10,85,255,'完成电性筛选，汇总本批次的各道工序损失。','多工位探测','接触误判抑制']
  ],
  pack:[
    ['dice','晶圆划片','自动划片机',10,170,165,'将晶圆分离为单颗裸片，筛除崩边缺陷。','并行划片','崩边控制'],
    ['bond','贴片键合','自动键合机',8,250,260,'将裸片固定到载体并建立电气连接。','双头键合','键合对准'],
    ['mold','塑封成型','塑料封装机',9,125,185,'封装保护芯片和内部互连结构。','多模并行','空洞控制'],
    ['test','成品测试','自动测试机',10,160,200,'按功能和性能测试成品，返测后放行出货。','并行测试','误判消除']
  ],
  storage:[
    ['sort','成品分选','智能分拣机',13,90,95,'按订单和等级分选成品，生成批次标签。','并发分选','条码复核'],
    ['bin','入库复核','自动立体库',12,115,125,'核对批号和数量，入库后等待装车。','动态库位','库存追溯'],
    ['dispatch','出库配送','装车调度台',10,140,150,'安排出库和配送，整单交付后结算货款。','合并派车','路径校核']
  ]
}
export const lines=Object.fromEntries(Object.entries(rows).map(([type,stages])=>[type,stages.map(([key,name,machine,base,loss,price,detail,flow,precision],j)=>({type,key,j,name,machine,base,loss,price,detail,recipes:['标准工艺',flow,precision],model:'st-'+key}))]))
export const stations=Object.values(lines).flat()
export const modes=['稳健','标准','冲刺']
export const routes=['标准工艺','效率路线','品质路线']
export const initStation=()=>({shift:-1,pace:1,gear:0,hp:100,recipe:0,used:0,out:0,fee:0,history:[],jobs:[]})
export function initLine(l){
  if(l&&lines[l.type]&&!l.cells)l.cells=lines[l.type].map(initStation)
  return l
}
export function migrate(s){
  // Existing v1 work was already credited at each factory's exit.
  // Empty between-station buffers preserve the player's exact completed amounts.
  s.version=2
  s.qualified??={}
  s.siliconFlow??={}
  s.lots.forEach(initLine)
  return s
}
export const stageAssets=l=>l.cells?.reduce((a,c,j)=>a+c.gear*lines[l.type][j].price,0)||0
export const stageUpkeep=l=>l.cells?.reduce((a,c)=>a+c.gear*.26+(c.shift===2&&l.shift===1?.72:0),0)||0
export const effectiveShift=(l,c)=>!l.shift?0:c.shift===-1?l.shift:c.shift
export const hpCost=c=>Math.ceil((100-c.hp)*.42)
export function settings(l,j,recipe=l.cells[j].recipe,pace=l.cells[j].pace){
  const d=lines[l.type][j],c=l.cells[j]
  const loss=Math.round(d.loss*[.65,1,1.85][pace]*[1,1.15,.32][recipe])+(c.hp<25?120:0)
  const nominal=(d.base+l.gear[0]*3+l.gear[1]*7+3*c.gear)*[.82,1,1.38][pace]*[1,1.48,1.03][recipe]
  return {
    speed:nominal*(l.type==='fab'?1:(10000-loss)/(10000-d.loss)),
    loss,
    cost:[1.08,1,1.22][pace]*[1,1.15,l.type==='fab'?1.08:.74][recipe]*(l.type==='fab'?1:(10000+loss)/(10000+d.loss))
  }
}
export function cellCapacity(s,l,j,recipe,pace){
  const c=l.cells[j]
  return Math.max(0,Math.floor(settings(l,j,recipe,pace).speed*[0,1,1.6][effectiveShift(l,c)]*(l.hp<25?.6:1)*(c.hp<25?.55:1)*(1+s.tech[3]*.12)+1e-6))
}
export const lineCap=(s,l)=>Math.min(...l.cells.map((c,j)=>cellCapacity(s,l,j)))
export function groupCaps(s,type){
  const lots=s.lots.filter(l=>l?.type===type)
  return lines[type].map((d,j)=>lots.reduce((n,l)=>n+cellCapacity(s,l,j),0))
}
export function nominalYield(s,o){
  let loss=0
  for(const d of lines.fab){
    let sum=0,n=0
    for(const l of s.lots)if(l?.type==='fab'){
      const p=cellCapacity(s,l,d.j)
      sum+=settings(l,d.j).loss*p;n+=p
    }
    loss+=n?sum/n:d.loss
  }
  return yieldFromLoss(s,o,loss)
}
const yieldFromLoss=(s,o,loss)=>Math.min(.99,Math.round(10000-loss+s.tech[1]*300+(o.plan===2?700:0))/10000)
export const queued=(order,type,j)=>order?.flow?.[type]?.[j]?.n||0
export const wip=(order,type)=>(order?.flow?.[type]||[]).reduce((n,b)=>n+(b?.n||0),0)
export const siliconWip=s=>wip(s.siliconFlow,'silicon')
export const stageWip=(s,type,j)=>type==='silicon'?queued(s.siliconFlow,type,j):s.orders.reduce((v,o)=>v+queued(o,type,j),0)
export const gainForPlan=o=>[1,1.24,1.1][o.plan]
export const researchFee=(d,route)=>Math.round(d.price*(route===1?.8:1.05)+65)
export const researchWork=(d,route)=>Math.ceil(d.price/120)*5+10+route*5
export const sampleCost=d=>['design','storage'].includes(d.type)?0:d.type==='silicon'?4:3
export const researchRuns=6
export const projectStage=p=>stations.find(d=>d.key===p?.key)
export const pilotReservation=(s,l,j)=>{
  const p=s.project,cap=cellCapacity(s,l,j)
  if(p?.status!=='pilot'||s.lots[p.lot]!==l||p.key!==lines[l.type][j].key||!s.lots.some(a=>a?.type==='research'&&a.shift))return 0
  return Math.min(researchRuns-p.runs,Math.ceil(cap/2),3)
}
export function qualify(s,l,j,route,op,buy){
  const d=lines[l.type][j],p=s.project,c=l.cells[j]
  if(![0,1,2].includes(route))return '工艺路线无效'
  const known=route===0||!!s.qualified[d.key]?.includes(route)
  if(op==='deploy'){
    if(!known)return '请完成开发和中试验证'
    c.recipe=route
    return {msg:d.name+'已切换至'+d.recipes[route]}
  }
  if(!route||known)return '该工艺已通过验证'
  if(op==='abandon'){
    if(p?.key!==d.key||p.route!==route)return '没有对应项目'
    s.project=null;return {msg:'研发已终止，已投入费用不退回'}
  }
  if(!s.lots.some(a=>a?.type==='research'&&a.shift))return '需要启用研发中心'
  if(op==='develop'){
    if(p)return '研发中心已有进行中的课题'
    if(!buy(researchFee(d,route),'开发'+d.recipes[route]))return '可用资金不足'
    s.project={key:d.key,route,status:'study',p:0,runs:0}
    return {msg:'开始工艺开发 · '+d.recipes[route]}
  }
  if(!p||p.status!=='ready'||p.key!==d.key||route!==p.route)return '尚未完成开发'
  if(!cellCapacity(s,l,j))return '所选工段已停机'
  const sample=sampleCost(d),item=l.type==='silicon'?'raw':'wafer'
  if(s[item]<sample)return item==='raw'?'硅料不足，请先采购':'硅片不足，请先安排制片'
  if(!buy(48,'工艺中试验证',true))return '可用资金不足'
  s[item]-=sample
  p.status='pilot';p.lot=s.lots.indexOf(l)
  return {msg:d.name+'已预留中试产能'}
}
export function progressResearch(s,points,log){
  const p=s.project,d=projectStage(p)
  if(!d||!points)return 0
  if(p.status==='study'){
    const needed=researchWork(d,p.route)
    const add=Math.min(needed-p.p,points)
    p.p+=add
    if(p.p===needed){p.status='ready';log(s,d.recipes[p.route]+'开发完成，请选择机台启动中试。')}
    return add
  }
  if(p.status==='pilot'){
    if(!s.lots[p.lot]?.cells[d.j].pilot)return 0
    if(p.runs>=researchRuns){
      ;(s.qualified[d.key]??=[]).push(p.route)
      s.project=null
      log(s,d.recipes[p.route]+'中试通过，可在各厂工段部署。')
    }
    return points
  }
  return 0
}
// Allocate each day's machine time. Orders retain their own quantity and
// cumulative defect exposure between operations. Same-type plants share queues.
export function beginShift(s){
  const linesToday={}
  for(const [type,defs] of Object.entries(lines)){
    linesToday[type]=defs.map(()=>[])
    for(const l of s.lots)if(l?.type===type){
      l.used=0
      for(const [j,c] of l.cells.entries()){
        c.out=0;c.fee=0;c.jobs=[]
        const capacity=cellCapacity(s,l,j)
        const pilot=pilotReservation(s,l,j)
        c.used=pilot
        c.pilot=pilot
        if(pilot)s.project.runs+=pilot
        linesToday[type][j].push({c,capacity,...settings(l,j)})
      }
    }
  }
  return linesToday
}
export function finishShift(s,linesToday){
  for(const l of s.lots)if(l?.cells){
    for(const [j,c] of l.cells.entries()){
      const cap=linesToday[l.type][j].find(a=>a.c===c).capacity
      c.fee=Math.round(c.fee*100)/100
      c.history.push({day:s.day,out:c.out,used:c.used,cap,wait:stageWip(s,l.type,j)})
      if(c.history.length>7)c.history.shift()
      if(c.used){
        c.hp=Math.max(1,c.hp-(effectiveShift(l,c)===2?2:1)-(c.pace===2?1:0))
        l.used=Math.max(l.used,c.used)
      }
    }
  }
}
export function produce(s,work,o,type,available,unitCost,rate=1){
  const defs=lines[type],stages=work[type]
  let flow=o.flow?.[type],charge=0,out=0,feed=0,accepted=0
  if(available<=0&&!flow)return {feed,out,charge,accepted}
  if(!flow){
    o.flow??={};flow=o.flow[type]=defs.map(()=>({n:0,loss:0}))
  }
  for(const [j,machines] of stages.entries()){
    const input=flow[j],next=flow[j+1]
    let availableHere=j===0?available:input.n
    if(!availableHere)continue
    // Work is pooled across parallel tools, including partial capacity points.
    const budget=machines.reduce((n,a)=>n+a.capacity-a.c.used,0)
    const qty=Math.min(availableHere,Math.floor(budget/rate+1e-8))
    if(!qty)continue
    const slots=Math.ceil(qty*rate-1e-8)
    const prior=input.n?input.loss*(qty/input.n):0
    let loss=prior,used=0
    if(!j)feed=qty
    else {input.n-=qty;input.loss=input.n?input.loss-prior:0}
    for(const a of machines){
      const use=Math.min(a.capacity-a.c.used,slots-used)
      if(!use)continue
      const fraction=qty*use/slots
      const fee=a.cost*fraction*unitCost/defs.length
      charge+=fee
      loss+=a.loss*fraction
      a.c.used+=use;a.c.fee+=fee*(1-s.tech[2]*.08)
      const assigned=Math.round(qty*(used+use)/slots)-Math.round(qty*used/slots)
      a.c.out+=assigned
      a.c.jobs.push({id:o.id||0,n:assigned,points:use})
      used+=use
    }
    if(next){next.n+=qty;next.loss+=loss}
    else{
      out=qty
      if(type==='fab')accepted=qty*yieldFromLoss(s,o,loss/qty)
    }
  }
  if(!flow.some(q=>q.n))delete o.flow[type]
  return {feed,out,charge,accepted}
}
