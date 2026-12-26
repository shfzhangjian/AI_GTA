import * as T from 'three'
import {btn,$,esc,card,portrait,clamp,ray,litScene,camera,framing,read,write,History,glyph} from './studioUI.js'
import {G,papers,renderer,capture} from './world.js'
import {blade,makeProp,drawingTool} from './stationery.js'
import {beginInk} from './craftdata.js'
import {kitty} from './example.js'
import {fitPart,components,fitted,turnFittings} from './mechanism.js'
import {attachmentRadius} from './papermotion.js'
import {contains} from './cutgeometry.js'
import {mover,intersects,clearTurn} from './papermotion.js'
import {iconGrid,outline,templateMesh,cuttingRun,advanceCut,guideLine,pathFor} from './guides.js'
import {homeMask,bindMask,dragMask,maskPath} from './facemask.js'
import {play} from './audio.js'
import {CarBench} from './carbench.js'
import {wiringClear} from './feedthrough.js'
import {locked} from './twinAxle.js'
import {volumes,boreRadius} from './chassis.js'
import {M,V,matrix,pos,norm,ids,shift,group,tr,turn,around,bounds,blank,copy,remove,addSheet,markFold,flex,bond,separate,simplify,modelOf,release} from './craftdata.js'
const colors=['#38221e','#ed5439','#ff9079','#ffbf24','#32a877','#2c82d1','#854ca6','#fff8de']
const tools=['move','pen','cut','fold','glue','spin','mask','gear','car'],labels=['移动','涂鸦','剪刀','折叠','胶水','视角','蒙版','机械','造车']
const hints=['同层纸片会相互挡住，上移一层后可叠放。','在纸上直接画，剪开后图案会保留。','从一边剪到另一边，或绕一圈剪出形状。','在纸面划一条直线作为折痕。','按住涂胶，松手后点另一张纸的粘贴位置。','拖动旋转整件作品，滚轮缩放。']
const draftKey='boxkit.draft.2'
const XY=p=>[+p.x.toFixed(4),+p.y.toFixed(4)]
const startDoc=()=>{let d=blank();addSheet(d);return d}
const shapes=['快递箱','牛奶盒','饼干盒','麦片盒']
const nice=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function hitsAxle(p,pts,fold=false){
 const protectedAreas=[...p.gears||[],...volumes(p),...(p.bores||[]).map(h=>({...h,radius:boreRadius}))]
 return protectedAreas.some(g=>pts.slice(1).some((b,i)=>{
   const a=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy
   let t=((g.xy[0]-a[0])*dx+(g.xy[1]-a[1])*dy)/(len||1)
   if(!fold)t=clamp(t,0,1)
   return nice(g.xy,[a[0]+dx*t,a[1]+dy*t])<(g.radius??attachmentRadius[g.kind])+.018
 }))
}
function halfway(pts){
 let d=0
 for(let i=1;i<pts.length;i++)d+=nice(pts[i-1],pts[i])*.5
 for(let i=1;i<pts.length;i++){
   let a=pts[i-1],b=pts[i],len=nice(a,b)
   if(len>0&&d<=len)return a.map((v,k)=>v+(b[k]-v)*d/len)
   d-=len
 }
 return pts[0]
}
function freeTool(){
 let holder=G(),scissors=G(),blades=[blade(-1),blade(1)]
 scissors.add(...blades);scissors.rotation.x=Math.PI/2;scissors.position.y=-.61;scissors.scale.setScalar(.51);holder.add(scissors)
 let glue=makeProp('glue'),cap=G();cap.add(glue)
 glue.rotation.z=Math.PI;glue.position.y=1.88
 cap.rotation.z=-.61;cap.scale.setScalar(.68)
 glue.traverse(o=>{if(o.isMesh)o.castShadow=false})
 const pens=G()
 for(const c of [...colors,null]){
  let pen=drawingTool(c);pen.visible=false
  pen.rotation.set(.58,0,-.91,'ZXY');pen.scale.setScalar(c?.73:.83)
  pens.add(pen)
 }
 return {holder,scissors,blades,cap,pens}
}
function detail(p,rings,color,opacity=.9,depth=.043,dash=false){
 let o=G()
 for(let ring of rings){
  let line=new T.Line(new T.BufferGeometry().setFromPoints(ring.map(a=>V(a,depth))),dash?new T.LineDashedMaterial({color,dashSize:.09,gapSize:.047}):new T.LineBasicMaterial({color,transparent:true,opacity}))
  line.computeLineDistances();o.add(line)
 }
 o.matrixAutoUpdate=false;o.matrix.fromArray(p.m);return o
}
function paperImage(doc){
 const raw=modelOf(doc,true)
 const result=capture(raw,213,188,.09,-.16,1.14)
 release(raw)
 return result
}
export function craftThumb(doc){return paperImage(doc)}
export class Workshop{
 constructor(ctx){
  this.ctx=ctx;Object.assign(this,litScene())
  this.cam=camera();this.hub=G();this.scene.add(this.hub);this.marks=G();this.hub.add(this.marks)
  this.shadow=new T.Mesh(new T.PlaneGeometry(55,55),new T.ShadowMaterial({opacity:.34}));this.shadow.receiveShadow=true;this.scene.add(this.shadow)
  this.hand=freeTool()
  this.scene.add(this.hand.holder,this.hand.cap,this.hand.pens)
  this.hand.pens.visible=false
  this.hand.holder.visible=this.hand.cap.visible=false
  this.history=new History();this.tool=1;this.color=0;this.width=.071;this.foldDeg=68;this.reverse=false;this.upright=false;this.kind=0;this.zoom=1;this.showEdges=false
  this.doc=read(draftKey,null)||startDoc();this.selected=this.doc.parts[0]?.id
  this.angle=-.033;this.pitch=.038
  this.focus=new T.Vector3()
  this.gear=0;this.speed=0;this.rotation=0
  this.car=new CarBench(this)
  this.frame();this.rebuild()
 }
 get part(){return ids(this.doc,this.selected)}
 get active(){return group(this.doc,this.selected)}
 get hinge(){return this.doc.links.findLast(l=>l.kind==='fold'&&(l.a===this.selected||l.b===this.selected))}
 get joined(){
  const bonds=this.doc.links.filter(l=>l.kind==='glue')
  return bonds.findLast(l=>l.b===this.selected)||bonds.findLast(l=>l.a===this.selected)||
    bonds.findLast(l=>this.active.some(p=>p.id===l.a))
 }
 get lastLine(){const s=this.part?.ink.at(-1);return s?.c?s.pts:null}
 get form(){return {doc:this.doc,sel:this.selected}}
 frame(){
  const b=bounds(this.doc.parts)
  b.getCenter(this.focus)
  let s=b.getSize(new T.Vector3())
  this.zoom=clamp(Math.min(6.38/(s.x+.02),4.54/(s.y+.02),7.2/(s.z+.1)),.045,2.4)
  if(!this.doc.parts.length)this.zoom=1
  this.angle=-.034;this.pitch=.051
 }
 refresh(){
  if(this.road)return
  const tool=this.tool,p=this.part,link=this.hinge,glue=this.joined
  $('xleft').innerHTML='<div class="palette paper">'+tools.map((n,i)=>btn('tool:'+i,n,labels[i],tool===i?'active':'')).join('')+'</div>'
  if(tool===8&&!this.running)return this.car.refresh()
  let line=this.lastLine,inner=''
  if(tool===1){
   inner='<div class="swatches">'+colors.map((c,i)=>btn('ink:'+i,'','<i style="background:'+c+'"></i>',!this.rubber&&this.color===i?'on':'','颜色 '+(i+1))).join('')+'</div><div class="widths">'+[.033,.071,.145,.27].map((w,i)=>btn('width:'+w,'','<i style="width:'+(i*.29+.28)+'em;height:'+(i*.29+.28)+'em"></i>',w===this.width?'on':'','笔触 '+(i+1))).join('')+'</div><div class="pair penops">'+btn('cutline','cut','沿线剪','light','沿最后一笔剪开',!line||line.length<2)+btn('rubber','rubber','橡皮','light '+(this.rubber?'chosen':''))+btn('erase','undo','撤笔','light','撤下最后一笔',!p?.ink.length)+'</div>'
  }
  if(tool===0)inner='<div class="pair">'+btn('raise','up','上移一层','light','',!p)+btn('lower','down','下移一层','light','',!p)+'</div><div class="pair">'+btn('tiltF','fold','前倾','light','',!p)+btn('tiltB','fold','后仰','light','',!p)+'</div>'
  if(tool===2){
   inner='<div class="pair">'+btn('plan','','画裁剪线','light '+(this.planning?'chosen':''))+btn('direct','','直接剪','light '+(!this.planning?'chosen':''))+btn('closed','','闭合剪','light '+(this.closed?'chosen':''))+'</div>'
   inner+='<div class="pair">'+(this.planning?btn('autocut','cut','自动裁剪','light chosen','',!this.plan)+btn('replan','reset','重画','light','',!this.plan):btn('cutline','cut','沿上一笔自动剪','light','',!line||line.length<2))+'</div>'
  }
  if(tool===6){
   const off=!this.mask
   inner='<div class="pair">'+btn('templates','mask',off?'选蒙版':this.mask.name,'light chosen','',!p)+btn('usepen','','用上笔','light','把上笔闭合为蒙版',!line||line.length<3)+btn('unmask','','移除','light','',off)+'</div>'
   inner+='<div class="pair">'+btn('maskminus','minus','','light','缩小蒙版',off)+btn('maskplus','plus','','light','放大蒙版',off)+btn('maskturn','rotate','','light','旋转蒙版',off)+btn('paintmask','pen','涂色','light long','',off)+btn('maskcut','cut','剪下','light long','',off)+'</div>'
  }
  if(tool===3)inner='<div class="xrange"><span>'+(link?'调整折角':'预设折角')+'</span><b id="degrees">'+Math.round(link?.angle??this.foldDeg)+'°</b></div><input aria-label="折叠角度" data-range="deg" type="range" min="-174" max="174" step="1" value="'+(link?.angle??this.foldDeg)+'"><div class="pair">'+btn('inverse','flip','反向折','light')+btn('swap','fold',this.reverse?'折另一边':'换一边','light '+(this.reverse?'chosen':''))+'</div>'+ (link?btn('unfold','reset','展平此折痕','light wide'):'')
  if(tool===4)inner='<div class="pair">'+btn('flat','copy','平贴','light '+(!this.upright?'chosen':''))+btn('upright','fold','立贴','light '+(this.upright?'chosen':''))+'</div>'+btn(this.glue?'cancelglue':'detach','glue',this.glue?'擦掉湿胶':'分开粘贴处','light wide','',!this.glue&&!glue)
  if(tool===5)inner='<div class="pair">'+btn('front','view','正面','light')+btn('side','box','侧面','light')+'</div>'+btn('top','fold','斜上方','light wide')
  let hint=this.glue?'胶水已涂好，点另一张纸把它们压在一起。':hints[tool]
  if(tool===7){
   const off=!fitted(this.doc)
   inner='<div class="pair">'+components.map((name,i)=>btn('gear:'+i,'',name,'light '+(this.gear===i?'chosen':''))).join('')+'</div><div class="pair">'+btn('spinparts',this.speed?'pause':'drive',this.speed?'暂停':'启动','light chosen','',off)+btn('backparts','','反转','light','',off)+btn('popgear','','拆下','light','移除这片纸上最后安装的组件',!p?.gears?.length)+'</div>'
   hint='点纸板装轴。相邻齿轮会自动对齿，启动后联动。'
  }
  if(tool===6)hint=this.mask?'当前'+(this.mask.face>0?'正面':'背面')+'。拖动定位，点别的折面切换。':'选择纸样，或用刚画的轮廓做蒙版。'
  if(tool===1&&this.mask)hint='只画在这面的蒙版内。回到「蒙版」可换面或剪下。'
  if(tool===2&&this.planning)hint=this.plan?'可接着画线，点自动裁剪后沿虚线剪开。':'先在纸上画出裁剪线，松手预览。'
  if(this.running){
    hint='剪刀正沿着裁剪线前进…'
    inner='<div class="progress"><b id="cutPct"></b></div>'+btn('stopcut','pause','取消裁剪','light wide')
  }
  if(tool===1&&this.rubber)hint='拖动擦掉图案，选颜色换回彩笔。'
  if(tool===4&&this.upright)hint=this.glue?'点底板上的位置，把纸片立起来。':'沿纸片底边涂胶，再点底板立贴。'
  if(tool===4&&this.doc.parts.length===1&&!this.glue)hint='先剪出两片或加一张纸，再挤胶粘贴。'
  if(tool===3&&link)hint='拉动滑杆调整折角，或在面板上画下一条折痕。'
  $('xright').innerHTML=card(glyph(tools[tool])+labels[tool]+'工具','<p class="xhint">'+hint+'</p>'+inner+
  '<div class="stockset"><div class="rule"></div><div class="xrange"><b>纸料盒</b><small>'+this.doc.parts.length+' 片纸</small></div><div class="materialsRow">'+papers.map((s,i)=>btn('material:'+i,'','<img src="'+s+'" draggable="false" alt="'+shapes[i]+'">',i===this.kind?'on':'',shapes[i])).join('')+'</div><div class="pair">'+btn('sheet','plus','加整张','light')+btn('scrap','plus','加小片','light')+'</div></div>'+
  '<div class="xsave">'+btn('savefree','heart','收藏作品','action','',!p&&!this.doc.parts.length)+btn('example','','小猫示例','light example')+btn('empty','reset','','light','清空桌面')+'</div>')
  let dis=!p
  $('xdock').innerHTML=this.history.controls()+'<i></i>'+btn('left','rotate','','rev','向左转',dis)+btn('right','rotate','','','向右转',dis)+btn('flip','flip','','','翻面',dis)+btn('duplicate','copy','','','复制',dis)+btn('delete','trash','','','丢弃选中纸片',dis)+'<i></i>'+btn('minus','minus','','','缩小视图')+btn('fit','view','','','查看全部')+btn('plus','plus','','','放大视图')
  if(this.running)for(const el of document.querySelectorAll('#extra button:not([data-x=stopcut])'))el.disabled=true
  this.layout()
 }
 enter(data){
  if(data){this.history.put(this.form);this.doc=structuredClone(data);this.selected=this.doc.parts[0]?.id;this.tool=0;this.frame();this.rebuild();this.store()}
  this.refresh();this.render()
 }
 leave(){this.settle();this.cancel();if(this.car.rig.active){this.car.rig.close();this.select()}this.slider=null;this.store()}
 exitRoad(){
  if(!this.road)return
  this.road.leave();this.road=null
  this.select();this.refresh();this.render()
 }
 layout(){
  if(this.road)return this.road.layout()
  const bar=$('rigbar')||$('xleft')
  if(bar.id==='rigbar')bar.style.top=portrait()?($('xleft').getBoundingClientRect().bottom+9)+'px':''
  let area=portrait()?{x:8,y:bar.getBoundingClientRect().bottom+5,w:innerWidth-16,h:$('xdock').getBoundingClientRect().top-bar.getBoundingClientRect().bottom-10}:{x:innerWidth*.143,y:innerHeight*.151,w:innerWidth*.601,h:innerHeight*.699}
  area.h=Math.max(84,area.h)
  this.density=framing(this.cam,[7.58,5.37],area,this.zoom)
  this.dirty=true
 }
 store(){if(!this.demo&&!write(draftKey,this.doc))this.ctx.toast('本地空间不足，草稿尚未保存')}
 cancel(){
  if(this.road)return this.exitRoad()
   this.car.cancelLead()
  if(this.car.pending)this.car.cancel()
  this.running=null
  const d=this.drag
  if(d?.before){this.doc=d.before.doc;this.selected=d.before.sel;this.rebuild()}
  this.drag=null;this.glue=null;this.hand.pens.visible=this.hand.holder.visible=this.hand.cap.visible=false
  this.select()
 }
 checkpoint(old,live=false){
  this.history.put(old);this.store()
  if(live)this.select();else this.rebuild()
  this.refresh()
 }
 modify(fn){
  const old=structuredClone(this.form)
  if(fn()===false){this.doc=old.doc;this.selected=old.sel;return}
  this.checkpoint(old)
 }
 rebuild(){
  if(!fitted(this.doc))this.speed=0
  if(this.model){this.hub.remove(this.model);release(this.model)}
  this.model=modelOf(this.doc);turnFittings(this.model,this.rotation);this.hub.add(this.model);this.select();this.dirty=true
 }
 select(){
  release(this.marks);this.marks.clear()
  if(this.mask&&this.mask.id!==this.selected)this.mask=null
  if(this.plan&&this.plan.id!==this.selected)this.plan=null
  if(this.part){
   const p=this.part
   if(this.mask&&!this.running&&[1,5,6].includes(this.tool)){
    const key=JSON.stringify([this.mask,p.m])
    if(this.overlay?.key!==key){
      if(this.overlay){this.overlay.o.removeFromParent();release(this.overlay.o)}
      this.overlay={key,o:templateMesh(this.mask,p)}
    }
    const o=this.overlay.o
    if(!o.parent)this.hub.add(o)
    o.visible=true
   }else if(this.overlay)this.overlay.o.visible=false
   if(this.plan&&!this.running&&this.tool===2){
    const path=pathFor(this.plan.pts,this.closed)
    this.marks.add(guideLine(p,path,this.plan.face,0x37291c,false),guideLine(p,path,this.plan.face))
   }
   if(this.tool!==5&&this.tool!==8)this.marks.add(detail(p,p.r.map(l=>[...l,l[0]]),0xffe29c,.95,.036*(this.mask?.face??1)))
   if(this.tool===3)for(const l of this.doc.links)if(l.kind==='fold'){
    let f=ids(this.doc,l.a)
    if(f)this.marks.add(detail(f,[l.line],0x702e13,1,.051,true))
   }
  }
  if(!this.part&&this.overlay)this.overlay.o.visible=false
  if(this.glue)this.wet(this.glue)
  if(this.tool===8)this.car.marks()
  this.dirty=true
 }
 wet(d){
   let p=ids(this.doc,d.id)
   let o=G();o.matrixAutoUpdate=false;o.matrix.fromArray(p.m)
   const gel=new T.MeshPhysicalMaterial({color:0xffffef,roughness:.14,clearcoat:1,transparent:true,opacity:.91})
   const pts=d.pts.map(pt=>V(pt,d.face*.066))
   if(pts.length>1){
    let path=new T.CatmullRomCurve3(pts)
    o.add(new T.Mesh(new T.TubeGeometry(path,Math.min(380,pts.length*2),.049,8,false),gel))
   }
   let b=new T.Mesh(new T.SphereGeometry(.079,16,12),gel)
   b.position.copy(pts.at(-1));b.scale.z=.59;b.castShadow=true;o.add(b);this.marks.add(o)
 }
 orient(){
  this.hub.rotation.set(this.pitch,this.angle,0,'YXZ')
  if(this.tool===8&&this.car.rig.active)this.hub.quaternion.multiply(this.car.rig.basis)
  this.hub.position.copy(this.focus).applyQuaternion(this.hub.quaternion).negate()
  this.hub.updateMatrixWorld(true)
 }
 render(){
  this.orient()
  if(this.tool===8&&this.car.rig.remote.active)this.car.rig.remote.project()
  let low=0
  if(this.doc.parts.length)low=new T.Box3().setFromObject(this.model).min.z
  this.shadow.position.z=low-.135
  renderer.render(this.scene,this.cam);this.dirty=false
 }
 tick(t){
  if(this.road)return this.road.tick(t)
  if(this.speed){
   const now=performance.now()
   this.rotation+=Math.min(.08,(now-(this.lastTurn||now))/1000)*this.speed*2.35
   this.lastTurn=now;turnFittings(this.model,this.rotation);this.dirty=true
  }
  if(this.running)advanceCut(this)
  if(this.anim){
   const {start,fn,duration}=this.anim,u=clamp((performance.now()-start)/duration,0,1)
   fn(1-(1-u)**3);this.dirty=true;if(u>=1)this.anim=null
  }
  if(this.dirty)this.render()
 }
 settle(){if(this.anim){this.anim.fn(1);this.anim=null;this.render()}}
 animate(duration,fn){this.anim={duration,fn,start:performance.now()};fn(0);this.dirty=true}
 hit(e,excluded=[]){
   this.orient()
   const hits=ray(e,this.cam).intersectObjects(this.model.children,false)
   let hit=hits.find(h=>!excluded.includes(h.object.userData.pid))
   return hit&&ids(this.doc,hit.object.userData.pid)
 }
 local(e,p){
   this.orient()
   let m=this.hub.matrixWorld.clone().multiply(matrix(p)).invert()
   let r=ray(e,this.cam).ray.applyMatrix4(m)
   if(Math.abs(r.direction.z)<.062)return null
   let face=r.direction.z<0?1:-1
   let at=r.at((face*.038-r.origin.z)/r.direction.z,new T.Vector3())
   return {xy:XY(at),face}
 }
 targetScreen(xy,p,face){
   return pos(p,xy,.113*face).applyMatrix4(this.hub.matrixWorld)
 }
 sync(){
   for(let o of this.model.children){
    o.matrix.fromArray(ids(this.doc,o.userData.pid).m);o.matrixWorldNeedsUpdate=true
   }
   this.select()
 }

 down(e){
  if(this.running||this.road)return
  this.settle()
  let p=this.hit(e)
  if(this.tool===8&&e.button!==2)return this.car.down(e,p)
  if(this.tool===6&&e.button!==2){
   if(!p)return
   const l=this.local(e,p)
   if(!l){this.ctx.toast('纸面太窄，换个角度再试');return}
   if(!this.mask){
     this.selected=p.id;this.select();this.refresh();this.action('templates');return
   }
   if(this.mask.id!==p.id||this.mask.face!==l.face){
     this.selected=p.id
     this.mask=bindMask(this.mask,p,l.face,l.xy,this.hub.matrixWorld.clone().multiply(matrix(p)))
     this.select();this.refresh()
   }
   this.drag={kind:6,start:[e.clientX,e.clientY],base:l.xy,center:this.mask.c.slice()}
   return
  }
  if(this.glue){
    const source=ids(this.doc,this.glue.id)
    const dest=this.hit(e,this.active.map(f=>f.id))
    if(!dest){this.ctx.toast('点另一块纸的粘贴位置');return}
    let l=this.local(e,dest)
    if(!l)return
    let old=structuredClone(this.form),trace=this.glue.pts,pt=halfway(trace),side=this.glue.face
    if(!contains(source.r,pt))pt=trace[0]
    const carried=this.active
    this.glue=null
    bond(this.doc,source,dest,pt,l.xy,l.face,this.upright,side)
    const obstacles=this.doc.parts.filter(p=>!carried.includes(p))
    const route=this.liftRoute(old,carried,obstacles)
    if(!route||intersects(carried,obstacles)){
      this.doc=old.doc;this.rebuild();this.refresh();this.ctx.toast('这里被挡住了，换个位置涂胶吧');return
    }
    this.checkpoint(old)
    this.tween(old,carried,route,510);play('snap');this.ctx.toast('胶水压牢了，移动时会一起走')
    return
  }
  const start=[e.clientX,e.clientY],kind=this.tool
  if(e.button===2||kind===5||!p&&(kind===0||kind===1||kind===4)){
    this.drag={kind:5,start,angle:this.angle,pitch:this.pitch};return
  }
  if(!p&&(kind===2||kind===3))p=this.part||this.doc.parts.at(-1)
  if(!p){this.ctx.toast('从纸料盒加一张纸吧');return}
  const l=this.local(e,p)
  if(!l&&kind!==0){this.ctx.toast('纸片正对着侧面，换个角度再试');return}
  if(kind===1&&this.mask&&(this.mask.id!==p.id||this.mask.face!==l.face)){
    this.ctx.toast('请先在「蒙版」点选要画的纸面');return
  }
  if(kind===7){
    this.selected=p.id
    const old=structuredClone(this.form),msg=fitPart(this.doc,p,l.xy,l.face,this.gear)
    if(msg){this.ctx.toast(msg);this.select();this.refresh();return}
    if(!wiringClear(this.doc)){
      this.doc=old.doc;this.ctx.toast('这里有导线，请换个安装位置');return
    }
    this.checkpoint(old);play('snap');return
  }
  const newID=this.selected!==p.id
  this.selected=p.id
  this.drag={id:p.id,kind,start,face:l?.face,pts:l?[l.xy]:[],before:structuredClone(this.form),moved:false}
  if(kind===0){
    const ps=this.active,inv=this.hub.quaternion.clone().invert()
    const view=new T.Vector3(0,0,1).applyQuaternion(inv)
    Object.assign(this.drag,{ps,inv,view,last:start,plane:Math.abs(view.z)>.55?new T.Vector3(0,0,1):view,travel:mover(ps,this.doc.parts.filter(p=>!ps.includes(p)))})
  }
  if(kind===1){
    const d=this.drag,mesh=this.model.children.find(o=>o.userData.pid===p.id)
    d.c=this.rubber?null:colors[this.color];d.w=this.width*(this.rubber?1.6:1)
    if(this.mask&&this.mask.id===p.id&&this.mask.face===d.face)d.clip=outline(this.mask)
    d.stroke=beginInk(mesh,d.face,p.stock,d.c,d.w,d.clip)
  }
  if(newID)this.refresh()
  this.select()
  if(kind!==0)this.trace()
  if(kind===4)play('pop')
 }
 trace(){
  const d=this.drag,p=this.part,pts=d.pts,pt=pts.at(-1),n=pts.length
  this.select()
  if(d.kind===1){
    d.stroke(pts.slice(-2))
    const pens=this.hand.pens
    pens.visible=true
    pens.children.forEach((o,i)=>o.visible=i===(this.rubber?colors.length:this.color))
    pens.position.copy(this.targetScreen(pt,p,d.face));pens.position.z+=.018
  }
  if(d.kind===4){
   this.wet(d)
   const tool=this.hand.cap;tool.visible=true;tool.position.copy(this.targetScreen(pt,p,d.face));tool.position.z+=.14
  }
  if(d.kind===3||d.kind===2){
    const line=d.kind===3?[pts[0],pt]:pts
    if(n>1)this.marks.add(detail(p,[line],0x46271c,1,d.face*.064,d.kind===3))
    if(d.kind===2&&!this.planning){
      const h=this.hand.holder;h.visible=true
      let a=this.targetScreen(pt,p,d.face),b=this.targetScreen(pts[Math.max(0,n-3)],p,d.face)
      h.position.copy(a);h.position.z+=.125
      if(n>1)h.rotation.z=Math.atan2(b.x-a.x,a.y-b.y)
      this.hand.blades.forEach((k,j)=>k.rotation.y=(j?1:-1)*(.095+.095*Math.sin(n*.45)))
      if(n%8===0)play('cut')
    }
  }
 }
 move(e){
   if(this.tool===8&&!this.road&&this.car.lead&&!this.drag)return this.car.moveLead(e)
   let d=this.drag;if(!d)return
   const dx=e.clientX-d.start[0],dy=e.clientY-d.start[1]
   if(!d.moved&&Math.hypot(dx,dy)<2)return
   d.moved=true
   if(d.kind===6){
    const l=this.local(e,this.part)
    if(l){this.mask.c=dragMask(this.mask,this.part,l.xy.map((v,j)=>d.center[j]+v-d.base[j]));this.select()}
   }else if(d.kind===5){
    this.pitch=clamp(d.pitch+.009*dy,-1.49,1.49);this.angle=d.angle+.009*dx;this.dirty=true
   }else if(d.kind===0){
    const axis=new T.Vector3(e.clientX-d.last[0],d.last[1]-e.clientY,0).divideScalar(this.density).applyQuaternion(d.inv)
    d.last=[e.clientX,e.clientY]
    if(d.plane!==d.view)axis.addScaledVector(d.view,-axis.z/d.view.z)
    const step=d.travel(axis,d.plane)
    if(step.lengthSq()<1e-15)return
    shift(d.ps,tr(step))
    this.sync()
   }else{
    let l=this.local(e,this.part);if(!l)return
    if(nice(d.pts.at(-1),l.xy)<.012)return
    if(d.kind===4&&(!contains(this.part.r,l.xy)||!contains(this.part.r,halfway([d.pts.at(-1),l.xy]))))return
    if(d.kind===3&&d.pts.length===2)d.pts.pop()
    d.pts.push(l.xy)
    this.trace()
   }
 }
 up(e){
   if(this.tool===8&&!this.road&&this.car.lead&&!this.drag)return this.car.endLead(e)
   if(!this.drag)return
   this.move(e);let d=this.drag;this.drag=null
   this.hand.pens.visible=this.hand.holder.visible=this.hand.cap.visible=false
   if(d.kind===5&&this.tool===8){this.select();this.refresh();return}
   if(d.kind===5||d.kind===6)return
   if(d.kind===0){if(d.moved)this.checkpoint(d.before,true);return}
   const p=this.part;d.pts=simplify(d.pts,d.kind===4?.029:.006)
   if(d.kind===1){
     p.ink.push({c:d.c,w:d.w,face:d.face,pts:d.pts,clip:d.clip})
     this.checkpoint(d.before,true)
   }else if(d.kind===2&&this.planning){
     const prior=this.plan?.id===p.id?this.plan.pts:[]
     const pts=prior.concat(d.pts)
     if(pts.length>=2){this.plan={pts,id:p.id,face:d.face};this.select();this.refresh()}
     else this.ctx.toast('按住拖动画出裁剪线')
   }else if(d.kind===2)this.cut(d.pts,this.closed,d.face)
   else if(d.kind===3){if(!d.moved){this.select();this.refresh()}else this.fold(d.pts)}
   else if(d.kind===4){
     this.glue={id:this.selected,face:d.face,pts:d.pts}
     this.select();this.refresh();this.ctx.toast('点另一片纸，按压粘合')
   }
 }
 liftRoute(old,ps,obstacles){
  // Lift the linked pieces as one rigid object. Test both vertical legs,
  // then keep the entire turn above all other sheets.
  const from=ps.map(p=>ids(old.doc,p.id)),box=bounds(from)
  const a=box.getCenter(new T.Vector3()),rel=matrix(ps[0]).multiply(matrix(from[0]).invert())
  const b=a.clone().applyMatrix4(rel),q=new T.Quaternion().setFromRotationMatrix(rel)
  const z=bounds(obstacles),end=bounds(ps)
  for(const sign of [1,-1]){
   let height=sign>0?Math.max(z.max.z,box.max.z,end.max.z):Math.min(z.min.z,box.min.z,end.min.z)
   height+=sign*(.27+(q.w<.999999?box.getSize(new T.Vector3()).length()*.5:0))
   let v=new T.Vector3(0,0,height-a.z),w=new T.Vector3(0,0,height-b.z)
   if(mover(from,obstacles)(v).distanceTo(v)>.0001||mover(ps,obstacles)(w).distanceTo(w)>.0001)continue
   return u=>{
     const t=clamp((u-.22)/.56,0,1)
     const c=a.clone().lerp(b,t)
     c.z=u<.22?a.z+(height-a.z)*u/.22:u>.78?b.z+(height-b.z)*(1-u)/.22:height
     return tr(c).multiply(M().makeRotationFromQuaternion(new T.Quaternion().slerp(q,t))).multiply(tr(a.clone().negate()))
   }
  }
 }
 tween(old,ps,path,duration=260){
  const tracks=ps.map(p=>[this.model.children.find(o=>o.userData.pid===p.id),matrix(ids(old.doc,p.id))])
  this.animate(duration,u=>{
   const transform=path(u)
   for(let [o,start] of tracks){o.matrix.multiplyMatrices(transform,start);o.matrixWorldNeedsUpdate=true}
   this.marks.visible=u>=1
  })
 }
 startCut(pts,face,closed=this.closed){
   if(!this.part||!pts||pts.length<2)return
   if(locked(this.doc,this.part.id))return this.ctx.toast('请先拆下跨过这块纸板的车轴')
   if(hitsAxle(this.part,pathFor(pts,closed))){this.ctx.toast('请绕开机械组件，或先拆下组件');return}
   this.priorTool=this.tool
   this.tool=2;this.running=cuttingRun(this.part,face,pts,closed)
   this.select();this.refresh()
 }
 cut(pts,close=this.closed,face=1){
   if(this.car.pending)return this.car.finishWheel(pts)
   if(locked(this.doc,this.part.id)){this.select();return this.ctx.toast('请先拆下车轴，再剪这块纸板')}
   if(hitsAxle(this.part,pathFor(pts,close))){this.ctx.toast('剪刀碰到机械组件，请绕开');this.select();return}
   const closed=close||pts.length>=4&&nice(pts[0],pts.at(-1))<.186
   let old=structuredClone(this.form)
   let r=pts.length>1?separate(this.doc,this.part,pts,closed,face):[]
   if(!r.length){this.ctx.toast('剪刀要划过纸面，再试一次');this.select();return}
   this.selected=r.at(-1).id
   this.checkpoint(old);play('cut')
   if(r.length>1){this.tool=0;this.refresh();this.ctx.toast('剪成 '+r.length+' 片，拖动就能分开')}
   else this.ctx.toast('剪开了一道口子，剪到另一边能分成两片')
 }
 fold(pts){
   if(locked(this.doc,this.part.id)){this.select();return this.ctx.toast('车轴固定了两侧板，拆轴后可继续折')}
   if(hitsAxle(this.part,pts,true)){this.ctx.toast('折痕会压到机械组件，请换个位置');this.select();return}
   let old=structuredClone(this.form)
   let link=pts.length>1&&nice(pts[0],pts.at(-1))>.1?markFold(this.doc,this.part,pts[0],pts.at(-1),this.reverse):null
   if(!link){this.doc=old.doc;this.ctx.toast('请画一条穿过纸面的折痕');this.rebuild();return}
   this.selected=link.b
   let v=this.foldDeg
   if(!flex(this.doc,link,v,true)){
    this.doc=old.doc;this.selected=old.sel;this.rebuild();this.ctx.toast('折过去会碰到其他零件，调小角度或换一边');return
   }
   this.checkpoint(old)
   this.animate(440,u=>{flex(this.doc,link,v*u);this.sync()})
   play('fold')
 }
 adjust(a,save=false){
   this.settle()
   const l=this.hinge
   if(l&&locked(this.doc,l.b)){if(save)this.ctx.toast('车轴固定了两侧板，请先拆轴');this.refresh();return}
   if(!this.slider)this.slider=structuredClone(this.form)
   if(l){
     if(!flex(this.doc,l,a,true)){
       a=l.angle
       if(save)this.ctx.toast('已到折叠空间的边缘')
     }
     this.sync()
   }
   this.foldDeg=a
   if($('degrees'))$('degrees').textContent=a+'°'
   if(save){if(l)this.checkpoint(this.slider);this.slider=null;play('fold');this.refresh()}
 }
 onRange(k,e){
   if(k==='deg')this.adjust(+e.target.value,e.type==='change')
 }
 rotate(deg,axis){
  if(!this.part)return
  let old=structuredClone(this.form),ps=this.active
  let center=bounds(ps).getCenter(new T.Vector3())
   if(!clearTurn(ps,this.doc.parts.filter(q=>!ps.includes(q)),center,axis,deg)){
    this.ctx.toast('转动时会碰到别的零件，先移开一点');return
   }
  shift(ps,turn(center,axis,deg))
   this.checkpoint(old);this.tween(old,ps,u=>turn(center,axis,deg*u))
 }
 action(k,n){
   if(this.road)return this.road.action(k,n)
   if(k==='stopcut'){this.tool=this.priorTool;this.cancel();this.refresh();return}
   if(this.running||this.drag)return
   this.settle()
   if(this.tool===8&&this.car.action(k,n))return
   if(k==='undo'||k==='redo'){
    const s=this.history.step(k,this.form)
    if(s){
      this.glue=this.plan=this.mask=null;this.doc=s.doc;this.selected=s.sel
      if(this.tool===8){
        this.car.enter()
        const rig=this.car.rig
        if(rig.active&&rig.owner?.bores?.some(h=>h.shaft)){
          if(rig.remote.active)rig.remote.reset()
          else rig.choose(rig.next())
        }
        else if(rig.active)rig.close()
        else this.car.fit()
      }
      this.store();this.rebuild();this.refresh()
    }
    return
   }
   if(k==='tool'){
     this.tool=+n
     if(this.tool===8)this.car.enter()
     if(![1,5,6].includes(this.tool))this.mask=null
     if(this.tool!==2)this.plan=null
     this.cancel();this.refresh()
     if(this.tool===6&&!this.mask&&this.part)this.action('templates')
     return
   }
   if(k==='templates')return this.ctx.dialog('选择蒙版',iconGrid()+(this.lastLine?.length>=3?btn('usepen','pen','用上一笔做蒙版','action'):'')+btn('dismiss','','返回工作台','minor'))
   if(k==='pattern'||k==='usepen'){
     this.ctx.close()
     this.orient()
     const p=this.part,side=norm(p).applyQuaternion(this.hub.quaternion).z,face=side<0?-1:1
     if(Math.abs(side)<.062){this.ctx.toast('纸面太窄，换个角度再试');return}
     if(k==='usepen'&&p.ink.at(-1)?.face!==face){this.ctx.toast('请翻回画线的那面');return}
     this.mask=homeMask(p,face,+n,k==='usepen'?this.lastLine:null,this.hub.matrixWorld.clone().multiply(matrix(p)))
     this.select()
   }
   if(k==='unmask'){this.mask=null;this.select()}
   if(k==='maskminus'||k==='maskplus'||k==='maskturn'){
     if(k==='maskturn')this.mask.angle+=15
     else this.mask.size=clamp(this.mask.size*(k==='maskplus'?1.15:1/1.15),.04,6)
     this.select()
   }
   if(k==='paintmask'||k==='maskcut'){
     this.orient()
     if(!this.mask||this.part?.id!==this.mask.id)return
     if(norm(this.part).applyQuaternion(this.hub.quaternion).z*this.mask.face<.062){
       this.ctx.toast('请先点选朝向你的纸面');return
     }
     if(k==='maskcut')return this.startCut(maskPath(this.mask,this.part),this.mask.face,true)
     this.tool=1;this.rubber=false;this.select()
   }
   if(k==='plan'||k==='direct'||k==='replan'){
     this.planning=k!=='direct'
     if(k!=='plan')this.plan=null
     this.select()
   }
   if(k==='autocut'&&this.plan)return this.startCut(this.plan.pts,this.plan.face)
   if(k==='material')this.kind=+n
   if(k==='gear')this.gear=+n
   if(k==='popgear')this.modify(()=>this.part.gears.pop())
   if(k==='spinparts'||k==='backparts'){
    this.speed=k==='spinparts'?(this.speed?0:1):(this.speed<0?1:-1)
    this.lastTurn=performance.now();play('snap')
   }
   if(k==='ink'){this.color=+n;this.rubber=false}
   if(k==='rubber')this.rubber=!this.rubber
   if(k==='width')this.width=+n
   if(k==='closed'){this.closed=!this.closed;this.select()}
   if(k==='flat'||k==='upright')this.upright=k==='upright'
   if(k==='cancelglue'){this.glue=null;this.select()}
   if(k==='fit')this.frame()
   if(k==='minus'||k==='plus')this.zoom=clamp(this.zoom*(k==='minus'?1/1.2:1.2),.055,5.5)
   if(['front','side','top'].includes(k)){this.pitch=k==='top'?.98:.07;this.angle=k==='side'?-1.17:0}
   if(k==='savefree')return this.ctx.saveFree(this.doc)
   if(k==='example'){
     this.sample=kitty()
     const src=craftThumb(this.sample)
     this.render()
     return this.ctx.dialog('抱鱼小猫','<img class="newtoy" alt="纸板小猫" src="'+src+'"><p class="txt">用这只小猫练习涂鸦、拆贴和折叠。它会替换桌上的草稿，可以撤销。想长期保留草稿，请先收藏。</p>'+btn('loadcat','pen','试着改一改','action')+btn('dismiss','','继续原作','minor'))
   }
   if(k==='loadcat'){
     this.ctx.close();this.cancel()
     this.modify(()=>{this.doc=this.sample;this.selected=this.doc.parts[3].id;this.tool=1;this.rubber=false;this.frame();this.angle=-.25;this.pitch=.18})
     play('turn');return
   }
   if(k==='empty')return this.ctx.dialog('清空工作台','<p class="txt">开始一张新纸。作品柜里的玩具会保留。</p>'+btn('fresh','reset','重新开始','action')+btn('dismiss','','取消','minor'))
   if(k==='fresh'){
     this.ctx.close();this.glue=null;this.tool=1;this.modify(()=>{this.doc=startDoc();this.selected=1;this.frame()})
   }
   if(['sheet','scrap'].includes(k)){
     this.glue=null;this.tool=0
     this.modify(()=>{const p=addSheet(this.doc,this.kind,...(k==='scrap'?[2.27,1.75]:[]));this.selected=p.id;this.frame()})
     play('turn')
   }
   if(k==='duplicate'){this.glue=null;this.modify(()=>{this.selected=copy(this.doc,this.selected)})}
   if(['delete','detach','swap'].includes(k)&&this.active.some(p=>locked(this.doc,p.id)))return this.ctx.toast('两侧板已用轴连在一起，先拆下车轴')
   if(k==='delete'){this.glue=null;this.modify(()=>{remove(this.doc,this.selected);this.selected=this.doc.parts.at(-1)?.id})}
   if(k==='erase')this.modify(()=>this.part.ink.pop())
   if(k==='cutline'&&this.lastLine)return this.startCut(this.lastLine,this.part.ink.at(-1).face)
   if(k==='detach'){let l=this.joined;this.modify(()=>{this.doc.links=this.doc.links.filter(z=>z!==l);this.selected=l.b
    const ps=this.active,step=mover(ps,this.doc.parts.filter(p=>!ps.includes(p)))
    shift(ps,tr(step(new T.Vector3(.27,.19,.125))))
   });play('turn')}
   if(k==='inverse'||k==='unfold')this.adjust(k==='unfold'?0:-(this.hinge?.angle??this.foldDeg),true)
   if(k==='swap'){
    this.reverse=!this.reverse
    let l=this.hinge
    if(l)this.modify(()=>{
     const v=l.angle
     if(!flex(this.doc,l,0,true)){this.ctx.toast('展开时会碰到其他零件');return false}
     for(let h of this.doc.links.filter(x=>x.foldID===l.foldID)){
       ;[h.a,h.b]=[h.b,h.a];[h.ap,h.bp]=[h.bp,h.ap]
       if(h.localLine)[h.line,h.localLine]=[h.localLine,h.line]
     }
     this.selected=l.b
     if(!flex(this.doc,l,-v,true)){this.ctx.toast('这一侧被挡住了');return false}
    })
   }
   if(k==='left'||k==='right')this.rotate(k==='left'?15:-15,new T.Vector3(0,0,1))
   if(k==='tiltF'||k==='tiltB')this.rotate(k==='tiltF'?15:-15,new T.Vector3(1,0,0))
   if(k==='flip')this.rotate(180,new T.Vector3(0,1,0))
   if(k==='raise'||k==='lower'){
    this.modify(()=>{let p=this.active,b=bounds(this.doc.parts),a=bounds(p)
      const delta=new T.Vector3(0,0,k==='raise'?b.max.z-a.min.z+.087:b.min.z-a.max.z-.087)
      const moved=mover(p,this.doc.parts.filter(q=>!p.includes(q)))(delta)
      if(Math.abs(moved.z-delta.z)>.001)this.ctx.toast('纸片已碰到另一层，先往旁边移开')
      if(moved.length()<.0001)return false
      shift(p,tr(moved))})
   }
   this.refresh()
 }
 wheel(e){if(!this.road){this.zoom=clamp(this.zoom*Math.exp(-.0011*e.deltaY),.055,5.5);this.layout()}}
 help(){return [['pen','涂鸦','选颜色和粗细直接画，橡皮能擦局部。「沿线剪」沿最后一笔剪。'],['cut','裁剪','选「画裁剪线」分段画虚线，再点「自动裁剪」。从一边剪到另一边，或闭合剪下形状。'],['mask','蒙版','点要制作的折面，拖动或旋转纸样。正面和背面分别定位。点「涂色」在轮廓内画，回到蒙版可沿线剪下。'],['car','造车','两侧对孔穿轴，装好四个纸轮。点「内装布线」选折面，在车内装马达、齿轮和电池，车外装开关。打两个线孔，依次点端子、空孔、另一端子穿线。接好三根线再通电试跑。'],['gear','机械','点纸面安装齿轮、车轮或螺旋桨，挨近的齿轮会对齿。点「启动」试转。'],['fold','折叠','在纸上划直线，拖动角度滑杆。换边和反向折可改变折法。'],['glue','粘贴','先在要拿起的纸上涂胶，再点另一片的落点。平贴对准湿胶中段，立贴对准底边。'],['move','移动','纸片互相阻挡时可先上移一层再叠放。收藏前记得清走边角料。']]}
}
