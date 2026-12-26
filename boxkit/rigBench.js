import * as T from 'three'
import {btn,$,card,ray,glyph} from './studioUI.js'
import {play} from './audio.js'
import {ids,matrix,pos,norm,group} from './craftdata.js'
import {axles,gearStation,pitch,partKeys,distance,driveInfo} from './chassis.js'
import {contains} from './cutgeometry.js'
import {wireState} from './wiring.js'
import {fitMount,fitGear,unmount,removeGear,motorSeat} from './mounts.js'
import {plugs,plugMarks} from './harness.js'
import {busy,pierce,closePort,linkCable,unlinkCable,outerFace,onPort,wiringClear} from './feedthrough.js'
import {drillProp} from './powerprops.js'
import {RCBench} from './rcBench.js'

const tools=[
 ['motor','马达','motor'],['gear','传动齿轮','gear'],['battery','电池','battery'],
 ['switch','开关','switch'],['port','打线孔','drill'],['wire','穿线','wire'],
 ['remove','拆件','spanner'],['power','通电','power'],['try','试跑','drive']
]
const names={near:'动力侧',far:'另一侧',nose:'车头',tail:'车尾',roof:'车顶'}
const help={
 motor:'选穿轴的侧板，点内壁圆标。马达会对准齿距。',gear:'点马达旁的轴心，扣上传动齿轮。',battery:'选任意折面，点内壁空位固定电池盒。',
 switch:'选一个折面，把开关装在外壁。',port:'点纸面打线孔。开关两端各用一个孔，避开零件。',
 remove:'点组件、已接线的端子或空孔拆除。移动电器会断开线路。',power:'接线完成。点通电，再试跑。',try:'电路已闭合，点试跑开上跑道！'
}
function layer(parent,p){
 const o=new T.Group()
 o.matrixAutoUpdate=false;o.matrix.copy(matrix(p));parent.add(o)
 return o
}
function target(parent,xy,z,color,solid){
 const g=new T.Group()
 g.position.set(...xy,z)
 for(const [a,b,c] of [[.112,.169,0xfffbd5],[.125,.156,color],...(solid?[[0,.044,color]]:[])]){
   const m=new T.Mesh(new T.RingGeometry(a,b,40),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,depthTest:false,transparent:true,depthWrite:false}))
   m.renderOrder=990+g.children.length;g.add(m)
 }
 parent.add(g)
}
function hitItem(o){
 let hit
 for(;o;o=o.parent){
   if(!o.visible)return
   hit??=o.userData.carHit
 }
 return hit
}
export class RigBench{
 constructor(car){
   this.car=car;this.w=car.w;this.active=false
   this.hidden=new Map();this.basis=new T.Quaternion()
   this.remote=new RCBench(this)
 }
 get owner(){return this.car.body}
 get lead(){return this.car.lead}
 get panels(){return group(this.w.doc,this.owner.id)}
 get panel(){return ids(this.w.doc,this.pid)||this.owner}
 get face(){return this.side*outerFace(this.owner,this.panel)}
 get ports(){return this.panels.flatMap(q=>(q.ports||[]).map(h=>({...h,pid:q.id})))}
 sideOf(p){return p.face*outerFace(this.owner,ids(this.w.doc,p.pid))}
 next(){
   const p=this.owner,k=this.car.next()
   if(k!=='wire')return k
   const sides=plugs(this.w.doc,p).map(a=>this.sideOf(a))
   return sides.includes(1)&&sides.includes(-1)&&this.ports.length<2?'port':k
 }
 open(task){
   if(!this.owner||!axles(this.owner).length)return this.w.ctx.toast('先在两侧板对孔穿轴')
   this.active=true;this.pid=this.owner.id;this.side=-1
   this.choose(task||this.next());this.draw()
 }
 close(){
   if(this.remote.active)this.remote.close()
   this.active=false;this.restore();this.car.cancelLead();$('rigbar')?.remove()
   this.car.task=this.car.next();this.car.fit()
 }
 draw(){this.w.select();this.w.refresh()}
 choose(task){
   this.car.cancelLead()
   const p=this.owner,m=p.power?.mounts||{},q=this.panels
   if(!tools.some(([k])=>k===task))task='motor'
   this.task=task
   if(partKeys.includes(task)||task==='gear'){
     const mount=m[task==='gear'?'motor':task]
     this.pid=mount?.pid??(task==='battery'?q.find(s=>s.van==='roof')?.id:p.id)??p.id
     this.side=task==='switch'?1:task==='gear'&&mount?this.sideOf(mount):-1
   }else if(task==='port'){
     this.pid=m.switch?.pid??this.pid;this.side=1
   }else if(task==='wire'){
     const source=plugs(this.w.doc,p).find(a=>a.id===wireState(p).next?.[0])
     this.pid=this.ports[0]?.pid??m.switch?.pid??p.id
     this.side=source?this.sideOf(source):-1
   }
   this.reframe()
 }
 reframe(){
   const w=this.w,p=this.owner,q=this.panel
   this.pid=q.id
   const b=this.basis.setFromRotationMatrix(matrix(q)).invert()
   if(this.face<0)b.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI))
   const up=new T.Vector3(0,1,0).transformDirection(matrix(p)).applyQuaternion(b)
   if(Math.hypot(up.x,up.y)>.5)b.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(up.x,up.y)))
   const box=new T.Box3().setFromPoints(this.panels.flatMap(panel=>panel.r[0].map(xy=>pos(panel,xy))))
   box.getCenter(w.focus)
   w.angle=this.side===1?-.24:-.14;w.pitch=this.side===1?.218:-.29
   const dim=box.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(b)).getSize(new T.Vector3())
   w.zoom=Math.min(1.68,6.36/(dim.x+.54+dim.z*.16),4.37/(dim.y+.76+dim.z*.19))
   w.orient()
 }
 hide(o,key='visible'){
   if(!this.hidden.has(o))this.hidden.set(o,[key,o[key]])
   o[key]=false
 }
 restore(){
   for(const [o,[key,value]] of this.hidden)o[key]=value
   this.hidden.clear()
 }
 cutaway(){
   this.restore()
   if(this.side>0)return
   const q=this.panel,n=norm(q).multiplyScalar(this.face)
   for(const mesh of this.w.model.children){
     const other=ids(this.w.doc,mesh.userData.pid)
     if(!other||other===q||Math.abs(norm(other).dot(n))<.67||pos(other,[0,0]).sub(pos(q,[0,0])).dot(n)<.05)continue
     mesh.material.forEach(mat=>this.hide(mat));this.hide(mesh,'castShadow')
     for(const c of mesh.children){
       const h=c.userData.carHit
       if(h?.kind==='port'||h?.face===outerFace(this.owner,other)&&h.kind!=='shaft')this.hide(c)
     }
   }
   this.w.model.traverse(o=>{
     if(['wheel','cap'].includes(o.userData.carHit?.kind))this.hide(o)
   })
 }
 hint(s){
   if(this.task==='gear'){
     const m=this.owner.power?.mounts?.motor
     if(!this.owner.power?.motor)return '请先在穿轴的侧板上安装马达。'
     if(m&&(m.pid!==this.pid||m.face!==this.face))return '请回到马达所在的折面，或再点一次传动齿轮对准它。'
   }
   if(this.task==='wire'&&this.owner.power?.motor&&!this.owner.power.mounts)return '旧车可直接通电。重新安装马达后，可打孔穿线。'
   if(this.task!=='wire')return help[this.task]+(partKeys.includes(this.task)&&s.wires.length?' 改装会断开已有线路。':'')
   if(s.ready)return '三根线已接好。点拆件再点端子可单独拆线。'
   const tip=this.lead
   if(!tip)return s.reason+'。跨内外壁时先点线孔。'
   const dest=s.next?.find(id=>id!==tip.id)
   const t=this.plugs.find(a=>a.id===dest)
   const first=this.plugs.find(a=>a.id===tip.id)
   const next=s.next?.includes(tip.id)&&t
   return (first?.label||tip.id)+' → '+(next?t.label:'另一端子')+'。'+(next&&this.side!==this.sideOf(t)?'点空线孔穿到另一面。':'点目标端子接好导线。')
 }
 refresh(){
   if(this.remote.active)return this.remote.refresh()
   const w=this.w,p=this.owner,s=wireState(p),info=driveInfo(w.doc)
   let bar=$('rigbar')
   if(!bar){bar=document.createElement('div');bar.id='rigbar';bar.className='themes';$('extra').append(bar)}
   bar.innerHTML=this.panels.map((q,i)=>{
     const free=this.task==='wire'&&q.id!==this.pid&&q.ports?.some(h=>!busy(p,q.id,h.xy)&&!this.lead?.via.some(v=>onPort(v,{pid:q.id,xy:h.xy})))
     return btn('surface:'+q.id,'',(names[q.van]||'折面'+(i+1))+(free?' ○':''),q.id===this.pid?'active':'',free?'有空线孔':'')
   }).join('')
   const grid=tools.map(([key,name,icon])=>{
     if(key==='power'&&info.on)name='断电'
     const hot=key==='try'&&info.on&&info.ready
     const done=partKeys.includes(key)?p.power?.[key]:key==='gear'?axles(p).some(h=>h.gear):key==='wire'?s.ready:key==='port'&&this.ports.length>=2
     return btn('bench:'+key,icon,name,'light '+(hot?'go':key===this.task?'chosen':'')+(done?' done':''),name)
   }).join('')
   const sides=[-1,1].map(v=>btn('rigside:'+v,'',v<0?'车内 · 剖视':'车外','light '+(this.side===v?'chosen':''))).join('')
   const counter='<div class="counter"><span>'+this.ports.length+' 个线孔 · '+s.wires.length+' / 3 导线</span><span class="'+(info.on?'lit':'')+'">'+(info.on?'已通电':s.ready?'开关断开':'断路')+'</span></div>'
   $('xright').innerHTML=card(glyph('wire')+'内装布线','<div class="bench rig"><div class="pair sides">'+sides+'</div><p class="xhint">'+this.hint(s)+'</p><div class="tools">'+grid+'</div>'+counter+'<div class="benchEnd rcEntry">'+btn('rcopen','','遥控改装','action')+btn('savefree','','收藏作品','action')+'</div></div>')
   $('xdock').innerHTML=w.history.controls()+'<i></i>'+btn(this.lead?'cancelwire':'rigback',this.lead?'wire':'car',this.lead?'取消穿线':'返回造车','benchSide')+'<i></i>'+btn('minus','minus','','','缩小视图')+btn('fit','view','','','对准折面')+btn('plus','plus','','','放大视图')
   w.layout()
 }
 action(k,n){
   const w=this.w
   if(this.remote.active){
     if(this.remote.action(k,n))return true
     if(k!=='tool')return false
   }
   if(k==='rcopen'){this.remote.open();return true}
   if(k==='bench'&&this.owner.rc&&!['power','try'].includes(n)){w.ctx.toast('改动底盘前，请在遥控改装里卸下套件');return true}
   if(k==='rigback'){this.close();this.draw();return true}
   if(k==='surface'||k==='rigside'||k==='fit'){
     if(k==='surface')this.pid=+n
     if(k==='rigside'&&+n!==this.side){
       if(this.lead){w.ctx.toast('请点线孔穿到另一面，或取消穿线');return true}
       this.side=+n
     }
     this.reframe();this.draw();play('turn');return true
   }
   if(k==='cancelwire'){this.car.cancelLead();this.draw();return true}
   if(k==='tool'){this.close();return false}
   if(k==='bench'){
     this.car.cancelLead()
     if(n==='power'||n==='try'){
       this.car.control(n)
       if(!w.road&&wireState(this.owner).ready){this.task=this.owner.power.on?'try':'power';this.draw()}
     }else{this.choose(n);this.draw()}
     return true
   }
   if(k==='minus'||k==='plus'||k==='savefree')return false
   if(k==='delete')return true
   return false
 }
 spots(){
   const p=this.owner,q=this.panel,power=p.power||{},t=this.task
   if(t==='motor'||t==='gear'){
     const motor=power.mounts?.motor
     if(t==='gear'&&motor&&(motor.pid!==q.id||motor.face!==this.face))return []
     if(q!==p&&!axles(p).some(h=>h.twin?.pid===q.id))return []
     return axles(p).flatMap(h=>{
       if(t==='motor'){
         const xy=motorSeat(this.w.doc,p,q,this.face,h)
         return xy?[{xy,h,z:this.face*.063}]:[]
       }
       if(!power.motor||Math.abs(distance(h.xy,power.motor)-pitch)>.004)return []
       const v=pos(p,h.xy,gearStation(p).z).applyMatrix4(matrix(q).invert())
       return [{xy:[v.x,v.y],h,z:v.z+this.face*.063}]
     })
   }
   const s=power.mounts?.switch,sign=power.motor?.[0]>0?-1:1
   const mid=[0,1].map(i=>{
     const values=q.r[0].map(pt=>pt[i])
     return (Math.max(...values)+Math.min(...values))/2
   })
   let spots=[]
   if(t==='port'&&s?.pid===q.id){
     const [x,y]=s.xy
     const dir=x>=mid[0]?1:-1
     spots=[[x-.49*dir,y-.28],[x+.60*dir,y-.05]]
   }
   if(t==='battery')spots=[q.van==='roof'?[mid[0]-.1,mid[1]]:mid]
   if(t==='switch')spots=[q===p?[mid[0]+.64*sign,mid[1]+.13]:mid]
   return spots.filter(xy=>contains(q.r,xy)&&!q.ports?.some(h=>distance(h.xy,xy)<.26)).map(xy=>({xy,z:this.face*.064}))
 }
 marks(){
   if(this.remote.active)return this.remote.marks()
   const w=this.w,p=this.owner,q=this.panel
   w.orient();this.cutaway();this.targets=[];this.guide=null
   const g=layer(w.marks,q),z=this.face*.059
   const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(q.r[0].map(xy=>new T.Vector3(...xy,z))),new T.LineDashedMaterial({color:0xffefab,dashSize:.108,gapSize:.052}))
   line.computeLineDistances();g.add(line)
   this.plugs=plugs(w.doc,p)
   for(const item of this.spots()){
     this.targets.push({...item,q});target(g,item.xy,item.z,0x007869,true)
   }
   const connect=this.task==='wire',remove=this.task==='remove'
   if(!connect&&!remove)return
   const posts=plugMarks(w.doc,p,this.lead?.id)
   layer(w.marks,p).add(posts)
   for(const a of this.plugs){
     const icon=posts.getObjectByName(a.id)
     if(this.side!==this.sideOf(a)){if(icon)icon.visible=false;continue}
     this.targets.push({plug:a,q:p,xy:a.pos.slice(0,2),z:a.pos[2]})
   }
   for(const {xy} of q.ports||[]){
     const port={pid:q.id,xy,from:this.face},used=busy(p,q.id,xy)||this.lead?.via.some(v=>onPort(port,v))
     if(!used)target(g,xy,z,0x0b8d78,false)
     this.targets.push({q,port,xy,z,used})
   }
   if(!this.lead)return
   const last=this.lead.via.at(-1)
   this.tip=last?pos(ids(w.doc,last.pid),last.xy,-last.from*.069):new T.Vector3(...this.plugs.find(a=>a.id===this.lead.id).pos).applyMatrix4(matrix(p))
   this.guide=new T.Line(new T.BufferGeometry().setFromPoints([this.tip,this.tip]),new T.LineDashedMaterial({color:0xffe04f,depthTest:false,depthWrite:false,transparent:true,dashSize:.082,gapSize:.04}))
   this.guide.renderOrder=999;w.marks.add(this.guide)
 }
 at(e){
   const w=this.w
   let nearest,best=Math.max(15,.19*w.density)
   for(const item of this.targets){
     const v=pos(item.q,item.xy,item.z).applyMatrix4(w.hub.matrixWorld).project(w.cam)
     const d=Math.hypot(e.clientX-(1+v.x)*innerWidth/2,e.clientY-(1-v.y)*innerHeight/2)
     if(d<best){nearest=item;best=d}
   }
   return nearest
 }
 moveLead(e){
   if(!this.guide||!this.lead)return
   const w=this.w,v=this.tip.clone().applyMatrix4(w.hub.matrixWorld).project(w.cam)
   v.x=e.clientX*2/innerWidth-1;v.y=1-e.clientY*2/innerHeight
   v.unproject(w.cam).applyMatrix4(w.hub.matrixWorld.clone().invert())
   const a=this.guide.geometry.attributes.position
   a.setXYZ(1,v.x,v.y,v.z);a.needsUpdate=true
   this.guide.geometry.computeBoundingSphere();this.guide.computeLineDistances();w.dirty=true
 }
 endLead(e){
   if(!this.lead?.held)return
   this.lead.held=false
   if(distance(this.lead.start,[e.clientX,e.clientY])<7)return
   const hit=this.at(e)
   if(hit?.port||hit?.plug&&hit.plug.id!==this.lead.id)this.wireTap(e,hit)
 }
 wireTap(e,hit){
   const w=this.w,p=this.owner,s=wireState(p),lead=this.lead
   if(!s.next)return w.ctx.toast(s.ready?'三根导线已经接好，可通电试跑':s.reason)
   if(hit?.port){
     if(!lead)return w.ctx.toast('先点一个接线柱，再点线孔')
     if(hit.used)return w.ctx.toast('一个线孔只能穿一根导线')
     $('toast').classList.remove('show')
     lead.via.push(hit.port);lead.held=false
     this.side*=-1;this.reframe();this.draw();play('turn');return
   }
   if(!hit?.plug)return w.ctx.toast(lead?'点空线孔穿过纸板，或点另一端接线':'请点有标记的接线柱')
   const id=hit.plug.id
   if(!s.free.includes(id))return w.ctx.toast('这个端子已有导线，可用拆件拔下')
   if(!lead){
     this.car.lead={id,via:[],held:true,start:[e.clientX,e.clientY]}
     this.draw();play('pop');return
   }
   if(lead.id===id){this.car.cancelLead();this.draw();return}
   const old=structuredClone(w.form),msg=linkCable(w.doc,p,lead.id,id,lead.via)
   if(msg)return w.ctx.toast(msg)
   $('toast').classList.remove('show')
   this.car.cancelLead()
   if(wireState(p).ready)this.task='power'
   else{
     const source=this.plugs.find(a=>a.id===wireState(p).next?.[0])
     if(source&&this.sideOf(source)!==this.side){this.side*=-1;this.reframe()}
   }
   w.selected=p.id;w.checkpoint(old);play('snap')
 }
 remove(item,hit){
   const w=this.w,p=this.owner
   if(item?.plug){
     const i=wireState(p).wires.findIndex(w=>w.includes(item.plug.id))
     if(i>=0)return unlinkCable(p,i)
     return unmount(w.doc,p,item.plug.key)
   }
   if(item?.port)return closePort(p,item.q,item.xy)
   if(hit?.kind==='wire')return unlinkCable(p,hit.index)
   if(hit?.kind==='gear')return removeGear(p)
   if(partKeys.includes(hit?.kind))return unmount(w.doc,p,hit.kind)
   return '点电器、导线、齿轮或空线孔。拆轮轴请返回造车'
 }
 down(e){
   if(this.remote.active)return this.remote.down(e)
   if(this.owner.rc&&!['power','try'].includes(this.task))return this.w.ctx.toast('改动底盘前，请先卸下遥控套件')
   const w=this.w,p=this.owner,q=this.panel,t=this.task,f=this.face
   const item=this.at(e)
   if(t==='wire')return this.wireTap(e,item)
   const hit=ray(e,w.cam).intersectObjects(w.model.children,true).map(h=>hitItem(h.object)).find(Boolean)
   if(t==='try'||t==='power')return hit?.kind==='switch'?this.action('bench','power'):w.ctx.toast(help[t])
   const local=w.local(e,q),xy=item?.xy||local?.xy
   if(t!=='remove'&&(!xy||local?.face!==f))return w.ctx.toast('点下方取景按钮对准所选折面')
   const old=structuredClone(w.form)
   let msg
   if(t==='remove')msg=this.remove(item,hit)
   if(t==='gear')msg=item?.h?fitGear(w.doc,p,item.h):this.hint(wireState(p))
   if(partKeys.includes(t))msg=fitMount(w.doc,p,t,q,f,xy)
   if(t==='port')msg=pierce(w.doc,p,q,xy)
   if(msg)return w.ctx.toast(msg)
   if(!wiringClear(w.doc)){
     w.doc=old.doc;w.selected=old.sel
     return w.ctx.toast('改装会挡住已有导线，请先拆线')
   }
   $('toast').classList.remove('show')
   w.selected=p.id
   const next=this.next()
   if(t!=='port'&&t!=='remove')this.choose(next)
   w.checkpoint(old)
   if(t==='port'){
     const bit=drillProp(),g=layer(w.hub,q)
     if(f<0)bit.rotation.y=Math.PI
     g.add(bit)
     w.animate(490,u=>{
       const s=1-Math.cbrt(1-u)
       bit.position.set(...xy,f*(.34-.44*Math.sin(Math.PI*s)))
       if(u===1){
         g.removeFromParent()
         if(next==='wire'&&this.ports.length===2&&this.active){this.choose(next);this.draw()}
       }
     })
     play('cut')
   }else play('snap')
 }
}
