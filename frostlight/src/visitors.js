import * as T from 'three'
import {equipment} from './tracks.js'
import {impact} from './sportsContact.js'
import {prepareImpact,recover} from './impacts.js'
import {createPerson} from './people.js'
import {V,pi,tau,sin,cos,clamp,max,min,lerp,atan2,hypot,exp,abs,makeShadow} from './shared.js'

// Timetables keep distant visitors moving without simulating their rigs.
// Each downhill timetable integrates gravity and drag one metre at a time.
function timetable(track,lane,id,drag){
  const {length,at,gates}=track
  const positions=[], offsets=[], times=[0], speeds=[id===0?2.9:3.9]
  let next=0
  for(let s=0;s<=length;s++){
    let x=lane
    if(gates.length){
      while(next<gates.length&&gates[next].s<s) next++
      const a=gates[next-1]||{s:0,mid:lane}, b=gates[next]||{s:length,mid:lane}
      const smooth=.5-.5*cos(pi*(s-a.s)/(b.s-a.s))
      x=lerp(a.mid,b.mid,smooth)+(id===1?.46:.86)*sin(.111*s)
    }
    offsets.push(x)
    positions.push(at(s,x))
    if(!s)continue
    const v=speeds[s-1], dh=positions[s-1].y-positions[s].y
    const w=min(Math.sqrt(max(8,v*v+2*(9.81*dh-.11-drag*v*v))),
      Math.sqrt(22*(length-s)+.25))
    speeds.push(w)
    times.push(times[s-1]+2/(v+w))
  }
  return {positions,offsets,times,speeds,period:times[length]+3.8}
}

export function createVisitors(scene,land){
  const guests=[],walkers=[]
  land.sportCrowd=guests
  function add(id,tint,phase){
    const guest={id,tint,phase,index:34+guests.length,point:V(),visible:false,last:-1,dodge:0}
    guest.i=guest.index%4;guest.run={g:{id},wait:0};guest.delay=0
    prepareImpact(guest)
    guests.push(guest)
    return guest
  }
  // The inner loop leaves the timed race line and its start grid unobstructed.
  // Fixed spacing on a common ellipse prevents the pack from bunching at bends.
  for(let i=0;i<4;i++) add(3,[0xfaa724,0xd94c86,0x40bbc9,0xff6c41][i],tau*i/4+.27)
  const downhill=[
    // id, jacket, lane centre, initial fraction, entry lead (m), drag
    [0,0xff8958, 4,.91,  7,.00111],
    [0,0x59e4c1,-5.6,.53, 36,.00118],
    [0,0xffda54, 7.2,.19,215,.00123],
    [1,0xe679dc, 2.9,.75, 10,.00288],
    [2,0xff6647,-3.4,.85, 12,.00192],
  ]
  for(const [id,color,lane,part,lead,drag] of downhill){
    const track=land.tracks[id], info=timetable(track,lane,id,drag)
    Object.assign(add(id,color,info.period*part),info,{track,lead,cursor:0})
  }

  function actor(g){
    const group=g.group=new T.Group()
    group.name=['Ice slide visitor','Tube visitor','Alpine visitor','Rink visitor'][g.id]
    const npc=g.npc=createPerson(g.index,g.tint)
    if(g.id===3) npc.root.scale.setScalar([.91,1.01,.94,1.04][g.index%4])
    npc.root.position.y=[.281,.31,.096,.01][g.id]
    group.add(npc.root)
    if(g.id!==3)group.add(equipment(g.tint)[g.id])
    const shade=makeShadow(group,land.shTex,g.id===1?2.25:1.44,g.id===3?1.05:2.18)
    shade.position.y=.03
    shade.material.opacity=.43
    scene.add(group)
  }

  const views=[], matrix=new T.Matrix4(), sphere=new T.Sphere(V(),3.2)
  function sees(guest,players){
    sphere.center.copy(guest.point)
    sphere.center.y+=.86
    let distance=Infinity
    for(let i=0;i<players.length;i++){
      const camera=players[i].camera
      const d=camera.position.distanceToSquared(sphere.center)
      if(d<110**2&&d<distance&&views[i].intersectsSphere(sphere)) distance=d
    }
    return distance
  }
  function show(g,players,time,yaw,tilt,speed,lean){
    let sq=sees(g,players)
    // Keep near-by riders in the physics pass even when the camera faces away.
    for(const p of players){
      const q=p.person.root.position
      const x=q.x-g.point.x,z=q.z-g.point.z,d=hypot(x,z)
      if(d<4.6)sq=min(sq,16)
      if(g.id<2||!g.visible||p.run?.g?.id!==g.id||p.done||d<.001||d>(g.id===3?1.12:1.31)||abs(q.y-g.point.y)>1.2)continue
      const nx=x/d,nz=z/d
      const into=-nx*((p.state?.vx||0)+speed*sin(yaw))-nz*((p.state?.vz||0)+speed*cos(yaw))
      if(into>1.12&&!g.reaction&&!p.reaction){
        p.impact?.(impact(p.person.root.rotation.y,nx,nz,into,'player'))
        g.impact(impact(yaw,-nx,-nz,into,'player'))
      }
    }
    if(!Number.isFinite(sq))return false
    if(!g.group) actor(g)
    g.group.position.copy(g.point)
    const gradient=g.id===2?Math.tan(tilt)/max(.42,-cos(yaw)):0
    g.group.rotation.set(tilt,yaw,Math.atan(-gradient*sin(yaw)*cos(tilt)),'YXZ')
    if(!g.visible||sq<24**2||time-g.last>(sq>56**2?.10:.05)){
      g.npc.update(g.id===3?'skate':g.id===2?'ski':'tube',time+g.index*.564,speed,lean,
        {air:0,brake:speed<3?.75:0,tuck:clamp((speed-4)/16),activity:g.id,impact:g.reaction})
      g.last=time
    }
    return true
  }
  // Four speed skaters lean towards the centre through each turn.
  function skate(g,time,dt,players){
    const u=(time-g.delay)*.486+g.phase, a=u+.119*sin(2*u)
    const c=cos(a),s=sin(a)
    const lane=.56*sin(.29*time+g.index*1.97)
    const rx=12.41+lane,rz=4.6+lane
    const x=43+rx*c,z=31+rz*s
    let dodge=0
    for(const p of players){
      const q=p.person.root.position,dx=q.x-x,dz=q.z-z
      const d=dx*dx+dz*dz
      if(d<14)dodge-=1.95*(1-d/14)
    }
    g.dodge=lerp(g.dodge,max(-1.95,dodge),1-exp(-7*dt))
    const oldX=g.point.x,oldZ=g.point.z
    const px=x+g.dodge*c,pz=z+g.dodge*s
    const ease=exp(-dt*4.1)
    g.point.set(px+(g.avoidX||0)*ease,0,pz+(g.avoidZ||0)*ease)
    // A guest walking onto the ice has priority. Keep the extra detour
    // for a moment so the skater rejoins the oval without snapping back.
    for(let pass=0;pass<3;pass++)for(const q of walkers){
      const x=g.point.x-q.x,z=g.point.z-q.z,d2=x*x+z*z
      if(d2>=1.18**2)continue
      if(d2<1e-9){
        g.point.x-=1.18*c
        g.point.z-=1.18*s
        continue
      }
      const f=1.18/Math.sqrt(d2)-1
      g.point.x+=x*f
      g.point.z+=z*f
    }
    g.avoidX=g.point.x-px
    g.avoidZ=g.point.z-pz
    const dx=-(rx+g.dodge)*s,dz=(rz+g.dodge)*c
    const speed=hypot(dx,dz)*.486*(1+.238*cos(2*u))
    const vx=g.point.x-oldX,vz=g.point.z-oldZ
    const yaw=atan2(-dx,-dz), correction=atan2(-vx,-vz)-yaw
    const turn=g.visible&&dt>0&&vx*vx+vz*vz>.00001?
      clamp(atan2(sin(correction),cos(correction)),-.95,.95):0
    g.turn=lerp(g.turn||0,turn,1-exp(-dt*9))
    return show(g,players,time,yaw+g.turn,0,speed,.18+.52*c*c)
  }
  function slide(g,time,dt,players){
    const {positions,times,speeds,track,id}=g
    const age=(time-g.delay+g.phase)%g.period
    if(age<0||age>times[track.length]+1.45)return false
    const elapsed=min(age,times[track.length])
    let k=g.cursor
    if(times[k]>elapsed)k=0
    while(k<track.length-1&&times[k+1]<elapsed)k++
    g.cursor=k
    const f=(elapsed-times[k])/(times[k+1]-times[k])
    const p=g.point.lerpVectors(positions[k],positions[k+1],f)
    const v=lerp(speeds[k],speeds[k+1],f)
    // The last few metres are a common run-out. Do not overlap a finisher.
    let avoid=0
    if(id!==0) for(const player of players){
      const q=player.person.root.position
      const dz=q.z-p.z,dx=q.x-p.x
      if(abs(dz)<9&&abs(dx)<3)avoid+=(dx<0?1:-1)*(3-abs(dx))*(1-dz*dz/81)
    }
    const off=lerp(g.offsets[k],g.offsets[k+1],f)
    const edge=track.half-1.13
    const old=g.dodge
    g.dodge=lerp(old,clamp(off+avoid,-edge,edge)-off,1-exp(-6*dt))
    p.x+=g.dodge
    const a=positions[max(k-2,0)],b=positions[min(k+3,track.length)]
    const dx=b.x-a.x,dz=b.z-a.z
    const slope=Math.atan2(b.y-a.y,hypot(dx,dz))
    const turn=atan2(dx,dz)
    const lean=clamp(-turn*1.47,-.82,.82)
    const drift=atan2(g.dodge-old,max(.001,dt*v))
    const yaw=pi+turn+(id===1?.28*sin((k+f)*.095):id===2?drift:0)
    return show(g,players,time,yaw,slope,v,lean)
  }
  const riding=[false,false,false]
  return function update(time,dt,players){
    walkers.length=0
    for(const p of players)if(!p.run)walkers.push(p.pos)
    for(const p of players[0]?.peers||[])if(p.game===-1)walkers.push(p.pos)
    for(let i=0;i<players.length;i++){
      const camera=players[i].camera
      camera.updateMatrixWorld()
      const view=views[i]??=new T.Frustum()
      view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    for(let id=0;id<3;id++){
      const active=players.some(p=>p.run?.g.id===id&&!p.done)
      if(active&&!riding[id])for(const g of guests)if(g.id===id&&
        (!g.visible||!Number.isFinite(sees(g,players)))){
        // Stage traffic ahead of the first rider. Never reset a visitor
        // who is already on screen for another split-screen player.
        g.phase=g.times[g.lead]-time%g.period+g.period
        g.dodge=0
      }
      riding[id]=active
    }
    for(const g of guests){
      recover(g,dt)
      if(g.reaction?.fall)g.delay+=dt*clamp(g.reaction.age*3.4)*clamp((g.reaction.duration-g.reaction.age)*1.83)
      g.visible=players.length>0&&(g.id===3?skate(g,time,dt,players):slide(g,time,dt,players))
      if(g.group)g.group.visible=g.visible
    }
  }
}
