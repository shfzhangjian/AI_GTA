import * as T from 'three'
import {G,mapFor,shadow} from './world.js'
import {blade} from './stationery.js'
import {packageArt} from './pack.js'
// The same dimensions are used by the cutting die, five hinges and Blender head.
const W=2.95,H=2.06,D=1.76,X=W/2,Y=H/2
export const die=[[-X-D,Y],[-X,Y],[-X,Y+D],[X,Y+D],[X,Y],[X+D+W,Y],[X+D+W,-Y],[X,-Y],[X,-Y-D],[-X,-Y-D],[-X,-Y],[-X-D,-Y],[-X-D,Y]]
export const segments=die.slice(1).map(([x,y],i)=>Math.hypot(x-die[i][0],y-die[i][1]))
export const total=segments.reduce((a,b)=>a+b)
export function pathPoint(length){
 let i=0
 while(i<segments.length-1&&length>=segments[i])length-=segments[i++]
 const [ax,ay]=die[i],[bx,by]=die[i+1],dx=bx-ax,dy=by-ay,t=Math.min(1,length/segments[i])
 return {x:ax+dx*t,y:ay+dy*t,dx:dx/segments[i],dy:dy/segments[i],rest:(1-t)*segments[i],i}
}
function printed(i){
 const cv=document.createElement('canvas');cv.width=768;cv.height=960
 const ctx=cv.getContext('2d')
 ctx.drawImage(packageArt(i),0,0)
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;return tx
}
function rect(parent,x,y,w,h,idx,logo=false){
 let edge=new T.MeshStandardMaterial({color:0x996440})
 let paper=new T.MeshStandardMaterial({map:mapFor(idx)})
 let m=new T.Mesh(new T.BoxGeometry(w,h,.049),[edge,edge,edge,edge,paper,logo?new T.MeshStandardMaterial({map:printed(idx)}):paper])
 m.receiveShadow=m.castShadow=true;m.position.set(x,y,0);parent.add(m);return m
}
function rule(parent,x,y,w,h,inverse=false){
 let lineMat=new T.MeshBasicMaterial({color:inverse?0xf3ffdb:0x8c4b24})
 let q=new T.Mesh(new T.PlaneGeometry(w,h),lineMat);q.position.set(x,y,.031);parent.add(q)
}
function crease(p,x,y,dx,dy){
 let n=Math.ceil(Math.max(dx,dy)*5)
 for(let i=0;i<n;i++)rule(p,x+dx*(i+.5)/n,y+dy*(i+.5)/n,dx?dx*.63/n:.021,dy?dy*.63/n:.021)
}
export function cutting(idx){
 let p=G(),base=G();p.add(base)
 const l=-X-D-.34,r=X+D+W+.34,t=Y+D+.38,b=-t
 const mat=new T.MeshStandardMaterial({map:mapFor(idx)})
 function piece(pts,extrude,where,z=0){
  let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  let geo=new T.ExtrudeGeometry(s,{depth:.094,bevelEnabled:false})
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.45,uv.getY(i)*.45)
  let q=new T.Mesh(geo,[mat,new T.MeshStandardMaterial({color:0x925029})]);q.position.z=z-.094;q.receiveShadow=q.castShadow=true;where.add(q)
 }
 piece(die,true,p)
 let waste=[]
 for(let [x1,x2,k1,k2] of [[l,-X,-X-D,-X],[X,r,X+D+W,X]])for(let a of [-1,1]){
  let scrap=G();waste.push(scrap);p.add(scrap)
  piece([[x1,t*a],[x2,t*a],[x2,(Y+.009)*a],[x1,(Y+.009)*a]],true,scrap,-.005)
  let c=Math.sign(x1);scrap.userData.dir=[c,a]
 }
 for(let c of [-1,1]){
  let strip=G();p.add(strip);strip.userData.dir=[c,0];waste.push(strip)
  let u=c<0?l:r,v=c<0?-X-D-.008:X+D+W+.008
  piece([[u,-Y],[v,-Y],[v,Y],[u,Y]],true,strip)
  let top=G();p.add(top);top.userData.dir=[0,c];waste.push(top)
  let v1=(Y+D+.008)*c
  piece([[-X,c*t],[X,c*t],[X,v1],[-X,v1]],true,top)
 }
 for(let a of [-1,1]){crease(p,a*X,-Y,0,H);crease(p,-X,a*Y,W,0)}
 crease(p,X+D,-Y,0,H)
 // Remnants of the previous packaging live in the offcuts.
 for(let i=0;i<4;i++){
  let o=waste[i],side=o.userData.dir[0],v=o.userData.dir[1],x=side<0?-2.57:4.29
  if(i===0||i===3){
   const tx=printed(idx);let m=new T.Mesh(new T.PlaneGeometry(1.33,1.66),new T.MeshBasicMaterial({map:tx}))
   m.position.set(x,v*2.097,.006);o.add(m)
  }else{
   for(let j=0;j<23;j++)rule(o,x-.78+j*.064,v*2.04,.018+(j%3)*.012,.61)
   for(let j=0;j<2;j++)rule(o,x-.24,v*(1.51-j*.11),1.04-j*.31,.042)
  }
 }
 const shears=G(),blades=[blade(-1),blade(1)]
 shears.add(...blades)
 const cutter=G();p.add(cutter);cutter.add(shears)
 shears.position.y=-.77;shears.rotation.x=Math.PI/2;shears.scale.setScalar(.66)
 const ao=shadow(1.65,3.06,.35);ao.position.set(.12,-.87,-.122);cutter.add(ao)
 cutter.position.z=.18
 return {p,waste,blades,cutter}
}
export function folding(idx){
 const p=G(),board=G();p.add(board)
 const face=rect(board,0,0,W,H,idx)
 const hinge=(par,x,y,ox,oy,w,h,a,sgn,logo=false)=>{
   const pivot=G();pivot.position.set(x,y,0);par.add(pivot)
   let sheet=rect(pivot,ox,oy,w-.009,h-.009,idx,logo)
   return {pivot,sheet,a,sgn}
 }
 const right=hinge(board,X,0,D/2,0,D,H,'y',1)
 const back=hinge(right.pivot,D,0,X,0,W,H,'y',1,true)
 const left=hinge(board,-X,0,-D/2,0,D,H,'y',-1)
 const top=hinge(board,0,Y,0,D/2,W,D,'x',-1)
 const bottom=hinge(board,0,-Y,0,-D/2,W,D,'x',1)
 const hinges=[left,top,bottom,back,right]
 for(let a of [-1,1]){crease(board,a*X,-Y,0,H);crease(board,-X,a*Y,W,0)}
 crease(right.pivot,D,-Y,0,H)
 return {p,board,face,hinges}
}
