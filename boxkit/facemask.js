// A stencil is anchored in one panel's flat material coordinates.
// The panel matrix is only needed for the initial on-screen orientation.
import {stencils} from './stencils.js'
import {contains} from './cutgeometry.js'

const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
function bounds(points){
 let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity
 for(const [x,y] of points){
   l=Math.min(l,x);b=Math.min(b,y);r=Math.max(r,x);t=Math.max(t,y)
 }
 return {c:[(l+r)/2,(b+t)/2],x:l,y:b,w:r-l,h:t-b}
}
function nearest(rings,[x,y]){
 let pick,dist=Infinity
 for(const ring of rings){
   let [u,v]=ring.at(-1)
   for(const [a,b] of ring){
     const dx=a-u,dy=b-v
     const k=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
     const px=u+k*dx,py=v+k*dy,d=(x-px)**2+(y-py)**2
     if(d<dist){dist=d;pick=[px,py]}
     u=a;v=b
   }
 }
 return {point:pick,radius:Math.sqrt(dist)}
}
// Maximize the distance to *all* edges, including punched holes. A scanline
// seed also finds arbitrarily narrow slanted strips missed by a square grid.
function roomyFace(rings){
 const box=bounds(rings[0])
 let c=box.c,radius=0
 function inspect(q){
   if(!contains(rings,q))return
   const r=nearest(rings,q).radius
   if(r>radius+1e-9){c=q;radius=r}
 }
 inspect(c)
 const centeredRadius=radius
 if(radius>=Math.min(box.w,box.h)/2-1e-7)return {c,radius}
 for(let row=0;row<17;row++){
   const y=box.y+box.h*(row+.5)/17,xs=[]
   for(const ring of rings){
     let [u,v]=ring.at(-1)
     for(const [x,z] of ring){
       if((v>y)!==(z>y))xs.push(u+(x-u)*(y-v)/(z-v))
       u=x;v=z
     }
   }
   xs.sort((a,b)=>a-b)
   for(let i=1;i<xs.length;i+=2){
     const l=xs[i-1],d=xs[i]-l
     if(d<2*radius)continue
     for(const s of [.5,.15,.85,.32,.68])inspect([l+d*s,y])
   }
 }
 for(let step=Math.max(box.w,box.h)/12;step>.0005;step*=.5){
   const [x,y]=c
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)inspect([x+i*step,y+j*step])
 }
 // A nearly straight pointer stroke can create a slightly tapered rectangle.
 // Keep it centred when moving to the widest end buys negligible room.
 if(centeredRadius>radius*.98)return {c:box.c,radius:centeredRadius}
 return {c,radius}
}

// Undo the rotational part of the panel's screen projection. The reflected
// local X axis on a back face is corrected separately, never in texture UVs.
function orientation(p,face,projection){
 const mat=projection??p.m,v=mat?.elements??mat
 if(!v)return 0
 const x=v[0]*face+v[5],y=v[1]*face-v[4]
 if(Math.hypot(x,y)<1e-8)return 0
 const a=-Math.atan2(y,x)
 return Math.abs(a)<.002?0:a
}
function initialSize(points,r,boxAngle=null){
 let reach=0
 const cos=Math.cos(boxAngle),sin=Math.sin(boxAngle)
 for(const [x,y] of points){
   const d=boxAngle===null?Math.hypot(x,y):Math.max(Math.abs(x*cos-y*sin),Math.abs(x*sin+y*cos))
   reach=Math.max(reach,d)
 }
 // Preserve the original .39 * shorter-side size on an uncut sheet.
 return Math.min(.78*r,.96*r/(reach||1))
}
export function homeMask(p,face,index,pts,projection){
 const data=pts?{name:'手绘',points:pts}:stencils[index]
 const fit=roomyFace(p.r)
 const origin=bounds(data.points).c
 const c=pts&&contains(p.r,origin)?origin:fit.c
 const axis=orientation(p,face,projection)
 const cos=Math.cos(axis),sin=Math.sin(axis)
 const points=data.points.map(([u,v])=>{
   if(!pts)return [u-origin[0],v-origin[1]]
   // A hand-drawn contour already lives on this face. Preserve those marks.
   const x=face*(u-c[0]),y=v-c[1]
   return [x*cos+y*sin,y*cos-x*sin]
 })
 const region=p.r[0]
 const rectangular=p.r.length===1&&region.length===4&&region.every(([x,y],i)=>{
   const [u,v]=region[(i+1)%4];return x===u||y===v
 })
 return {id:p.id,face,c,name:data.name,axis,angle:0,
   size:pts?1:initialSize(points,fit.radius,rectangular?axis:null),points}
}
export function dragMask(m,p,xy){
 if(contains(p.r,xy))return xy.slice()
 // Prefer the nearest boundary, then retreat by a fraction of a millimetre
 // if rounding puts the projected point just on the wrong side of an edge.
 const q=nearest(p.r,xy).point
 if(contains(p.r,q))return q
 const anchor=contains(p.r,m?.c)?m.c:roomyFace(p.r).c
 let lo=0,hi=1
 for(let i=0;i<23;i++){
   const t=(lo+hi)*.5
   if(contains(p.r,mix(anchor,q,t)))lo=t
   else hi=t
 }
 return mix(anchor,q,lo)
}
export function bindMask(m,p,face,xy,projection){
 let c=xy&&dragMask(m,p,xy),r=c&&nearest(p.r,c).radius
 if(!r||r<1e-5){
   const fit=roomyFace(p.r);c=fit.c;r=fit.radius
 }
 return {...m,id:p.id,face,c,axis:orientation(p,face,projection),
   size:Math.min(m.size,initialSize(m.points,r))}
}
export function outline(m){
 const a=(m.axis||0)+m.angle*Math.PI/180,s=Math.sin(a)*m.size,c=Math.cos(a)*m.size
 return m.points.map(([x,y])=>[m.c[0]+m.face*(x*c-y*s),m.c[1]+x*s+y*c])
}
export function maskPath(m,p){
 if(!m||!p||m.id!==p.id)return []
 const points=outline(m)
 // Leave the polygon itself intact for cutRegion. Keep render-only metadata
 // non-enumerable so it never becomes part of drawings, saves or history.
 Object.defineProperty(points,'maskSurface',{value:{id:p.id,face:m.face}})
 return points
}

// Intersect each straight segment with ring edges in parameter order. Keep
// visible runs as pairs, so the line renderer cannot bridge two sides of a hole.
export function maskSegments(rings,path){
 const spans=[]
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1]
   if(length(a,b)<1e-8)continue
   const times=[0,1]
   for(const ring of rings){
     let [u,v]=ring.at(-1)
     for(const [x,y] of ring){
       const ex=x-u,ey=y-v,rx=u-a[0],ry=v-a[1],den=dx*ey-dy*ex
       if(Math.abs(den)>1e-12){
         const t=(rx*ey-ry*ex)/den,s=(rx*dy-ry*dx)/den
         if(t>0&&t<1&&s>=-1e-9&&s<=1+1e-9)times.push(t)
       }else if(Math.abs(rx*dy-ry*dx)<1e-10){
         const mag=dx*dx+dy*dy
         for(const t of [(rx*dx+ry*dy)/mag,((rx+ex)*dx+(ry+ey)*dy)/mag])
           if(t>0&&t<1)times.push(t)
       }
       u=x;v=y
     }
   }
   times.sort((x,y)=>x-y)
   for(let j=1;j<times.length;j++){
     const l=times[j-1],r=times[j]
     if(r-l<1e-9||!contains(rings,mix(a,b,(l+r)*.5)))continue
     spans.push([mix(a,b,l),mix(a,b,r)])
   }
 }
 return spans
}
