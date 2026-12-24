// Read-only broadcast camera. All shot lengths use wall time, including
// spectating a host running at a different simulation rate.
import {DEFS} from './sim.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const ready=e=>!!e&&e.hp>0&&!e.down&&!e.evac&&!e.submerged&&e.deck!=='parked'&&!(e.progress<1)
const human=e=>ready(e)&&!DEFS[e.kind].building&&DEFS[e.kind].damage>0&&e.kind!=='usv'
const faction=e=>e.team?'红方':'蓝方'
const pitch=.693,sin=Math.sin(pitch),cos=Math.cos(pitch)
const center=e=>(e.y||0)+DEFS[e.kind].height*.48
const scale=e=>e.id==null?e.radius||20:Math.max(DEFS[e.kind].length||0,DEFS[e.kind].r*2)
const landmark=e=>e.kind==='hq'||e.kind==='carrier'||e.kind==='destroyer'||e.kind==='dock'||e.kind==='airfield'
const cameraLabel=e=>faction(e)+' · '+DEFS[e.kind].name
const duration=5.5

// A perspective shot must be looking past the cover, not into its back.
// Use the same cylinder dimensions as the map, including forest stands.
// For the oblique command camera the sight line rises at a fixed angle.
function visible(world,units,e,target){
  const x=e.x,z=e.z,dx=target?target.x-x:0,dz=target?target.z-z:240
  const y=target?(e.y||0)+DEFS[e.kind].eye:center(e)
  const dy=target?center(target)-y:dz*Math.tan(pitch)
  const length=dx*dx+dz*dz||1
  function blocks(o,r,top){
    if(top<Math.min(y,y+dy))return false
    const a=o.x-x,b=o.z-z,t=clamp((a*dx+b*dz)/length,0,1)
    const offset=(a-t*dx)**2+(b-t*dz)**2
    if(offset>=r*r)return false
    const reach=Math.sqrt((r*r-offset)/length)
    return y+dy*clamp(t+(dy>0?-reach:reach),0,1)<top
  }
  for(const o of world.map?.obstacles||[]){
    if(blocks(o,o.r*(o.soft?.84:1.02),o.soft?12:o.h*1.07))return false
  }
  for(const u of units.values()){
    if(u.id===e.id||u.id===target?.id||!ready(u))continue
    const def=DEFS[u.kind]
    if(def.building||u.naval){
      if(blocks(u,u.naval?def.width*.56:def.r*.83,(u.y||0)+def.height*.87))return false
    }
  }
  if(target)for(const t of world.map?.trees||[])if(blocks(t,t.r+6,t.h))return false
  return true
}

export class Director {
  constructor(game){
    this.a=game
    this.active=false
    this.label='自由视角'
  }
  start(){
    if(this.active||this.a.observing===false)return
    this.active=true
    this.clock=this.age=this.nextReview=0
    this.cut=0;this.final=this.blocked=false
    this.frame=this.shot=this.urgent=null
    this.units=new Map()
    this.signals=[]
    this.fired=new Map()
    this.recent=new Map()
    this.label='战场全景'
    if(this.a.state)this.update(this.a.state,0)
  }
  stop(){
    if(!this.active)return
    this.active=false
    const w=this.a.world
    if(w.view.fps){
      const unit=this.units.get(w.view.fps)
      this.overhead()
      if(unit)this.compose(unit,null,0,true)
    }
    this.units.clear()
    this.signals.length=0;this.fired.clear();this.recent.clear()
    this.frame=this.shot=null
    this.label='自由视角'
  }
  overhead(){
    const w=this.a.world
    this.a.ids=[]
    if(w.view.fps){
      w.leave()
      this.a.hud.mode()
    }
  }
  observe(s){
    if(!this.active||this.frame===s||this.final)return
    const old=this.units
    this.units=new Map(s.entities.map(e=>[e.id,e]))
    const add=(unit,weight,caption,enemy)=>{
      if(!unit||!DEFS[unit.kind])return
      this.signals.push({unit,enemy,weight,caption,at:this.clock})
    }
    for(const u of s.entities){
      const before=old.get(u.id),loss=before?.hp-u.hp
      if(loss>0)add(u,Math.min(28,loss*.09)+Math.min(22,loss/u.maxHp*40),u.kind==='hq'?'基地告急':'防线受击')
    }
    // Some transports repeat the latest snapshot while simulation is paused.
    if(this.frame?.events!==s.events&&(this.frame?.time!==s.time||!this.frame?.events?.length)){
      for(const e of s.events||[]){
        const source=this.units.get(e.id),target=this.units.get(e.target)
        if(e.type==='shot'||e.type==='missileLaunch'||e.type==='grenadeThrow'){
          const launch=e.type!=='shot'
          if(target)this.fired.set(e.id,{at:this.clock,target:e.target})
          add(source,launch?11:3+(e.damage||0)*.035,launch?'远程打击':'火力交锋',target)
          if(!launch)add(target,4+(e.damage||0)*.045,'火力交锋',source)
        }else if(e.type==='missileBlast'||e.type==='grenadeBlast'){
          add(target||{...e,id:null},Math.min(76,12+(e.damage||0)*.13),e.bomb?'空袭目标':e.torpedo?'鱼雷命中':'火力覆盖')
        }else if(e.type==='death'){
          const wreck={...e,hp:0}
          if(!DEFS[e.kind])continue
          const important=landmark(e)
          const signal={unit:wreck,weight:important?170:DEFS[e.kind].air?57:scale(e)>5?31:12,
            caption:DEFS[e.kind].name+(scale(e)<1?'阵亡':'被击毁'),at:this.clock}
          this.signals.push(signal)
          if(important&&(!this.urgent||e.kind==='hq'||this.urgent.unit.kind!=='hq'))this.urgent=signal
        }else if(e.type==='intercept'||e.type==='flare')add(source,14,'拦截来袭')
        else if(e.type==='special'&&e.troops)add(source,42,'抢滩登陆')
        else if(e.type==='rescue')add(source,10,'战地救援')
      }
    }
    this.frame=s
    this.signals=this.signals.slice(-240).filter(p=>this.clock-p.at<3.6)
    for(const [id,event] of this.fired)if(this.clock-event.at>3)this.fired.delete(id)
  }
  target(e){
    const t=this.units.get(this.fired.get(e.id)?.target)??this.units.get(e.target)
    if(!ready(t)||t.team===e.team)return
    const d=DEFS[e.kind]
    if(d2(t,e)<(Math.max(d.range,d.launchRange||0)+DEFS[t.kind].r)**2)return t
  }
  // Aggregate persistent exchanges and the fading impact marks into one
  // candidate per participant. Neighbours add heat without pulling the camera
  // halfway between two distant fronts.
  candidates(){
    const sites=new Map()
    const add=(unit,weight,caption,enemy,combat=true)=>{
      if(!unit||unit.submerged)return
      const key=unit.id??unit
      let p=sites.get(key)
      if(!p)sites.set(key,p={unit,weight:0,best:0,combat:false})
      if(weight>p.best){p.caption=caption;p.best=weight}
      if(enemy&&enemy.team!==unit.team)p.enemy=enemy
      p.combat||=combat;p.weight+=weight
    }
    // The opening snapshot precedes the first targeting tick. Start on the
    // nearest forward formations rather than missing their first salvo.
    if(!this.cut){
      const forces=[...this.units.values()].filter(e=>human(e)&&!e.air)
      for(const e of forces){
        let other,nearest=e.naval?1200**2:290**2
        for(const u of forces){
          if(u.team===e.team||!!u.naval!==!!e.naval)continue
          const dist=d2(e,u)
          if(dist<nearest){other=u;nearest=dist}
        }
        if(other)add(e,8+Math.min(15,scale(e)*.85),'前线接敌',other)
      }
    }
    for(const p of this.signals){
      const weight=p.weight*Math.exp((p.at-this.clock)*.95)
      if(weight>.7)add(this.units.get(p.unit.id)||p.unit,weight,p.caption,this.units.get(p.enemy?.id))
    }
    for(const m of this.frame.missiles||[]){
      const target=this.units.get(m.target)
      if(!ready(target)||m.lost)continue
      const eta=Math.sqrt(d2(target,m))/Math.max(1,Math.hypot(m.vx,m.vz))
      if(eta<3.5)add(target,46-eta*9,m.torpedo?'鱼雷逼近':'飞弹来袭')
    }
    for(const e of this.units.values()){
      if(!ready(e))continue
      const enemy=this.target(e)
      if(enemy){
        add(e,6+(e.cooldown<.7?3:0),'火力交锋',enemy)
        add(enemy,enemy.kind==='hq'?26:5,enemy.kind==='hq'?'基地告急':'前线交火',e)
      }
      if(e.deck==='takeoff'||e.deck==='landing')add(e,32,e.deck==='takeoff'?'弹射起飞':'航母回收')
      else if(e.kind==='hq'||e.kind==='carrier')add(e,e.kind==='carrier'?10:8,'',null,false)
      else if(human(e)&&e.moving)add(e,e.air?(e.order==='idle'?4:9):e.naval?7:5,'',null,false)
    }
    const ranked=[...sites.values()]
    for(const p of ranked){
      let crowd=0
      if(p.combat)for(const q of ranked){
        if(q===p||!q.combat)continue
        const dist=d2(p.unit,q.unit)
        if(dist<240**2)crowd+=Math.min(24,q.weight)*.43*(1-dist/240**2)
      }
      const age=this.clock-(this.recent.get(p.unit.id)??-100)
      const novelty=age<10?.42:age<20?.78:1
      const side=p.unit.team!==this.a.team&&this.cut>0?1.15:1
      p.score=(p.weight+Math.min(90,crowd)+(p.combat?10:0))*novelty*side
    }
    return ranked.sort((a,b)=>b.score-a.score)
  }
  choose(ranked,fps){
    const world=this.a.world
    if(!fps)return ranked.find(p=>visible(world,this.units,p.unit))||ranked[0]
    let choice,score=0
    for(const p of ranked){
      const u=p.unit
      if(!human(u)||u.hp<u.maxHp*.12||!world.units.has(u.id))continue
      const target=this.target(u)
      const idle=!target
      if(idle&&!u.air&&(!u.moving||u.naval))continue
      if(idle&&p.combat&&!u.air)continue
      let weight=p.score*(u.kind==='submarine'?.36:1)
      if(target){
        const range=Math.sqrt(d2(target,u))
        const bearing=Math.atan2(target.x-u.x,target.z-u.z)
        if(u.air&&Math.abs(angle(bearing-u.yaw))>1.2)continue
        weight*=clamp(scale(target)*35/Math.max(range,1),.15,1.5)
        if(this.fired.has(u.id))weight*=1.6
        if(range>scale(target)*230)weight*=.13
      }else if(u.deck==='takeoff')weight*=2
      else weight*=.55
      if(weight<=score)continue
      if(target&&!visible(world,this.units,u,target))continue
      choice={...p,enemy:target};score=weight
    }
    return choice
  }
  show(p,fps){
    const u=p.unit,w=this.a.world
    const previous=this.shot
    this.cut++;this.age=0;this.urgent=null;this.blocked=false
    this.a.team=w.team=u.team??this.a.team
    this.shot={...p,fps,missing:0}
    this.recent.set(u.id,this.clock)
    if(fps){
      this.a.ids=[u.id]
      w.enter(u)
      this.aim(u,p.enemy,0,true)
      this.a.hud.mode()
      this.label=cameraLabel(u)+'视角'
    }else{
      this.overhead()
      this.label=p.caption||cameraLabel(u)
      const jump=!previous||previous.fps||d2(u,previous.unit)>Math.min(180,w.width*.32)**2
      this.compose(u,p.enemy,0,jump)
    }
  }
  // Fit physical hull lengths and altitude in the orthographic projection.
  // Large ranges are deliberately cut to the impact rather than rendering
  // two unrecognisable specks separated by several kilometres of empty field.
  compose(u,t,dt,cut){
    const w=this.a.world,v=w.view,aspect=w.w/w.h
    const size=scale(u)
    let x=u.x,z=u.z-center(u)*cos/sin
    let height=Math.max(45,1.35*size,1.83*size/aspect,u.air?135:0,u.kind==='hq'?123:0)
    if(t&&d2(t,u)<Math.max(156,Math.min(600,(size+scale(t))*9))**2){
      const tz=t.z-center(t)*cos/sin
      const margin=(size+scale(t))*.65
      height=Math.max(height,(Math.abs(x-t.x)+margin)*1.42/aspect,(Math.abs(z-tz)*sin+margin)*1.58)
      x=(x+t.x)*.5;z=(z+tz)*.5
    }else{
      x+=(u.vx||0)*.19
      z+=((u.vz||0)-(u.vy||0)*cos/sin)*.19
    }
    if(this.shot?.combat)height*=1.13
    height*=1+.075*Math.cos(Math.PI*clamp(this.age/duration,0,1))
    const zoom=clamp(clamp(48/aspect,31,47)/height,.003,5.2)
    const blend=cut?1:1-Math.exp(-dt*(u.air?9:4))
    v.zoom*=Math.exp(Math.log(zoom/v.zoom)*(cut?1:1-Math.exp(-dt*2.5)))
    w.focus(v.x+(x-v.x)*blend,v.z+(z-v.z)*blend)
    w.lens()
  }
  aim(u,t,dt,cut){
    const v=this.a.world.view,deck=!!u.deck
    let yaw=u.air||u.naval?u.yaw:u.aim
    let up=deck?-.035:u.air?(u.pitch||0)-.21:u.naval?-.095:-.04
    let zoom=false
    if(t&&!deck){
      const carrier=u.kind==='carrier',c=Math.cos(u.yaw),s=Math.sin(u.yaw)
      const dx=t.x-u.x-(carrier?17.6*c-11.2*s:0)
      const dz=t.z-u.z+(carrier?17.6*s+11.2*c:0)
      const range=Math.max(.1,Math.hypot(dx,dz))
      const direction=Math.atan2(dx,dz)
      if(!u.air||Math.abs(angle(direction-u.yaw))<1.52){
        yaw=direction
        up=clamp(Math.atan2(center(t)-(u.y||0)-DEFS[u.kind].eye,range),-1.18,.9)
        zoom=!u.air&&range>scale(t)*14&&Math.abs(angle(yaw-v.yaw))<.11
      }
    }
    const weight=cut?1:1-Math.exp(-dt*10)
    v.aim=zoom
    v.yaw=cut?yaw:v.yaw+clamp(angle(yaw-v.yaw)*weight,-dt*2.1,dt*2.1)
    v.up=cut?up:v.up+(up-v.up)*weight
  }
  update(s,dt){
    if(!this.active)return
    if(this.a.observing===false){this.stop();return}
    this.observe(s)
    if(this.final)return
    dt=clamp(dt,0,.25)
    this.clock+=dt;this.age+=dt
    const shot=this.shot
    const actor=this.units.get(shot?.unit.id)
    if(shot?.fps&&actor)shot.unit=actor
    if(s.winner!=null){
      const last=this.signals.findLast(p=>p.unit.kind==='hq'&&p.unit.hp===0)
      const hq=[...this.units.values()].find(u=>u.kind==='hq'&&u.team===s.winner)
      if(last||hq)this.show(last||{unit:hq},false)
      else this.overhead()
      this.final=true;this.label=s.winner?'红方获胜':'蓝方获胜'
      return
    }
    if(shot?.fps&&(!human(actor)||!this.a.world.units.has(actor.id))){
      const aftermath=this.signals.findLast(p=>p.unit.id===shot.unit.id&&p.unit.hp===0)
      this.show(aftermath||{unit:shot.unit,caption:'战场全景',combat:true},false)
      return
    }
    if(this.urgent&&this.age>=1.45&&this.clock-this.urgent.at<2.2){
      this.show(this.urgent,false);return
    }
    const review=!shot||this.clock>=this.nextReview
    if(review){
      this.nextReview=this.clock+.22
      const takeoff=!shot?.fps&&actor?.deck==='takeoff'&&actor.deckProgress>.47
      const due=!shot||takeoff||this.age>=(shot.fps?4.5:this.cut===1?4.2:duration)
      const lost=shot?.fps&&shot.missing>.8
      if(due||lost||(!shot.combat&&this.age>2.25)){
        const ranked=this.candidates()
        if(due||lost||ranked[0]?.combat){
          const first=takeoff&&this.a.world.units.has(actor.id)?{unit:actor,combat:true}:
            due&&shot&&!shot.fps&&this.choose(ranked,true)
          const next=first||this.choose(ranked,false)
          if(next){this.show(next,!!first);return}
        }
      }
    }
    if(!shot)return
    if(shot.fps){
      const target=this.target(actor)
      if(review)this.blocked=!!target&&!visible(this.a.world,this.units,actor,target)
      const missing=this.blocked||(!target&&!actor.air&&!actor.moving)
      shot.missing=missing?shot.missing+dt:0
      this.aim(actor,this.blocked?null:target,dt,false)
    }else{
      const unit=actor||shot.unit
      if(actor)shot.unit=actor
      const target=this.units.get(shot.enemy?.id)
      this.compose(unit,target,dt,false)
    }
  }
}
