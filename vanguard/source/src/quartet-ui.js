import {icon} from './icons.js'
import {fit,frameGroup,openingView,pitch} from './command-view.js'
import {groundHeight} from './maps.js'
import {metric} from './scale.js'

const $=id=>document.getElementById(id)
const letters='ABCD'
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const secured=points=>points.filter(f=>f.secured).length+'/'+points.length
const phase=q=>String(q.phase+1).padStart(2,'0')
const set=(node,value)=>{if(node.textContent!==String(value))node.textContent=value}
const progress=f=>Math.min(f.need,Math.floor(f.hold))+' / '+f.need+' 秒'
function displayProgress(b,i,f,inland){
  b.classList.toggle('taken',!!f.secured)
  b.classList.toggle('press',!f.secured&&f.hold>0)
  b.classList.toggle('current',!f.secured&&inland?.index===i)
  b.style.setProperty('--progress',Math.min(100,f.secured?100:f.hold/(f.need||12)*100)+'%')
  set(b.querySelector('i'),f.secured?'✓':inland?i+1:f.hold>0?Math.floor(f.hold)+'s':letters[i])
  set(b.querySelector('strong'),f.name)
}

// Camera commands leave the current selection and all orders intact. Only
// choosing a landing ship in the fleet roster changes unit selection.
function locate(a,p,span=640,fleets=true){
  const w=a.world
  // Naval dispatches can point to the channel between two distant fleets.
  // Include both forces, then return to a close view for port/shore reports.
  if(fleets){
    const hulls=a.state.entities.filter(u=>u.naval&&Math.hypot(u.x-p.x,u.z-p.z)<1400)
    if(hulls.some(u=>u.team===0)&&hulls.some(u=>u.team===1)){
      frameGroup(w,hulls)
      return
    }
  }
  const y=groundHeight(w.map,p.x,p.z)
  fit(w,p.x,p.z-y/Math.tan(pitch),span,span*1.05)
}
function beach(a,i){
  const p=a.state.quartet.fronts[i]
  locate(a,{x:p.x+70,z:p.z},445,false)
}
function district(a,i){
  const p=a.state.quartet.inland.objectives[i]
  locate(a,p,Math.max(230,p.r*3.4),false)
}
function dispatch(a,p){
  const {inland}=a.state.quartet
  if(inland&&p.time>=inland.start-.1)
    locate(a,p,400,false)
  else locate(a,p)
}
function makeHud(a){
  const panel=document.createElement('section')
  panel.className='panel'
  panel.id='quartet'
  panel.setAttribute('aria-label','四岛战况')
  panel.innerHTML='<div class="q-head"><button id="q-event">'+icon('LocateFixed',16)+'<i></i><strong></strong><span></span></button>'+
    '<button id="q-follow" aria-label="自动跟随战报" title="跟随战报切换镜头">'+icon('Eye',16)+'<span>跟随</span></button>'+
    '<button id="q-brief" aria-label="查看战报" title="查看战报">'+icon('Radio',15)+'战报</button></div>'+
    '<div id="q-detail"></div><div id="q-hold" hidden><strong></strong><span></span><span></span><span></span><b></b></div>'+
    '<div class="q-keys">'+[...letters].map((l,i)=>
      '<button data-q-front="'+i+'"><i></i><strong></strong></button>').join('')+'</div>'
  $('hud').append(panel)
  $('q-event').onclick=()=>{
    if(!a.live){openingView(a.world,false);a.live=true;a.hud.sync();return}
    const q=a.state.quartet
    if(q.inland)district(a,q.inland.index)
    else locate(a,q)
  }
  $('q-follow').onclick=()=>{
    a.followFront=!a.followFront
    a.frontShot=null
    if(a.live)trackQuartet(a)
    a.hud.flash(a.followFront?'跟随战报 · 拖动画面可接管':'已切换为手动指挥')
    a.hud.sync()
  }
  $('q-brief').onclick=()=>{
    a.action('theater')
    $('q-reports')?.click()
  }
  for(const b of panel.querySelectorAll('[data-q-front]'))b.onclick=()=>{
    if(a.state.quartet.inland)district(a,+b.dataset.qFront)
    else beach(a,+b.dataset.qFront)
  }
  return panel
}

export function updateQuartet(a){
  const {state:s,world:w}=a,q=s.quartet
  let panel=$('quartet')
  if(!q||a.observing||w.view.fps||a.cinema||a.build||a.attack||a.bombard){
    if(panel)panel.hidden=true
    return
  }
  if(!panel)panel=makeHud(a)
  panel.hidden=false
  const event=$('q-event'),inland=q.inland,target=inland?.objectives[inland.index]
  panel.classList.toggle('inland',!!inland)
  $('q-follow').setAttribute('aria-pressed',String(a.followFront))
  event.classList.toggle('start',!a.live)
  event.title=target?'定位'+target.name+' · '+q.detail:a.live?'定位现场 · '+q.detail:'开始四岛战役'
  const deadline=clock(q.deadline)
  set(event.querySelector('i'),target?'巷战':a.live?phase(q):'▶')
  set(event.querySelector('strong'),a.live?q.title:'开始战役')
  const until=(target?q.deadline:q.next)-s.time
  const points=inland?.objectives||q.fronts
  set(event.querySelector('span'),a.live&&until>0?clock(Math.ceil(until)):secured(points))
  event.querySelector('span').title=target?'剩余战役时间':'距离下次战报'
  set($('q-detail'),a.live?q.detail:(a.team?'守住指挥中心至 '+deadline+'，或摧毁蓝方总部':deadline+' 前夺取四处滩头，再进城占领指挥中心'))
  const bar=$('q-hold')
  bar.hidden=!target
  if(target){
    set(bar.children[0],target.name)
    set(bar.children[1],'攻 '+target.count)
    set(bar.children[2],'步 '+target.infantry)
    set(bar.children[3],'守 '+target.defenders)
    set(bar.children[4],target.secured?'已占领':progress(target))
    bar.title='进攻 '+target.count+'（其中步兵 '+target.infantry+'） · 防守 '+target.defenders+' · 占领 '+progress(target)
  }
  points.forEach((f,i)=>{
    const b=panel.querySelector('.q-keys').children[i]
    displayProgress(b,i,f,inland)
    b.title='定位'+f.name+' · '+(target?progress(f):f.force)+' · '+(f.secured?'已占领':'进攻 '+f.count+'　防守 '+f.defenders)
  })
}

function frontRow(i){
  return '<div class="q-row"><button data-shore="'+i+'"><i></i><div><strong></strong><em></em><span></span></div></button>'+
    '<button data-transports="'+i+'">'+icon('Ship',15)+'<span></span></button>'+
    '<button data-port="'+i+'" title="定位集结港">'+icon('LocateFixed',14)+'港口</button></div>'
}

export function quartetChart(){
  return '<div class="q-sight"><button id="q-now">'+icon('LocateFixed',17)+'<strong></strong><span></span></button><button id="q-tour">长浦街景</button></div>'+
    '<div class="q-tabs"><button id="q-lines">四线战况</button><button id="q-city" hidden>街区</button><button id="q-units">部队定位</button>'+
    '<button id="q-reports">近期战报</button></div>'+
    '<div id="q-sectors">'+[...letters].map((_,i)=>frontRow(i)).join('')+'</div>'+
    '<div id="q-blocks">'+[...letters].map((_,i)=>
      '<button data-block="'+i+'"><i></i><div><strong></strong><span></span></div><em></em>'+icon('LocateFixed',15)+'</button>').join('')+'</div>'+
    '<div id="q-log" hidden></div><div id="q-rule"></div>'
}

export function bindQuartetChart(dialog,repaint){
  const {a}=dialog
  const {ports}=a.world.map.scenario
  $('sheet').classList.add('quartet-chart')
  const roster=$('sheet').querySelector('.chart-buttons')
  const panels=[$('q-sectors'),$('q-blocks'),roster,$('q-log')]
  const tabs=[...$('sheet').querySelectorAll('.q-tabs button')]
  let urban
  function activate(i){
    panels.forEach((p,j)=>{
      p.hidden=i!==j
      tabs[j].setAttribute('aria-pressed',String(i===j))
    })
  }
  tabs.forEach((button,i)=>button.onclick=()=>{
    activate(i)
    repaint()
  })
  const focus=p=>{dialog.close();dispatch(a,p)}
  $('q-tour').onclick=()=>{dialog.close();a.action('tour')}
  $('q-now').onclick=()=>{
    const q=a.state.quartet
    if(q.inland){dialog.close();district(a,q.inland.index)}
    else focus(q)
  }
  const blocks=[...$('q-blocks').children]
  blocks.forEach((b,i)=>b.onclick=()=>{dialog.close();district(a,i)})
  const rows=[...$('q-sectors').children]
  const ships=i=>a.state.entities.filter(u=>u.kind==='landing'&&u.assault&&u.lane===i)
  rows.forEach((r,i)=>{
    r.children[0].onclick=()=>{dialog.close();beach(a,i)}
    r.children[1].onclick=()=>{
      const fleet=ships(i)
      if(!fleet.length)return
      const previous=fleet.findIndex(u=>a.ids.includes(u.id))
      const u=fleet[(previous+1)%fleet.length]
      dialog.close()
      if(u.team===a.team)a.select([u.id])
      frameGroup(a.world,[u])
    }
    r.children[2].onclick=()=>{dialog.close();locate(a,ports[i],540,false)}
  })
  const report=$('q-log')
  let lastLog
  return ()=>{
    const s=a.state,q=s.quartet
    if(!q||!$('q-now'))return
    const {inland}=q,limit=clock(q.deadline)
    if(urban!==!!inland){
      urban=!!inland
      $('q-city').hidden=!urban
      set($('q-lines'),urban?'滩头':'四线战况')
      set($('q-units'),urban?'部队':'部队定位')
      set($('q-reports'),urban?'战报':'近期战报')
      // A live network match may enter the city while the chart is open.
      // Keep the player in the log or roster if they are already using it.
      if(!urban||!$('q-sectors').hidden)activate(urban?1:0)
    }
    set($('q-now').querySelector('strong'),q.title)
    set($('q-now').querySelector('span'),inland?'街区 '+secured(inland.objectives):'滩头 '+secured(q.fronts))
    if(inland){
      set($('q-rule'),'蓝方须在 '+limit+' 前依次占领四区。圈内至少 3 个地面作战单位，含步兵，人数多于守军。装甲反击 '+inland.armor+' 批，海空支援 '+inland.support+' 批。')
      blocks.forEach((b,i)=>{
        const p=inland.objectives[i]
        displayProgress(b,i,p,inland)
        const range='半径 '+metric(p.r)+' 米'
        set(b.querySelector('span'),p.secured?'占领时间 '+clock(p.securedAt):i===inland.index?
          '进攻 '+p.count+' · 步兵 '+p.infantry+' · 防守 '+p.defenders:range+' · 需 '+p.need+' 秒')
        set(b.querySelector('em'),p.secured?'已占领':i===inland.index?progress(p):'待推进')
        b.title='定位'+p.name+' · '+range+' · 需 '+p.need+' 秒'
      })
    }else set($('q-rule'),a.team?'阻止登陆部队进城夺取指挥中心，坚守至 '+limit+' 或摧毁蓝方总部。':
      limit+' 前抢占四处滩头，再入城夺取指挥中心。每处滩头至少 2 个单位，含登陆兵力，保持优势 12 秒。')
    const key=$('sheet').querySelector('.chart-key')
    for(let i=0;i<2;i++)set(key.children[i].lastChild,'拦截 '+q.intercepts[i]+'　损失 '+q.losses[i])
    rows.forEach((r,i)=>{
      const f=q.fronts[i],fleet=ships(i)
      const [front,ship,port]=r.children
      displayProgress(front,i,f)
      set(front.querySelector('em'),f.force)
      set(front.querySelector('span'),f.secured?'蓝方已占领':f.count+' 进攻 · '+f.defenders+' 防守')
      front.title=f.name+' · '+f.force+' · '+f.landed+' 个登陆单位'
      port.title='定位集结港 · '+f.force
      ship.disabled=!fleet.length
      ship.title=f.force+' · 重复选择可切换登陆舰'
      set(ship.querySelector('span'),'登陆舰 '+fleet.length)
    })
    // Anchor each button to the reported location even when the server
    // moves on to the next phase before the chart has been closed.
    const records=q.log.slice(-4).reverse()
    const stamp=records.map(r=>r.time+r.title).join()
    if(lastLog!==stamp){
      lastLog=stamp
      report.replaceChildren()
      for(const r of records){
        const b=document.createElement('button')
        b.innerHTML='<i></i><strong></strong>'+icon('ArrowUpRight',14)+'<span></span>'
        set(b.querySelector('i'),clock(r.time));set(b.querySelector('strong'),r.title);set(b.querySelector('span'),r.detail)
        b.onclick=()=>focus(r)
        report.append(b)
      }
      if(!records.length)report.textContent='等待首份战报'
    }
  }
}

// One cut per dispatch, with a few lead-ins to the next impact. No per-frame
// recentering on oscillating targets and no changes to player selection.
export function trackQuartet(a){
  const s=a.state,q=s.quartet,w=a.world
  if(!q||!a.followFront||a.observing||w.view.fps||a.cinema||a.build||a.attack||a.bombard||a.dialog.page)return
  const t=s.time,last=q.log.at(-1)
  if(q.inland){
    const {index,objectives,start}=q.inland,p=objectives[index]
    // Hold a shot for one dispatch, then cut back to the street fight.
    // Stable coordinates let infantry and armor move without camera jitter.
    const cut=last&&last.time>=start-.1&&t-last.time<7&&s.winner==null
    const shot='city-'+index+'-'+(cut?last.time:s.winner??'hold')
    if(a.frontShot===shot)return
    a.frontShot=shot
    if(cut)locate(a,last,Math.max(395,p.r*5),false)
    else if(s.winner===1&&s.time<q.deadline)locate(a,w.map.scenario.bases[0],250,false)
    else district(a,index)
    return
  }
  if(!last)return
  let shot=last.time,point=last,span=570
  const {lanes,cityTarget}=w.map.scenario
  if(!q.phase)return
  if(q.phase===1)span=168
  if(t>=72&&t<84){
    const hit=s.missiles.find(m=>m.team===1&&s.entities.some(u=>u.id===m.target&&u.naval))
    const escort=s.entities.find(u=>u.id===hit?.target)
    if(escort){shot='incoming';point=escort;span=790}
  }else if(t>=123&&t<131){
    shot='harbor';point=cityTarget;span=810
  }else if(t>=284&&t<299){
    shot='north';point={x:lanes[0].x,z:lanes[0].z-112};span=158
  }else if(t>=367&&t<391){
    shot='barrage';point=lanes[1];span=1320
  }else if(t>=528&&t<535){
    shot='south';point=lanes[3];span=357
  }else if(t>=610&&t<628){
    shot='lead';point={x:lanes[1].x,z:lanes[1].z-155};span=200
  }else if(t>=667&&s.winner==null){
    const vessel=s.entities.find(u=>u.assault&&u.cargo&&!q.fronts[u.lane]?.secured)
    if(vessel){shot='final'+vessel.id;point={x:vessel.shoreX,z:vessel.shoreZ};span=345}
  }
  if(a.frontShot===shot)return
  a.frontShot=shot
  locate(a,point,span,span>=445)
}
