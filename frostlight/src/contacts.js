import {games,clamp,V} from './shared.js'
const {min,max,abs,sqrt,hypot,cos,sin}=Math

// The upright bodies are tall enough to stay in contact throughout
// a jump. Navigation, camera probes and walking share the same obstacle map.
export function createObstacles(){
  const blockers=[],grid=new Map(),size=6
  const cell=x=>Math.floor(x/size), key=(x,z)=>x+z*512
  function rect(x,z,w,h=0,angle=0){
    const c=cos(angle),s=sin(angle)
    const item={x,z,w,h,c,s}
    blockers.push(item)
    const ex=(h?abs(w*c)+abs(h*s):w)+1.25
    const ez=(h?abs(w*s)+abs(h*c):w)+1.25
    for(let i=cell(x-ex);i<=cell(x+ex);i++)for(let j=cell(z-ez);j<=cell(z+ez);j++){
      const k=key(i,j)
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(item)
    }
  }
  function segment(a,b,width){
    const dx=b.x-a.x,dz=b.z-a.z
    rect((a.x+b.x)/2,(a.z+b.z)/2,hypot(dx,dz)/2+.035,width,-Math.atan2(dz,dx))
  }
  const empty=[]
  // True closest point on the box, giving rounded corners and uninterrupted
  // sliding. Handle a spawn exactly at a post centre or inside a building.
  function project(p,r){
    const x=p.x,z=p.z
    p.x=clamp(p.x,-108,153)
    p.z=clamp(p.z,-65,106)
    const list=r<=1.25?(grid.get(key(cell(p.x),cell(p.z)))||empty):blockers
    for(const b of list){
      const dx=p.x-b.x,dz=p.z-b.z
      let u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c
      const rad=b.h?r:r+b.w
      if(b.h){
        if(abs(u)>=b.w+r||abs(v)>=b.h+r)continue
        const a=u-clamp(u,-b.w,b.w),d=v-clamp(v,-b.h,b.h)
        if(!a&&!d){
          if(b.w-abs(u)<b.h-abs(v)){
            u=(u>=0?b.w+r:-b.w-r)-u
            v=0
          }else{
            v=(v>=0?b.h+r:-b.h-r)-v
            u=0
          }
          p.x+=u*b.c+v*b.s
          p.z+=v*b.c-u*b.s
          continue
        }
        u=a;v=d
      }
      const d2=u*u+v*v
      if(d2>=rad*rad)continue
      if(d2<1e-16){p.x+=rad;continue}
      const f=rad/sqrt(d2)-1
      p.x+=(u*b.c+v*b.s)*f
      p.z+=(v*b.c-u*b.s)*f
    }
    return abs(x-p.x)+abs(z-p.z)
  }
  function collide(p,r=.44){
    for(let i=0;i<6;i++)if(project(p,r)<.000001)break
  }
  return {rect,segment,blockers,collide}
}

const BODY=.495
// Only the local free-roaming avatars are writable. Remote poses are anchors
// owned by their clients, with the same personal-space radius on both sides.
export function createContacts(land){
  const locals=[],remote=[],all=[],pairs=[],probe=V()
  const visitors=land.crowd.map((a,i)=>({
    npc:a,pos:a.npc.root.position,r:BODY*a.npc.root.scale.x,id:i+20
  }))
  function track(body,pos){
    body.pos=pos
    body.x=pos.x
    body.z=pos.z
    const dx=pos.x-body.prevX,dz=pos.z-body.prevZ
    body.new=!Number.isFinite(dx+dz)||dx*dx+dz*dz>.49
    body.dx=body.new?0:dx
    body.dz=body.new?0:dz
    body.changed=false
    all.push(body)
  }
  function separate(a,b){
    const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z
    const space=a.r+b.r,d2=dx*dx+dz*dz
    if(d2>=space*space-1e-8)return false
    const d=sqrt(d2)
    const nx=d>.000001?dx/d:(a.id<b.id?-1:1),nz=d>.000001?dz/d:0
    let part=.5
    if(b.anchor)part=1
    else if(a.anchor)part=0
    else if(a.npc&&b.new&&!b.npc)part=1
    else if(b.npc&&a.new&&!a.npc)part=0
    else if(!a.npc||!b.npc){
      // A player who walks into a stationary friend stops at their shoulder.
      // When both move, return only each actor's inward displacement.
      const da=max(0,-nx*a.dx-nz*a.dz),db=max(0,nx*b.dx+nz*b.dz)
      if(da+db>1e-6)part=da/(da+db)
      else if(a.npc||b.npc)part=+!!a.npc
      else if(a.new!==b.new)part=+a.new
    }
    // A yielding pedestrian against a wall cannot move farther into it.
    if(a.stuck&&!b.anchor&&!b.stuck)part=0
    if(b.stuck&&!a.anchor&&!a.stuck)part=1
    const push=space-d+.000003
    if(part>0){
      a.pos.x+=nx*push*part;a.pos.z+=nz*push*part
      a.changed=true
    }
    if(part<1){
      b.pos.x-=nx*push*(1-part);b.pos.z-=nz*push*(1-part)
      b.changed=true
    }
    return true
  }
  function settle(a){
    if(!a.changed)return
    const x=a.pos.x,z=a.pos.z
    land.collide(a.pos,a.npc?a.r:.565)
    if(abs(a.pos.x-x)+abs(a.pos.z-z)>.00003)a.stuck=true
    a.changed=false
  }
  function commit(body,dt){
    const {pos,player:p,npc}=body
    if(body.anchor)return
    const x=pos.x-body.x,z=pos.z-body.z
    if(npc){
      npc.shade.position.set(pos.x,.032,pos.z)
    }else if(abs(x)+abs(z)>1e-7){
      p.person.root.position.copy(pos)
      p.shade.position.set(pos.x,.036,pos.z)
      p.camera.position.x+=x
      p.camera.position.z+=z
      if(!p.first){
        const camera=p.camera.position
        const ax=pos.x,ay=pos.y+1.46,az=pos.z
        for(let i=1;i<=18;i++){
          const u=i/18,tx=ax+(camera.x-ax)*u,tz=az+(camera.z-az)*u
          probe.set(tx,ay,tz)
          land.collide(probe,.17)
          if(abs(probe.x-tx)+abs(probe.z-tz)>.001){
            const ratio=max(.049,(i-1.12)/18)
            camera.set(ax+(camera.x-ax)*ratio,ay+(camera.y-ay)*ratio,az+(camera.z-az)*ratio)
            break
          }
        }
      }
      p.near=games.find(g=>(pos.x-g.x)**2+(pos.z-g.z)**2<4.25**2)
      if(!body.new&&dt>0&&hypot(pos.x-body.prevX,pos.z-body.prevZ)<dt*.065)p.speed=0
    }
    body.prevX=pos.x
    body.prevZ=pos.z
  }
  return function contacts(dt,players){
    all.length=pairs.length=0
    for(const p of players){
      const a=locals[p.i]??={id:p.i,r:BODY}
      if(p.run){a.prevX=a.prevZ=NaN;continue}
      a.player=p
      track(a,p.pos)
      land.collide(p.pos,.565)
    }
    for(const p of players[0]?.peers||[]){
      if(p.game!==-1)continue
      const a=remote[p.i]??={id:p.i,r:BODY,anchor:true}
      track(a,p.pos)
    }
    for(const a of visitors){
      land.collide(a.pos,a.r)
      track(a,a.pos)
    }
    for(let i=0;i<all.length;i++){
      const a=all[i]
      a.stuck=false
      for(let j=i+1;j<all.length;j++){
        const b=all[j]
        if(a.anchor&&b.anchor)continue
        if(abs(a.x-b.x)>2.1||abs(a.z-b.z)>2.1)continue
        pairs.push(a,b)
      }
    }
    for(let k=0;k<12;k++){
      let any=false
      for(let i=0;i<pairs.length;i+=2)if(separate(pairs[i],pairs[i+1]))any=true
      if(!any)break
      for(const a of all)settle(a)
    }
    for(const a of all)commit(a,dt)
  }
}
