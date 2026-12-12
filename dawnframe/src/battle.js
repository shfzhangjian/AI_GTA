import * as T from 'three'
import {makeFoe,makeProp} from './foes.js'
import {sound} from './audio.js'
import {Effects} from './fx.js'
import {hints} from './campaign.js'

const V=T.Vector3, {sin,cos,atan2,hypot,abs,min,max,random,PI}=Math, clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp
const hpTable={chaser:64,drone:50,tank:128,tower:265,anchor:1630,thunder:1930,warden:2290}
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const up=new V(0,1,0)
const wrap=a=>atan2(sin(a),cos(a))
const approach=(from,to,step)=>from+clamp(to-from,-step,step)
export const forms=['机甲','战车','直升机']
export const formHint=['精确连射','高速冲撞','空中压制']
export function morphUpdate(p,dt){
  if(p.phase>=1)return
  p.phase=min(1,p.phase+dt/.84)
  const k=p.phase*p.phase*(3-2*p.phase)
  p.car=lerp(p.fromCar,+(p.form===1),k)
  p.heli=lerp(p.fromHeli,+(p.form===2),k)
}
export function transform(p,n){
  if(n===p.form||p.phase<.99)return false
  p.fromCar=p.car;p.fromHeli=p.heli;p.form=n;p.phase=0
  sound('morph');return true
}
export const basicForm=()=>({car:0,heli:0,form:0,phase:1})
function pointOn(p,dy){return new V(p.x,p.y+dy,p.z)}
function touches(o,x,z,r){return abs(x-o.x)<o.w*.5+r&&abs(z-o.z)<o.d*.5+r}
function obstruction(a,b,boxes,r=0){
  let best=1
  for(const o of boxes){
    if(a.y>o.h+r&&b.y>o.h+r)continue
    let t0=0,t1=best
    for(const key of ['x','z','y']){
      let w=(key==='x'?o.w:key==='z'?o.d:o.h)*.5, c=key==='y'?w:o[key]
      let dv=b[key]-a[key]
      if(abs(dv)<.00001){if(abs(a[key]-c)>w+r)t1=-1;continue}
      let lo=(c-w-r-a[key])/dv,hi=(c+w+r-a[key])/dv
      t0=max(t0,min(lo,hi));t1=min(t1,max(lo,hi))
      if(t0>t1)break
    }
    if(t0<=t1)best=t0
  }
  return best
}
export class Battle{
  constructor(scene,world,camera,hero,m,config){
    Object.assign(this,{scene,world,camera,hero,m,config,time:0,kills:0,done:0,hp:100,charge:100,shake:0,
      yaw:0,pan:0,lag:0,lookTimer:0,steer:0,driveSpeed:0,guide:null,pitch:-.172,dash:0,cool:0,immunity:0,flash:0,hit:0,shot:0,fireTimer:0,boost:0,alt:7.8,
      spawnTimer:2,dropTimer:19,foes:[],gates:[],items:[],bullets:[],danger:[],numbers:[],combo:0,chain:0,
      dmgFactor:[.58,1,1.4][config.diff],p:hero.root.position,v:new V(),...basicForm()})
    this.fx=new Effects(scene)
    this.boxes=world.obstacles
    this.p.set(0,0,30)
    this.init()
    this.updateCamera(1)
    this.notify(m.index===5?'按 3 切换直升机，飞向青色航标':m.index===9?'按航标提示交替切换战车和直升机':hints[m.type],6)
  }
  notify(text,time=2){this.notice=text;this.timeout=time}
  free(x,z,r=2.1,spacing=5){
    for(let i=0;i<240;i++){
      const d=i<1?0:1+Math.sqrt(i)*1.42,a=i*2.4
      let p=new V(clamp(x+sin(a)*d,-40,40),0,clamp(z+cos(a)*d,-40,40))
      if(this.boxes.some(o=>touches(o,p.x,p.z,r)))continue
      if(this.foes.some(f=>!f.dead&&dist(p,f.p)<max(spacing,f.radius+r)))continue
      if(this.gates.some(g=>dist(p,g.p)<12)||this.items.some(o=>dist(p,o.p)<5))continue
      return p
    }
    return new V(0,0,0)
  }
  init(){
    const m=this.m
    if(m.type==='race'){
      let points=[[0,8],[26,-18],[-12,-30],[-30,2],[5,28]]
      for(let i=0;i<m.count;i++){
        const form=m.index===5||m.index===9&&i%2?2:1
        const g=makeProp('gate'),p=g.root.position
        p.copy(this.free(...points[i],4.7));p.y=form===2?6.5:0
        const prev=i?this.gates[i-1].p:this.p
        g.root.rotation.y=atan2(prev.x-p.x,prev.z-p.z)
        this.gates.push({...g,p,form});this.scene.add(g.root);g.pose(0,i===0)
      }
      this.nextWave(m.index===1?2:4)
    }else if(m.type==='destroy'){
      const sites=[[0,4],[29,-25],[-29,-24],[30,18],[-32,23]]
      for(let i=0;i<m.count;i++)this.spawn('tower',...sites[i])
      this.nextWave(3+Math.floor(m.index/3))
    }else if(m.type==='clear'){
      this.spawn('chaser',0,7);this.spawn('chaser',-12,0);this.spawn('drone',11,2)
    }else if(m.type==='boss'){
      this.boss=this.spawn(m.boss,0,-6)
      this.spawnTimer=12
    }else this.nextWave(4)
    this.drop('repair',-12,22)
    this.drop('energy',14,20)
    this.drop('repair',7,-24)
  }
  spawn(kind,x,z){
    const tower=kind==='tower',boss=kind===this.m.boss
    const obj=tower?makeProp(kind):makeFoe(kind)
    const p=obj.root.position,radius=obj.radius||1.8
    p.copy(this.free(x,z,radius+.3))
    const f={...obj,guard:0,kind,p,tower,boss,radius,height:obj.height||6,cycle:1+random()*1.9,shock:4,stun:0,
      hp:hpTable[kind]*(boss?1:1+this.m.index*.027),phase:0,age:0,hit:0,ram:0,side:random()<.5?1:-1,mats:new Set()}
    if(boss){
      f.shield=new T.Mesh(new T.IcosahedronGeometry(max(radius+.6,f.height*.6),1),new T.MeshBasicMaterial({color:0xff4499,wireframe:true,transparent:true,opacity:.55,depthWrite:false}))
      f.shield.position.y=f.height*.48;f.root.add(f.shield)
      f.shield.visible=false
    }
    f.max=f.hp
    f.root.traverse(o=>{if(o.material)f.mats.add(o.material)})
    this.foes.push(f)
    this.scene.add(f.root)
    f.root.rotation.y=atan2(f.p.x-this.p.x,f.p.z-this.p.z)
    if(this.time>1)this.fx.wave(pointOn(p,.14),0xff2744,3,.58)
    return f
  }
  nextWave(n){
    const types=this.m.index<2?['chaser','drone','chaser']:['tank','chaser','drone','drone','chaser']
    for(let i=0;i<n;i++){
      let a=i*2.4+this.time*.51,x=sin(a)*35,z=-cos(a)*35
      if(dist(this.p,{x,z})<19){x=-x;z=-z}
      this.spawn(types[(this.kills+i)%types.length],x,z)
    }
  }
  drop(kind,x,z){
    let obj=makeProp(kind),p=obj.root.position
    p.copy(this.free(x,z,1.2,1.8));this.scene.add(obj.root)
    this.items.push({...obj,kind,p})
  }
  change(n){
    if(this.result||!transform(this,n))return
    this.immunity=max(this.immunity,.64)
    this.dash=0
    // Only carry momentum along the new vehicle's longitudinal axis.
    if(n===1)this.driveSpeed=clamp(this.v.x*sin(this.yaw)-this.v.z*cos(this.yaw),-10,21.1)
    else this.yaw=this.viewYaw
    this.pan=this.lag=this.lookTimer=this.steer=0
    this.guide=null
    if(n===2)this.alt=7.8
    this.autoPitch=n===2?-.43:-.172
    this.notify(forms[n]+'  /  '+(n===2?'R 上升 · C 下降':n===1?'W 加速 · A/D 转向 · S 刹车倒车':formHint[n]),n===1?3:1.6)
    this.fx.spray(pointOn(this.p,1.4),0x72ffff,20,4,.16)
  }
  focus(){
    const goal=this.currentGoal()
    if(!goal)return
    let d=dist(this.p,goal.p)
    const bearing=atan2(goal.p.x-this.p.x,this.p.z-goal.p.z)
    if(this.form===1){
      if(goal.form){
        // One explicit Q guides through one gate. Manual steering always wins.
        this.guide=goal
        this.lookTimer=0
        this.autoPitch=null
        this.pitch=-.172
        return
      }
      this.pan=wrap(bearing-this.yaw)
      this.lag=0
      this.lookTimer=1.2
    }else this.yaw=bearing
    this.autoPitch=null
    this.pitch=clamp(atan2((goal.form?goal.p.y+2.4:this.center(goal).y)-this.p.y-this.pivotHeight(),d),-.88,.06)
  }
  pivotHeight(){
    return 5.13-1.72*this.car+.2*this.heli
  }
  currentGoal(){
    if(this.gates.length&&!this.ambush)return this.gates[this.done]
    let best=Infinity,goal
    for(const f of this.foes){
      if(f.dead)continue
      let score=dist(f.p,this.p)
      if(f.tower)score-=120
      if(obstruction(pointOn(this.p,2),this.center(f),this.boxes)<1)score+=65
      if(score<best){best=score;goal=f}
    }
    return goal
  }
  move(p,dx,dz,r,fly=false){
    const oldX=p.x,oldZ=p.z
    p.x=clamp(oldX+dx,-44+r,44-r)
    if(!fly)for(const o of this.boxes){
      if(!touches(o,p.x,p.z,r))continue
      if(abs(oldX-o.x)>=o.w*.5+r-.001)p.x=oldX
    }
    p.z=clamp(oldZ+dz,-44+r,44-r)
    if(!fly)for(const o of this.boxes){
      if(!touches(o,p.x,p.z,r))continue
      if(abs(oldZ-o.z)>=o.d*.5+r-.001)p.z=oldZ
    }
    return hypot(p.x-oldX,p.z-oldZ)
  }
  get viewYaw(){return this.yaw+this.pan+this.lag}
  drive(dt,input){
    const {x,z,turn,firing}=input
    const throttle=clamp(z,-1,1)
    let steer=clamp(x,-1,1)
    if(steer||throttle<0||this.guide!==this.gates[this.done])this.guide=null
    let limit=10.4+10.7*this.car
    if(this.guide){
      const p=this.guide.p
      const error=wrap(atan2(p.x-this.p.x,this.p.z-p.z)-this.yaw)
      steer=clamp(error*2.5,-1,1)
      // Ease off the throttle on acute bends, keeping the driver in control.
      limit*=1-.51*clamp((abs(error)-.42)/1.1,0,1)
    }
    const boost=this.dash>0
    const target=boost?37:throttle*(throttle<0?10:limit)
    const braking=target*this.driveSpeed<0
    const accel=boost?128:braking?65:!target?27:abs(target)<abs(this.driveSpeed)?49:40
    this.driveSpeed=approach(this.driveSpeed,target,accel*dt)
    this.steer=approach(this.steer,steer,dt*(steer===0?15:8.5))
    // Signed speed reverses the turning direction in reverse gear. Limit the
    // yaw rate at high speed, while preserving a tight low-speed turning circle.
    const rate=clamp(this.driveSpeed*.181,-2.25,2.25)
    const rotation=rate*this.steer*dt
    this.yaw+=rotation
    this.v.set(sin(this.yaw)*this.driveSpeed,0,-cos(this.yaw)*this.driveSpeed)
    // Aim can pan independently of the wheels. A short chase lag makes the arc visible.
    this.lag=clamp((this.lag-rotation)*Math.exp(-dt*13),-.15,.15)
    this.lookTimer=max(0,this.lookTimer-dt)
    if(turn){
      this.pan=wrap(this.pan+turn)
      this.lookTimer=.48
    }else if(abs(this.driveSpeed)>1&&!firing&&(steer!==0||!this.lookTimer)){
      this.pan*=Math.exp(-dt*7)
    }
  }
  updatePlayer(dt,input){
    morphUpdate(this,dt)
    const {turn,tilt,x,z,firing,up:climb}=input
    const driving=this.form===1
    if(abs(tilt)>.0001||this.phase>=1)this.autoPitch=null
    if(this.autoPitch!=null)this.pitch=lerp(this.pitch,this.autoPitch,1-Math.exp(-dt*5))
    this.pitch=clamp(this.pitch+tilt,this.heli>.4?-1.05:-.65,.24)
    const launch=input.dash&&this.cool<=0
    if(launch){
      this.dash=driving?.52:.27;this.cool=1.85
      this.immunity=max(this.immunity,this.dash+.1)
      this.shake=.09;sound('dash')
    }
    this.boost=lerp(this.boost,this.dash>0?1:0,1-Math.exp(-dt*16))
    if(driving)this.drive(dt,input)
    else{
      this.yaw+=turn
      const s=sin(this.yaw),c=cos(this.yaw),len=max(1,hypot(x,z))
      const vx=(c*x+s*z)/len,vz=(s*x-c*z)/len
      const speed=10.4+10.7*this.car+4.6*this.heli
      if(launch)this.dashV=hypot(x,z)>.1?new V(vx,0,vz).normalize():new V(s,0,-c)
      const k=1-Math.exp(-dt*(13-this.car*6))
      if(this.dash>0)this.v.copy(this.dashV).multiplyScalar(32+this.car*5)
      else {this.v.x=lerp(this.v.x,vx*speed,k);this.v.z=lerp(this.v.z,vz*speed,k)}
    }
    const s=sin(this.yaw),c=cos(this.yaw)
    this.alt=clamp(this.alt+climb*dt*7,5.5,14)
    let y=this.alt*this.heli
    // Keep the landing gear clear of cover during descent.
    for(const box of this.boxes)if(touches(box,this.p.x,this.p.z,1.21)&&y<box.h&&this.p.y>=box.h-.12)y=box.h
    this.p.y=max(y,this.p.y-24*dt)
    const speedNow=this.move(this.p,this.v.x*dt,this.v.z*dt,1.19,this.p.y>5.48)/dt
    this.speed=speedNow
    if(driving&&speedNow+.01<abs(this.driveSpeed)){
      // Do not store a full throttle launch against a wall. Leave just enough
      // turning authority to pull away from a blocked corner.
      this.driveSpeed=Math.sign(this.driveSpeed)*min(abs(this.driveSpeed),max(speedNow,z?5:0))
      this.v.set(s*this.driveSpeed,0,-c*this.driveSpeed)
    }
    if(this.dash>0||this.car>.55&&speedNow>10||this.heli>.9){
      this.fx.add(new V(this.p.x+random()-.5-s*1.8,this.p.y+1,this.p.z+random()-.5+c*1.8),new V(-s*3,0,c*3),.21,0x5bfaff,.22,0)
    }
    const roll=driving?this.steer*this.car*.044*min(1,speedNow/16):-x*this.heli*.16
    this.hero.root.rotation.set(0,-this.yaw,roll,'YXZ')
    this.hero.pose(this.time,this.car,min(1,speedNow/10),max(this.shot,firing?.76:0),this.boost,this.pitch*.48+.105,this.heli,this.steer,driving?Math.sign(this.driveSpeed)*speedNow:undefined)
    if(input.pulse&&this.charge>=100){
      this.charge=0;this.shake=.35;this.immunity=.65;sound('pulse')
      this.fx.wave(pointOn(this.p,.85),0x4cfaff,19,.56)
      this.fx.wave(pointOn(this.p,1.8),0xffffff,18,.47)
      this.fx.wave(new V(this.p.x,.23,this.p.z),0x36cfff,19,.66)
      for(let i=0;i<90;i++){
        let a=i*PI/45
        this.fx.add(pointOn(this.p,1.3),new V(sin(a)*39,random()*9-3,cos(a)*39),.36,0x5cffff,.49,0)
      }
      this.bullets=this.bullets.filter(b=>dist(this.p,b.p)>22)
      for(const f of this.foes)if(dist(this.p,f.p)<19+f.radius){this.damage(f,145);f.stun=f.boss?.38:1.6}
    }
    this.updateCamera(dt)
    this.target=this.findAim()
    if(firing&&this.fireTimer<=0)this.fire()
  }
  updateCamera(dt){
    const s=sin(this.viewYaw),c=cos(this.viewYaw)
    const cam=this.camera
    const back=11.35-this.car*.6+this.heli*3.85+this.boost*1.6
    const offset=min(1.32,1.32*this.camera.aspect)*(1-this.car-.85*this.heli)
    const shake=this.config.shake?this.shake:0
    const pitch=this.pitch
    // Orbit around a point at shoulder height so looking down never hides the pilot.
    const h=this.pivotHeight()
    const d=back*cos(pitch)
    const p=cam.position
    p.set(this.p.x-s*d+c*offset,this.p.y+max(2,h-sin(pitch)*back),this.p.z+c*d+s*offset)
    const pivot=pointOn(this.p,h)
    let lift=0
    for(const box of this.boxes)if(box.h>pivot.y-.55&&obstruction(pivot,p,[box],.55)<1){
      lift=max(lift,box.h+.95-min(pivot.y,p.y))
    }
    this.lift=lerp(this.lift||0,max(0,lift),min(1,dt*12))
    p.y+=this.lift
    cam.rotation.set(pitch-this.lift*.055+shake*(random()-.5)*.05,-this.viewYaw,(random()-.5)*shake*.035,'YXZ')
    cam.fov=55+this.boost*8+this.car*4+this.heli*4
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  center(f){return pointOn(f.p,f.kind==='drone'?3.5:f.kind==='thunder'?4:f.height*.54)}
  findAim(){
    let best,score=Infinity
    const start=pointOn(this.p,2.55-this.car*1.35-this.heli)
    for(const f of this.foes){
      if(f.dead)continue
      const at=this.center(f),a=at.clone().project(this.camera)
      if(a.z>1||a.z<-1)continue
      let r=hypot(a.x*this.camera.aspect,a.y)
      const radius=f.radius*1.95/this.camera.position.distanceTo(at)
      if(r>radius+(this.config.assist?.31:.025))continue
      if(obstruction(start,at,this.boxes,.025)<1)continue
      let rank=r-radius*.4+dist(f.p,this.p)*.001
      if(rank<score){score=rank;best=f}
    }
    return best
  }
  fire(){
    this.fireTimer=this.form===1?.16:this.form===2?.112:.095
    this.shot=1;this.shake=max(this.shake,.038)
    const a=this.hero.muzzle.getWorldPosition(new V())
    let b
    if(this.target){
      b=this.center(this.target)
      b.y+=(random()-.5)*.52
      b.x+=(random()-.5)*.48
      this.damage(this.target,[15,13,12][this.form])
      this.fx.spray(b,0xff9830,5,4,.19)
    }else{
      b=new V(0,0,.9).unproject(this.camera).sub(this.camera.position).normalize().multiplyScalar(110).add(this.camera.position)
      let t=obstruction(a,b,this.boxes)
      if(b.y<0)t=min(t,a.y/(a.y-b.y))
      b=a.clone().lerp(b,t)
      if(t<1)this.fx.spray(b,0xffad60,5,4,.19)
    }
    if(this.heli>.8){
      // Alternate under-wing emitters as the helicopter banks.
      this.wing=-(this.wing||1)
      a.copy(this.hero.root.localToWorld(new V(1.75*this.wing,.9,-.8)))
    }
    this.fx.beam(a,b,this.car>.8?0xffac22:this.heli>.8?0x4affd3:0x00aeff);sound('shot')
  }
  damage(f,n){
    if(f.dead||f.guard>0)return
    if(f.tower&&dist(this.p,f.p)>32)n=Math.round(n*.56)
    if(f.boss){
      const threshold=f.phase===0?.62:f.phase===1&&f.kind==='warden'?.32:0
      n=min(n,Math.ceil(f.hp-threshold*f.max))
      if(n<=0)return
    }
    f.hp-=n;f.hit=.085;this.hit=.1
    this.charge=min(100,this.charge+n*.038)
    this.numbers.push({p:this.center(f),value:n,t:.52,offset:(random()-.5)*45})
    if(f.hp>0){sound('hit');return}
    f.dead=true;f.root.removeFromParent()
    this.fx.explode(this.center(f),f.boss)
    this.shake=max(this.shake,f.boss?.5:.15);sound('boom')
    this.kills++;this.combo=this.chain>0?this.combo+1:1;this.chain=3.2
    if(f.tower||f.boss||this.m.type==='clear')this.done++
    if(!f.boss&&this.kills%3===0)this.drop(this.kills%6?'repair':'energy',f.p.x,f.p.z)
  }
  hurt(n){
    if(this.immunity>0||this.result)return
    this.hp=max(0,this.hp-Math.round(n*this.dmgFactor))
    this.flash=.38;this.shake=.22;this.immunity=.39;sound('hurt')
  }
  shootFoe(f){
    const from=this.center(f)
    const aim=pointOn(this.p,1.95-this.car*.92-this.heli*.85).sub(from)
    const heavy=f.kind==='tank'||f.tower
    const count=f.boss?(f.kind==='thunder'?5:3)+2*f.phase:heavy?3:1
    const speed=(f.boss?14+f.phase*1.8:12.5)+this.m.index*.34
    aim.addScaledVector(this.v,min(.35,aim.length()/speed*.27))
    aim.normalize()
    for(let i=0;i<count;i++){
      let v=aim.clone().applyAxisAngle(up,(i-(count-1)/2)*(f.kind==='thunder'?.154:.19)).multiplyScalar(speed)
      this.bullets.push({p:from.clone(),v,r:f.boss?.45:heavy?.38:.29,dmg:f.boss?14:heavy?11:8,life:6})
    }
    this.fx.spray(from,0xff123d,5,3,.25);sound('enemy')
  }
  updateFoe(f,dt){
    const p=f.p
    const dx=this.p.x-p.x,dz=this.p.z-p.z,d=max(.01,hypot(dx,dz))
    const drone=f.kind==='drone',tank=f.kind==='tank'
    f.age+=dt;f.hit-=dt;f.ram-=dt;f.stun-=dt
    const flash=f.hit>0?1+f.hit*60:1
    for(const mat of f.mats)mat.color.setRGB(flash,flash,flash)
    if(f.boss){
      f.guard-=dt
      f.shield.visible=f.guard>0
      f.shield.rotation.y=this.time*1.6
      let phase=f.hp/f.max<=.32&&f.kind==='warden'?2:f.hp/f.max<=.62?1:0
      if(phase>f.phase){
        f.phase=phase;f.guard=1.68;f.shield.visible=true;f.shock=.24;f.cycle=1.81
        this.bullets.length=0
        this.hp=min(100,this.hp+16)
        this.fx.spray(pointOn(this.p,1.2),0x46fda5,15,5,.25)
        this.notify(this.m.title+'  /  第 '+(phase+1)+' 阶段　护盾开启 · 装甲恢复',1.65)
        this.fx.wave(pointOn(p,1),0xff4670,12,.58)
        this.nextWave(phase)
      }
    }
    if(!f.tower){
      p.y=0
      f.root.rotation.y=atan2(-dx,-dz)
      const follow=f.boss?15:drone?16:tank?18:6
      let k=clamp((d-follow)/5,-.55,1),l=sin(f.age*1.25+p.x*.02)*.84
      if(drone)l=f.side*.82
      if(tank)l*=.38
      const speed=(f.boss?3.1+f.phase:drone?5.7:tank?2.7:5.2)*min(1,f.age*2)
      let x=(k*dx-l*dz)/d,z=(k*dz+l*dx)/d
      for(const other of this.foes)if(other!==f&&!other.dead){
        const n=dist(p,other.p),gap=f.radius+other.radius+.45
        if(n<gap&&n>0){x+=(p.x-other.p.x)/n*(gap-n);z+=(p.z-other.p.z)/n*(gap-n)}
      }
      if(f.stun<=0){
        const n=this.move(p,x*speed*dt,z*speed*dt,f.radius)
        if(n<dt*.05&&d>follow)this.move(p,-dz/d*f.side*speed*dt,dx/d*f.side*speed*dt,f.radius)
      }
    }
    if(d<f.radius+1.2 && this.p.y<f.height-.2 && d>.015){
      const push=min(1.2+f.radius-d,dt*14)
      this.move(this.p,push*dx/d,push*dz/d,1.19,this.p.y>5.48)
    }
    if(d<f.radius+2.05&&this.p.y<2.8&&f.ram<=0&&(this.car>.64&&this.speed>10||this.dash>0)){
      this.damage(f,this.car>.64?105:52);f.ram=.86
      this.fx.spray(this.center(f),0xffa338,20,10,.24)
      if(f.dead)return
    }
    if(f.stun<=0){
      f.cycle-=dt
      if(f.cycle<=0){
        if(d<(f.boss?86:f.tower?30:64)&&obstruction(this.center(f),pointOn(this.p,1.65),this.boxes)===1)this.shootFoe(f)
        f.cycle=f.boss?1.6-.29*f.phase:(f.tower?3.8:drone?2.1:2.55)+random()*.72-this.m.index*.04
        f.recoil=1
      }
      if(f.boss&&(f.shock-=dt)<0){
        f.shock=5.2-f.phase*.64
        sound('warn')
        const strikes=f.kind==='anchor'?1:f.kind==='thunder'?3:1+f.phase*2
        for(let i=0;i<strikes;i++){
          let p=pointOn(this.p,0);p.y=.22
          if(i>0){const a=(i-1)*2*PI/(strikes-1)+this.yaw;p.x+=cos(a)*10;p.z+=sin(a)*10}
          this.fx.wave(p,0xff0035,6.7,1.44,true)
          this.danger.push({p,t:1.44,r:6.7})
        }
      }
    }
    if(f.tower)f.pose(this.time,true)
    else f.pose(this.time,f.stun>0?0:.8,f.recoil||0)
    f.recoil=max(0,(f.recoil||0)-dt*5)
  }
  updateStage(dt){
    for(const f of [...this.foes])if(!f.dead)this.updateFoe(f,dt)
    this.foes=this.foes.filter(f=>!f.dead)
    for(let i=this.bullets.length-1;i>=0;i--){
      const b=this.bullets[i],pos=b.p.clone()
      b.p.addScaledVector(b.v,dt)
      const r=b.r+(this.car>.5?1.55:1.28)
      const h=this.car>.5?1.84:this.heli>.5?2.6:3.9
      if((b.life-=dt)<=0||b.p.y<.06||obstruction(pos,b.p,this.boxes,.07)<1){
        this.bullets.splice(i,1);continue
      }
      if(dist(b.p,this.p)<r&&b.p.y>this.p.y-b.r&&b.p.y<this.p.y+h+b.r){
        this.hurt(b.dmg);this.fx.spray(b.p,0xff4734,7,5,.21);this.bullets.splice(i,1)
      }
    }
    for(let i=this.danger.length-1;i>=0;i--){
      const a=this.danger[i]
      if((a.t-=dt)<=0){
        this.fx.explode(a.p,true)
        for(let j=0;j<5;j++)this.fx.wave(pointOn(a.p,j*2.5),0xff4141,a.r,.4)
        this.fx.beam(a.p,pointOn(a.p,26),0xff1548);sound('boom')
        if(dist(this.p,a.p)<a.r)this.hurt(19)
        this.danger.splice(i,1)
      }
    }
    for(let i=this.items.length-1;i>=0;i--){
      const it=this.items[i],repair=it.kind==='repair'
      it.pose(this.time,true)
      if(dist(this.p,it.p)<2.7&&(repair?this.hp:this.charge)<99.99){
        const heal=min(38,100-this.hp)
        if(repair)this.hp+=heal;else this.charge=100
        this.notify(repair?'装甲修复  +'+heal:'脉冲充能完成',1.5)
        this.fx.spray(pointOn(this.p,1.8),repair?0x2eff9b:0x29dfff,20,4,.32)
        it.root.removeFromParent();this.items.splice(i,1);sound('heal')
      }
    }
    if((this.dropTimer-=dt)<0){
      this.dropTimer=17
      if(this.items.length<6)this.drop('repair',random()*60-30,random()*60-30)
    }
    const m=this.m
    if(m.type==='race'&&!this.ambush){
      this.gates.forEach((g,i)=>{
        g.root.visible=i>=this.done
        if(i>=this.done)g.pose(this.time,i===this.done)
      })
      const g=this.gates[this.done]
      if(g&&dist(this.p,g.p)<4.2){
        if((g.form===1?this.car:this.heli)>.82&&abs(this.p.y-g.p.y-1)<3.8){
          this.done++;sound('gate')
          this.fx.spray(pointOn(g.p,2),0x12ffff,56,8,.38)
          g.root.visible=false
          this.guide=null
          const next=this.gates[this.done]
          if(next){
            if(this.form!==1)this.focus()
            this.notify('航标 '+this.done+' / '+m.count+'  ·  下一座需要'+forms[next.form]+'形态',3.4)
          }else{
            this.ambush=m.count*2-2
            this.nextWave(this.ambush-this.foes.length)
            this.charge=100;this.immunity=1.32
            if(this.form!==1)this.focus()
            this.notify('航标已连通！清除拦截队，脉冲已充满',4)
            this.fx.wave(pointOn(this.p,.85),0x68fff0,10,.8)
          }
        }else if(this.phase===1)this.notify(g.form!==this.form?'按 '+(g.form+1)+' 切换'+forms[g.form]:'按 C 降低高度',1)
      }
    }else if(m.type==='hold'){
      this.done=Math.floor(this.time)
      if((this.spawnTimer-=dt)<0){
        this.spawnTimer=4.6
        const limit=m.index===4?7:9
        this.nextWave(max(0,min(3,limit-this.foes.length)))
      }
    }else if(m.type==='clear'&&this.done<m.count&&this.foes.length===0){
      this.nextWave(m.count-this.done);this.notify('第二批守卫抵达  ·  按 Q 转向目标',2.8);if(this.form!==1)this.focus()
    }else if(m.type==='boss'&&(this.spawnTimer-=dt)<0&&this.foes.length<3){
      this.nextWave(2);this.spawnTimer=13
    }else if(m.type==='destroy'&&(this.spawnTimer-=dt)<0){
      this.spawnTimer=9
      if(this.foes.filter(f=>!f.tower).length<3)this.nextWave(2)
    }
  }
  step(dt,input){
    if(this.result){
      this.endTime+=dt;this.fx.update(dt,this.bullets)
      return
    }
    this.time+=dt
    this.cool=max(0,this.cool-dt);this.dash=max(0,this.dash-dt)
    this.timeout-=dt;this.immunity-=dt;this.flash-=dt;this.hit-=dt;this.fireTimer-=dt;this.chain-=dt
    this.shot=max(0,this.shot-dt*4.4)
    this.shake=max(0,this.shake-dt*1.15)
    this.charge=min(100,this.charge+dt*6.4)
    this.numbers=this.numbers.filter(n=>(n.t-=dt)>0)
    this.updatePlayer(dt,input)
    this.updateStage(dt)
    this.fx.update(dt,this.bullets)
    if(this.hp<=0||(this.done>=this.m.count&&(!this.ambush||!this.foes.length))){
      this.result=this.hp>0?'win':'lose';this.endTime=0
      if(this.hp<=0){this.fx.explode(pointOn(this.p,2),true);this.hero.root.visible=false}
      else this.bullets=[]
      sound(this.result)
    }
  }
}
