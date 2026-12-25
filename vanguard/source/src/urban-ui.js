// The server always validates reservations. This preview only helps select a
// facade on the slanted command camera and identify the closest open post.
export function shelterAction(a,point=null){
  const {world:w,state:s}=a,fp=w.view.fps
  if(!s?.urban||a.observing||a.attack||a.build||a.bombard||w.passenger||w.onRamp)return
  const selected=fp?[w.units.get(fp)?.e]:a.chosen
  const squad=selected.filter(e=>e?.kind==='infantry'&&!e.down&&!e.evac&&!e.unloading)
  if(!squad.length||point&&squad.length!==selected.length)return
  const leaving=squad.filter(u=>u.garrison||u.entering)
  if(leaving.length&&!point)return {type:'exit',ids:leaving.map(u=>u.id)}
  if(leaving.length||point&&w.ppm<.6)return
  const fallen=new Set(s.urban.rubble.map(r=>r.id))
  let best=Infinity,choice
  for(const b of w.map.city.buildings){
    if(!b.bid||fallen.has(b.bid))continue
    if(point){
      const roof=w.screen(b.x,b.z-b.d/2,(b.y||0)+b.h)
      const base=w.screen(b.x,b.z+b.d/2,b.y||0)
      if(Math.abs(point.x-base.x)>w.ppm*b.w/2||point.y<roof.y||point.y>base.y)continue
    }
    const near=[]
    let score=Infinity
    for(const u of squad){
      const d=Math.hypot(u.x-b.x,u.z-b.z)
      if(d>145||fp&&d>b.r+3)continue
      near.push(u)
      score=Math.min(score,d-b.r)
    }
    if(point&&near.length)score=-b.z
    if(score>=best)continue
    const reserved=s.entities.filter(u=>u.team===a.team&&(u.garrison===b.bid||u.entering===b.bid))
    if(reserved.length>=6)continue
    const dist=u=>Math.hypot(u.x-b.x,u.z-b.z)
    best=score
    choice={type:'assault',bid:b.bid,ids:near.sort((a,b)=>dist(a)-dist(b)).slice(0,6-reserved.length).map(u=>u.id)}
  }
  return choice
}
export function useShelter(a,point){
  const cmd=shelterAction(a,point)
  if(!cmd){
    if(!point)a.hud.flash('请率步兵靠近楼房，每方至多突入 6 人')
    return false
  }
  if(a.issue(cmd)){
    if(cmd.type==='exit')a.hud.flash('已解除驻楼命令',1100)
    else{
      const b=a.world.map.city.buildings[cmd.bid-1]
      if(!a.world.view.fps)a.hud.ping(b)
      const hint=matchMedia('(pointer: coarse)').matches?'点撤出楼房离开':'再次按 E 撤出'
      a.hud.flash((a.world.view.fps?'沿楼梯上楼':'逐层搜索 · '+cmd.ids.length+' 人')+'　'+hint,1650)
    }
  }
  return true
}
export function shelterLabel(a,u){
  if(!u.garrison)return u.entering?'前往楼房':null
  const hp=a.state.urban.scars.find(s=>s.id===u.garrison)?.hp??1
  const location=u.roof?'天台':(u.floor??1)+1+' 层'+(u.stairs?' · 楼梯':'')
  return location+' · 楼体 '+Math.ceil(hp*100)+'%'
}

// Keep a single compact marker above the proposed or occupied roof.
// It tracks the command camera, never the transient mouse pointer.
export function markShelter(a,g,post){
  const w=a.world
  if(!post||a.cinema||a.observing||w.ppm<.6||!a.state.urban)return
  const soldier=w.units.get(post.ids[0])?.e
  if(!soldier||soldier.team!==a.team)return
  const bid=soldier.garrison||soldier.entering||post.bid
  const b=w.map.city?.buildings[bid-1]
  if(!b||a.state.urban.rubble.some(p=>p.id===bid))return
  const roof=w.screen(b.x,b.z-b.d*.5,b.h+(b.y||0))
  if(roof.x<0||roof.x>w.w||roof.y<22||roof.y>w.h)return
  const hp=a.state.urban.scars.find(p=>p.id===bid)?.hp??1
  const color=hp<.33?'#ffaf7c':'#97f6dd'
  const label=soldier.garrison?soldier.roof?'天台':((soldier.floor??1)+1)+' 层':soldier.entering?'突入中':'可突入'
  g.save()
  g.translate(Math.round(roof.x),Math.round(roof.y))
  g.fillStyle='#071d2bee'
  g.fillRect(-42,-28,84,20)
  g.fillStyle=color
  g.fillRect(-42,-10,84*hp,2)
  g.beginPath();g.moveTo(-5,-6);g.lineTo(5,-6);g.lineTo(0,0);g.fill()
  g.font='600 11px system-ui'
  g.textAlign='center'
  g.fillText(label+'  '+Math.ceil(hp*100)+'%',0,-15)
  g.restore()
}
