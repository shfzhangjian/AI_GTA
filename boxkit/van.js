import {matrix,ids,flex,shift,markFold} from './craftdata.js'
import {vanNet,rimPrint} from './vanNet.js'
import {opposite,findMate} from './twinAxle.js'
import {drill,mountShaft,axles,mountWheel,fitDevice,installGear,wheelFrom,circle,distance} from './chassis.js'
import {standardWires} from './wiring.js'

export const named=(doc,name)=>doc.parts.find(p=>p.van===name)
export const folds=doc=>doc.links.filter(l=>l.target!=null&&l.kind==='fold')
export const pendingFolds=doc=>folds(doc).filter(l=>Math.abs(l.angle-l.target)>.001)
export const sidePanel=p=>p?.van==='near'||p?.van==='far'
export const bodyOf=doc=>doc.parts.find(p=>axles(p).length)||named(doc,'near')
// Crease the user's actual sheet. Splitting in the original material
// coordinates keeps ink continuous at the folds and respects hand-cut edges.
export function scoreBody(doc,p,depth){
 if(!p||p.van||p.power||p.bores?.length||p.gears?.length||doc.links.some(l=>l.a===p.id||l.b===p.id))return '请选一张尚未装配的独立纸板'
 const xs=p.r[0].map(v=>v[0]),ys=p.r[0].map(v=>v[1])
 const lo=Math.min(...ys),hi=Math.max(...ys),x0=Math.min(...xs),x1=Math.max(...xs)
 const mid=(lo+hi)*.5,d=depth*.5
 if(x1-x0<3.55||hi-lo-depth<2.78)return '侧板空间不够，请选窄车身或加一张整纸'
 const start=doc.links.length
 const l=markFold(doc,p,[x0-1,mid-d],[x1+1,mid-d],true)
 const r=l&&markFold(doc,ids(doc,l.a),[x1+1,mid+d],[x0-1,mid+d],true)
 if(!l||!r||doc.links.length!==start+2||l.a!==r.a)return '折线经过了缺口，请换一张连续的纸板'
 l.target=r.target=90
 for(const [id,name] of [[l.a,'roof'],[l.b,'near'],[r.b,'far']]){
   const panel=ids(doc,id)
   panel.van=name;panel.customNet=true
 }
 return ''
}
export function faceToFront(doc,p){
 // A rigid change of the workbench frame preserves every point, crease,
 // bore and glue constraint, including the parts left on the desk.
 const m=matrix(p).invert()
 shift(doc.parts,m)
 return m
}
export function alignSpots(doc,p){
 const candidates=[]
 for(const q of doc.parts)if(q!==p)for(const h of q.bores||[]){
   const other=opposite(doc,q,h.xy)
   if(other?.part===p&&!p.bores?.some(b=>distance(other.xy,b.xy)<.015))candidates.push(other.xy)
 }
 return candidates
}
export function insertThrough(doc,p,h){
 if(!h)return '点圆孔，把轴穿进车身'
 const across=opposite(doc,p,h.xy),mate=findMate(doc,p,h)
 if(p.van&&pendingFolds(doc).length)return '先把四个车身面折起来'
 if(!across&&(p.van||doc.links.some(l=>l.kind==='fold'&&(l.a===p.id||l.b===p.id))))return '两侧板要平行，孔位要正对另一侧'
 if(across&&!mate)return '两孔尚未对齐或中间有遮挡，翻到另侧检查'
 if(mate?.hole.shaft)return '这里已经穿过车轴了'
 if(mate&&mate.depth>0)return '这面朝向车内，请反向折出外壁'
 if(mate&&axles(p).some(a=>a.twin?.pid!==mate.part.id))return '请让两根轴穿过相同的两块侧板'
 const err=mountShaft(p,h)
 if(err)return err
 if(mate)h.twin={pid:mate.part.id,depth:-mate.depth}
 h.independent=true
 return ''
}
export function axleOrigin(doc,p,h){
 if(!p||!h)return null
 if(h.shaft)return {p,h,side:1}
 for(const q of doc.parts)for(const b of axles(q)){
   if(b.twin?.pid===p.id&&findMate(doc,q,b)?.hole===h)return {p:q,h:b,side:-1}
 }
 return null
}
export function readyVan(stock=0){
 const doc=vanNet(stock)
 for(const link of folds(doc))if(!flex(doc,link,link.target,true))throw Error('纸样折叠受阻')
 const near=named(doc,'near')
 faceToFront(doc,near)
 const check=error=>{if(error)throw Error(error)}
 for(const x of [-1.43,1.43]){
   check(drill(near,[x,-.76]))
   const far=opposite(doc,near,[x,-.76])
   check(drill(far.part,far.xy))
   const h=near.bores.at(-1)
   check(insertThrough(doc,near,h))
   for(const s of [1,-1]){
     const p=rimPrint({r:[circle([0,0],.56)],ink:[],stock})
     check(drill(p,[0,0]))
     check(mountWheel(near,h,wheelFrom(p),s))
   }
 }
 check(fitDevice(near,'motor',[-1.43,.02]))
 check(installGear(near,near.bores[0]))
 check(fitDevice(near,'battery',[-.27,-.15]))
 check(fitDevice(near,'switch',[.66,-.23]))
 near.power.wires=standardWires()
 near.power.wired=true
 return doc
}
