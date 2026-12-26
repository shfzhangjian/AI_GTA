import {advanceArc} from './steering.js'
// Conservative 16-sided horizontal proxies. Build local support polygons once,
// never traverse the detailed model on a pointer move.
const axes=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
const EPS=1e-7, GAP=.023
export const rug=o=>o.kind==='d'&&o.idx<2
const table=o=>o.kind==='d'&&o.idx===3
const mobile=o=>o.kind!=='d'||o.idx>=6
export function footprint(vertices){
 const p=vertices.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function chain(xs){
   const result=[]
   for(const c of xs){
     while(result.length>1){
       const a=result.at(-2),b=result.at(-1)
       if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))break
       result.pop()
     }
     result.push(c)
   }
   return result.slice(0,-1)
 }
 const hull=chain(p).concat(chain(p.reverse()))
 const radius=hull.reduce((m,v)=>Math.max(m,Math.hypot(...v)),0)
 return {hull,radius}
}
function proxy(o,profile){
 const {hull,radius,height=1}=profile(o)
 const c=Math.cos(o.r)*o.s,s=Math.sin(o.r)*o.s
 const ranges=axes.map(([u,v])=>{
   const a=c*u-s*v,b=s*u+c*v
   let lo=Infinity,hi=-Infinity
   for(const [x,z] of hull){const n=x*a+z*b;lo=Math.min(lo,n);hi=Math.max(hi,n)}
   return [lo,hi]
 })
 return {o,ranges,radius:radius*o.s,height:height*o.s}
}
const dot=(a,x,z)=>a[0]*x+a[1]*z
function limits(body,theme){
 // The rear strip contains the built-in cabinets, telescope and plant racks.
 // Reserve the left shelves only above the relevant height.
 let left=[body.height>2.02?-3.96:body.height>1.45?-4.54:-4.72,
   body.height>1.45?-4.55:-4.72,body.height>1.32?-4.11:-4.41][theme]
 const [x0,x1]=body.ranges[0],[z0,z1]=body.ranges[4]
 return [left-x0,4.78-x1,-2.035-z0,3.26-z1]
}
function canSit(a,b,theme){
 if(!fits(a,b))return false
 const [l,r,z0,z1]=limits({...a,height:a.height+.685*b.o.s},theme)
 return b.o.x>=l&&b.o.x<=r&&b.o.z>=z0&&b.o.z<=z1
}
function inside(a,b,x,z){
 return axes.every((d,i)=>{
   const v=dot(d,x-b.o.x,z-b.o.z)
   return v>b.ranges[i][0]-a.ranges[i][1]-GAP+EPS&&v<b.ranges[i][1]-a.ranges[i][0]+GAP-EPS
 })
}
// Ray through Minkowski intervals. The last entering plane gives a normal
// for sliding. A single pointer event can cross the entire screen safely.
function sweep(a,b,x,z,dx,dz){
 let first=-Infinity,last=Infinity,normal
 for(let i=0;i<axes.length;i++){
   const n=axes[i],v=dot(n,dx,dz),d=dot(n,x-b.o.x,z-b.o.z)
   const lo=b.ranges[i][0]-a.ranges[i][1]-GAP-d,hi=b.ranges[i][1]-a.ranges[i][0]+GAP-d
   if(Math.abs(v)<EPS){if(lo>=-EPS||hi<=EPS)return;continue}
   const near=(v>0?lo:hi)/v
   if(near>first){first=near;normal=n}
   last=Math.min(last,(v>0?hi:lo)/v)
   if(first>=last||last<=0||first>1)return
 }
 if(first>=-EPS)return {t:Math.max(0,first),n:normal,body:b}
}
function project(a,obs,bounds,tx,tz){
 const [l,r,back,front]=bounds
 let x=a.o.x,z=a.o.z,dx=tx-x,dz=tz-z,firstHit
 for(let it=0;it<4;it++){
   if(Math.abs(dx)+Math.abs(dz)<EPS)break
   let hit
   function test(h){if(h&&h.t<=1&&(!hit||h.t<hit.t))hit=h}
   if(dx>EPS&&x+dx>r||dx<-EPS&&x+dx<l)test({t:Math.max(0,((dx>0?r:l)-x)/dx),n:axes[0]})
   if(dz>EPS&&z+dz>front||dz<-EPS&&z+dz<back)test({t:Math.max(0,((dz>0?front:back)-z)/dz),n:axes[4]})
   for(const b of obs)test(sweep(a,b,x,z,dx,dz))
   if(!hit){x+=dx;z+=dz;break}
   firstHit??=hit
   const t=Math.max(0,hit.t-1e-6/Math.hypot(dx,dz))
   x+=dx*t;z+=dz*t
   const normal=dot(hit.n,dx,dz)
   dx=(dx-normal*hit.n[0])*(1-t);dz=(dz-normal*hit.n[1])*(1-t)
 }
 return {x,z,first:firstHit?.body}
}
const fits=(a,b)=>mobile(a.o)&&table(b.o)&&a.radius<=b.o.s*.72
const near=(o,x,z)=>Math.hypot(o.x-x,o.z-z)
export class RoomMotion{
 constructor(theme,objects,profile){
   this.theme=theme;this.objects=objects;this.profile=profile
   this.bodies=objects.map(o=>proxy(o,profile))
 }
 space(o){
   const a=proxy(o,this.profile)
   const carried=table(o)&&this.bodies.find(b=>b.o.on===o.id)
   const bounds=limits(a,this.theme)
   if(carried)bounds[0]=Math.max(bounds[0],limits({...carried,height:carried.height+.685*o.s},this.theme)[0])
   // A supported decoration stays completely inside its table's footprint.
   const obs=rug(o)?[]:this.bodies.filter(b=>b.o.id!==o.id&&!rug(b.o)&&!b.o.on)
   const [l,r,back,front]=bounds
   const clear=(x,z)=>x>=l-EPS&&x<=r+EPS&&z>=back-EPS&&z<=front+EPS&&!obs.some(b=>inside(a,b,x,z))
   return {a,bounds,obs,clear}
 }
 place(o,spots=[],repair=false){
   const s=o.s
   for(const scale of [1,.88,.75,.62,.5,.4,.3]){
     o.s=Math.max(.28,s*scale)
     const {a,bounds:[l,r,b,f],obs,clear}=this.space(o)
     if(repair&&mobile(o)){
       const dest=obs.find(t=>canSit(a,t,this.theme)&&(!o.on?near(o,t.o.x,t.o.z)<.42*t.o.s:t.o.id===o.on)&&!this.objects.some(j=>j.on===t.o.id))
       if(dest){o.on=dest.o.id;o.x=dest.o.x;o.z=dest.o.z;return true}
     }
     delete o.on
     if(r<l||f<b)continue
     const options=spots.filter(p=>clear(...p))
     if(options.length){
       const sep=([x,z])=>Math.min(2,...obs.map(t=>near(t.o,x,z)))
       ;[o.x,o.z]=options.sort((p,q)=>sep(q)-sep(p))[0];return true
     }
     let best,score=Infinity
     for(let x=l;x<=r+EPS;x+=.12)for(let z=b;z<=f+EPS;z+=.12){
       if(!clear(x,z))continue
       const d=near(o,x,z)
       if(d<score){best=[x,z];score=d}
     }
     if(best){[o.x,o.z]=best;return true}
   }
   o.s=s;return false
 }
 turn(o,r,s=o.s){
   const child=this.bodies.find(b=>b.o.on===o.id)
   const parent=this.bodies.find(b=>b.o.id===o.on)
   const steps=Math.max(1,Math.ceil(Math.abs(r-o.r)/.06))
   for(let j=1;j<=steps;j++){
     const q={...o,r:o.r+(r-o.r)*j/steps,s:o.s+(s-o.s)*j/steps}
     const {a,clear}=this.space(q)
     if(child&&!fits(child,a))return false
     if(parent?!canSit(a,parent,this.theme):!clear(o.x,o.z))return false
   }
   o.s=s;o.r=r;return true
 }
 move(o,tx,tz){
   const {a,obs,bounds}=this.space(o)
   const child=this.objects.find(v=>v.on===o.id)
   const parent=obs.find(v=>v.o.id===o.on)
   let p=project(a,obs,bounds,tx,tz)
   const target=p.first
   if(!parent&&target&&canSit(a,target,this.theme)&&near(target.o,tx,tz)<target.o.s*.57&&!this.objects.some(v=>v.on===target.o.id)){
     // Only snap onto a table if it is the first contact along the drag.
     o.on=target.o.id;p=target.o
   }
   if(parent){
     if(inside(a,parent,p.x,p.z))return false
     delete o.on
   }
   if(!o.on&&obs.some(b=>inside(a,b,p.x,p.z)))return false
   o.x=p.x;o.z=p.z
   if(child){child.x=o.x;child.z=o.z}
   return near(o,tx,tz)<1e-5
 }
 // No table snapping or sliding during a drive. Check every chord with
 // a swept profile enlarged for the maximum angular motion on that chord.
 drive(o,dist,curvature,rearX,rearZ){
   if(o.on)return 0
   const radius=this.profile(o).radius*o.s,lever=Math.hypot(rearX,rearZ)
   const total=Math.abs(dist)*(1+Math.abs(curvature)*(radius+lever))
   const count=Math.max(1,Math.ceil(total/.017))
   let applied=0
   for(let i=0;i<count;i++){
     const step=dist/count,pose=advanceArc(o,step,curvature,rearX,rearZ)
     const {a,obs,bounds}=this.space(o)
     const dx=pose.x-o.x,dz=pose.z-o.z
     const pad=radius*Math.abs(curvature*step)+Math.abs(step*step*curvature)*(1+lever*Math.abs(curvature))/8
     if(pose.x<bounds[0]+pad||pose.x>bounds[1]-pad||pose.z<bounds[2]+pad||pose.z>bounds[3]-pad)break
     const grown={...a,ranges:a.ranges.map(([lo,hi])=>[lo-pad,hi+pad])}
     if(obs.some(b=>inside(grown,b,o.x,o.z)||sweep(grown,b,o.x,o.z,dx,dz)))break
     if(!this.space({...o,...pose}).clear(pose.x,pose.z))break
     Object.assign(o,pose);applied+=step
   }
   return applied
 }
}
