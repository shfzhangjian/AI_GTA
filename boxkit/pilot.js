import {Vector3} from 'three'
import {btn,$,clamp,portrait,framing} from './studioUI.js'
import {limit,rigDimensions,stub} from './steering.js'
import {spinCar,switchCar} from './powertrain.js'
import {steerModel} from './rcModel.js'
import {play,rollSound} from './audio.js'

const keys={KeyW:'go',KeyS:'reverse',KeyA:'left',KeyD:'right',ArrowUp:'go',ArrowDown:'reverse',ArrowLeft:'left',ArrowRight:'right'}
const step=(a,b,t)=>a+clamp(b-a,-t,t)
const keycap=(k,arrow,label)=>'<button data-radio="'+k+'" aria-label="'+label+'" aria-pressed="false"><b>'+arrow+'</b><em>'+label+'</em></button>'
export class Pilot{
 constructor(room){
   this.room=room;this.active=false
   this.held=new Map()
   const api=room.ctx
   const release=e=>{if(this.active)this.release(e.pointerId)}
   document.addEventListener('pointerup',release,true)
   document.addEventListener('pointercancel',release,true)
   document.addEventListener('keydown',e=>{
     if(!this.active||api.mode!==2||e.ctrlKey||e.metaKey||e.altKey)return
     if(e.code==='Escape'){
       e.preventDefault();e.stopImmediatePropagation()
       if($('veil').children.length)api.close()
       else this.exit()
       return
     }
     if($('veil').children.length)return
     if(e.code==='Space'){e.preventDefault();this.stop();return}
     if(keys[e.code]){
       e.preventDefault()
       if(!e.repeat)this.press(e.code,keys[e.code])
     }
   },true)
   document.addEventListener('keyup',e=>{if(this.active)this.release(e.code)},true)
   window.addEventListener('blur',()=>this.stop())
   document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stop()})
 }
 open(){
   const r=this.room,o=r.sel,d=r.drive(o)
   if(!d?.radio||!d.ready)return r.ctx.toast('请装好转向套件并接通两个通道')
   if(o.on)return r.ctx.toast('请先把小车放到地上')
   r.stopMotor()
   this.active=true;this.last=performance.now();this.angle=0;this.moving=false
   this.follow=false
   this.before=null;this.block=0
   this.prev={pitch:r.pitch,angle:r.angle,zoom:r.zoom}
   r.pitch=.95;r.angle=.032;r.zoom=1
   this.chassis=rigDimensions(d.p)
   this.world=r.motion()
   this.cached=r.active
   const art=r.active.children[0],origin=art.children[0].position
   this.k=o.s*art.scale.x
   this.wheelbase=this.k*this.chassis.span*Math.cos(d.slope)
   this.px=(origin.x-this.chassis.z)*this.k
   this.pz=(origin.z+this.chassis.rear*Math.cos(d.slope)+this.chassis.y*Math.sin(d.slope))*this.k
   this.maxSpeed=clamp(d.speed*this.k*2.35,.82,2.15)
   this.nose=Math.max(this.cached.userData.size[2]*o.s/2,this.pz+this.wheelbase+this.chassis.radius*this.k)
   this.heading=document.createElement('div')
   this.heading.id='rcHeading'
   this.heading.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 28"><path d="M14 3 25 23 14 18 3 23Z" fill="currentColor" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg>'
   r.ctx.ui.append(this.heading)
   $('xleft').firstElementChild.insertAdjacentHTML('beforeend',btn('follow','view','跟车'))
   this.lens=$('xleft').querySelector('[data-x=follow]')
   const bar=document.createElement('div')
   bar.id='pilot';bar.setAttribute('role','group');bar.setAttribute('aria-label','双通道遥控器')
   r.ctx.ui.dataset.pilot='1';r.ctx.ui.append(bar)
   bar.innerHTML='<div class="pad steer">'+keycap('left','◀','左转')+keycap('right','▶','右转')+'</div><div class="display"><output></output><div>'+btn('radioPower','','电源')+btn('brake','','刹车','brake')+btn('park','',r.demo?'返回':'下车')+'</div></div><div class="pad gas">'+keycap('reverse','▼','后退')+keycap('go','▲','前进')+'</div>'
   bar.oncontextmenu=e=>e.preventDefault()
   bar.onpointerdown=e=>{
     const b=e.target.closest('[data-radio]')
     if(!b||b.disabled||e.button!==0)return
     e.preventDefault();b.setPointerCapture(e.pointerId);this.press(e.pointerId,b.dataset.radio)
   }
   bar.addEventListener('lostpointercapture',e=>this.release(e.pointerId))
   this.screen=bar.querySelector('output');this.keys=Array.from(bar.querySelectorAll('[data-radio]'))
   this.brake=bar.querySelector('[data-x=brake]')
   this.brake.onpointerdown=()=>this.stop()
   r.ring.visible=false
   this.status();r.layout()
   r.ctx.toast(portrait()?'双手按住转向和油门，松手即停':'方向键或 WASD 驾驶 · 空格刹车 · Esc 返回')
 }
 layout(){
   const r=this.room,w=innerWidth,h=innerHeight
   const top=$('xleft').getBoundingClientRect().bottom+5,low=$('pilot').getBoundingClientRect().top-8
   const area={x:w*.014,y:top,w:w*.972,h:Math.max(120,low-top)}
   const scale=Math.max(1,r.sel.s/.43)
   r.density=framing(r.cam,this.follow?[4.65*scale,3.24*scale]:[11.34,8.37],area,r.zoom)
   r.orient();r.dirty=true
 }
 target(){
   const o=this.room.sel
   return new Vector3(clamp(o.x,-3.74,3.74),.32,clamp(o.z,-1.45,2.18))
 }
 showHeading(){
   const r=this.room,o=r.sel,s=Math.sin(o.r),c=Math.cos(o.r)
   const center=new Vector3(o.x+c*this.px+s*this.nose,.24,o.z-s*this.px+c*this.nose)
   const dir=center.clone().add(new Vector3(s,0,c)).project(r.cam)
   const a=center.project(r.cam)
   const angle=Math.atan2((dir.x-a.x)*innerWidth,(dir.y-a.y)*innerHeight)
   this.heading.style.transform='translate(-50%,-50%) translate('+(1+a.x)*innerWidth/2+'px,'+(1-a.y)*innerHeight/2+'px) rotate('+angle+'rad) translateY(-.95em)'
   this.heading.classList.toggle('blocked',!!this.block)
 }
 status(){
   if(!this.active)return
   const r=this.room,power=r.powered(r.sel)
   const pressed=[...this.held.values()]
   for(const b of this.keys){
     b.disabled=!power
     const on=pressed.includes(b.dataset.radio)
     b.classList.toggle('pressed',on);b.setAttribute('aria-pressed',String(on))
   }
   $('pilot').querySelector('[data-x=radioPower]').textContent=power?'断电':'通电'
   this.readout()
 }
 readout(){
   const r=this.room,powered=r.powered(r.sel),a=this.angle
   const state=!powered?'电源已断开':this.block?'有障碍 · 已刹车':
     (this.moving?(this.moving>0?'前进':'后退'):'待命')+'  ·  '+(Math.abs(a)<.03?'直行':(a>0?'左':'右')+Math.round(Math.abs(a)*limit*180/Math.PI)+'°')
   if(this.screen.textContent!==state)this.screen.textContent=state
   this.screen.classList.toggle('blocked',!!this.block)
 }
 press(id,command){
   if(!this.room.powered(this.room.sel))return
   if(command==='go'||command==='reverse')this.block=0
   this.held.set(id,command)
   this.status()
 }
 release(id){
   if(!this.held.delete(id))return
   if(!this.axis('go','reverse'))this.halt()
   this.status()
 }
 axis(pos,neg){
   const values=[...this.held.values()]
   return Number(values.includes(pos))-Number(values.includes(neg))
 }
 halt(){
   if(this.moving)rollSound(false)
   this.moving=0
   if(this.before){
     if(!this.room.demo)this.room.history.put(this.before)
     this.before=null;this.room.save()
   }
 }
 stop(){
   if(!this.active)return
   this.held.clear();this.block=0;this.halt();this.angle=0
   steerModel(this.cached,0);this.room.dirty=true
   this.status()
 }
 exit(leaving=false){
   if(!this.active)return
   this.stop()
   this.active=false;this.cached=null;this.world=null;this.keys=[]
   const r=this.room
   Object.assign(r,this.prev)
   $('pilot')?.remove();this.heading.remove();this.lens.remove();delete r.ctx.ui.dataset.pilot
   if(leaving)return
   if(r.demo){
     r.ctx.enter(1)
     const w=r.ctx.current
     w.tool=8;w.car.rig.open();w.car.rig.remote.open();return
   }
   r.indicator();r.refresh()
 }
 action(k,n){
   const r=this.room
   if(k==='park')this.exit()
   else if(k==='follow'){
     this.follow=!this.follow
     this.lens.lastChild.textContent=this.follow?'全景':'跟车'
     this.lens.classList.toggle('active',this.follow)
     r.zoom=1;this.layout()
   }else if(k==='radioPower'){
     this.stop();r.sel.power=!r.powered(r.sel)
     switchCar(r.active,r.sel.power);this.status();r.save();r.dirty=true;play('snap')
   }else if(k==='theme'){
     const drive=r.demo
     if(drive){
       this.exit(true)
       r.switch(+n);r.add('a',r.ctx.album.length,true)
       if(r.sel)this.open()
     }else{this.exit();r.switch(+n)}
   }else this.stop()
 }
 tick(){
   const r=this.room,o=r.sel,now=performance.now()
   if(!o||r.active!==this.cached){this.exit();return}
   const dt=clamp((now-this.last)/1000,0,.075)
   this.last=now
   if($('veil').children.length||document.hidden||!r.powered(o)){
     if(this.held.size||this.moving||this.angle)this.stop()
     return
   }
   const steering=step(this.angle,this.axis('left','right'),dt*4.8)
   if(steering!==this.angle){
     this.angle=steering;steerModel(this.cached,this.angle);r.dirty=true
   }
   const gas=this.axis('go','reverse')
   if(!gas||this.block){this.halt();this.readout();return}
   const delta=gas*dt*this.maxSpeed
   if(!delta)return
   const curvature=Math.tan(this.angle*limit)/this.wheelbase
   const old=this.before||structuredClone(r.objects)
   const moved=this.world.drive(o,delta,curvature,this.px,this.pz)
   if(moved){
     if(!this.moving)rollSound(true)
     this.moving=gas;this.before=old
     const length=moved/this.k
     o.frontTravel??={1:o.travel||0,'-1':o.travel||0}
     for(const side of [1,-1]){
       const dx=side*(this.chassis.depth/2+this.chassis.offset+stub)*this.k
       o.frontTravel[side]+=length*Math.hypot(1+curvature*dx,curvature*this.wheelbase)
     }
     o.travel=(o.travel||0)+length
     spinCar(this.cached,o.travel,o.frontTravel);r.sync()
     if(this.follow)r.orient()
   }
   if(Math.abs(moved-delta)>1e-6){
     this.block=gas;this.halt();r.dirty=true;play('pop')
   }
   this.readout()
 }
}
