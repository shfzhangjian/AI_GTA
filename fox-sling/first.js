import * as T from 'three'
import {V,group,pole,span,ball,box,anchor,bake} from './island.js'
import {P,G,predict,step,centers,heights,launchPoint} from './physics.js'
const bump=(u,duration)=>G*duration*duration*u*(1-u)/2
export const facadeX=6.1
export function targetPoint(state,level,aim){
 let hit=false,p
 for(let t=step;t<3;t+=step){
  p=predict(aim.x,aim.y,t)
  if(p.x>2.3&&(hit=state.obstructed(p)))break
  if(p.y<.46||p.x>13)break
 }
 const start=launchPoint(aim.x,aim.y)
 let spot=V(p.x,p.y,0)
 if(hit){
  const a=hit.angle,c=Math.cos(a),s=Math.sin(a),x=hit.position.x/P,y=hit.position.y/P
  let dx=T.MathUtils.clamp((p.x-x)*c+(p.y-y)*s,-hit.w*.32,hit.w*.32)
  const dy=T.MathUtils.clamp((p.y-y)*c-(p.x-x)*s,-hit.h*.32,hit.h*.32)
  if(level===0){
   if(hit.w>hit.h)dx*=.69
   else if(hit.kind!=='imp'&&hit.kind!=='tnt')dx-=(x-centers[0])*.17
  }
  spot=V(facadeX-.91,y+dx*s+dy*c,x+dx*c-dy*s-centers[level])
 }
 return {hit,spot,start,end:p.x}
}
export function eyes(scene){
 const cam=new T.PerspectiveCamera(44,1,.024,100)
 scene.add(cam)
 const gear=group(cam),hands=[],arms=[],bands=[]
 for(const sign of [-1,1]){
  let paw=group(gear)
  ball(paw,'#ec6c14',0,-.085,.057,.113,.197,.119,2)
  ball(paw,'#ff8520',0,.019,0,.112,.125,.111,2)
  for(let j=-1;j<=1;j++){
   ball(paw,'#ffebc1',j*.055,.098-Math.abs(j)*.017,-.017,.048,.059,.075,2)
  }
  for(const [y,r,c] of [[-.121,.126,'#107a85'],[-.104,.131,'#19c9c3'],[-.062,.131,'#22e2c2'],[-.037,.125,'#ffb228']]){
   pole(paw,c,V(0,y,.03),V(0,y+.033,.03),r,r,18)
  }
  bake(paw);hands.push(paw)
  let arm=group(scene)
  pole(arm,'#9c4823',V(0,-2.56,0),V(0,.12,0),.165,.119,16)
  for(let i=-2;i<=1;i++)pole(arm,'#faac20',V(0,i*.052,0),V(0,i*.052+.051,0),.139,.135,18)
  pole(arm,'#ffcc7a',V(0,.12,0),V(0,.133,0),.102)
  bake(arm);arms.push(arm)
  bands.push(pole(scene,'#4a2932',anchor,anchor,.035))
 }
 const mark=document.getElementById('sight'),power=document.getElementById('power'),flash=document.getElementById('flash')
 const ray=new T.Raycaster()
 // Use the camera and the exact triangle meshes displayed in the last frame.
 // Resolve a hit once in body-local space, so it survives a camera switch.
 function pick(state,px,py){
  ray.setFromCamera({x:px*2-1,y:1-py*2},cam)
  let nearest=null
  for(const b of state.pieces){
   if(b===state.shot)continue
   const hit=ray.intersectObject(b.model,true)[0]
   if(!hit||nearest&&hit.distance>=nearest.distance)continue
   const local=b.model.worldToLocal(hit.point.clone()).multiply(b.model.scale)
   nearest={front:true,hit:b,local,spot:hit.point.clone(),distance:hit.distance}
  }
  return nearest
 }
 let contact=-1,lastShot=null,previous=null,hitPos=null
 function update(active,state,aim,pull,time,ratio,level){
  const shot=state.shot
  if(!active){
   gear.visible=false;for(const m of [...arms,...bands])m.visible=false
   mark.hidden=power.hidden=true;flash.style.opacity=0
   return
  }
  if(!shot||shot!==lastShot){contact=-1;lastShot=shot;previous=null}
  if(shot&&contact<0&&(state.hit||!state.pieces.has(shot)||shot.position.y/P< -2.35||shot.position.x/P>12)){
   contact=time
   hitPos=previous||V(shot.position.x/P,Math.max(.6,shot.position.y/P),0)
  }
  const delay=contact<0?Infinity:time-contact
  const flying=shot&&(contact<0||delay<.12)
  const force=aim.charge||0
  const fov=Math.max(level===0?48:44,Math.min(88,Math.atan(.36/ratio)*360/Math.PI))
  let pitch=Math.atan2(heights[level]*.48-2.42,13.22),yaw=0
  const plan=shot?.plan
  let lookAt=null
  if(flying&&plan?.front){
   const u=T.MathUtils.clamp(state.elapsed/plan.duration,0,1)
   const eye=V(anchor.x,anchor.y+.09,0)
   const distance=eye.distanceTo(plan.spot)
   const approach=u*(1-.58/distance)
   cam.position.copy(eye).lerp(plan.spot,approach)
   cam.position.y+=bump(approach,plan.duration)
   lookAt=plan.spot
   cam.fov=fov+12*Math.sin(Math.PI*u)
  }else if(flying){
   const b=shot.position
   const pos=V(b.x/P,b.y/P+.09,0)
   if(plan?.hit){
    const u=T.MathUtils.clamp((pos.x-plan.start.x)/(plan.end-plan.start.x),0,1)
    pos.x=T.MathUtils.lerp(plan.start.x,plan.spot.x-.58,u)
    pos.z=u*plan.spot.z
    yaw=Math.atan2(plan.spot.z,plan.spot.x-plan.start.x)
   }
   cam.position.copy(contact<0?pos:hitPos)
   previous=cam.position.clone()
   const v=shot.velocity
   const look=Math.atan2((plan?.hit?plan.spot.y:2.42)-cam.position.y,Math.max(1.45,5.4-cam.position.x))
   pitch=T.MathUtils.clamp(look*.75+Math.atan2(v.y,Math.max(.01,v.x))*.2,-.71,.33)
   cam.fov=fov+16*Math.min(1,state.elapsed*4)
  }else{
   // Keep the sight and building stationary while pulling the sling.
   cam.position.set(anchor.x,anchor.y+.09,0)
   cam.fov=fov
  }
  cam.aspect=ratio
  cam.lookAt(lookAt||cam.position.clone().add(V(Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch),Math.cos(pitch)*Math.sin(yaw))))
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  flash.style.opacity=delay<.3?Math.max(0,.88-delay*3):0
  gear.visible=true
  const half=Math.tan(cam.fov*Math.PI/360)
  for(let i=0;i<2;i++){
   const s=i*2-1,hand=hands[i]
   const position=flying?.74:.64-force*.16
   hand.position.set(s*position*half*ratio*.61,-half*(ratio<.8?.515:.615)+.009*Math.sin(3*time+i),-.61)
   hand.scale.setScalar(Math.min(1,.64*half*2.5)*Math.min(1,ratio**.6))
   hand.rotation.z=s*(flying?-.85:-.48)
   hand.rotation.x=-.27
   const arm=arms[i],band=bands[i]
   arm.visible=band.visible=!flying
   const depth=1.27+Math.max(0,1-ratio)*1.17
   arm.position.set(anchor.x+depth+.54*force,anchor.y-.084+.27*force,s*depth*half*ratio*(ratio<.8?1.06:.87)+s*force*.12)
   arm.rotation.x=s*.1
   const world=cam.localToWorld(hand.position.clone())
   span(band,arm.position,world)
  }
  mark.hidden=!!shot||!!state.result
  power.hidden=!pull
  power.firstElementChild.style.transform='scaleX('+force+')'
  if(!shot){
   mark.style.left=(aim.px??.5)*100+'%'
   mark.style.top=(aim.py??.5)*100+'%'
   mark.classList.toggle('lock',!!aim.plan)
   mark.classList.toggle('empty',pull&&!aim.plan)
  }
 }
 return {cam,update,pick,inFlight:()=>!arms[0].visible}
}
