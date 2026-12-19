import {forms,restoreEvolution,formBonus} from './evolution.js'
import {strike,price} from './adventure.js'

// The collection is shared by all four modes. One full charge stores one cast.
export const companions=[
  {name:'桃心彗星',base:9,color:'#ff568e',bonus:(lv,rush)=>rush?'时间 +'+(2+lv)+' 秒':'步数 +'+(lv===3?2:1)},
  {name:'雷光闪击',base:11,color:'#ffbb10',bonus:()=>'先击碎全部护盾'},
  {name:'极地冰拳',base:10,color:'#318eff',bonus:lv=>'施法延迟 '+(lv===3?2:1)+' 次'},
  {name:'碧波喷泉',base:9,color:'#5dc939',bonus:lv=>'清屏能量 +'+(6+4*lv)},
  {name:'烈焰连爪',base:14,color:'#ff6925',bonus:lv=>'敌方半血时 +'+(4+2*lv)+' 伤害'},
  {name:'星月守护',base:10,color:'#aa67f9',bonus:()=>'抵挡下次施法'}
]
const titles={
  '01':'桃心霹雳','02':'冰晶心雨','03':'樱花潮汐','04':'绯红流火','05':'星愿流心',
  '12':'雷霆冰锤','13':'雷鸣涌泉','14':'霹雳火花','15':'星云雷暴',
  '23':'极光海啸','24':'冰焰旋风','25':'寒月星河','34':'沸腾火雨','35':'月光潮汐','45':'星火燎原'
}
const valid=k=>Number.isInteger(k)&&k>=0&&k<companions.length
export const need=lv=>27-lv*3
export const strength=(k,lv)=>companions[k].base+3*(lv-1)
export function initPets(profile){
  const old=profile.pets
  const levels=companions.map((_,k)=>[1,2,3].includes(old?.levels?.[k])?old.levels[k]:1)
  const charge=levels.map((lv,k)=>Math.max(0,Math.min(need(lv),Math.floor(old?.charge?.[k])||0)))
  const duos={}
  for(const key in titles){
    const n=old?.duos?.[key]
    if(Number.isSafeInteger(n)&&n>0)duos[key]=n
  }
  return profile.pets={levels,charge,duos,...restoreEvolution(old,levels)}
}
export const readyPet=(pets,k)=>valid(k)&&pets.charge[k]>=need(pets.levels[k])
export function feed(pets,cells,cleared){
  const fresh=[]
  for(const i of cleared){
    const k=cells[i].k
    if(!valid(k)||readyPet(pets,k))continue
    if(++pets.charge[k]===need(pets.levels[k]))fresh.push(k)
  }
  return fresh
}
export function train(profile,k){
  const pets=profile.pets
  if(!valid(k))return false
  const cost=price(pets.levels[k])
  if(!cost||!(profile.gems>=cost))return false
  profile.gems-=cost
  pets.charge[k]=Math.min(pets.charge[k],need(++pets.levels[k]))
  return true
}
// Describe and execute an attack from the same move definition.
export function moveFor(pets,k,form=pets.active[k]){
  if(form){
    const move=forms[k][form]
    return {...move,bonus:(_,rush)=>formBonus(move,rush)}
  }
  const lv=pets.levels[k]
  const effects=[
    {steps:lv===3?2:1,time:2+lv},{breaks:true},{delay:lv===3?2:1},
    {energy:6+4*lv},{finish:4+2*lv},{wards:1}
  ]
  return {...companions[k],damage:strength(k,lv),...effects[k]}
}
// Preview at half health for the finisher, and behind a shield for the shield breaker.
export function trialBoss(ids,max,pets){
  const shield=ids.includes(1)||ids.some(k=>pets&&moveFor(pets,k).breaks)
  const shatter=pets&&ids.some(k=>moveFor(pets,k).shatter)
  return {max,hp:ids.includes(4)?Math.floor(max/2):max,shield:shield?10:shatter?7:0}
}
export function ability(pets,ids,game){
  if(!Array.isArray(ids)||![1,2].includes(ids.length)||![...ids].every(valid)||new Set(ids).size!==ids.length)return
  const ks=[...ids].sort(),key=ks.join(''),duo=ks.length===2
  const times=pets.duos[key]||0
  const lv=duo?1+Number(times>=3)+Number(times>=8):pets.levels[ks[0]]
  const percent=duo?5+lv*15:0
  const moves=ks.map(k=>moveFor(pets,k)),stages=ks.map(k=>pets.active[k])
  const title=duo?titles[key]:moves[0].name
  const supports=moves.map((m,i)=>m.bonus(pets.levels[ks[i]],game.mode==='rush'))
  const b=game.boss,breaks=moves.some(m=>m.breaks)
  // Both partners see the same pre-attack health and shield, regardless of pick order.
  const combined=moves.reduce((n,m)=>n+m.damage+
    (b&&b.hp*2<=b.max?m.finish||0:0)+(b?.shield?m.shatter||0:0),0)
  const raw=Math.round(combined*(100+percent)/100)
  return {ks,duo,key,times,lv,percent,title,supports,raw,stages,breaks}
}
export function forecast(skill,boss){
  const blocked=skill.breaks?0:Math.min(skill.raw,boss.shield)
  return {blocked,damage:Math.min(boss.hp,skill.raw-blocked)}
}
export function unleash(game,pets,ids){
  const b=game.boss
  if(!pets||!b||game.over)return
  const skill=ability(pets,ids,game)
  if(!skill||!skill.ks.every(k=>readyPet(pets,k)))return
  const {ks,duo,key,raw,times}=skill
  const shield=b.shield
  for(const k of ks){
    pets.charge[k]=0
    const move=moveFor(pets,k)
    if(move.steps){
      if(game.mode==='rush')game.seconds+=move.time
      else game.steps+=move.steps
    }
    if(move.breaks)b.shield=0
    if(move.delay)b.count+=move.delay
    if(move.energy)game.power=Math.min(game.capacity,game.power+move.energy)
    if(move.wards&&move.wards>=Number(b.ward||0)){
      b.ward=move.wards===2?2:true
      b.wardName=move.name
    }
    if(move.feed)for(const [j,lv] of pets.levels.entries()){
      if(!ks.includes(j))pets.charge[j]=Math.min(need(lv),pets.charge[j]+move.feed)
    }
  }
  const damage=strike(b,raw,0,1,false)
  if(duo)pets.duos[key]=times+1
  return {type:'ultimate',...skill,damage,broken:shield-b.shield,levelUp:duo&&[3,8].includes(times+1)}
}
