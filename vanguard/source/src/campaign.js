import {planet} from './planet.js'
import {names,races,$} from './hud.js'
import {crystal,icon} from './icons.js'

const areas=['阿尔卑斯','亚得里亚海','撒哈拉','高加索山脉','直布罗陀',null,'黑海海岸','红海海峡','马六甲海峡']
const edges=[[0,1],[0,4],[1,2],[1,6],[6,3],[3,7],[2,4],[2,7],[7,8]]
const zones=[0,1,4,2,6,3,7,8]
const key='vanguard-earth-v1'
function holdings(){
  try{return zones.filter(i=>JSON.parse(localStorage.getItem(key)||'[]').includes(i))}catch{return []}
}
export function captureRegion(id){
  const held=holdings()
  if(zones.includes(id)&&!held.includes(id))held.push(id)
  try{localStorage.setItem(key,JSON.stringify(held))}catch{return '本机存储不可用，本次进度未保存'}
  return held.length===8?'全球战役完成，全部战区已占领':'已控制 '+areas[id]+'　·　'+held.length+' / 8'
}
function neighbors(id){
  const h=holdings()
  return edges.filter(e=>e.includes(id)).map(([a,b])=>a===id?b:a).filter(j=>h.includes(j))
}
export function supply(id){return neighbors(id).length*180}
export function globeMenu(dialog,initial){
  const held=holdings(),cfg=dialog.config
  let selected=zones.includes(initial)?initial:7
  const options=(list,now)=>list.map((label,i)=>'<option value="'+i+'" '+(i===now?'selected':'')+'>'+label+'</option>').join('')
  const list=zones.map(i=>'<button data-zone="'+i+'"><span>'+icon(held.includes(i)?'Flag':'Crosshair',15)+areas[i]+'</span><small>'+names[i]+'</small></button>').join('')
  const html='<div class="planet-layout"><section><canvas id="earth" aria-label="地球战役，拖动旋转并选择战区"></canvas><span>拖动旋转地球　·　选择战区　·　青色代表已占领</span></section><aside><div><strong>战区控制</strong><b>'+held.length+' / 8</b></div><div id="zones">'+list+'</div><div id="zoneInfo"></div><div><select id="faction" aria-label="战役种族">'+options(races,cfg.race)+'</select><select id="power" aria-label="战役难度">'+options(['简单','标准','困难'],cfg.difficulty)+'</select></div><div><button data-menu="solo">返回</button><button class="primary" id="invade">进入战区</button></div></aside></div>'
  dialog.open('earth','地球战役','Globe',html,true)
  $('sheet').classList.add('atlas')
  const choose=i=>{
    if(!zones.includes(i))return
    selected=i
    for(const b of $('zones').children)b.classList.toggle('active',+b.dataset.zone===i)
    const support=neighbors(i)
    $('zoneInfo').innerHTML='<b>'+areas[i]+'　·　'+names[i]+'</b><p>'+ (held.includes(i)?'已占领，可重返战区。':'摧毁敌方指挥中心，控制本区。')+(support.length?'来自'+support.map(j=>areas[j]).join('、')+'的补给 '+crystal+' +'+supply(i):'占领相邻战区可获得开局补给。')+'</p>'
  }
  dialog.globe=planet($('earth'),selected,held,choose)
  for(const b of $('zones').children)b.onclick=()=>{choose(+b.dataset.zone);dialog.globe.focus(selected)}
  $('invade').onclick=()=>{
    cfg.mapId=selected;cfg.race=+$('faction').value;cfg.difficulty=+$('power').value
    dialog.a.solo({...cfg,campaign:true,defense:false},true)
  }
  choose(selected)
}
