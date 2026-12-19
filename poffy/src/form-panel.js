import {arts,names} from './game.js'
import {forms,paths,EVOLVE_LEVEL,formDetails,hasForm} from './evolution.js'
import {price} from './adventure.js'

export const petKey=(k,f=0)=>arts[k]+(['','sun','moon'][f])
export const petName=(k,f=0)=>forms[k]?.[f]?.species||names[k]
export const crystal='<i class="crystal" aria-hidden="true"></i>'
const sigils=['',
  '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffcb35" stroke="#ffe8a0" stroke-width="2" d="m24 2 5 9 11-3-3 11 9 5-9 5 3 11-11-3-5 9-5-9-11 3 3-11-9-5 9-5L8 8l11 3z"/><circle cx="24" cy="24" r="10" fill="#ffffcb"/></svg>',
  '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff2a0" d="M22 3a21 21 0 1 0 23 25A19 19 0 0 1 22 3"/><path fill="#fffce2" d="m33 1 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>']
export function evolutionPanel(garden,k,game,changed=''){
  const p=garden.pets,lv=p.levels[k],active=p.active[k]
  const cost=price(lv),eligible=lv===EVOLVE_LEVEL,rich=garden.crystals>0
  const current=petName(k,active)
  const caption=changed?(changed==='unlock'?'进化成功！':'切换成功！'):'当前形态'
  const status='<div class="evoStatus"><img src="'+ART[petKey(k,active)]+'" alt=""><span aria-live="polite"><small>'+caption+'</small><strong>'+current+' Lv.'+lv+'</strong></span>'+
    '<b>'+crystal+' 进化晶 × '+garden.crystals+'</b></div>'
  const options=[1,2].map(f=>{
    const m=forms[k][f],owned=hasForm(p,k,f),selected=active===f
    const label=selected?'使用中':owned?'免费切换':!eligible?'Lv.3 可进化':!rich?'缺少进化晶':crystal+' × 1 进化'
    const disabled=selected||(!owned&&(!eligible||!rich))
    return '<section class="branch '+(f===1?'solar':'lunar')+(selected?' equipped':'')+(selected&&changed?' awakened':'')+'" data-path="'+f+'">'+
      '<div class="habitat"><span>'+sigils[f]+paths[f]+'形态</span><div class="radiance"></div><div class="pedestal"></div>'+
      '<img src="'+ART[petKey(k,f)]+'" alt="'+m.species+'"></div>'+
      '<h3>'+m.species+'</h3><strong>'+m.name+' · '+m.damage+' 伤害</strong>'+
      '<p>'+formDetails(m,game.mode==='rush')+'</p>'+
      '<div class="branchActions"><button data-do="tryForm" data-f="'+f+'" aria-label="试放'+m.name+'">▶ 试放</button>'+
      '<button data-do="evolve" data-f="'+f+'" '+(disabled?'disabled':'')+'>'+label+'</button></div></section>'
  }).join('')
  const train=cost?'<button data-do="trainForm" class="positive" '+(garden.gems<cost?'disabled':'')+'><i class="gem"></i> '+cost+' 升到 Lv.'+(lv+1)+'</button>':''
  const reset=active?'<button class="plain" data-do="evolve" data-f="0">换回'+names[k]+'</button>':''
  const notice=eligible?'已解锁形态免费切换，保留充能和合击等级':'升至 Lv.3 后可进化 · 现有星钻 '+garden.gems
  return status+'<div class="branches">'+options+'</div>'+
    '<p class="crystalTip">'+crystal+' 击败 BOSS 开宝箱，每箱获得 1～2 枚进化晶</p>'+
    '<p class="evoNotice">'+notice+'</p>'+
    '<div class="evoFooter"><button data-do="back" class="plain">返回大招</button>'+train+reset+'</div>'
}
