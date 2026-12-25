// One immutable plan per lot. Coordinates below are local to the building.
// A stair flight changes direction on each landing. Each opening belongs to
// the ceiling over a flight, so moving up never puts the camera in a slab.
export const flight=2.85, laneWidth=1.65, west=2.35, east=west+laneWidth*2
export const lane=f=>west+(.5+(f&1))*laneWidth
export const run=f=>f%2?-1:1
export const halfDoor=.98
export const normals=[[1,0],[0,1],[-1,0],[0,-1]]
const plans=new WeakMap()
export function plan(b){
  if(plans.has(b))return plans.get(b)
  const roof=Math.max(2,1+Math.floor((b.h-4.2)/2.54))
  const Y=Array.from({length:roof+1},(_,i)=>i===0?.24:4.2+(b.h-4.2)*(i-1)/(roof-1))
  const walls=[],W=b.w/2,D=b.d/2
  // Every cell is either solid, an opening with a windowsill, or a lintel
  // over a door. Shell and partitions use the same address for damage.
  function wall(x,z,w,d,kind,wall=-1){
    walls.push({x,z,w,d,kind,wall,part:walls.length})
  }
  for(let side=0;side<4;side++){
    const [dx,dz]=normals[side],span=dx?D:W-.27
    const append=(t,len,kind)=>wall(dx*(W-.135)-dz*t,dz*(D-.135)+dx*t,
      dx?.27:len,dx?len:.27,kind,side)
    for(const s of [-1,1]){
      append((span+4.5)*s/2,span-4.5,'wall')
      append(s*3,3,'window')
    }
    append(0,3,'portal')
  }
  // West rooms have individual doors from the central hall, eastern
  // offices adjoin the two stair landings.
  const partitions=(at,start,end,doors,alongZ)=>{
    let left=start
    const segment=(lo,hi,kind)=>{
      const t=(lo+hi)/2
      if(hi-lo>.01)wall(alongZ?at:t,alongZ?t:at,alongZ?.16:hi-lo,alongZ?hi-lo:.16,kind)
    }
    for(const d of doors){
      segment(left,d-halfDoor,'wall')
      segment(d-halfDoor,d+halfDoor,'door')
      left=d+halfDoor
    }
    segment(left,end,'wall')
  }
  partitions(-2.14,-D+.27,D-.27,[-4.3,0,4.3],true)
  for(const s of [-1,1]){
    partitions(s*2.05,-W+.27,-2.22,[],false)
    partitions(s*5.45,2.12,W-.27,[4.04],false)
    partitions(2.04,s<0?-D+.27:5.37,s<0?-5.37:D-.27,[],true)
  }
  const result={roof,Y,walls,W,D}
  plans.set(b,result)
  return result
}
export const door=(p,f)=>p.kind==='door'||p.kind==='portal'&&!f
export const windowCell=p=>p.kind==='window'||p.kind==='portal'
export const holeKey=(f,p)=>f*128+p.part
export function gaps(g,b){return g.urban.holes.get(b.bid)}
const overlaps=(x,z,p,r)=>Math.abs(p.x-x)<p.w/2+r&&Math.abs(p.z-z)<p.d/2+r
export const blocked=(a,holes,f,x,z,r=.33)=>{
  if(Math.abs(x)>a.W-r||Math.abs(z)>a.D-r)return true
  for(const p of a.walls){
    if(f===a.roof&&p.wall<0||!overlaps(x,z,p,r)||holes?.has(holeKey(f,p)))continue
    if(!door(p,f))return true
    if((p.w>p.d?Math.abs(p.x-x):Math.abs(p.z-z))>halfDoor-r)return true
  }
  return false
}
function flightAt(a,f,x,z){
  if(Math.abs(z)>=flight)return
  for(const i of [f,f-1])if(i>=0&&i<a.roof&&Math.abs(x-lane(i))<=laneWidth/2)return i
}
// A flight is accessible only from its two ends. The rail prevents a
// sideways escape at mid-height, even for diagonal sprint input.
export function walk(g,u,b,dx,dz){
  const a=plan(b),holes=gaps(g,b)
  let x=u.x-b.x,z=u.z-b.z,f=u.floor
  const attempt=(px,pz)=>{
    const i=u.stairs?f:flightAt(a,f,px,pz)
    if(i!=null){
      if(!u.stairs&&(Math.abs(z)<flight||Math.sign(z)*run(i)!==(i===f?-1:1)))return false
      if(Math.abs(px-lane(i))>laneWidth/2-.28)return false
      if(Math.abs(pz)<flight){
        u.stairs=true;f=i
        x=px;z=pz;return true
      }
      f=i+(pz*run(i)>0?1:0)
      u.stairs=false
    }
    if(Math.abs(pz)<flight+.23&&px>west-.28&&px<east+.28){
      if(f===a.roof&&Math.abs(px-lane(f-1))>laneWidth/2+.28){/* solid roof beside hatch */}
      else if(Math.abs(px-lane(f))>laneWidth/2-.28&&Math.abs(px-lane(f-1))>laneWidth/2-.28)return false
      else if(Math.abs(pz)<flight)return false
    }
    if(blocked(a,holes,f,px,pz))return false
    x=px;z=pz;return true
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19))
  let moved=false
  for(let i=0;i<n;i++){
    if(dx&&attempt(x+dx/n,z))moved=true
    if(dz&&attempt(x,z+dz/n))moved=true
  }
  const t=u.stairs?.5+run(f)*z/(flight*2):0
  u.floor=f;u.roof=f===a.roof
  u.y=(b.y||0)+a.Y[f]+(t?(a.Y[f+1]-a.Y[f])*t:0)
  u.x=x+b.x;u.z=z+b.z
  return moved
}
const axis=(a,d,min,max)=>d>0?(min-a)/d:d<0?(max-a)/d:a<min||a>max?Infinity:-Infinity
// Cast a line from the eye to the closest piece of masonry, partition,
// stair tread or slab. Horizontal distance is the same parameter as sim.js.
export function cast(g,u,dx,dz,slope,max,sy){
  if(!u.garrison)return max
  const b=g.map.city.buildings[u.garrison-1],a=plan(b),holes=gaps(g,b)
  const x=u.x-b.x,z=u.z-b.z,y=sy-(b.y||0)
  const limit=Math.min(max,Math.hypot(b.w,b.d)+1)
  const low=Math.min(y,y+slope*limit),high=Math.max(y,y+slope*limit)
  const box=(cx,cz,w,d,base,top)=>{
    if(low>top||high<base)return
    const t=Math.max(0,axis(x,dx,cx-w/2,cx+w/2),axis(z,dz,cz-d/2,cz+d/2),axis(y,slope,base,top))
    if(t>=max)return
    if(t<=Math.min(-axis(x,-dx,cx-w/2,cx+w/2),-axis(z,-dz,cz-d/2,cz+d/2),-axis(y,-slope,base,top)))max=t
  }
  for(let f=0;f<=a.roof;f++){
    const base=a.Y[f],roof=f===a.roof,top=roof?base+.7:a.Y[f+1]-.14
    if(low>top||high<base-.14)continue
    if(slope&&f){
      const t=(base-(slope>0?.14:0)-y)/slope
      if(t>0&&t<max){
        const X=x+dx*t,Z=z+dz*t
        if(Math.abs(X)<a.W&&Math.abs(Z)<a.D&&(Math.abs(Z)>flight||Math.abs(X-lane(f-1))>laneWidth/2))max=t
      }
    }
    for(const p of a.walls){
      if(roof&&p.wall<0||holes?.has(holeKey(f,p)))continue
      const {x:X,z:Z,w,d}=p
      if(roof||p.kind==='wall'){box(X,Z,w,d,base,top);continue}
      const entry=door(p,f),opening=entry?halfDoor:1.18
      if(!entry)box(X,Z,w,d,base,base+.73)
      box(X,Z,w,d,base+(entry?2.09:1.93),top)
      const side=(Math.max(w,d)/2-opening)
      if(side>.001)for(const s of [-1,1]){
        const delta=(opening+side*.5)*s
        box(X+(w>d?delta:0),Z+(d>w?delta:0),w>d?side:w,d>w?side:d,base,top)
      }
    }
    if(!roof){
      // Intersect the sloped underside and top of the step run.
      const rise=a.Y[f+1]-base,k=rise*run(f)/(2*flight)
      for(const h of [-.16,.07]){
        const t=(base+rise*.5+z*k+h-y)/(slope-dz*k)
        if(t>0&&t<max&&Math.abs(z+dz*t)<flight&&Math.abs(x+dx*t-lane(f))<laneWidth/2)max=t
      }
    }
  }
  return max
}
