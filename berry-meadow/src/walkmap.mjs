import * as land from './layout.mjs'

const west=-11.5,east=11.5,north=-9,south=9.5
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const radii={mill:1.28,beacon:1.1,apple:.285,cherry:.285,lime:.285,palm:.27,fir:.29,
 snowman:.38,parasol:.21,candy:.16,pot:.45,well:.71,lamp:.18,mail:.31}
const radius=.235

// A circle, capsule and rounded box share the same distance test. Only the
// footprints block walking, so tree canopies and the arch remain traversable.
export function makeWalkMap(fixed,props){
 const solids=[]
 function shape(x,z,a,w,d,r=radius){
  const extent=w+d+r
  if(x+extent<west||x-extent>east||z+extent<north||z-extent>south)return
  solids.push({x,z,w,d,r,c:Math.cos(a),s:Math.sin(a),extent})
 }
 for(const [k,x,z,a=0,s=1] of [...fixed,...props]){
  const c=Math.cos(a),sn=Math.sin(a)
  if(k==='cottage')shape(x+.16*sn*s,z+.16*c*s,a,1.98*s,1.73*s)
  else if(k==='bench')shape(x,z,a,.78*s,.34*s)
  else if(k==='fence'||k==='choco')shape(x,z,a,.795*s,0,.082*s+radius)
  else if(k==='arch'){
   for(const j of [-.87*s,.87*s])shape(x+c*j,z-sn*j,0,0,0,.18*s+radius)
  }else if(radii[k])shape(x,z,0,0,0,radii[k]*s+radius)
 }
 const {bridge,width,river}=land
 const [bx,bz,angle,scale]=bridge||[0,0,0,1]
 const bc=Math.cos(angle),bs=Math.sin(angle)
 if(bridge)for(const j of [-.846*scale,.846*scale])
  shape(bx+bs*j,bz+bc*j,angle,1.87*scale,0,.066*scale+radius)

 function clearance(x,z){
  let gap=Math.min(x-west,east-x,z-north,south-z,.18)
  const w=width(z)
  if(w>0){
   const shore=Math.abs(x-river(z))-w-.2
   if(shore<gap){
    const deck=bridge?Math.min(2.02*scale-Math.abs((x-bx)*bc-(z-bz)*bs),
      .846*scale-Math.abs((x-bx)*bs+(z-bz)*bc)):-Infinity
    gap=Math.min(gap,Math.max(shore,deck))
   }
  }
  for(const b of solids){
   const u=x-b.x,v=z-b.z
   if(Math.abs(u)>b.extent+.18||Math.abs(v)>b.extent+.18)continue
   const dx=Math.max(0,Math.abs(b.c*u-b.s*v)-b.w)
   const dz=Math.max(0,Math.abs(b.s*u+b.c*v)-b.d)
   gap=Math.min(gap,Math.sqrt(dx*dx+dz*dz)-b.r)
  }
  return gap
 }
 const valid=(x,z)=>clearance(x,z)>=0
 function height(x,z){
  let h=0
  if(bridge){
   const u=Math.abs((x-bx)*bc-(z-bz)*bs)/scale
   const v=Math.abs((x-bx)*bs+(z-bz)*bc)/scale
   if(u<2.25&&v<.88){
    // Art/make.py builds the planks on a shallow parabola.
    h=scale*(.542-.396*(Math.min(1,u/1.866)**2))*clamp((2.25-u)/.3,0,1)
   }
  }
  for(const [px,pz] of land.plots){
   const d=Math.max(Math.abs(px-x),Math.abs(pz-z))
   h=Math.max(h,.294*clamp((1.07-d)/.22,0,1))
  }
  return h
 }

 function nearest(x,z){
  x=clamp(x,west,east);z=clamp(z,north,south)
  if(valid(x,z))return [x,z]
  for(let r=.05;r<30;r+=.075){
   const count=Math.max(12,Math.ceil(64*r))
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    if(clearance(u,v)>.021)return [u,v]
   }
  }
  return [...(land.free?land.theme.freeSpawn:land.theme.spawn)]
 }

 // Short substeps prevent tunnelling. Keep the component tangent to the edge
 // when pressing into a wall, railing or a winding stretch of the river bank.
 function step(x,z,dx,dz){
  if(!valid(x,z))[x,z]=nearest(x,z)
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.048))
  dx/=n;dz/=n
  for(let j=0;j<n;j++){
   if(valid(x+dx,z+dz)){x+=dx;z+=dz;continue}
   let lo=0,hi=1
   for(let m=0;m<7;m++){
    const s=(lo+hi)/2
    if(valid(x+s*dx,z+s*dz))lo=s;else hi=s
   }
   x+=dx*lo;z+=dz*lo
   const nx=clearance(x+.005,z)-clearance(x-.005,z)
   const nz=clearance(x,z+.005)-clearance(x,z-.005)
   const slide=(nz*dx-nx*dz)*(1-lo)/(nx*nx+nz*nz||1)
   const u=x+nz*slide,v=z-nx*slide
   if(valid(u,v)){x=u;z=v}
  }
  return [x,z]
 }

 // A* is only used for explicit click-to-move requests. Keyboard and stick
 // motion use the above continuous collision geometry without grid snapping.
 const cell=1/6,cols=1+Math.round((east-west)/cell),rows=1+Math.round((south-north)/cell)
 const cells=cols*rows,walkable=new Int8Array(cells)
 const wx=i=>west+(i%cols)*cell,wz=i=>north+Math.floor(i/cols)*cell
 function line(x,z,u,v,margin=0){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.056))
  for(let j=1;j<=n;j++)if(clearance(x+(u-x)*j/n,z+(v-z)*j/n)<margin)return false
  return true
 }
 function route(x,z,tx,tz){
  if(!valid(x,z))[x,z]=nearest(x,z)
  if(!valid(tx,tz))[tx,tz]=nearest(tx,tz)
  if(Math.hypot(x-tx,z-tz)<.01)return []
  if(line(x,z,tx,tz))return [[tx,tz]]
  const scores=new Float32Array(cells).fill(Infinity),prev=new Int32Array(cells).fill(-1)
  const closed=new Uint8Array(cells),queue=[]
  const distance=i=>Math.hypot(tx-wx(i),tz-wz(i))
  function add(i,g,parent){
   if(g>=scores[i]-.00001)return
   prev[i]=parent;scores[i]=g
   const priority=g+distance(i)
   let k=queue.length
   while(k&&queue[(k-1)>>1][1]>priority){
    queue[k]=queue[(k-1)>>1];k=(k-1)>>1
   }
   queue[k]=[i,priority]
  }
  function take(){
   const i=queue[0][0],last=queue.pop()
   if(!queue.length)return i
   let k=0
   while(2*k+1<queue.length){
    let l=2*k+1
    if(l+1<queue.length&&queue[l+1][1]<queue[l][1])l++
    if(last[1]<=queue[l][1])break
    queue[k]=queue[l];k=l
   }
   queue[k]=last
   return i
  }
  const startCol=Math.round((x-west)/cell),startRow=Math.round((z-north)/cell)
  // A player standing flush against a wall or between two obstacles needs
  // room to connect to the grid, even if the closest cell is obstructed.
  for(let a=startCol-3;a<=startCol+3;a++)for(let b=startRow-3;b<=startRow+3;b++){
   if(a<0||b<0||a>=cols||b>=rows)continue
   let i=b*cols+a
   if(line(x,z,wx(i),wz(i)))add(i,Math.hypot(wx(i)-x,wz(i)-z),-1)
  }
  let best=-1,remaining=Math.hypot(x-tx,z-tz),tail=[]
  while(queue.length){
   const i=take()
   if(closed[i])continue
   closed[i]=1
   const dist=distance(i)
   if(dist<remaining){remaining=dist;best=i}
   if(dist<cell*4&&line(wx(i),wz(i),tx,tz)){
    tail.push([tx,tz]);best=i;break
   }
   for(const h of [-1,0,1])for(const v of [-1,0,1]){
    const n=i+h+cols*v
    if(n<0||n>=cells||i%cols+h<0||i%cols+h>=cols||closed[n])continue
    const cost=scores[i]+(h*v?Math.SQRT2:1)*cell
    if(cost>=scores[n]-.00001)continue
    if(!walkable[n])walkable[n]=clearance(wx(n),wz(n))>.028?1:-1
    if(walkable[n]===1&&valid((wx(i)+wx(n))/2,(wz(i)+wz(n))/2))add(n,cost,i)
   }
  }
  for(let i=best;i>=0;i=prev[i])tail.push([wx(i),wz(i)])
  const path=[]
  while(tail.length){
   let next=0
   while(next<tail.length-1&&!line(x,z,...tail[next],.005))next++
   const point=tail[next]
   tail.length=next
   if(Math.hypot(point[0]-x,point[1]-z)>.001)path.push(point)
   ;[x,z]=point
  }
  return path
 }
 return {valid,height,nearest,step,route}
}
