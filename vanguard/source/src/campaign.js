import {planet} from './planet.js'
import {names,races,$} from './hud.js'
import {crystal,icon} from './icons.js'
import {scenes} from './scenarios.js'

// Globe pins denote regions, not base coordinates. The two Gulf missions
// share one location. Their progress is tracked by the individual map IDs.
const campaigns=[
  {
    name:'经典战役',key:'vanguard-earth-v1',view:[30,27,1],
    sites:[
      [0,8.6,46.6,-1,'银松岭'],[1,16.9,42.3,-1,'白鹭湾'],
      [4,-5.6,35.95,-1,'石门峡'],[2,9.1,22.8,-1,'赤风原'],
      [6,30.6,45.9,1,'沉星岸'],[3,45.1,42.8,1,'霜脊岭'],
      [7,43.35,12.64,1,'蓝潮水道'],[8,100.2,3.7,1,'远帆海域']
    ],
    edges:[[0,1],[0,4],[1,2],[1,6],[6,3],[3,7],[2,4],[2,7],[7,8]]
  },{
    name:'岛屿与海岸',key:'vanguard-earth-islands-v1',view:[120,20,1.57],
    sites:[
      [10,118.3,24.5,-1,'弦月滩'],[11,120,24,1,'镜潮洋'],[14,127.5,26.2,1,'琥珀环岛'],[12,112.3,16.9,-1,'碎虹礁'],
      [13,123.5,25.8,1,'惊涛群岛'],[15,120.2,12,1,'落霞岬'],[16,115.2,18.5,-1,'星门海域'],[21,141,35,1,'断潮洋']
    ],
    edges:[[10,11],[10,16],[11,13],[11,15],[13,14],[12,16],[12,15],[15,16],[13,21],[14,21]]
  },{
    name:'城市与海湾',key:'vanguard-earth-urban-gulf-v1',view:[71,39,1],
    sites:[
      [9,121,32,1,'霁光湾'],[18,43,56,-1,'雪杉城'],[19,28,49,-1,'蔷薇城'],[17,56,27,-1,'暮火海盆'],[20,56,27,1,'暮火空域']
    ],
    edges:[[9,18],[9,20],[18,19],[19,17],[17,20]]
  }
].map(c=>({...c,sites:c.sites.map(([id,lon,lat,side,name])=>({id,lon,lat,side,name}))}))
const chapterOf=id=>campaigns.find(c=>c.sites.some(s=>s.id===id))
const label=(chapter,id)=>chapter.sites.find(s=>s.id===id).name

function holdings(chapter){
  try{
    const saved=JSON.parse(localStorage.getItem(chapter.key)||'[]')
    return Array.isArray(saved)?chapter.sites.map(s=>s.id).filter(id=>saved.includes(id)):[]
  }catch{return []}
}
export function captureRegion(id){
  const chapter=chapterOf(id)
  if(!chapter)return ''
  const held=holdings(chapter)
  if(!held.includes(id))held.push(id)
  try{localStorage.setItem(chapter.key,JSON.stringify(held))}catch{return '本机存储不可用，本次进度未保存'}
  return held.length===chapter.sites.length?chapter.name+'完成，全部战区已占领':
    '已控制 '+label(chapter,id)+'　·　'+held.length+' / '+chapter.sites.length
}
function neighbors(id){
  const chapter=chapterOf(id)
  if(!chapter)return []
  const h=holdings(chapter)
  return chapter.edges.filter(e=>e.includes(id)).map(([a,b])=>a===id?b:a).filter(j=>h.includes(j))
}
export function supply(id){return neighbors(id).length*180}

export function globeMenu(dialog,initial){
  const cfg=dialog.config
  let chapter=chapterOf(initial)||campaigns[0],held,selected
  const lastPicked=new Map()
  const options=(list,now)=>list.map((name,i)=>'<option value="'+i+'" '+(i===now?'selected':'')+'>'+name+'</option>').join('')
  const html=`<div class="planet-layout">
    <section>
      <canvas id="earth" aria-label="地球战役，拖动旋转并选择战区"></canvas>
      <span id="planetHint"></span>
    </section>
    <aside>
      <div class="chapter-head">
        <select id="chapter" aria-label="战役篇章">${options(campaigns.map(c=>c.name),campaigns.indexOf(chapter))}</select>
        <span>战区控制 <b id="zoneProgress"></b></span>
      </div>
      <div id="zones"></div>
      <div id="zoneInfo" aria-live="polite"></div>
      <div><select id="faction" aria-label="战役种族">${options(races,cfg.race)}</select><select id="power" aria-label="战役难度">${options(['简单','标准','困难'],cfg.difficulty)}</select></div>
      <div><button data-menu="solo">返回</button><button class="primary" id="invade">进入战区</button></div>
    </aside>
  </div>`
  dialog.open('earth','地球战役','Globe',html,true)
  $('sheet').classList.add('atlas')
  const choose=i=>{
    if(!chapter.sites.some(s=>s.id===i))return
    selected=i
    lastPicked.set(chapter,i)
    for(const b of $('zones').children){
      const active=+b.dataset.zone===i
      b.classList.toggle('active',active)
      b.setAttribute('aria-pressed',String(active))
    }
    const support=neighbors(i),scene=scenes[i]
    const title=label(chapter,i)+'　·　'+names[i]
    const objective=scene?'【'+scene[1]+'】'+scene[2]:'摧毁敌方指挥中心，控制本区。'
    const bonus=support.length?'来自'+support.map(j=>label(chapter,j)).join('、')+'的补给 '+crystal+' +'+supply(i):'占领相邻战区可获得开局补给。'
    $('zoneInfo').innerHTML='<b>'+title+'</b><p>'+ (held.includes(i)?'已占领，可重返战区。':objective)+'</p><small>'+bonus+'</small>'
  }
  const showChapter=(c,id)=>{
    chapter=c
    held=holdings(c)
    $('zoneProgress').textContent=held.length+' / '+c.sites.length
    $('planetHint').textContent='拖动旋转　·　虚构战区　·　青色代表已占领'
    $('zones').innerHTML=c.sites.map(({id,name})=>{
      const taken=held.includes(id)
      return '<button data-zone="'+id+'" class="'+(taken?'held':'')+'"><span>'+icon(taken?'Flag':'Crosshair',15)+name+'</span><small>'+names[id]+'</small></button>'
    }).join('')
    choose(id)
    if(dialog.globe)dialog.globe.showChapter(c,id,held)
    else dialog.globe=planet($('earth'),c,id,held,choose)
  }
  $('chapter').onchange=e=>{
    const c=campaigns[+e.target.value]
    showChapter(c,lastPicked.get(c)??c.sites[0].id)
  }
  $('zones').onclick=e=>{
    const b=e.target.closest('button[data-zone]')
    if(b){choose(+b.dataset.zone);dialog.globe.focus(selected)}
  }
  $('invade').onclick=()=>{
    cfg.mapId=selected;cfg.race=+$('faction').value;cfg.difficulty=+$('power').value
    dialog.a.solo({...cfg,campaign:true,defense:false},true)
  }
  showChapter(chapter,chapterOf(initial)?initial:7)
}
