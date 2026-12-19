import {feed,unleash} from './pets.js'
import {geography, randomSeed, has, skills} from './progression.js'
import {guardian, strike, counter, rank, world, STAR_RETURN} from './adventure.js'
import {RESCUE,RESCUE_BONUS,shelterSites,possibleSites,rescueWave} from './rescue.js'
export const N=8, LEN=N*N, ENERGY=80
export const MODES={
  swap:{name:'经典三消',hint:'交换相邻团子，横竖连成 3 个就能消除'},
  group:{name:'点点消',hint:'点击上下左右相连的 2 个或更多同色团子'},
  link:{name:'连线消',hint:'划过 3 个同色团子，可斜连。绕成圈就能消除同色！'},
  rush:{name:'限时挑战',hint:'60 秒内交换三消，冲刺目标分数！动画期间暂停计时'}
}
export const names=['粉兔','小鸡','蓝熊','青蛙','橘猫','小鸮','薄冰','解救动物']
export const arts=['bunny','chick','bear','frog','kitty','owl']
export const kinds={h:'横向火箭',v:'纵向火箭',burst:'爆米花',rainbow:'彩虹球'}
export const x=i=>i%N, y=i=>Math.floor(i/N)
export const valid=i=>Number.isInteger(i)&&i>=0&&i<LEN
export const near=(a,b,diag=false)=>valid(a)&&valid(b)&&a!==b&&(diag?Math.max:((u,v)=>u+v))(Math.abs(x(a)-x(b)),Math.abs(y(a)-y(b)))===1
export const around=(i,diag=false)=>[1,N,-1,-N,N+1,N-1,1-N,-N-1].slice(0,diag?8:4).map(n=>i+n).filter(j=>near(i,j,diag))
const range=n=>Array.from({length:n},(_,i)=>i)
const all=range(LEN)
const byColor=(cells,k)=>all.filter(i=>cells[i].k===k)
const exchange=(cells,i,j)=>{[cells[i],cells[j]]=[cells[j],cells[i]]}
const mixed=a=>{
  a=a.slice()
  for(let i=a.length-1;i>0;i--)exchange(a,i,Math.floor(Math.random()*(i+1)))
  return a
}
export function cluster(cells,start){
  if(cells[start].lock||cells[start].gap)return []
  const found=new Set([start])
  for(const i of found)for(const j of around(i))if(!cells[j].lock&&cells[j].k===cells[start].k)found.add(j)
  return [...found]
}
// Join cross-shaped runs so each connected match awards a single special.
export function matches(cells,prefer=[]){
  const groups=[]
  for(const d of [1,N])for(let row=0;row<N;row++){
    const first=d===1?N*row:row
    for(let a=0,b;a<N;a=b){
      b=a+1
      if(cells[first+a*d].lock)continue
      while(b<N&&!cells[first+b*d].lock&&cells[first+b*d].k===cells[first+a*d].k)b++
      if(b-a<3)continue
      const line=range(b-a).map(z=>first+(a+z)*d)
      let g={hit:line,fx:b-a>=5?'rainbow':b-a===4?(d===1?'h':'v'):'',at:line[Math.floor(line.length/2)]}
      for(let t=groups.length-1;t>=0;t--){
        const old=groups[t],cross=line.find(i=>old.hit.includes(i))
        if(cross===undefined)continue
        g.hit=[...new Set([...g.hit,...old.hit])]
        g.fx=(g.fx==='rainbow'||old.fx==='rainbow')?'rainbow':'burst'
        g.at=cross
        groups.splice(t,1)
      }
      groups.push(g)
    }
  }
  for(const g of groups){
    const free=i=>g.hit.includes(i)&&!cells[i].fx
    g.at=prefer.find(free)??(free(g.at)?g.at:g.hit.find(free))
    if(g.at===undefined)g.fx=''
  }
  return groups
}
export class Game{
  constructor(mode='swap',level=1,saved=null,seed=randomSeed(),points=0,ranks={}){
    Object.assign(this,{holes:[],region:0,mapName:'铃兰草坡',talent:0,used:[],ranks:{},boss:null,rescued:0})
    if(saved){
      Object.assign(this,saved)
      // Let a pre-update game already in progress keep its original objective.
      if(!('boss' in saved)&&!this.started)this.setupBoss()
      if(!('rescued' in saved)&&!this.started)this.setupRescue()
      return
    }
    Object.assign(this,geography(mode,level,seed),{score:0,hammer:2,shuffle:2,power:ENERGY,turn:0,serial:0,bestCombo:0})
    this.setupBoss()
    this.deal(true)
    this.setupRescue()
    this.equip(points,ranks)
  }
  setupBoss(){
    this.mapName=world(this.level).regions?.[this.region]??this.mapName
    this.boss=guardian(this.mode,this.level)
    if(this.boss){this.goals=[];this.frost=[]}
  }
  setupRescue(){
    if(this.boss||this.frost.length)return
    const sites=shelterSites(this,around)
    for(const {i,...lock} of sites)this.cells[i].lock=lock
    if(this.mode!=='rush'&&sites.length)this.goals[2]={k:RESCUE,need:sites.length,left:sites.length}
    if(!this.hint())this.remix()
  }
  get open(){return all.filter(i=>!this.holes.includes(i))}
  trapAnimals(kind,{count,layers,limit}){
    const targets=[]
    const room=limit-this.cells.filter(t=>t.lock).length
    for(const i of mixed(possibleSites(this,around))){
      if(targets.length>=Math.min(room,count))break
      if(around(i).some(j=>this.cells[j].lock))continue
      const tile=this.cells[i]
      tile.lock={kind,left:layers,max:layers}
      // Preserve a legal move even if the cast lands on a critical tile.
      if(this.hint())targets.push(i)
      else delete tile.lock
    }
    return targets
  }
  markStars(count){
    // Refresh the previous curse rather than stacking marks indefinitely.
    for(const t of this.cells)if(t.hex)delete t.hex
    const eligible=this.open.filter(i=>!this.cells[i].lock&&!this.cells[i].fx)
    const targets=mixed(eligible).slice(0,count)
    for(const i of targets)this.cells[i].hex=true
    return targets
  }
  lv(id){return has(this.talent,id)?rank(this.ranks,id):0}
  get capacity(){return this.lv('bloom')?70-this.lv('bloom')*10:ENERGY}
  get started(){return this.turn>0||this.shuffle<2||this.steps===null&&this.seconds<60+this.budBonus()}
  budBonus(){return !this.lv('bud')?0:this.steps===null?4+4*this.lv('bud'):1+2*this.lv('bud')}
  equip(points,ranks=this.ranks){
    const bonus=this.budBonus(),rockets=this.lv('twins'),fresh=!this.started
    this.talent=Math.max(points,this.talent)
    this.ranks={...ranks}
    if(!this.over){
      if(this.steps===null)this.seconds+=this.budBonus()-bonus
      else this.steps+=this.budBonus()-bonus
    }
    if(fresh&&this.lv('twins')>rockets){
      const slots=mixed(this.open.filter(i=>!this.cells[i].fx&&!this.cells[i].lock))
      for(let i=rockets?rockets+1:0;i<=this.lv('twins')&&slots.length;i++)this.cells[slots.pop()].fx=i%2?'v':'h'
    }
    this.power=Math.min(this.power,this.capacity)
  }
  ready(id){return skills.some(s=>s.id===id&&s.active&&this.talent>=s.at)&&!this.used.includes(id)&&!this.over}
  get classic(){return this.mode==='swap'||this.mode==='rush'}
  get won(){return this.boss?this.boss.hp===0:this.mode==='rush'?this.score>=this.threshold:this.goals.every(g=>!g.left)}
  get over(){return this.won||this.steps===0||this.seconds<=0}
  get stars(){return Math.max(this.won?1:0,[.5,.78,1].filter(f=>this.score>=f*this.threshold).length)}
  piece(k=this.colors[Math.floor(Math.random()*this.colors.length)],fx=''){return {id:++this.serial,k,fx}}
  deal(opening=false,pinned=[]){
    do{
      this.cells=[]
      for(let i=0;i<LEN;i++){
        if(pinned[i]?.lock){this.cells.push(pinned[i]);continue}
        if(this.holes.includes(i)){
          this.cells.push({id:'gap'+i,k:-i-1,fx:'',gap:true})
          continue
        }
        let tile
        do{tile=this.piece()}while(this.classic&&[1,N].some(d=>(d===1?x(i):y(i))>1&&
          this.cells[i-d].k===tile.k&&this.cells[i-d*2].k===tile.k))
        this.cells.push(tile)
      }
    }while((opening&&!this.boss&&this.mode!=='rush'&&!this.goals.some(t=>
      t.k<6&&t.need-byColor(this.cells,t.k).length>=6))||!this.hint())
  }
  remix(){
    const original=this.cells,slots=this.open.filter(i=>!original[i].lock)
    for(let t=0;t<100;t++){
      const order=mixed(slots)
      this.cells=original.slice()
      slots.forEach((i,j)=>this.cells[i]=original[order[j]])
      if((!this.classic||!matches(this.cells).length)&&this.hint())return
    }
    // Highly skewed boards sometimes cannot be permuted without a match.
    this.deal(false,original)
    const free=mixed(slots)
    for(const tile of original)if(tile.fx)this.cells[free.pop()].fx=tile.fx
    const marked=original.filter(t=>t.hex).length
    if(marked)this.markStars(marked)
  }
  hint(){
    const c=this.cells
    const bonus=all.find(i=>c[i].fx&&!c[i].lock)
    if(bonus!==undefined)return [bonus]
    let best=[]
    if(this.mode==='link'){
      for(const i of all){
        if(c[i].lock||c[i].gap)continue
        const adj=around(i,true).filter(j=>!c[j].lock&&c[i].k===c[j].k)
        if(adj.length>=2)return [adj[0],i,adj[1]]
      }
    }else if(this.mode==='group'){
      for(const i of all){
        const group=cluster(c,i)
        if(group.length>=2&&group.length>best.length)best=group
      }
    }else{
      let size=0
      for(const a of all)for(const b of [a+1,a+N]){
        if(!near(a,b)||c[a].gap||c[b].gap||c[a].lock||c[b].lock||c[a].k===c[b].k)continue
        exchange(c,a,b)
        const m=matches(c)
        exchange(c,a,b)
        const weight=m.reduce((sum,g)=>sum+g.hit.length+(g.fx?3:0),0)
        if(weight>size){best=[a,b];size=weight}
      }
    }
    return best.length?best:null
  }
  // Two swapped specials combine at the landing spot, then chain normally.
  mix(a,b){
    const first=this.cells[b].fx,second=this.cells[a].fx
    if(!first||!second)return [a,b]
    if(first==='rainbow'&&second==='rainbow')return all
    if(first==='rainbow'||second==='rainbow'){
      const seed=this.cells[first==='rainbow'?a:b]
      for(const t of this.cells)if(t.k===seed.k&&!t.fx&&!t.lock)t.fx=seed.fx
      return [a,b]
    }
    const doubleBurst=first==='burst'&&second==='burst'
    const radius=first==='burst'||second==='burst'?1:0
    return all.filter(i=>{
      const dx=Math.abs(x(b)-x(i)),dy=Math.abs(y(b)-y(i))
      return doubleBurst?Math.max(dx,dy)<=2:Math.min(dx,dy)<=radius
    })
  }
  // Expand chained blasts once per tile, including other bonuses in range.
  expand(groups,rainbowColors){
    const c=this.cells,hit=new Set(groups.flatMap(g=>g.hit)),triggers=[]
    for(const i of hit){
      const {fx,k}=c[i]
      if(!fx||c[i].lock)continue
      triggers.push({i,fx})
      let extra
      if(fx==='rainbow')extra=byColor(c,rainbowColors[i]??k)
      if(fx==='burst')extra=around(i,true)
      if(fx==='h')extra=all.filter(j=>y(i)===y(j))
      if(fx==='v')extra=all.filter(j=>x(i)===x(j))
      extra.forEach(j=>hit.add(j))
    }
    const bonuses=groups.filter(g=>g.fx).map(g=>({i:g.at,fx:g.fx}))
    return {hit:[...hit].filter(i=>!c[i].gap),triggers,bonuses}
  }
  drop(hit,bonuses){
    const c=this.cells
    for(const i of hit){
      const old=c[i]
      const special=bonuses.find(b=>b.i===i)
      c[i]=special?this.piece(old.k,special.fx):null
    }
    for(let col=0;col<N;col++){
      const slots=range(N).map(j=>j*N+col).filter(i=>!c[i]?.gap&&!c[i]?.lock)
      const keep=slots.map(i=>c[i]).filter(Boolean)
      const count=slots.length-keep.length
      slots.forEach((i,j)=>c[i]=j<count?this.piece():keep[j-count])
    }
  }
  awardSteps(){
    if(this.won&&this.steps!==null){
      this.reward=this.steps*20
      this.score+=this.reward
    }
  }
  // The renderer consumes these phases in order. Invalid moves never spend a turn.
  *act(action,path=[],pets=null){
    if(this.over)return
    // Pet ids are independent of cell indices, locks and holes.
    if(action==='ultimate'){
      const phase=unleash(this,pets,path)
      if(!phase)return
      this.turn++
      this.score+=phase.damage*10
      this.awardSteps()
      yield phase
      return
    }
    if(!path.every(i=>valid(i)&&!this.cells[i].gap))return
    if(!['hammer','cross','potion'].includes(action)&&path.some(i=>this.cells[i].lock))return
    const [a,b]=path,c=this.cells,rainbowColors={}
    let groups=[],useStep=true
    switch(action){
      case 'shuffle':
        if(!this.shuffle)return
        this.shuffle--;this.remix()
        yield {type:'remix',auto:false};return
      case 'power':
        if(this.power<this.capacity)return
        this.power=0;useStep=false;groups=[{hit:this.open}];break
      case 'clock':
        if(!this.ready(action))return
        this.used.push(action);this.turn++
        if(this.steps===null)this.seconds+=10+5*this.lv('clock')
        else this.steps+=3+2*this.lv('clock')
        yield {type:'time'};return
      case 'cross':
      case 'potion':
        if(!valid(a)||!this.ready(action))return
        this.used.push(action);useStep=false
        if(action==='cross'){
          const lv=this.lv('cross')
          groups=[{hit:this.open.filter(i=>{
            const dx=Math.abs(x(i)-x(a)),dy=Math.abs(y(i)-y(a))
            return Math.min(dx,dy)<(lv===3?2:1)||(lv>=2&&dx===dy)
          })}]
        }else{
          const other=this.colors.filter(k=>k!==c[a].k).sort((m,n)=>byColor(c,n).length-byColor(c,m).length)
          const colors=[c[a].k,...other.slice(0,this.lv('potion')-1)]
          groups=[{hit:this.open.filter(i=>colors.includes(c[i].k))}]
        }
        break
      case 'hammer':
        if(!valid(a)||!this.hammer)return
        this.hammer--;useStep=false;groups=[{hit:[a,...around(a,true)]}];break
      case 'bonus':
        if(!c[a]?.fx)return
        groups=[{hit:[a]}];break
      case 'swap':
        if(!this.classic||!near(a,b))return
        exchange(c,a,b)
        yield {type:'swap',a,b}
        if(c[a].fx||c[b].fx){
          rainbowColors[a]=c[b].k;rainbowColors[b]=c[a].k
          groups=[{hit:this.mix(a,b)}]
        }else groups=matches(c,[b,a])
        if(!groups.length){
          exchange(c,a,b)
          yield {type:'undo',a,b}
          return
        }
        break
      case 'link':
      case 'group':{
        if(this.mode!==action||!c[a])return
        const link=action==='link',loop=link&&path.length>=5&&path.at(-1)===a
        const run=link?(loop?path.slice(0,-1):path):cluster(c,a)
        if(run.length<(link?3:2)||new Set(run).size!==run.length||
          (link&&path.some((j,l)=>c[j].k!==c[a].k||(l&&!near(path[l-1],j,true)))))return
        const n=run.length+(link?0:-2)
        const at=(link?run.slice().reverse():run).find(i=>!c[i].fx)
        const fx=at===undefined||loop?'':n>=7?'rainbow':n>=5?'burst':n>=4?(this.turn%2?'v':'h'):''
        groups=[{hit:loop?byColor(c,c[a].k):run,at,fx}]
        break
      }
      default:return
    }
    this.turn++
    if(useStep&&this.steps!==null)this.steps--
    let combo=0,blocked=false
    while(groups.length){
      combo++
      const blast=this.expand(groups,combo===1?rainbowColors:{})
      Object.assign(blast,rescueWave(c,blast.hit,around))
      const {cleared:hit,freed,bonuses}=blast
      if(pets)blast.charged=feed(pets,c,hit)
      this.rescued+=freed.length
      const weakCount=this.boss?hit.filter(i=>c[i].k===this.boss.weak).length:0
      if(weakCount)blocked=true
      blast.damage=strike(this.boss,hit.length,weakCount,combo,action==='power'&&combo===1)
      const points=hit.length*10*Math.min(6,combo)+bonuses.length*40+freed.length*RESCUE_BONUS
      this.score+=points
      this.bestCombo=Math.max(this.bestCombo,combo)
      const frozen=hit.filter(i=>this.frost.includes(i))
      for(const i of frozen)this.frost.splice(this.frost.indexOf(i),1)
      for(const g of this.goals){
        const n=g.k===RESCUE?freed.length:g.k===6?frozen.length:hit.filter(i=>c[i].k===g.k).length
        g.left=Math.max(0,g.left-n)
      }
      blast.starsReleased=hit.filter(i=>c[i].hex)
      const charge=action==='power'&&combo===1?0:hit.length
      this.power=Math.min(this.capacity,this.power+charge+blast.starsReleased.length*STAR_RETURN)
      yield {type:'clear',...blast,points,combo,action:combo===1?action:'chain',at:a}
      this.drop(hit,bonuses)
      yield {type:'drop',combo}
      groups=this.classic?matches(c):[]
    }
    const response=useStep&&counter(this,blocked)
    if(response)yield response
    this.awardSteps()
    if(!this.over&&!this.hint()){
      this.remix();yield {type:'remix',auto:true}
    }
  }
}
