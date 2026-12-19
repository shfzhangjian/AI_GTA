// Slot 0 is the original form. The two branches have independent permanent unlocks.
export const paths=['初始','日耀','月辉']
export const EVOLVE_LEVEL=3
export const forms=[
  [null,
    {species:'花冠兔',name:'繁花彗雨',damage:21,steps:2,time:5,energy:10},
    {species:'月桂兔',name:'银月祈愿',damage:18,steps:4,time:10}],
  [null,
    {species:'焰羽鸡',name:'焰翼神雷',damage:23,breaks:true,shatter:8},
    {species:'雷云鸡',name:'苍雷封印',damage:19,breaks:true,delay:2}],
  [null,
    {species:'晶冠熊',name:'晶山震击',damage:24,delay:2,shatter:7},
    {species:'极光熊',name:'极光冰川',damage:18,delay:4}],
  [null,
    {species:'红莲蛙',name:'红莲怒潮',damage:22,energy:20,steps:1,time:3},
    {species:'灵泉蛙',name:'月露甘霖',damage:18,energy:30,feed:2}],
  [null,
    {species:'炎阳猫',name:'烈阳焚爪',damage:24,finish:16},
    {species:'夜行猫',name:'幻月突袭',damage:20,finish:10,breaks:true}],
  [null,
    {species:'日冕鸮',name:'日轮圣裁',damage:23,wards:1,energy:12},
    {species:'星夜鸮',name:'月蚀结界',damage:18,wards:2}]
]
export function restoreEvolution(old,levels){
  const unlocked=levels.map((lv,k)=>{
    const bits=old?.unlocked?.[k]
    return lv===EVOLVE_LEVEL&&[1,2,3].includes(bits)?bits:0
  })
  const active=unlocked.map((bits,k)=>{
    const f=old?.active?.[k]
    return (f===1||f===2)&&(bits&f)?f:0
  })
  return {active,unlocked}
}
export const hasForm=(pets,k,f)=>f===0||!!(pets.unlocked[k]&f)
export function evolve(profile,k,f){
  const {pets}=profile
  if(!Number.isInteger(k)||!forms[k]||![0,1,2].includes(f)||pets.active[k]===f)return false
  if(f&&pets.levels[k]!==EVOLVE_LEVEL)return false
  const owned=hasForm(pets,k,f)
  if(!owned){
    if(!Number.isSafeInteger(profile.crystals)||profile.crystals<1)return false
    profile.crystals--
    pets.unlocked[k]|=f
  }
  pets.active[k]=f
  return owned?'switch':'unlock'
}
export function formBonus(move,rush){
  const parts=[]
  if(move.breaks)parts.push('破盾')
  if(move.shatter)parts.push('有盾伤害 +'+move.shatter)
  if(move.finish)parts.push('半血伤害 +'+move.finish)
  if(move.steps)parts.push(rush?'时间 +'+move.time+'秒':'步数 +'+move.steps)
  if(move.delay)parts.push('延迟施法 '+move.delay+' 次')
  if(move.energy)parts.push('清屏 +'+move.energy)
  if(move.feed)parts.push('队友 +'+move.feed)
  if(move.wards)parts.push('守护 '+move.wards+' 次')
  return parts.join(' · ')
}
export function formDetails(move,rush){
  const parts=[]
  if(move.breaks)parts.push('攻击前击碎全部护盾')
  if(move.shatter)parts.push('敌人有盾时额外造成 '+move.shatter+' 点伤害')
  if(move.finish)parts.push('敌人生命不高于一半时额外造成 '+move.finish+' 点伤害')
  if(move.steps)parts.push(rush?'增加 '+move.time+' 秒':'增加 '+move.steps+' 步')
  if(move.delay)parts.push('推迟守卫施法 '+move.delay+' 次消除')
  if(move.energy)parts.push('清屏能量增加 '+move.energy+' 点')
  if(move.feed)parts.push('未出击的萌宠各充能 '+move.feed+' 点')
  if(move.wards)parts.push('抵挡 '+move.wards+' 次未被打断的施法')
  return parts.join('，')+'。'
}
