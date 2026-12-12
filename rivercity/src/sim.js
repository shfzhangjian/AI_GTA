// 澜江市 · 纯数据月度模拟，所有金额为万元。保存状态只包含 JSON 数据。
const item = (name,desc,cost,upkeep,homes,jobs,power,water,waste,extra={}) =>
  ({name,desc,cost,upkeep,homes,jobs,power,water,waste,...extra})

export const catalog = {
  road: item('城市道路','将沿街地块接入市政厅。平行道路能分担高峰车流。',24,0.5,0,0,0,0,0),
  bridge: item('跨江大桥','在水面上连续铺设，连通两岸的道路。',155,2,0,0,0,0,0),
  villa: item('滨岸联排','低密度住宅，自带庭院，能改善邻里环境。',150,1,72,0,-2,-2,-1,{green:9}),
  flat: item('花园公寓','中密度住宅，适合在学校与公园周边成片建设。',335,2,216,0,-5,-5,-3,{green:4}),
  high: item('高层住宅','高密度社区。容纳大量人口，也会带来通勤压力。',715,5,480,0,-11,-11,-7),
  shop: item('沿街商铺','提供日用品和就近岗位，改善周边居民的生活便利度。',195,2,0,56,-3,-2,-2,{retail:520}),
  mall: item('商业中心','大型购物中心，服务多个街区，增加消费税收。',530,5,0,220,-10,-6,-6,{retail:1600}),
  office: item('商务大厦','高密度办公空间。教育水平越高，企业效益越好。',665,5,0,345,-10,-6,-4),
  hotel: item('江景酒店','吸引过夜游客。体育场和城市地标能带来额外收入。',475,4,0,160,-7,-8,-4,{retail:330}),
  tech: item('科创园区','提供高附加值岗位。教育普及后，研发税收增长。',810,7,0,310,-12,-6,-3),
  landmark: item('云端中心','地标型综合体，带动全市旅游，提供大量工作岗位。',1880,16,0,525,-18,-12,-8,{retail:700}),
  factory: item('制造工厂','创造就业和工业税收。废气会影响周边住宅，宜独立选址。',460,5,0,265,-13,-9,-9,{emission:54}),
  hall: item('市政厅','主路网的起点。通过道路和桥梁，将城市服务送到各个街区。',0,18,0,80,-4,-3,-1),
  school: item('实验学校','提升片区教育普及率，支持科技产业和人才引进。',490,24,0,66,-5,-4,-3),
  hospital: item('综合医院','提高附近社区医疗保障，应对流行病和高温天气。',675,36,0,120,-10,-8,-4),
  fire: item('消防站','缩短周边街区应急响应时间，解锁火灾处置方案。',395,19,0,40,-3,-3,-1),
  police: item('警务中心','提升片区安全水平，支持大型活动的交通和秩序保障。',405,18,0,55,-3,-2,-1),
  bus: item('公交枢纽','减少片区小汽车出行。沿通勤走廊布点能缓解拥堵。',390,16,0,46,-5,-1,-1),
  park: item('市民公园','提高邻里满意度和地价，吸收部分周边污染。',205,7,0,8,-1,-2,-1,{green:58}),
  stadium: item('滨江体育场','带来赛事客流与休闲空间，和酒店搭配增加旅游收入。',1160,31,0,96,-12,-8,-5,{green:23}),
  power: item('热电厂','提供稳定的大规模供电。远离住宅可减少污染影响。',790,35,0,65,425,-12,-4,{emission:72}),
  solar: item('光伏电站','清洁发电，维护费低。可分散建设，降低火电依赖。',395,5,0,10,128,0,0),
  water: item('净水厂','集中净化并输送自来水。供水短缺会降低迁入意愿。',540,22,0,42,-9,390,-2),
  recycle: item('资源回收站','处理全城垃圾。处理能力不足会加重污染。',495,22,0,54,-8,-4,265,{emission:32})
}

export const policies = {
  transit: {name:'公交补贴',desc:'公共交通优先，通勤车流减少 25%',cost:48},
  clean: {name:'排放管控',desc:'工业设施污染减少 40%',cost:42},
  saving: {name:'节能改造',desc:'用电量减少 18%，用水量减少 15%',cost:36},
  talent: {name:'人才计划',desc:'教育提升 15 点，每月增加 30 个迁入名额',cost:54},
  health: {name:'社区巡诊',desc:'医疗提升 16 点，满意度提升 3 点',cost:40},
  recycle: {name:'垃圾分类',desc:'垃圾量减少 30%，生活区污染降低 4 点',cost:27}
}

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const score=v=>Math.round(clamp(v,0,100))
const ratio=(n,d)=>d>0?clamp(n/d):1
const road=t=>t?.id==='road'||t?.id==='bridge'
const river=(s,i)=>Math.floor(i/s.size)>=18&&Math.floor(i/s.size)<=20
const level=t=>t?.level||1
const scale=t=>1+0.5*(level(t)-1)
const running=t=>1+0.3*(level(t)-1)
const ids=Object.keys(catalog)
const zeroes=()=>Object.fromEntries(ids.map(id=>[id,0]))

function report(s,msg){
  s.log.unshift((2030+Math.floor(s.month/12))+'年'+(s.month%12+1)+'月 · '+msg)
  if(s.log.length>36)s.log.length=36
}
function random(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
}
export function create(tiles,size,mode='normal'){
  const state={
    version:1,size,mode,
    tiles:tiles.map(t=>t?{level:1,rot:0,...t}:null),
    month:0,seed:8920717,tax:10,money:mode==='empty'?11800:6800,pop:0,
    log:[],history:[],effects:[],event:null,nextEvent:2,recent:[],
    policies:Object.fromEntries(Object.keys(policies).map(k=>[k,false])),
    awarded:[],resolved:0,streak:0,upgraded:0,built:zeroes()
  }
  const start=stats(state)
  state.pop=Math.round(start.homes*0.77)
  state.initial={pop:state.pop,homes:start.homes,jobs:start.jobs,park:start.counts.park}
  const a=stats(state)
  state.history.push({pop:state.pop,net:a.net,happy:a.happy,money:state.money})
  report(state,mode==='sandbox'?'自由规划已开启，建设、升级和拆除免费。':'市政厅正式交接。先查看市民需求，沿路安排新社区。')
  return state
}

export function price(s,i,id){
  if(s.mode==='sandbox')return 0
  const t=s.tiles[i]
  if(id==='remove')return road(t)?4:Math.ceil((catalog[t?.id]?.cost||0)*0.04)
  if(id==='upgrade')return Math.ceil((catalog[t?.id]?.cost||0)*(level(t)===1?0.65:0.9))
  return catalog[id]?.cost||0
}
export function check(s,i,id){
  if(!Number.isInteger(i)||i<0||i>=s.tiles.length)return '超出规划范围'
  const t=s.tiles[i]
  if(id==='remove'||id==='upgrade'){
    if(!t)return '请选择已有建筑'
    if(t.id==='hall')return '市政厅是城市路网起点，需保留原貌'
    if(id==='upgrade'&&road(t))return '道路与桥梁无需升级'
    if(id==='upgrade'&&level(t)>=3)return '已达到最高等级'
  }else{
    if(!Object.hasOwn(catalog,id))return '请选择建设项目'
    if(id==='hall')return '城市已有市政厅'
    if(t)return '此处已被占用，请先拆除'
    if(id==='bridge'&&!river(s,i))return '桥梁只能建在水面上'
    if(id!=='bridge'&&river(s,i))return '江面只能铺设桥梁'
  }
  const cost=price(s,i,id)
  if(cost>0&&s.money<cost)return '资金不足，还需 '+(cost-s.money)+' 万元'
  return ''
}
export function build(s,i,id,rot=0){
  const error=check(s,i,id)
  if(error)return error
  const cost=price(s,i,id)
  s.money-=cost
  const t=s.tiles[i]
  if(id==='remove'){
    s.tiles[i]=null
  }else if(id==='upgrade'){
    t.level=level(t)+1
    s.upgraded++
    report(s,catalog[t.id].name+'完成 '+t.level+' 级改造。')
  }else{
    s.tiles[i]={id,level:1,rot}
    s.built[id]++
    if(!road(s.tiles[i]))report(s,catalog[id].name+'建设完成。')
  }
  return ''
}

const adjacency=new Map()
function neighbors(n){
  if(!adjacency.has(n))adjacency.set(n,Array.from({length:n*n},(_,i)=>{
    const list=[]
    if(i%n>0)list.push(i-1)
    if(i%n<n-1)list.push(i+1)
    if(i>=n)list.push(i-n)
    if(i<n*n-n)list.push(i+n)
    return list
  }))
  return adjacency.get(n)
}
// Reachable roads are traced outward from the civic square, not from the edges.
// Adjacent parcels inherit access without propagating it through other buildings.
function network(s){
  const adj=neighbors(s.size)
  const linked=s.tiles.map(t=>t?.id==='hall')
  const queue=[]
  linked.forEach((ok,i)=>{if(ok)queue.push(i)})
  for(let k=0;k<queue.length;k++){
    for(const j of adj[queue[k]])if(!linked[j]&&road(s.tiles[j])){
      linked[j]=true
      queue.push(j)
    }
  }
  const streets=adj.map(list=>list.filter(j=>linked[j]))
  const frontage=streets.map(list=>list.filter(j=>road(s.tiles[j])))
  const connected=linked.map((ok,i)=>ok||frontage[i].length>0)
  return {streets,frontage,connected,queue}
}

function spread(n,i,r,fn){
  const x=i%n,z=Math.floor(i/n)
  for(let y=Math.max(0,z-r);y<=Math.min(n-1,z+r);y++){
    for(let j=Math.max(0,x-r);j<=Math.min(n-1,x+r);j++){
      const d=Math.sqrt((x-j)**2+(z-y)**2)
      if(d<r)fn(y*n+j,1-d/r)
    }
  }
}

const amenities={
  school:['edu',10,107],hospital:['health',11,112],police:['police',11,103],
  fire:['fire',11,103],bus:['bus',7,68],hall:['civic',9,24]
}

// Assign commuters to positions at actual job sites. Equal-length paths share
// their load so a parallel street or a second crossing can relieve a bottleneck.
function commute(s,net,local,homes,employment,workers,extra){
  const {queue,streets,frontage}=net
  const n=s.tiles.length,positions=new Float32Array(n),load=new Float32Array(n)
  const dist=new Int16Array(n),order=new Int16Array(n),flow=new Float32Array(n)
  for(let i=0;i<n;i++){
    const t=s.tiles[i],access=frontage[i]
    if(!t||access.length===0)continue
    const jobs=catalog[t.id].jobs*scale(t)
    if(jobs>0)for(const j of access)positions[j]+=jobs/access.length
  }
  for(const i of homes){
    if(frontage[i].length===0)continue
    dist.fill(-1)
    flow.fill(0)
    let end=0,weight=0
    for(const j of frontage[i]){order[end++]=j;dist[j]=0}
    for(let k=0;k<end;k++){
      const u=order[k]
      flow[u]=positions[u]/(4+dist[u])
      weight+=flow[u]
      for(const v of streets[u])if(dist[v]<0){
        dist[v]=dist[u]+1
        order[end++]=v
      }
    }
    if(!weight)continue
    const t=s.tiles[i]
    const demand=catalog[t.id].homes*scale(t)*employment*workers*(1-Math.min(0.65,local[i].bus/100))/weight
    for(let k=end-1;k>=0;k--){
      const u=order[k]
      load[u]+=flow[u]*demand
      if(!dist[u])continue
      let branches=0
      for(const v of streets[u])if(dist[v]===dist[u]-1)branches++
      for(const v of streets[u])if(dist[v]===dist[u]-1)flow[v]+=flow[u]/branches
    }
  }
  let weight=0,total=0
  for(const i of queue){
    const value=load[i]*(s.policies.transit?0.75:1)
    const congestion=score(100*value/(value+295)+extra)
    local[i].traffic=congestion
    weight+=value
    total+=value*congestion
  }
  for(let i=0;i<n;i++)if(!road(s.tiles[i])&&frontage[i].length){
    let v=0
    for(const j of frontage[i])v+=local[j].traffic
    local[i].traffic=Math.round(v/frontage[i].length)
  }
  return score(total/(weight||1))
}

export function stats(s){
  const net=network(s),{connected}=net
  const counts=zeroes(),capacity=zeroes(),homesAt=[]
  const local=Array.from({length:s.tiles.length},()=>({
    pollution:0,traffic:0,safety:0,land:0,service:0,
    health:0,edu:0,fire:0,police:0,bus:0,green:0,retail:0,civic:0
  }))
  const effects={}
  for(const e of s.effects)for(const [k,v] of Object.entries(e)){
    if(typeof v==='number'&&k!=='months')effects[k]=(effects[k]||0)+v
  }
  const policy=s.policies
  const utility={power:0,powerUse:0,water:0,waterUse:0,waste:0,wasteUse:0}
  const occupiedUse={power:0,water:0,waste:0}
  let homes=0,jobs=0,upkeep=0,offline=0,retail=0
  for(let i=0;i<s.tiles.length;i++){
    const t=s.tiles[i]
    if(!t)continue
    const c=catalog[t.id],size=scale(t),rate=running(t)
    upkeep+=c.upkeep*rate
    if(!connected[i]){
      if(!road(t))offline++
      continue
    }
    counts[t.id]++
    capacity[t.id]+=size
    if(road(t))continue
    if(c.homes)homesAt.push(i)
    homes+=c.homes*size
    jobs+=c.jobs*size
    retail+=(c.retail||0)*size
    for(const key of ['power','water','waste']){
      if(c[key]>0)utility[key]+=c[key]*size
      if(c[key]<0){
        utility[key+'Use']-=c[key]*rate
        if(c.homes)occupiedUse[key]-=c[key]*rate
      }
    }
    const amenity=amenities[t.id]
    if(amenity){
      const [attr,r,v]=amenity
      spread(s.size,i,r+level(t)-1,(j,f)=>{local[j][attr]+=v*f*rate})
    }
    if(c.green)spread(s.size,i,5,(j,f)=>{local[j].green+=c.green*f*size})
    if(c.retail)spread(s.size,i,6,(j,f)=>{local[j].retail+=(30+c.retail/32)*f*size})
    if(c.emission)spread(s.size,i,7,(j,f)=>{local[j].pollution+=c.emission*f*rate})
  }
  jobs=Math.round(jobs)
  const occupancy=homes?clamp(s.pop/homes):0
  for(const k of ['power','water','waste']){
    utility[k+'Use']-=occupiedUse[k]*0.6*(1-occupancy)
    utility[k]*=clamp(1+(effects[k]||0)/100,0,2)
  }
  if(policy.saving){
    utility.powerUse*=0.82
    utility.waterUse*=0.85
  }
  if(policy.recycle)utility.wasteUse*=0.7
  for(const k in utility)utility[k]=Math.ceil(utility[k])
  const {power,powerUse,water,waterUse,waste,wasteUse}=utility
  const powerRate=ratio(power,powerUse),waterRate=ratio(water,waterUse),wasteRate=ratio(waste,wasteUse)
  const serviceRate=Math.min(powerRate,waterRate)
  const workforce=Math.round(s.pop*0.56)
  const employed=Math.min(workforce,Math.round(jobs*(0.45+0.55*serviceRate)))
  const employment=workforce?score(100*employed/workforce):0
  const participation=jobs?employed/jobs:0
  const traffic=commute(s,net,local,homesAt,employment/100,occupancy*0.56,effects.traffic||0)

  const healthCap=ratio(capacity.hospital*7350,s.pop)
  const educationCap=ratio(capacity.school*4000,s.pop)
  const safetyCap=ratio((capacity.fire+capacity.police)*3850,s.pop)
  let health=0,education=0,safety=0,pollution=0,amenity=0
  for(let i=0;i<local.length;i++){
    const a=local[i]
    const riverfront=[17,21].includes(Math.floor(i/s.size))
    const green=Math.min(100,a.green)
    a.pollution=score((a.pollution*(policy.clean?0.6:1)+7+(1-wasteRate)*80+(effects.pollution||0))-green*0.11-(policy.recycle?4:0))
    a.health=score(24+Math.min(70,a.health)*healthCap+green*0.1-a.pollution*0.22+(policy.health?16:0)+(effects.health||0))
    a.edu=score(22+Math.min(78,a.edu)*educationCap+(policy.talent?15:0)+(effects.education||0))
    a.safety=score(27+(Math.min(70,a.fire)+Math.min(70,a.police))*0.52*safetyCap+a.civic*0.35+(effects.safety||0))
    a.service=score((a.health+a.edu+a.safety+Math.min(100,a.retail)+green)/5)
    a.land=score(19+(connected[i]?12:0)+(riverfront?16:0)+a.service*0.56+green*0.24+a.civic-a.pollution*0.63-a.traffic*0.12)
    const t=s.tiles[i]
    if(!t||!connected[i]||!catalog[t.id].homes)continue
    const weight=catalog[t.id].homes*scale(t)/homes
    health+=a.health*weight
    education+=a.edu*weight
    safety+=a.safety*weight
    pollution+=a.pollution*weight
    amenity+=Math.min(100,a.green*0.68+a.retail*0.44)*weight
  }
  health=score(health)
  education=score(education)
  safety=score(safety)
  pollution=score(pollution)
  const tax=clamp(Math.round(s.tax),5,20)
  const quality=(health+education+safety+amenity)/4
  const employmentRate=workforce?employment:100
  const happy=homes?score(53+quality*0.47-traffic*0.16-pollution*0.18-(tax-10)*2.55
    -(100-employmentRate)*0.43-42*(1-serviceRate)-17*(1-wasteRate)+(policy.health?3:0)+(effects.happy||0)):50

  const demand={
    res:score(38+(occupancy-0.7)*125+(happy-60)*0.65+(jobs-workforce)/Math.max(100,workforce)*28-(1-serviceRate)*60),
    com:score(58+(s.pop-retail)*62/Math.max(600,s.pop)+(100-employmentRate)*0.55+(happy-65)*0.4),
    ind:score(56+(workforce-jobs)*68/Math.max(500,workforce)+(tax-10)*-1.5+(100-employmentRate)*0.4)
  }
  if(!homes){demand.res=100;demand.com=0;demand.ind=0}
  const tourism=Math.min(capacity.hotel*22,6+capacity.stadium*19+capacity.landmark*28)*ratio(s.pop,2200)
  const industry=capacity.factory*24+capacity.tech*33*education/75+capacity.office*11*education/75
  const commercial=Math.min(s.pop,retail)*0.008+tourism
  const taxBase=(s.pop*0.046+employed*0.102+(industry+commercial)*participation)
    *(0.64+serviceRate*0.36)*(1-traffic*0.0011)
  const taxIncome=Math.round(taxBase*(tax/10)*Math.max(0,1+(effects.revenue||0)/100))
  const grant=Math.round(48+94*clamp(1-s.pop/2600))
  const income=taxIncome+grant
  const policyCost=Object.keys(policies).reduce((total,id)=>total+(policy[id]?policies[id].cost:0),0)
  upkeep=Math.ceil(upkeep)
  const debtCost=effects.debt||0
  const expense=upkeep+policyCost+debtCost

  return {income,expense,net:income-expense,happy,traffic,pollution,health,education,safety,employment,homes,jobs,
    ...utility,offline,policyCost,upkeep,connected,local,demand,counts,employed,workforce,grant,taxIncome,debtCost}
}


const signed=n=>(n>0?'+':'')+n
const labels={
  happy:'满意度',debt:'每月偿付',traffic:'拥堵',pollution:'污染',health:'医疗',
  safety:'安全',education:'教育',power:'供电',water:'供水',waste:'处理能力',revenue:'税收',migration:'每月迁入'
}
function option(name,cash,months=0,changes={},disabled=''){
  const parts=[]
  if(cash)parts.push((cash>0?'获得 ':'支出 ')+Math.abs(cash).toLocaleString('zh-CN')+' 万元')
  const o={title:name,cash}
  if(months){
    const desc=Object.entries(changes).map(([key,v])=>{
      if(key==='debt')return '每月偿付 '+v+' 万元'
      const unit=['power','water','waste','revenue'].includes(key)?'%':key==='migration'?' 人':''
      return labels[key]+' '+signed(v)+unit
    }).join('、')
    parts.push(desc+'，持续 '+months+' 个月')
    o.effect={name,desc,months,...changes}
  }
  if(disabled)o.disabled=disabled
  o.desc=parts.join('。')||'维持现状，无额外费用'
  return o
}

// Definitions are turned into plain data before the player sees an event.
// Even an unresolved decision survives a save/load with identical consequences.
function eventFor(s,a){
  const c=a.counts
  const needs=id=>c[id]?'':'需有接入路网的'+catalog[id].name
  const risk=(a.water<a.waterUse||a.power<a.powerUse||a.waste<a.wasteUse)
  if(s.money<0&&s.mode!=='sandbox'){
    const aid=1800-s.money
    const loan=4600-s.money
    return {key:'debt',title:'财政赤字预警',desc:'本月资金已见底。省财政厅提出两种周转方式，建议同步检查税率、政策支出与空置设施。',
      options:[
        option('接受财政托管',aid,10,{happy:-5,revenue:-12}),
        option('发行两年市政债',loan,24,{debt:Math.ceil(loan*1.07/24)})
      ]}
  }
  const events=[]
  function add(key,title,desc,target,weight,...options){
    if(!weight)return
    const sites=[]
    for(let i=0;i<s.tiles.length;i++){
      const t=s.tiles[i]
      if(!t||!a.connected[i])continue
      if(typeof target==='function'?target(t,i):t.id===target)sites.push(i)
    }
    if(!sites.length)return
    events.push({key,title,desc,sites,weight,options})
  }
  const bank=(_,i)=>[17,21].includes(Math.floor(i/s.size))
  const zone=t=>!!catalog[t.id].homes
  const month=s.month%12+1
  const busy=t=>road(t)
  add('ferry','两岸通勤提案','江南社区提议开通早晚高峰接驳线。公交公司愿意提供车辆，但需要市政府承担运营补贴。',
    bank,c.bridge>=3?2:0,
    option('公交与轮渡联票',-205,6,{traffic:-12,happy:3},needs('bus')),
    option('短期试航',-80,4,{traffic:-6}),
    option('由客运商定价',65,4,{happy:-3,traffic:-3}))
  add('congestion','高峰车流回堵','早高峰的排队队尾已经延伸到邻近路口。交管部门希望尽快调整通行方案。',
    (t,i)=>busy(t)&&a.local[i].traffic>50,a.traffic>=45?4:0,
    option('全线协调信号灯',-230,7,{traffic:-16},needs('police')),
    option('开设公交专用道',-120,5,{traffic:-11},needs('bus')),
    option('错峰开放停车场',35,3,{traffic:-4,happy:-3}))
  add('fire','仓库失火','制造园区的原料库突发火情，工人已撤离。园区希望尽快控制损失，并安排后续复产。',
    'factory',a.safety<60?3:1,
    option('消防站协同救援',-95,4,{safety:7},needs('fire')),
    option('申请邻市支援',-245,3,{revenue:-3}),
    option('全园停产排查',0,5,{revenue:-12,pollution:-5}))
  add('smog','空气质量预警','清晨的逆温让工业区废气滞留。环保部门在周边社区测得多次超标。',
    t=>!!catalog[t.id].emission,a.pollution>=19?3:1,
    option('更换过滤设备',-280,9,{pollution:-14,health:4}),
    option('重污染企业限产',0,4,{pollution:-10,revenue:-6}),
    option('提供临时门诊',-65,3,{health:6},needs('hospital')))
  add('market','老街夜市','商会希望延长周末营业时间。摊主看好夜间客流，附近居民则担心噪声和停车问题。',
    'shop',2,
    option('开设步行夜市',-85,6,{revenue:8,traffic:4}),
    option('分散至社区公园',-60,5,{happy:5,revenue:3},needs('park')),
    option('保留日间市集',0))
  add('cup','区域足球联赛','联赛主办方正在物色决赛场地。体育场可以承办，酒店和交通部门需要提前准备。',
    'stadium',2,
    option('申办决赛周',-250,5,{revenue:15,happy:5,traffic:9},needs('hotel')),
    option('承办社区友谊赛',-75,4,{happy:5}),
    option('出租场地拍摄',110,3,{happy:-2}))
  add('school','新学期扩招','年轻家庭增多，学校希望开放新的课后活动。大学志愿者和企业都提出了合作意向。',
    'school',month===8||month===2?4:1,
    option('市立课后学堂',-205,9,{education:13,happy:3}),
    option('企业实践计划',-75,6,{education:8,revenue:2},needs('tech')),
    option('暂用共享教室',0,3,{education:-3}))
  add('ill','季节性流感','门诊接诊量连续一周增长。社区医生建议给老年公寓和学校增设临时诊室。',
    zone,a.health<65?3:1,
    option('医院派驻医疗队',-130,5,{health:13},needs('hospital')),
    option('采购流动诊室',-195,5,{health:8}),
    option('发放居家护理指南',0,4,{health:-9,happy:-3}))
  add('river','江水上涨','上游连续降雨，滨江步道已有部分积水。需要决定是否临时封闭沿江道路。',
    bank,month>=5&&month<=9?4:1,
    option('组织排涝抢修',-135,4,{safety:6},needs('fire')),
    option('封闭沿江低路段',0,4,{traffic:12,happy:-3}),
    option('铺设临时防护堤',-245,6,{safety:9,happy:3}))
  add('peak','用电高峰','电网调度中心报告高负荷运行。下一轮气温变化可能进一步推高用电需求。',
    t=>catalog[t.id].power>0,a.power<a.powerUse*1.15?6:month>=6&&month<=8?2:0,
    option('采购区域备用电力',-220,6,{power:32}),
    option('光伏储能调度',-110,6,{power:22},needs('solar')),
    option('工业错峰用电',0,4,{power:14,revenue:-5}))
  add('water','供水管网检修','管网巡检发现多处老化接口。工程队提出了几种更新方案，施工期间可能影响附近居民。',
    'water',a.water<a.waterUse*1.05?6:1,
    option('整体更换管网',-285,10,{water:30,happy:2}),
    option('分区保压维修',-105,5,{water:15}),
    option('分时供水',0,3,{water:-12,happy:-4}))
  add('trash','回收站接近满载','废品收购价上涨，回收公司愿意承包一部分分拣业务。工会希望保留市属岗位。',
    'recycle',a.waste<a.wasteUse*1.08?6:1,
    option('新建分拣线',-205,9,{waste:32,pollution:-5}),
    option('短期外包',95,4,{waste:12,happy:-4}),
    option('组织社区回收日',-35,4,{waste:8,happy:2}))
  add('tour','江景摄影季','摄影协会希望举办城市影展。滨水公园适合户外展览，本地旅馆愿提供住宿折扣。',
    'park',2,
    option('举办国际摄影周',-230,5,{revenue:13,migration:45},needs('hotel')),
    option('市民露天影展',-60,4,{happy:4}),
    option('接受品牌冠名',125,4,{pollution:3,traffic:4}))
  add('investment','创新企业选址','一家研发公司正在物色新总部。它愿意招收本地毕业生，也提出了税收优惠要求。',
    'tech',a.education>=75?3:1,
    option('签约产学合作',-235,8,{education:5,revenue:9,migration:45},needs('school')),
    option('提供租赁补贴',-65,5,{migration:75}),
    option('引入共享办公室',0,4,{revenue:3,traffic:5}))
  add('festival','滨江音乐节','独立乐团提议周末在江畔演出。组织方承诺设置接驳车，社区希望控制活动规模。',
    bank,2,
    option('开放主舞台',-175,5,{happy:7,revenue:6,traffic:8},needs('police')),
    option('小型不插电专场',-70,4,{happy:5}),
    option('授权线上直播',80))
  add('housing','青年租房计划','刚入职的青年员工希望在市区长期居住，几家企业愿与市政府分担住房补贴。',
    zone,s.pop>=a.homes*0.89?1:3,
    option('人才租住补贴',-185,6,{migration:95,happy:4}),
    option('企业协助安置',-65,5,{migration:45},needs('office')),
    option('引导跨区通勤',0,4,{traffic:7,revenue:3}))
  add('renovate','老社区改造','居民联名申请改造小区的电梯和无障碍坡道。施工期间需临时占用路边车位。',
    t=>t.id==='flat'||t.id==='high',2,
    option('一次完成改造',-210,8,{happy:8,traffic:3}),
    option('优先加装坡道',-65,5,{happy:3}),
    option('推迟至下一财年',0,4,{happy:-4}))
  add('patrol','夜间照明盲区','夜班职工反映回家路上有几段照明不足，商铺希望延长巡逻时段。',
    zone,a.safety<65?3:1,
    option('增排夜间巡逻班',-75,6,{safety:13},needs('police')),
    option('更换节能路灯',-155,8,{safety:9,happy:2}),
    option('志愿者结伴回家',0,4,{safety:4,happy:-2}))
  add('green','屋顶绿化倡议','建筑事务所提议改造市中心的屋顶，增加吸收雨水的绿化空间。',
    t=>t.id==='office'||t.id==='mall'||t.id==='high',2,
    option('补贴屋顶花园',-175,8,{happy:4,pollution:-6}),
    option('采用光伏屋面',-105,6,{power:12},needs('solar')),
    option('保留原有屋面',0))
  add('tourism','城市观景台','游客希望开放地标建筑的顶层平台。运营方提交了两种定价方案。',
    'landmark',1,
    option('免费开放市民日',-85,5,{happy:6}),
    option('预约收费参观',110,4,{revenue:3,traffic:4}),
    option('推出酒店联票',-65,5,{revenue:7,traffic:2},needs('hotel')))
  add('budget','省级专项拨款','新一批专项资金已下达。评审组允许把款项用于市民服务，或留作日后建设储备。',
    'hall',risk?3:1,
    option('补充建设资金',285),
    option('扩充公益服务',125,6,{education:7,health:7}),
    option('管网节能改造',70,8,{power:10,water:10,waste:10}))
  add('survey','市民开放日','市政厅准备举办季度座谈会。各部门都希望借这次机会向居民介绍新计划。',
    'hall',1,
    option('线上征集建议',-40,4,{happy:3}),
    option('公开招商说明会',0,3,{revenue:4,traffic:3}),
    option('社区规划工作坊',-75,5,{happy:4,migration:20}))
  if(!events.length)return null
  let choices=events.filter(e=>!s.recent.includes(e.key))
  if(!choices.length)choices=events
  let roll=random(s)*choices.reduce((sum,e)=>sum+e.weight,0)
  const pick=choices.find(e=>(roll-=e.weight)<0)||choices[0]
  const {key,title,desc,sites,options}=pick
  const index=sites[Math.floor(sites.length*random(s))]
  for(const o of options)if(o.cash<0&&-o.cash>s.money&&!o.disabled)o.disabled='资金不足'
  return {key,title,desc,index,options}
}

export function choose(s,optionIndex){
  const e=s.event,o=e?.options[optionIndex]
  if(!o||!Number.isInteger(optionIndex))return '请选择处置方案'
  if(o.disabled)return o.disabled
  if(o.cash<0&&s.money+o.cash<0)return '资金不足'
  s.money+=o.cash
  if(o.effect)s.effects.push({...o.effect})
  report(s,e.title+' · '+o.title+'。'+o.desc)
  s.recent.unshift(e.key)
  if(s.recent.length>6)s.recent.pop()
  if(e.key!=='debt')s.resolved++
  s.event=null
  s.nextEvent=s.month+3+Math.floor(random(s)*3)
  return ''
}

export function goals(s,a=stats(s)){
  const c=a.counts
  const steps=[]
  function add(key,title,desc,current,target,reward){
    const done=s.awarded.includes(key)
    steps.push({key,title,desc,progress:done?1:ratio(current,target),reward,done})
  }
  const growth=Math.max(0,a.homes-s.initial.homes)
  add('settle','沿街安家','新增 216 个接入路网的住宅名额',growth,216,280)
  add('green','推窗见绿','比开局多建 2 座联网公园',Math.max(0,c.park-s.initial.park),2,230)
  add('upgrade','旧城焕新','完成 3 次建筑升级',s.upgraded,3,300)
  add('books','收支有余','连续 6 个月保持财政盈余',s.streak,6,380)
  add('service','有备无患','安全达到 75，电力、供水、垃圾处理均充足',
    Math.min(a.safety/75,ratio(a.power,a.powerUse),ratio(a.water,a.waterUse),ratio(a.waste,a.wasteUse)),1,490)
  add('work','安居乐业','新增 600 个联网岗位，就业率达到 90%',
    Math.min(Math.max(0,a.jobs-s.initial.jobs)/600,a.employment/90),1,510)
  let south=0
  s.tiles.forEach((t,i)=>{
    if(t&&a.connected[i]&&Math.floor(i/s.size)>20)south+=catalog[t.id].homes*scale(t)
  })
  add('south','江南新城','南岸联网住宅可容纳 1,800 人',south,1800,690)
  add('events','市长热线','完成 5 次城市事件决策',s.resolved,5,560)
  add('climate','宜居行动','人口达到 5,000，污染不高于 15，拥堵不高于 40',
    Math.min(s.pop/5000,15/Math.max(1,a.pollution),40/Math.max(1,a.traffic)),1,740)
  add('skyline','万人之城','常住人口达到 10,000，满意度至少 70',
    Math.min(s.pop/10000,a.happy/70),1,1200)
  add('capital','滨江都会','人口 15,000，满意度至少 80，全城建筑接入路网',
    Math.min(s.pop/15000,a.happy/80,1/(1+a.offline)),1,2200)
  return steps
}

export function tick(s){
  if(s.event)return
  const a=stats(s)
  const migration=s.effects.reduce((sum,e)=>sum+(e.migration||0),0)
  const utility=Math.min(ratio(a.power,a.powerUse),ratio(a.water,a.waterUse),ratio(a.waste,a.wasteUse))
  const taxablePressure=Math.max(s.tax-13,0)
  const draw=(a.happy-48)*0.00065+(a.jobs>0&&a.jobs>=a.workforce?0.002:0)
    -(1-utility)*0.05-taxablePressure*0.0017
  const incoming=(s.policies.talent?30:0)+migration
  const planned=Math.round(draw*(s.pop+900)+(draw>=0?30:0)+incoming)
  const difference=Math.min(a.homes-s.pop,planned)
  s.pop=clamp(s.pop+difference,0,a.homes)
  s.money+=a.net
  s.streak=a.net>0?s.streak+1:0
  s.month++
  s.effects=s.effects.filter(e=>--e.months>0)
  const updated=stats(s)
  const milestones=goals(s,updated)
  for(const g of milestones){
    if(g.done||g.progress<1)continue
    s.money+=g.reward
    s.awarded.push(g.key)
    report(s,'达成「'+g.title+'」，获拨款 '+g.reward+' 万元。')
    if(s.awarded.length===milestones.length)report(s,'全部规划目标达成！市民授予你荣誉市长称号，城市仍可继续发展。')
  }
  if(s.month>=s.nextEvent||(s.money<0&&s.mode!=='sandbox')){
    s.event=eventFor(s,updated)
    if(s.event)report(s,'待决策 · '+s.event.title)
  }
  s.history.push({pop:s.pop,net:updated.net,happy:updated.happy,money:s.money})
  if(s.history.length>48)s.history.shift()
}
