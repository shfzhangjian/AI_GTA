import {Matrix4,Vector3} from 'three'
import {driveInfo,clearance,circle} from './chassis.js'
import {fronts,rigDimensions,limit,stub} from './steering.js'
import {intersects,halfThickness} from './papermotion.js'
import {traceCable} from './cableRoute.js'
import {harnessClear} from './feedthrough.js'
import {plugs} from './harness.js'
import {contains} from './cutgeometry.js'

export const channels={steer:['servo','ch1'],drive:['esc','ch2']}
export const socketNames={servo:'舵机',ch1:'CH1',esc:'电调',ch2:'CH2'}
export const pinColors={servo:0x0f9489,ch1:0x0f9489,esc:0xf67737,ch2:0xf67737}
const ends=p=>p.rc?.lines||[]
const baseWires=p=>p.power.routes.map(r=>r.path)
export function canUpgrade(doc,p){
 const info=driveInfo(doc),[rear,front,...more]=fronts(p)
 if(!info.ready||info.p!==p||!p.power?.mounts)return '请先接好内装车的动力电路'
 if(!front?.twin||!rear?.twin||more.length)return '需要两根穿过两侧板的车轴'
 if(!rear.gear)return '前轴要留给转向，请把马达和传动齿轮移到车尾轴'
 if(p.power.mounts.motor.face!==-1)return '电调要接在车内的马达上，请把马达装到内壁'
 const r=rigDimensions(p)
 if(Math.abs(info.slope)>.025||Math.abs(rear.xy[1]-r.y)>.04)return '两根轴需要等高，请调整轴孔和车轮'
 if(r.drop<.295||r.depth<.78||r.span<2.03)return '转向空间不足，请加大轮径、车宽或轴距'
 return ''
}
export function receiverSpot(p){
 const r=rigDimensions(p)
 return [(r.x+r.rear)*.5-.34,r.y+.237]
}
export function sockets(p){
 const r=rigDimensions(p),q=p.rc?.rx
 if(!r)return {}
 const t={},add=(k,pos,face=-1)=>t[k]={pos,normal:[0,0,face],id:k}
 if(p.rc?.servo)add('servo',[r.servoX-.107,r.servoY+.018,-.447])
 if(q){
   add('ch1',[q[0]+.158,q[1],-.34]);add('ch2',[q[0]-.158,q[1],-.34])
   const m=p.power.mounts.motor,x=p.power.motor[0],y=p.power.motor[1],far=m.pid!==p.id
   add('esc',[x+.61,y-.25,far?-r.depth+.315:-.315],far?1:-1)
 }
 return t
}
export function controlState(p){
 const rc=p?.rc
 if(!rc?.servo)return 'servo'
 if(!rc.rod)return 'rod'
 if(!rc.rx)return 'rx'
 for(const [key,[a,b]] of Object.entries(channels)){
   const wire=ends(p).find(w=>w.key===key),pins=sockets(p)
   if(!wire?.path?.length||!pins[a]||!pins[b])return key
   const same=(pt,t)=>pt.every((x,i)=>Math.abs(x-t.pos[i])<.002)
   if(!same(wire.path[0],pins[a])||!same(wire.path.at(-1),pins[b]))return key
 }
 return 'ready'
}
export const remoteReady=p=>!!p?.rc?.rod&&controlState(p)==='ready'
function solid(m,x,y,z,w,h,d){
 const mat=m.clone().multiply(new Matrix4().makeTranslation(x,y,z)).scale(new Vector3(1,1,d/halfThickness))
 return {m:mat.toArray(),r:[[[-w,-h],[w,-h],[w,h],[-w,h]]]}
}
// An added bracket can lift a slack power lead. Keep the player's terminals,
// feedthroughs and their order, and only commit the new paths as a set.
function clearLeads(doc,p){
 if(harnessClear(doc,p))return ''
 const power=p.power,original=power.routes
 const jacks=new Map(plugs(doc,p).map(t=>[t.id,t]))
 const routes=[]
 for(const [i,[a,b]] of power.wires.entries()){
   const via=original[i].via
   const result=traceCable(doc,p,jacks.get(a),jacks.get(b),via,routes.map(w=>w.path))
   if(result.error)return result.error
   routes.push({via,path:result.path})
 }
 power.routes=routes
 if(harnessClear(doc,p))return ''
 power.routes=original
 return '会挡住已有导线或插头，请换位置或重新走线'
}
function fitCheck(doc,p){
 const m=new Matrix4().fromArray(p.m),r=rigDimensions(p),rc=p.rc
 const {x,y,servoX,servoY,servoZ,rodY,depth,offset}=r
 // Only strip the active owner's running gear: the new front parts replace
 // it. Keep other sheets and their own fittings, shafts and leads intact.
 const plain=doc.parts.map(q=>q===p?{m:q.m,r:q.r,gears:q.gears,devices:q.devices}:q)
 const fixed=plain.concat(fronts(p).map(h=>solid(m,...h.xy,r.z,.075,.075,depth/2+.01)))
 const servo=solid(m,servoX,servoY,-.21,.221,.153,.174)
 const blocks=[servo,solid(m,servoX,((servoY-.16)+rodY)/2,servoZ,.065,(servoY-.16-rodY)/2,.065),
   solid(m,servoX+.15,rodY+.039,servoZ,.226,.079,.25)]
 if(!contains(p.r,[servoX,servoY])||clearance(p.r,[servoX,servoY])<.232)return '舵机底座靠近孔或板边，请移开线孔'
 if(intersects(blocks,fixed))return '舵机与纸板或车内组件相碰，请移开挡住的组件'
 if(rc.rod){
   const moving=[solid(m,x-.38,rodY,r.z,.175,.069,depth/2+offset+.26),
     solid(m,x-.537,rodY,servoZ,.206,.079,.275)]
   for(const s of [1,-1]){
     const wall=s>0?0:-depth,side=wall+s*offset,rad=r.radius
     // Sample oriented wheel disks, allowing for the travel between samples.
     // A single rectangular bound would incorrectly cover the switch corner.
     const guard=(rad+stub+.07)*limit/16+.008,ring=circle([0,0],rad+guard,24)
     for(let i=-8;i<=8;i++){
       const pose=m.clone().multiply(new Matrix4().makeTranslation(x,y,side))
         .multiply(new Matrix4().makeRotationY(limit*i/8))
       const tire=solid(pose,0,0,s*stub,rad,rad,.064+guard)
       tire.r=[ring];moving.push(tire)
       moving.push(solid(pose,0,0,s*(stub+.098),.158,.158,.064))
     }
     moving.push(solid(m,x-.18,y-r.drop/2,side,.259,r.drop/2+.069,.079))
     moving.push(solid(m,x,y,wall+s*(offset+.036)*.5,.074,.074,(offset-.036)*.5))
   }
   if(intersects(moving,plain))return '拉杆或前轮转向时会碰到纸板或附件，请降低轴孔或调整零件'
   blocks.push(...moving)
 }
 if(rc.rx){
   const [a,b]=rc.rx
   const rx=solid(m,a,b,-.16,.302,.172,.124)
   const mount=p.power.mounts.motor,{pos:[u,v,w],normal:n}=sockets(p).esc
   const esc=solid(m,u-.064,v,w-n[2]*.112,.128,.08,.076)
   const others=fixed.map((q,i)=>{
     if(doc.parts[i]?.id!==mount.pid)return q
     const devices={...q.devices}
     delete devices.motor
     return {...q,devices}
   })
   if(!contains(p.r,rc.rx)||clearance(p.r,rc.rx)<.24||![-1,1].every(i=>[-1,1].every(j=>contains(p.r,[a+i*.307,b+j*.178]))))return '接收器需要一块完整的内壁'
   if(intersects([rx],fixed.concat(blocks)))return '接收器会碰到已有组件，请另选位置'
   if(intersects([esc],others.concat(blocks,rx)))return '马达旁没有放电调的空间，请调整组件位置'
 }
 return clearLeads(doc,p)
}
export function install(doc,p,kind,at){
 const issue=canUpgrade(doc,p)
 if(issue)return issue
 const next=controlState(p)
 if(kind!==next)return '请按舵机、拉杆、接收器的顺序安装'
 const before=p.rc,h=fronts(p)[1],old=h.kingpin
 p.rc={...before,lines:[]}
 if(kind==='servo')p.rc.servo=true
 else if(kind==='rod'){p.rc.rod=true;h.kingpin=rigDimensions(p).offset}
 else if(kind==='rx')p.rc.rx=(at||receiverSpot(p)).slice()
 else{p.rc=before;return '请选择要安装的组件'}
 const msg=fitCheck(doc,p)
 if(msg){
   if(before)p.rc=before;else delete p.rc
   if(old)h.kingpin=old;else delete h.kingpin
 }else p.power.on=false
 return msg
}
export function patchLead(doc,p,from,to){
 const key=Object.keys(channels).find(k=>from!==to&&[from,to].every(id=>channels[k].includes(id)))
 if(!key)return '舵机接 CH1，电调接 CH2，请对准同色端子'
 if(ends(p).some(w=>w.key===key))return '这条线已经接好'
 const pins=sockets(p),[a,b]=channels[key]
 if(!pins[a]||!pins[b])return '先装好接收器'
 const result=traceCable(doc,p,pins[a],pins[b],[],[...baseWires(p),...ends(p).map(w=>w.path)])
 if(result.error)return result.error
 p.rc.lines.push({key,path:result.path})
 if(!harnessClear(doc,p)){p.rc.lines.pop();return '通路被阻挡，请换一个接收器位置'}
 p.power.on=false
 return ''
}
export function takeOff(p,key,doc){
 if(!p.rc)return
 const previous=p.rc,on=p.power.on,front=fronts(p)[1],pin=front.kingpin
 p.power.on=false
 if(key==='all'){delete p.rc;for(const h of fronts(p))delete h.kingpin}
 else if(key==='rx')p.rc={servo:true,rod:true,lines:[]}
 else{p.rc.lines=p.rc.lines.filter(w=>w.key!==key);return}
 if(!doc)return
 const issue=clearLeads(doc,p)
 if(issue){
   p.rc=previous;p.power.on=on
   if(pin)front.kingpin=pin
   return issue
 }
}
export function equipRemote(doc,p){
 for(const kind of ['servo','rod','rx']){
   const msg=install(doc,p,kind)
   if(msg)return msg
 }
 for(const pair of Object.values(channels)){
   const msg=patchLead(doc,p,...pair)
   if(msg)return msg
 }
 return ''
}
