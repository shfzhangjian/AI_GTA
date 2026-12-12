// 米、秒、弧度。车头朝 -Z，顺时针为正，赛道里程跨起点连续。
import {clamp,mix,ang,mod,tracks} from './tracks.js'
import {carSpec} from './garage.js'
import {localWeather,weatherAt,weatherMode,wetGrip,visibilityPace} from './weather.js'
export {clamp,mix,ang,mod} from './tracks.js'
const {sin,cos,abs,sqrt,atan2,min,max,sign}=Math
const coast=tracks[0],stockSpec=carSpec()
export const {L,road,strip,point}=coast
export const HALF=6.4, FENCE=8.28
export const names=['你','N. Rossi','A. Chen','K. Sato','M. Silva','L. Park']
export const colors=[0xffbe02,0xe93828,0x1489f6,0xf3f5f6,0x30d6ac,0x472999]
export function driver(i,solo=false,track=coast,spec=stockSpec){
 const d=solo?0:i%2?-2.25:2.25
 const dist=solo?-5:i?-4-(i-1)*8.2:-45
 return {id:i,track,spec,weather:weatherAt('track',0),s:dist,d,...track.point(dist,d),v:0,lat:0,w:0,rack:0,roll:0,pitch:0,rpm:spec.electric?0:970,gear:1,shift:0,skid:0,brake:0,gas:0,spin:0,
    hit:0,done:0,retired:false,laps:[],begin:null,stuck:0,reverse:0,ghost:0,nitro:.64,boost:0,splits:[],lastSplit:null,bestSectors:[null,null,null]}
}
function locate(c){
 const {strip,point}=c.track
 let a=strip(c.s),along=(c.x-a.x)*a.rz-(c.z-a.z)*a.rx
 c.s=Math.round(c.s)+along/(1-clamp(a.k*c.d,-.6,.6))
 const q=point(c.s);a=strip(c.s)
 c.d=(c.x-q.x)*a.rx+(c.z-q.z)*a.rz
 const rel=ang(c.yaw-a.yaw),side=sign(c.d),limit=FENCE-1.06*c.spec.width-abs(sin(rel))*.84*c.spec.length
 if(abs(c.d)>limit){
  let across=(c.v*sin(rel)+c.lat*cos(rel))*side
  let fwd=c.v*cos(rel)-c.lat*sin(rel)
  if(across>0){
   c.hit=max(c.hit,min(1,.07+across*.06))
   fwd*=.977-min(.36,across*.009)
   c.yaw=a.yaw+clamp(rel*.45,-.34,.34)
   c.w*=.32;c.rack*=.48
   const r=ang(c.yaw-a.yaw)
   c.v=fwd*cos(r)-side*across*.19*sin(r)
   c.lat=-side*across*.19*cos(r)-fwd*sin(r)
  }
  c.x-=(c.d-side*limit)*a.rx;c.z-=(c.d-side*limit)*a.rz;c.d=side*limit
 }
 c.y=point(c.s,c.d).y
}
export function recover(c){
 c.d=clamp(c.d,-3.7,3.7);Object.assign(c,c.track.point(c.s,c.d),{v:0,lat:0,w:0,rack:0,spin:0,skid:0,roll:0,pitch:0,boost:0,ghost:2,stuck:0,reverse:0,hit:0,gear:1,shift:0})
}
const gears=[0,23.4,34.8,47.5,59.7,72,87],torque=[0,10.8,8.15,6.5,5.22,4.2,3.63]
// 高速按键只允许打到轮胎可用的转向范围。保留低速掉头和手刹时的反打行程。
const steerRange=V=>min(.52, .014+48/(V*V+89))
// 双轴侧偏角与纵横向联合抓地力，低速切换到几何单轨模型。
export function drive(c,u,dt){
 const {strip,grip:surface}=c.track,{power:engine,grip:tyres,braking,steer:handling,drag:aeroDrag,downforce,wheelbase,handGrip,wheelRadius,electric,rollScale}=c.spec
 const a=strip(c.s),v=c.v,V=abs(v),edge=abs(c.d)>5.88,kerb=edge&&abs(a.k)>.004
 const weather=localWeather(c.weather,c.track.shelter(c.s))
 const wet=wetGrip(c.spec,weather),grip=(edge?(kerb?.81:.59):1)*wet
 c.ghost=max(0,c.ghost-dt);c.hit=max(0,c.hit-dt*2.5)
 let gas=+u.up,brake=+u.down,hand=+u.hand
 c.reverse=brake&&v<.45&&!gas?c.reverse+dt:0
 let rev=c.reverse>.33||v<-.45
 if(rev){brake=gas;gas=+u.down}
 if(c.gear<1&&!rev)c.gear=1
 if(rev)c.gear=-1
 c.shift=max(0,c.shift-dt)
 if(!rev&&!electric&&c.shift===0){
  if(V>gears[c.gear]*.955&&c.gear<6){c.gear++;c.shift=.122}
  else if(c.gear>1&&V<gears[c.gear-1]*.78){c.gear--;c.shift=.085}
 }
 c.gas=gas;c.brake=brake||hand
 const rpm=electric?V*112:rev?V*510:V*8050/gears[c.gear]
 const floor=electric?0:gas?2850:960
 c.rpm=mix(c.rpm,clamp(rpm,floor,8150),min(1,dt*15))
 const forwardPower=electric?11.2*engine/(1+(V/38)**2):
   engine*torque[Math.max(1,c.gear)]*(1-.21*((c.rpm-5800)/4800)**2)
 const power=rev?(V<11?-5:0):forwardPower
 const assist=u.assist!==false&&!hand
 const err=ang(c.yaw-a.yaw)
 const maxSteer=hand?.525/(1+.0065*V*V)+.031:steerRange(V)
 let steer=u.turn*maxSteer*handling
 if(assist&&v>6&&abs(err)<.7){
   // 不主动把车拉回赛道中心，松键后只轻微修正朝向。
   const ahead=strip(c.s+V*.23).k
   const bias=1.05*ahead-3.1*err/V
   const correction=clamp(bias,-.24/V,.24/V)*clamp((v-6)/5,0,1)
   steer=clamp(steer+(u.turn?.32:1)*correction,-maxSteer,maxSteer)
 }
 const response=hand?10:!u.turn?27:steer*c.rack<0?21:12
 c.rack=mix(c.rack,steer,1-Math.exp(-dt*response))
 if(assist&&v>12&&abs(err)<.75){
   let safe=speedPlan(c.s,.97*Math.sqrt(tyres),c.track,wet,weather)
   brake=max(brake,clamp((v-safe)*.31,0,.87));c.brake=max(c.brake,brake)
 }
 const clean=v>13&&!edge&&!c.hit&&c.skid<.22
 const nitro=u.boost&&gas&&!brake&&!hand&&!edge&&v>8&&!rev?min(1,c.nitro/(dt*.36)):0
 c.nitro=clamp(c.nitro+dt*(nitro?-.36*nitro:clean?.041:0),0,1)
 c.boost=nitro
 let motor=gas*power*(1-brake)*(1+.47*nitro)*(c.shift>0?.14:1)
 let decel=brake*14.8*braking+hand*5.9
 let drag=(.24+V*V*.000493*aeroDrag+(!gas?.61:0)+(edge?(kerb?1.8:4.4):0))
 const G=(13.28*tyres+V*V*.00126*downforce)*grip*surface
 const af=c.rack*sign(v)-Math.atan((c.lat+c.w*1.35)/max(3,V))
 const ar=-Math.atan((c.lat-c.w*1.34)/max(3,V))
 const request=v*Math.tan(c.rack)/wheelbase
 // 牵引力控制：转向时给后轴预留横向抓地力，限制动力而非一脚油耗尽后轮摩擦圆。
 if(!hand&&v>3){
  const demand=clamp(max(abs(c.w)*V,abs(request)*V*.84,abs(ar)*177)/G,0,.96)
  const available=G*sqrt(1-demand*demand)
  motor=min(motor,available*(1-.23*demand))
  // 联合制动时适当释放纵向制动力，给前轮留出转向余量。
  if(brake)decel=min(decel,G*sqrt(1-(.68*demand)**2))
 }
 const fx=clamp(motor-sign(v)*min(decel,V/dt),-G,G)
 const weight=clamp(.485-fx*.006,.40,.57)
 let F=G*weight,R=G*(1-weight)
 const rearLong=fx>0?min(fx,R*.96):abs(fx)*(1-weight)
 const fLong=min(abs(fx)-rearLong,F*.965),rLong=min(rearLong,R*.966)
 F=sqrt(max(.01,F*F-fLong*fLong));R=sqrt(max(.01,R*R-rLong*rLong))*(hand?handGrip:1)
 const fy=F*Math.tanh(af*148/F),ry=R*Math.tanh(ar*190/R)
 let rate=(fy*1.35-ry*1.34)/1.61-(hand?.25:1.06)*c.w
 if(!hand&&v>4){
   // 稳定控制只修正多余的横摆。目标随转向输入归零，避免松键后继续甩尾。
   const budget=clamp((F+R)/G,.55,1)*G
   const yawLimit=budget/max(V,4)
   const allowed=clamp(request,-yawLimit,yawLimit)
   const excess=c.w-clamp(c.w,min(0,allowed),max(0,allowed))
   rate+=clamp((c.lat-c.w*1.34)*.84-excess*(assist?18:12),-12,12)
 }
 let blend=clamp((V-4)/6,0,1)
 c.w=mix(request,clamp(c.w+rate*dt,-2.55,2.55),blend)
 let lat=fy+ry
 let incline=9.81*(a.h*cos(err)+a.bank*sin(err))
 c.v+=dt*(fx+c.lat*c.w-incline-abs(fy)*abs(c.rack)*.41)
 c.v=sign(c.v)*max(0,abs(c.v)-drag*dt)
 if(V<.22&&!gas)c.v=0
 c.lat=mix(c.w*1.34,c.lat+(lat-c.v*c.w-9.81*a.bank)*dt,blend)
 c.yaw=ang(c.yaw+c.w*dt)
 c.x+=(sin(c.yaw)*c.v+cos(c.yaw)*c.lat)*dt
 c.z+=(-cos(c.yaw)*c.v+sin(c.yaw)*c.lat)*dt
 // 后轮明显横滑才留下胎痕。前轮推头与驶过路肩不再算作后轮漂移。
 const slide=max(hand*.86,clamp((abs(ar)-.075)*6.8,0,1))*clamp(V/10,0,1)
 c.skid=mix(c.skid,slide,1-Math.exp(-dt*23))
 c.roll=mix(c.roll,clamp(lat*.004*rollScale,-.07*rollScale,.07*rollScale),dt*7)
 c.pitch=mix(c.pitch,fx*.0036,dt*8);c.spin+=c.v/wheelRadius*dt
 locate(c)
}
export function speedPlan(s,pace,track=coast,grip=1,weather=weatherAt('track',0)){
 const {strip}=track
 const visibility=visibilityPace(weather),cornerPace=pace*sqrt(grip)*visibility
 let target=76*pace*visibility
 for(let i=0;i<=290;i+=5){
  const lim=strip(s+i).limit*cornerPace
  target=min(target,sqrt(lim*lim+2*7.8*grip*max(0,i-12)))
 }
 return target
}
export function bot(c,cars,skill=1){
 const {strip,point,L}=c.track
 const s=c.s,V=max(c.v,0),lead=9+V*.5,a=strip(s)
 let diff=[1.02,1,.952,.925,.903,.88][c.id]*skill
 let line=strip(s+lead).line*.68
 const weather=localWeather(c.weather,c.track.shelter(s))
 let target=speedPlan(s,diff,c.track,wetGrip(c.spec,weather),weather)
 if(s<50)line=mix(c.id%2?-2.25:2.25,line,clamp((s+4)/54,0,1))
 for(const b of cars){
  if(b===c||b.ghost||b.done||b.retired)continue
  let gap=mod(b.s-s+L/2,L)-L/2
  if(gap>=-4&&gap<26&&abs(c.d-b.d)<3.6){
   let dir=c.d>b.d?1:-1
   if(abs(c.d-b.d)<.15)dir=c.id%2?-1:1
   if(abs(b.d)>2.65)dir=-sign(b.d)
   line=mix(line,clamp(b.d+dir*3,-4.6,4.6),clamp((26-gap)/13,0,1))
   if(gap>0&&gap<10&&abs(c.d-b.d)<2.12)target=min(target,max(8,b.v-1.4))
  }
 }
 let t=point(s+lead,line),delta=ang(atan2(t.x-c.x,c.z-t.z)-c.yaw)
 let desired=atan2(5.38*sin(delta),lead)-c.lat*.004+clamp(ang(a.yaw-c.yaw)*.048,-.04,.04)
 let turn=clamp((desired*1.36-(c.w-V*a.k)*.019)/(steerRange(V)*c.spec.steer),-1,1)
 return {turn,up:clamp((target-V)*.68,0,1),down:clamp((V-target)*.65,0,1),hand:false,assist:false}
}
// 每辆车使用两个碰撞圆，分离车身并在法线方向交换冲量。
function collide(a,b){
 const {L}=a.track
 const diameter=1.025*(a.spec.width+b.spec.width)
 let ds=mod(a.s-b.s+L/2,L)-L/2
 if(a.ghost||b.ghost||a.done||b.done||a.retired||b.retired||abs(ds)>6||abs(a.d-b.d)>3.1)return
 let ax=sin(a.yaw),az=-cos(a.yaw),bx=sin(b.yaw),bz=-cos(b.yaw)
 for(let i of [-1.16,1.16])for(let j of [-1.16,1.16]){
  let x=a.x+i*ax*a.spec.length-b.x-j*bx*b.spec.length,z=a.z+i*az*a.spec.length-b.z-j*bz*b.spec.length,n=Math.hypot(x,z)
  if(n>=diameter)continue
  if(n<.001){x=1;z=0;n=1}
  x/=n;z/=n
  let depth=(diameter-n)*.505
  a.x+=x*depth;a.z+=z*depth;b.x-=x*depth;b.z-=z*depth
  let av=x*ax+z*az,bv=x*bx+z*bz,al=-x*az+z*ax,bl=-x*bz+z*bx
  let J=max(0,(b.v*bv+b.lat*bl-a.v*av-a.lat*al)*.58)
  a.v+=J*av;a.lat+=J*al;b.v-=J*bv;b.lat-=J*bl
  a.hit=b.hit=max(a.hit,b.hit,min(1,J*.095))
  locate(a);locate(b)
 }
}
export function race(laps=2,solo=false,skill=.94,track=coast,spec=stockSpec,mode='track'){
 const modeId=weatherMode(mode),weather=weatherAt(modeId,0)
 const botSpec=modeId==='rain'?carSpec(undefined,{tyres:'wet'}):stockSpec
 const cars=Array.from({length:solo?1:6},(_,i)=>driver(i,solo,track,i?botSpec:spec))
 for(const car of cars)car.weather=weather
 return {cars,laps,skill,t:0,solo,track,weatherMode:modeId,weather}
}
export function multiplayerRace(laps,track,specs,mode='track'){
 const game=race(laps,false,1,track,specs[0],mode)
 game.cars=specs.map((spec,id)=>driver(id,false,track,spec))
 for(const c of game.cars){
  const d=c.id%2?2.25:-2.25,s=-4-c.id*8.2
  Object.assign(c,track.point(s,d),{s,d,weather:game.weather})
 }
 return game
}
export const order=g=>g.cars.slice().sort((a,b)=>a.retired!==b.retired?Number(a.retired)-Number(b.retired):a.done&&b.done?a.done-b.done:a.done?-1:b.done?1:b.s-a.s)
export function tick(g,input,dt){
 const old=g.t;g.t+=dt
 g.weather=weatherAt(g.weatherMode,g.t)
 const humans=Array.isArray(input)
 for(let c of g.cars){
  c.weather=g.weather
  if(c.done||c.retired)continue
  const prev=c.s
  const u=humans?input[c.id]:c.id===0&&input?input:bot(c,g.cars,c.id?g.skill:1)
  drive(c,u,dt)
  if(c.id&&!humans){
   c.stuck=(c.s-prev<dt*1.7||abs(ang(c.yaw-g.track.strip(c.s).yaw))>1.14)?c.stuck+dt:0
   if(c.stuck>1.55)recover(c)
  }
  const lapStart=g.track.L*c.laps.length
  const sector=c.splits.length
  const next=c.begin===null?0:lapStart+g.track.L*(sector+1)/3
  if(c.s<next)continue
  const crossing=prev<next?old+dt*(next-prev)/(c.s-prev):old
  if(c.begin===null){c.begin=crossing;continue}
  const elapsed=crossing-c.begin,split=elapsed-(c.splits.at(-1)??0),best=c.bestSectors[sector]
  c.splits.push(elapsed)
  c.lastSplit={sector:sector+1,time:split,delta:best===null?null:split-best,at:crossing}
  if(best===null||split<best)c.bestSectors[sector]=split
  if(sector===2){
   c.laps.push(elapsed);c.splits=[];c.begin=crossing
   if(c.laps.length>=g.laps)c.done=crossing
  }
 }
 for(let i=0;i<g.cars.length;i++)for(let j=0;j<i;j++)collide(g.cars[i],g.cars[j])
}
