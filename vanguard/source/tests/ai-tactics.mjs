import assert from 'node:assert/strict'
import {createGame,step,command,snapshot,DEFS,TECH,buildError} from '../src/sim.js'
import {tryDown} from '../src/medical.js'
import {brief,orders,plan} from '../src/ai-tactics.js'

const issue=(g,key,team=0)=>{
  const state=snapshot(g)
  const {cmd,detail}=plan(state,team,key,g.map)
  assert.ok(cmd,key+' '+detail)
  assert.deepEqual(Object.keys(plan(state,team,key,g.map)).sort(),['cmd','detail'])
  assert.equal(command(g,team,cmd),'',key)
  return cmd
}
const first=(g,kind,team=0)=>g.entities.find(e=>e.kind===kind&&e.team===team)
const passed=new Set()

// Every advertised non-hold choice must pass normal game validation. Use
// fresh snapshots as queues, credits and terrain occupancy change.
for(let mapId=0;mapId<=8;mapId++){
  const g=createGame({mapId,ai:true,seed:42})
  for(let team=0;team<=1;team++){
    for(const key of Object.keys(orders)){
      const state=snapshot(g)
      const report=brief(state,team)
      assert.equal(report.team,team)
      assert.equal(report.credits,state.players[team].credits)
      assert.ok(JSON.stringify(report).length<1200)
      assert.doesNotMatch(JSON.stringify(report),/"(entities|id|target|x|z|pilot|events|missiles)":/)
      assert.equal(report.base.hp,first(g,'hq',team).hp)
      assert.equal(report.economy.haulers,2)
      assert.equal(report.actions.includes('navy'),!!first(g,'dock',team))
      const {cmd,detail}=plan(state,team,key,g.map)
      assert.match(detail,/[\u4e00-\u9fa5]/)
      if(key==='hold'||!report.actions.includes(key)){
        assert.equal(cmd,null)
        continue
      }
      assert.ok(cmd,key+' on map '+mapId)
      for(const id of cmd.ids??(cmd.id?[cmd.id]:[])){
        const unit=g.byId.get(id)
        assert.equal(unit.team,team)
        assert.ok(!unit.wave&&!unit.control&&!unit.deck&&!unit.down&&!unit.evac)
        assert.ok(!['hauler','medic'].includes(unit.kind))
      }
      if(cmd.type==='build')assert.equal(buildError(g,g.map,team,cmd.kind,cmd.x,cmd.z),'')
      if(cmd.type==='attack')assert.equal(g.byId.get(cmd.target).team,1-team)
      assert.equal(command(g,team,cmd),'',key+' on map '+mapId)
      passed.add(key)
    }
    step(g)
  }
}
// Production can consume the starting treasury before the last building.
{
  const g=createGame({ai:false})
  const {kind}=issue(g,'reactor')
  assert.equal(kind,'reactor')
  passed.add(kind)
}
assert.deepEqual(passed,new Set(Object.keys(orders).filter(k=>k!=='hold')))

// Check finished work in the simulation, not just submitted commands.
{
  const g=createGame({ai:false})
  const howMany=kind=>g.entities.filter(u=>!u.team&&u.kind===kind&&u.progress===1).length
  const before=['infantry','tank','turret'].map(howMany)
  issue(g,'infantry');issue(g,'tank')
  const research=issue(g,'upgrade')
  issue(g,'fortify')
  const state=snapshot(g)
  const q=brief(state,0).queues
  assert.deepEqual(q,{infantry:1,tank:1,[research.key]:1})
  assert.equal(plan(state,0,'fortify',g.map).cmd,null)
  assert.notEqual(plan(state,0,'upgrade',g.map).cmd?.key,research.key)
  step(g,18)
  assert.equal(g.players[0].tech[research.key],1)
  assert.deepEqual(['infantry','tank','turret'].map(howMany),before.map(n=>n+1))
  assert.deepEqual(brief(snapshot(g),0).queues,{})
  const army=issue(g,'advance')
  assert.equal(army.type,'attack')
  assert.equal(army.target,first(g,'hq',1).id)
  const leader=g.byId.get(army.ids[0])
  const {x,z}=leader
  step(g,3)
  assert.ok(Math.hypot(leader.x-x,leader.z-z)>1)
  const recall=issue(g,'defend')
  assert.equal(recall.type,'move')
  const base=first(g,'hq')
  assert.ok(Math.hypot(recall.x-base.x,recall.z-base.z)<100)
}

{
  const g=createGame({ai:false})
  const hq=first(g,'hq')
  hq.hp-=600
  const old=hq.hp
  const crew=issue(g,'engineer')
  assert.equal(g.byId.get(crew.ids[0]).kind,'engineer')
  step(g,24)
  assert.ok(hq.hp>old)
  assert.equal(g.byId.get(crew.ids[0]).repairTarget,hq.id)
  const {credits,income,delivered=0}=g.players[0]
  const job=issue(g,'repair')
  assert.deepEqual(job.ids,[hq.id])
  assert.ok(hq.repairing)
  assert.equal(plan(snapshot(g),0,'repair',g.map).cmd,null)
  step(g,2)
  assert.ok(g.players[0].credits<credits+2*income+(g.players[0].delivered||0)-delivered)
}

{
  const g=createGame({mapId:7,ai:false,defense:true})
  const preparing=brief(snapshot(g),0)
  assert.equal(preparing.defense.phase,'prepare')
  assert.equal(preparing.defense.countdown,40)
  assert.equal(command(g,0,{type:'nextWave'}),'')
  const s=snapshot(g),report=brief(s,0)
  assert.equal(report.defense.wave,1)
  assert.equal(report.defense.remaining,g.entities.filter(e=>e.wave===1).length)
  assert.ok(report.enemy.nearBase>0&&report.enemy.nearest.meters>0)
  assert.equal(g.byId.get(issue(g,'air').target).wave,1)
  for(const key of ['advance','defend']){
    const cmd=issue(g,key,1)
    assert.ok(cmd.ids.every(id=>!g.byId.get(id).wave))
  }
}

// Rescue assignment and two pilots are authentic simulator states. The
// compact summary and decisions should also work across JSON boundaries.
{
  const g=createGame({mapId:7,ai:false})
  const [patient,buddy]=g.entities.filter(e=>!e.team&&e.kind==='infantry')
  const medic=first(g,'medic')
  Object.assign(patient,{x:0,z:-2200})
  Object.assign(buddy,{x:0,z:-2198})
  Object.assign(medic,{x:-3,z:-2200})
  assert.ok(tryDown(g,patient))
  step(g,.6)
  assert.ok(buddy.evac||medic.evac)
  for(const [pilot,kind] of ['tank','fighter','destroyer'].entries()){
    const e=first(g,kind)
    assert.equal(command(g,0,{type:'control',id:e.id,dx:0,dz:0,yaw:0},pilot),'')
    e.hp-=50
  }
  const state=JSON.parse(JSON.stringify(snapshot(g)))
  assert.ok(state.entities.some(u=>u.pilot===0))
  assert.equal(brief(state,0).wounded,1)
  for(const key of Object.keys(orders)){
    const {cmd}=plan(state,0,key,g.map)
    if(!cmd)continue
    for(const id of cmd.ids??[cmd.id].filter(Boolean)){
      const u=g.byId.get(id)
      assert.ok(!u.control&&!u.down&&!u.evac&&u.kind!=='hauler'&&!u.delivery&&!u.deck,key)
    }
  }
}

{
  const g=createGame({ai:false})
  const s=snapshot(g),before=JSON.stringify(s)
  for(const value of [null,undefined,42,'__proto__','constructor','toString','release','nextWave',
    'advance\nlaunch','tank;attack',['tank'],{action:'tank',id:1},{type:'control',id:1}]){
    assert.equal(plan(s,0,value,g.map).cmd,null)
  }
  assert.equal(plan(s,3,'tank',g.map).cmd,null)
  assert.equal(plan(s,0,'fortify',null).cmd,null)
  const base=first(g,'hq')
  const blocked={...g.map,obstacles:[{x:base.x,z:base.z,r:400}]}
  assert.equal(plan(s,0,'fortify',blocked).cmd,null)
  assert.equal(JSON.stringify(s),before)
  const p=s.players[0]
  p.pop=p.cap
  assert.equal(plan(s,0,'tank',g.map).cmd,null)
  p.pop=0
  p.credits=DEFS.tank.cost-1
  assert.equal(plan(s,0,'tank',g.map).cmd,null)
  p.credits=1450
  for(const key of Object.keys(TECH))p.tech[key]=TECH[key].max
  assert.equal(plan(s,0,'upgrade',g.map).cmd,null)
  for(let i=0;i<6;i++)issue(g,'infantry')
  assert.equal(plan(snapshot(g),0,'infantry',g.map).cmd,null)
  s.winner=0
  assert.deepEqual(brief(s,0).actions,[])
  assert.equal(plan(s,0,'advance',g.map).cmd,null)
}
// Run both sides through the exact plan -> command -> 50 ms step path.
// As in the AI duel UI, turn off the built-in red commander. The only input
// from either seat is one advertised action at 20-second game intervals.
const wins=new Set()
for(const races of [[0,1],[1,0]]){
  const g=createGame({mapId:7,seed:42,races,ai:true})
  g.modelOpponent=true
  let state=snapshot(g)
  const bases=state.entities.filter(e=>e.kind==='hq')
  for(let round=0;round<12&&state.winner===null;round++){
    const key=round%2?'advance':'bomber'
    const views=[0,1].map(team=>brief(state,team))
    for(const team of [0,1]){
      assert.ok(views[team].actions.includes(key))
      const {cmd}=plan(state,team,key,g.map)
      assert.ok(cmd)
      if(key==='advance'){
        assert.equal(cmd.target,bases.find(u=>u.team!==team).id)
        if(round===1){
          const units=cmd.ids.map(id=>g.byId.get(id))
          assert.ok(units.some(u=>u.kind==='tank'))
          assert.ok(units.filter(u=>u.kind==='bomber').length>=2)
        }
      }
      assert.equal(command(g,team,cmd),'')
      state=snapshot(g)
    }
    for(let i=0;i<400&&g.winner===null;i++)step(g,.05)
    state=snapshot(g)
  }
  assert.ok([0,1].includes(state.winner),'production and joint attacks must finish the duel')
  const loser=bases.find(u=>u.team!==state.winner)
  assert.ok(state.events.some(e=>e.type==='death'&&e.id===loser.id))
  assert.deepEqual(state.entities.filter(e=>e.kind==='hq').map(e=>e.team),[state.winner])
  assert.deepEqual(brief(state,state.winner).actions,[])
  wins.add(state.winner)
  console.log('AI duel: map 7, seed 42, races',races,'winner',state.winner,'time',state.time)
}
assert.equal(wins.size,2)
console.log('AI tactics passed: nine maps, both teams, virtual production, upgrades, tower defense, repairs, movement, protected crews and invalid actions.')
