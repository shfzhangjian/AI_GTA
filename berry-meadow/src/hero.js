import * as T from 'three'
import {makeWalkMap} from './walkmap.mjs'
import {theme,free,plots,pets,river,width} from './layout.mjs'
import {S,save} from './store.js'

const clamp=T.MathUtils.clamp
const directions={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}
const mat=new T.MeshBasicMaterial({color:0xffeb94,depthTest:false,transparent:true,opacity:.88})
const haloGeo=new T.RingGeometry(.249,.325,40).rotateX(-Math.PI/2)
export function makeHero({scene,toy,shadow,fixed,events,follow,project,yaw,positions}){
 const ctl=new AbortController(),signal=ctl.signal
 const group=new T.Group(),model=new T.Group(),shadowBlob=shadow(0,0,1.31,1.08)
 const marker=new T.Mesh(haloGeo,mat)
 marker.renderOrder=10;marker.visible=false
 group.add(model);scene.add(group,shadowBlob,marker)
 model.scale.setScalar(1.05)
 // Origin is the sole of the boot. Child pivots are the Blender joints.
 function part(name,x,y,z){
  const pivot=new T.Group(),mesh=toy('farmer'+name)
  pivot.position.set(x,y,z);mesh.position.set(-x,-y,-z)
  mesh.castShadow=false
  pivot.add(mesh);model.add(pivot)
  return pivot
 }
 const head=part('Head',0,1,0),body=part('Body',0,.573,0)
 const limbs=[1,-1].map(sign=>({
  sign,arm:part('Arm'+(sign===1?'L':'R'),sign*.246,.881,0),
  leg:part('Leg'+(sign===1?'L':'R'),sign*.144,.462,0)
 }))
 const spawn=free?theme.freeSpawn:theme.spawn
 let [x,z,face=.093]=S.position||spawn,angle=face,h=0,walking=false,stride=0,amount=0
 let route=[],held=new Set(),stickX=0,stickY=0,id=null,pad,nub,changing=false
 let map,active=true,savedAt=0,cue='',idle=0,gesture=0,stuck=0
 const enabled=()=>!events.blocked()&&!document.hidden
 function remember(force=false){
  const now=performance.now()
  if(!changing||(!force&&now-savedAt<450))return
  savedAt=now;S.position=[x,z,face];save();changing=false
 }
 function releasePad(){
  id=null;stickX=stickY=0
  if(nub)nub.style.transform=''
  pad?.classList.remove('held')
 }
 function stop(){
  held.clear();releasePad();route=[];marker.visible=false;stuck=0
  if(walking){face=angle;walking=false}
  remember(true)
 }
 function rebuild(){
  stop()
  map=makeWalkMap(fixed,S.furniture)
  const oldX=x,oldZ=z
  ;[x,z]=map.nearest(x,z)
  if(Math.hypot(oldX-x,oldZ-z)>.01){changing=true;remember(true)}
  h=map.height(x,z);group.position.set(x,h,z)
 }
 function go(tx,tz){
  if(!enabled())return
  stop();route=map.route(x,z,tx,tz)
  if(route.length){
   const [u,v]=route[route.length-1]
   marker.position.set(u,map.height(u,v)+.066,v)
   marker.visible=true
  }
 }
 function nearestAction(){
  let best=1.48,hit
  function option(type,index,u,v,d=0){
   const range=Math.hypot(x-u,z-v)-d
   if(range<best){best=range;hit={type,index,x:u,z:v}}
  }
  plots.forEach(([a,b],i)=>option('plot',i,a,b))
  positions.forEach(([a,b],i)=>{if(!pets[i][5])option('pet',i,a,b,.096)})
  const bank=river(z)+(Math.sign(x-river(z))||1)*width(z)
  if(Math.abs(x-bank)<1.51)option('water',0,bank,z,.2)
  S.furniture.forEach(([k,a,b],i)=>{if(k==='well'||k==='mail')option('decor',i,a,b,.21)})
  return hit
 }
 function act(){
  if(!enabled())return
  const target=nearestAction()
  if(!target)return
  stop();gesture=.42;face=Math.atan2(target.x-x,target.z-z)
  const [clientX,clientY]=project(target.x,1,target.z)
  events.tap({...target,clientX,clientY})
 }
 function onKey(e){
  if(!enabled()||e.metaKey||e.altKey||e.ctrlKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return
  if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)act();return}
  if(e.code==='Escape'){stop();return}
  if(!directions[e.code]&&!['ShiftLeft','ShiftRight'].includes(e.code))return
  if(directions[e.code]){e.preventDefault();route=[];marker.visible=false}
  held.add(e.code)
 }
 window.addEventListener('keydown',onKey,{signal})
 window.addEventListener('keyup',e=>held.delete(e.code),{signal})
 window.addEventListener('blur',stop,{signal})
 document.addEventListener('visibilitychange',stop,{signal})
 window.addEventListener('pagehide',stop,{signal})
 function mount(){
  pad=document.getElementById('pad');nub=pad.querySelector('i')
  function steer(e){
   if(id!==e.pointerId)return
   const rect=pad.getBoundingClientRect(),r=rect.width*.332
   const u=e.clientX-rect.left-rect.width*.5,v=e.clientY-rect.top-rect.height*.5
   const d=Math.hypot(u,v),ratio=clamp((d/r-.115)/.789,0,1)/(d||1)
   stickX=u*ratio;stickY=v*ratio
   nub.style.transform='translate('+stickX*r*.827+'px,'+stickY*r*.827+'px)'
  }
  pad.addEventListener('pointerdown',e=>{
   if(!enabled()||id!==null)return
   e.preventDefault();route=[];marker.visible=false
   pad.setPointerCapture(e.pointerId);pad.classList.add('held');id=e.pointerId;steer(e)
  },{signal})
  pad.addEventListener('pointermove',steer,{signal})
  for(const k of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(k,e=>{if(id===e.pointerId)releasePad()},{signal})
  if(S.position)follow(x,z,1,true)
 }
 function update(dt,time){
  const can=enabled()
  if(!can&&active)stop()
  group.visible=shadowBlob.visible=!events.building()
  active=can
  let dx=stickX,dy=stickY
  for(const code of held){
   const d=directions[code]
   if(d){dx+=d[0];dy+=d[1]}
  }
  const speed=held.has('ShiftLeft')||held.has('ShiftRight')?5.1:3.38
  const mag=Math.hypot(dx,dy),oldX=x,oldZ=z
  if(can&&(mag||route.length)){
   if(mag){
    const step=speed*dt/Math.max(1,mag)
    const u=dx*Math.cos(yaw)+dy*Math.sin(yaw),v=dy*Math.cos(yaw)-dx*Math.sin(yaw)
    face=Math.atan2(u,v)
    ;[x,z]=map.step(x,z,u*step,v*step)
   }else{
    const [a,b]=route[0],dist=Math.hypot(a-x,b-z)
    const s=Math.min(speed*dt/(dist||1),1)
    face=Math.atan2(a-x,b-z)
    ;[x,z]=map.step(x,z,(a-x)*s,(b-z)*s)
    if(Math.hypot(a-x,b-z)<.043)route.shift()
    if(Math.hypot(x-oldX,z-oldZ)<.0001)stuck+=dt
    else stuck=0
    if(stuck>.22)stop()
   }
   follow(x,z,dt)
  }
  const dist=Math.hypot(x-oldX,z-oldZ)
  if(dist>.0001){
   changing=true;walking=true;idle=0;gesture=0
   stride+=dist*4.635
   remember()
  }else if(walking){remember(true);walking=false}
  idle+=dt;gesture=Math.max(0,gesture-dt)
  amount=T.MathUtils.damp(amount,Math.min(1.19,dist/Math.max(dt,.001)/3.38),19,dt)
  angle+=Math.atan2(Math.sin(face-angle),Math.cos(face-angle))*(1-Math.exp(-19*dt))
  const ground=map.height(x,z)
  h=T.MathUtils.damp(h,ground,30,dt)
  group.position.set(x,h,z);group.rotation.y=angle
  const bounce=Math.abs(Math.sin(stride))*.065*amount
  const use=Math.sin(gesture/.42*Math.PI)
  model.position.y=bounce+.006
  model.rotation.x=amount*.098+.195*use
  body.rotation.y=.121*Math.sin(stride)*amount
  head.rotation.y=-.07*Math.sin(stride)*amount+.089*Math.sin(time*1.42)*(1-amount)
  head.rotation.z=.032*Math.cos(stride)*amount+.026*Math.sin(time*1.54)
  head.rotation.x=-.094+.032*Math.sin(stride*2)*amount+.113*use
  head.position.y=1+.013*Math.sin(time*3.041)
  for(const {sign,arm,leg} of limbs){
   const gait=Math.sin(stride)*amount*sign
   leg.rotation.x=.757*gait
   leg.position.y=.462+.086*Math.max(0,-Math.cos(stride)*sign)*amount
   arm.rotation.x=-.735*gait-1.017*use
   arm.rotation.z=sign*(.068+.035*Math.sin(time*3.07))
  }
  shadowBlob.position.set(x,ground+.044,z)
  marker.visible=route.length>0;marker.scale.setScalar(1+Math.sin(time*8)*.155)
  if(pad){
   const target=can&&!!S.position&&!events.guest()?nearestAction():null
   const value=target?(target.type==='plot'?'照料':target.type==='pet'?'摸摸':target.type==='water'?'钓鱼':S.furniture[target.index][0]==='well'?'打水':'订单'):''
   if(cue!==value){
    cue=value;let button=document.getElementById('nearby')
    button.hidden=!value;button.lastChild.textContent=value
   }
  }
 }
 rebuild()
 return {map:()=>map,origin:group.position,mount,update,stop,go,act,rebuild,dispose(){stop();ctl.abort()},pose(){return [x,z,angle]},pos(){return [x,z]}}
}
