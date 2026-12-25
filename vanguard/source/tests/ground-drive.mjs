import assert from 'node:assert/strict'
import {createGame,step,command,snapshot} from '../src/sim.js'
import {modelScale} from '../src/command-view.js'
import {makeGun,makeModel,animateModel} from '../src/models.js'

function range(){
  const g=createGame({mapId:5,ai:false,edits:[{kind:'clear'}]})
  const place=(kind,x,z,team=0)=>{
    const u=g.entities.find(e=>e.kind===kind&&e.team===team&&!e.placed)
    return Object.assign(u,{x,y:0,z,yaw:0,aim:0,placed:true,scan:0,cooldown:team?60:0})
  }
  const use=cmd=>assert.equal(command(g,0,cmd),'')
  const pilot=(u,fields={})=>use({type:'control',id:u.id,dx:0,dz:0,yaw:0,pitch:0,...fields})
  const shot=u=>g.events.filter(a=>a.id===u.id&&['shot','missileLaunch'].includes(a.type))
  return {g,place,use,pilot,shot}
}
for(const kind of ['infantry','engineer','medic']){
  const {g,place,pilot,shot}=range()
  const foot=place(kind,0,0),tank=place('tank',0,85,1)
  assert.match(command(g,0,{type:'attack',ids:[foot.id],target:tank.id}),/反装甲/)
  step(g,1)
  assert.equal(foot.focus,null)
  pilot(foot,{fire:true})
  step(g,.15)
  assert.equal(shot(foot).length,0)
  assert.equal(tank.hp,tank.maxHp)
  assert(snapshot(g).entities.find(u=>u.id===foot.id).needsAT)
}
for(const manual of [true,false]){
  const {g,place,use,pilot,shot}=range()
  const foot=place('infantry',0,0),scout=place('scout',0,85,1),ally=place('infantry',0,43)
  const money=g.players[0].credits
  use({type:'kit',kit:'at',ids:[foot.id]})
  assert.equal(g.players[0].credits,money-85)
  if(!manual)use({type:'attack',ids:[foot.id],target:scout.id})
  step(g,1.21)
  if(manual)pilot(foot,{fire:true})
  step(g,.06)
  assert.equal(shot(foot).length,0)
  ally.x=7
  step(g,.3)
  assert.equal(shot(foot).length,1)
  assert.equal(shot(foot)[0].type,'missileLaunch')
  assert.equal(shot(foot)[0].target,scout.id)
  assert.equal(scout.hp,scout.maxHp)
  step(g,1)
  assert(scout.hp<scout.maxHp)
  assert.equal(shot(foot).length,1)
  assert.equal(ally.hp,ally.maxHp)
}
{
  const {g,place,pilot,shot}=range()
  const tank=place('tank',0,0),red=place('tank',100,0,1)
  for(let i=0;i<34;i++){
    const last=tank.aim
    pilot(tank,{yaw:Math.PI/2,fire:true})
    step(g)
    assert.equal(tank.yaw,0)
    assert(Math.abs(tank.aim-last)<=.05)
    if(i<31)assert.equal(shot(tank).length,0)
  }
  assert.equal(shot(tank)[0].target,red.id)
  assert(red.hp<red.maxHp)
}
for(const kind of ['tank','scout']){
  const {g,place,pilot}=range()
  const u=place(kind,0,0)
  for(let i=0;i<60;i++){
    const {x,z,yaw}=u
    pilot(u,{dx:1})
    step(g)
    const mid=.5*(u.yaw+yaw)
    const side=(u.x-x)*Math.cos(mid)-(u.z-z)*Math.sin(mid)
    assert(Math.abs(side)<1e-6)
    assert(Math.abs(u.yaw-yaw)<.08)
    if(kind==='scout'&&i===4)assert(snapshot(g).entities.find(e=>e.id===u.id).steer>0)
  }
  assert(u.x>3)
  pilot(u)
  const stop=u.x
  step(g,.05)
  assert(u.x>stop)
  step(g,3)
  assert.equal(u.driveSpeed,0)
  assert(!u.moving)
}
{
  const {g,place}=range()
  const a=place('tank',0,0),b=place('infantry',0,6.5)
  const w={state:{entities:[a,b]},classic:true,view:{},h:900,ppm:1}
  assert(4.97*modelScale(w,a)+.38*modelScale(w,b)<6.5)
  w.state={entities:[a]}
  assert(modelScale(w,a)>2)
  w.view.fps=a.id
  assert.equal(modelScale(w,a),1)
  const model=makeModel('infantry')
  for(const detail of [false,true])for(const stance of ['stand','prone','crouch']){
    animateModel(model,0,false,0,0,detail,{stance,kit:'at'})
    assert(model.getObjectByName('launcher')&&!model.getObjectByName('rifle'))
    animateModel(model,.1,false,0,0,detail,{stance,kit:'at',smallArm:true})
    assert(!model.getObjectByName('launcher'))
  }
  const launcher=makeGun('at')
  assert(launcher.getObjectByName('muzzle')&&launcher.userData.foot)
  assert(launcher.getObjectByName('muzzle').position.z<-1.2)
}
console.log('Hull motion, slew gating, safe automatic and manual AT, classic scale clearance passed.')
