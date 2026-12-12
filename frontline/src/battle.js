import * as T from 'three'
import {makeWorld} from './world.js'
import {V,cast,boxAt,sight,clamp,damp,rand,lerp,resolve,shotClock,rifle,aimRatio} from './math.js'
import {createActor} from './actors.js'
import {createTank,createHeli} from './vehicles.js'
import {FX} from './fx.js'

const zone=V(0,0,-4),axisY=V(0,1,0),BLUE='blue',RED='red'
const forward=(yaw,pitch=0)=>V(0,0,-1).applyEuler(new T.Euler(pitch,yaw,0,'YXZ'))
const flatDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const yawOf=v=>Math.atan2(-v.x,-v.z)
const angleDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const chest=u=>u.pos.clone().add(V(0,u.kind==='heli'?0:u.kind==='tank'?1.55:u.crouch?.91:1.24,0))
const isPerson=u=>u.kind==='person'
export class Battle{
 constructor(id,settings,sound){
  this.id=id;this.settings=settings;this.sound=sound
  this.scene=new T.Scene()
  this.camera=new T.PerspectiveCamera(settings.fov,innerWidth/innerHeight,.045,400)
  this.world=makeWorld(this.scene,id)
  this.fx=new FX(this.scene)
  this.bodies=[];this.vehicles=[];this.boxes=this.world.boxes
  this.events=[];this.bombs=[];this.strikes=[]
  for(const pt of this.world.fires)this.fx.fire(pt,rand(.82,1.12))
  this.inputs={};this.third=settings.third
  this.time=0;this.cap=0;this.kills=0;this.downed=0;this.lives=3;this.score=0;this.killsV=0;this.hit=0;this.hitKill=false;this.kick=0;this.swayX=0;this.swayY=0
  this.shake=0;this.hurt=0;this.damageYaw=0;this.triggers=0;this.main=null;this.msg='';this.messageEnd=0;this.alert=0
  this.total=240;this.result='';this.strikeDelay=0;this.explosions=0
  this.main=this.spawn('person',BLUE,1.6,35)
  this.resetPlayer()
  for(const [x,z] of [[-1,30],[4.8,31],[id===2?-.7:8.6,27]])this.spawn('person',BLUE,x,z)
  for(const [x,z] of [[1.8,2],[6,-3],[-4,-8],[-11,-10],[9,-17],[2,-21],[-4,-31],[16,-7],[-7,-22]])this.spawn('person',RED,x,z)
  this.tank=this.spawn('tank',BLUE,id===1?-9.5:-5.25,id===2?29:24)
  this.enemyTank=this.spawn('tank',RED,id===1?11.5:3.7,-27)
  this.heli=this.spawn('heli',RED,11,-5,12)
  this.refreshGrid()
  for(const u of this.bodies){
   u.root.position.copy(u.pos);u.root.rotation.y=u.yaw
   u.model.update(0,{yaw:0,pitch:0,fire:0,speed:0,dead:false})
  }
  this.updateCam(0)
  this.world.update(0,0,this.main.pos,0);this.fx.update(0,this.camera)
 }
 spawn(kind,team,x,z,y=0){
  const model=kind==='tank'?createTank(team):kind==='heli'?createHeli(team):createActor(team)
  const max=kind==='tank'?440:kind==='heli'?265:team===RED?100:this.bodies.length?160:135
  const u={kind,model,team,root:model.root,pos:V(x,y,z),yaw:team===RED?Math.PI:0,pitch:0,hp:max,max,start:V(x,y,z),
    speed:0,fire:0,crouch:false,dead:false,timer:rand(.4,1.4),reaction:rand(.26,.6),nextThink:0,target:null,burst:0,spawn:0,
    phase:rand(0,6.28),side:Math.random()<.5?1:-1,bias:rand(3.8,11.5),nextMove:0,dir:V(),nav:V(),last:-10,lock:0,seen:-10,shots:0}
  if(kind==='tank'){
   u.box=boxAt(x,1.23,z,3.7,2.46,6.86,{vehicle:u});this.vehicles.push(u);this.boxes.push(u.box)
  }
  this.scene.add(model.root);this.bodies.push(u);return u
 }
 resetPlayer(){
  const u=this.main
  u.pos.copy(u.start);u.hp=u.max;u.yaw=0;u.pitch=this.third?-.022:-.008;u.speed=0;u.dead=false;u.crouch=false;u.fire=0;u.spawn=this.time;u.last=this.time;u.root.visible=true
  Object.assign(this,{ammo:rifle.mag,reserve:192,reload:0,frags:4,fragDelay:0,ads:0,sprint:0,move:0,velocity:V(),rise:0,duck:0,bob:0,nextFoot:0,trigger:false,zoom:false,camLength:3.22,recoilX:0,recoilY:0,nextShot:0,heat:0,hurt:0})
  this.tap=false
 }
 message(text,seconds=1.8){this.msg=text;this.messageEnd=this.time+seconds}
 turn(mx,my){
  const u=this.main
  if(u.dead)return
  const sens=this.settings.sense*.0021*aimRatio(this.settings.fov,this.camera.fov)
  u.yaw-=mx*sens;u.pitch=clamp(u.pitch-my*sens,-1.36,1.39)
  this.swayX=clamp(this.swayX+mx*.00032,-.035,.035);this.swayY=clamp(this.swayY+my*.00032,-.035,.035)
 }
 key(code,down){
  const p=this.main
  if(down&&!this.inputs[code]&&!p.dead){
   if(code==='KeyV'){this.third=!this.third;this.settings.third=this.third;this.message(this.third?'第三人称':'第一人称',1)}
   if(code==='KeyR')this.reloadNow()
   if(code==='Space'&&this.rise===0&&!this.ducking)this.rise=6.85
   if(code==='KeyG'&&this.frags>0&&this.time>=this.fragDelay)this.toss()
   if(code==='KeyQ'&&this.time>=this.strikeDelay)this.callStrike()
  }
  this.inputs[code]=down
 }
 reloadNow(){
  if(this.reload||this.ammo===rifle.mag||this.main.dead)return
  if(this.reserve<=0){this.message('靠近 A 点补给弹药');return}
  this.reload=rifle.load;this.sound.play('reload')
 }
 // Walkable cells are recomputed after a wall collapse.
 refreshGrid(){
  const field=new Int16Array(101*101).fill(30000),q=[46*101+50]
  for(const b of this.boxes){
    if(b.gone||b.min.y>1.62)continue
    const x0=Math.max(0,Math.ceil(b.min.x+49.56)),x1=Math.min(100,Math.floor(b.max.x+50.44))
    for(let z=Math.max(0,Math.ceil(b.min.z+49.56));z<=Math.min(100,b.max.z+50.44);z++){
      for(let x=x0;x<=x1;x++)field[z*101+x]=-1
    }
  }
  field[q[0]]=0
  for(let head=0;head<q.length;head++){
   let cell=q[head]
   for(const d of [1,-1,101,-101]){
    const j=cell+d
    if(field[j]===30000&&Math.abs((cell%101)-(j%101))<=1){field[j]=field[cell]+1;q.push(j)}
   }
  }
  this.nav=field;this.gridAt=this.time
 }
 walk(u,dt){
  if(u.nextMove<this.time){
   u.nextMove=this.time+rand(.15,.24)
   const d=flatDist(u.pos,zone),i=Math.round(u.pos.x)+50+101*(Math.round(u.pos.z)+50)
   const toward=zone.clone().sub(u.pos).setY(0).normalize()
   if(d>u.bias+1.8){
    let best=99999,goal=-1
    for(const off of [1,-1,101,-101,100,-100,102,-102,2,-2,202,-202]){
     let cost=this.nav[i+off]
     if(cost<0)continue
     let z=Math.floor((i+off)/101)-50,x=(i+off)%101-50
     const diff=V(x-u.pos.x,0,z-u.pos.z)
     const distance=diff.length()
     if(distance<.01||cast(this.boxes,V(u.pos.x,.79,u.pos.z),diff.normalize(),distance,.32).target)continue
     cost+=distance*.34+rand(0,.26)
     if(cost<best){best=cost;goal=i+off}
    }
    if(goal>=0)toward.copy(V(goal%101-50,0,Math.floor(goal/101)-50).sub(u.pos)).normalize()

   }else{
    toward.multiplyScalar((d-u.bias)*.5).add(V(-Math.sin(u.phase+this.time*.87),0,Math.cos(u.phase+this.time*.87)))
   }
   for(const other of this.bodies)if(other!==u&&!other.dead&&isPerson(other)&&flatDist(u.pos,other.pos)<1.75)toward.add(u.pos.clone().sub(other.pos).multiplyScalar(.95))
   const slow=u.target&&this.time>3
   u.nav.copy(toward).normalize().multiplyScalar(slow?(Math.sin(this.time*1.87+u.phase)>.13?1.56:0):d>10?3.55:1.63)
   if(slow&&u.nav.lengthSq()<.1&&Math.sin(this.time+u.phase)<-.42)u.crouch=true;else u.crouch=false
  }
  const old=u.pos.clone()
  u.dir.lerp(u.nav,1-Math.exp(-dt*6))
  u.pos.addScaledVector(u.dir,dt)
  resolve(u.pos,this.boxes,.34)
  u.speed=old.distanceTo(u.pos)/dt
 }
 playerStep(dt){
  const u=this.main,k=this.inputs
  if(u.dead)return
  this.ducking=!!(k.KeyC||k.ControlLeft);u.crouch=this.ducking
  this.duck=damp(this.duck,this.ducking?1:0,14,dt)
  if(this.reload>0){
    this.reload=Math.max(0,this.reload-dt)
    if(!this.reload){let delta=Math.min(this.reserve,rifle.mag-this.ammo);this.reserve-=delta;this.ammo+=delta}
  }
  const x=(k.KeyD?1:0)-(k.KeyA?1:0),z=(k.KeyS?1:0)-(k.KeyW?1:0)
  const running=k.ShiftLeft&&z<0&&!this.ducking&&!this.zoom&&!this.trigger&&!this.reload
  this.ads=damp(this.ads,this.zoom&&!this.reload?1:0,19,dt);this.sprint=damp(this.sprint,running?1:0,12,dt)
  const desired=V(x,0,z).normalize().applyAxisAngle(axisY,u.yaw).multiplyScalar((running?7.6:this.ducking?2.15:4.5)*(1-this.ads*.47))
  this.velocity.lerp(desired,1-Math.exp(-dt*(this.rise!==0?4:15)))
  const old=u.pos.clone()
  this.rise-=15.8*dt;u.pos.addScaledVector(this.velocity,dt);u.pos.y+=dt*this.rise
  if(u.pos.y<=0){u.pos.y=0;this.rise=0}
  if(this.rise<0){
   for(const b of this.boxes){
    if(b.gone||old.y<b.max.y-.02||u.pos.y>=b.max.y)continue
    if(Math.abs(u.pos.x-b.x)<b.w*.5+.24&&Math.abs(u.pos.z-b.z)<b.d*.5+.24){
      u.pos.y=b.max.y;this.rise=0
    }
   }
  }
  resolve(u.pos,this.boxes,.32,1.73-this.duck*.42)
  u.speed=Math.min(8,flatDist(old,u.pos)/dt)
  if(Math.abs(u.pos.x-old.x)<1e-6)this.velocity.x=0
  if(Math.abs(u.pos.z-old.z)<1e-6)this.velocity.z=0
  if(u.speed<.1)this.sprint=damp(this.sprint,0,44,dt)
  this.move=damp(this.move,clamp(u.speed/4.25),14,dt);this.bob+=dt*u.speed*2.3
  if(u.speed>.65&&this.rise===0&&this.time>this.nextFoot){
    this.nextFoot=this.time+clamp(1.84/u.speed,.275,.56)
    this.sound.play('step')
  }
  if(this.time-u.last>4.3)u.hp=Math.min(u.max,u.hp+dt*16)
  if(this.reserve<80&&flatDist(u.pos,zone)<8)this.reserve=160
 }
 updateCam(dt){
  const c=this.camera,p=this.main
  const shake=this.shake*this.settings.shake,dead=p.dead
  const shoulder=this.third||dead
  const stride=this.move*(1-this.ads*.88)*(p.pos.y===0?1:0)
  this.eye=p.pos.clone().add(V(0,1.625-this.duck*.44+Math.sin(this.bob)*.026*stride,0))
  c.fov=lerp(this.settings.fov+this.sprint*6,this.third?43:34,this.ads);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()
  c.rotation.set((dead?-.19:p.pitch)+rand(-1,1)*shake*.018+this.recoilY,p.yaw+rand(-1,1)*shake*.011+this.recoilX,(Math.cos(this.bob*.5)*.009*stride+shake*rand(-.02,.02)),'YXZ')
  if(shoulder){
    const delta=V(dead?0:lerp(.79,.57,this.ads),dead?.09:lerp(.46,.16,this.ads),dead?3.65:lerp(2.54,1.58,this.ads)).applyQuaternion(c.quaternion)
    const length=delta.length();delta.normalize()
    const test=cast(this.boxes,this.eye,delta,length,.19)
    this.camLength=Math.min(test.dist,damp(this.camLength,test.dist,14,dt))
    c.position.copy(this.eye).addScaledVector(delta,this.camLength)
    c.position.y=Math.max(.18,c.position.y)
  }else c.position.copy(this.eye)
  this.fp=!dead&&(!shoulder||this.camLength<.63)
  p.root.visible=!this.fp
  c.updateMatrixWorld()
 }
 aimRay(spread=0){
  const v=V(0,0,-1).applyQuaternion(this.camera.quaternion)
  if(spread>0){
    const a=rand(0,Math.PI*2),r=Math.sqrt(Math.random())*spread
    v.add(V(Math.cos(a)*r,Math.sin(a)*r,0).applyQuaternion(this.camera.quaternion)).normalize()
  }
  let start=this.camera.position.clone(),res=this.trace(start,v,180,this.main)
  if(this.third){
   const origin=this.eye.clone().add(V(.16,-.15,0).applyAxisAngle(axisY,this.main.yaw))
   const delta=res.pos.clone().sub(origin),len=delta.length()
   res=this.trace(origin,delta.normalize(),len+.05,this.main)
  }
  return res
 }
 trace(o,d,max,u){
  let res=cast(this.boxes,o,d,max,0,u.box)
  res.unit=res.target?.vehicle
  for(const b of this.bodies){
   if(b===u||b.dead||b.team===u.team||b.kind==='tank')continue
   let t,y
   if(isPerson(b)){
    const h=b.crouch?1.34:1.81
    t=sight(o,d,res.dist,boxAt(b.pos.x,b.pos.y+h*.5,b.pos.z,.67,h,.63))
    y=o.y+d.y*t-b.pos.y+(b.crouch?.43:0)
   }else{
    const rayOrigin=o.clone().sub(b.pos).applyAxisAngle(axisY,-b.yaw)
    const rayDir=d.clone().applyAxisAngle(axisY,-b.yaw)
    t=sight(rayOrigin,rayDir,res.dist,boxAt(0,0,-.18,2.65,2.72,6.75))
   }
   if(t<res.dist)res={dist:t,pos:o.clone().addScaledVector(d,t),unit:b,mult:y>1.46?rifle.head:y<.73?rifle.leg:1}
  }
  return res
 }
 shoot(){
  if(this.ammo<=0||this.reload||this.main.dead)return false
  const p=this.main
  const spread=(.0003+this.heat*.0056+this.move*.008)*(1-this.ads*.78)
  const res=this.aimRay(spread)
  this.ammo--;this.triggers++;p.fire=1
  const from=this.eye.clone().add(V(.13,-.19,-.86).applyQuaternion(this.camera.quaternion))
  this.sound.play('fire');this.fx.tracer(from,res.pos,BLUE,false)
  if(!this.fp)this.fx.flash(from,.72)
  this.recoilY+=.0062*(1-this.ads*.39);this.recoilX+=.002*Math.sin(this.triggers*.93)
  this.heat=clamp(this.heat+.31);this.shake=Math.max(this.shake,.095)
  if(res.unit&&res.unit.team!==BLUE){
    const b=res.unit
    this.damage(b,isPerson(b)?rifle.power(res.dist)*res.mult:b.kind==='heli'?12:3.8,p)
  }else if(res.dist<175){
    this.fx.impact(res.pos);if(res.target?.house)this.damageWall(res.target,22)
    if(Math.random()<.5)this.sound.play('impact',res.pos)
  }
  if(!this.ammo)this.reloadNow()
  return !!this.ammo
 }

 damageWall(box,damage){
  if(box.gone)return
  box.hp-=damage
  if(box.hp<=0){
   this.world.breakPart(box,this.fx)
   this.dirtyGrid=true
  }
 }
 damage(b,amount,by){
  if(b.dead||b.team===by.team)return
  if(b===this.main){
    if(this.time-b.spawn<3.3)return
    this.hurt=1;this.shake=Math.max(this.shake,.54)
    this.damageYaw=yawOf(by.pos.clone().sub(b.pos));this.sound.play('hurt')
  }
  b.hp=Math.max(0,b.hp-amount);b.last=this.time
  if(by===this.main){
   this.hit=.19;this.hitKill=!b.hp
   this.sound.play(b.hp?'hit':'kill')
  }
  if(b.hp>0)return
  b.dead=true;b.died=this.time;b.target=null;b.speed=0;b.fire=0
  if(by===this.main){
   this.kills++
   if(!isPerson(b))this.killsV++
   const bonus=isPerson(b)?100:350
   this.score+=bonus
   this.events.unshift({text:(isPerson(b)?'击倒敌军':b.kind==='tank'?'摧毁装甲':'击落直升机')+'   +'+bonus,at:this.time})
   this.events.length=Math.min(4,this.events.length)
  }
  if(b===this.main){
   this.lives--;this.downed++;this.trigger=this.zoom=this.tap=false;this.ads=0
   if(this.lives===0)this.result='lose'
  }else if(!isPerson(b)){
   this.explode(chest(b),1.65,by,0)
   if(b.kind==='tank')this.fx.fire(chest(b),1.3)
  }
 }
 explode(pos,size,by,power){
  this.explosions++
  this.fx.blast(pos,size);this.sound.play('boom',pos)
  const radius=6.9*size
  this.shake=Math.max(this.shake,clamp(1.72*size/(1+pos.distanceTo(this.main.pos)*.17),0,1.28))
  if(power===0)return
  for(const b of this.bodies){
    if(b.dead||b.team===by.team)continue
    const distance=Math.max(0,pos.distanceTo(chest(b))-(isPerson(b)?0:2.36))
    if(distance<radius)this.damage(b,power*(1-distance/radius)*(b===this.main?.68:1),by)
  }
  for(const b of this.boxes)if(b.house&&!b.gone){
   const d=Math.hypot(Math.max(0,Math.abs(pos.x-b.x)-b.w/2),Math.max(0,Math.abs(pos.z-b.z)-b.d/2),Math.max(0,Math.abs(pos.y-b.y)-b.h/2))
   if(d<radius)this.damageWall(b,(by===this.main?330:134)*size*(1-d/radius))
  }
 }
 toss(){
  this.frags--;this.fragDelay=this.time+.92
  const mesh=new T.Mesh(new T.SphereGeometry(.101,10,7),new T.MeshStandardMaterial({color:0x525546}))
  mesh.position.copy(this.eye)
  const vel=forward(this.main.yaw,this.main.pitch).multiplyScalar(17);vel.y+=4.7
  this.bombs.push({mesh,vel,fuse:this.time+1.78});this.scene.add(mesh)
  this.sound.play('grenade')
 }
 callStrike(){
  const res=this.aimRay()
  if(res.dist>128||Math.abs(res.pos.x)>58||Math.abs(res.pos.z)>64){
   if(this.main.pitch>.23){this.message('目标超出支援范围');return}
   res.pos.copy(this.main.pos).addScaledVector(forward(this.main.yaw),clamp(flatDist(this.main.pos,zone),16,42))
   res.pos.set(clamp(res.pos.x,-47,47),0,clamp(res.pos.z,-48,48))
  }
  this.strikeDelay=this.time+14;this.sound.play('ping')
  this.strikes.push({pos:res.pos,at:this.time+1.35,track:res.unit})
  this.message('空中支援已确认',1.26)
 }
 effectsStep(dt){
  for(let j=this.bombs.length-1;j>=0;j--){
   const {vel,mesh,fuse}=this.bombs[j]
   vel.y-=13*dt
   const pos=mesh.position,dir=vel.clone().normalize(),step=vel.length()*dt
   const hit=cast(this.boxes,pos,dir,step)
   if(hit.dist<step){
    pos.copy(hit.pos).addScaledVector(dir,-.04)
    if(hit.target)vel.multiplyScalar(-.33)
    else{vel.multiplyScalar(.63);vel.y=Math.abs(vel.y)*.58}
   }else pos.addScaledVector(vel,dt)
   if(pos.y<.095){pos.y=.095;vel.y=Math.abs(vel.y)*.37}
   if(this.time>fuse){
    this.explode(pos,1.15,this.main,210);this.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();this.bombs.splice(j,1)
   }
  }
  for(let j=this.strikes.length-1;j>=0;j--){
    const strike=this.strikes[j]
    if(strike.track&&!strike.track.dead)strike.pos.copy(chest(strike.track))
    if(this.time>strike.at){
      this.fx.tracer(strike.pos.clone().add(V(6,49,-8)),strike.pos,BLUE,true)
      this.explode(strike.pos,1.53,this.main,480)
      this.strikes.splice(j,1)
    }
  }
 }
 chooseTarget(u){
  const start=chest(u)
  let choice=null,score=Infinity
  for(const t of this.bodies){
   if(t.dead||t.team===u.team||t.kind==='heli'&&u.kind==='tank')continue
   const delta=chest(t).sub(start),dist=delta.length()
   let weight=dist*(t===this.main?.87:isPerson(t)?1:t.kind==='tank'?1.6:1.9)
   if(u.target===t)weight*=.86
   if(weight>=score||dist>84)continue
   const res=cast(this.boxes,start,delta.normalize(),dist-.1,0,u.box)
   if(!res.target||res.target.vehicle===t){choice=t;score=weight}
  }
  if(choice!==u.target){
   u.target=choice;u.shots=0;u.burst=0
   u.timer=Math.max(u.timer,this.time+rand(.42,1.15))
  }
  u.nextThink=this.time+rand(.19,.34)
 }
 attack(u,t){
  if(this.time<u.timer)return
  const tank=u.kind==='tank',heli=u.kind==='heli'
  const start=isPerson(u)?chest(u).add(V(.105,.16,-.76).applyEuler(new T.Euler(u.pitch,u.yaw,0,'YXZ'))):u.model.muzzle.getWorldPosition(V())
  const end=chest(t),d=start.distanceTo(end)
  if(tank){
   u.timer=this.time+rand(4.75,7.2)
   end.x+=rand(-4.8,4.8);end.z+=rand(-3.8,3.8);end.y=.21
  }else{
   if(u.burst<=0)u.burst=heli?7:Math.floor(rand(3,6))
   u.burst--
   u.timer=this.time+(u.burst>0?rand(.095,.16):heli?rand(3.7,6):rand(1.12,2.31))
   const acc=t===this.main?.18:u.team===RED?.29:.34
   const miss=u.shots<1||Math.random()>acc
   const width=(heli?.95:.66)+d*.027
   if(miss){end.x+=rand(.45,width)*Math.sign(Math.random()-.5);end.y+=rand(-.86,.73);end.z+=rand(-width,width)}
   else{end.y+=rand(-.22,.25)}
  }
  u.fire=1;u.shots++;u.seen=this.time
  if(heli&&t===this.main&&u.shots%7===2)this.alert=this.time+1.2
  const dir=end.clone().sub(start).normalize()
  const hit=this.trace(start,dir,tank?start.distanceTo(end):92,u)
  this.fx.flash(start,tank?2.35:heli?1:.7)
  this.fx.tracer(start,hit.pos,u.team,tank||heli)
  this.sound.play(tank?'tank':heli?'heli':'npc',start)
  if(tank)this.explode(hit.pos,1.21,u,54)
  else if(hit.unit&&!hit.unit.dead){
   const v=hit.unit
   this.damage(v,isPerson(v)?(v===this.main?rand(5,9):u.team===RED?8:14):v.kind==='tank'?.7:1.15,u)
  }else if(hit.dist<91){
    this.fx.impact(hit.pos)
    if(hit.target?.house)this.damageWall(hit.target,8)
  }
 }
 aiStep(u,dt){
  const now=this.time,red=u.team===RED
  if(u.dead){
   const age=now-u.died
   if(u.kind==='heli'&&!u.landed){
    u.pos.y=Math.max(1.1,u.pos.y-dt*age*11)
    u.root.rotation.z+=dt*1.3;u.root.rotation.y+=dt*1.72
    if(u.pos.y<=1.1){u.landed=true;this.explode(u.pos,1.35,this.main,0);this.fx.fire(u.pos,1.1)}
   }
   if(!isPerson(u)||u===this.main)return
   if(age>5)u.root.visible=false
   if(age>(red?17:11)&&now<this.total-8){
    u.dead=false;u.root.visible=true;u.hp=u.max;u.spawn=now;u.pos.set(rand(-9,9),0,red?-42:36)
    u.dir.set(0,0,0);u.nav.set(0,0,0);u.timer=now+.9;u.nextThink=0
   }
   return
  }
  if(isPerson(u))this.walk(u,dt)
  else if(u.kind==='heli'){
    u.pos.set(Math.sin(now*.185+.84)*14,11.8+Math.sin(now*.49)*2.42,-12+Math.cos(now*.185)*7.4)
    u.root.rotation.z=Math.cos(now*.62)*.113;u.speed=11
  }else{
    const z0=u.pos.z
    const end=red?-17.4:this.id===2?17.4:15.7
    u.pos.z=damp(z0,end,.117,dt);u.speed=Math.abs(u.pos.z-z0)/dt
    u.box.z=u.pos.z;u.box.min.z=u.pos.z-3.43;u.box.max.z=u.pos.z+3.43
  }
  if(now>=u.nextThink)this.chooseTarget(u)
  const t=u.target
  if(t&&!t.dead){
    const dir=chest(t).sub(chest(u)),angle=yawOf(dir)
    if(u.kind==='tank')u.turret=(u.turret||0)+angleDiff(u.yaw+(u.turret||0),angle)*(1-Math.exp(-dt*3))
    else u.yaw+=angleDiff(u.yaw,angle)*(1-Math.exp(-dt*(u.kind==='heli'?2.4:9)))
    u.pitch=damp(u.pitch,Math.atan2(dir.y,Math.hypot(dir.x,dir.z)),7,dt)
    if(Math.abs(angleDiff(u.yaw+(u.turret||0),angle))<.35)this.attack(u,t)
  }else if(isPerson(u)&&u.dir.length()>.2)u.yaw+=angleDiff(u.yaw,yawOf(u.dir))*(1-Math.exp(-dt*7))
 }
 step(dt){
  this.time+=dt
  const p=this.main
  if(p.dead&&this.time-p.died>=3&&this.lives>0)this.resetPlayer()
  this.playerStep(dt)
  this.hurt=Math.max(0,this.hurt-dt*1.9);this.hit=Math.max(0,this.hit-dt)
  for(const [key,rate] of [['shake',6.8],['swayX',11],['swayY',11],['recoilY',11],['recoilX',11],['heat',4.1]])this[key]*=Math.exp(-rate*dt)
  if(this.inputs.ArrowLeft||this.inputs.ArrowRight||this.inputs.ArrowUp||this.inputs.ArrowDown)this.turn(((+!!this.inputs.ArrowRight)-(+!!this.inputs.ArrowLeft))*dt*820,((+!!this.inputs.ArrowDown)-(+!!this.inputs.ArrowUp))*dt*650)
  this.updateCam(dt)
  if((this.trigger||this.tap||this.inputs.KeyF)&&!p.dead&&!this.reload){
   if(!this.ammo)this.reloadNow()
   else this.nextShot=shotClock(this.time,this.nextShot,()=>this.shoot())
  }else this.nextShot=Math.max(this.time,this.nextShot)
  this.tap=false
  this.effectsStep(dt)
  if(this.dirtyGrid||this.time<24&&this.time-this.gridAt>1){this.refreshGrid();this.dirtyGrid=false}
  for(const u of this.bodies){
   if(u!==p)this.aiStep(u,dt)
   u.root.position.copy(u.pos)
   if(!u.dead||u.kind!=='heli')u.root.rotation.y=u.yaw
   if(u.root.visible)u.model.update(dt,{speed:u.speed,aim:u.pitch,fire:u.fire,dead:u.dead,crouch:u.crouch,yaw:u.turret||0,pitch:u.pitch})
   u.fire*=Math.exp(-dt*15)
  }
  this.inZone=flatDist(p.pos,zone)<=8&&!p.dead
  this.contested=this.bodies.some(u=>u.team===RED&&isPerson(u)&&!u.dead&&flatDist(u.pos,zone)<7.9)
  this.cap=clamp(this.cap+dt*(this.inZone?(this.contested?.027:.078):-.012))
  if(this.cap>=1){this.result='win';this.score+=1000}
  if(this.time>this.total&&!this.result)this.result='lose'
  this.world.update(dt,this.time,p.pos,this.cap)
  this.fx.update(dt,this.camera)
  this.sound.update(dt,this.camera,this.heli.dead?null:this.heli.pos,this.tank.dead?null:this.tank.pos)
 }
 dispose(){
  const mats=new Set(),geos=new Set()
  this.scene.traverse(o=>{
   if(o.isLight)o.shadow?.dispose()
   if(o.geometry)geos.add(o.geometry)
   if(o.material)for(const m of [].concat(o.material))mats.add(m)
  })
  for(const g of geos)g.dispose()
  for(const m of mats)m.dispose()
 }
}
