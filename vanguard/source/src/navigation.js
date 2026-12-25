// Sparse broad phase, exact disk/segment tests and adaptive A*. No arrays
// proportional to the physical area of the map are allocated.
import {HALF_W,HALF_H,coastDistance,coastZ} from './maps.js'
const SIZE=192
const key=(a,b)=>a+b*65536
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
const sq=(a,b)=>a*a+b*b
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bin=x=>Math.floor(x/SIZE)
const nearby=(nav,x,z)=>nav.cells.get(key(bin(x),bin(z)))||[]
const signs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
function index(cells,o){
  const extent=o.r+176
  for(let x=bin(o.x-extent);x<=bin(o.x+extent);x++)
    for(let z=bin(o.z-extent);z<=bin(o.z+extent);z++){
      const k=key(x,z)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(o)
    }
}
export function makeNav(map){
  const cells=new Map()
  for(const o of map.obstacles)index(cells,o)
  return {cells,map,sea:Number.isFinite(coastZ(map,0)),epoch:0,buildings:[]}
}
export function updateNav(nav,buildings){
  // Construction is much more frequent than demolition.
  if(buildings.length===nav.buildings.length+1&&nav.buildings.every((e,i)=>buildings[i]===e)){
    index(nav.cells,buildings.at(-1))
  }else{
    nav.cells.clear()
    for(const e of nav.map.obstacles)if(!e.bid||!nav.fallen?.has(e.bid))index(nav.cells,e)
    for(const e of buildings)index(nav.cells,e)
  }
  nav.buildings=buildings.slice()
  nav.epoch++
}
export function hasCover(nav,x,z,r){
  return nearby(nav,x,z).some(o=>!o.kind&&!o.islet&&sq(x-o.x,z-o.z)<=(r+o.r+2.4)**2)
}
function side(nav,x,z,r,sea){
  if(Math.abs(x)>HALF_W-r||Math.abs(z)>HALF_H-r)return false
  if(!nav.sea)return !sea
  if(nav.map.geo)return coastDistance(nav.map,x,z)*(sea?1:-1)>=r
  const gap=(z-coastZ(nav.map,x))*(sea?1:-1)
  if(gap<r)return false
  if(gap>r*4+1)return true
  for(const offset of [-.94,-.6,.6,.94]){
    if((z-coastZ(nav.map,x+offset*r))*(sea?1:-1)<r*Math.sqrt(1-offset*offset))return false
  }
  return true
}
export function canStand(nav,x,z,r,sea=false){
  if(!side(nav,x,z,r,sea))return false
  return !nearby(nav,x,z).some(o=>sq(x-o.x,z-o.z)<(r+o.r)**2)
}
export function nearestPoint(nav,x,z,r,sea=false,avoid){
  if(sea&&!nav.sea)return null
  x=clamp(x,r-HALF_W,HALF_W-r)
  z=clamp(z,r-HALF_H,HALF_H-r)
  if(nav.sea&&!nav.map.geo){
    const coast=coastZ(nav.map,x)
    z=sea?Math.max(z,coast+r+.3):Math.min(z,coast-r-.3)
  }
  const free=(a,b)=>canStand(nav,a,b,r,sea)&&!avoid?.(a,b)
  if(free(x,z))return {x,z}
  // Adaptive rings also handle editor obstacles hundreds of metres across.
  for(let d=Math.max(.55,r*.35);d<(nav.map.geo?21000:3200);d+=Math.max(.6,r*.32,d*.11)){
    const count=clamp(Math.ceil(6*d/Math.max(1,r*.65)),12,80)
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count,px=x+d*Math.cos(a),pz=z+d*Math.sin(a)
      if(free(px,pz))return {x:px,z:pz}
    }
  }
  return null
}
export function clearSegment(nav,x,z,tx,tz,r,sea){
  const dx=tx-x,dz=tz-z,d2=dx*dx+dz*dz,length=Math.sqrt(d2)
  const steps=Math.max(1,Math.ceil(length/96))
  // Every obstacle near this segment is present in one or more sampled
  // cells. Check its closest point analytically, even between samples.
  let prev
  for(let i=0;i<=steps;i++){
    const cells=nearby(nav,x+dx*i/steps,z+dz*i/steps)
    if(prev===cells)continue
    prev=cells
    for(const o of cells){
      const f=clamp(((o.x-x)*dx+(o.z-z)*dz)/(d2||1),0,1)
      if(sq(o.x-x-f*dx,o.z-z-f*dz)<(r+o.r)**2)return false
    }
  }
  if(!side(nav,tx,tz,r,sea))return false
  if(nav.sea){
    const n=Math.ceil(length/10)
    for(let i=1;i<n;i++)if(!side(nav,x+dx*i/n,z+dz*i/n,r,sea))return false
  }
  return true
}

function search(nav,start,end,r,sea,size,limit){
  const frontier=[],visited=new Map()
  function push(x,z,parent,g){
    const k=key(Math.round((x-start.x)/size),Math.round((z-start.z)/size))
    if(visited.get(k)?.g<=g)return
    if(parent&&!clearSegment(nav,parent.x,parent.z,x,z,r,sea))return
    const h=Math.hypot(end.x-x,end.z-z)
    const node={x,z,k,g,h,parent,score:g+1.18*h}
    visited.set(k,node)
    let i=frontier.length
    while(i>0){
      const p=(i-1)>>1
      if(frontier[p].score<=node.score)break
      frontier[i]=frontier[p]
      i=p
    }
    frontier[i]=node
  }
  push(start.x,start.z,null,0)
  let best=null
  while(frontier.length&&limit-->0){
    const node=frontier[0],tail=frontier.pop()
    if(frontier.length){
      let i=0
      while(i*2+1<frontier.length){
        let j=i*2+1
        if(j+1<frontier.length&&frontier[j+1].score<frontier[j].score)j++
        if(frontier[j].score>=tail.score)break
        frontier[i]=frontier[j]
        i=j
      }
      frontier[i]=tail
    }
    if(visited.get(node.k)!==node)continue
    if(!best||node.h<best.h)best=node
    if(node.h<size*2.1&&clearSegment(nav,node.x,node.z,end.x,end.z,r,sea)){
      best={...end,parent:node,h:0}
      break
    }
    for(const [i,j] of signs)push(node.x+size*i,node.z+size*j,node,node.g+size*(i&&j?Math.SQRT2:1))
  }
  const path=[]
  while(best?.parent){path.push({x:best.x,z:best.z});best=best.parent}
  return path.reverse()
}

export function route(nav,u,x,z){
  const sea=!!u.naval||u.kind==='boat',r=u.r
  const end=nearestPoint(nav,x,z,r,sea)
  if(!end)return []
  const visible=(a,b)=>clearSegment(nav,a.x,a.z,b.x,b.z,r,sea)
  if(visible(u,end))return [end]
  const long=dist(u,end)>280
  let nodes=search(nav,u,end,r,sea,long?48:Math.max(2.6,Math.min(16,r)),long?7500:2400)
  if(long){
    // A source wedged in a base courtyard may need a few precise initial
    // bends before reaching a 48-unit road. Likewise refine the final leg.
    if(!nodes.length){
      const dx=end.x-u.x,dz=end.z-u.z,scale=110/Math.hypot(dx,dz)
      const first=nearestPoint(nav,u.x+dx*scale,u.z+dz*scale,r,sea)
      if(first)nodes=search(nav,u,first,r,sea,4,1200)
      if(nodes.length)nodes.push(...search(nav,nodes.at(-1),end,r,sea,48,7500))
    }
    if(nodes.length&&dist(nodes.at(-1),end)>.2&&dist(nodes.at(-1),end)<180)
      nodes.push(...search(nav,nodes.at(-1),end,r,sea,5,2200))
  }
  const result=[]
  let start=u
  for(let i=0;i<nodes.length;i++){
    for(let j=Math.min(nodes.length-1,i+22);j>i;j--)
      if(visible(start,nodes[j])){i=j;break}
    result.push(nodes[i])
    start=nodes[i]
  }
  return result
}
