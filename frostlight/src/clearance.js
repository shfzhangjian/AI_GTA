import {Quaternion} from 'three'
import {clamp,V,pi,cos,sin,abs,min,max,hypot} from './shared.js'

// Narrow phase. Capsules follow animated sleeves, gloves, boots, blades and
// bindings. Projection onto the two *finite* segments includes their end caps.
const u=V(),v=V(),w=V(),normal=V(),probe=V(),down=V(0,-1,0)
function shape(a,b,r,part){return {a,b,r,part}}
function distance(a,b){
  u.subVectors(a.b,a.a);v.subVectors(b.b,b.a);w.subVectors(a.a,b.a)
  const aa=u.lengthSq(),bb=u.dot(v),cc=v.lengthSq(),dd=u.dot(w),ee=v.dot(w)
  const det=aa*cc-bb*bb
  let s=det>1e-11?clamp((bb*ee-cc*dd)/det):0
  const t=cc<1e-11?0:clamp((bb*s+ee)/cc)
  s=aa<1e-11?0:clamp((bb*t-dd)/aa)
  normal.copy(w).addScaledVector(u,s).addScaledVector(v,-t)
  return normal.length()-a.r-b.r
}
function nearby(a,b){
  const r=a.r+b.r+.015
  for(const k of ['x','z','y']){
    if(max(a.a[k],a.b[k])+r<min(b.a[k],b.b[k])||min(a.a[k],a.b[k])-r>max(b.a[k],b.b[k]))return false
  }
  return true
}
function makeBody(person){
  const pts=Array.from({length:41},()=>V()),shell=[]
  function add(i,j,r,part){shell.push(shape(pts[i],pts[j],r,part))}
  add(33,34,.229,'coat');add(7,8,.139,'head')
  for(let j=0;j<2;j++){
    add(23+j,25+j,.111,'leg')
    add(25+j,27+j,.098,'shin')
    add(29+j,31+j,.099,'boot')
    add(11+j,13+j,.101,'sleeve')
    add(13+j,15+j,.088,'cuff')
    add(15+j,19+j,.081,'hand')
  }
  const normal=shell.length
  for(let j=0;j<2;j++)add(35+j,37+j,.076,'board')
  const sticks=[0,1].map(()=>shape(V(),V(),.029,'pole'))
  return {person,pts,shell,normal,sticks,extra:[],neighbors:[],static:[],position:V(),inv:new Quaternion(),q:new Quaternion(),last:[V(),V()]}
}
function build(a){
  const {person,pts,q,position,scale}=a
  for(let i=0;i<33;i++)pts[i].copy(person.landmarks[i]).multiplyScalar(scale).applyQuaternion(q).add(position)
  pts[33].lerpVectors(pts[23],pts[24],.5);pts[34].lerpVectors(pts[11],pts[12],.5)
  if(a.id===2){
    for(let j=0;j<2;j++){
      const x=j?.15:-.15,base=a.gear.position
      pts[35+j].set(x,.08,-.978).applyQuaternion(q).add(base)
      pts[37+j].set(x,.046,.79).applyQuaternion(q).add(base)
    }
  }
}
function parts(a){
  return a.id===2?a.shell:a.shell.slice(0,a.normal)
}
function translate(a,dx,dz,dt){
  const {p,id}=a
  const root=a.person.root
  if(a.guest){
    if(a.guest.group){
      a.guest.group.position.x+=dx;a.guest.group.position.z+=dz
      a.guest.point.copy(a.guest.group.position)
      if(id===3){a.guest.avoidX=(a.guest.avoidX||0)+dx;a.guest.avoidZ=(a.guest.avoidZ||0)+dz}
      if(id===2)a.guest.dodge+=dx
    }else{
      root.position.x+=dx;root.position.z+=dz
      a.guest.shade.position.x+=dx;a.guest.shade.position.z+=dz
    }
  }else{
    if(id===-1){
      const q=probe.copy(root.position)
      q.x+=dx;q.z+=dz;a.land.collide(q,.565)
      dx=q.x-root.position.x;dz=q.z-root.position.z
    }
    if(!a.remote){
      if(id===-1){p.pos.x+=dx;p.pos.z+=dz}
      else if(!p.done){
        p.run.sim.contact?.(dx,dz,dt)
        for(const pt of [p.state.position,p.state.ground,p.state.camera,p.state.target]){
          if(pt){pt.x+=dx;pt.z+=dz}
        }
      }
      p.camera.position.x+=dx;p.camera.position.z+=dz
    }
    for(const item of [root,p.shade,a.gear]){
      if(item){item.position.x+=dx;item.position.z+=dz}
    }
  }
  a.position.x+=dx;a.position.z+=dz
  for(const pt of a.pts){pt.x+=dx;pt.z+=dz}
}
function pair(a,b,dt){
  const ski=a.id===2||b.id===2
  let mag=0,nx=0,nz=0
  for(const c of a.hull)for(const other of b.hull){
    if(!nearby(c,other))continue
    const d=distance(c,other)-.004
    if(d>=-.0007||-d<=mag)continue
    const ax=a.position.x-b.position.x,az=a.position.z-b.position.z
    const l=hypot(normal.x,normal.z)
    if(ski){nx=ax===0?(a.key<b.key?-1:1):Math.sign(ax);nz=0}
    else if(l<.003||normal.x*ax+normal.z*az<0){
      const len=hypot(ax,az)
      nx=len>1e-5?ax/len:1;nz=len>1e-5?az/len:0
    }else{nx=normal.x/l;nz=normal.z/l}
    mag=-d
  }
  if(mag<.0007)return false
  const share=a.guest&&!b.guest?.88:b.guest&&!a.guest?.12:.5
  const step=min(.16,mag+.003)
  translate(a,nx*step*share,nz*step*share,dt)
  translate(b,-nx*step*(1-share),-nz*step*(1-share),dt)
  return true
}
function posts(a,dt){
  let worst=0,dx,dz
  for(const c of a.hull)for(const b of a.static){
    if(!nearby(c,b))continue
    const gap=distance(c,b)-.004
    if(gap<-.001&&-gap>worst){
      worst=-gap
      const l=max(.001,hypot(normal.x,normal.z))
      if(a.id===2){dx=a.position.x>b.a.x?1:-1;dz=0}
      else {dx=normal.x/l;dz=normal.z/l}
    }
  }
  if(!worst)return false
  translate(a,dx*(worst+.002),dz*(worst+.002),dt)
  return true
}
function arms(a){
  const {person}=a
  if(!person.resolve)return
  let moved=false
  for(let j=0;j<2;j++){
    const hand=a.shell[7+j*6]
    let deepest=.0006,x=0,y=0,z=0
    function check(c){
      if(!nearby(hand,c))return
      const d=-distance(hand,c)
      if(d<=deepest)return
      normal.normalize()
      deepest=d;x=normal.x*d;y=normal.y*d;z=normal.z*d
    }
    for(const c of a.hull)if(c.part==='shin'||c.part==='leg'||c.part==='board')check(c)
    for(const b of a.neighbors)for(const c of b.hull)check(c)
    for(const c of a.static)check(c)
    if(a.id===-1){
      for(const point of [hand.a,hand.b]){
        probe.copy(point);a.land.collide(probe,.095);probe.sub(point)
        const depth=probe.length()
        if(depth>deepest){deepest=depth;x=probe.x;y=0;z=probe.z}
      }
    }
    if(deepest<=.0006)continue
    const correction=probe.set(x,y,z).applyQuaternion(a.inv).clampLength(0,.12)
    person.landmarks[15+j].addScaledVector(correction,1/a.scale);moved=true
  }
  if(moved){person.resolve();build(a)}
}


const end=V(),dir=V(),trial=V(),aim=V(),candidate=shape(V(),V(),.03,'pole')
const basket=shape(V(),V(),.066,'basket')
const bearings=[0,.16,-.16,.34,-.34,.58,-.58,.91,-.91,1.27,-1.27,1.72,-1.72,2.18,-2.18,2.68,-2.68,pi]
const heights=[0,.14,.35,.65,.95,1.35]
function poles(a,floor){
  for(let j=0;j<2;j++){
    const bone=a.person.bones[14+j]
    const stick=a.sticks[j]
    const origin=stick.a.copy(bone.position).multiplyScalar(a.scale).applyQuaternion(a.q).add(a.position)
    const base=dir.copy(down).applyQuaternion(bone.quaternion)
    const length=1.16*a.scale,phase=Math.atan2(base.x,base.z),s=j?1:-1
    let best=Infinity
    const previous=a.last[j]
    const obstacles=a.extra
    obstacles.length=0
    for(const h of a.hull)if(h!==a.shell[7+j*6]&&h!==a.shell[6+j*6])obstacles.push(h)
    for(const b of a.neighbors){
      obstacles.push(...b.hull)
      if(b.key<a.key&&b.id===2)obstacles.push(...b.sticks)
    }
    if(j)obstacles.push(a.sticks[0])
    obstacles.push(...a.static)
    candidate.a.copy(origin)
    for(const dh of heights){
      const yy=min(.63,base.y+dh),spread=Math.sqrt(max(.0001,1-yy*yy))
      for(const angle of bearings){
        const phi=phase+s*angle
        trial.set(spread*sin(phi),yy,spread*cos(phi))
        let cost=trial.distanceToSquared(base)+.55*trial.distanceToSquared(previous)
        if(cost>best)continue
        aim.copy(trial).applyQuaternion(a.q)
        end.copy(origin).addScaledVector(aim,length)
        candidate.b.copy(end)
        basket.a.copy(origin).addScaledVector(aim,length*.93);basket.b.copy(basket.a)
        let penetration=max(0,floor(end.z)+.014-end.y,floor(basket.a.z)+.068-basket.a.y)
        for(const h of obstacles){
          if(nearby(candidate,h))penetration=max(penetration,-distance(candidate,h))
          if(nearby(basket,h))penetration=max(penetration,-distance(basket,h))
          if(cost+penetration*800>best)break
        }
        cost+=penetration*800
        if(cost<best){best=cost;stick.b.copy(end)}
        if(best<.0001)break
      }
      if(best<.0001)break
    }
    previous.subVectors(stick.b,origin).normalize().applyQuaternion(a.inv)
    bone.quaternion.setFromUnitVectors(down,previous)
  }
}
function courseGeometry(track){
  const path=Array.from({length:track.length+1},(_,s)=>track.at(s))
  const posts=[]
  for(const g of track.gates)for(const i of [-1,1]){
    const foot=track.at(g.s,g.mid+g.rad*i)
    posts.push(shape(foot,foot.clone().add(V(0,2.75,0)),.085,'flag'))
  }
  for(let s=0;s<track.length;s+=7)for(const j of [-1,1]){
    const a=track.at(s,track.half*j),b=track.at(min(track.length,s+7),track.half*j)
    posts.push(shape(a,a.clone().add(V(0,1.63,0)),.115,'rail'))
    for(const y of [.48,.89])posts.push(shape(a.clone().add(V(0,y,0)),b.clone().add(V(0,y,0)),.063,'rail'))
  }
  function floor(z){
    let i=0,k=track.length
    while(k-i>1){const m=i+k>>1;if(path[m].z<z)i=m;else k=m}
    const a=path[i],b=path[k]
    return a.y+(b.y-a.y)*clamp((z-a.z)/(b.z-a.z))
  }
  return {posts,floor}
}
function rinkGeometry(){
  const result=[]
  const point=(a,h)=>V(43+23*cos(a),h,31+15*sin(a))
  for(let k=0;k<72;k++){
    if(k>33&&k<38)continue
    const a=k*pi/36,b=(k+1)*pi/36
    result.push(shape(point(a,0),point(a,1.15),.085,'rail'))
    for(const h of [.18,.47,.91])result.push(shape(point(a,h),point(b,h),.058,'rail'))
  }
  for(let i=0;i<12;i++)for(const r of [-3.2,3.2]){
    const a=pi+i*pi/6,b=V(43+(18+r)*cos(a),0,31+(10+r)*sin(a))
    result.push(shape(b,b.clone().add(V(0,.38,0)),.171,'cone'))
  }
  return result
}
function fitSlope(p,floor,remote){
  const root=p.person.root,gear=p.gear[2]
  let lift=0
  for(const x of [-.218,.218])for(const [z,y] of [[-.946,.079],[-.875,.036],[-.77,.011],[-.6,.009],[-.29,.012],[0,.016],[.29,.013],[.67,.008],[.76,.011],[.82,.025]]){
    probe.set(x,y,z).applyQuaternion(gear.quaternion).add(gear.position)
    lift=max(lift,floor(probe.z)-probe.y+.002)
  }
  if(lift>0)gear.position.y+=lift
  // The boots are offset along the surface normal, including when the skis
  // turn broadside across a steep pitch.
  if(!remote)root.position.set(0,.096,0).applyQuaternion(root.quaternion).add(gear.position)
}
export function clearances(land){
  const {floor,posts:flags}=courseGeometry(land.tracks[2]),rim=rinkGeometry()
  const actors=[],pairs=[],cache=new WeakMap()
  function add(person,key,id,p,remote,guest){
    let a=cache.get(person)
    if(!a){a=makeBody(person);cache.set(person,a)}
    const r=person.root
    a.id=id;a.key=key;a.guest=guest;a.p=p;a.remote=remote;a.land=land
    a.gear=id===2?guest?.gear||p.gear[2]:null
    if(id===2&&!guest)fitSlope(p,floor,remote)
    a.position.copy(r.position);a.q.copy(r.quaternion);a.scale=r.scale.x
    if(guest?.group){
      a.position.applyQuaternion(guest.group.quaternion).add(guest.group.position)
      a.q.premultiply(guest.group.quaternion)
      if(id===2)a.gear=guest.group
    }
    a.inv.copy(a.q).invert()
    a.static.length=a.neighbors.length=0
    if(id===2||id===3)for(const post of id===2?flags:rim){
      if(max(post.a.z,post.b.z)<a.position.z-2.35||min(post.a.z,post.b.z)>a.position.z+2.35)continue
      if(max(post.a.x,post.b.x)<a.position.x-2.35||min(post.a.x,post.b.x)>a.position.x+2.35)continue
      a.static.push(post)
    }
    a.hull=parts(a);actors.push(a);build(a)
  }
  function update(players,peers,dt){
    actors.length=pairs.length=0
    for(const p of players){
      const id=p.run?.g.id??-1
      if(id===-1||id===2||id===3)add(p.person,p.i,id,p,false)
    }
    if(!players.length)return
    for(const p of peers)if(p.game===-1||p.game===2||p.game===3)add(p.person,p.i,p.game,p,true)
    const count=actors.length
    if(!count)return
    for(let i=0;i<land.crowd.length;i++){
      const g=land.crowd[i]
      if(actors.some(a=>a.key<4&&a.position.distanceToSquared(g.npc.root.position)<4.7**2))add(g.npc,8+i,-1,null,false,g)
    }
    for(const g of land.sportCrowd||[])if(g.visible&&(g.id===2||g.id===3)&&actors.some(a=>a.key<4&&a.position.distanceToSquared(g.point)<5**2))add(g.npc,50+g.index,g.id,null,false,g)
    actors.sort((a,b)=>a.key-b.key)
    for(let i=0;i<actors.length;i++)for(let j=0;j<i;j++){
      const a=actors[i],b=actors[j]
      if(a.position.distanceToSquared(b.position)>3.5**2)continue
      a.neighbors.push(b);b.neighbors.push(a)
      pairs.push(a,b)
    }
    for(const a of actors)arms(a)
    for(let k=0;k<8;k++){
      let moved=false
      for(let i=0;i<pairs.length;i+=2)if(pair(pairs[i],pairs[i+1],dt))moved=true
      for(const a of actors)if(a.static.length&&posts(a,dt))moved=true
      if(!moved)break
    }
    for(const a of actors)if(a.id===2)poles(a,floor)
  }
  // QA can query the final separation without mutating any physical state.
  update.audit=()=>{
    const out={body:5,pole:5,board:5,fixture:5,basket:5}
    for(const a of actors){
      const list=a.id===2?[...a.hull,...a.sticks]:a.hull
      for(const c of list){
        for(const h of a.static)out.fixture=min(out.fixture,distance(c,h))
        for(const b of a.neighbors)if(a.key<b.key){
          const test=b.id===2?[...b.hull,...b.sticks]:b.hull
          for(const h of test){
            const k=c.part==='pole'||h.part==='pole'?'pole':c.part==='board'||h.part==='board'?'board':'body'
            out[k]=min(out[k],distance(c,h))
          }
        }
      }
      if(a.id===2)for(const stick of a.sticks){
        probe.lerpVectors(stick.a,stick.b,.93)
        out.basket=min(out.basket,probe.y-floor(probe.z)-.067)
      }
    }
    return out
  }
  update.bodies=actors;update.floor=floor
  return update
}
