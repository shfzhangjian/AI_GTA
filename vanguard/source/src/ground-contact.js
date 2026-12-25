// Ground motion runs at 20 Hz on the host. Keep previous transforms and
// broad-phase scratch outside the serialized game, including on replays.
import {canStand,nearestPoint} from './navigation.js'
import {walk} from './rooms.js'

const frames=new WeakMap()
const cell=12
const bin=(i,j)=>i+j*65536
const sq=(x,z)=>x*x+z*z
const skin=.026
const clamp=(v,r)=>Math.min(r,Math.max(-r,v))
function frame(g){
  let s=frames.get(g)
  if(!s){
    s={bodies:new WeakMap(),grid:new Map(),actors:[],pairs:[],walls:[],epoch:-1}
    frames.set(g,s)
  }
  return s
}
function actor(s,u){
  let a=s.bodies.get(u)
  if(!a){
    a={u}
    s.bodies.set(u,a)
  }
  return a
}
export function rememberGround(g){
  if(g.legacyDuel)return
  const s=frame(g)
  for(const u of g.entities){
    if(u.air||u.naval||u.hp<=0)continue
    const a=actor(s,u)
    a.beforeX=u.x;a.beforeZ=u.z;a.beforeRoom=u.garrison;a.tick=g.tick
  }
}

// Model extents in world units, measured in the vehicle's local frame.
// The 9.8 m tank length includes the independently traversing barrel.
// Its hull extends only 2.91 units on either side of the traverse pivot.
function box(o,x,z,yaw,halfWidth,halfLength){
  o.x=x;o.z=z
  o.fx=Math.sin(yaw);o.fz=Math.cos(yaw)
  o.w=halfWidth;o.h=halfLength
  o.r=Math.sqrt(sq(o.w,o.h))
  o.round=false
  return o
}
function disk(o,x,z,r){
  o.x=x;o.z=z;o.r=r;o.round=true
  return o
}
export function groundSize(u,d,out={}){
  if(d.length){
    out.length=u.kind==='tank'||u.kind==='beam'?5.84:d.length+.08
    out.width=d.width+.03
  }else if(u.stance==='prone'||u.down){
    out.width=.71;out.length=2.108
  }else out.width=out.length=2*(Math.max(.38,u.r??d.r)+(u.stance==='crouch'?.034:0))
  return out
}
function footprint(a,g,d){
  const u=a.u,prone=u.stance==='prone'||u.down,tracked=u.kind==='tank'||u.kind==='beam'
  groundSize(u,d,a)
  a.vehicle=!!d.length
  a.pinned=!!(u.down||u.evac)
  a.weight=a.pinned?0:(a.vehicle?.36:1)*(u.control?.33:u.moving?.76:1)
  a.hasGun=tracked
  if(a.vehicle){
    box(a,u.x,u.z,u.yaw,a.width*.5,a.length*.5)
    if(tracked){
      const aim=u.aim??u.yaw
      a.gun=box(a.gun||{},u.x+3.32*Math.sin(aim),u.z+3.32*Math.cos(aim),aim,.133,1.65)
    }
  }else if(prone){
    box(a,u.x+.145*Math.sin(u.yaw),u.z+.145*Math.cos(u.yaw),u.yaw,a.width*.5,a.length*.5)
  }else disk(a,u.x,u.z,a.width*.5)
  a.extent=tracked?5:a.r+(prone?.15:0)
  a.vx=u.x-a.beforeX;a.vz=u.z-a.beforeZ
  if(a.tick!==g.tick||a.beforeRoom!==u.garrison||sq(a.vx,a.vz)>5)a.vx=a.vz=0
}

// Return the signed minimum translation axis from A towards B. The four
// face normals suffice for two rectangles. A disc also needs the direction
// to the closest corner when it touches the end of a track.
function face(a,b,dx,dz,x,z,depth,out){
  const t=x*dx+z*dz
  const extent=Math.abs(x*b.fx+z*b.fz)*b.h+Math.abs(x*b.fz-z*b.fx)*b.w
  const overlap=depth+extent+skin-Math.abs(t)
  if(overlap<=0)return false
  if(overlap<out.depth){
    out.depth=overlap
    out.x=t>=0?x:-x;out.z=t>=0?z:-z
  }
  return true
}
function disc(a,b,dx,dz,sign,out){
  const f=dx*a.fx+dz*a.fz,r=dx*a.fz-dz*a.fx
  const ex=f-clamp(f,a.h),ez=r-clamp(r,a.w)
  const dd=sq(ex,ez),radius=b.r+skin
  if(dd>=radius*radius)return false
  let x,z
  if(dd>1e-12){
    const d=Math.sqrt(dd)
    x=ex/d;z=ez/d;out.depth=radius-d
  }else if(a.h-Math.abs(f)<a.w-Math.abs(r)){
    x=f<0?-1:1;z=0;out.depth=radius+a.h-Math.abs(f)
  }else{
    x=0;z=r<0?-1:1;out.depth=radius+a.w-Math.abs(r)
  }
  out.x=sign*(x*a.fx+z*a.fz);out.z=sign*(x*a.fz-z*a.fx)
  return true
}
function contact(a,b,out){
  const dx=b.x-a.x,dz=b.z-a.z,d2=sq(dx,dz),r=a.r+b.r+skin
  if(d2>=r*r)return false
  if(a.round&&b.round){
    const d=Math.sqrt(d2)
    out.depth=r-d
    if(d){out.x=dx/d;out.z=dz/d}
    else {out.x=1;out.z=0}
    return true
  }
  if(a.round)return disc(b,a,-dx,-dz,-1,out)
  if(b.round)return disc(a,b,dx,dz,1,out)
  out.depth=Infinity
  return face(a,b,dx,dz,a.fx,a.fz,a.h,out)&&face(a,b,dx,dz,a.fz,-a.fx,a.w,out)&&
    face(b,a,dx,dz,b.fx,b.fz,b.h,out)&&face(b,a,dx,dz,b.fz,-b.fx,b.w,out)
}

// A gun clears infantry, but cannot occupy another vehicle's turret or
// barrel. Resolve solid chassis first to avoid steering a hull by its gun.
function overlap(a,b,out){
  if(contact(a,b,out)){
    // If a fast turn moved a centre across the narrow side of a chassis,
    // project back to the original side. Simply taking the nearest side
    // would let a vehicle pass through a soldier in a single tick.
    const closing=(a.vx-b.vx)*out.x+(a.vz-b.vz)*out.z
    if(closing<-.6){
      const now=(b.x-a.x)*out.x+(b.z-a.z)*out.z
      if(now+closing<-.65*(out.depth+now)){
        out.x=-out.x;out.z=-out.z;out.depth+=2*now
      }
    }
    return true
  }
  if(!a.vehicle||!b.vehicle)return false
  return a.hasGun&&contact(a.gun,b,out)||b.hasGun&&contact(a,b.gun,out)||
    a.hasGun&&b.hasGun&&contact(a.gun,b.gun,out)
}

// A scripted reinforcement can appear at the exact same coordinates as
// several parked units. There is no previous side to restore in this case.
// Seed distinct, navigable positions before solving the remaining contacts.
function unstack(g,s){
  for(let i=0;i<s.pairs.length;i+=2){
    let a=s.pairs[i]
    const b=s.pairs[i+1]
    if(a.u.garrison||sq(a.x-b.x,a.z-b.z)>1e-10)continue
    // Two overlapping units can separate symmetrically in a single pass.
    if(!s.actors.some(p=>p!==a&&p!==b&&!p.u.garrison&&sq(p.x-a.x,p.z-a.z)<1e-10))continue
    if(a.pinned||a.u.control)a=b
    if(a.pinned||a.u.control||a.vx||a.vz)continue
    const point=nearestPoint(g.nav,a.x,a.z,a.extent,false,(x,z)=>s.actors.some(p=>
      p!==a&&!p.u.garrison&&sq(p.x-x,p.z-z)<(p.extent+a.extent+skin)**2))
    if(point&&sq(point.x-a.x,point.z-a.z)<(12*a.extent)**2)shift(g,a,point.x-a.x,point.z-a.z)
  }
}

// Index footprints once per navigation rebuild. The normal pathfinder
// uses circles, which miss the corners of square blocks and oblong hulls.
function staticIndex(g,s){
  const table=s.static=new Map()
  s.epoch=g.nav.epoch
  const insert=o=>{
    const r=o.r+6.5
    const endX=Math.floor((o.x+r)/cell),endZ=Math.floor((o.z+r)/cell)
    for(let x=Math.floor((o.x-r)/cell);x<=endX;x++)for(let z=Math.floor((o.z-r)/cell);z<=endZ;z++){
      const key=bin(x,z)
      let list=table.get(key)
      if(!list)table.set(key,list=[])
      list.push(o)
    }
  }
  for(const o of g.map.obstacles){
    if(o.bid&&g.nav.fallen?.has(o.bid))continue
    const b=o.bid&&g.map.city?.buildings[o.bid-1]
    if(b)insert(box({},b.x,b.z,b.yaw||0,b.w*.5,b.d*.5))
    else if(o.r<42&&!o.islet)insert(disk({},o.x,o.z,o.r))
  }
  for(const o of g.structures)insert(disk({},o.x,o.z,o.r))
  for(const o of g.map.city?.barricades||[])insert(box({},o.x,o.z,o.yaw,3,.56))
}
function gather(s){
  const {actors,grid,pairs,walls}=s
  grid.clear();pairs.length=walls.length=0
  for(const a of actors){
    const i=Math.floor(a.x/cell),j=Math.floor(a.z/cell),key=bin(i,j)
    if(!a.u.garrison&&!a.pinned){
      const obstacles=s.static.get(key)
      if(obstacles)for(const b of obstacles){
        if(a.round&&b.round)continue
        if(sq(a.x-b.x,a.z-b.z)<(a.extent+b.r+1.35)**2)walls.push(a,b)
      }
    }
    for(let z=j-1;z<=j+1;z++)for(let x=i-1;x<=i+1;x++){
      let b=grid.get(bin(x,z))
      for(;b;b=b.next){
        if(a.pinned&&b.pinned)continue
        if(sq(a.x-b.x,a.z-b.z)>(a.extent+b.extent+1.55)**2)continue
        if((a.u.garrison||0)!==(b.u.garrison||0))continue
        if(a.u.garrison&&Math.abs(a.u.y-b.u.y)>1.38)continue
        pairs.push(a,b)
      }
    }
    a.next=grid.get(key);grid.set(key,a)
  }
}

// Resolve on the same navigation surface used for voluntary movement.
// A blocked share of a correction is offered to the other unit instead.
function shift(g,a,dx,dz){
  const u=a.u
  if(a.pinned||sq(dx,dz)<1e-12)return 0
  const x=u.x,z=u.z
  if(u.garrison)walk(g,u,g.map.city.buildings[u.garrison-1],dx,dz)
  else if(canStand(g.nav,x+dx,z+dz,u.r)){
    u.x=x+dx;u.z=z+dz
  }else if(Math.abs(dx)>1e-6&&canStand(g.nav,x+dx,z,u.r))u.x=x+dx
  else if(Math.abs(dz)>1e-6&&canStand(g.nav,x,z+dz,u.r))u.z=z+dz
  else return 0
  const mx=u.x-x,mz=u.z-z
  a.x+=mx;a.z+=mz
  if(a.hasGun){a.gun.x+=mx;a.gun.z+=mz}
  return (mx*dx+mz*dz)/sq(dx,dz)
}
function separate(g,a,b,hit,first){
  const {x,z}=hit,depth=hit.depth+.001
  const share=a.weight/(a.weight+b.weight)
  const da=share*depth
  const moved=da*shift(g,a,-x*da,-z*da)
  const db=depth-moved
  const other=db*shift(g,b,x*db,z*db)
  const rest=db-other
  if(rest>.0001)shift(g,a,-x*rest,-z*rest)
  if(!first||a.pinned||b.pinned||a.u.stairs||b.u.stairs)return
  const approach=(a.vx-b.vx)*x+(a.vz-b.vz)*z
  // Head-on traffic and overtaking convoys need a way past each other.
  // A reproducible tangent breaks the symmetry without random displacement.
  if(approach>.035&&Math.abs((a.vx-b.vx)*z-(a.vz-b.vz)*x)<approach*.78){
    const side=(a.x-b.x)*z-(a.z-b.z)*x<0?-1:1
    const drift=side*Math.min(.33,(a.u.garrison?1.5:.64)*approach)
    if(!a.u.control)shift(g,a,z*drift*share,-x*drift*share)
    if(!b.u.control)shift(g,b,-z*drift*(1-share),x*drift*(1-share))
  }
}
export function separateGround(g,defs){
  if(g.legacyDuel)return
  const s=frame(g),{actors,pairs,walls}=s
  actors.length=0
  if(!s.static||s.epoch!==g.nav.epoch)staticIndex(g,s)
  for(const u of g.entities){
    if(u.hp<=0||u.air||u.naval||u.unloading||u.disembarkUntil>g.time||defs[u.kind].building)continue
    const a=actor(s,u)
    footprint(a,g,defs[u.kind]);actors.push(a)
  }
  const hit={}
  let rebuild=true
  for(let pass=0;pass<14;pass++){
    if(rebuild)gather(s)
    if(!pass)unstack(g,s)
    let max=0
    for(let k=0;k<pairs.length;k+=2){
      const i=pass%2?pairs.length-2-k:k,a=pairs[i],b=pairs[i+1]
      if(!overlap(a,b,hit))continue
      max=Math.max(max,hit.depth)
      separate(g,a,b,hit,pass===0)
    }
    for(let i=0;i<walls.length;i+=2){
      const a=walls[i],b=walls[i+1]
      if(!contact(a,b,hit))continue
      const p=hit.depth+.001
      if(shift(g,a,-hit.x*p,-hit.z*p))max=Math.max(max,hit.depth)
    }
    if(max<.0005)break
    rebuild=max>.5||pass%4===3
  }
}
