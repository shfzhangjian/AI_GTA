import {lines,initLine,migrate,stageAssets,stageUpkeep,lineCap,groupCaps,nominalYield,wip,siliconWip,
  hpCost,qualify,progressResearch,beginShift,produce,finishShift,gainForPlan,settings} from './lines.js'
// Money in 万元. One production lot corresponds to 10,000 finished ICs.
export const works={
  design:{name:'芯片设计中心',short:'设计中心',price:1680,base:6,unit:'点',desc:'完成电路设计、验证与流片准备。',gear:['EDA 工作站','硬件仿真阵列'],cost:360},
  silicon:{name:'硅片材料厂',short:'硅片厂',price:1280,base:9,unit:'批',desc:'将高纯硅料加工为生产所需的抛光硅片。',gear:['单晶生长炉','全自动切磨线'],cost:290},
  fab:{name:'晶圆制造厂',short:'晶圆厂',price:2880,base:7,unit:'批',desc:'消耗硅片，通过光刻、刻蚀与沉积制造裸片。',gear:['等离子刻蚀机','浸没式光刻机'],cost:620},
  pack:{name:'封装测试厂',short:'封测厂',price:1460,base:8,unit:'批',desc:'将裸片切割、封装并测试，产出成品。',gear:['自动划片机','高速封测线'],cost:340},
  storage:{name:'物流中心',short:'物流中心',price:880,base:10,unit:'批',desc:'调度成品出库，交付客户后结算合同。',gear:['智能分拣车','自动化立体库'],cost:190},
  research:{name:'研发中心',short:'研发中心',price:2100,base:5,unit:'点',desc:'研究先进制程、良率与自动化技术。',gear:['量测仪','工艺实验线'],cost:460}
}
export const types=Object.keys(works)
export const goods=[
  ['车规级 MCU','28 nm',1,12,36,'#47deed','MCU'],
  ['AI 推理芯片','14 nm',1.32,20,54,'#af94ff','AI'],
  ['物联网芯片','40 nm',0.85,8,31,'#ffbc63','IoT'],
  ['存储控制器','28 nm',1.1,14,42,'#5aa5ff','SSD'],
  ['移动处理器','7 nm',1.5,24,72,'#f890aa','SoC'],
  ['云端加速卡','5 nm',1.75,32,93,'#66dfad','NPU']
]
export const companies=[['华芯材料','HXM',38.12,'硅料供应'],['远景微电','YJM',76.55,'晶圆制造'],['极光智能','JGI',126.8,'AI 需求'],['凌云汽车','LYQ',54.29,'车用需求'],['海桥封测','HQF',22.82,'封装测试']]
export const research=[
  ['先进制程','依次解锁 7 nm 移动处理器和 5 nm 云端加速卡订单。',780,40,2],
  ['缺陷控制','每级提高晶圆制造良率 3 个百分点，最高 99%。',420,30,3],
  ['精益制造','每级降低全线加工成本 8%。',350,25,3],
  ['智能调度','每级增加所有工厂 12% 的日产能。',550,30,3]
]
export const shifts=['停机','常规班','双班制']
export const plans=['标准生产','优先交付','精密工艺']
export const goals=[
  ['完成首次交付','完成 1 笔客户订单',1,350,s=>s.done],
  ['扩充产能','为任意工厂添置 2 台设备',2,400,s=>s.gearCount],
  ['建设研发中心','在空地上建成研发中心',1,500,s=>s.lots.filter(l=>l?.type==='research').length],
  ['工艺突破','完成 2 项技术研究',2,680,s=>s.tech.reduce((a,b)=>a+b,0)+Object.values(s.qualified||{}).reduce((a,b)=>a+b.length,0)],
  ['可靠伙伴','累计按时交付 8 笔订单',8,860,s=>s.onTime],
  ['芯片大亨','累计交付 1,000 万颗芯片',1000,2800,s=>s.shipped]
]
const clients=['云驰汽车','星河算力','北辰智联','瀚海存储','远航通讯','天际云服','飞梭电子','松岚科技','方舟工业','景明智能']
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
const round=n=>Math.round(n*100)/100
const rand=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)
const factory=type=>initLine({type,shift:1,hp:100,gear:[0,0],used:0})
export const rawPrice=s=>round(s.stocks[0].price/8)
export const stockValue=s=>round(s.stocks.reduce((a,c)=>a+c.held*c.price,0))
export const assets=s=>round(s.cash+stockValue(s)-s.debt+(s.raw+s.wafer)*rawPrice(s)+s.lots.reduce((v,l)=>v+(l?stageAssets(l)+works[l.type].price+works[l.type].cost*(l.gear[0]+l.gear[1]*2):0),0))
export const overhead=s=>round(s.lots.reduce((a,l)=>a+(l?(stageUpkeep(l)+[0.5,2.4,5.5][l.shift]+(l.gear[0]+l.gear[1])*0.5):0),0)+s.debt*.001)
export const capacity=(s,l)=>l.cells?lineCap(s,l):Math.floor((works[l.type].base+l.gear[0]*3+l.gear[1]*7)*[0,1,1.6][l.shift]*(l.hp<25?.6:1)*(1+s.tech[3]*.12)+.0001)
export const total=(s,type)=>lines[type]?Math.min(...groupCaps(s,type)):s.lots.reduce((n,l)=>n+(l?.type===type?capacity(s,l):0),0)
export const quality=(s,o)=>nominalYield(s,o)
const rate=(o)=>goods[o.g][2]*[1,.78,1.12][o.plan]
export function estimate(s,o){
  const need=o.qty-o.fab, c=goods[o.g][2], q=quality(s,o)
  const required=Math.max(0,Math.ceil((need-(o.residue||0))/q-1e-8))
  const material=Math.max(0,required-wip(o,'fab'))
  const remaining=(type,num)=>lines[type].reduce((cost,d,j)=>{
    const waiting=o.flow?.[type]?.slice(j+1).reduce((a,b)=>a+b.n,0)||0
    const lots=s.lots.filter(l=>l?.type===type)
    const modifier=lots.reduce((a,l)=>a+settings(l,j).cost,0)/(lots.length||1)
    return cost+Math.max(0,num-waiting)*modifier/lines[type].length
  },0)
  const expense=round(material*rawPrice(s)+(material*1.6+(remaining('fab',required)*6*c+remaining('pack',o.qty-o.pack)*3*c+remaining('storage',o.qty-o.ship)*.6+remaining('design',goods[o.g][3]-o.design)*2)*gainForPlan(o))*(1-s.tech[2]*.08))
  const duration=(n,r)=>n<=0?0:Math.ceil(n/r)
  // A stopped input station does not block jobs already past it.
  const routeDuration=(name,n,ratio=1,job=o)=>{
    const caps=groupCaps(s,name)
    const buffer=job.flow?.[name]
    return Math.max(...caps.map((r,j)=>{
      const downstream=buffer?.slice(j+1).reduce((sum,q)=>sum+q.n,0)||0
      return duration(Math.max(0,n-downstream),Math.floor(r/ratio+1e-8))
    }))
  }
  const days=Math.max(
    need>0?routeDuration('design',goods[o.g][3]-o.design)+Math.max(routeDuration('fab',required,rate(o)),duration(material,o.feedLimit||Infinity))+2:0,
    material>s.wafer?routeDuration('silicon',material-s.wafer,1,s.siliconFlow)+3:0,
    o.qty>o.pack?routeDuration('pack',o.qty-o.pack)+1:0,
    routeDuration('storage',o.qty-o.ship))
  return {material,expense,days:Number.isFinite(days)?days:Infinity}
}
export const phase=o=>o.design<goods[o.g][3]?'design':o.fab<o.qty?'fab':o.pack<o.qty?'pack':'storage'
function contract(s,g,qty,term,client,price){
  const quote=s.stocks[g===0?3:g===1||g===5?2:g===3?4:1]
  return {id:s.nextID++,g,client:clients[client],qty,term,expires:s.day+6,due:null,price:price||Math.round(qty*goods[g][4]*(.88+rand(s)*.24)*clamp(quote.price/quote.base,.82,1.4)),design:0,fab:0,pack:0,ship:0,residue:0,plan:0,paused:false}
}
function makeOffer(s,g=Math.floor(rand(s)*(4+s.tech[0]))){
  const n=2+Math.floor(rand(s)*(5+Math.min(4,Math.floor(s.rep/25))))
  return contract(s,g,n*10,Math.ceil(n*1.95*goods[g][2]+7+rand(s)*7),Math.floor(rand(s)*clients.length))
}
export function fresh(){
  const s={version:1,day:1,seed:1725649,cash:8680,rep:80,raw:86,wafer:35,auto:true,debt:0,tech:[0,0,0,0],project:null,goal:0,done:0,shipped:0,onTime:0,gearCount:0,
    lots:['design','pack','storage','silicon','fab',null,null,null,null,null,null,null],
    stocks:[],news:[],records:[],ledger:[],market:[],orders:[],archive:[],nextID:101,profit:0}
  s.lots=s.lots.map(l=>l?factory(l):null)
  s.stocks=companies.map(([name,code,base,sector],i)=>{
    let price=base, history=[price]
    for(let k=0;k<34;k++)history.push(price=round(price*(.96+rand(s)*.08)))
    history.push(price=round(price*[1.0236,.9876,1.041,.9816,1.0078][i]))
    return{name,code,base,sector,history,price,held:0,avg:0}
  })
  s.orders=[Object.assign(contract(s,0,80,18,0,3020),{due:18,design:12,fab:58,pack:54,ship:48}),Object.assign(contract(s,1,60,25,1,3350),{due:25,design:20,fab:16,pack:12,ship:10})]
  s.market=[contract(s,2,40,25,2,1270),contract(s,3,70,24,3,3020),contract(s,1,100,29,5,5760),contract(s,0,50,27,8,1880),makeOffer(s)]
  log(s,'临港园区投产，已接手两份在制合同。')
  return migrate(s)
}
function log(s,msg){s.news.unshift({day:s.day,msg});s.news.length=Math.min(55,s.news.length)}
function pay(s,delta,item,operating=true){
  delta=round(delta)
  s.cash=round(s.cash+delta)
  s.ledger.unshift({day:s.day,item,delta:round(delta)})
  s.ledger.length=Math.min(140,s.ledger.length)
  if(operating)s.profit=round(s.profit+delta)
}
export const salvage=l=>Math.round((stageAssets(l)+works[l.type].price+works[l.type].cost*(l.gear[0]+l.gear[1]*2))*.6)
export const repairCost=l=>Math.ceil((100-l.hp)*1.3)
export const payout=(s,o)=>Math.round(o.price*(1-Math.min(.45,Math.max(0,s.day-o.due)*.03)))
export const change=c=>100*(c.price/c.history.at(-2)-1)
export const projectCost=(s,i)=>Math.round(research[i][2]*(s.tech[i]+1))
export const projectPoints=(s,i)=>research[i][3]*(s.tech[i]+1)
export const reward=s=>goals[s.goal]&&goals[s.goal][4](s)>=goals[s.goal][2]
export function action(s,op,i=0,n=0){
  const l=s.lots[i],o=s.orders.find(x=>x.id===i),c=s.stocks[i]
  const buy=(v,name,core=false)=>{if(v>s.cash)return false;pay(s,-v,name,core);return true}
  const low='可用资金不足',invalid='操作已失效，请重新选择'
  let msg=''
  switch(op){
    case 'build':
      if(!Number.isInteger(i)||i<0||i>=s.lots.length||l||!types.includes(n))return invalid
      if(!buy(works[n].price,'建设'+works[n].name))return low
      s.lots[i]=factory(n);msg=works[n].name+'已建成';break
    case 'sellLot':
      if(!l||i<5)return '初始生产线需要保留'
      if(s.project?.lot===i)return '该厂正在执行中试，完成或终止后可转让'
      pay(s,salvage(l),'转让'+works[l.type].name,false);s.lots[i]=null;msg=works[l.type].name+'已转让';break
    case 'cellShift':case 'pace':case 'machine':case 'service':
    case 'develop':case 'pilot':case 'deploy':case 'abandon':{
      const {j,value}=n||{}
      if(!Number.isInteger(j)||!l?.cells?.[j])return invalid
      const c=l.cells[j],d=lines[l.type][j]
      if(op==='cellShift'){
        if(![-1,0,1,2].includes(value))return invalid
        c.shift=value;msg=d.name+' · '+(shifts[value]||'跟随全厂')
      }else if(op==='pace'){
        if(![0,1,2].includes(value))return invalid
        c.pace=value;msg=d.name+'节拍已调整'
      }else if(op==='machine'){
        if(c.gear>=3)return '工段已无空余机位'
        if(!buy(d.price,'增购'+d.machine))return low
        c.gear++;s.gearCount++;msg=d.machine+'已安装'
      }else if(op==='service'){
        if(c.hp>=100)return '机台状态完好'
        if(!buy(hpCost(c),'保养'+d.machine,true))return low
        c.hp=100;msg=d.name+'机台保养完成'
      }else{
        const r=qualify(s,l,j,value,op,buy)
        if(typeof r==='string')return r
        msg=r.msg
      }
      break
    }
    case 'waferBuy':
      if(![5,10,30].includes(i))return invalid
      if(!buy(round(rawPrice(s)*i*2.1),'外购成品硅片',true))return low
      s.wafer+=i;msg='外购硅片已入库 · '+i+' 批';break
    case 'buyGear':
      if(!l||![0,1].includes(n))return invalid
      if(l.gear[0]+l.gear[1]>=4)return '车间设备位已满，可扩建新厂'
      if(!buy(works[l.type].cost*(n+1),'购入'+works[l.type].gear[n]))return low
      l.gear[n]++;s.gearCount++;msg='设备已安装 · '+works[l.type].gear[n];break
    case 'shift':
      if(!l||![0,1,2].includes(n))return invalid
      l.shift=n;msg=works[l.type].name+' · '+shifts[n];break
    case 'repair':
      if(!l||l.hp===100)return '设备状态完好'
      if(!buy(repairCost(l),'设备保养',true))return low
      l.hp=100;msg='保养完成';break
    case 'stock':
      if(!c||!Number.isInteger(n)||!n||n< -c.held)return '请检查交易数量与可卖持仓'
      if(n>0){
        if(!buy(round(c.price*n),'买入'+c.name))return low
        c.avg=(c.held*c.avg+c.price*n)/(c.held+n)
      }else{
        pay(s,-c.price*n,'卖出'+c.name,false)
        s.profit=round(s.profit-n*(c.price-c.avg))
      }
      c.held+=n;if(!c.held)c.avg=0
      msg=c.name+'已'+(n>0?'买入':'卖出')+Math.abs(n)+' 万股';break
    case 'material':
      if(!Number.isInteger(i)||i<=0)return invalid
      if(!buy(round(rawPrice(s)*i),'采购高纯硅料',true))return low
      s.raw+=i;msg='已入库 '+i+' 份高纯硅料';break
    case 'auto':s.auto=!s.auto;msg='自动采购已'+(s.auto?'开启':'关闭');break
    case 'accept':{
      const a=s.market.find(x=>x.id===i)
      if(!a||!plans[n])return invalid
      if(s.orders.length>=6)return '生产队列已满，最多同时执行 6 单'
      s.market.splice(s.market.indexOf(a),1);a.due=s.day+a.term;a.plan=n;s.orders.push(a)
      msg='已签约 '+a.client+' · 自动加入排产';break}
    case 'feedLimit':
      if(!o||![0,3,6,12].includes(n))return invalid
      o.feedLimit=n;msg=n?'本单每日最多投片 '+n+' 批':'已取消每日投片限制';break
    case 'plan':
    case 'pause':
    case 'first':
      if(!o)return invalid
      if(op==='plan'){if(!plans[n])return invalid;o.plan=n;msg='已切换至'+plans[n]}
      if(op==='pause'){o.paused=!o.paused;msg=o.paused?'订单已暂停':'订单已恢复'}
      if(op==='first'){s.orders.splice(s.orders.indexOf(o),1);s.orders.unshift(o);msg='已调至生产队首'}
      break
    case 'study':
      if(!total(s,'research'))return '请先建设并启用研发中心'
      if(s.project||!research[i]||s.tech[i]>=research[i][4])return invalid
      if(!buy(projectCost(s,i),'研究'+research[i][0]))return low
      s.project={i,p:0};msg='开始研究 · '+research[i][0];break
    case 'reward':
      if(!reward(s))return '目标尚未达成'
      pay(s,goals[s.goal][3],'里程碑奖励',false);msg='目标达成 · 奖励 ¥'+goals[s.goal++][3]+' 万';break
    case 'debt':
      if(![1000,-1000].includes(i)||s.debt+i<0||s.debt+i>5000)return '已达授信或还款上限'
      if(i<0&&s.cash<1000)return low
      s.debt+=i;pay(s,i,i>0?'银行借款':'偿还本金',false);msg=i>0?'贷款已到账':'已偿还 1,000 万';break
    default:return invalid
  }
  log(s,msg);return {msg}
}
function marketDay(s){
  const events=[['多晶硅供应收紧，原料成本上升',0,0.085],['新能源车销量增长，车规芯片需求走强',3,.086],['AI 算力采购放缓，相关报价承压',2,-.075],['新产线投产，硅料报价下调',0,-.09],['云端推理需求增加，AI 订单升温',2,.094],['消费电子进入淡季，晶圆报价回调',1,-.062],['存储行业补库，封测市场回暖',4,.08]]
  const evt=s.day%5===0?events[Math.floor(rand(s)*events.length)]:null
  if(evt)log(s,evt[0])
  s.stocks.forEach((c,i)=>{
    const change=clamp((rand(s)-.5)*.083+(c.base/c.price-1)*.065+(evt?.[1]===i?evt[2]:0),-.1,.1)
    c.price=round(c.price*(1+change));c.history.push(c.price)
    if(c.history.length>90)c.history.shift()
  })
  s.market=s.market.filter(o=>o.expires>s.day)
  if(s.market.length<6)s.market.push(makeOffer(s))
}
export function nextDay(s){
  const before=s.news[0]
  const work=beginShift(s)
  let cost=0
  const queue=s.orders.filter(o=>!o.paused)
  const demand=queue.map(o=>Math.max(0,Math.ceil((o.qty-o.fab-o.residue)/quality(s,o)-1e-8)-wip(o,'fab')))
  const need=demand.reduce((a,n)=>a+n,0)-s.wafer-siliconWip(s)
  if(s.auto&&s.raw<Math.min(40,need)&&s.cash>=rawPrice(s)){
    const n=Math.min(Math.floor(s.cash/rawPrice(s)),Math.max(0,Math.min(90,need)-s.raw))
    if(n>0){pay(s,-n*rawPrice(s),'自动采购硅料');s.raw+=n}
  }
  const silicon=produce(s,work,s.siliconFlow,'silicon',Math.max(0,Math.min(s.raw,need)),1.6)
  s.raw-=silicon.feed;cost+=silicon.charge
  for(const [idx,o] of queue.entries()){
    const g=goods[o.g],c=g[2],mult=gainForPlan(o)
    const run=(type,n,price,r=1)=>produce(s,work,o,type,Math.max(0,n-wip(o,type)),price*mult,r)
    const dispatch=run('storage',o.pack-o.ship,.6)
    const pack=run('pack',o.fab-o.pack,3*c)
    const supply=o.design>=g[3]?Math.min(s.wafer,demand[idx],o.feedLimit||Infinity):0
    const fab=produce(s,work,o,'fab',supply,6*c*mult,rate(o))
    const design=run('design',g[3]-o.design,2)
    const ship=dispatch.out
    o.ship+=ship;o.pack+=pack.out;o.design+=design.out;s.wafer-=fab.feed
    const cumulative=Math.round((o.residue+fab.accepted)*10000)/10000
    const good=Math.floor(cumulative)
    o.fab=Math.min(o.qty,o.fab+good)
    o.residue=Math.round((cumulative-good)*10000)/10000
    o.input=(o.input||0)+fab.feed
    o.tested=(o.tested||0)+fab.out
    o.good=(o.good||0)+good
    if(o.fab===o.qty&&o.flow?.fab){
      o.overrun=(o.overrun||0)+wip(o,'fab')
      delete o.flow.fab
    }
    cost+=dispatch.charge+pack.charge+fab.charge+design.charge
    s.shipped+=ship
    if(o.ship>=o.qty){
      const late=s.day>o.due,amount=payout(s,o)
      pay(s,amount,o.client+'交付回款')
      s.done++;if(!late)s.onTime++
      s.rep=clamp(s.rep+(late?-6:3),0,100)
      s.archive.unshift({...o,amount,end:s.day});s.archive.length=Math.min(50,s.archive.length)
      s.orders.splice(s.orders.indexOf(o),1)
      log(s,o.client+'交付完成，回款 ¥'+amount+' 万'+(late?'（延期）':''))
    }
  }
  s.wafer+=silicon.out
  const researchCap=total(s,'research')
  let used=0
  if(s.project?.key){
    used=progressResearch(s,researchCap,log)
  }else if(s.project){
    const {i,p}=s.project,pts=Math.min(researchCap,projectPoints(s,i)-p)
    s.project.p+=pts;used=pts
    if(s.project.p>=projectPoints(s,i)){
      s.tech[i]++;s.project=null;log(s,research[i][0]+'研究完成 · Lv.'+s.tech[i])
      if(i===0)s.market.unshift(makeOffer(s,3+s.tech[0]))
    }
  }
  if(cost)pay(s,-cost*(1-s.tech[2]*.08),'生产加工')
  pay(s,-overhead(s),'运营与利息')
  finishShift(s,work)
  for(const l of s.lots){
    if(!l)continue
    if(l.type==='research'){l.used=Math.min(used,capacity(s,l));used-=l.used}
    if(l.used)l.hp=Math.max(1,l.hp-(l.shift===2?3:1))
  }
  s.records.push({day:s.day,cash:s.cash,assets:assets(s),profit:s.profit})
  if(s.records.length>90)s.records.shift()
  s.profit=0;s.day++;marketDay(s)
  return s.news[0]!==before?s.news[0].msg:''
}

// Simulate a copy for an ETA that includes contention, inventory, wear, and R&D.
export function forecast(state, offer){
  const sim=structuredClone(state),eta={}
  if(offer){sim.market=sim.market.filter(a=>a.id!==offer.id);sim.orders.push({...structuredClone(offer),due:state.day+offer.term})}
  for(let day=1;day<=120&&sim.orders.some(o=>!o.paused);day++){
    const count=sim.done
    nextDay(sim)
    for(let j=0;j<sim.done-count;j++)eta[sim.archive[j].id]=day
  }
  return eta
}
