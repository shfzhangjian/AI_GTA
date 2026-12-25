import {quartetChart,bindQuartetChart} from './quartet-ui.js'
import {scenes,sides} from './scenarios.js'
import {updateMini,chartPoint,frontAt} from './minimap.js'
import {openingView,frameGroup,pitch} from './command-view.js'
import {icon} from './icons.js'
import {groundHeight} from './maps.js'

const byId=id=>document.getElementById(id)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function openChart(dialog){
  const a=dialog.a,w=a.world,{map}=w,s=map.scenario
  const [name,type,description]=scenes[map.id]
  const factions=sides(map.id),points=[]
  function add(label,symbol,go){points.push({label,symbol,go})}
  const jump=unit=>{
    const e=a.state.entities.find(u=>u.id===unit.id)
    if(!e){a.hud.flash('该单位已撤出战斗');return}
    if(e.team===a.team)a.select([e.id])
    frameGroup(w,[e])
  }
  add('我方基地','LocateFixed',()=>a.action('base'))
  add('交火前线','Crosshair',()=>a.action('battle'))
  const dock=a.own.find(e=>e.kind==='dock')
  if(dock)add('船坞','Hammer',()=>jump(dock))
  const ships=a.own.filter(e=>e.kind==='landing'&&e.cargo).sort((l,r)=>
    distance(l,s.beaches[1-a.team])-distance(r,s.beaches[1-a.team]))
  if(ships.length)add('登陆队','Ship',()=>jump(ships[0]))
  const launcher=a.own.find(e=>e.battery)||a.own.find(e=>e.kind==='missile')
  if(launcher)add('远程火力','Target',()=>jump(launcher))
  const jet=a.own.find(e=>e.air&&!e.deck&&['bomber','fighter'].includes(e.kind))
  if(jet)add('空中编队','Plane',()=>jump(jet))
  const carrier=a.own.find(e=>e.kind==='carrier'&&e.relief)
  if(carrier)add('增援航母','Ship',()=>jump(carrier))
  if(!a.state.defense)add('开场位置','Flag',()=>openingView(w,a.network))
  const hint=a.state.defense?'守住指挥中心，击退六波来袭部队。':description
  const notes=[]
  if(ships.some(e=>e.assault))notes.push('点选梯队可定位，按回车进入登陆兵视角。')
  else if(ships.some(e=>e.canLand))notes.push('选中抵岸的登陆舰，按 R 或点「放下跳板」。')
  if(a.state.reserves)notes.push('双方共有四批增援，首批在 35 秒时到达，之后每隔 70 秒一批。')
  const four=!!a.state.quartet
  const teams=factions.map((label,i)=>'<span class="chart-side">'+label+(a.team===i?' · 我方':'')+(four?'<em></em>':'')+'</span>').join('')
  const buttons=points.map(({label,symbol},i)=>'<button data-jump="'+i+'">'+icon(symbol,15)+label+'</button>').join('')
  const info=four?quartetChart():'<b>'+type+'</b><p>'+hint+'</p>'
  const foot=four?'':'<small>'+notes.join('')+'点按地图定位镜头。'+(map.geo?'岛岸及起伏按游戏比例重绘，基地和兵力为虚构设定。':'城市街区为虚构布局。')+'</small>'
  const html='<div class="chart-grid"><section><canvas id="chart" width="1152" height="864" aria-label="点击地图定位镜头"></canvas><div class="chart-key">'+teams+'</div></section>'+
    '<aside>'+info+'<div class="chart-buttons">'+buttons+'</div>'+foot+'</aside></div>'
  dialog.open('theater',name+' · 战区图','Globe',html,true)
  byId('sheet').classList.add('chart-panel')
  const c=byId('chart')
  const repaint=()=>updateMini(c,w,a.ids,four&&!byId('q-blocks').hidden)
  const refresh=four?bindQuartetChart(dialog,repaint):null
  const update=()=>{refresh?.();repaint()}
  update()
  if(a.network)dialog.chartTimer=setInterval(update,170)
  for(const b of byId('sheet').querySelectorAll('[data-jump]'))b.onclick=()=>{
    dialog.close()
    points[+b.dataset.jump].go()
  }
  c.onclick=event=>{
    const p=chartPoint(event,c,map)
    const index=four?frontAt(p,a.state.quartet,c):-1
    if(index>=0){
      if(!byId('q-blocks').hidden)return byId('q-blocks').children[index].click()
      return byId('q-sectors').children[index].firstElementChild.click()
    }
    dialog.close()
    w.focus(p.x,p.z-groundHeight(map,p.x,p.z)/Math.tan(pitch))
  }
}
