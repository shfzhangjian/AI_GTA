import * as T from 'three'
import {makeRoom} from './interiors.js'
import {makeDecor,decorNames} from './furnish.js'
import {G,assemble,thumbs,capture,shadow,renderer} from './world.js'
import {modelOf} from './craftdata.js'
import {btn,$,esc,card,portrait,clamp,ray,litScene,camera,framing,read,write,History,glyph,saveView} from './studioUI.js'
import {play,rollSound} from './audio.js'
import {toyNames,sample} from './catalog.js'
import {actuate} from './vehicles.js'
import {fitted,turnFittings} from './mechanism.js'
import {driveInfo,carPose,spinCar,switchCar} from './powertrain.js'
import {footprint,RoomMotion,rug} from './roommotion.js'
import {Pilot} from './pilot.js'
import {remoteReady} from './rcKit.js'
import {harnessClear} from './feedthrough.js'
const names=['奶油手作间','星月阁楼','薄荷花房']
const base='boxkit.room.2.'
const grounds=['#f5d0a1','#48496c','#bcdcca']
const defaults=[
 [[0,0,1,.97],[2,-2.51,-.63,1,.21],[3,2.27,.08,.99,-.3],[4,-3.76,-1.24,.97],[7,2.27,.07,.86],[6,-2.78,1.69,.86,.34],[5,3.72,-1.14,1.07],['t0',-.15,.83,1.08,-.12]],
 [[1,.26,.98,1.15],[10,-2.62,-.63,1.17,.22],[9,-3.26,1.37,1],[4,3.76,-1.09,1],[11,2.22,.71,1,-.39],['t3',.1,.44,1.16]],
 [[0,-.48,1.23,1.02],[5,-3.62,-1,1.16],[2,1.64,-.45,1.03,-.16],[3,-2.88,1.49,.89],[7,-2.88,1.5,.68],[6,3.45,1.7,.92],['t1',-.44,.86,1.13,.28]]
]
const seed=t=>defaults[t].map(([idx,x,z,s,r=0],i)=>typeof idx==='number'?{kind:'d',id:i+1,idx,x,z,r,s}:{kind:'t',id:i+1,idx:+idx[1],x,z,r,s})
const images={},models={},roomShells=[]
// Collected documents are immutable. A room stores only its own switch state.
const drives=new WeakMap()
function driveOf(entry){
 if(entry?.kind!=='craft')return null
 if(!drives.has(entry)){
   const info=driveInfo(entry.doc)
   if(info.p?.rc){
     info.radio=info.ready&&remoteReady(info.p)&&harnessClear(entry.doc,info.p)
     if(!info.radio){info.ready=false;info.reason='请先在「遥控改装」接好舵机和电调'}
   }
   drives.set(entry,info)
 }
 const info=drives.get(entry)
 return info.has?info:null
}
function trimModel(obj,h){
 const b=new T.Box3().setFromObject(obj,true),dim=b.getSize(new T.Vector3())
 const size=h/Math.max(dim.y,dim.x*.78,dim.z*.85,.03),mid=b.getCenter(new T.Vector3())
 let o=G(),inner=G();o.add(inner);inner.add(obj);inner.position.set(-mid.x,-b.min.y,-mid.z)
 o.scale.setScalar(size);return o
}
function toyModel(o,album){
 let a=o.kind==='a'?album[album.length-o.idx-1]:null
 if(a?.kind==='craft'){
   const art=modelOf(a.doc,true)
   return trimModel(driveOf(a)?.ready?carPose(a.doc,art):art,1.91)
 }
 let cfg=a||sample(o.idx)
 return trimModel(assemble(cfg).root,1.91)
}
const profiles={}
function modelKey(o,t){return o.transient?'trial':o.kind+o.idx+(o.kind==='d'?'_'+t:'')}
function cached(o,t,album){
 const k=modelKey(o,t)
 if(!models[k])models[k]=o.kind==='d'?makeDecor(o.idx,t):toyModel(o,album)
 return models[k].clone(true)
}
function profileOf(o,t,album){
 const k=modelKey(o,t)
 if(!profiles[k]){
   const obj=cached(o,t,album),v=new T.Vector3(),points=[]
   obj.updateMatrixWorld(true)
   let height=0
   obj.traverse(m=>{
     if(!m.isMesh)return
     const attr=m.geometry.attributes.position
     for(let j=0;j<attr.count;j++){
       v.fromBufferAttribute(attr,j).applyMatrix4(m.matrixWorld)
       points.push([v.x,v.z]);height=Math.max(height,v.y)
     }
   })
   if(o.kind==='a'&&driveOf(album[album.length-1-o.idx])?.radio){
     // Enclose the full steering sweep, even when stopped at lock.
     obj.traverse(j=>{
       if(j.userData.yaw!==1)return
       const pivot=j.getWorldPosition(new T.Vector3())
       let radius=0
       j.traverse(m=>{
         if(!m.isMesh)return
         const a=m.geometry.attributes.position
         for(let i=0;i<a.count;i++){
           v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)
           radius=Math.max(radius,Math.hypot(v.x-pivot.x,v.z-pivot.z))
         }
       })
       for(let i=0;i<24;i++){
         const a=i*Math.PI/12,k=radius/Math.cos(Math.PI/24)+.006
         points.push([pivot.x+k*Math.cos(a),pivot.z+k*Math.sin(a)])
       }
     })
   }
   profiles[k]={...footprint(points),height}
 }
 return profiles[k]
}
function preview(idx,t){
 const k=t+'_'+idx
 if(!images[k])images[k]=capture(cached({kind:'d',idx},t,[]),146,122,idx<=1?.98:.25,-.3,1.12)
 return images[k]
}
export class Rooms{
 constructor(ctx){
   this.ctx=ctx;Object.assign(this,litScene(10))
   this.cam=camera();this.sun.position.set(4,8,7);this.rim.position.set(-5,7,2)
   this.theme=read(base+'active',0);this.seat=null
   this.histories=[0,1,2].map(()=>new History())
   this.items=G();this.scene.add(this.items)
   this.ring=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:0xffdd75,transparent:true,opacity:.99,side:T.DoubleSide}))
   this.ring.rotation.x=-Math.PI/2;this.scene.add(this.ring)
   this.tab=0;this.viewReset()
   const rudder=document.createElement('div');rudder.id='rudder';ctx.ui.appendChild(rudder)
   this.motor=0
   this.pilot=new Pilot(this)
 }
 get history(){return this.trialHistory||this.histories[this.theme]}
 get sel(){return this.objects.find(o=>o.id===this.seat)}
 get album(){return this.demo?[this.demo,...this.ctx.album]:this.ctx.album}
 drive(o){return o?.kind==='a'?driveOf(this.album[this.album.length-1-o.idx]):null}
 powered(o){
   const info=this.drive(o)
   return !!(info?.ready&&(o.power??info.on))
 }
 motorType(o){
   if(o?.kind==='a'){
    const item=this.album[this.album.length-1-o.idx]
    if(driveOf(item))return 'car'
    if(item?.kind==='craft')return fitted(item.doc)?'gear':0
    return item?.id>=8?item.id:0
   }
   return o?.kind==='t'&&o.idx>=8?o.idx:0
 }
 stopMotor(){
   if(!this.motor)return
   rollSound(false)
   this.motor=0
   if(this.driveStart){this.history.put(this.driveStart);this.driveStart=null;this.save()}
   this.dock()
 }
 get active(){return this.items.children.find(c=>c.userData.key===this.seat)}
 motion(objects=this.objects){return new RoomMotion(this.theme,objects,o=>profileOf(o,this.theme,this.album))}
 moveSafe(o,x,z){
   const ox=o.x,oz=o.z
   const arrived=this.motion().move(o,x,z)
   const type=this.motorType(o)
   if(type&&type!=='gear'&&(type!=='car'||this.drive(o).ready)){
     const dist=(o.x-ox)*Math.sin(o.r)+(o.z-oz)*Math.cos(o.r)
     const node=this.items.children.find(c=>c.userData.key===o.id)
     o.travel=(o.travel||0)+dist/(o.s*node.children[0].scale.x)
     if(type==='car'){
       if(o.frontTravel)for(const s of [1,-1])o.frontTravel[s]+=dist/(o.s*node.children[0].scale.x)
       spinCar(node,o.travel,o.frontTravel)
     }
     else actuate(node,type,o.travel,0)
   }
   this.sync();return arrived
 }
 turnSafe(o,r,s=o.s){
   if(!this.motion().turn(o,r,s))return false
   this.sync();return true
 }
 arrange(){
   const placed=[]
   for(const o of this.objects.slice().sort((a,b)=>Number(!!a.on)-Number(!!b.on))){
     const q={...o}
     if(this.motion(placed).place(q,[[o.x,o.z]],true))Object.assign(o,q)
     if(!q.on)delete o.on
     placed.push(o)
   }
 }
 title(o){return o.kind==='d'?decorNames[o.idx]:o.kind==='t'?toyNames[o.idx]:(this.album[this.album.length-1-o.idx]?.name||'我的作品')}
 enter(item){
   if(item?.testDrive){
     this.demo={kind:'craft',name:'遥控试驾',doc:item.testDrive}
     this.priorTheme=this.theme;this.trialHistory=new History()
     this.switch(this.theme);this.add('a',this.ctx.album.length,true)
     if(this.sel)this.pilot.open()
     else this.ctx.toast('房间太满，请换个房间或移开一些物件')
     return
   }
   this.switch(this.theme)
   if(item!==undefined){
     this.tab=2;this.add('a',item);this.refresh()
     if(this.drive(this.sel)?.radio)this.pilot.open()
   }
 }
 leave(){
   this.pilot.exit(true);this.cancel();this.save()
   if(this.demo){
     this.theme=this.priorTheme;this.demo=null;this.trialHistory=null
     delete profiles.trial;delete models.trial
   }
 }
 cancel(){this.pilot.stop();this.stopMotor();if(this.drag?.start){this.objects=this.drag.start;this.rebuild()}this.drag=null}
 switch(t){
   $('toast').classList.remove('show')
   this.theme=t;this.seat=null
   if(this.room)this.scene.remove(this.room)
   this.room=roomShells[t]??=makeRoom(t);this.scene.add(this.room)
   const night=t===1
   this.sky.intensity=night?.91:1.09
   this.sun.intensity=night?1.64:2.02
   this.rim.intensity=night?.71:.89
   this.sun.color.set(night?0xffecdf:0xffefcf)
   this.sky.color.set(night?0xbbceff:0xfff9ed)
   this.scene.environmentIntensity=night?.17:.26
   $('game').dataset.room=t
   this.objects=read(base+t,null)||seed(t)
   this.objects=this.objects.filter(o=>o.kind!=='a'||this.album[this.album.length-1-o.idx])
   this.arrange();this.viewReset();this.rebuild();this.refresh();if(!this.demo)write(base+'active',t)
 }
 save(){if(!this.demo&&!write(base+this.theme,this.objects))this.ctx.toast('本地空间不足，房间未保存')}
 viewReset(){this.angle=.302;this.pitch=.34;this.zoom=1}
 layout(){
   if(this.pilot.active)return this.pilot.layout()
   let w=innerWidth,h=innerHeight,m=portrait()
   const edge=$('xleft').getBoundingClientRect().bottom+4,start=$('xdock').getBoundingClientRect().top-7
   const b=m?{x:2,y:edge,w:w-4,h:Math.max(96,start-edge)}:{x:w*.011,y:edge,w:$('xright').getBoundingClientRect().left-w*.021,h:Math.max(150,start-edge)}
   this.area=b
   this.density=framing(this.cam,[12.65,8.87],b,this.zoom)
   this.orient();this.dirty=true
 }
 orient(){
  const aim=this.pilot?.active&&this.pilot.follow?this.pilot.target():new T.Vector3(0,2.563,0)
  this.cam.position.setFromSphericalCoords(23,Math.PI/2-this.pitch,this.angle).add(aim)
  this.cam.lookAt(aim);this.cam.updateMatrixWorld()
 }
 refresh(){
   $('xleft').innerHTML='<div class="themes">'+names.map((n,i)=>btn('theme:'+i,['sun','moon','leaf'][i],n,i===this.theme?'active':'')).join('')+'</div>'
   const pick=(type,idx,img,name)=>btn('add:'+type+idx,'','<img alt="" src="'+img+'" draggable="false"><b>'+esc(name)+'</b>','furnish',esc(name))
   let html=''
   if(this.tab===2){
    html=this.album.map((entry,i)=>pick('a',this.album.length-1-i,entry.img||thumbs[entry.id],entry.name)).join('')
    html+=thumbs.map((src,i)=>pick('t',i,src,toyNames[i])).join('')
   }else {
    const group=this.tab===0?[0,1,2,3,4,5]:[6,7,8,9,10,11]
    html=group.map(i=>pick('d',i,preview(i,this.theme),decorNames[i])).join('')
   }
   $('xright').innerHTML=card(glyph('room')+'装扮房间','<div class="tabs">'+['家具','摆件','玩具'].map((txt,i)=>btn('tab:'+i,'',txt,this.tab===i?'chosen':'')).join('')+'</div><div class="catalog">'+html+'</div><p class="xhint">点选添加，拖动摆放。拖空白处换视角。</p><div class="xsave">'+btn('snapshot','camera','拍张照片','action')+btn('roomreset','reset','','light','恢复初始布置')+'</div>')
   this.dock();this.layout()
 }
 dock(){
   let h=!!this.sel
   const type=this.motorType(this.sel)
   const car=this.drive(this.sel),off=car&&!this.powered(this.sel)
   let controls=''
   if(car&&!car.ready){
     controls='<span role="status" style="display:block;width:max-content;max-width:min(25em,82vw);padding:.48em .74em;font-size:.91em;line-height:1.45">'+esc(car.reason||'请先在自由创作中完成小车装配')+'</span>'
   }else if(car?.radio){
     controls=btn('power','',off?'通电':'断电',off?'ignite':'')+btn('pilot','drive','遥控驾驶','ignite')
   }else if(type){
     if(car)controls+=btn('power','',off?'通电':'断电',off?'ignite':'',off?'打开电源':'关闭电源')
     const reversed=car?.direction===-1
     if(reversed){
       const state=this.motor<0?'正在倒车':this.motor>0?'正在前进':'正转会倒车'
       controls+='<span role="status" style="position:absolute;bottom:calc(100% + .45em);left:50%;transform:translateX(-50%);border-radius:2em;white-space:nowrap;background:#2c564be8;color:white;font-size:.88em;padding:.45em .85em">马达反接 · '+state+'</span>'
     }
     controls+=btn('drive',this.motor?'pause':reversed?'':'drive',this.motor?'停止':reversed?'正转':type==='gear'?'启动':'前进',off?'':'ignite','',!!off)
     controls+=btn('backdrive','',reversed||type==='gear'?'反转':'后退','','',!!off)
     if(type!=='gear')controls+=btn('left','','左转')+btn('right','','右转')
   }
   $('rudder').innerHTML=controls?'<div class="engines">'+controls+'</div>':''
   $('xdock').innerHTML=this.history.controls()+'<i></i>'+btn('left','rotate','','rev','向左转',!h)+btn('right','rotate','','','向右转',!h)+btn('smaller','minus','','','缩小物件',!h)+btn('larger','plus','','','放大物件',!h)+btn('duplicate','copy','','','复制物件',!h)+btn('delete','trash','','','收起物件',!h)+'<i></i>'+btn('fit','view','','','还原视角')
   this.dirty=true
 }
 rebuild(){
   this.items.clear()
   for(let o of this.objects){
    let node=G(),art=cached(o,this.theme,this.album)
    node.userData.key=o.id;node.add(art)
    let type=this.motorType(o)
    if(type==='car'){
      switchCar(node,this.powered(o))
      if(this.drive(o).ready)spinCar(node,o.travel||0,o.frontTravel)
    }else if(type==='gear')turnFittings(node,o.travel||0)
    else if(type)actuate(node,type,o.travel||0,0)
    const size=new T.Box3().setFromObject(art,true).getSize(new T.Vector3())
    node.userData.size=[size.x,size.y,size.z]
    if(!rug(o)){
       let ao=shadow(size.x*1.43,size.z*1.34,.35)
       ao.rotation.x=-Math.PI/2;ao.position.y=.009;ao.raycast=()=>{};node.add(ao)
    }
    this.items.add(node)
   }
   this.sync()
 }
 sync(){
   this.items.children.forEach((node,i)=>{
    let o=this.objects[i],y=rug(o)?.004:.048
    const surface=o.on&&this.objects.find(t=>t.id===o.on)
    if(surface)y+=.685*surface.s
    node.position.set(o.x,y,o.z);node.rotation.y=o.r;node.scale.set(o.s,rug(o)?Math.min(1,o.s):o.s,o.s)
   })
   this.indicator();this.dirty=true
 }
 indicator(){
   let n=this.active;this.ring.visible=!!n&&!this.pilot.active
   if(n){
    const [w,h,d]=n.userData.size,s=this.sel.s
    this.ring.position.copy(n.position);this.ring.position.y+=rug(this.sel)?.061:.025
    this.ring.scale.set(w*s*.62+.133,d*s*.61+.16,1);this.ring.rotation.set(-Math.PI/2,0,this.sel.r,'YXZ')
   }
 }
 render(){renderer.render(this.scene,this.cam);this.dirty=false}
 tick(){
   if(this.pilot.active){
     this.pilot.tick()
     if(this.dirty){
       if(this.pilot.active)this.pilot.showHeading()
       this.render()
     }
     return
   }
   if(this.motor&&this.sel){
     const now=performance.now(),dt=clamp((now-this.lastTime)/1000,0,.08),o=this.sel,type=this.motorType(o)
     this.lastTime=now
     if(type==='car'&&!this.powered(o)){
       this.stopMotor()
     }else if(type==='gear'){
       o.travel=(o.travel||0)+this.motor*2.35*dt
       turnFittings(this.active,o.travel);this.dirty=true
     }else if(dt>0){
       const speed=type==='car'?this.drive(o).speed*o.s*this.active.children[0].scale.x:1.12
       const d=this.motor*dt*speed
       if(!this.moveSafe(o,o.x+Math.sin(o.r)*d,o.z+Math.cos(o.r)*d)){
         this.stopMotor();this.ctx.toast((d<0?'后面':'前面')+'有障碍，转个方向吧')
       }
     }
   }
   if(this.dirty)this.render()
 }
 add(kind,idx,power){
   const o={id:1+Math.max(0,...this.objects.map(o=>o.id)),kind,idx,x:0,z:1.07,s:1,r:0}
   if(this.demo&&kind==='a'&&idx===this.ctx.album.length)o.transient=true
   if(this.motorType(o)>=8){o.s=.68;o.r=-1.23}
   if(this.drive(o)?.ready){
     o.s=.58;o.r=-Math.PI/2
     if(this.drive(o).radio)o.s=.43
     if(power!==undefined)o.power=power
   }
   const spots=rug(o)?[[0,.52]]:[[.02,1.92],[-1.36,1.98],[1.7,1.79],[-.14,-1.01],[3.39,1.84],[-3.33,1.79],[-1.61,-.67],[1.8,-.58],[3.72,-.69],[-3.46,-.84]]
   const world=this.motion()
   // Aim a new homemade car across the free strip at the front of the room.
   if(this.drive(o)?.ready){
     const {clear}=world.space(o)
     const dir=this.drive(o).direction===-1&&!this.drive(o).radio?-1:1
     const lane=[[3.86,2.54],[3.66,2.33],[2.8,2.53],[1.92,2.53],[1.3,2.48]]
       .map(([x,z])=>[x*dir,z])
       .find(([x,z])=>clear(x,z)&&clear(x-.4*dir,z)&&clear(x-.8*dir,z))
     if(lane)spots.splice(0,spots.length,lane)
   }
   if(!world.place(o,spots))return this.ctx.toast('房间已满，先收起几件再试吧')
   this.history.put(this.objects)
   if(rug(o))this.objects=this.objects.filter(t=>!rug(t))
   this.seat=o.id;this.objects.push(o)
   this.rebuild();this.save();this.dock();play('snap')
   this.ctx.toast('已摆放「'+this.title(o)+'」')
 }
 action(k,n){
   if(this.pilot.active)return this.pilot.action(k,n)
   if(k==='pilot')return this.pilot.open()
   const prior=this.motor
   if(!['left','right'].includes(k))this.stopMotor()
   if(k==='power'){
     const car=this.drive(this.sel)
     if(!car?.ready)return
     this.history.put(this.objects)
     this.sel.power=!this.powered(this.sel)
     switchCar(this.active,this.sel.power)
     this.save();this.dock();play('snap')
     this.ctx.toast(!this.sel.power?'已关闭电源':car.direction===-1?'马达反接，点正转会倒车':'已通电，点前进试跑')
     return
   }
   if(k==='drive'||k==='backdrive'){
     if(!this.sel||!this.motorType(this.sel)||k==='drive'&&prior)return
     const car=this.drive(this.sel)
     if(car&&!this.powered(this.sel)){this.ctx.toast(car.ready?'请先接通电源':car.reason);return}
     if(this.sel.on){this.ctx.toast('先把玩具放到地面上');return}
     this.motor=(k==='drive'?1:-1)*(car?.direction===-1?-1:1);this.lastTime=performance.now()
     if(car)rollSound(true)
     this.driveStart=structuredClone(this.objects);this.dock();return
   }
   if(k==='theme')return this.switch(+n)
   if(k==='tab'){this.tab=+n;this.refresh();return}
   if(k==='add')return this.add(n[0],+n.slice(1))
   if(k==='fit'){this.viewReset();this.layout();return}
   if(k==='roomreset')return this.ctx.dialog('恢复原来的摆设？','<p class="txt">只重置当前房间，可以撤销。</p>'+btn('restore','','恢复布置','action')+btn('dismiss','','取消','minor'))
   if(k==='snapshot'){
    this.ring.visible=false
    const original=this.cam.clone()
    framing(this.cam,[13.06,9.4],{x:0,y:0,w:innerWidth,h:innerHeight},1)
    saveView(this.scene,this.cam,names[this.theme],grounds[this.theme])
    this.cam.copy(original);this.indicator();this.dirty=true;play('pop');return
   }
   if(k==='undo'||k==='redo'){
    let old=this.history.step(k,this.objects)
    if(!old)return
    this.objects=old;this.seat=null
   }else{
    const o=this.sel
    if(!o&&k!=='restore')return
    if(k==='duplicate')return this.add(o.kind,o.idx,o.power)
    const before=structuredClone(this.objects)
    if(k==='restore'){this.ctx.close();this.objects=seed(this.theme);this.arrange();this.seat=null}
    if(k==='delete'){
      this.objects=this.objects.filter(t=>t!==o);this.seat=null
      for(const t of this.objects)if(t.on===o.id)delete t.on
    }
    if(k==='left'||k==='right'||k==='larger'||k==='smaller'){
      const r=o.r+(k==='left'?-1:k==='right'?1:0)*Math.PI/8
      const s=clamp(o.s*(k==='larger'?1.14:k==='smaller'?1/1.14:1),.28,1.95)
      if(!this.turnSafe(o,r,s)){this.stopMotor();return this.ctx.toast('这里空间不够，移到空处再试吧')}
      if(this.motor)return
    }
    this.history.put(before)
   }
   this.rebuild();this.save();this.dock()
 }
 onFloor(e){return ray(e,this.cam).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())}
 down(e){
  if(this.pilot.active){
   this.drag={angle:this.angle,pitch:this.pitch,x:e.clientX,y:e.clientY};return
  }
  this.stopMotor()
  this.items.updateMatrixWorld(true)
  let hit=ray(e,this.cam).intersectObjects(this.items.children,true)[0]?.object
  while(hit&&hit.parent!==this.items)hit=hit.parent
  this.seat=hit?.userData.key
  if(hit&&e.button!==2){
   const floor=this.onFloor(e)
   this.drag={id:this.seat,dx:this.sel.x-floor.x,dz:this.sel.z-floor.z,start:this.objects.map(o=>({...o}))}
   play('tap')
  }else this.drag={angle:this.angle,pitch:this.pitch,x:e.clientX,y:e.clientY}
  this.indicator();this.dock()
 }
 move(e){
   let d=this.drag;if(!d)return
   if(!d.id){
    this.angle=clamp(d.angle+(e.clientX-d.x)*.005,-.075,1.04)
    this.pitch=clamp(d.pitch+(e.clientY-d.y)*.005,.14,1.09)
    this.orient();this.dirty=true
   }else{
    let q=this.onFloor(e)
    this.moveSafe(this.sel,q.x+d.dx,q.z+d.dz)
   }
 }
 up(e){
   const d=this.drag
   if(d?.id&&JSON.stringify(d.start)!==JSON.stringify(this.objects)){this.history.put(d.start);this.save();this.dock();play('snap')}
   this.drag=null
 }
 wheel(e){this.zoom=clamp(this.zoom*Math.exp(-e.deltaY*.001),.72,1.62);this.layout()}
   help(){return [['room','换房间','三间房保留各自的布置。点选家具或摆件，再拖动位置。'],['heart','摆入玩具','「玩具」里有图纸作品和自由创作。小摆件能放在茶几上，地毯可替换。'],['drive','遥控驾驶','自由创作中给纸车装好遥控套件，选车、通电，用方向键或双指同时按住转向和油门。空格刹车，遇阻后松开再倒车。'],['spin','调整位置','点选后用底部按钮旋转、缩放、复制或收起。拖动空白处换视角。'],['camera','保存布置','布置会在当前浏览器自动保存。拍照可导出干净的房间图片。']]}
}
