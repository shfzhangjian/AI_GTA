import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,s,t)=>lerp(a,b,1-Math.exp(-t*s))
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const rand=(a,b)=>a+Math.random()*(b-a)
export function sight(o,d,max,box,pad=0){
 let n=0,f=max
 for(const axis of ['x','y','z']){
   let a=box.min[axis]-pad-o[axis],b=box.max[axis]+pad-o[axis],k=d[axis]
   if(Math.abs(k)<1e-8){if(a>0||b<0)return Infinity;continue}
   a/=k;b/=k
   if(k<0){let tmp=a;a=b;b=tmp}
   n=Math.max(n,a);f=Math.min(f,b)
   if(n>f)return Infinity
 }
 return n
}
export function cast(boxes,o,dir,max=180,pad=0,skip=null){
 let dist=max,target=null
 for(const box of boxes){
  if(box.gone||box===skip)continue
  const t=sight(o,dir,dist,box,pad)
  if(t<dist){dist=t;target=box}
 }
 if(dir.y<0&&-o.y/dir.y<dist){dist=-o.y/dir.y;target=null}
 return {dist,target,pos:o.clone().addScaledVector(dir,dist)}
}
export function boxAt(x,y,z,w,h,d,props={}){
 return {min:V(x-w/2,y-h/2,z-d/2),max:V(x+w/2,y+h/2,z+d/2),x,y,z,w,h,d,...props}
}
export function resolve(pos,boxes,r,height=1.7){
 for(const b of boxes){
   if(b.gone||pos.y>=b.max.y-.02||pos.y+height<b.min.y||Math.abs(pos.x-b.x)>=r+b.w/2||Math.abs(pos.z-b.z)>=r+b.d/2) continue
   const dx=pos.x-b.x,dz=pos.z-b.z,ox=r+b.w*.5-Math.abs(dx),oz=r+b.d*.5-Math.abs(dz)
   if(ox<oz)pos.x+=dx<0?-ox:ox
   else pos.z+=dz<0?-oz:oz
 }
 pos.x=clamp(pos.x,-47,47);pos.z=clamp(pos.z,-49,49)
}
export const rifle={rate:10,mag:32,load:1.83,power:dist=>lerp(36,27,clamp((dist-28)/40)),head:2.1,leg:.8}
export const aimRatio=(fov,zoom)=>Math.tan(zoom*Math.PI/360)/Math.tan(fov*Math.PI/360)
export function shotClock(now,next,action){
 const gap=1/rifle.rate
 if(next<now-gap)next=now
 while(next<=now+1e-7){next+=gap;if(!action())break}
 return next
}
