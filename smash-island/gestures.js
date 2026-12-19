// A pulse has one peak. A return to rest is needed before another shot.
const cap=(v,a,b)=>Math.max(a,Math.min(v,b))
export function pulses(onSwing,gain=()=>1){
 let next=0,peak=0,start=0,rest=-1,armed=false,aim=0,lob=false
 return (t,intensity,dir=0,lift=false)=>{
  const v=intensity*gain()
  if(!Number.isFinite(v))return
  if(v<.52){
   if(rest<0)rest=t
   if(t-rest>=90&&t>=next)armed=true
  }else rest=-1
  if(!armed)return
  if(v>=1&&v>peak){
   if(!peak)start=t
   peak=v;aim=dir;lob=lift
  }
  if(peak&&(t-start>=48||v<.58)){
   const power=cap((peak-.9)/2.65,.04,1)
   onSwing({power,dir:Math.sign(aim),kind:lob?'lob':power<.23?'soft':power<.63?'flat':'heavy'})
   next=t+320;peak=0;armed=false;rest=-1
  }
 }
}
export function motionReader(send,gain,report){
 const pulse=pulses(send,gain)
 let baseline=null,first=0
 return (ev,t)=>{
  const g=ev.accelerationIncludingGravity,r=ev.rotationRate,a=ev.acceleration
  const valid=v=>v&&[v.x,v.y,v.z].some(Number.isFinite)
  if(!valid(g)&&!valid(a)&&![r?.alpha,r?.beta,r?.gamma].some(Number.isFinite))return
  const vec=v=>[v?.x||0,v?.y||0,v?.z||0]
  const gravity=vec(g)
  if(!baseline){baseline=gravity;first=t}
  const linear=valid(a)?vec(a):gravity.map((x,i)=>x-baseline[i])
  baseline=gravity.map((x,i)=>baseline[i]*.81+x*.19)
  const omega=Math.hypot(r?.alpha||0,r?.beta||0,r?.gamma||0)
  const accel=Math.hypot(...linear)
  const speed=Math.max(omega/126,accel/5.8)
  report?.(cap(speed*gain()/3.55,0,1),t-first>=260)
  if(t-first<160)return
  const angle=globalThis.screen?.orientation?.angle??globalThis.orientation??0
  const side=angle===90?-linear[1]:Math.abs(angle)===90||angle===270?linear[1]:linear[0]
  pulse(t,speed,Math.abs(side)>2?side:Math.abs(r?.gamma)>45?r.gamma:0)
 }
}
export async function listenMotion(send,gain,report,failed){
 const sensor=window.DeviceMotionEvent
 if(!window.isSecureContext)throw Error('当前页面不支持体感，请在安全连接下打开。')
 if(!sensor)throw Error('没有检测到运动传感器，请改用触屏。')
 if(sensor.requestPermission&&await sensor.requestPermission()!=='granted')throw Error('未获得运动权限，请在浏览器设置中允许。')
 const read=motionReader(send,gain,report)
 let timer,stopped=false
 function stop(){stopped=true;clearTimeout(timer);window.removeEventListener('devicemotion',update)}
 function watch(){clearTimeout(timer);timer=setTimeout(()=>{stop();failed('没有运动数据，请检查设备权限或使用触屏。')},4200)}
 function update(e){
  if(!stopped&&[e.acceleration?.x,e.accelerationIncludingGravity?.y,e.rotationRate?.alpha,e.rotationRate?.gamma].some(Number.isFinite)){
   watch();read(e,performance.now())
  }
 }
 window.addEventListener('devicemotion',update)
 watch()
 return stop
}
export function poseReader(send,gain){
 const pulse=pulses(send,gain)
 let previous=null
 return (joints,t,aspect)=>{
  const good=i=>joints?.[i]&&(joints[i].visibility??1)>.52
  if(!good(11)||!good(12)){previous=null;return null}
  const left=joints[11],right=joints[12]
  const size=Math.max(.12,Math.hypot((left.x-right.x)*aspect,left.y-right.y))
  const dt=previous?(t-previous.t)/1000:0
  const now={t}
  let best=-1,index=0,dir=0,up=false
  for(const wrist of [15,16]){
   if(!good(wrist)||!good(wrist-2))continue
   const hand=joints[wrist]
   const x=((left.x+right.x)/2-hand.x)*aspect/size,y=(hand.y-(left.y+right.y)/2)/size
   now[wrist]={x,y}
   const last=previous?.[wrist]
   if(!last||dt<=.008||dt>.28){index ||= wrist;continue}
   const vx=(x-last.x)/dt,vy=(y-last.y)/dt
   const speed=Math.hypot(vx,vy)
   if(speed>best&&speed<26){
    best=speed;dir=Math.abs(vx)>1?vx:0;up=-vy>Math.abs(vx)*1.5&&y<-.12;index=wrist
   }
  }
  previous=now
  if(best>=0)pulse(t,best/2.5,dir,up)
  return index?{wrist:index,level:cap(best*gain()/8.88,0,1)}:null
 }
}
