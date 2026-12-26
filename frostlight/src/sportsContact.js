import {abs,atan2,clamp,cos,exp,gap,hypot,max,min,pi,sin} from './shared.js'

// Solve the shared contact layer after all players moved. A network peer is
// interpolated skeleton data, not an authority over local clocks or gate scores.
// Feed corrections into local simulation bodies. Peer snapshots have damped
// offsets for presentation only; their owners integrate their physical response.
const cones=[]
for(let k=0;k<12;k++)for(const r of [-3.2,3.2]){
  const a=k*pi/6
  cones.push([43+(18+r)*cos(a),31+(10+r)*sin(a)])
}

// Positive side means the body's local +X, regardless of travel direction.
export function impact(yaw,nx,nz,closing,kind){
  if(closing<1.12)return
  return {side:cos(yaw)*nx-sin(yaw)*nz<0?-1:1,strength:clamp(closing*(kind==='player'?.18:.15)),kind}
}
function strike(a,nx,nz,closing,kind,other=-1){
  if(!a.dynamic||a.p.reaction?.fall||!Number.isFinite(closing)||closing<1.12||a.hit?.closing>=closing)return
  a.hit={nx,nz,closing,kind,other}
}
function collide(a,b,nx,nz){
  // Coasting finishers and stalled network snapshots yield their space, but
  // a frozen pose cannot reliably supply the velocity for a knockdown.
  if(a.yielding||b.yielding)return
  const closing=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz
  strike(a,nx,nz,closing,'player',b.id)
  strike(b,-nx,-nz,closing,'player',a.id)
}

// The first machine to see a collision may send its already-separated pose.
// Accept the matching impulse once, only within reach of that same skater.
// Omit the recipient on this response so a hit cannot bounce over the LAN.
function receiveHit(pack,id){
  for(const peer of pack){
    if(!peer.remote||peer.yielding||peer.p.age>.2)continue
    const r=peer.p.reaction
    if(!r||r.kind!=='player'||r.age>.27||r.other<0)continue
    const a=pack.find(b=>b.id===r.other&&b.dynamic)
    if(!a||a.p.safety>0||a.p.reaction&&(a.p.reaction.fall||!r.fall))continue
    const dx=a.x-peer.x,dz=a.z-peer.z,d=hypot(dx,dz)
    if(d<.001||d>(id===2?3.25:2.25))continue
    strike(a,dx/d,dz/d,r.strength/.18,'player')
  }
}

// Horizontal sections of the equipment and the fallen upper body. Soft
// round ends let the skis slide past each other without corner snagging.
function footprint(a,id){
  const c=cos(a.yaw),s=sin(a.yaw)
  const parts=id===2?[[-.86,.258],[-.49,.34],[-.16,.535],[0,.556],[.45,.352],[.88,.287]].map(([z,r])=>[s*z,c*z,r]):[[0,0,id===1?.885:.58]]
  const r=a.p.reaction
  if(r?.fall&&id!==1){
    const lean=r.side*.77*clamp(min(r.age/.24,(r.duration-r.age)/.35))
    parts.push([c*lean,-s*lean,.59])
  }
  return parts
}

function rink(pack){
  // Position-based disc contacts. Reproject onto the inner edge of the boards
  // every iteration, so a third skater cannot push the group through a rail.
  for(let pass=0;pass<14;pass++){
    let largest=0
    for(let i=0;i<pack.length;i++){
      const a=pack[i]
      for(let j=0;j<i;j++){
        const b=pack[j]
        if(abs(b.x-a.x)>2.8||abs(b.z-a.z)>2.8)continue
        for(const [ax,az,ar] of a.parts)for(const [bx,bz,br] of b.parts){
          let x=a.x+ax-b.x-bx,z=a.z+az-b.z-bz
          let d=hypot(x,z)
          if(d>=ar+br)continue
          if(d<1e-6){d=.0001;x=a.id<b.id?-.0001:.0001;z=0}
          if(!pass)collide(a,b,x/d,z/d)
          const mag=(ar+br-d)*.5/d
          a.x+=mag*x;a.z+=mag*z;b.x-=mag*x;b.z-=mag*z
          largest=max(largest,ar+br-d)
        }
      }
      for(let nPart=a.parts.length-1;nPart>=0;nPart--){
        const [px,pz]=a.parts[nPart]
        for(const [cx,cz] of cones){
          const dx=a.x+px-cx,dz=a.z+pz-cz
          if(abs(dx)>.64||abs(dz)>.64)continue
          const d=hypot(dx,dz)
          if(d<.64){
            const nx=d>1e-5?dx/d:1,nz=d>1e-5?dz/d:0
            if(!pass)strike(a,nx,nz,-nx*a.vx-nz*a.vz,'post')
            a.x+=nx*(.64-d);a.z+=nz*(.64-d)
            largest=max(largest,.64-d)
          }
        }
        const x=a.x+px-43,z=a.z+pz-31,n=hypot(x/22.1,z/14)
        if(n>1){a.x=43-px+x/n;a.z=31-pz+z/n;largest=max(largest,n-1)}
      }
    }
    if(largest<.0002)break
  }
}

function course(track){
  const {at,length,gates,half,tube}=track
  // Invert the monotonically increasing Z coordinate of the centreline once.
  // Remote clients know position but do not receive private course progress.
  const path=Array.from({length:length+1},(_,i)=>at(i))
  const posts=gates.flatMap(g=>[-1,1].map(side=>({z:path[g.s].z,x:path[g.s].x,offset:g.mid+g.rad*side})))
  const limit=half-(tube?1.08:.975)
  return function solve(pack,dt){
    for(const a of pack){
      let l=0,r=length
      while(r-l>1){
        const m=(l+r)>>1
        if(path[m].z<a.z)l=m;else r=m
      }
      const p=path[l],q=path[r]
      const x=p.x+(q.x-p.x)*clamp((a.z-p.z)/(q.z-p.z))
      a.lo=x-limit;a.hi=x+limit
      if(!tube){
        const tangent=(q.x-p.x)/(q.z-p.z)
        for(const [dx,dz,radius] of a.parts){
          const margin=half-radius-.13
          a.lo=max(a.lo,x-margin-dx+tangent*dz)
          a.hi=min(a.hi,x+margin-dx+tangent*dz)
        }
        const side=a.x<a.lo?1:a.x>a.hi?-1:0
        if(side)strike(a,side,0,-side*(a.vx-a.vz*tangent),'rail')
      }
      a.x=clamp(a.x,a.lo,a.hi)
      // Plan the pass ahead, in the bend's local frame. This gives a tightly
      // packed group time to split around a gate instead of snapping sideways.
      a.posts=[]
      for(const post of posts){
        const ahead=post.z-a.z
        if(ahead>6.8||ahead< -1.8)continue
        const cx=post.x+post.offset
        const guide=x+post.offset,w=(tube?1.02:.89)*clamp(1.25+ahead)
        let left=guide-w,right=guide+w
        if(!tube)for(const [dx,dz,r] of a.parts){
          const z=dz-ahead
          if(abs(z)>r+.08)continue
          const span=Math.sqrt((r+.08)**2-z*z)
          left=min(left,cx-dx-span);right=max(right,cx-dx+span)
          const lateral=a.x+dx-cx
          if(abs(lateral)<span){
            const d=max(.001,hypot(z,lateral))
            strike(a,lateral/d,z/d,-(a.vx*lateral+a.vz*z)/d,'post')
          }
        }
        if(right>left){
          a.posts.push([left,right])
          a.nearPost=abs(ahead)<1.75
        }
      }
    }
    // Longitudinal order is free. Side by side, keep the order of the last
    // visible footprints. Intervals shrink continuously as a faster rider passes.
    pack.sort((a,b)=>a.x-b.x||a.id-b.id)
    for(let i=0;i<pack.length;i++){
      const a=pack[i]
      a.gaps=[]
      for(let j=0;j<i;j++){
        const b=pack[j]
        let gap=0
        if(abs(a.z-b.z)<3.5){
          for(const [ax,az,ar] of a.parts)for(const [bx,bz,br] of b.parts){
            const dz=a.z+az-b.z-bz,r=ar+br
            if(abs(dz)>=r)continue
            gap=max(gap,bx-ax+Math.sqrt(r*r-dz*dz))
          }
          if(!tube&&gap>a.x-b.x){
            const nx=a.x-b.x,nz=a.z-b.z,d=hypot(nx,nz)
            if(d>.00001)collide(a,b,nx/d,nz/d)
          }
        }
        a.gaps[j]=gap
      }
    }
    // Share the displacement symmetrically before applying hard constraints.
    for(let pass=0;pass<6;pass++){
      let moving=false
      for(let i=0;i<pack.length;i++){
        const b=pack[i]
        for(let j=0;j<i;j++){
          const a=pack[j],overlap=b.gaps[j]-(b.x-a.x)
          if(!b.gaps[j]||overlap<.0002)continue
          a.x=max(a.lo,a.x-overlap*.5);b.x=min(b.hi,b.x+overlap*.5)
          moving=true
        }
      }
      if(!moving)break
    }
    // Reserve sufficient space even when an entire group is crowded against a
    // snowbank. Two directional passes also cover non-adjacent overtakers.
    function reserve(avoidPosts){
      for(let i=pack.length-1;i>=0;i--){
        const a=pack[i]
        let x=a.hi
        for(let j=i+1;j<pack.length;j++)if(pack[j].gaps[i])x=min(x,pack[j].edge-pack[j].gaps[i])
        if(avoidPosts)for(const [left,right] of a.posts)if(x>left&&x<right)x=left
        if(x<a.lo-1e-6)return false
        a.edge=x
      }
      return true
    }
    function project(avoid){
      if(!reserve(avoid))return
      for(let i=0;i<pack.length;i++){
        const a=pack[i]
        let lo=a.lo
        for(let j=0;j<i;j++)if(a.gaps[j])lo=max(lo,pack[j].x+a.gaps[j])
        a.x=clamp(a.x,lo,a.edge)
        if(avoid)for(const [left,right] of a.posts){
          if(a.x>left&&a.x<right)a.x=right>a.edge||(left>=lo&&a.x-left<right-a.x)?left:right
        }
      }
    }
    if(pack.some(a=>a.posts.length)){
      for(const a of pack)a.base=a.x
      project(true)
      const move=7.6*dt
      for(const a of pack)a.x=a.base+clamp(a.x-a.base,-move,move)
      // In the last board length the pole is a hard constraint. Retain the
      // soft approach for posts that are still several metres ahead.
      if(!tube&&pack.some(a=>a.nearPost)){
        for(const a of pack)if(!a.nearPost)a.posts=[]
        project(true)
      }
    }
    project(false)
  }
}

export function sportsContacts(tracks){
  const solve=[null,course(tracks[1]),course(tracks[2]),rink]
  const previous=new WeakMap()
  return function contacts(players,peers=[],dt=1/60){
    const groups=[[],[],[],[]],decay=exp(-dt*8.5)
    function add(p,remote){
      const id=remote?p.game:p.run?.g.id
      if(!solve[id]||(!remote&&!p.state)){previous.delete(p);return}
      const pos=remote?p.pos:p.state.position
      const old=previous.get(p)
      const dynamic=!remote&&!p.done&&p.run.sim?.contact
      const keep=!dynamic&&old&&old.id===id&&hypot(old.x-pos.x,old.z-pos.z)<5
      // Finishers keep any displacement as the following pack glides through.
      // Pulling them back to their exact finish coordinates can dam the line.
      // During a packet outage, repeated pulls towards an old snapshot can
      // pin a lapper behind stationary avatars. Let the pack nudge them aside
      // until fresh data arrives, then ease back to the new network positions.
      const staleSkater=id===3&&remote&&p.age>.32
      const weight=p.done||staleSkater?1:decay
      let x=pos.x+(keep?old.dx*weight:0),z=pos.z+(keep?old.dz*weight:0)
      let coast=0
      // Clear the finish arch under the player's own momentum. Only the owner
      // runs this glide; observers already receive the corrected transform.
      if(id===3&&!remote&&p.done){
        coast=(old?.coast||0)+dt
        const dx=35.7+1.65*p.i-x,dz=31-z
        const d=hypot(dx,dz)
        const speed=d<.12?0:min(9.3,2.5*d)
        const step=min(1,dt*speed/max(.001,d))
        x+=step*dx;z+=step*dz
        const yaw=p.person.root.rotation.y
        p.person.root.rotation.y+=gap(d>.32?atan2(-dx,-dz):0,yaw)*(1-exp(-dt*6))
        p.state.coasting=speed
        p.person.update?.('skate',(p.done.time||0)+coast,speed,0)
      }
      const yaw=p.person.root.rotation.y
      const speed=remote?(p.age>.32?0:p.b?.[5]||0):p.done?p.state.coasting||0:p.state.speed
      const vx=dynamic?p.state.vx:-speed*sin(yaw),vz=dynamic?p.state.vz:-speed*cos(yaw)
      const yielding=remote?p.age>.32||p.b?.[10]===1:!!p.done
      const a={p,remote,dynamic,coast,id:p.i,x,z,rawX:pos.x,rawZ:pos.z,yaw,vx,vz,yielding}
      a.parts=footprint(a,id)
      groups[id].push(a)
    }
    for(const p of players)add(p,false)
    for(const p of peers)add(p,true)
    for(let id=1;id<=3;id++){
      const pack=groups[id]
      if(!pack.length)continue
      solve[id](pack,dt)
      if(id!==1)receiveHit(pack,id)
      for(const a of pack){
        const {p,x,z,rawX,rawZ}=a
        previous.set(p,{id,x:rawX,z:rawZ,dx:x-rawX,dz:z-rawZ,coast:a.coast})
        if(a.dynamic){
          const sx=x-rawX,sz=z-rawZ
          if(a.hit){
            const {nx,nz,kind,closing,other}=a.hit
            p.impact?.({...impact(a.yaw,nx,nz,closing,kind),other})
          }
          a.dynamic(sx,sz,dt,a.hit)
          for(const point of [p.state.position,p.state.ground,p.state.camera,p.state.target]){
            if(point){point.x+=sx;point.z+=sz}
          }
        }
        const pos=p.person.root.position,dx=x-pos.x,dz=z-pos.z
        if(abs(dx)+abs(dz)<1e-6)continue
        pos.x=x;pos.z=z
        for(const obj of [p.shade,p.gear[id],a.remote?p.tag:p.camera]){
          if(obj){obj.position.x+=dx;obj.position.z+=dz}
        }
      }
    }
  }
}
