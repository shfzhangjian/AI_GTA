import {has,skills} from './progression.js'

export const worlds=[
  {name:'微光森林',sky:'forest',art:'stump',boss:'蘑菇树灵',spell:'森灵缠绕',weak:3},
  {name:'糖霜雪山',sky:'snow',art:'yeti',boss:'雪球大王',spell:'极寒吐息',weak:4,
    regions:['雪松小径','糖霜木屋','冰晶湖畔','缆车山谷','白熊雪峰']},
  {name:'棉花云端',sky:'clouds',art:'drake',boss:'旋风小龙',spell:'飓风囚笼',weak:1,
    regions:['浮岛草地','棉糖云朵','彩虹瀑布','风铃小镇','晚霞花圃']},
  {name:'星月银河',sky:'cosmos',art:'wizard',boss:'星夜魔鸮',spell:'星蚀虹吸',weak:2,
    regions:['新月港湾','桃星轨道','流星河谷','金色星环','星尘花园']}
]
export const chapter=level=>Math.floor((level-1)/10)
export const world=level=>worlds[chapter(level)%worlds.length]
export const bossLevel=level=>level%10===0
export function guardian(mode,level){
  if(!bossLevel(level))return null
  const n=chapter(level)
  const growth=n<=12?n*6:72+Math.floor(15*Math.log2(1+(n-12)/10))
  // Swap and rush also deal damage through automatic cascades.
  const hp=({swap:210,link:145,group:130,rush:215})[mode]+
    Math.round(growth*(mode==='swap'||mode==='rush'?1.65:1))
  return {max:hp,hp,weak:world(level).weak,count:level>40?3:4,shield:0}
}
export function strike(boss,count,weakCount,combo,full){
  if(!boss||!boss.hp)return 0
  const raw=count+weakCount*2+Math.min(10,2*(combo-1))
  const damage=full?Math.min(raw,Math.floor(boss.max/4)):raw
  const absorbed=Math.min(boss.shield,damage)
  boss.shield-=absorbed
  const dealt=Math.min(boss.hp,damage-absorbed)
  boss.hp-=dealt
  return dealt
}
export const STAR_RETURN=4
// Recalculate the interval after each cast, so crossing half health cannot skip a warning.
export function spellStats(game){
  const scene=world(game.level)
  const round=Math.floor(chapter(game.level)/worlds.length)+1
  const rage=game.boss.hp*2<=game.boss.max
  const tier=Math.min(4,round-1)
  const interval=round>=3&&rage?2:round>1||rage?3:4
  const count=Math.min(4,2+Math.floor((tier+1)/2)+Number(rage))
  const layers=round>=3||round===2&&rage?3:2
  const shield=12+tier*2
  const cost=game.steps===null?3+Math.min(2,tier):1
  const drain=12+3*tier
  const marks=count+1
  const limit=Math.min(10,6+tier)
  const details={
    stump:'召唤 '+count+' 条 '+layers+' 层藤蔓，获得 '+shield+' 点护盾。消除周围八格的团子可解开藤锁。',
    yeti:'用 '+layers+' 层冰封冻住 '+count+' 只动物，扣除 '+cost+(game.steps===null?' 秒':' 步')+'。消除冰块上下左右的团子可破冰。',
    drake:'卷乱棋盘，用 '+layers+' 层风泡困住 '+(count+1)+' 只动物。在风泡所在的行或列消除，就能破一层。',
    wizard:'吸走最多 '+drain+' 点能量，给 '+marks+' 只动物施加星咒。它们仍可移动，每消除一只额外回充 '+STAR_RETURN+' 点。'
  }
  return {art:scene.art,spell:scene.spell,round,rage,interval,layers,shield,cost,drain,limit,
    count:scene.art==='wizard'?marks:scene.art==='drake'?count+1:count,details:details[scene.art]}
}
// Only moves that normally spend a step advance the guardian's attack clock.
export function counter(game,blocked){
  const b=game.boss
  if(!b||game.over||--b.count>0)return
  const stats=spellStats(game)
  const {art,interval,layers,count,shield,cost,drain}=stats
  b.count=interval
  b.weak=(b.weak+1+Math.floor(Math.random()*5))%6
  const event={type:'counter',...stats,targets:[],blocked:!!blocked}
  if(blocked)return {...event,message:'命中弱点，施法被打断！'}
  if(b.ward){
    const ward=b.wardName||'星月守护'
    b.ward=b.ward===2
    if(!b.ward)delete b.wardName
    return {...event,blocked:true,ward:true,wardName:ward,message:ward+'抵挡了攻击！'}
  }
  if(art==='wizard'){
    const lost=Math.min(game.power,drain)
    game.power-=lost
    event.targets=game.markStars(count)
    event.message='能量 −'+lost+' · 星咒 × '+event.targets.length
    return event
  }
  if(art==='drake'){
    game.remix()
    event.remix=true
  }
  const kind={stump:'vine',yeti:'ice',drake:'bubble'}[art]
  const sites=game.trapAnimals(kind,stats)
  event.targets=sites
  const affected=sites.length?({vine:'藤锁',ice:'冰封',bubble:'风泡'})[kind]+' × '+sites.length+' · '+layers+' 层':'障碍已达上限'
  switch(art){
    case 'stump':
      b.shield=shield
      event.message=affected+' · 护盾 '+shield
      break
    case 'yeti':
      if(game.steps===null)game.seconds=Math.max(0,game.seconds-cost)
      else game.steps=Math.max(0,game.steps-cost)
      event.message=affected+' · −'+cost+(game.steps===null?' 秒':' 步')
      break
    case 'drake':event.message='洗牌 · '+affected;break
  }
  return event
}

export function initAdventure(profile){
  profile.gems??=0
  if(!Number.isSafeInteger(profile.crystals)||profile.crystals<0)profile.crystals=0
  profile.ranks??={}
  profile.stock??={hammer:0,shuffle:0}
  profile.chests??=[]
  // A pending guardian chest from an old save also guarantees one crystal.
  for(const box of profile.chests)if(box.big&&box.crystals!==2)box.crystals=1
  profile.seq??=0
  return profile
}
export const rank=(ranks,id)=>ranks?.[id]||1
export const price=lv=>[0,6,12][lv]
export function upgrade(profile,id){
  const lv=rank(profile.ranks,id),cost=price(lv)
  if(!has(profile.total,id)||!cost||profile.gems<cost)return false
  profile.gems-=cost
  profile.ranks[id]=lv+1
  return true
}
export function describe(id,lv){
  return ({
    bud:'多 '+(1+lv*2)+' 步，限时多 '+(4+4*lv)+' 秒',
    cross:['清除选中团子的整行和整列','清除十字和两条对角线','清除三行三列和对角线'][lv-1],
    bloom:'清屏充能只需 '+(70-lv*10)+' 个团子',
    potion:['消除所选颜色','消除所选色和另 1 种颜色','消除所选色和另 2 种颜色'][lv-1],
    twins:'开局获得 '+(1+lv)+' 枚火箭',
    clock:'加 '+(3+2*lv)+' 步，限时加 '+(10+5*lv)+' 秒'
  })[id]
}
export const prizes={hammer:'魔法锤',shuffle:'洗牌',total:'累计积分',gems:'额外星钻'}
// Generate the loot once at the end of the round. Pending boxes survive reloads.
export function treasure(profile,game,rnd=Math.random){
  if(!game.won||game.chestId)return
  const big=!!game.boss
  const key=Object.keys(prizes)[Math.floor(rnd()*4)]
  const amount=key==='total'?(3+Math.floor(rnd()*5))*100:key==='gems'?2+Math.floor(rnd()*3):1
  const chest={id:++profile.seq,level:game.level,mode:game.mode,big,
    gems:big?12+Math.floor(rnd()*7):2+Math.floor(rnd()*3),key,amount:amount*(big?3:1)}
  if(big)chest.crystals=rnd()<.25?2:1
  game.chestId=chest.id
  profile.chests.push(chest)
  return chest
}
export function claim(profile,id){
  const index=profile.chests.findIndex(c=>c.id===id)
  if(index<0)return null
  const [prize]=profile.chests.splice(index,1)
  const before=profile.total
  if(prize.big)profile.crystals+=prize.crystals
  profile.gems+=prize.gems
  if(prize.key==='total'||prize.key==='gems')profile[prize.key]+=prize.amount
  else profile.stock[prize.key]+=prize.amount
  return {...prize,newSkills:skills.filter(s=>before<s.at&&profile.total>=s.at)}
}
