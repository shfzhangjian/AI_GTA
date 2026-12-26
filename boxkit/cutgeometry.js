// Regions stay in the flat material coordinates of an individual piece.
// One ring is the outside; later rings are holes. Endpoints are never duplicated.
import C from 'clipper-lib'

const S = 1e6
const ip = ([x, y]) => ({X: Math.round(x * S), Y: Math.round(y * S)})
const fp = p => [p.X / S, p.Y / S]
const distance = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1])
const valid = p => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1])
const cross = (a,b) => a[0]*b[1] - a[1]*b[0]
const dot = (a,b) => a[0]*b[0] + a[1]*b[1]
const sub = (a,b) => [a[0]-b[0],a[1]-b[1]]
const at = (a,v,t) => [a[0]+v[0]*t,a[1]+v[1]*t]

function area(ring) {
  let sum = 0
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) sum += cross(ring[j],ring[i])
  return Math.abs(sum)*.5
}

export function regionArea(region) {
  return Math.max(0,region.reduce((sum,ring,i) => sum+(i?-1:1)*area(ring),0))
}

export function contains(region,p) {
  if (!valid(p) || !region.length) return false
  const point = ip(p)
  for (const [i,ring] of region.entries()) {
    const side = C.Clipper.PointInPolygon(point, ring.map(ip))
    if(side === -1) return true // the edge itself is selectable
    if(i === 0 ? !side : side) return false
  }
  return true
}

// Read the tree by depth so cutting a closed loop returns both the holed
// remainder and any separate islands inside it, regardless of source winding.
function boolean(subject, mask, op, decode=fp) {
  const clip = new C.Clipper(C.Clipper.ioStrictlySimple)
  const tree = new C.PolyTree()
  clip.AddPaths(subject, C.PolyType.ptSubject, true)
  clip.AddPaths(mask, C.PolyType.ptClip, true)
  clip.Execute(op, tree, C.PolyFillType.pftEvenOdd, C.PolyFillType.pftNonZero)
  const parts=[]
  const ring = node => node.Contour().map(decode)
  function walk(parent) {
    for(const outer of parent.Childs()){
      const holes = outer.Childs()
      const region = [ring(outer), ...holes.map(ring)]
      if(regionArea(region)>1e-9) parts.push(region)
      for(const hole of holes) walk(hole)
    }
  }
  walk(tree)
  return parts.sort((a,b)=>regionArea(b)-regionArea(a))
}

// Finish a stroke that stops just short of a rim. Cast the extension only
// forward from a tip inside the material, so misses outside stay misses.
function finishTip(region,p,q,reach) {
  if(!contains(region,p)) return p
  const d = distance(p,q)
  if(d < 1/S) return p
  const v = [(p[0]-q[0])/d,(p[1]-q[1])/d]
  let best=Infinity
  for(const r of region){
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const e=sub(r[i],r[j]), w=sub(r[j],p), den=cross(v,e)
      if(Math.abs(den)<1e-12) continue
      const t=cross(w,e)/den, s=cross(w,v)/den
      if(s>=0 && s<=1 && t>=0 && t<=reach && t<best) best=t
    }
  }
  return best===Infinity ? p : at(p,v,best+.0001)
}

export function cutRegion(region,path,close=false,kerf=.024) {
  if(!region?.[0]?.length || !path?.length || !Number.isFinite(kerf) || kerf<=0) return []
  const points=[]
  for(const p of path){
    if(!valid(p)) return []
    if(!points.length || distance(p,points.at(-1))>1e-5) points.push(p)
  }
  if(points.length<2) return []
  if(points.length>3 && distance(points[0],points.at(-1))<1e-5) {
    close=true
    points.pop()
  }
  if(close && points.length<3) return []
  if(!close){
    const reach = Math.max(.085, Math.min(kerf*3,.16))
    const end=points.length-1
    const start=finishTip(region,points[0],points[1],reach)
    points[end]=finishTip(region,points[end],points[end-1],reach)
    points[0]=start
  }
  const radius=Math.max(2,kerf*.5*S)
  const stroke=new C.ClipperOffset(2,Math.max(.25,radius*.045))
  stroke.AddPath(points.map(ip),C.JoinType.jtRound,close?C.EndType.etClosedLine:C.EndType.etOpenRound)
  const mask=[]
  stroke.Execute(mask,radius)
  if(!mask.length) return []
  const input=region.map(r=>r.map(ip))
  const output=boolean(input,mask,C.ClipType.ctDifference)
  // Test against the quantized input, avoiding false positives after folds.
  const before=regionArea(input.map(r=>r.map(fp)))
  return output.reduce((sum,r)=>sum+regionArea(r),0)<before-1e-9 ? output : []
}

export function foldRegion(region,a,b) {
  if(!region?.[0]?.length || !valid(a) || !valid(b)) return null
  const len=distance(a,b)
  if(len<1e-5) return null
  const u=sub(b,a).map(x=>x/len)
  // Rotate coordinates to put the crease on Y=0. Both booleans then have
  // exactly matching hinge vertices, including when a hole meets the line.
  let left=Infinity,right=-Infinity,top=0,bottom=0
  const saved=new Map(),hits=[]
  const paths = region.map(r=>{
    const local=r.map(p=>{
      const v=sub(p,a), x=dot(u,v), y=cross(u,v)
      const q=ip([x,y])
      left=Math.min(left,q.X);right=Math.max(right,q.X)
      top=Math.max(top,q.Y);bottom=Math.min(bottom,q.Y)
      saved.set(q.X+','+q.Y,p)
      return {x,y,q}
    })
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const p=local[j],q=local[i]
      if(!p.q.Y) hits.push(p.x)
      if(p.q.Y*q.q.Y<0){
        const exact=p.x+(q.x-p.x)*p.y/(p.y-q.y)
        const quant=p.q.X+(q.q.X-p.q.X)*p.q.Y/(p.q.Y-q.q.Y)
        hits.push(exact)
        saved.set(Math.round(quant)+',0',at(a,u,exact))
      }
    }
    return local.map(p=>p.q)
  })
  if(!top || !bottom || hits.length<2) return null
  const mask=[[
    {X:left-1,Y:0},{X:right+1,Y:0},{X:right+1,Y:top+1},{X:left-1,Y:top+1}
  ]]
  const decode=q=>{
    const p=saved.get(q.X+','+q.Y)
    return p?[...p]:at(a,u,q.X/S)
  }
  const plus=boolean(paths,mask,C.ClipType.ctIntersection,decode)
  const minus=boolean(paths,mask,C.ClipType.ctDifference,decode)
  if(!plus.length || !minus.length) return null
  hits.sort((x,y)=>x-y)
  return {plus,minus,start:at(a,u,hits[0]),end:at(a,u,hits.at(-1))}
}
