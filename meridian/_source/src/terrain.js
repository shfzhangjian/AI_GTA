import {publicBase} from './assets.js'

const W=97,H=65,N=W*H,D=1.5
const center=(H>>1)*W+(W>>1)
const bounds=(v,min,max)=>Math.min(max,Math.max(min,v))
const index=(x,z)=>bounds(48+Math.round(x/D),0,96)+W*bounds(32+Math.round(z/D),0,64)
const point=i=>({x:(i%W-48)*D,z:(Math.floor(i/W)-32)*D})
const step=[1,-1,W,-W,W+1,W-1,1-W,-1-W]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let summary={}, lastCountry='',lastPacket
export async function loadAtlas(){
 summary=await (await fetch(publicBase+'geo/terrain/index.json')).json()
}
export function sector(id,i){
 const [low,high,water,sea,urban,baseElev]=summary[id][i]
 const relief=high-low
 const name=sea>=68?'岛屿':sea>=12?'滨海':baseElev>2200?'高原':relief>=700?'山地':relief>=280?'丘陵':water>7?'河湖':'平原'
 return {name,low,high,relief,water,sea,urban,baseElev,coastal:sea>=12,ocean:sea>=80}
}
export async function getField(c,i,naval=false){
 if(lastCountry!==c.id){
  const response=await fetch(publicBase+'geo/terrain/'+c.id+'.bin')
  if(!response.ok)throw Error('Terrain '+c.id)
  const packet=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(packet.byteLength!==c.cities.length*N*3)throw Error('Invalid terrain package')
  lastCountry=c.id;lastPacket=packet
 }
 return createField(c.cities[i],lastPacket,i,naval,sector(c.id,i))
}
function largest(mask){
 const seen=new Uint8Array(N)
 let best=[]
 for(let s=0;s<N;s++){
  if(!mask[s]||seen[s])continue
  const cells=[s];seen[s]=1
  for(let k=0;k<cells.length;k++){
   for(const d of step.slice(0,4)){
    const j=cells[k]+d
    if(mask[j]&&!seen[j]){cells.push(j);seen[j]=1}
   }
  }
  if(cells.length>best.length)best=cells
 }
 return best
}
// Eight-way shortest path on a small weighted board. Bridge placement and land
// unit navigation share this solver but have separate traversal costs.
function path(start,goal,weights){
 const prev=new Int32Array(N),cost=new Float64Array(N).fill(Infinity)
 const heap=[[0,start]];cost[start]=0
 while(heap.length){
  const [s,k]=heap[0],last=heap.pop()
  if(heap.length){
   let n=0
   while(n*2+1<heap.length){
    let j=n*2+1
    if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++
    if(last[0]<=heap[j][0])break
    heap[n]=heap[j];n=j
   }
   heap[n]=last
  }
  if(s!==cost[k])continue
  if(k===goal)break
  for(let i=0;i<8;i++){
   const j=k+step[i]
   if(!weights[j]||(i>=4&&(!weights[k+(step[i]>0?W:-W)]||!weights[j-(step[i]>0?W:-W)])))continue
   const v=s+weights[j]*(i<4?1:1.4142)
   if(v>=cost[j])continue
   cost[j]=v;prev[j]=k
   let m=heap.length
   while(m>0&&heap[(m-1)>>1][0]>v){heap[m]=heap[(m-1)>>1];m=(m-1)>>1}
   heap[m]=[v,j]
  }
 }
 if(!isFinite(cost[goal]))return []
 const line=[goal]
 while(line[0]!==start)line.unshift(prev[line[0]])
 return line
}
export function createField(city,packet,num,naval,meta){
 const start=N*3*num,raw=new Int16Array(packet.slice(start,start+N*2)),kind=new Uint8Array(packet,start+N*2,N)
 const h=new Float32Array(N),open=new Uint8Array(N),land=new Uint8Array(N),wet=new Uint8Array(N),road=new Uint8Array(N),weights=new Float32Array(N)
 const playable=[],roads=[]
 const dry=k=>kind[k]===0||kind[k]===4
 const factors=bounds(7/(meta.relief+255),.0015,.014)
 const baseline=Math.max(meta.low,meta.sea>0?0:meta.low)
 for(let k=0;k<N;k++){
  const {x,z}=point(k)
  h[k]=kind[k]===1?-1.45:.28+Math.pow(Math.max(0,raw[k]-baseline)*factors,1.14)
  if(Math.abs(x)>43||Math.abs(z)>25)continue
  playable.push(k);open[k]=1
  land[k]=+dry(k);wet[k]=+(kind[k]===1)
 }
 // Soften DEM sampling steps. Retain the measured ridge pattern and water mask.
 const old=h.slice()
 for(let k=W+1;k<N-W-1;k++){
  if(kind[k]===1)continue
  let n=4,sum=old[k]*4
  for(const d of step)if(old[k+d]>=0){sum+=old[k+d];n++}
  h[k]=Math.max(.16,Math.min(8.5,sum/n)-(dry(k)?0:.24))
  if(step.some(d=>kind[k+d]===1))h[k]=Math.min(.57,h[k])
 }
 let sea=largest(wet)
 naval=(naval&&sea.length>=35)||meta.ocean||largest(land).length<32
 let cells=naval?sea:playable.filter(k=>land[k])
 if(!cells.length)throw Error('No playable component in '+city.name)
 const nearest=(p,set=cells)=>{
  let pos=set[0],best=Infinity
  for(const k of set){
   const dx=(k%W-48)*D-p.x,dz=(Math.floor(k/W)-32)*D-p.z
   const d=dx*dx+dz*dz
   if(d<best){pos=k;best=d}
  }
  return pos
 }
 const clear=k=>step.reduce((n,d)=>n+Number(naval?wet[k+d]:land[k+d]),0)
 const inside=cells.filter(k=>clear(k)===8)
 const starts=inside.length>40?inside:cells
 const tips=[[-36,0,36,0],[-35,-14,35,14],[-35,14,35,-14],[-24,-18,24,18],[-24,18,24,-18],[0,-21,0,21]]
 let a,b,score=-Infinity
 for(const [x,z,u,v] of tips){
  const l=nearest({x,z},starts),r=nearest({x:u,z:v},starts)
  const value=distance(point(l),point(r))-.18*(Math.abs(point(l).z)+Math.abs(point(r).z))-.2*(h[l]+h[r])
  if(value>score){score=value;a=l;b=r}
 }
 const home=point(a),HQ=point(b)
 if(!naval){
  for(const k of playable){
   weights[k]=kind[k]===1?34:dry(k)?1+h[k]*.22:5
  }
  const addRoad=(from,to)=>{
   const line=path(from,to,weights)
   roads.push(line.map(point))
   for(const k of line){
    for(const d of [0,...step]){
     if(open[k+d]){
      road[k+d]=1
      land[k+d]=1
     }
    }
    weights[k]=2.3
   }
  }
  addRoad(a,b)
  for(const off of [-15,15]){
    const left=nearest({x:home.x,z:home.z+off}),right=nearest({x:HQ.x,z:HQ.z+off})
    if(distance(point(left),point(right))<18)continue
    addRoad(left,right)
  }
  for(const k of playable){
   const p=point(k)
   for(const base of [a,b]){
    const d=distance(p,point(base))
    if(d<7&&dry(k))h[k]=h[base]+(h[k]-h[base])*bounds((d-3)/4,0,1)
   }
  }
  cells=largest(land)
  // The road may join two islands smaller than a third disconnected landmass.
  if(!cells.includes(a)){
   cells=[a];const seen=new Set(cells)
   for(let i=0;i<cells.length;i++)for(const d of step.slice(0,4)){
    const j=cells[i]+d
    if(land[j]&&!seen.has(j)){seen.add(j);cells.push(j)}
   }
  }
 }
 weights.fill(0)
 for(const k of cells)weights[k]=naval?(clear(k)<8?7:1):road[k]?.87:1+h[k]*.27
 const height=(x,z)=>{
  const X=bounds(x/D+48,0,95.999),Y=bounds(z/D+32,0,63.999)
  const k=Math.floor(X)+Math.floor(Y)*W,u=X%1,v=Y%1
  return (1-v)*((1-u)*h[k]+u*h[k+1])+v*((1-u)*h[k+W]+u*h[k+W+1])
 }
 const snap=p=>point(nearest(p))
 function route(p,q){
  const start=nearest(p),end=nearest(q)
  const line=path(start,end,weights)
  const result=[]
  for(let i=1;i<line.length;i++)if(i===line.length-1||line[i+1]-line[i]!==line[i]-line[i-1])result.push(point(line[i]))
  if(!result.length)result.push(point(end))
  return result
 }
 const used=[]
 const spawn=p=>{
   let pos=null,min=Infinity
   for(const k of cells){
     const v=point(k)
     const crowded=used.reduce((pen,t)=>pen+Math.max(0,(naval?6:3.9)-distance(t,v))*6,0)
     const value=distance(p,v)+crowded+(8-clear(k))*.62
     if(value<min){min=value;pos=v}
   }
   used.push(pos)
   return pos
 }
 return {name:city.name,lat:city.lat,lon:city.lon,meta,baseElev:meta.baseElev,relief:meta.relief,
    seed:1+Math.abs(Math.round(city.lat*10000)*613+Math.round(city.lon*10000)),
    kind:(x,z)=>kind[index(x,z)],urban:(x,z)=>+(kind[index(x,z)]===4),
    road:(x,z)=>!!road[index(x,z)],walk:(x,z)=>!!weights[index(x,z)],snap,height,home,HQ,naval,roads,route,spawn,
    floor:(x,z)=>naval?0:Math.max(.14,height(x,z))+(road[index(x,z)]?.1:.03)
 }
}
