import {kits,poses} from './squad.js'
const node=id=>document.getElementById(id)
const squad=(a,units)=>{
  const w=a.world,fp=w.view.fps
  if(a.observing||a.attack||a.build||a.bombard||w.passenger||w.onRamp||w.closeup)return []
  const c=fp?[w.units.get(fp)?.e]:units
  if(!c.every(u=>u?.kind==='infantry'))return []
  return c.filter(u=>!u.down&&!u.evac&&!u.unloading)
}

export function fieldOrder(a,id){
  const [type,key]=id.split('-')
  if(!['field','kit','pose'].includes(type))return false
  const panel=node('field-panel')
  if(type==='field'){panel.hidden=!panel.hidden;fieldStatus(a,a.chosen);return true}
  const ids=squad(a,a.chosen).map(u=>u.id)
  if(!ids.length)return true
  const kit=type==='kit'
  if(a.issue(kit?{type,kit:key,ids}:{type:'stance',pose:key,ids})){
    a.hud.flash(kit?kits[key]+' · '+(key==='rifle'?ids.length:Math.ceil(ids.length/4))+' 人':poses[key],1050)
    panel.hidden=true
    a.hud.sync()
  }
  return true
}
export function fieldStatus(a,units){
  const b=node('field-button'), panel=node('field-panel')
  const rows=squad(a,units)
  b.hidden=!rows.length
  if(b.hidden){panel.hidden=true;return}
  const u=rows[0],kit=u.kit||'rifle',pose=u.stance||'stand'
  const waiting=kit!=='rifle'&&u.kitWait>0?' '+u.kitWait+'s':''
  const single=rows.length===1
  const label=u.blocked?'前方友军 · 停火':single?kits[kit]+waiting+' · '+poses[pose]:'步兵班 · '+rows.length+' 人'
  if(b.firstChild.textContent!==label)b.firstChild.textContent=label
  b.classList.toggle('unsafe',!!u.blocked)
  if(panel.hidden)return
  panel.querySelector('b').textContent='步兵班　'+rows.length+' 人'+(single?'　'+kits[kit]:'')
  for(const btn of panel.querySelectorAll('div button')){
    const [k,v]=btn.dataset.action.split('-')
    btn.classList.toggle('equipped',k==='kit'?kit===v:(u.pose||'auto')===v)
  }
}
