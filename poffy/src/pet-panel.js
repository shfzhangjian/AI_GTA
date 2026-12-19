import {companions,need,ability,strength,readyPet,trialBoss,moveFor,forecast} from './pets.js'
import {price} from './adventure.js'
import {petKey,petName,crystal} from './form-panel.js'

export const faces=(ks,stages)=>ks.map((k,i)=>'<img src="'+ART[petKey(k,stages[i])]+'" alt="'+petName(k,stages[i])+'">').join('')
const $=id=>document.getElementById(id)
const atBoss=(g,exploring)=>!exploring&&!!g.boss&&!g.over

export function petMeter(pets,boss){
  const ids=companions.map((_,k)=>k).filter(k=>readyPet(pets,k))
  const hero=ids[0]??0
  const images=$('companions').querySelectorAll('i')
  for(const [k,pet] of companions.entries()){
    const el=images[k]
    if(+el.dataset.form!==pets.active[k]){
      el.dataset.form=pets.active[k]
      el.innerHTML=faces([k],[pets.active[k]])
    }
    el.style.setProperty('--pet',pet.color)
    el.style.setProperty('--full',100*pets.charge[k]/need(pets.levels[k])+'%')
    el.classList.toggle('full',readyPet(pets,k))
  }
  for(const id of ['companions','petMobile','petMap']){
    const el=$(id),badge=el.querySelector('b')
    badge.textContent=ids.length
    badge.hidden=!ids.length
    el.classList.toggle('litPet',!!(boss&&ids.length&&id!=='petMap'))
    el.title='萌宠大招 · '+(ids.length?ids.map(k=>petName(k,pets.active[k])).join('、')+'已充满':'消除同类动物充能')
  }
  const img=$('petMobile').querySelector('img')
  const key=petKey(hero,pets.active[hero])
  if(img.dataset.art!==key){img.dataset.art=key;img.src=ART[key]}
  const map=$('petMap').querySelector('span')
  const show=pets.active.map((f,k)=>f?k:-1).filter(k=>k>=0)
  for(const k of [0,4])if(!show.includes(k))show.push(k)
  const pair=show.slice(0,2),stages=pair.map(k=>pets.active[k]),hash=pair.join('')+stages.join('')
  if(map.dataset.pair!==hash){map.dataset.pair=hash;map.innerHTML=faces(pair,stages)}
}
export function roster(garden,game,exploring){
  const pets=garden.pets,real=atBoss(game,exploring)
  const cards=companions.map((base,k)=>{
    const form=pets.active[k],pet=moveFor(pets,k),name=petName(k,form)
    const lv=pets.levels[k],cost=price(lv),full=readyPet(pets,k)
    const tip=cost?'下级 '+strength(k,lv+1)+' 伤害 · 消除 '+need(lv+1)+' 只蓄满 · '+pet.bonus(lv+1,game.mode==='rush'):''
    const upgrade=cost?'<button data-do="train" data-k="'+k+'" title="'+tip+'" '+(garden.gems<cost?'disabled':'')+'><i class="gem"></i>'+cost+' 升级</button>' :''
    const evo='<button data-do="forms" data-k="'+k+'" class="'+(!cost&&garden.crystals&&pets.unlocked[k]!==3?'canEvolve':'')+'">'+(form?'换形态':cost?'进化':'选择进化')+' ›</button>'
    return '<section style="--pet:'+base.color+'" data-form="'+form+'">'+
      '<button data-do="pickPet" data-k="'+k+'" aria-pressed="false">'+
      '<span class="heroPic">'+faces([k],[form])+'<em>Lv.'+lv+'</em></span>'+
      '<strong>'+pet.name+'</strong><span class="perk">'+pet.damage+' 伤害 · '+pet.bonus(lv,game.mode==='rush')+'</span>'+
      '<span class="juice '+(full?'full':'')+'"><i style="width:'+100*pets.charge[k]/need(lv)+'%"></i><b>'+
      (full?name+' 已蓄满':name+' '+pets.charge[k]+' / '+need(lv))+'</b></span></button><footer>'+upgrade+evo+'</footer></section>'
  }).join('')
  return '<div class="petGuide"><span>消除同类充能，选两只合击</span><b class="petWallet">'+crystal+' '+garden.crystals+'</b><b><i class="gem"></i> '+garden.gems+'</b></div>'+
    '<div id="petCards">'+cards+'</div><div id="petSummary" aria-live="polite"></div>'+
    '<div class="petAction"><p>'+(real?'不耗步数，不触发反击':'每 10 关挑战 BOSS，试放不消耗能量')+'<small>Lv.3 可进化 · 进化晶来自 BOSS 宝箱</small></p>'+
    '<button class="positive" data-do="petAction" disabled></button></div>'
}
export function updateSelection(pets,game,exploring,ids){
  for(const el of $('petCards').querySelectorAll('[data-do="pickPet"]')){
    el.setAttribute('aria-pressed',String(ids.includes(+el.dataset.k)))
  }
  const real=atBoss(game,exploring)
  const target=real?game:{mode:game.mode,boss:trialBoss(ids,100,pets)}
  const skill=ability(pets,ids,target)
  const button=document.querySelector('[data-do="petAction"]')
  const missing=ids.filter(k=>!readyPet(pets,k))
  button.disabled=!skill||(real&&missing.length>0)
  button.textContent=real?(missing.length?'能量不足':skill?.duo?'释放合击':'释放大招'):(skill?.duo?'试放合击':'试放大招')
  const summary=$('petSummary')
  if(!skill){
    summary.innerHTML='<strong>点选一只萌宠，或组合两只</strong><small>共 15 种合击 · 每对搭档单独升级</small>'
    return
  }
  const {ks,title,duo,times,lv,percent}=skill
  const {damage,blocked}=forecast(skill,target.boss)
  const estimate=(real?'预计 ':ks.includes(4)?'半血 ':'试放 ')+damage+' 伤害'+(blocked?' · 盾挡 '+blocked:'')
  const detail=duo?'合击 +'+percent+'% · '+(lv===3?'配合满级':'实战 '+times+' / '+(lv===1?3:8)+' 次升级'):skill.supports[0]+' · 再选一只合击'
  summary.innerHTML='<strong>'+title+' Lv.'+lv+'　'+estimate+'</strong><small>'+detail+'</small>'
}
