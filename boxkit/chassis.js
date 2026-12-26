// All mounting coordinates are local to their paper face. A drilled hole
// is part of the polygon, so the hole remains after removing the shaft.
import {contains} from './cutgeometry.js'
import {Matrix4,Vector3} from 'three'
import {intact} from './twinAxle.js'
import {wireState} from './wiring.js'
import {controlVolumes,stub,limit} from './steering.js'
export const boreRadius=.097, pitch=.78
export const circle=(xy,r,n=48)=>Array.from({length:n},(_,i)=>{
 const a=2*Math.PI*i/n
 return [xy[0]+r*Math.cos(a),xy[1]+r*Math.sin(a)]
})
export const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
export function edgeDistance(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)
}
export function clearance(r,xy){
 let d=Infinity
 for(const ring of r)for(let i=0;i<ring.length;i++)d=Math.min(d,edgeDistance(xy,ring[i],ring[(i+1)%ring.length]))
 return d
}
export function roundInfo(p){
 if(!p||p.r[0].length<7)return null
 const points=p.r[0],xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
 const center=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2]
 const rs=points.map(a=>distance(center,a))
 const radius=rs.reduce((a,b)=>a+b)/rs.length
 return Math.min(...rs)>.74*radius&&Math.max(...rs)<1.23*radius?{center,radius}:null
}
export function drill(p,at){
 const rim=roundInfo(p)
 let xy=rim&&distance(at,rim.center)<rim.radius*.66?rim.center:at.slice()
 if(!rim){
   const other=p.bores?.find(h=>Math.abs(h.xy[1]-xy[1])<.18&&Math.abs(h.xy[0]-xy[0])>.7)
   if(other)xy[1]=other.xy[1]
 }
 if(!contains(p.r,xy)||clearance(p.r,xy)<boreRadius+.028)return '打孔要离边缘和已有孔稍远一点'
 if(volumes(p).some(v=>distance(xy,v.xy)<v.radius+boreRadius))return '这里已经有零件了'
 p.r=[...p.r,circle(xy,boreRadius,28).reverse()]
 ;(p.bores??=[]).push({xy})
 return ''
}
export function closestBore(p,xy){
 return (p.bores||[]).reduce((a,b)=>!a||distance(b.xy,xy)<distance(a.xy,xy)?b:a,null)
}
export function axles(p){return p?.bores?.filter(h=>h.shaft)||[]}
export function wheelFrom(p){
 const shape=roundInfo(p)
 if(!shape||shape.radius<.22||shape.radius>1.7)return null
 const h=p.bores?.find(h=>!h.shaft&&distance(shape.center,h.xy)<shape.radius*.18)
 if(!h||p.gears?.length||p.power||p.devices||axles(p).length)return null
 const outer=Math.max(...p.r[0].map(pt=>distance(pt,h.xy)))
 return {r:structuredClone(p.r),stock:p.stock,ink:structuredClone(p.ink),radius:shape.radius,outer,xy:h.xy.slice()}
}
export const shaftLength=1.94, offset=.805
// Place the gear pair outside the wheel when its rim clears the extended
// motor spindle. Oversize, hand-cut wheels use the inner mounting holes.
export const outerZ=.877,innerZ=.338
export function gearDepth(p){
 const m=p.power?.motor
 const mount=p.power?.mounts?.motor
 if(mount&&(mount.pid!==p.id||mount.face<0))return innerZ
 if(!m||axles(p).some(h=>h.wheel&&distance(h.xy,m)<=.066+rimRadius(h.wheel)))return innerZ
 return axles(p).some(h=>h.twin)?.655:outerZ
}
// Depth is measured along the spindle. Z is the same gear plane measured
// along the shaft owner's normal, including the far wall's displacement.
export function gearStation(p){
 const depth=gearDepth(p),m=p.power?.mounts?.motor
 const far=!!m&&m.pid!==p.id
 const axis=far?1:m?.face??1
 const wall=far?-(axles(p).find(h=>h.twin?.pid===m.pid)?.twin.depth||0):0
 return {depth,axis,z:wall+axis*depth,phase:m?.phase||0}
}
const rimRadius=w=>w.outer??w.radius
// The motor-side washer needs room for the gear. The other wheel sits
// snug against its own panel. Older documents shared one wheel design.
export const wheelAt=(h,side)=>side===1?h.wheel:h.independent||h.twin?h.back:h.wheel
export const wheelZ=(h,side)=>h.kingpin?(side===1?0:-h.twin.depth)+side*(h.kingpin+stub):!h.twin?side*offset:side===1?.58:-h.twin.depth-.18
export function axleEnds(p,h){
 const extra=h.gear&&gearDepth(p)>innerZ?.108:0
 return [wheelZ(h,-1)-.165,wheelZ(h,1)+.165+extra]
}
export function wheelCount(p){
 return axles(p).reduce((n,h)=>n+Number(!!wheelAt(h,1))+Number(!!wheelAt(h,-1)),0)
}
export const radii={motor:.49,battery:.552,switch:.31}
export const partKeys=['motor','battery','switch']
export const deviceSize={motor:[.475,.295,.4],battery:[.52,.315,.34],switch:[.29,.215,.28]}
export function deviceAt(p,kind){
 if(p.devices?.[kind])return p.devices[kind]
 if(!p.power?.mounts&&p.power?.[kind])return {xy:p.power[kind],face:1,owner:p.id}
}
export function volumes(p){
 const out=[],station=gearStation(p)
 for(const h of axles(p)){
  const [a,b]=axleEnds(p,h)
  out.push({kind:'shaft',xy:h.xy,radius:.07,z:(a+b)/2,half:(b-a)/2})
  for(let face of [-1,1]){
   const w=wheelAt(h,face)
   out.push({kind:'cap',xy:h.xy,radius:.14,z:(face===1?b:a)-face*.05,half:.052})
   if(w)out.push({kind:'wheel',xy:h.xy,radius:rimRadius(w)+(h.kingpin ? .134 : 0),z:wheelZ(h,face),half:h.kingpin ? .112+rimRadius(w)*Math.sin(limit) : .064})
  }
  if(h.gear){
    out.push({kind:'gear',drivenBy:p.id,xy:h.xy,radius:.45,z:station.z+station.axis*.052,half:.052})
  }
 }
 for(const k of partKeys){
   const device=deviceAt(p,k)
   if(!device)continue
   const {xy,face,owner}=device
   const depth=owner===p.id?station.depth:innerZ
   const half={motor:.21,battery:.175,switch:.145}[k]
   const radius=p.devices?.[k]?Math.hypot(...deviceSize[k].slice(0,2)):radii[k]
   if(k==='motor'&&depth===innerZ&&p.devices?.motor){
     // Isolate the tooth ring from the housing. Only the teeth are
     // allowed to overlap a corresponding shaft gear on the other panel.
     out.push({kind:k,xy,radius,z:face*.1835,half:.1515})
     out.push({kind:k,pinionFor:owner,xy,radius:.45,z:face*(depth+.052),half:.052})
   }else out.push({kind:k,xy,radius,z:face*(.032+half),half})
   if(k==='motor'&&depth>innerZ){
     out.push({kind:k,xy,radius:.45,z:face*(depth+.052),half:.059})
     out.push({kind:k,xy,radius:.051,z:face*(depth+.40)/2,half:(depth-.40)/2})
   }
 }
 return out.concat(controlVolumes(p))
}
export function mountShaft(p,h){
 if(!h)return '先打孔，再点孔位穿轴'
 if(h.shaft)return '这个孔已经穿轴了'
 if(partKeys.some(k=>deviceAt(p,k)&&distance(h.xy,deviceAt(p,k).xy)<radii[k]+.099))return '这个孔被电器挡住了'
 if(axles(p).some(a=>distance(h.xy,a.xy)<Math.max(.37,a.wheel?rimRadius(a.wheel)+.17:0,a.back?rimRadius(a.back)+.17:0,a.gear?.55:0)))return '这根轴会碰到旁边的轮子或车轴'
 h.shaft=true
 return ''
}
export function mountWheel(p,h,wheel,side=1){
 if(!h?.shaft)return '请点已经穿好的轴'
 if(!wheel)return '先选一片中心打过孔的圆形纸板'
 if(axles(p).some(a=>a!==h&&distance(a.xy,h.xy)<(wheelAt(a,side)?rimRadius(wheelAt(a,side)):.16)+rimRadius(wheel)+.025))return '相邻车轮会相碰，试试小一点的纸轮'
 const other=wheelAt(h,-side)
 if((h.twin||h.independent)&&other&&Math.abs(other.radius-wheel.radius)>.045)return '同轴两端的纸轮大小差太多，请换一片'
 if(side===-1){h.back=structuredClone(wheel);h.independent=true}
 else h.wheel=structuredClone(wheel)
 return ''
}
export function fitDevice(p,kind,at){
 if(p.power?.mounts||p.devices)return '请在对应安装面上调整组件'
 const power=p.power||{}
 const available=xy=>{
   if(!contains(p.r,xy)||clearance([p.r[0]],xy)<.16)return false
   const [w,h]={motor:[.48,.30],battery:[.52,.315],switch:[.29,.215]}[kind]
   for(let x of [-w,w])for(let y of [-h,h])if(!contains(p.r,[xy[0]+x,xy[1]+y]))return false
   for(const key of partKeys)if(key!==kind&&power[key]&&distance(xy,power[key])<radii[kind]+radii[key]+.014)return false
   if(p.gears?.some(g=>g.face>0&&distance(g.xy,xy)<radii[kind]+.5))return false
   return !(p.bores||[]).some(b=>distance(b.xy,xy)<(kind==='motor'?.699:radii[kind]+(b.gear?.46:.1)))
 }
 let xy=at.slice()
 if(kind==='motor'){
   const choices=[]
   for(const h of axles(p)){
    const a=Math.atan2(at[1]-h.xy[1],at[0]-h.xy[0])
    for(let i=0;i<=48;i++){
      const b=i?Math.PI*2*i/48:a
      const pos=[h.xy[0]+pitch*Math.cos(b),h.xy[1]+pitch*Math.sin(b)]
      if(available(pos))choices.push(pos)
    }
   }
   xy=choices.sort((a,b)=>distance(a,at)-distance(b,at))[0]
   if(!xy)return axles(p).length?'车轴周围没有马达空间，请挪开其他组件':'先在同一面穿好车轴'
   for(const h of axles(p))delete h.gear
 }
 if(!available(xy))return '这里装不下，换个空位置试试'
 p.power={...power,[kind]:xy,wired:false,on:false,wires:[]}
 return ''
}
export function installGear(p,h){
 if(p.power?.mounts)return '请在马达所在的安装面上装齿轮'
 if(!p.power?.motor||!h?.shaft)return '先安装马达，再选择要驱动的轴'
 if(Math.abs(distance(h.xy,p.power.motor)-pitch)>.002)return '齿轮够不到这根轴，点靠近马达的轴'
 if(axles(p).some(a=>a!==h&&distance(a.xy,h.xy)<.59))return '这个齿轮会卡住相邻的轴'
 for(const k of ['battery','switch'])if(p.power[k]&&distance(p.power[k],h.xy)<radii[k]+.455)return '传动齿轮被挡住了，挪开旁边的组件'
 for(const q of axles(p))delete q.gear
 h.gear=true
 return ''
}
export function chassis(doc){
 return doc?.parts.filter(p=>p.power||axles(p).length).sort((a,b)=>{
   const score=p=>axles(p).length+(p.power?.motor?20:0)+(p.power?2:0)
   return score(b)-score(a)
 })[0]
}
export function linkedPanels(doc,p){
 const connected=new Set([p.id])
 for(const id of connected)for(const l of doc.links||[]){
   if(l.a===id)connected.add(l.b)
   if(l.b===id)connected.add(l.a)
 }
 return connected
}
export const panelFrame=(owner,panel)=>new Matrix4().fromArray(owner.m).invert().multiply(new Matrix4().fromArray(panel.m))
export function mountSide(owner,kind,panel,face){
 if(face!==1&&face!==-1)return '请选择纸板的正面或背面'
 const shafts=axles(owner),twin=shafts.find(h=>h.twin)?.twin
 if(kind==='motor'){
   if(panel.id===owner.id)return ''
   if(!twin||panel.id!==twin.pid)return '马达要装在穿轴的侧板上'
   const n=panelFrame(owner,panel).elements[10]
   if(Math.abs(n)<.999999)return '请把两块侧板折到平行位置'
   if(n*face<0)return '另一侧的轮子靠近外壁，请把马达装在内壁'
 }
 if(kind==='switch'){
   // A player-cut panel keeps the original sheet coordinates. Its middle
   // can lie entirely below y=0, unlike the centred van template.
   const ys=owner.r[0].map(pt=>pt[1])
   const center=new Vector3(0,(Math.min(...ys)+Math.max(...ys))/2,-(twin?.depth||0)/2)
   if(shafts.length)center.x=shafts.reduce((s,h)=>s+h.xy[0],0)/shafts.length
   center.applyMatrix4(panelFrame(owner,panel).invert())
   if(Math.abs(center.z)<.015?face<0:center.z*face>0)return '开关要装在车身外壁或车顶外侧'
 }
 return ''
}
const validXY=xy=>Array.isArray(xy)&&xy.length===2&&xy.every(Number.isFinite)
function checkMounts(doc,p,connected){
 const {power}=p
 for(const kind of partKeys){
   const m=power.mounts[kind],panel=m&&doc.parts.find(q=>q.id===m.pid),device=panel?.devices?.[kind]
   if(!device||!connected.has(m.pid)||device.owner!==p.id||device.face!==m.face||
     !validXY(m.xy)||!validXY(device.xy)||!validXY(power[kind])||distance(device.xy,m.xy)>.001||
     !contains(panel.r,m.xy))return '安装面已改变，请重新安装电器'
   const issue=mountSide(p,kind,panel,m.face)
   if(issue)return issue
   const local=new Vector3(...m.xy,0).applyMatrix4(panelFrame(p,panel))
   if(distance(local.toArray(),power[kind])>.015)return '组件位置已变化，请重新安装'
 }
 return ''
}
export function driveInfo(doc){
 const p=chassis(doc),power=p?.power||{},wheels=axles(p).filter(q=>q.wheel)
 const result={has:!!p,ready:false,on:!!power.on,reason:'',speed:0,p}
 const stop=reason=>({...result,reason})
 if(!p||axles(p).length<2)return stop('在两侧板下沿对孔，穿好前后两根轴')
 const axes=axles(p)
 if(axes.some(h=>h.twin&&!intact(doc,p,h)))return stop('两侧轴孔已经错位，请拆轴重新对齐')
 if(axes.some(h=>h.twin)&&axes.some(h=>h.twin?.pid!==axes[0].twin?.pid))return stop('请让两根车轴穿过相同的两块侧板')
 if(axes.some(h=>!h.wheel||!wheelAt(h,-1)))return stop('每根轴的两端都要分别装上纸轮')
 if(!power.motor)return stop('在车轴上方装马达')
 const driven=wheels.find(h=>h.gear)
 if(!driven||Math.abs(distance(driven.xy,power.motor)-pitch)>.002)return stop('给靠近马达的轴装传动齿轮')
 if(!power.battery)return stop('给车身装电池')
 if(!power.switch)return stop('装上电源开关')
 const connected=linkedPanels(doc,p)
 if(power.mounts){
   const issue=checkMounts(doc,p,connected)
   if(issue)return stop(issue)
 }
 const circuit=wireState(p)
 if(!power.wired||!circuit.ready)return stop(circuit.reason||'请逐根连接电池、开关与马达')
 if(power.mounts){
   const routed=r=>Array.isArray(r?.path)&&r.path.length>=2&&r.path.every(pt=>Array.isArray(pt)&&pt.length===3&&pt.every(Number.isFinite))
   if(!Array.isArray(power.wires)||!Array.isArray(power.routes)||power.routes.length!==3||
     ![0,1,2].every(i=>routed(power.routes[i])))return stop('请在车身上布好三根导线')
 }
 const ordered=wheels.sort((a,b)=>a.xy[0]-b.xy[0])
 const a=ordered[0],b=ordered.at(-1),span=distance(a.xy,b.xy)
 if(span<.51||Math.abs(b.xy[1]-a.xy[1])>span*.77)return stop('前后轴请沿车身横向分开')
 const slope=Math.atan2(b.xy[1]-a.xy[1],b.xy[0]-a.xy[0])-Math.asin(Math.max(-1,Math.min(1,(b.wheel.radius-a.wheel.radius)/span)))
 const height=xy=>xy[1]*Math.cos(slope)-xy[0]*Math.sin(slope)
 const ground=height(a.xy)-a.wheel.radius
 if(wheels.some(h=>[1,-1].some(side=>Math.abs(height(h.xy)-wheelAt(h,side).radius-ground)>.045)))return stop('调整轴高，让两边车轮同时着地')
 const inv=new Matrix4().fromArray(p.m).invert()
 for(let q of doc.parts)if(connected.has(q.id)){
   const m=inv.clone().multiply(new Matrix4().fromArray(q.m))
   if(q.r[0].some(v=>height(new Vector3(...v,0).applyMatrix4(m).toArray())<ground+.012))return stop('车身碰地了，换大轮或把轴装低些')
   if(power.mounts&&(q.devices||q===p))for(const v of volumes(q))if(partKeys.includes(v.kind)||v.kind==='gear'){
     const e=m.elements,c=height(new Vector3(...v.xy,v.z).applyMatrix4(m).toArray())
     const tilt=height([e[8],e[9]])
     if(c-v.half*Math.abs(tilt)-v.radius*Math.sqrt(Math.max(0,1-tilt*tilt))<ground+.01)return stop('组件碰地了，请把安装位置调高')
   }
 }
 return {...result,ready:true,reason:power.on?'已通电，可以试跑':'合上开关即可试跑',slope,connected,speed:driven.wheel.radius*3.65,direction:circuit.direction}
}
