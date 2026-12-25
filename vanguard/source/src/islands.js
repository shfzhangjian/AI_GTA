import {quartetBoard,quartetDistricts} from './quartet-map.js'
import {atlas} from "./island-data.js"
import {unzlibSync} from 'fflate'
import {addPortDistrict,addBeachDistrict,coastalWorks,trenchDistance} from './city.js'

const cols=768,rows=576,sx=17280/(cols-1),sz=12960/(rows-1)
const clamp=(v,m)=>Math.max(0,Math.min(v,m))
function sample(grid,x,z){
  const u=clamp((x+8640)/sx,cols-1),v=clamp((z+6480)/sz,rows-1)
  const i=Math.min(cols-2,u|0),j=Math.min(rows-2,v|0),a=u-i,b=v-j,k=i+j*cols
  return (grid[k]*(1-a)+grid[k+1]*a)*(1-b)+(grid[k+cols]*(1-a)+grid[k+cols+1]*a)*b
}
export function coastDistance(map,x,z){return map.geo?sample(map.geo.field,x,z):-Infinity}
// Only the survey cells crossed by a trench receive extra samples. A foot,
// shell ray and point on the rendered triangles all use the same height.
export const earthGrid=32
export function groundHeight(map,x,z){
  const g=map.geo
  if(!g)return 0
  const base=sample(g.relief,x,z)
  if(!g.banks?.size)return base
  const u=(x+8640)/sx,v=(z+6480)/sz,i=Math.floor(u),j=Math.floor(v)
  const bank=g.banks.get(i+j*cols)
  if(!bank)return base
  const a=(u-i)*earthGrid,b=(v-j)*earthGrid,k=(a|0)+(b|0)*(earthGrid+1)
  const dx=a-(a|0),dz=b-(b|0),q=k+earthGrid+1
  const h=bank.height
  return dx+dz<1?h[k]*(1-dx-dz)+h[k+1]*dx+h[q]*dz:
    h[q+1]*(dx+dz-1)+h[q]*(1-dx)+h[k+1]*(1-dz)
}
function excavate(map){
  const g=map.geo,n=earthGrid
  g.banks=new Map()
  for(const lane of g.lanes){
    const x0=Math.floor((lane.x0+8640-8)/sx),x1=Math.ceil((lane.x1+8640+8)/sx)
    const z0=Math.floor((lane.z0+6480-8)/sz),z1=Math.ceil((lane.z1+6480+8)/sz)
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const key=i+j*cols
      if(g.banks.has(key))continue
      const x=(i+.5)*sx-8640,z=(j+.5)*sz-6480
      if(trenchDistance(g,x,z,24)>=24)continue
      const height=new Float32Array((n+1)**2),earth=new Uint8Array(height.length)
      let affected=false
      for(let row=0;row<=n;row++)for(let col=0;col<=n;col++){
        const px=(i+col/n)*sx-8640,pz=(j+row/n)*sz-6480
        const d=trenchDistance(g,px,pz,8),k=row*(n+1)+col
        const y=sample(g.relief,px,pz)
        if(d>=8){height[k]=y; continue}
        affected=true
        // Retain a dry floor on low-lying beaches. The rampart blends back
        // to survey elevation outside the revetments.
        const ridge=(.38+Math.max(0,.62-y))*(1-smooth((d-2.5)/5.5))
        const cut=d<.75?-.68:d<1.53?-.68+(d-.75)*1.06:Math.max(0,.147*(2.9-d)/1.37)
        height[k]=y+ridge+cut
        earth[k]=Math.round(255*(1-smooth((d-1.7)/1.9)))
      }
      if(affected)g.banks.set(key,{height,earth})
    }
  }
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const along=(p,dx,dz,d)=>({x:p.x+dx*d,z:p.z+dz*d})
const distance=(map,p)=>coastDistance(map,p.x,p.z)
const boards=new Map()

function normal(map,x,z){
  const d=(i,j)=>coastDistance(map,x+i,z+j)
  const a=d(9,0)-d(-9,0),b=d(0,9)-d(0,-9),len=Math.hypot(a,b)
  return len<.02?null:[a/len,b/len]
}

// Project onto the nearest shoreline in either direction. The dock origin
// sits just outside the surf, matching the existing shipyard model.
export function shorePoint(map,p,target=10){
  let result=p
  for(let i=0;i<7;i++){
    const delta=distance(map,result)-target
    if(Math.abs(delta)<.15)break
    const n=normal(map,result.x,result.z)
    if(!n)break
    result=along(result,...n,-delta)
  }
  return result
}

// Terrain-derived game sockets for the two fictional factions. Nothing is
// placed from a site catalogue. Keep space for the dock and disembarkation.
function waterfront(map,base){
  const options=[]
  for(let i=0;i<288;i++){
    const a=i*Math.PI/144,dx=Math.cos(a),dz=Math.sin(a)
    for(let r=245;r<1510;r+=18){
      const p=along(base,dx,dz,r)
      if(distance(map,p)<0)continue
      const beach=shorePoint(map,p,0)
      const n=normal(map,beach.x,beach.z)
      if(!n||Math.abs(beach.x)>8120||Math.abs(beach.z)>5960)break
      const approach=along(beach,...n,61),dock=along(beach,...n,10)
      if(distance(map,approach)>54&&distance(map,along(beach,...n,173))>135&&
         distance(map,along(beach,...n,-55))< -44){
        const side=[-n[1],n[0]]
        let cost=dist(beach,base)
        for(const sign of [-1,1])cost+=2*Math.abs(distance(map,along(beach,...side,72*sign)))
        options.push({beach,approach,dock,cost})
      }
      break
    }
  }
  options.sort((a,b)=>a.cost-b.cost)
  const port=options[0],landing=options.find(p=>dist(p.beach,port.dock)>230)
  if(!landing)throw Error('No shore access on board '+map.id+' '+JSON.stringify(base)+' opts='+options.length)
  return {dock:port.dock,beach:landing.beach,approach:landing.approach}
}
function decode(id){
  const art=atlas[id]
  const bytes=unzlibSync(Uint8Array.from(atob(art.blob),c=>c.charCodeAt(0)))
  const field=new Float32Array(cols*rows),relief=new Float32Array(cols*rows)
  for(let i=0;i<field.length;i++){
    const v=bytes[i]-128
    field[i]=v*Math.abs(v)/31.5
    relief[i]=bytes[i+field.length]/1.5*smooth((-field[i]-32)/96)
  }
  const geo={cols,rows,field,relief,desert:id===17}
  const bases=art.bases.map(([x,z])=>({x:Math.round(x*sx-8640),z:Math.round(z*sz-6480)}))
  const shores=bases.map(p=>waterfront({id,geo},p))
  const docks=shores.map(p=>p.dock),beaches=shores.map(p=>p.beach),approach=shores.map(p=>p.approach)
  const towns=[]
  for(const base of bases){
    for(let j=0;j<16;j++){
      const p=along(base,Math.cos(j*2.4),Math.sin(j*2.4),423)
      if(distance({geo},p)< -220&&Math.abs(p.z)<5920&&Math.abs(p.x)<8120){
        towns.push(p);break
      }
    }
  }
  function level(p,r){
    const cx=(p.x+8640)/sx,cy=(p.z+6480)/sz,k=Math.ceil((r+264)/sx)
    for(let j=Math.max(0,Math.floor(cy)-k);j<=Math.min(rows-1,cy+k);j++)
      for(let i=Math.max(0,Math.floor(cx)-k);i<=Math.min(cols-1,cx+k);i++)
        relief[j*cols+i]*=smooth((Math.hypot((i-cx)*sx,(j-cy)*sz)-r)/240)
  }
  // Preserve the relief behind the sand. On the small boards an entire
  // strip can fall within one elevation pixel in the original survey.
  for(const p of beaches){
    const cx=Math.round((p.x+8640)/sx),cy=Math.round((p.z+6480)/sz)
    for(let j=cy-21;j<=cy+21;j++)for(let i=cx-21;i<=cx+21;i++){
      const k=j*cols+i,d=-field[k]
      if(d<18)continue
      const x=(i-cx)*sx,z=(j-cy)*sz,t=1-smooth((Math.hypot(x,z)-185)/266)
      const inland=smooth((d-18)/182)
      const ridge=(14+7*Math.sin(x*.025+z*.016+id)+3*Math.cos(.046*z))*inland
      relief[k]+=(ridge-relief[k]*.85)*t
    }
  }
  for(const p of bases)level(p,188)
  for(const p of docks)level(p,88)
  for(const p of towns)level(p,166)
  return {geo,bases,docks,beaches,approach,towns}
}
// Adjacent foundations that share a terrain vertex must agree on its
// height. Settle each block on a common terrace, sloping to the next block.
function terraces(map,pads){
  const {field,relief}=map.geo
  const blocks=[]
  for(const p of pads){
    const cells=new Set()
    const u=(p.x+8640)/sx,v=(p.z+6480)/sz
    for(let j=Math.floor(v-p.r/sz);j<=Math.ceil(v+p.r/sz);j++)
      for(let i=Math.floor(u-p.r/sx);i<=Math.ceil(u+p.r/sx);i++)
        cells.add(j*cols+i)
    for(let i=blocks.length-1;i>=0;i--){
      if(!Array.from(blocks[i]).some(k=>cells.has(k)))continue
      for(const k of blocks.splice(i,1)[0])cells.add(k)
    }
    blocks.push(cells)
  }
  for(const cells of blocks){
    let h=0,coast=Infinity
    for(const k of cells){h+=relief[k];coast=Math.min(coast,-field[k])}
    h=Math.max(0,Math.min(coast*.13,h/cells.size,9))
    for(const k of cells)relief[k]=h
  }
  // Relax the exposed edges only. Keep every footprint level and leave
  // the narrow surf strip untouched so ramps always meet dry ground.
  const fixed=new Set(blocks.flatMap(c=>Array.from(c))),rim=new Set()
  for(const k of fixed)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const n=k+i+j*cols
    if(!fixed.has(n)&&field[n]<-20)rim.add(n)
  }
  for(let pass=0;pass<6;pass++){
    const heights=[]
    for(const n of rim){
      const h=(relief[n]*4+relief[n-1]+relief[n+1]+relief[n-cols]+relief[n+cols])/8
      heights.push(Math.min(h,Math.max(0,-field[n]-20)*.23))
    }
    let i=0
    for(const n of rim)relief[n]=heights[i++]
  }
  for(const b of map.city?.buildings||[])b.y=groundHeight(map,b.x,b.z)
  for(const o of map.obstacles)if(o.coastal)o.h+=groundHeight(map,o.x,o.z)
}

export function islandMap(map,rand){
  const id=map.id===20?17:map.id
  if(!boards.has(id)){
    if(boards.size>=3)boards.delete(boards.keys().next().value)
    boards.set(id,id===21?quartetBoard(cols,rows):decode(id))
  }
  const {geo,bases,docks,beaches,approach,towns,...extra}=boards.get(id)
  map.geo={...geo,relief:geo.relief.slice()}
  const type=({10:'landing',11:'landing',14:'landing',15:'defend',20:'air',21:'quartet'})[map.id]||'islands'
  let focus=type==='air'?bases[1]:beaches[type==='defend'?0:1]
  if(type==='islands'){
    const middle={x:(bases[0].x+bases[1].x)/2,z:(bases[0].z+bases[1].z)/2}
    let best=Infinity
    for(let z=-5600;z<=5600;z+=80)for(let x=-7840;x<=7840;x+=80){
      const p={x,z},cost=dist(p,middle)
      if(cost>=best||distance(map,p)<498||bases.some(b=>dist(p,b)<1520))continue
      best=cost;focus=p
    }
  }
  map.scenario={type,bases,docks,beaches,approach,focus,...extra}
  for(const p of towns)addPortDistrict(map,p.x,p.z)
  const pads=beaches.flatMap((p,i)=>addBeachDistrict(map,p,approach[i],i))
  if(type==='quartet')pads.push(...quartetDistricts(map))
  coastalWorks(map)
  terraces(map,pads)
  excavate(map)
  for(let i=0;i<2;i++){
    const b=bases[i],sign=i?-1:1
    const local=(x,z)=>[b.x+x*sign,b.z+z*sign]
    map.roads.push({w:7,path:[local(-152,-30),local(-67,22),local(0,0),local(79,-21),local(143,0)]})
    for(const p of [docks[i],beaches[i]])map.roads.push({w:5,path:[local(0,0),[p.x,p.z]]})
  }
  const access=[...bases,...towns,...(extra.ports||[])]
  const plant=(x,z)=>{
    if(coastDistance(map,x,z)>-13||Math.abs(x)>8580||Math.abs(z)>6420)return
    if(access.some(p=>Math.hypot(x-p.x,z-p.z)<178)||docks.some(p=>Math.hypot(x-p.x,z-p.z)<117))return
    if(pads.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+4))return
    const h=5+rand()*7
    map.trees.push({x,z,r:h*.235,h})
  }
  for(let j=0;j<(geo.desert?420:3200);j++){
    const x=(rand()-.5)*17200,z=(rand()-.5)*12880
    if(coastDistance(map,x,z)>-10)continue
    for(let k=0;k<8;k++)plant(x+rand()*92,z+rand()*84)
  }
  for(const p of beaches)for(let i=0;i<(geo.desert?45:146);i++)plant(p.x+rand()*570-285,p.z+rand()*490-245)
  return map
}
