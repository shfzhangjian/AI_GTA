// World coordinates in metres. The bike footprint is three overlapping circles.
export const pedestrians=[],fixtures=[]
export function obstacle(kind,x,z,w,d=w){
 fixtures.push({kind,x,z,hx:w/2,hz:d/2})
}
export function pedestrian(x,z,axis,span,offset){
 const id=pedestrians.length
 const a={kind:'walker',x,z,ax:x,az:z,axis,span,u:offset,dir:id%2?1:-1,
  gait:0,speed:span>3?1.55+(id%4)*.16:.63,wait:0,startle:0,id,r:.365}
 a.x=x+(axis?offset:0);a.z=z+(axis?0:offset)
 pedestrians.push(a)
}
export function walk(dt,cars,rider){
 for(const a of pedestrians){
  a.startle=Math.max(0,a.startle-dt)
  a.wait-=dt
  if(a.wait>0){a.moving=false;continue}
  let u=a.u+dt*a.speed*a.dir
  const x=a.ax+(a.axis?u:0),z=a.az+(a.axis?0:u)
  const blocked=a.span>3&&cars.some(c=>Math.abs(c.x-x)<c.hx+.57&&Math.abs(c.z-z)<c.hz+.57)
  const near=rider&&Math.hypot(rider.x-x,rider.z-z)<1.32&&Math.hypot(rider.x-x,rider.z-z)<Math.hypot(rider.x-a.x,rider.z-a.z)
  a.moving=!(blocked||near)
  if(!a.moving)continue
  a.gait+=dt*a.speed*5.5
  if(Math.abs(u)>a.span){u=a.dir*a.span;a.dir*=-1;a.wait=.75+(a.id%5)*.34}
  a.u=u;a.x=a.ax+(a.axis?u:0);a.z=a.az+(a.axis?0:u)
 }
}
const clamp=(n,lim)=>Math.max(-lim,Math.min(lim,n))
function overlap(p,o,sx,sz){
 if(Math.abs(p.x-o.x)>3.2||Math.abs(p.z-o.z)>3.2)return
 let best=0,nx,nz
 for(let t=-1;t<=1;t++){
  const x=p.x-o.x+t*sx,z=p.z-o.z+t*sz
  let dx=x,dz=z
  if(!o.r){dx-=clamp(x,o.hx);dz-=clamp(z,o.hz)}
  const r=.48+(o.r||0),sq=dx*dx+dz*dz
  if(sq>=r*r)continue
  let len=Math.sqrt(sq),depth=r-len
  if(len<.00001){
   let px=(o.hx||0)-Math.abs(x),pz=(o.hz||0)-Math.abs(z)
   if(px<pz){dx=Math.sign(x)||1;dz=0;depth+=px}
   else{dz=Math.sign(z)||1;dx=0;depth+=pz}
   len=1
  }
  if(depth>best){best=depth;nx=dx/len;nz=dz/len}
 }
 if(best)return {o,nx,nz,depth:best}
}
export function resolveBike(p,objects,wall){
 const dx=Math.sin(p.a),dz=-Math.cos(p.a)
 let impact
 // Resolve even during damage cooldown so invulnerability never lets us pass through a car.
 for(let pass=0;pass<4;pass++){
  let deepest
  for(const list of objects)for(const o of list){
   const c=overlap(p,o,dx*.62,dz*.62)
   if(c&&(!deepest||c.depth>deepest.depth))deepest=c
  }
  if(!deepest)break
  const {nx,nz,depth}=deepest
  const x=p.x+nx*(depth+.001),z=p.z+nz*(depth+.001)
  if(!wall(x,z,.63)){p.x=x;p.z=z}
  else if(!wall(x,p.z,.63)&&Math.abs(nx)>.05)p.x=x
  else if(!wall(p.x,z,.63)&&Math.abs(nz)>.05)p.z=z
  const incoming=deepest.o.kind==='car'?deepest.o.velocity||0:0
  const force=Math.max(0,incoming*(deepest.o.axis?nx:nz)-p.v*(dx*nx+dz*nz))
  if(!impact||impact.force<force)impact={...deepest,force}
 }
 return impact
}
