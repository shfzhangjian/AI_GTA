// Coordinates are in metres. Positive heading turns right from world -Z.
export const maps = {
  ridge: {name:'云脊峡谷', en:'ALPINE RIDGE',weather:'晴朗',wind:2.4,dir:0.7,
    path:[[0,8,18],[0,8,-35],[-17,10,-90],[-34,13,-146],[-32,10,-211],[-28,9,-274],[7,12,-307],[41,14,-263],[36,9,-189],[18,12,-127],[35,10,-63],[30,8,7]]},
  coast: {name:'风岬海岸',en:'CAPE AZURE',weather:'多云',wind:4.6,dir:1.6,
    path:[[0,8,23],[-13,9,-23],[-46,15,-58],[-60,10,-120],[-39,8,-165],[-57,12,-224],[-54,10,-271],[-14,10,-302],[26,17,-285],[31,16,-235],[12,14,-178],[34,16,-125],[30,11,-60],[25,8,14]]},
  zone: {name:'灰烬战区',en:'ASH DISTRICT',weather:'烟霾',wind:3.1,dir:2.4,
    path:[[0,8,20],[-24,9,-23],[-34,10,-69],[-32,14,-122],[-36,11,-180],[-32,9,-237],[-19,15,-282],[24,16,-283],[36,13,-241],[31,9,-191],[35,14,-141],[34,11,-88],[31,8,-29],[24,10,24]]}
}
export const modes={free:'自由练习',race:'计时竞速',rescue:'战区救援'}
export const parts = [
  {name:'动力系统', key:'motor',options:['均衡','疾速','节能']},
  {name:'螺旋桨', key:'prop',options:['三叶','高响应','巡航']},
  {name:'电池组', key:'cell',options:['标准','轻量','长续航']}
]
export const colors=['#ff591e','#e1ff33','#48dcf7','#e8e5dc','#fa3854','#8c67ff']
export const base={motor:0,prop:0,cell:0,color:colors[0]}
export const defaults={volume:true,assist:true,sensitivity:95,quality:'auto',camera:'chase',touch:false}
export function stats(spec) {
  let {motor:m,prop:p,cell:b}=spec
  const speed=27+[0,5,-3][m]+[0,-2,2][p]+[0,1,-1][b]
  const response=3.25+[0,.35,-.3][m]+[0,.9,-.4][p]+[0,.4,-.55][b]
  const endurance=195+[0,-44,55][m]+[0,-15,15][p]+[0,-45,78][b]
  return {speed,response,endurance}
}
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b))
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function course(scene, mode) {
  let points=maps[scene].path
  if(mode==='rescue') points=[points[0],points[3],points[5],points.at(-3),points.at(-1)].map(([x,y,z])=>[x,6,z])
  return points.map(([x,y,z],i)=>{
    const [ax,ay,az]=points[i-1]||[0,8,65], [bx,,bz]=points[i+1]||[x,y,z]
    const yaw=Math.atan2(bx-ax,az-bz)
    return {x,y,z,yaw,span:Math.hypot(x-ax,y-ay,z-az),r:mode==='rescue'?8:6.4}
  })
}

export class Flight {
  constructor({scene,mode,spec,settings,seat=0,world,notify}){
    Object.assign(this,{scene,mode,settings,world,notify,seat})
    this.gates=course(scene,mode)
    this.stats=stats(spec)
    this.index=this.hold=this.hits=this.distance=this.boostWait=this.elapsed=this.passed=0
    this.battery=100
    this.charge=1
    this.done=false
    this.spawn()
  }
  get target(){return this.gates[this.index]}
  get remaining(){const t=this.target;return t?Math.hypot(t.x-this.x,t.y-this.y,t.z-this.z):0}
  get progress(){return this.passed+(this.target?clamp(1-this.remaining/this.target.span)*.9+this.hold*.09:0)}
  get speed(){return Math.hypot(this.vx,this.vz,this.vy)}
  pose(){
    const {x,y,z,yaw,pitch,roll,progress,battery}=this
    return {x,y,z,yaw,pitch,roll,progress,battery}
  }
  spawn(crash=false){
    if(this.done)return
    const last=this.gates[this.index-1], target=this.target
    const offset=[0,-1.8,1.8,-3.6,3.6,0][this.seat]
    this.x=last?last.x:offset
    this.z=last?last.z:65+(this.seat===5?4:0)
    this.y=last?last.y:8
    this.yaw=Math.atan2(target.x-this.x,this.z-target.z)
    this.pitch=this.roll=this.vx=this.vy=this.vz=this.turn=this.hold=0
    this.impact=crash?.55:0
    this.boost=false
    if(crash){this.hits++;this.notify('crash')}
  }
  tick(dt,keys){
    if(this.done)return
    const t=this.target, {speed,response,endurance}=this.stats
    const {forward,turn,lift,strafe}=keys
    this.elapsed+=dt
    this.impact=Math.max(0,this.impact-dt)
    this.boostWait=Math.max(0,this.boostWait-dt)
    const boost=keys.boost&&this.boostWait===0&&forward>0
    if(boost&&!this.boost)this.notify('boost')
    this.boost=boost
    this.charge=clamp(this.charge+dt*(boost?-.42:.17))
    if(!this.charge)this.boostWait=2.5
    const damp=(a,b,rate)=>a+(b-a)*(1-Math.exp(-dt*rate))
    const sensitivity=this.settings.sensitivity/100
    const range=Math.hypot(t.x-this.x,t.z-this.z)
    const bearing=wrap(Math.atan2(t.x-this.x,this.z-t.z)-this.yaw)
    const aligned=Math.abs(bearing)<.42&&range>2&&forward>0
    const guided=this.settings.assist&&this.mode!=='free'&&aligned
    const trim=guided&&!turn&&!strafe?clamp(bearing*1.6,-.52,.52):0
    this.turn=damp(this.turn,turn*sensitivity*(1.45+response*.23)+trim,9)
    this.yaw+=this.turn*dt
    const sin=Math.sin(this.yaw),cos=Math.cos(this.yaw)
    const ratio=Math.max(1,Math.hypot(forward,strafe))
    const throttle=forward*speed*(boost?1.43:forward>0?1:.55)/ratio
    const slide=strafe*speed*.72/ratio
    const weather=maps[this.scene]
    const wind=weather.wind*.14*(Math.sin(this.elapsed*1.6)+Math.sin(this.elapsed*.55))
    const rate=(forward||strafe)?response:response*1.7
    this.vx=damp(this.vx,throttle*sin+slide*cos+Math.cos(weather.dir)*wind,rate)
    this.vz=damp(this.vz,-throttle*cos+slide*sin+Math.sin(weather.dir)*wind,rate)
    this.vy=damp(this.vy,lift?lift*10:guided?clamp((t.y-this.y)*1.9,-6,6):0,5.6)
    this.roll=damp(this.roll,-.43*strafe-this.turn*.22,6)
    this.pitch=damp(this.pitch,-forward*(boost?.45:.27)+this.vy*.012,5)
    const dx=this.x-t.x,dy=this.y-t.y,dz=this.z-t.z
    this.x+=this.vx*dt;this.z+=this.vz*dt;this.y+=this.vy*dt
    this.distance+=this.speed*dt
    this.battery=clamp(this.battery-dt*100/endurance*(.42+.58*this.speed/speed+(boost?.68:0)),0,100)
    if(this.battery===0){
      this.battery=100
      this.spawn()
      this.notify('swap')
      return
    }
    if(this.world.crash(this.x,this.y,this.z)){
      this.spawn(true)
      return
    }
    if(Math.abs(this.x)>245||this.z < -480||this.z>240||this.y>145){
      this.spawn()
      this.notify('boundary')
      return
    }
    if(this.mode==='rescue'){
      this.hold=clamp(this.hold+dt*(this.remaining<t.r&&this.speed<4?.8:-1.7))
      if(this.hold<1)return
      this.hold=0
    }else{
      // Sweep across the plane, so a fast pass cannot skip a checkpoint.
      const nx=Math.sin(t.yaw),nz=-Math.cos(t.yaw)
      const prev=dx*nx+dz*nz,next=(this.x-t.x)*nx+(this.z-t.z)*nz
      if(prev*next>0||prev===next)return
      const u=prev/(prev-next)*dt
      const r=Math.hypot(dx+u*this.vx,dy+u*this.vy,dz+u*this.vz)
      if(r>t.r){
        if(r<t.r+.65)this.spawn(true)
        return
      }
    }
    this.passed++;this.index++
    if(this.index===this.gates.length){
      if(this.mode==='free')this.index=0
      else {this.done=true;this.notify('finish');return}
    }
    this.notify('pass')
  }
}
