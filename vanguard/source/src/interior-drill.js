import {command} from './sim.js'

// Optional solo opening. Reuse the two existing vanguards and the ordinary
// enter orders, so the rest of the match continues with the same population.
export function setupDrill(g,team){
  if(g.map.id!==9||g.tick||g.time||g.defense||g.winner!==null||![0,1].includes(team))return null
  // The inland depot is screened by two city blocks from perimeter guns
  // on either side. Normal air and artillery attacks can still reach it.
  const lot=g.urban?.lots.find(b=>b.type==='depot'&&b.x===-320&&b.z===-320)
  if(!lot||g.entities.some(u=>u.garrison||u.entering))return null
  const front=side=>g.entities.filter(u=>u.team===side&&u.kind==='infantry'&&
    u.hp>0&&!u.down&&!u.control&&u.order==='attackMove')
  const [lead,...squad]=front(team).slice(0,5),guards=front(1-team).slice(0,2)
  if(squad.length!==4||guards.length!==2)return null
  const enter=(units,sign,type)=>{
    for(const [i,u] of units.entries()){
      u.x=lot.x+sign*(lot.r+1)
      u.z=lot.z+(i-(units.length-1)*.5)*.8
    }
    return command(g,units[0].team,{type,bid:lot.bid,ids:units.map(u=>u.id)})
  }
  // Assign the four point men first. The controllable soldier has an
  // unobstructed view down the west hall, just off the squad's path.
  if(enter(guards,1,'garrison')||enter([...squad,lead],-1,'assault'))return null
  lead.z=lot.z+1.33
  lead.aim=lead.yaw=Math.atan2(lot.x-lead.x,lot.z-lead.z)
  return lead.id
}
