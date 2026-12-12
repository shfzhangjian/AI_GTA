import {Vector3 as V} from 'three'

export const PI=Math.PI, TAU=PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const forward=(yaw,pitch=0)=>new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
export const startPos=()=>new V(-2,18.32,93)
const maxRoll=1.32
const deckAngle=.183, deckHeight=17
export const restHeight=a=>deckHeight+1.65*(Math.cos(a)-Math.sin(a))
const steer=(from,to,k,limit,dt)=>from+clamp((to-from)*k,-limit,limit)*dt
const offset=(a,b)=>new V().subVectors(b,a)
function bearing(v){return Math.atan2(v.x,-v.z)}
function elevation(v){return Math.atan2(v.y,Math.hypot(v.x,v.z))}
export function initialFlight(assist=true){
  return {
    pos:startPos(),yaw:0,pitch:0,bank:0,body:deckAngle,speed:0,throttle:0,power:0,
    rollAxis:0,pitchAxis:0,turn:0,vs:0,time:0,air:0,hull:100,gear:1,gearTarget:1,
    phase:'deck',assist,stall:0,enemies:[],target:0,cool:0,heat:0,locked:false,
    hit:0,hurt:0,shake:0,kill:0,score:0,events:[],fire:false,auto:false,gearOverride:false,
    shots:0,hits:0,fail:'',end:0,warning:'',returnStage:0,returnTime:0,
    hint:'',hintTime:0,combo:0,comboTime:0,wave:1,lastKillTime:0
  }
}
function event(s,type,data={}){
  s.events.push({type,...data})
}
function announce(s,text,t=3){
  s.hint=text;s.hintTime=t;event(s,'radio')
}
function spawn(s){
  const {pos}=s
  s.enemies=[
    [12,116,-1150,3.05,54],
    [-482,183,-1590,2.65,67],
    [600,260,-1820,-2.4,71]
  ].map(([x,y,z,yaw,speed],id)=>({
    id,pos:new V(pos.x+x,y,pos.z+z),yaw,pitch:0,bank:0,speed,health:100,
    dist:Math.hypot(x,y-pos.y,z),delay:6+id*4,hit:0,evade:0,side:id%2?1:-1,dying:0,timer:0
  }))
}
export function reinforce(s){
  s.wave++;s.target=0;s.phase='combat';s.end=0;s.comboTime=0;s.fire=false
  s.heat=0;s.locked=false;s.cool=0
  const sector=s.yaw+(s.wave%2?-1:1)*(.65+Math.random()*.65)
  spawn(s)
  for(const e of s.enemies){
    const az=sector+[0,-.76,1.23][e.id]
    const distance=925+e.id*330+Math.random()*340
    e.pos.copy(s.pos).addScaledVector(forward(az),distance)
    e.pos.y=clamp(s.pos.y+(e.id-1)*95+Math.random()*150,95,1250)
    e.yaw=az+PI;e.speed=65+Math.min(s.wave,5)*2+e.id*3;e.dist=distance
    e.delay=4+e.id*1.5
  }
  announce(s,'发现第 '+s.wave+' 批来袭编队，继续拦截',3.6)
}
export function targetOf(s){return s.enemies.find(e=>e.id===s.target&&e.health>0)}
export function nextTarget(s){
  const living=s.enemies.filter(e=>e.health>0)
  if(!living.length)return
  const i=living.findIndex(e=>e.id===s.target)
  s.target=living[(i+1)%living.length].id
}
export function toggleGear(s){
  if(!['combat','return'].includes(s.phase))return
  s.gearOverride=true;s.gearTarget=1-s.gearTarget
  event(s,'gear')
}
export function startReturn(s){
  s.phase='return';s.end=0;s.returnTime=0;s.returnStage=0;s.gearOverride=false
  s.heat=0;s.locked=false;s.gearTarget=0
  announce(s,'返航许可已收到，前往蓝色引导圈',4)
}
export function gate(s){
  return [new V(-2,132,1320),new V(-2,69,602),new V(-2,27,174),new V(-2,18.55,15)][s.returnStage]
}
function crash(s,reason){
  if(s.phase==='lost')return
  s.fail=reason;s.phase='lost';s.shake=1;s.end=0;s.hull=0
  event(s,'crash',{pos:s.pos.clone(),water:s.pos.y<3})
}
function landing(s,dt){
  s.returnTime+=dt
  const k=s.returnStage
  const d=offset(s.pos,gate(s))
  if(k<3&&(d.length()<[116,76,36][k] || (s.pos.z<gate(s).z && Math.abs(d.x)<[75,38,14][k] && s.pos.z>120 && Math.abs(d.y)<60 && Math.abs(angle(s.yaw))<.6))){
    s.returnStage++
    event(s,'beep')
    if(s.returnStage===1)announce(s,'对正甲板，减速下降')
    if(s.returnStage===2)announce(s,'准备接舰，保持平稳')
  }
  if(s.returnStage>0&&(s.pos.z< -144||Math.abs(s.pos.x)>500)){
    s.returnStage=0;announce(s,'复飞，重新进入航线')
  }
  if((s.auto||s.assist)&&!s.gearOverride&&s.returnStage>=1)s.gearTarget=1
}
function dogfight(s,dt){
  const fwd=forward(s.yaw,s.pitch)
  for(const e of s.enemies){
    if(e.health<=0){
      if(e.dying<4){
        e.dying+=dt;e.pitch-=dt*.56;e.bank+=dt*2.7
        e.pos.addScaledVector(forward(e.yaw,e.pitch),e.speed*dt)
        if(e.pos.y<0){event(s,'splash',{pos:e.pos.clone()});e.dying=5}
      }
      continue
    }
    const toPlayer=offset(e.pos,s.pos)
    e.dist=toPlayer.length();e.delay-=dt;e.evade-=dt;e.timer+=dt;e.hit=Math.max(0,e.hit-dt)
    let aimYaw=bearing(toPlayer)
    // Flight paths weave around the player after the initial fly-by.
    if(e.dist<195&&e.evade< -1){
      e.evade=6.5+e.id*.7;e.side*=-1
    }
    if(e.evade>0)aimYaw=e.yaw+e.side*.14
    else aimYaw+=.24*Math.sin(e.timer*.7+e.id*4)
    const diff=angle(aimYaw-e.yaw)
    e.bank=damp(e.bank,clamp(diff*1.7,-1.10,1.10),2.45,dt)
    e.yaw+=.32*e.bank*dt
    const flyHeight=clamp(103+(.57*s.pos.y)+Math.sin(e.timer*.57+e.id*2)*48+e.id*21,65,1300)
    e.pitch=steer(e.pitch,clamp((flyHeight-e.pos.y)/330,-.3,.27),1.8,.53,dt)
    e.pos.addScaledVector(forward(e.yaw,e.pitch),e.speed*dt)
    if(!s.assist&&e.dist<4.8){crash(s,'空中相撞');return}
    if(e.delay<0&&e.dist<815&&Math.abs(diff)<.62&&s.phase==='combat'){
      e.delay=4.8+.65*e.id+Math.random()*.9
      const hit=Math.abs(diff)<.37&&Math.random()<(.92-.43*Math.abs(s.bank))
      const end=s.pos.clone().addScaledVector(fwd,hit?0:28)
      if(!hit)end.y+=5+Math.random()*9
      event(s,'incoming',{pos:e.pos.clone(),end,hit})
      if(hit){
        s.hull=Math.max(0,s.hull-(s.assist?4:8));s.hurt=.58;s.shake=Math.min(1,s.shake+.48)
        if(!s.hull){crash(s,'机体受损过重');return}
      }
    }
  }
}
function fire(s,dt){
  s.cool-=dt
  s.heat=Math.max(0,s.heat-dt*(s.locked?.41:s.fire?.04:.34))
  if(s.locked&&s.heat<.16)s.locked=false
  if(!s.fire||s.locked||s.cool>0){s.cool=Math.max(0,s.cool);return}
  s.cool+=.084;s.heat+=.027;s.shots++
  if(s.heat>=1){s.heat=1;s.locked=true;event(s,'beep')}
  s.shake=Math.max(s.shake,.16)
  const d=forward(s.yaw,s.pitch),end=s.pos.clone().addScaledVector(d,980)
  let closest=null, best=1e9
  for(const e of s.enemies){
    if(e.health<=0)continue
    const v=offset(s.pos,e.pos),range=v.length(),along=v.dot(d)
    if(along<1||range>520)continue
    const error=Math.sqrt(Math.max(0,range*range-along*along))
    const score=error/(7+range*(s.assist?.062:.033))
    if(score<1&&score<best){closest=e;best=score}
  }
  if(closest){
    const e=closest;end.copy(e.pos);s.hit=.18;e.hit=.12;s.hits++
    e.health-=s.assist?12:15
    event(s,'hit',{pos:end.clone()})
    if(e.health<=0){
      s.kill++;s.combo=s.comboTime>0?s.combo+1:1;s.comboTime=12
      s.score+=500*s.combo;s.lastKillTime=s.time
      event(s,'down',{pos:end.clone()})
      if(e.id===s.target)nextTarget(s)
      if(s.kill===3*s.wave){s.phase='clear';s.end=0;s.score+=s.hull*10}
    }
  }
  event(s,'fire',{end})
}
export function step(s,i,dt,islands=[]){
  s.shake=Math.max(0,s.shake-dt*1.5);s.hintTime-=dt;s.comboTime-=dt
  s.hit=Math.max(0,s.hit-dt);s.hurt=Math.max(0,s.hurt-dt)
  s.time+=dt
  if(['lost','landed','clear'].includes(s.phase)){
    s.fire=false;s.end+=dt
    if(s.phase==='clear'){
      dogfight(s,dt);s.pitch=damp(s.pitch,.10,3,dt);s.bank=damp(s.bank,0,2,dt)
      s.body=s.pitch;s.pos.addScaledVector(forward(s.yaw,s.pitch),s.speed*dt)
      s.pos.y=Math.max(s.pos.y,4)
    }
    return
  }
  if(s.phase==='brake'){
    s.speed=Math.max(0,s.speed-26*dt)
    s.pos.z-=s.speed*dt;s.body=damp(s.body,deckAngle,2.5,dt);s.pos.y=restHeight(s.body)
    s.power=damp(s.power,0,3,dt)
    if(!s.speed){s.phase='landed';s.end=0;s.score+=1000;event(s,'beep')}
    return
  }
  s.warning='';s.auto=!!i.follow&&(s.phase==='combat'||s.phase==='return')
  s.fire=i.fire&&s.phase==='combat'
  s.throttle=clamp(s.throttle+i.throttle*dt*.67)
  if(s.auto)s.throttle=damp(s.throttle,s.phase==='combat'?(targetOf(s)?.dist<370?.56:.93):[.73,.43,.32,.22][s.returnStage],2,dt)
  s.power=damp(s.power,s.throttle,2.2,dt)
  let pull=i.pitch,roll=i.roll,rudder=i.rudder,assist=s.assist||s.auto
  if(s.phase==='deck'){
    s.speed=Math.max(0,s.speed+dt*(6.95*s.power-1.03-.00045*s.speed**2))
    s.pos.z-=s.speed*dt
    s.pos.x+=roll*s.speed*.072*dt
    s.body=damp(s.body,deckAngle*(1-clamp((s.speed-8)/20))+.15*clamp(pull)*clamp(s.speed/30),4,dt)
    s.pos.y=restHeight(s.body)
    if(s.speed>=39&&(pull>.17||assist&&s.speed>=42&&pull>-.4)){
      s.phase='combat';s.pitch=.093;s.body=.115;s.vs=4;s.shake=.18
      spawn(s);event(s,'takeoff')
      announce(s,s.assist?'起飞成功，发现来袭编队':'已离舰，按 G 收起落架',3.6)
    }else if(s.pos.z< -124||s.pos.x< -14||s.pos.x>8)crash(s,'滑出甲板，未能离舰')
    return
  }
  s.air+=dt
  if(s.assist&&s.phase==='combat'&&!s.gearOverride&&s.air>1.3&&s.gearTarget){s.gearTarget=0;event(s,'gear')}
  s.gear=steer(s.gear,s.gearTarget,6,.64,dt)
  if(s.phase==='return')landing(s,dt)
  dogfight(s,dt)
  if(s.phase==='lost')return
  const escort=s.phase==='return',target=targetOf(s)
  let rollRequest=roll*maxRoll
  const authority=clamp(s.speed/55,.29,1.12)
  if(s.auto&&(target||escort)){
    const aim=escort?gate(s):target.pos.clone().addScaledVector(forward(target.yaw,target.pitch),target.speed*.25)
    const d=offset(s.pos,aim),dist=d.length()
    let turn=angle(bearing(d)-s.yaw)
    let desiredPitch=clamp(elevation(d),-.44,.46)*clamp(1.45-Math.abs(turn),.23,1)
    if(escort){
      const stage=s.returnStage
      if(stage===0&&s.pos.z>800&&Math.abs(turn)>1.6&&dist<660){
        turn=angle(-s.yaw)
      }
      if(stage>=1){
        turn=angle(clamp((-2-s.pos.x)/185,-.69,.69)-s.yaw)
        const path=18.45+Math.max(0,s.pos.z-40)*.087
        desiredPitch=clamp((path-s.pos.y)/120-.09,-.31,.05)
      }else desiredPitch=clamp((132-s.pos.y)/320,-.36,.28)
    }else if(s.pos.y<60)desiredPitch=Math.max(desiredPitch,.14)
    rollRequest=clamp(turn*2.05-s.turn*.66,-1.23,1.23)
    rudder=clamp(turn*3,-1,1)
    pull=clamp((desiredPitch-s.pitch)*5-s.pitchAxis*.19,-1,1)
  }
  s.rollAxis=damp(s.rollAxis,s.auto?clamp(rollRequest-s.bank,-1,1):roll,6,dt);s.pitchAxis=damp(s.pitchAxis,pull,6,dt)
  if(assist)s.bank=steer(s.bank,rollRequest,4.35,2.17*authority,dt)
  else s.bank=clamp(s.bank+s.rollAxis*dt*1.58*authority,-1.51,1.51)
  const speedTarget=escort&&s.auto?[96,66,52,46][s.returnStage]:0
  let force=7.65*s.power-.56-.00045*s.speed**2-.84*s.gear-1.54*(1-Math.cos(s.bank))-9.8*Math.sin(s.pitch)
  if(speedTarget)force=clamp((speedTarget-s.speed)*.87,-10,6)
  s.speed=clamp(s.speed+dt*force,14,177)
  const stallSpeed=35+12*(1-Math.cos(s.bank))
  s.stall=clamp((stallSpeed-s.speed)/10)
  let pitchRate=.53*s.pitchAxis*authority-.75*s.stall-.063*Math.abs(s.bank)
  if(assist){
    pitchRate+=.063*Math.abs(s.bank)
    if(!s.auto&&Math.abs(pull)<.02){
      const climb=s.air<7?.142:s.air<13?.075:0
      pitchRate+=(climb-s.pitch)*(s.air<7?1.07:.6)
    }
  }
  s.pitch=clamp(s.pitch+pitchRate*dt,-1.23,1.22)
  const desiredTurn=(.42*Math.sin(s.bank)+.132*rudder)*authority*clamp(92/s.speed,.67,1.25)
  s.turn=damp(s.turn,desiredTurn,6,dt);s.yaw=angle(s.yaw+s.turn*dt)
  s.body=damp(s.body,s.pitch+.024+clamp((56-s.speed)*.0017,0,.085)+.024*s.pitchAxis,7,dt)
  s.pos.addScaledVector(forward(s.yaw,s.pitch),s.speed*dt)
  s.vs=s.speed*Math.sin(s.pitch)-s.stall*8
  s.pos.y-=s.stall*8*dt
  if(s.stall>.08)s.warning='失速  ·  增加油门，放低机头'
  else if(s.pos.y<38&&s.vs< -2&&!escort)s.warning='高度过低  ·  拉起'
  if(s.pos.y<1.4){crash(s,'触海坠机');return}
  if(s.pos.y>3650){s.pitch=Math.min(s.pitch,-.04);s.warning='高度上限'}
  for(const l of islands){
    const r=Math.hypot(s.pos.x-l.x,s.pos.z-l.z)/l.r
    if(r<1.2&&s.pos.y<(l.height?l.height(s.pos.x,s.pos.z):l.h*(1-r))+1){crash(s,'撞上山坡');return}
  }
  if(Math.abs(s.pos.x)<16&&Math.abs(s.pos.z)<124){
    if(s.pos.x>7.5&&s.pos.z<18&&s.pos.z> -33&&s.pos.y<42){crash(s,'撞上舰桥');return}
    if(s.pos.y<18.61&&s.air>.42){
      if(escort&&s.pos.y>17&&s.gear>.9&&Math.abs(s.bank)<.30&&Math.abs(s.yaw)<.26&&s.speed<68&&s.vs> -8.5&&s.pos.z> -31&&s.pos.x<6.5&&s.pos.x> -12){
        s.phase='brake';s.throttle=0;s.shake=.68;s.bank=0;s.yaw=0;s.pitch=0;s.vs=0
        event(s,'land')
      }else crash(s,escort?'接舰失败，检查起落架、姿态与速度':'碰撞飞行甲板')
      return
    }
  }
  fire(s,dt)
}
