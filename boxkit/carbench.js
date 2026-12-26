import * as T from 'three'
import {btn,$,card,ray,glyph,clamp} from './studioUI.js'
import {play} from './audio.js'
import {ids,matrix,bounds,addSheet,remove,flex,release} from './craftdata.js'
import {contains} from './cutgeometry.js'
import {carBlocked} from './papermotion.js'
import {RoadTest} from './road.js'
import {RigBench} from './rigBench.js'
import {cabinVan} from './cabinExample.js'
import {unlinkCable,wiringClear,harnessClear} from './feedthrough.js'
import {removeGear,unmount} from './mounts.js'
import {drillProp} from './powerprops.js'
import {circle,distance,axles,closestBore,roundInfo,wheelFrom,driveInfo,drill,mountWheel,fitDevice,installGear,partKeys,pitch,clearance,boreRadius,wheelAt,wheelCount,axleEnds} from './chassis.js'
import {terminals,terminalMarks,connect,disconnect,wireState} from './wiring.js'
import {opposite,findMate} from './twinAxle.js'
import {vanNet,rimPrint} from './vanNet.js'
import {named,folds,pendingFolds,sidePanel,bodyOf,faceToFront,alignSpots,insertThrough,axleOrigin,scoreBody} from './van.js'

const tools=[
 ['drill','打孔','drill'],['shaft','穿轴','axle'],['disc','剪纸轮','cut'],['wheel','装纸轮','rim'],
 ['motor','马达','motor'],['gear','传动齿轮','gear'],['battery','电池','battery'],['switch','开关','switch'],
 ['wire','接导线','wire'],['remove','拆件','spanner'],['power','通电','power'],['try','试跑','drive']
]
const help={
 fold:'点任一外侧纸板沿虚线折起，围成车身。',drill:'点车身下沿打两个孔，再翻到另一侧。',shaft:'点对齐的孔，穿过两块侧板。',disc:'点「剪纸轮」制作四片独立的纸轮。',
 wheel:'先选中心打过孔的圆片，再点轴头。',motor:'点车轴上方，马达会对准齿距。',gear:'点靠近马达的轴，装上啮合齿轮。',
 battery:'点纸面空位，固定电池盒。',switch:'在电池旁的空位装上开关。',wire:'从一个接线柱拖到另一个，也可依次点击。',
 remove:'点导线或零件拆下。取下两端的轮子后可抽轴。',power:'点车上的开关，或点「通电」。',try:'合闸成功，点「试跑」上跑道！'
}
const hasHole=(p,xy)=>p.bores?.some(h=>distance(h.xy,xy)<.21)
const byDistance=(xy,a,b)=>distance(a,xy)-distance(b,xy)
const isLoose=(doc,p)=>!doc.links.some(l=>l.a===p.id||l.b===p.id)
const discBlank=p=>roundInfo(p)&&!p.bores?.length&&!p.power&&!p.gears?.length
const matGroup=(parent,p)=>{
 const g=new T.Group();g.matrixAutoUpdate=false;g.matrix.copy(matrix(p));parent.add(g);return g
}
const front=(w,p)=>new T.Vector3(0,0,1).transformDirection(w.hub.matrixWorld.clone().multiply(matrix(p))).z>0
const projection=(w,p,xy,z)=>{
 const v=new T.Vector3(...xy,z).applyMatrix4(matrix(p)).applyMatrix4(w.hub.matrixWorld).project(w.cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
}
const ring=(g,xy,z,r=.15,center=false,color=0x108478)=>{
 const draw=(a,b,c,f)=>{
   const o=new T.Mesh(new T.RingGeometry(a,b,40),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
   o.position.set(...xy,z+f*(z<0?-1:1));g.add(o)
 }
 draw(r-.037,r+.029,0xfffee4,0);draw(r-.02,r+.013,color,.003)
 if(center)draw(0,.04,color,.004)
}
function points(doc,p,task){
 const shape=roundInfo(p)
 if(task==='drill'&&shape)return !hasHole(p,shape.center)?[shape.center]:[]
 const xs=p.r[0].map(a=>a[0]),ys=p.r[0].map(a=>a[1])
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x
 if(task==='drill'&&w>1.65){
   const match=alignSpots(doc,p)
   if(match.length)return match
   const pts=sidePanel(p)&&!p.customNet?[-1.43,1.43].map(x=>[x,p.van==='near'?-.76:.76]):[.19,.81].map(u=>[x+w*u,p.van==='far'?Math.max(...ys)-.277:y+.277])
   return pts.filter(xy=>!hasHole(p,xy)&&contains(p.r,xy)&&clearance(p.r,xy)>.124)
 }
 const shafts=axles(p)
 if(task==='shaft')return (p.bores||[]).filter(h=>!axleOrigin(doc,p,h)).map(h=>h.xy)
 if(task==='gear'&&p.power?.motor)return shafts.filter(h=>Math.abs(distance(h.xy,p.power.motor)-pitch)<.002).map(h=>h.xy)
 if(task==='motor')return shafts.map(h=>[h.xy[0],h.xy[1]+pitch]).filter(xy=>contains(p.r,xy))
 if(task==='battery'||task==='switch'){
   const mid=x+w/2
   const a=task==='battery'?[mid-.27,y+.9]:[mid+.66,y+.82]
   if(p.power?.motor?.[0]>mid)a[0]=mid*2-a[0]
   for(const xy of [a,[a[0],a[1]+.7],[a[0],a[1]+1.25]]){
     if(!fitDevice(structuredClone(p),task,xy))return [xy]
   }
 }
 return []
}
function ancestor(o){
 let hit
 for(;o;o=o.parent){
   if(!o.visible)return
   if(!hit&&o.userData.carHit)hit=o.userData.carHit
   if(!hit&&o.userData.pid!=null)hit={pid:o.userData.pid,kind:'paper'}
 }
 return hit
}

export class CarBench{
 constructor(w){this.w=w;this.task='drill';this.rig=new RigBench(this)}
 get body(){
   const {doc,part}=this.w
   return bodyOf(doc)||ids(doc,this.owner)||part
 }
 get source(){
   const w=this.w,named=ids(w.doc,this.disc)
   if(wheelFrom(named)&&isLoose(w.doc,named))return named
   return w.doc.parts.find(p=>wheelFrom(p)&&isLoose(w.doc,p))
 }
 get blanks(){
   return this.w.doc.parts.filter(p=>discBlank(p)&&isLoose(this.w.doc,p))
 }
 get far(){
   const w=this.w,p=this.body
   return p&&!front(w,p)
 }
 get flipNeeded(){
   const w=this.w,p=this.body,back=this.far,side=back?-1:1
   if(!p)return false
   if(this.task==='drill'&&!this.blanks.length&&(p.bores||[]).length>=2){
     return !back&&p.bores.some(h=>opposite(w.doc,p,h.xy)&&!findMate(w.doc,p,h))
   }
   if(this.task==='wheel')return axles(p).every(h=>wheelAt(h,side))&&axles(p).some(h=>!wheelAt(h,-side))
   return back&&['motor','gear','battery','switch','wire','power'].includes(this.task)
 }
 next(){
   const w=this.w,p=this.body
   if(pendingFolds(w.doc).length)return 'fold'
   if(discBlank(w.part)||this.blanks.some(q=>q.rim))return 'drill'
   if(this.source&&axles(p).length&&wheelCount(p)<axles(p).length*2)return 'wheel'
   if(!p||(p.bores?.length||0)<2)return 'drill'
   if(p.bores.some(h=>opposite(w.doc,p,h.xy)&&!findMate(w.doc,p,h)))return 'drill'
   if(axles(p).length<2)return 'shaft'
   if(wheelCount(p)<axles(p).length*2)return this.source?'wheel':'disc'
   if(!p.power?.motor)return 'motor'
   if(!axles(p).some(h=>h.gear))return 'gear'
   if(!p.power?.battery)return 'battery'
   if(!p.power?.switch)return 'switch'
   if(!wireState(p).ready)return 'wire'
   return p.power.on?'try':'power'
 }
 enter(){
   const w=this.w
   this.cancelLead()
   this.owner=bodyOf(w.doc)?.id??w.doc.parts.find(p=>p.bores?.length&&!roundInfo(p))?.id
   if(wheelFrom(w.part))this.disc=w.selected
   this.task=this.next()
   w.speed=0
   if(bodyOf(w.doc)?.van)this.fit()
 }
 fit(back=false){
   const w=this.w
   w.frame()
   if(pendingFolds(w.doc).length){w.pitch=.26;w.angle=-.17;w.zoom=.744}
   else if(this.body?.van){
     const tray=w.doc.parts.some(q=>q.rim)
     w.angle=(back?Math.PI:0)-(tray?.045:.27);w.pitch=tray?.035:.265
     w.zoom=tray?1.01:1.16
   }
   w.orient()
 }
 refresh(){
   if(this.rig.active)return this.rig.refresh()
   const w=this.w,info=driveInfo(w.doc),p=this.body
   const shafts=axles(p),wheels=wheelCount(p),pending=pendingFolds(w.doc),s=wireState(p)
   w.orient()
   let hint=help[this.task]
   if(this.task==='drill'){
     if(this.blanks.length)hint='点圆心打孔，做好一片就可以装一片。'
     else if(p?.bores?.length&&this.far)hint='点投影圆心，让两侧的孔正对齐。'
     else if(p&&!p.van)hint='可自行折出平行侧板，或选「立体纸样」。'
   }
   if(this.task==='wheel'&&this.source)hint='已选中一片纸轮，点轴头安装。可点其他圆片换轮。'
   if(this.task==='wire')hint=s.ready?'线路已接通。要改线，请用「拆件」。':s.reason+'。拖动或依次点两端。'
   if(this.task==='try'||this.task==='power')hint=info.ready?help[this.task]:info.reason
   if(this.flipNeeded)hint=this.task==='drill'?'点下方「翻到另一侧」，按投影打孔。':this.task==='wheel'?'翻到另一侧，装上另外两个纸轮。':'翻回动力侧，安装传动和电路。'
   if(!p)hint='点「立体纸样」开始手折车身。'
   if(shafts.length&&['motor','battery','gear','switch','wire'].includes(this.task))hint='点「内装布线」选折面，安装电器、打线孔和穿线。'
   const grid=tools.map(([key,name,icon])=>{
     if(key==='power'&&info.on)name='断电'
     const hot=key==='try'&&info.on&&info.ready
     return btn('bench:'+key,icon,name,'light '+(hot?'go':key===this.task?'chosen':''),name)
   }).join('')
   const counter='<div class="counter"><span>'+shafts.length+' 根轴 · '+wheels+' 纸轮</span><span class="'+(info.on?'lit':'')+'">'+(info.on?'已通电':s.ready?'开关断开':s.wires.length+' / 3 导线')+'</span></div>'
   const samples=btn('carload:0','','立体纸样','light')+btn('carload:1','','示范车','light')+(shafts.length?btn('rigopen','','内装布线','light chosen'):'')
   const total=folds(w.doc).length
   const foldButton=pending.length?btn('bench:fold','fold','折车身 '+(total-pending.length)+'/'+total,'benchSide '+(this.task==='fold'?'next':'')):''
   const sideButton=btn('otherside','flip',this.far?'翻回动力侧':'翻到另一侧','benchSide '+(this.flipNeeded?'next':''))
   $('xright').innerHTML=card(glyph('car')+'纸车工坊','<div class="bench"><p class="xhint">'+hint+'</p><div class="tools">'+grid+'</div>'+counter+'<div class="benchEnd"><div class="pair">'+samples+'</div>'+btn('savefree','heart','收藏作品','action','',!w.part)+'</div></div>')
   $('xdock').innerHTML=w.history.controls()+'<i></i>'+(foldButton||sideButton)+'<i></i>'+btn('minus','minus','','','缩小视图')+btn('fit','view','','','查看全部')+btn('plus','plus','','','放大视图')+'<i></i>'+btn('delete','trash','','','丢弃纸片',!w.part)
   w.layout()
 }
 marks(){
   if(this.rig.active)return this.rig.marks()
   const w=this.w,t=this.task,p=this.body
   w.orient()
   this.targets=[]
   if(p?.power?.mounts&&['gear','motor','battery','switch','wire'].includes(t))return
   if(t==='wire'&&p?.power){
     this.plugs=terminals(p)
     this.leadMark=matGroup(w.marks,p)
     this.leadMark.add(terminalMarks(p,this.lead?.id,null))
     return
   }
   if(t==='fold'){
     for(const l of pendingFolds(w.doc)){
       const base=ids(w.doc,l.a)
       const g=matGroup(w.marks,base)
       const line=new T.Line(new T.BufferGeometry().setFromPoints(l.line.map(xy=>new T.Vector3(...xy,.048))),new T.LineDashedMaterial({color:0x623219,dashSize:.086,gapSize:.054}))
       line.computeLineDistances();g.add(line)
       const panel=ids(w.doc,l.b)
       const center=[0,1].map(i=>{const a=panel.r[0].map(v=>v[i]);return (Math.min(...a)+Math.max(...a))*.5})
       ring(matGroup(w.marks,panel),center,.048,.16,true)
     }
     return
   }
   const source=t==='wheel'&&this.source
   for(const q of w.doc.parts){
     if(source===q)ring(matGroup(w.marks,q),source.bores[0].xy,front(w,q)?.045:-.045,roundInfo(q).radius+.02,false,0x009784)
     if(t==='wheel'||t==='gear'){
       if(q!==p)continue
       const side=front(w,q)?1:-1
       for(const h of axles(q)){
         if(t==='wheel'&&wheelAt(h,side))continue
         if(t==='gear'&&(side<0||!p.power?.motor||Math.abs(distance(p.power.motor,h.xy)-pitch)>.003))continue
         const z=axleEnds(p,h)[side>0?1:0]
         ring(matGroup(w.marks,p),h.xy,z,.156)
         this.targets.push({p,hole:h,z,xy:h.xy,side})
       }
       continue
     }
     if(t==='drill'){
       if(this.blanks.length&&!discBlank(q))continue
       if(q.van&&(!sidePanel(q)||!front(w,q)))continue
       if(!q.van&&q!==p&&q!==w.part&&!discBlank(q)&&!alignSpots(w.doc,q).length)continue
     }else if(t==='shaft'){
       if(q.van&&!front(w,q))continue
     }else if(q!==p)continue
     for(const xy of points(w.doc,q,t)){
       const z=front(w,q)?.048:-.048
       ring(matGroup(w.marks,q),xy,z,.144,t!=='shaft')
       this.targets.push({p:q,xy,z,hole:t==='shaft'?closestBore(q,xy):null,face:Math.sign(z)})
     }
   }
 }
 action(k,n){
   const w=this.w
   if(this.rig.active&&this.rig.action(k,n))return true
   if(!this.rig.active||!['plus','minus','savefree'].includes(k))this.cancelLead()
   if(k==='rigopen'||k==='bench'&&['motor','gear','battery','switch','wire'].includes(n)&&axles(this.body).length){
     this.rig.open(k==='bench'?n:null);return true
   }
   if(k==='carload'){
     const complete=+n===1
     const own=!complete&&w.part&&!w.part.van?'<p class="txt">或沿用选中纸板的图案，压两条折痕做车身。</p><div class="pair">'+btn('score:0.86','','折窄车身','light')+btn('score:1.2','','折宽车身','light')+'</div>':''
     const empty=complete?btn('carstart:3','drive','遥控车 · 装转向机构','light wide')+btn('carstart:2','wire','空车架 · 自己装电路','light wide'):''
     w.ctx.dialog(complete?'小熊快递车':'折出立体车身','<p class="txt">'+(complete?'打开剖视查看车内传动和走线，或从装好车轮的空车架开始。':'先点四片外板把车身折起来，再在两侧对孔穿轴。')+'载入会替换草稿，可以撤销。</p>'+btn('carstart:'+n,'car',complete?'载入内装示范车':'铺开纸样','action')+empty+own+btn('dismiss','','继续原作','minor'))
     return true
   }
   if(k==='score'){
     w.ctx.close()
     const old=structuredClone(w.form),msg=scoreBody(w.doc,w.part,+n)
     if(msg){w.doc=old.doc;w.rebuild();w.ctx.toast(msg);return true}
     w.selected=named(w.doc,'near').id;this.enter();w.checkpoint(old);play('turn')
     return true
   }
   if(k==='carstart'){
     w.ctx.close();this.disc=null
     w.modify(()=>{
       w.doc=+n?cabinVan(w.kind,+n!==2):vanNet(w.kind)
       w.selected=named(w.doc,'near').id
       this.enter()
     })
     if(+n)this.rig.open()
     if(+n===3)this.rig.remote.open()
     play('turn')
     return true
   }
   if(k==='fit'){this.fit();w.select();w.refresh();return true}
   if(k==='otherside'){
     const a=w.angle,from=w.pitch
     w.animate(770,u=>{
       w.angle=a+Math.PI*u
       w.pitch=from+Math.sin(Math.PI*u)*.23
       w.orient();w.dirty=true
       if(u===1){w.select();w.refresh()}
     })
     play('turn')
     return true
   }
   if(k==='rimcut'){
     w.ctx.close()
     this.cutWheel(n)
     return true
   }
   if(k!=='bench')return false
   if(n==='disc'){
     w.ctx.dialog('剪自己的车轮','<p class="txt">每片纸轮只装在一个轴头。剪完后点圆心打孔，也可以先涂鸦。</p>'+btn('rimcut:4','cut','沿线剪四片花纹轮','action')+btn('rimcut:1','rim','剪一片素色轮','light wide')+btn('rimcut:free','pen','取纸自己画线剪','light wide')+btn('dismiss','','返回','minor'))
   }else if(n==='power'||n==='try')this.control(n)
   else{
     if(n==='fold'&&this.task==='fold')return this.foldOne(),true
     this.task=n
     if(n==='wheel'&&wheelFrom(w.part))this.disc=w.selected
     w.select();w.refresh()
   }
   return true
 }
 foldOne(panel){
   const w=this.w,links=pendingFolds(w.doc)
   const link=panel?links.find(l=>l.b===panel.id):links[0]
   if(!link)return w.ctx.toast('点尚未折起的外侧纸板')
   const old=structuredClone(w.form),initial=link.angle
   if(!flex(w.doc,link,link.target,true))return w.ctx.toast('折过去会碰到其他零件，请移开后再折')
   const done=!pendingFolds(w.doc).length,near=named(w.doc,'near')
   const from={focus:w.focus.clone(),angle:w.angle,pitch:w.pitch,zoom:w.zoom}
   const pose=done?faceToFront(w.doc,near):new T.Matrix4()
   if(done){this.fit();w.selected=near.id;this.task='drill'}
   const to={focus:w.focus.clone(),angle:w.angle,pitch:w.pitch,zoom:w.zoom}
   w.checkpoint(old)
   const temp=old.doc,l=temp.links.find(x=>x.foldID===link.foldID)
   const q=new T.Quaternion().setFromRotationMatrix(pose),v=new T.Vector3().setFromMatrixPosition(pose)
   const pairs=w.model.children.map(o=>[o,ids(temp,o.userData.pid)])
   w.animate(done?1320:690,u=>{
     const time=1-Math.cbrt(1-u),smooth=t=>t*t*(3-2*t)
     const a=smooth(Math.min(1,done?time*2:time))
     const b=done?smooth(clamp((time-.42)/.58,0,1)):0
     flex(temp,l,initial+(link.target-initial)*a)
     const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().slerp(q,b)).setPosition(v.clone().multiplyScalar(b))
     for(const [o,p] of pairs){o.matrix.multiplyMatrices(m,matrix(p));o.matrixWorldNeedsUpdate=true}
     w.focus.lerpVectors(from.focus,to.focus,b)
     for(const k of ['angle','pitch','zoom'])w[k]=from[k]+(to[k]-from[k])*b
     w.marks.visible=u===1
     w.layout()
     if(u===1)w.sync()
   })
   play('fold')
 }
 control(task){
   const w=this.w,info=driveInfo(w.doc),p=info.p
   if(p?.power?.mounts&&info.ready&&(task==='try'||!info.on)&&!harnessClear(w.doc,p))return w.ctx.toast('导线被组件挡住或端子已移动，请检查走线')
   if(task==='try'){
     if(!info.ready||!info.on)return w.ctx.toast(info.ready?'先合上电源开关':info.reason)
     w.road=new RoadTest(w)
     w.road.layout();w.road.tick()
     return
   }
   const s=wireState(p)
   if(!s.ready)return w.ctx.toast(s.reason)
   const old=structuredClone(w.form)
   p.power.on=!p.power.on
   w.selected=p.id;this.task=this.next()
   $('toast').classList.remove('show')
   w.checkpoint(old);play('snap')
   if(p.power.on&&!info.ready)w.ctx.toast(info.reason)
 }
 cutWheel(mode){
   const w=this.w,n=mode==='4'?4:1
   this.pending=structuredClone(w.form)
   const box=bounds(w.doc.parts),c=box.getCenter(new T.Vector3())
   const center=box.isEmpty()?[0,0,0]:[c.x,box.max.y+.85,box.max.z+.17]
   this.queue=[]
   for(let i=0;i<n;i++){
     const p=addSheet(w.doc,w.kind,1.29,1.29)
     p.m[12]=center[0]+(i-(n-1)/2)*1.4;p.m[13]=center[1];p.m[14]=center[2]
     if(mode==='4')rimPrint(p)
     p.rim=true;this.queue.push(p)
   }
   w.selected=this.queue[0].id
   this.fit()
   if(mode==='free'){
     const old=this.pending;this.pending=null;this.queue=[]
     w.tool=2;w.planning=true;w.closed=true;w.checkpoint(old);return
   }
   w.rebuild();this.startDisc()
 }
 startDisc(){
   const w=this.w
   w.selected=this.queue[0].id
   w.startCut(circle([0,0],.56),1,true)
   w.running.duration=840
 }
 cancel(){
   const w=this.w
   w.doc=this.pending.doc;w.selected=this.pending.sel;this.pending=null;this.queue=[]
   w.tool=8;this.fit();w.rebuild()
 }
 finishWheel(pts){
   const w=this.w,p=w.part,old=this.pending
   p.r=[pts];this.queue.shift();w.tool=8
   if(this.queue.length){w.rebuild();this.startDisc();return}
   this.pending=null;this.task='drill';w.checkpoint(old);play('cut')
 }
 cancelLead(){
   this.lead=null
 }
 plugAt(e){
   const w=this.w,xy=[e.clientX,e.clientY]
   let best=Math.max(20,.21*w.density),closest
   for(const plug of this.plugs||[]){
     const d=distance(xy,projection(w,this.body,plug.xy,plug.z))
     if(d<best){best=d;closest=plug}
   }
   return closest
 }
 wireTap(e){
   const w=this.w,p=this.body,plug=this.plugAt(e)
   if(!this.plugs?.length)return w.ctx.toast(wireState(p).reason)
   if(!front(w,p))return w.ctx.toast('请翻回接线柱所在的一面')
   if(!plug){this.cancelLead();w.select();return}
   if(this.lead){
     if(this.lead.id!==plug.id)return this.finishLead(plug.id)
     this.cancelLead()
   }else{
     if(!wireState(p).free.includes(plug.id))return w.ctx.toast('这个端子已有导线，请先拆线')
     this.lead={id:plug.id,start:[e.clientX,e.clientY],held:true}
     play('pop')
   }
   w.select()
 }
 moveLead(e){
   if(this.rig.active)return this.rig.moveLead(e)
   const w=this.w,p=this.body
   if(!this.leadMark||!this.lead)return
   const tip=this.plugAt(e),local=w.local(e,p)
   if(!local)return
   const v=tip?[...tip.xy,tip.z]:[...local.xy,.66]
   if(!tip){
     const r=ray(e,w.cam).ray.applyMatrix4(w.hub.matrixWorld.clone().multiply(matrix(p)).invert())
     if(Math.abs(r.direction.z)>.06){const at=r.at((v[2]-r.origin.z)/r.direction.z,new T.Vector3());v[0]=at.x;v[1]=at.y}
   }
   release(this.leadMark);this.leadMark.clear()
   this.leadMark.add(terminalMarks(p,this.lead.id,v))
   w.dirty=true
 }
 endLead(e){
   if(this.rig.active)return this.rig.endLead(e)
   const live=this.lead
   if(!live?.held)return
   live.held=false
   if(distance(live.start,[e.clientX,e.clientY])<7)return
   const hit=this.plugAt(e)
   if(hit&&hit.id!==live.id)return this.finishLead(hit.id)
   this.cancelLead();this.w.select()
 }
 finishLead(id){
   const w=this.w,old=structuredClone(w.form),p=this.body
   const msg=connect(p,this.lead.id,id)
   this.cancelLead()
   if(msg){w.select();return w.ctx.toast(msg)}
   $('toast').classList.remove('show')
   w.selected=p.id;this.task=wireState(p).ready?this.next():'wire'
   w.checkpoint(old);play('snap')
 }
 pick(e,p){
   const w=this.w,t=this.task,mouse=[e.clientX,e.clientY]
   const hits=ray(e,w.cam).intersectObjects(w.model.children,true)
   const hit=hits.map(h=>ancestor(h.object)).find(Boolean)
   if(hit)p=ids(w.doc,hit.pid)
   const local=p&&w.local(e,p)
   if(t==='wheel'&&p&&wheelFrom(p))return {p,...local,hit}
   let dist=Math.max(15,w.density*.217),point
   for(const target of this.targets||[]){
     const d=distance(mouse,projection(w,target.p,target.xy,target.z))
     if(d<dist){point=target;dist=d}
   }
   if(point&&(!p||point.p===p||t==='shaft'||t==='wheel'||t==='gear')){
     return {...point,face:point.face||Math.sign(point.z),hit:null}
   }
   if(!local)return
   const {xy,face}=local
   const h=closestBore(p,hit&&['shaft','wheel','gear','cap'].includes(hit.kind)?hit.xy:xy)
   const hole=h&&(distance(xy,h.xy)<.29||distance(h.xy,hit?.xy||xy)<.01)?h:null
   return {p,xy,face,hole,hit,side:hit?.side||face}
 }
 down(e,paper){
   if(this.rig.active)return this.rig.down(e)
   const w=this.w,t=this.task,toast=s=>w.ctx.toast(s)
   if(this.body?.rc&&['drill','shaft','wheel','remove','fold'].includes(t))return toast('请先在「遥控改装」中卸下转向套件')
   if(['gear','motor','battery','switch','wire'].includes(t)&&axles(this.body).length)return this.rig.open(t)
   if(t==='fold')return this.foldOne(paper)
   if(t==='wire')return this.wireTap(e)
   const target=this.pick(e,paper)
   if(!target)return toast('请点击纸面或孔位')
   let {p,xy,face,hole,hit,side=face}=target
   if(hit?.kind==='switch'&&t!=='remove'&&t!=='switch')return this.control('power')
   if(t==='try'||t==='power'||t==='disc')return toast(help[t])
   if(t==='wheel'&&wheelFrom(p)){
     if(!isLoose(w.doc,p))return toast('先把圆片和其他纸片分开')
     this.disc=p.id;w.selected=p.id;w.select();w.refresh();return
   }
   if(t==='shaft'&&hole){
     const mate=findMate(w.doc,p,hole)
     if(mate&&(p.van==='far'||this.owner===mate.part.id||axles(mate.part).length)){
       p=mate.part;hole=mate.hole;face=-1
     }
   }
   if(hole&&['wheel','remove','gear'].includes(t)){
     const entry=axleOrigin(w.doc,p,hole)
     if(entry&&entry.p!==p){p=entry.p;hole=entry.h;side=-1}
   }
   if(partKeys.includes(t)&&face<0)return toast('请转回这张纸的正面安装电器')
   if(partKeys.includes(t)&&!axles(p).length&&driveInfo(w.doc).has)return toast('请翻回已安装车轴的动力侧')
   const old=structuredClone(w.form)
   let err='',consumed,drilled
   const spots=points(w.doc,p,t).sort((a,b)=>byDistance(xy,a,b))
   const at=spots.length&&distance(xy,spots[0])<(t==='drill'?.225:.30)?spots[0]:xy
   if(t==='drill'){
     err=drill(p,at)
     if(!err){
       drilled=p.bores.at(-1).xy
       if(!this.owner&&!roundInfo(p))this.owner=p.id
     }
   }else if(t==='shaft'){
     err=insertThrough(w.doc,p,hole)
   }else if(t==='wheel'){
     const source=this.source
     if(!hole?.shaft)return toast('点穿好的轴端安装纸轮')
     if(wheelAt(hole,side))return toast('这个轴头已经有轮子，请翻到另一侧')
     if(!source||source===p)return toast('请先剪一片新的圆形纸轮，再打中心孔')
     consumed=source.id
     err=mountWheel(p,hole,wheelFrom(source),side)
   }else if(partKeys.includes(t))err=fitDevice(p,t,at)
   else if(t==='gear')err=installGear(p,hole)
   else if(t==='remove')err=this.detach(p,hole,hit,side)
   if(!err&&t!=='remove'&&t!=='drill'&&carBlocked(w.doc,p,consumed==null?[]:[consumed]))err='这里会碰到其他纸片或零件，请换个位置'
   if(!err&&!wiringClear(w.doc))err='这个改动会挡住导线或移动接线柱，请先拆线'
   if(err){
     w.doc=old.doc;w.selected=p.id
     w.select();w.refresh();return toast(err)
   }
   $('toast').classList.remove('show')
   w.selected=p.id
   if(consumed!=null){remove(w.doc,consumed);this.disc=null}
   if(t!=='remove'){
     if(wheelFrom(p)&&!this.disc)this.disc=p.id
     this.task=this.next()
   }
   if(t==='remove'||consumed!=null&&!w.doc.parts.some(q=>q.rim))this.fit(this.far)
   w.checkpoint(old)
   if(drilled){
     const bit=drillProp(),group=matGroup(w.hub,p)
     if(face<0)bit.rotation.y=Math.PI
     group.add(bit)
     w.animate(490,u=>{
       const f=1-Math.cbrt(1-u)
       bit.position.set(...drilled,face*(.34-.44*Math.sin(Math.PI*f)))
       if(u===1)group.removeFromParent()
     })
     play('cut')
   }else{
     if(t==='shaft'||t==='wheel')this.install(p,hole,t,t==='shaft'?face:side)
     play('snap')
   }
 }
 install(p,h,task,side){
   const w=this.w,model=w.model.children.find(o=>o.userData.pid===p.id)
   const hub=model.children.find(o=>o.userData.carHit?.kind==='shaft'&&distance(o.userData.carHit.xy,h.xy)<.001)
   if(!hub)return
   const axle=hub.getObjectByName('axle')
   const cap=axle.children.find(o=>o.userData.carHit?.side===side)
   const item=task==='shaft'?hub:hub.children.find(o=>o.userData.carHit?.side===side)
   if(!item)return
   const rest=item.position.z,travel=task==='shaft'?(h.twin?.depth||0)+1.01:.72
   const final=cap?.position.z
   w.animate(task==='shaft'?710:460,u=>{
     item.position.z=rest+side*travel*(1-u)
     if(task==='wheel'&&cap){
       cap.visible=u>.87;cap.position.z=final+side*.19*Math.min(1,(1-u)/.13)
     }
   })
 }
 detach(p,h,hit,side){
   const w=this.w,key=hit?.kind
   if(this.body?.rc)return '请先卸下转向套件'
   const owner=ids(w.doc,hit?.owner)||p
   if(owner.power?.mounts){
     if(key==='wire')return unlinkCable(owner,hit.index)
     if(partKeys.includes(key))return unmount(w.doc,owner,key)
     if(key==='gear')return removeGear(owner)
     if(h?.shaft&&!wheelAt(h,side)&&!wheelAt(h,-side))return '先在内装布线中拆下电器再抽轴'
   }
   if(key==='wire')return disconnect(p,hit.index)
   if(partKeys.includes(key)&&p.power?.[key]){
     p.power.on=p.power.wired=false;p.power.wires=[];delete p.power[key]
     if(key==='motor')for(const b of axles(p))delete b.gear
     if(!partKeys.some(k=>p.power[k]))delete p.power
     return ''
   }
   if(!h)return '点要拆的部件、轴或孔'
   if(h.gear&&key==='gear')delete h.gear
   else if(wheelAt(h,side)){
     if(!h.independent&&!h.twin){h.back=structuredClone(h.wheel);h.independent=true}
     const wheel=wheelAt(h,side),box=bounds(w.doc.parts),c=box.getCenter(new T.Vector3())
     const q=addSheet(w.doc,wheel.stock)
     q.r=wheel.r;q.ink=wheel.ink;q.bores=[{xy:wheel.xy}];q.rim=true
     q.m[12]=c.x-wheel.xy[0];q.m[13]=box.max.y+.75-wheel.xy[1]
     this.disc=q.id
     if(side===1)delete h.wheel
     else delete h.back
   }else if(wheelAt(h,-side))return '请先翻到另一侧，把另一端的纸轮拆下'
   else if(h.gear)delete h.gear
   else if(h.shaft){delete h.shaft;delete h.twin;delete h.independent}
   else{
     const index=p.r.findIndex((r,i)=>i>0&&r.every(v=>Math.abs(distance(v,h.xy)-boreRadius)<.009))
     if(index<1)return '这个孔已和剪口相连，不能单独补上'
     p.r.splice(index,1);p.bores.splice(p.bores.indexOf(h),1)
   }
   if(p.power)p.power.on=false
   return ''
 }
}
