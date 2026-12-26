import {battles,getTask,weapons,clamp} from './data.js'
export class Mission {
  constructor(id,emit,challenge=false){
    this.emit=emit
    this.challenge=challenge
    this.deadline=challenge?36:Infinity
    this.battle=battles[id]
    this.legacy=id===2;this.vintage=id<=2
    this.cam=0;this.gun=id<=2?1:0;this.count=1
    this.ammo=this.legacy?[0,22,0]:id<2?[0,28,0]:id===3?[18,28,0]:[18,28,24]
    this.hp=100;this.risk=0;this.time=0;this.worldTime=0;this.step=0;this.moves=0
    this.started=false;this.hidden=false;this.move=0;this.jam=0;this.cool=0
    this.drone=0;this.nextDrone=13;this.incoming=0;this.kills=0;this.spent=0
    this.evacuated=false;this.confirmed=true
    this.terrain=[];this.units=[];this.result=null;this.film=null;this.last=null
    this.populate()
    this.assign()
    if(challenge){
      this.ammo=this.ammo.map(n=>Math.ceil(n*.58))
      this.started=true;this.nextDrone=9
    }
  }
  populate(){
    const add=(type,x,z,side,objective=-1,angle=0,action='idle')=>{
      const hp=type==='soldier'?42:type==='tank'?123:type==='truck'?69:82
      this.units.push({type,side,x,z,angle,hp,max:hp,action,objective})
    }
    add('apc',12,-18,'red',0,-.78,'aim')
    add('truck',-35,-6,'red',1,1.91)
    add(this.legacy?'truck':'apc',-27,-8,'red',1,1.91)
    if(this.battle.order.includes(2))for(let j=-1;j<=1;j++)add(j?'apc':'tank',40+j*7,-36-j*3,'red',2,-1.12,'aim')
    add(this.legacy?'stretcher':'truck',-2,-57,'blue',3,.22)
    if(!this.legacy){
      add('tank',-15,24,'blue',-1,2.77,'aim')
      add('apc',15,27,'blue',-1,-2.79)
      add('truck',-10,36,'blue',-1,3.04)
    }
    for(let j=0;j<18;j++){
      const x=(j%6)*7.9-21+Math.sin(j*14)*2,z=17+Math.floor(j/6)*7+Math.sin(j*11)*1.6
      add('soldier',x,z,'blue',-1,Math.PI+(j%5-2)*.21,['aim','run','prone','observe','aim','run'][j%6])
    }
    for(let j=0;j<13;j++){
      const anchor=this.units[j%(this.battle.order.includes(2)?6:3)]
      add('soldier',anchor.x+Math.cos(j*13)*3.8,anchor.z+5+Math.sin(j*7)*2,'red',-1,.4*Math.sin(j),['run','aim','prone'][j%3])
    }
  }
  get bx(){return [0,-4,4][this.moves%3]}
  get bz(){return 73}
  get weapon(){return weapons[this.gun]}
  get task(){return getTask(this.battle,Math.min(this.step,this.battle.order.length-1))}
  get objective(){return this.battle.order[this.step]}
  get remaining(){return this.units.filter(u=>u.objective===this.objective&&u.hp>0&&u.side==='red')}
  get warn(){return this.incoming>0||this.drone>0}
  get name(){return this.legacy?'中国人民志愿军 · 第九兵团':this.battle.title}
  assign(){
    this.lock()
    this.confirmed=this.step===0
    if(this.step===0)this.smoke=this.objective===3
    this.count=1
    if(this.ammo[this.gun]===0)this.gun=this.ammo.findIndex(n=>n>0)
    if(this.gun<0)this.gun=1
    this.count=this.ammo[this.gun]>=this.count?this.count:1
  }
  lock(){
    this.confirmed=true
    const {x,z}=this.task
    this.aim={x,z}
    if(this.remaining.length&&this.remaining.length<this.task.armor){
      this.aim={x:this.remaining[0].x,z:this.remaining[0].z}
    }
  }
  setAim(x,z){
    if(this.film||this.result)return
    this.confirmed=true
    this.aim={x:clamp(x,-92,92),z:clamp(z,-78,50)}
  }
  say(msg){this.emit('note',msg)}
  defend(action){
    if(this.film||this.result)return
    if(this.move>0)return this.say('炮班正在转移')
    if(action==='hide'){
      this.hidden=!this.hidden
      this.say(this.hidden?'已隐蔽 · 暂停射击，降低暴露':'炮班返回战位')
    }
    if(action==='move'){
      this.move=5;this.hidden=false;this.cam=0;this.risk=0;this.incoming=0;this.drone=0
      this.say('撤离当前阵地 · 5 秒后重新部署')
    }
    if(action==='jam'){
      if(!this.battle.drone)return
      if(this.cool>0)return this.say('干扰设备尚在冷却')
      this.jam=14;this.cool=26
      if(this.drone)this.risk=Math.max(0,this.risk-28)
      this.drone=0;this.say('干扰开启 · 14 秒内阻断敌机侦察')
    }
    this.started=true
  }
  shoot(){
    if(this.film||this.result)return
    if(this.move)return this.say('转移完成后可射击')
    if(this.hidden)return this.say('请先解除隐蔽')
    if(!this.confirmed)return this.say('点击电台内的金色目标确认落点，或在地图上自行标定')
    if(!this.ammo[this.gun])return this.say('弹药耗尽，请切换武器')
    const w=this.weapon, count=Math.min(this.count,this.ammo[this.gun])
    const pre=this.units.map(u=>u.hp), holes=this.terrain.length
    const shells=[]
    for(let i=0;i<count;i++){
      const r=count===1?0:count===3?[0,-4,4][i]:[0,-7,7,-3.6,3.6,0][i]
      const x=this.aim.x+r+(Math.random()-.5)*(this.cam===1?.42:1.3)
      const z=this.aim.z-r*.35+(Math.random()-.5)*(this.cam===1?.6:1.6)
      if(!this.smoke&&this.units.some(u=>u.side==='blue'&&u.hp>0&&!(u.objective===3&&this.evacuated)&&Math.hypot(u.x-x,u.z-z)<w.radius+1))return this.say('友军位于覆盖区内 · 已锁止发射')
      shells.push({x,z,start:.55+i*w.delay,end:.55+w.fly+i*w.delay})
    }
    this.ammo[this.gun]-=count;this.spent+=count;this.started=true
    this.risk=clamp(this.risk+w.exposure*(1+(count-1)*.52)*(this.challenge?2.1:1),0,100)
    const data={pre,holes,shells,gun:this.gun,smoke:this.smoke,aim:{...this.aim},bx:this.bx,worldTime:this.worldTime,duration:shells.at(-1).end+2.65,objective:this.objective,evacuated:this.evacuated}
    this.startFilm(data,false)
  }
  startFilm(data,replay){
    this.film={...data,shots:data.shells.map(o=>({...o})),replay,t:0,paused:false,speed:1,cut:0,hit:0,damaged:0,buildings:0,cover:false}
    if(replay){
      this.film.restore=this.units.map(u=>u.hp)
      this.units.forEach((u,i)=>u.hp=data.pre[i])
      this.emit('restore',this.terrain.slice(0,data.holes))
    }
    this.emit('film',this.film)
  }
  replay(){
    if(!this.last)return this.say('完成首次射击后可回放')
    if(!this.film)this.startFilm(this.last,true)
  }
  strike(f,shot){
    if(f.smoke){
      if(f.objective===3&&Math.hypot(shot.x,shot.z+51)<10)f.cover=true
    }else{
      const w=weapons[f.gun]
      const hole=[shot.x,shot.z,w.radius*.87]
      f.buildings+=this.emit('destroy',hole)||0
      if(!f.replay)this.terrain.push(hole)
      for(const u of this.units){
        const dist=Math.hypot(u.x-shot.x,u.z-shot.z)
        if(!u.hp||u.side==='blue'||dist>w.radius)continue
        const dmg=Math.round(w.power*(1-(dist/w.radius)**1.55))
        u.hp=Math.max(0,u.hp-dmg)
        if(dmg>0)f.damaged++
        if(!u.hp&&u.type!=='soldier')f.hit++
      }
    }
    this.emit('hit',shot)
  }
  filmStep(dt,skip=false){
    const f=this.film
    if(!f||f.paused&&!skip)return
    f.t=skip?f.duration:Math.min(f.duration,f.t+dt*f.speed)
    for(const s of f.shots){
      if(!s.fired&&f.t>=s.start){s.fired=true;this.emit('launch',s)}
      if(!s.hit&&f.t>=s.end){s.hit=true;this.strike(f,s)}
    }
    if(f.t<f.duration)return
    this.film=null
    if(f.replay){
      this.units.forEach((u,i)=>u.hp=f.restore[i])
      this.emit('restore',this.terrain)
      this.emit('endFilm',f)
      return
    }
    const {pre,holes,shells,gun,smoke,aim,bx,worldTime,duration,objective,evacuated}=f
    this.last={pre,holes,shells,gun,smoke,aim,bx,worldTime,duration,objective,evacuated}
    this.time+=duration;this.worldTime+=duration
    this.cool=Math.max(0,this.cool-duration);this.jam=Math.max(0,this.jam-duration)
    this.kills+=f.hit
    this.emit('endFilm',f)
    const complete=this.objective===3?f.cover:this.remaining.length===0
    if(complete){
      if(f.cover)this.evacuated=true
      this.step++
      while(this.step<this.battle.order.length&&this.objective!==3&&!this.remaining.length)this.step++
      if(this.step===this.battle.order.length)return this.finish(true)
      this.assign()
      if(this.challenge)this.deadline=36
      this.emit('call')
    }else{
      this.say(f.smoke?'烟幕已投放 · 请核对任务目标':f.damaged?'命中目标 · 仍需支援':'落点偏离 · 已重新锁定目标')
      if(this.remaining.length)this.lock()
    }
    if(!this.ammo.some(n=>n))return this.finish(false,'弹药耗尽')
    if(!this.ammo[this.gun])this.gun=this.ammo.findIndex(n=>n)
    if(this.risk>=80&&!this.incoming)this.warning()
  }
  warning(){
    this.incoming=this.challenge?7:10;this.emit('alarm','敌方炮火来袭，请立即转移或隐蔽！')
  }
  finish(success,reason=''){
    this.result={success,reason}
    if(success)localStorage.setItem('fmDone'+this.battle.id,this.challenge?'2':localStorage.getItem('fmDone'+this.battle.id)||'1')
    this.emit('end')
  }
  tick(dt){
    if(this.film){this.filmStep(dt);return}
    if(this.result)return
    this.worldTime+=dt
    if(!this.started)return
    this.time+=dt
    if(this.challenge){
      this.deadline-=dt
      if(this.deadline<=0)return this.finish(false,'支援超时 · 前沿分队撤离')
    }
    this.cool=Math.max(0,this.cool-dt);this.jam=Math.max(0,this.jam-dt)
    if(this.move>0){
      this.move=Math.max(0,this.move-dt)
      if(!this.move){this.moves++;this.say('转移完成 · 炮班已就位')}
      return
    }
    this.risk=clamp(this.risk+dt*(this.hidden?-9:this.drone?3.2:this.challenge?1.38:.36),0,100)
    if(this.battle.drone&&this.time>=this.nextDrone){
      this.nextDrone=this.time+(this.challenge?23:38)
      if(!this.jam&&!this.hidden){this.drone=12;this.emit('alarm','敌方无人机接近！')}
    }
    if(this.drone>0){
      this.drone=Math.max(0,this.drone-dt)
      if(this.hidden&&this.drone<=9)this.drone=0
      if(!this.drone&&!this.hidden)this.risk=100
    }
    if(this.risk>=80&&!this.incoming)this.warning()
    if(this.incoming>0){
      this.incoming=Math.max(0,this.incoming-dt)
      if(!this.incoming){
        const damage=this.hidden?8:38
        this.hp=Math.max(0,this.hp-damage);this.risk=12
        this.emit('incoming');this.say('阵地遭到炮击 · 耐久 −'+damage)
        if(!this.hp)this.finish(false,'阵地失守')
      }
    }
  }
}
