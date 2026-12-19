import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES} from '../src/game.js'
import {skills} from '../src/progression.js'
import {world,guardian,strike,counter,treasure,claim,initAdventure,upgrade,prizes} from '../src/adventure.js'

test('Every tenth stage is a guardian, across modes and multiple complete climbs',()=>{
  for(const mode of Object.keys(MODES)){
    for(const n of [1,9,10,11,19,20,21,29,30,31,39,40,41,50,80,81,1000,1001]){
      const g=new Game(mode,n,null,807)
      assert.equal(!!g.boss,n%10===0)
      assert.equal(world(n).sky,['forest','snow','clouds','cosmos'][Math.floor((n-1)/10)%4])
      if(!g.boss)continue
      assert.equal(g.goals.length+g.frost.length,0)
      g.score=g.threshold*2
      assert.equal(g.over,false)
      const raw=g.open.reduce((sum,i)=>sum+(g.cells[i].k===g.boss.weak?3:1),0)
      const first=g.act('power').next().value
      assert.equal(first.damage,Math.min(raw,Math.floor(g.boss.max/4)))
      assert.equal(g.boss.count,n>40?3:4)
      const last=new Game(mode,n,null,804)
      last.boss.hp=1
      if(last.steps!==null)last.steps=1
      const path=last.hint()
      const phases=[...last.act(last.classic?'swap':mode,path)]
      assert.ok(phases.some(p=>p.damage===1))
      assert.ok(last.over&&last.won&&last.stars>=1)
    }
  }
})
test('Weak hits, chains and shields affect damage. Counter drops when interrupted',()=>{
  const b=guardian('group',10)
  assert.equal(strike(b,3,3,1),9)
  b.shield=7
  assert.equal(strike(b,3,0,2),0)
  assert.equal(b.shield,2)
  assert.equal(strike(b,4,1,2),6)
  const g=new Game('group',10)
  g.boss.count=1
  const weak=g.boss.weak
  for(const i of [27,28])g.cells[i].k=weak
  const phases=[...g.act('group',[27])]
  assert.ok(phases.some(p=>p.blocked))
  assert.notEqual(g.boss.weak,weak)
  assert.equal(g.boss.count,4)
  assert.equal(g.boss.shield,0)
  const count=g.boss.count
  for(const [action,path] of [['hammer',[27]],['shuffle',[]],['power',[]],['group',[81]]]){
    ;[...g.act(action,path)]
    assert.equal(g.boss.count,count)
  }
})
test('Each guardian has its own counter effect in steps and timed mode',()=>{
  for(const mode of ['group','rush'])for(const level of [10,20,30,40]){
    const g=new Game(mode,level)
    const steps=g.steps,seconds=g.seconds,power=g.power
    const old=g.cells
    for(let j=0;j<3;j++)assert.equal(counter(g,false),undefined)
    assert.equal(counter(g,false).type,'counter')
    assert.equal(g.boss.shield,level===10?12:0)
    assert.equal(g.steps,level===20&&steps!==null?steps-1:steps)
    assert.equal(g.seconds,level===20&&steps===null?seconds-3:seconds)
    assert.equal(g.power,level===40?power-12:power)
    assert.equal(g.cells!==old,level===30)
    assert.ok(g.hint())
  }
})
test('Pending normal and boss boxes survive reload, yield each prize once and unlock skills',()=>{
  for(const big of [false,true])for(const [i,key] of Object.keys(prizes).entries()){
    let profile=initAdventure({total:950})
    const g={level:big?10:9,boss:big,won:false,mode:'group'}
    assert.equal(treasure(profile,g),undefined)
    g.won=true
    const box=treasure(profile,g,()=>i/4)
    assert.equal(box.key,key)
    assert.equal(treasure(profile,g),undefined)
    assert.ok(big?box.gems>=12&&box.gems<=18:box.gems>=2&&box.gems<=4)
    profile=initAdventure(JSON.parse(JSON.stringify(profile)))
    const result=claim(profile,box.id)
    assert.equal(profile.gems,box.gems+(key==='gems'?box.amount:0))
    assert.equal(profile.total,950+(key==='total'?box.amount:0))
    if(key==='total')assert.equal(result.newSkills[0].id,'bud')
    if(key in profile.stock)assert.equal(profile.stock[key],big?3:1)
    assert.equal(claim(profile,box.id),null)
    assert.equal(treasure(profile,g),undefined)
    assert.equal(profile.chests.length,0)
  }
})
test('All six skills require their unlock, cost 6 then 12, and stop at rank 3',()=>{
  for(const s of skills){
    const p=initAdventure({total:s.at-1,gems:18})
    assert.equal(upgrade(p,s.id),false)
    p.total++
    assert.equal(upgrade(p,s.id),true)
    assert.equal(p.gems,12)
    assert.equal(upgrade(p,s.id),true)
    assert.equal(p.gems,0)
    p.gems=99
    assert.equal(upgrade(p,s.id),false)
    assert.equal(p.ranks[s.id],3)
    assert.equal(p.gems,99)
  }
  const low=initAdventure({total:1000,gems:5})
  assert.equal(upgrade(low,'bud'),false)
  assert.equal(upgrade(low,'missing'),false)
})
test('Upgrades apply once to active games and persist across saves and reloads',()=>{
  for(const mode of ['rush','group']){
    const g=new Game(mode,10,null,44)
    const steps=g.steps
    for(const lv of [1,2,3]){
      const ranks=Object.fromEntries(skills.map(s=>[s.id,lv]))
      for(let i=0;i<2;i++)g.equip(40000,ranks)
      assert.equal(g.cells.filter(t=>t.fx).length,lv+1)
      assert.equal(g.power,70-10*lv)
      assert.equal(g.capacity,g.power)
      if(mode==='rush')assert.equal(g.seconds,64+4*lv)
      else assert.equal(g.steps,steps+1+2*lv)
      const copy=new Game(mode,10,JSON.parse(JSON.stringify(g)))
      copy.equip(40000,ranks)
      assert.deepEqual(copy,g)
      assert.equal([...copy.act('clock')].length,1)
      assert.equal([...copy.act('clock')].length,0)
      if(mode==='rush')assert.equal(copy.seconds,g.seconds+10+5*lv)
      else assert.equal(copy.steps,g.steps+3+2*lv)
    }
  }
})
test('Cross and potion expand their targets as they level up',()=>{
  for(const lv of [1,2,3]){
    const g=new Game('group',10,null,403,14000,{potion:lv,cross:lv})
    const h=new Game('group',10,JSON.parse(JSON.stringify(g)))
    const cross=g.act('cross',[27]).next().value.hit
    for(const i of g.open){
      const dx=Math.abs(i%8-3),dy=Math.abs((i>>3)-3)
      assert.equal(cross.includes(i),Math.min(dx,dy)<(lv===3?2:1)||lv>=2&&dx===dy)
    }
    const potion=h.act('potion',[27]).next().value.hit
    const colors=new Set(potion.map(i=>h.cells[i].k))
    assert.equal(colors.size,lv)
    assert.ok(colors.has(h.cells[27].k))
    assert.equal(potion.length,h.cells.filter(t=>colors.has(t.k)).length)
  }
})
