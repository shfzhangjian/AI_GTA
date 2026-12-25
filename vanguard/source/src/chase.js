const clamp=t=>Math.max(0,Math.min(1,t))
const ease=(lo,hi,x)=>{
  const f=clamp((x-lo)/(hi-lo))
  return f*f*(3-2*f)
}
// Use the same buffered clock as the aircraft. Keep history by id, since
// a whole salvo may launch on one tick and disappear in a different order.
export function recordRounds(tracks,state){
  const active=new Set()
  for(const p of state.missiles){
    active.add(p.id)
    let history=tracks.get(p.id)
    if(!history)tracks.set(p.id,history=[])
    if(history.at(-1)?.time===state.time)history.pop()
    history.push({time:state.time,p})
    if(history.length>9)history.shift()
  }
  for(const id of tracks.keys())if(!active.has(id))tracks.delete(id)
}
export function roundAt(history,time){
  let end=history.length-1
  while(end>0&&history[end-1].time>time)end--
  const b=history[end]
  if(!end||time>=b.time)return b.p
  const a=history[end-1],f=clamp((time-a.time)/(b.time-a.time))
  const pose={...b.p}
  for(const k of ['x','y','z','vx','vy','vz'])pose[k]=a.p[k]+(b.p[k]-a.p[k])*f
  return pose
}

// Lock to one projectile until the shot ends. Switching to a sibling as
// soon as a defence intercepts the lead round would teleport the camera.
export function followRound(c,source,rounds,t,dt){
  const p=c?rounds.find(m=>m.id===c.id):rounds.find(m=>m.source===source)
  if(!p){
    if(!c)return null
    if(c.finished==null){
      c.finished=t
      c.last=c.at
    }
    if(c.end){
      const f=ease(0,.14,t-c.finished)
      c.at={...c.last}
      for(const k of ['x','y','z'])c.at[k]+=(c.end[k]-c.last[k])*f
    }
    return t-c.finished>.92?null:c
  }
  const distance=Math.hypot(p.tx-p.x,p.ty-p.y,p.tz-p.z)
  const heading=Math.atan2(p.vx,p.vz)
  if(!c)c={id:p.id,range:Math.max(1,distance),heading,progress:0,torpedo:p.torpedo}
  c.progress=Math.max(c.progress,clamp(1-distance/c.range))
  const delta=heading-c.heading
  c.heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*8))
  c.dx=Math.sin(c.heading);c.dz=Math.cos(c.heading)
  c.at=p
  // Hold an establishing close shot, reveal the formation, then push
  // back in for impact. Short flights and underwater shots use less zoom.
  const out=ease(.14,.47,c.progress),focus=ease(.66,.96,c.progress)
  const wide=out*(1-focus)*ease(110,680,c.range)
  c.distance=c.torpedo?10+9*wide:27+120*wide+16*focus
  return c
}
