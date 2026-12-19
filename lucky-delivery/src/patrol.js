import * as T from 'three'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const street=x=>clamp(Math.round(x/46)*46,-92,92)
export const perimeter=12
function project(p){
 const sx=street(p.x),sz=street(p.z)
 return Math.abs(sx-p.x)<=Math.abs(sz-p.z)?{x:sx,z:p.z,along:'z'}:{x:p.x,z:sz,along:'x'}
}
export function dispatch(p,kind){
 const a=project(p),k=a.along,sign=a[k]>0?-1:1
 a[k]+=sign*52
 return {x:a.x,z:a.z,yaw:k==='x'?-sign*Math.PI/2:sign>0?Math.PI:0,
  site:{x:p.x,z:p.z},kind,chasing:false,age:0,run:0,writing:0,tone:0,route:[],replan:0}
}
export const amount=c=>(c.kind==='walker'?35:20)+(c.chasing?50:0)
export const reason=c=>c.chasing?'撞到行人后逃离现场':c.kind==='walker'?'行人碰撞':'车辆碰撞'
// Follow street centre lines. Replan only when the next junction is reached or the rider turns.
function path(c,p){
 const a=project(c),b=project(p),s=a.along,k=s==='z'?'x':'z'
 const out=[a]
 if(s!==b.along)out.push({[s]:b[s],[k]:a[k]})
 else if(a[k]!==b[k]){
  let via=street(a[s]),best=Infinity
  for(let i=-92;i<=92;i+=46){
   const length=Math.abs(i-a[s])*1.02+Math.abs(i-b[s])
   if(length<best){best=length;via=i}
  }
  out.push({[s]:via,[k]:a[k]},{[s]:via,[k]:b[k]})
 }
 out.push(b,{x:p.x,z:p.z})
 return out.filter(q=>gap(q,c)>.02)
}
export function advance(c,p,dt,wall){
 c.age+=dt
 if(c.writing){
  c.writing+=dt
  return c.writing>=3.3?'issued':'writing'
 }
 if(c.kind==='walker'&&!c.chasing&&gap(c.site,p)>perimeter){
  c.chasing=true;c.run=0;c.tone=0
  return 'pursuit'
 }
 if(c.chasing)c.run+=dt
 c.replan-=dt
 if(c.replan<=0||!c.route.length){c.route=path(c,p);c.replan=.16}
 const d=gap(c,p)
 const near=d<9.6&&!wall((c.x+p.x)/2,(c.z+p.z)/2,.3)
 if(near&&d<=4.7){
  c.writing=.001;p.v=p.turn=p.bump=0
  return 'arrived'
 }
 let next=near?p:c.route[0]||p
 const len=gap(c,next),speed=c.chasing?Math.min(33,20+c.run*2.6):Math.min(26,11+Math.max(0,c.age-5)*2)
 const step=Math.min(len,dt*speed)
 if(step>0){
  const angle=Math.atan2(next.x-c.x,next.z-c.z)
  c.yaw+=Math.atan2(Math.sin(angle-c.yaw),Math.cos(angle-c.yaw))*Math.min(1,dt*12)
  c.x+=(next.x-c.x)*step/len;c.z+=(next.z-c.z)*step/len
  if(step===len)c.route.shift()
 }
 return 'drive'
}

export function patrolModels(scene,prop,round,tube,texture,plane,wall){
 const group=parent=>{const g=new T.Group();parent.add(g);return g}
 const root=group(scene),car=group(root),cop=group(root),cam=new T.PerspectiveCamera(44,1,.06,170)
 const white=0xf7fbff,navy=0x16233b,blue=0x1251b3,gold=0xffcd24,skin=0xffbc8a
 const ball=(g,c,x,y,z,w,h=w,d=w)=>prop(g,c,x,y,z,w,h,d,round)
 const disc=(g,c,x,y,z,w,h,d)=>prop(g,c,x,y,z,w,h,d,tube)
 disc(car,0x42455a,0,.062,0,2.66,.012,4.99)
 prop(car,white,0,.71,0,2.03,.842,4.25)
 prop(car,navy,0,1.36,-.13,1.813,.71,2.32)
 prop(car,white,0,1.77,-.13,1.868,.132,2.42)
 prop(car,navy,0,.71,2.14,1.21,.25,.064)
 prop(car,blue,0,.78,-2.134,1.98,.42,.04)
 prop(car,navy,0,1.89,0,1.57,.11,.36)
 const lamps=[]
 for(const side of [-1,1]){
  prop(car,blue,side*1.019,.76,0,.041,.605,4.15)
  plane(car,texture('警 察','#124793','#ffffff',350,112),side*1.05,.754,0,1.74,.52,side*Math.PI/2)
  prop(car,white,side*.909,1.395,-.26,.043,.72,.14)
  prop(car,0xffef95,side*.804,.81,2.14,.37,.228,.071)
  prop(car,0xff3127,side*.794,.828,-2.17,.388,.17,.06)
  for(const z of [-1.33,1.33]){
   disc(car,0x1c2030,side*.962,.442,z,.86,.31,.86).rotation.z=Math.PI/2
   disc(car,0x8593af,side*1.125,.442,z,.477,.035,.477).rotation.z=Math.PI/2
  }
  const color=side<0?0xff2028:0x0062ff
  const light=prop(car,color,.389*side,2.037,0,.74,.235,.348)
  light.material.emissive.setHex(color);lamps.push(light)
 }
 plane(car,texture('交 警','#19397a','#ffffff',288,88),0,.78,-2.17,1.05,.335,Math.PI)
 const badge=plane(car,texture('交 警','#173f94','#ffffff',320,90),0,1.14,1.596,1.36,.39,0)
 badge.rotation.x=-Math.PI/2
 const ring=new T.Mesh(new T.RingGeometry(11.82,12,80),new T.MeshBasicMaterial({color:0xffaf35,side:T.DoubleSide,transparent:true,opacity:.87}))
 ring.rotation.x=-Math.PI/2;root.add(ring)
 const legs=[]
 disc(cop,0x43475b,0,.062,0,1.11,.02,.84)
 ball(cop,0x5aace9,0,1.072,0,.807,.86,.546)
 disc(cop,navy,0,.859,0,.77,.119,.52)
 prop(cop,gold,0,.86,.269,.13,.09,.03)
 prop(cop,navy,0,1.233,.279,.078,.303,.034)
 prop(cop,gold,-.162,1.251,.257,.121,.075,.04)
 ball(cop,skin,0,1.75,0,.841,.753,.775)
 disc(cop,navy,0,2.043,0,.932,.189,.92)
 disc(cop,navy,0,1.964,.316,.773,.061,.612)
 ball(cop,gold,0,2.066,.468,.133,.14,.04)
 for(const s of [-1,1]){
  ball(cop,navy,s*.166,1.775,.349,.069,.095,.045)
  const leg=group(cop);leg.position.set(.174*s,.891,0);legs.push(leg)
  disc(leg,navy,0,-.369,0,.257,.75,.252)
  ball(leg,navy,0,-.739,.071,.28,.22,.46)
  ball(cop,0x5aace9,s*.37,1.184,.091,.244,.473,.333)
 }
 ball(cop,0x9c3b27,0,1.618,.344,.126,.034,.061)
 const note=group(cop)
 prop(note,0x4b372b,0,0,0,.537,.055,.391)
 prop(note,white,0,.04,0,.464,.023,.35)
 for(let k=-1;k<=1;k++)prop(note,navy,0,.056,k*.074,.31,.012,.012)
 ball(note,skin,-.277,0,0,.212)
 const pen=group(cop);ball(pen,skin,0,0,0,.2)
 disc(pen,navy,-.04,.028,0,.035,.32,.035).rotation.z=-.43
 const arm=disc(cop,0x5aace9,0,0,0,.158,1,.158)
 const up=new T.Vector3(0,1,0)
 return function draw(p,t,aspect,enabled){
  const c=p.police
  root.visible=!!c&&enabled
  if(!root.visible)return
  ring.visible=!c.chasing&&!c.writing&&c.kind==='walker'
  ring.position.set(c.site.x,.105,c.site.z)
  car.position.set(c.x,.025,c.z);car.rotation.y=c.yaw
  lamps.forEach((light,i)=>light.material.emissiveIntensity=(Math.floor(t*5)%2===i)?2.5:.12)
  cop.visible=!!c.writing
  if(!c.writing)return
  const f=clamp(c.writing/1.14,0,1),walk=f*f*(3-2*f),hand=clamp((c.writing-2.37)/.5,0,1)
  const len=gap(p,c)||1,dx=(p.x-c.x)/len,dz=(p.z-c.z)/len
  const centreX=(p.x+c.x)/2,centreZ=(p.z+c.z)/2
  let side=1
  const range=aspect<1?5.3/aspect:6.3
  if(wall(centreX+dz*range,centreZ-dx*range,0))side=-1
  cop.position.set(c.x+dx*(len-1.57)*walk+side*dz*(1.29-2.12*walk),0,c.z+dz*(len-1.57)*walk-side*dx*(1.29-2.12*walk))
  cop.rotation.y=Math.atan2(p.x-cop.position.x,p.z-cop.position.z)
  legs.forEach((o,i)=>o.rotation.x=Math.sin(f*Math.PI*6+i*Math.PI)*.43*(1-f))
  note.position.set(-.077,1.134+.155*hand,.389+.333*hand);note.rotation.x=.69+hand*.61
  pen.position.set(.14+.097*Math.sin(t*15)*(1-hand),1.293+.023*Math.sin(t*24),.388)
  const elbow=new T.Vector3(.39,1.09,.126),delta=pen.position.clone().sub(elbow)
  arm.position.lerpVectors(elbow,pen.position,.5);arm.scale.y=delta.length();arm.quaternion.setFromUnitVectors(up,delta.normalize())
  cam.aspect=aspect;cam.fov=aspect<1?67:39;cam.updateProjectionMatrix()
  const lift=wall(centreX+side*dz*range,centreZ-side*dx*range,.3)?6.1:3.13
  const r=lift>5?Math.min(range,4.5):range
  cam.position.set(centreX+side*dz*r+dx*.64,lift,centreZ-side*dx*r+dz*.64)
  cam.lookAt(centreX+.38*dx,1.09,centreZ+.38*dz)
  return cam
 }
}
