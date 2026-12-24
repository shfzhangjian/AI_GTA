import assert from 'node:assert/strict'
import {command,createGame,step,snapshot,buildError,DEFS} from '../src/sim.js'

const next={type:'nextWave'}
const issue=(g,cmd)=>assert.equal(command(g,0,cmd),'')
const normal=createGame({ai:false,mapId:7})
assert.ok(!snapshot(normal).defense&&command(normal,0,next))

for(let mapId=0;mapId<9;mapId++){
  const g=createGame({mapId,defense:true,ai:true})
  const initial=snapshot(g)
  assert.equal(initial.defense.phase,'prepare')
  assert.equal(initial.defense.wave,0)
  assert.equal(initial.defense.countdown,40)
  assert.equal(initial.defense.total,6)
  assert.equal(g.defense.hq.hp,g.defense.hq.maxHp)
  assert.ok(command(g,1,next))
  issue(g,next)
  assert.ok(command(g,0,next))
  const active=snapshot(g)
  const wave=active.entities.filter(e=>e.wave===1)
  assert.equal(wave.length,active.defense.remaining)
  assert.ok(wave.length>5&&wave.every(e=>e.team===1&&e.order==='attack'))
  assert.ok(active.events.some(e=>e.type==='wave'&&e.wave===1))
  // The second player cannot move reinforcements out of the level or
  // neutralize them by entering first-person mode.
  assert.ok(command(g,1,{type:'move',ids:[wave[0].id],x:10,z:10}))
  assert.ok(command(g,1,{type:'control',id:wave[0].id,dx:0,dz:0,yaw:0}))
  const attackSide=active.entities.find(e=>e.team===1&&!e.wave&&e.kind==='tank')
  assert.equal(command(g,1,{type:'move',ids:[attackSide.id],x:3500,z:-1200}),'')
  step(g,12)
  const clear=snapshot(g)
  assert.equal(clear.defense.phase,'prepare')
  assert.equal(clear.defense.bonus,initial.defense.reward)
  assert.ok(clear.events.some(e=>e.type==='waveClear'&&e.reward===initial.defense.reward))
  assert.equal(clear.players[1].pop,initial.players[1].pop)
}

// Normal play at standard difficulty, no changes to stats, credits or clock.
// Start each assault immediately, without adding defenses or repairing the HQ.
{
  const g=createGame({mapId:0,defense:true})
  for(let i=0;i<3500&&g.winner===null;i++){
    if(g.defense.phase==='prepare')issue(g,next)
    step(g)
  }
  assert.equal(g.winner,1)
  assert.equal(g.defense.phase,'lost')
  assert.ok(g.events.some(e=>e.type==='death'&&e.kind==='hq'&&e.team===0))
  assert.ok(command(g,0,next))
}

// Replay the same game with deliberate construction along the advertised
// avenues of approach. Allow preparation timers to expire naturally.
{
  const g=createGame({mapId:0,defense:true,difficulty:1})
  const hq=g.defense.hq,lab=g.entities.find(u=>!u.team&&u.kind==='lab')
  const bossWaves=[],rewards=[],starts=[]
  let prepared=-1
  for(let i=0;i<5600&&g.winner===null;i++){
    const d=g.defense
    if(d.phase==='prepare'&&prepared!==d.wave){
      prepared=d.wave
      const hurt=g.entities.filter(u=>!u.team&&!u.down&&!u.evac&&u.hp<u.maxHp)
      if(hurt.length)issue(g,{type:'repair',ids:hurt.map(u=>u.id)})
      issue(g,{type:'research',id:lab.id,key:prepared%2?'armor':'weapons'})
      for(const a of [-.29,0,.29]){
        const yaw=Math.atan2(d.x-hq.x,d.z-hq.z)+a
        const x=hq.x+145*Math.sin(yaw),z=hq.z+145*Math.cos(yaw)
        if(!buildError(g,g.map,0,'turret',x,z))issue(g,{type:'build',kind:'turret',x,z})
      }
    }
    const before=g.players[0].credits
    step(g)
    for(const event of g.events){
      if(event.type==='wave'){
        starts.push(event.wave)
        if(event.wave===1)assert.equal(g.tick,800)
        if(event.boss){
          bossWaves.push(event.wave)
          const boss=g.byId.get(event.boss)
          assert.ok(boss.boss&&boss.hp>DEFS[boss.kind].hp*3)
        }
      }
      if(event.type==='waveClear'){
        rewards.push(event.reward)
        assert.ok(g.players[0].credits-before>event.reward-3)
      }
    }
    if(g.events.length)snapshot(g)
  }
  assert.deepEqual(starts,[1,2,3,4,5,6])
  assert.deepEqual(bossWaves,[3,6])
  assert.equal(rewards.length,6)
  assert.equal(g.defense.bonus,rewards.reduce((sum,n)=>sum+n,0))
  assert.equal(g.defense.remaining,0)
  assert.equal(g.winner,0)
  assert.equal(g.defense.phase,'won')
  assert.ok(hq.hp>0)
  const end=g.time
  step(g,2)
  assert.equal(g.time,end)
}
console.log('Tower defense passed: nine maps, early starts, timed waves, bonuses, bosses, tower construction, victory and defeat.')
