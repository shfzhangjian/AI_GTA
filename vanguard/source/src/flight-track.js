// Render aircraft and their cameras at the same simulation time. Histories
// hold immutable snapshots, never authoritative entities or command inputs.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
export function recordFlight(item,e,time){
  const history=item.flight??=[]
  const last=history.at(-1)
  if(last){
    const span=time-last.time
    if(span<0||span>.6)history.length=0
    else if(!span)history.pop() // an order can publish twice in a tick
  }
  history.push({time,e})
  if(history.length>9)history.shift()
  item.pose=null
}

export function sampleFlight(item,time){
  const frames=item.flight
  let right=frames.length-1
  if(time>=frames[right].time)return frames[right].e
  while(right>0&&time<frames[right-1].time)right--
  if(!right)return frames[0].e
  const a=frames[right-1],b=frames[right]
  const f=(time-a.time)/(b.time-a.time)
  const from=a.e,to=b.e
  const mix=(x,y)=>x+(y-x)*f
  const turn=to.yaw-from.yaw
  const pose={...to}
  pose.x=mix(from.x,to.x);pose.y=mix(from.y,to.y);pose.z=mix(from.z,to.z)
  pose.yaw=from.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*f
  pose.pitch=mix(from.pitch,to.pitch);pose.roll=mix(from.roll,to.roll)
  // The deck pose also recomputes the catapult position from progress.
  // Keep it continuous through the last metres of the takeoff run.
  if(from.deck==='takeoff'&&!to.deck){
    pose.deck='takeoff';pose.carrier=from.carrier
    pose.deckProgress=mix(from.deckProgress,1)
  }else if(from.deck===to.deck&&to.deck)pose.deckProgress=mix(from.deckProgress,to.deckProgress)
  return pose
}

// Clients get 20 Hz room snapshots or 10 Hz spectator frames. Leave a
// small buffer to absorb jitter and slew the clock instead of snapping it
// on every packet. Never extrapolate through a pause or missing update.
export function remoteTime(previous,latest,dt,interval){
  const target=latest-interval-.025
  if(previous==null||latest<previous||latest-previous>.55)return target
  if(!dt)return previous
  const drift=target+interval*.5-(previous+dt)
  const error=Math.sign(drift)*Math.max(0,Math.abs(drift)-interval*.5)
  return Math.min(latest,previous+dt*(1+clamp(error*3,-.24,.4)))
}
