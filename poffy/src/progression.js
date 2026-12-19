// A stable, local seed keeps the preview, retry and resume layouts in agreement.
export const skills=[
  {id:'bud',name:'新芽祝福',at:1000,desc:'开局多 3 步，限时挑战多 8 秒'},
  {id:'cross',name:'十字星光',at:3000,active:true,desc:'选一个团子，清除整行和整列'},
  {id:'bloom',name:'闪电花',at:6500,desc:'一键消除只需 60 个团子充能'},
  {id:'potion',name:'彩虹药水',at:12000,active:true,desc:'选一个团子，消除全场同色团子'},
  {id:'twins',name:'双子火箭',at:20000,desc:'开局随机获得横、竖火箭各一枚'},
  {id:'clock',name:'时光沙漏',at:32000,active:true,desc:'加 5 步，限时挑战加 15 秒'}
]
export const has=(points,id)=>skills.some(s=>s.id===id&&points>=s.at)
export const randomSeed=()=>Math.floor(Math.random()*4294967296)
export const frontier=(records={})=>{
  let n=1
  for(const [id,r] of Object.entries(records))if(r.stars>0&&Number.isSafeInteger(+id))n=Math.max(n,+id+1)
  return n
}
export function migrate(progress,runs){
  let total=0
  for(const records of Object.values(progress))for(const r of Object.values(records))total+=r.best||0
  for(const g of Object.values(runs))total+=g.score||0
  return {seed:randomSeed(),total}
}
export function randomStream(seed,mode,level){
  let n=(seed+Math.imul(level,103973)+Math.imul(Math.floor(level/4294967296),3739)+mode.charCodeAt(0)*24943+mode.charCodeAt(1)*613)>>>0
  return ()=>{
    n=(n+0x6D2B79F5)>>>0
    let t=Math.imul(n^(n>>>15),n|1)
    t^=t+Math.imul(t^(t>>>7),t|61)
    return ((t^(t>>>14))>>>0)/4294967296
  }
}
// Each board has a different arrangement of gaps. Preserve connectivity and
// two complete central rows and columns, even on the hardest maps.
export function geography(mode,level,seed){
  const rnd=randomStream(seed,mode,level)
  const choose=a=>a[Math.floor(rnd()*a.length)]
  const pick=a=>a.splice(Math.floor(rnd()*a.length),1)[0]
  const all=Array.from({length:64},(_,i)=>i)
  const candidates=all.filter(i=>![3,4].includes(i%8)&&![3,4].includes(i>>3))
  const holes=[]
  const free=i=>!holes.includes(i)
  function connected(){
    const todo=new Set([27])
    for(const i of todo)for(const j of [i-1,i+1,i-8,i+8])
      if(j>=0&&j<64&&Math.abs(i%8-j%8)<2&&free(j))todo.add(j)
    return todo.size===64-holes.length
  }
  const symmetry=Math.floor(rnd()*3)
  const count=2*(1+Math.floor(rnd()*Math.min(5,2+Math.floor(level/4))))
  while(candidates.length&&holes.length<count){
    const a=pick(candidates)
    const b=symmetry===0?63-a:symmetry===1?a^7:a^56
    if(!free(a)||!free(b))continue
    holes.push(a,b)
    if(!connected())holes.splice(-2)
  }
  const region=(Math.floor(rnd()*4)+level)%5
  const zones=['铃兰草坡','蜜桃花谷','蓝莓溪流','琥珀山丘','月光花园']
  const mapName=zones[region]
  const k=Math.min(16,level-1)+(level>17?(level%5)-2:0)
  const rush=mode==='rush',group=mode==='group',link=mode==='link'
  const need=(group?14:link?15:18)+Math.floor(k*.6)-Math.floor(holes.length/6)
  const pool=[0,1,2,3,4,5]
  const goals=[0,1,2].map(i=>({k:pick(pool),need:need-(i===2?2:0)+choose([0,0,1])}))
  const frost=[]
  if(!rush&&(level%3===0||level>6&&rnd()<.23)){
    const available=all.filter(free)
    const n=6+Math.floor(k*.43)+Math.floor(rnd()*4)
    for(let j=0;j<n;j++){
      const i=pick(available)
      frost.push(i)
      if(level>=9&&j<1+Math.floor(k/5))frost.push(i)
    }
    goals[2]={k:6,need:frost.length}
  }
  return {mode,level,seed,region,mapName,holes,colors:[0,1,2,3,4,5],goals:rush?[]:goals.map(t=>({...t,left:t.need})),frost,
    steps:rush?null:(group?32:link?27:25)+Math.floor(k/4),seconds:60,
    threshold:rush?2400+k*120+Math.floor(rnd()*4)*50:(group?1550:2000)+k*65}
}
