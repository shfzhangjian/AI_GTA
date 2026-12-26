import * as T from 'three'
import {btn,$,card,ray,glyph,portrait} from './studioUI.js'
import {matrix} from './craftdata.js'
import {canUpgrade,install,controlState,receiverSpot,patchLead,takeOff,socketNames,sockets,channels,remoteReady} from './rcKit.js'
import {rigDimensions} from './steering.js'
import {steerModel} from './rcModel.js'
import {play} from './audio.js'

const jobs=[['servo','舵机'],['rod','转向拉杆'],['rx','接收器'],['steer','舵机线'],['drive','电调线']]
const hints={
 servo:'点蓝色安装位，把舵机固定在前轴旁的内壁。',
 rod:'依次扣住两个前轮转向节，连接舵臂和横拉杆。',
 rx:'点推荐位装接收器，也可以在动力侧内壁另选空位。',
 steer:'依次点「舵机」和 CH1，插好舵机线。',
 drive:'点「电调」和 CH2，接好油门和供电线。',
 ready:'左右试转，看舵臂带动前轮。试驾不改动房间布置。'
}
export class RCBench{
 constructor(rig){this.rig=rig;this.w=rig.w;this.active=false}
 get p(){return this.rig.owner}
 get stage(){return controlState(this.p)}
 open(){
   const msg=canUpgrade(this.w.doc,this.p)
   if(msg)return this.w.ctx.toast(msg)
   this.active=true;this.rig.car.cancelLead()
   this.reset();this.rig.draw()
 }
 reset(){
   this.start=null;this.joint=null;this.bottom=this.stage==='rod'
   this.frame()
 }
 close(){
   this.active=false;this.start=null;this.joint=null;this.rig.restore()
   $('rcAnchors')?.remove()
   if(this.w.model)steerModel(this.w.model,0)
 }
 frame(){
   const w=this.w,p=this.p,r=rigDimensions(p)
   this.rig.pid=p.id;this.rig.side=-1
   this.rig.basis.setFromRotationMatrix(matrix(p)).invert()
   this.rig.basis.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI))
   w.pitch=this.bottom?-1.28:-.36;w.angle=this.bottom?-.035:-.095
   w.zoom=Math.min(1.48,6.47/(r.span+2.23),4.57/(r.depth+1.9))
   w.focus.set((r.x+r.rear)/2,r.y+(this.bottom?.12:.54),r.z).applyMatrix4(matrix(p))
   w.orient()
 }
 marks(){
   const rig=this.rig,w=this.w
   rig.restore();w.orient()
   const ref=matrix(this.p).invert()
   for(const node of w.model.children){
     const panel=w.doc.parts.find(q=>q.id===node.userData.pid)
     if(!panel)continue
     const m=ref.clone().multiply(matrix(panel))
     if(!this.bottom&&m.elements[14]<-.1&&Math.abs(m.elements[10])>.7){
       for(const mat of node.material)rig.hide(mat)
       rig.hide(node,'castShadow')
       for(const child of node.children)if(child.userData.carHit?.kind==='port')rig.hide(child)
     }
   }
   if(!this.bottom)w.model.traverse(o=>{
     if(o.userData.carHit?.kind==='wheel'&&o.userData.carHit.side===-1)rig.hide(o.parent.userData.rcWheel?o.parent:o)
   })
   this.markers=[]
   const r=rigDimensions(this.p),s=this.stage
   const mark=(key,label,v,kind)=>this.markers.push({key,label,v,kind})
   if(s==='servo')mark('servo','＋ 舵机',[r.servoX,r.servoY,-.14],'blue')
   if(s==='rod')for(const [i,z] of [[1,r.near],[2,r.far]])mark('pin'+i,this.joint===i?'✓ 已扣':'扣合 '+i,[r.x,r.y,z],this.joint===i?'green':'blue')
   if(s==='rx')mark('rx','＋ 接收器',[...receiverSpot(this.p),-.12],'blue')
   if(s==='steer'||s==='drive'){
     for(const [id,t] of Object.entries(sockets(this.p))){
       if(this.p.rc.lines.some(line=>channels[line.key].includes(id)))continue
       mark(id,socketNames[id],t.pos,(id==='servo'||id==='ch1'?'green':'orange')+(this.start===id?' picked':''))
     }
   }
   const layer=$('rcAnchors')||document.createElement('div')
   layer.id='rcAnchors'
   if(!layer.parentNode)$('extra').appendChild(layer)
   layer.innerHTML=this.markers.map(m=>btn('rcpick:'+m.key,'',m.label,m.kind)).join('')
   this.project()
 }
 project(){
   if(!this.active||!$('rcAnchors'))return
   const w=this.w,m=w.hub.matrixWorld.clone().multiply(matrix(this.p))
   const nodes=$('rcAnchors').children
   ;(this.markers||[]).forEach(({key,v},i)=>{
     const screen=new T.Vector3(...v).applyMatrix4(m).project(w.cam)
     const x=(1+screen.x)*innerWidth/2,y=(1-screen.y)*innerHeight/2
     const dy=key==='ch1'||key==='esc'?-32:key==='ch2'||key==='servo'&&this.p.rc?32:0
     const b=nodes[i];if(!b)return
     b.style.left=x+'px';b.style.top=(y+dy)+'px';b.classList.toggle('up',dy<0);b.classList.toggle('down',dy>0)
     this.markers[i].pos=[x,y]
   })
 }
 refresh(){
   const w=this.w,p=this.p,s=this.stage,ready=s==='ready'
   let bar=$('rigbar')
   if(!bar){bar=document.createElement('div');bar.id='rigbar';bar.className='themes';$('extra').append(bar)}
   bar.innerHTML=btn('rcview:inside','','车内接线',this.bottom?'':'active')+btn('rcview:below','','底盘转向',this.bottom?'active':'')
   const step=jobs.findIndex(([k])=>s===k)
   const status=jobs.map(([k,name],i)=>{
     const done=i<3?ready||i<step:p.rc?.lines.some(line=>line.key===k)
     return '<span class="'+(k===s?'live':done?'done':'')+'"><b>'+(done?'✓':i+1)+'</b>'+name+'</span>'
   }).join('')
   const msg=this.start?'已选 '+socketNames[this.start]+'，请点同色插头。':this.joint?'再扣住另一个转向节。':hints[s]
   const channelsUI=['steer','drive'].map((key,i)=>{
     const done=p.rc?.lines.some(w=>w.key===key)
     return btn('rcwire:'+key,'wire','CH'+(i+1)+' · '+(i?'电调':'舵机')+(done?' ✓':''),'light '+(done?'chosen':''),done?'拔下这条线':'选取线头',!p.rc?.rx)
   }).join('')
   const controls=btn('rcturn:1','','左转','light','试转舵机',!ready)+btn('rcturn:-1','','右转','light','试转舵机',!ready)
   const reset=btn('rctake:rx','','拆接收器','light','',!p.rc?.rx)+btn('rctake:all','','卸下套件','light','',!p.rc)
   $('xright').innerHTML=card(glyph('drive')+'遥控改装','<div class="rcbench"><div class="rcsteps">'+status+'</div><p class="xhint">'+msg+'</p><div class="pair">'+channelsUI+'</div><div class="pair">'+controls+'</div><div class="pair">'+reset+'</div>'+btn('rcroom','drive','通电 · 房间试驾','action','',!ready)+btn('savefree','heart','收藏作品','light wide')+'</div>')
   $('xdock').innerHTML=w.history.controls()+'<i></i>'+btn('rcback','wire','返回布线','benchSide')+'<i></i>'+btn('minus','minus','','','缩小')+btn('fit','view','','','对准底盘')+btn('plus','plus','','','放大')
   w.layout();this.project()
 }
 edit(fn){
   const w=this.w,old=structuredClone(w.form)
   const msg=fn()
   if(msg){this.start=null;this.rig.draw();w.ctx.toast(msg);return}
   $('toast').classList.remove('show')
   this.reset();w.checkpoint(old);play('snap')
 }
 pick(key,at){
   const p=this.p,s=this.stage,w=this.w
   if(s==='rod'){
     const n=key==='pin1'?1:key==='pin2'?2:0
     if(!n)return
     if(!this.joint||this.joint===n){
       this.joint=this.joint?null:n;this.rig.draw();play('snap');return
     }
     return this.edit(()=>install(w.doc,p,'rod'))
   }
   if(s==='servo'||s==='rx')return this.edit(()=>install(w.doc,p,s,at))
   if(!socketNames[key])return
   if(!this.start||this.start===key){this.start=this.start?null:key;this.rig.draw();play('pop');return}
   this.edit(()=>patchLead(w.doc,p,this.start,key))
 }
 down(e){
   const w=this.w
   for(const {key,pos} of this.markers||[])if(pos&&Math.hypot(e.clientX-pos[0],e.clientY-pos[1])<18)return this.pick(key)
   if(this.stage==='rx'&&!this.bottom){
     const q=w.local(e,this.p)
     if(q)return this.pick('rx',q.xy)
   }
   w.ctx.toast(hints[this.stage])
 }
 action(k,n){
   const p=this.p,w=this.w
   if(k==='rcback'){this.close();this.rig.choose(this.rig.next());this.rig.draw();return true}
   if(k==='tool'){this.close();return false}
   if(k==='undo'||k==='redo'||k==='minus'||k==='plus'||k==='savefree')return false
   if(k==='rcview'||k==='fit'){
     if(k==='rcview')this.bottom=n==='below'
     this.frame();this.rig.draw();return true
   }
   if(k==='rcpick')this.pick(n)
   else if(k==='rctake')this.edit(()=>takeOff(p,n,w.doc))
   else if(k==='rcwire'){
     if(p.rc.lines.some(w=>w.key===n))this.edit(()=>takeOff(p,n))
     else this.pick(channels[n][0])
   }else if(k==='rcturn'&&remoteReady(p)){
     this.bottom=true;this.frame();this.rig.draw()
     w.animate(1400,u=>{const t=1-Math.cbrt(1-u);steerModel(w.model,+n*Math.sin(Math.PI*t));w.dirty=true})
     play('turn')
   }else if(k==='rcroom'&&remoteReady(p)){
     const doc=structuredClone(w.doc)
     doc.parts.find(q=>q.id===p.id).power.on=true
     w.ctx.enter(2,{testDrive:doc})
   }else return false
   return true
 }
}
