import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES} from '../src/game.js'
import {initAdventure,treasure,claim,counter} from '../src/adventure.js'
import {train,initPets,need,ability} from '../src/pets.js'
import {evolve,forms} from '../src/evolution.js'

function garden(data={}){
  const g=initAdventure({total:0,seed:32,gems:150,crystals:12,...data})
  initPets(g)
  return g
}
function evolved(k,f,g=garden()){
  while(train(g,k)){}
  assert.ok(evolve(g,k,f))
  g.pets.charge[k]=18
  return g
}
test('Crystals are rolled once per won boss chest and granted once on claim, never on normal stages',()=>{
  for(const [big,n,expected] of [[false,.1,0],[true,.25,1],[true,.24,2]]){
    const g=garden({crystals:0})
    const level=big?10:9,run={boss:big,won:false,level,mode:'group'}
    assert.equal(treasure(g,run),undefined)
    run.won=true
    const box=treasure(g,run,()=>n)
    assert.equal(box.crystals||0,expected)
    assert.equal(g.crystals,0)
    const next=garden(JSON.parse(JSON.stringify(g)))
    assert.equal(claim(next,box.id).crystals||0,expected)
    assert.equal(next.crystals,expected)
    assert.ok(next.gems>g.gems)
    assert.equal(claim(next,box.id),null)
    assert.equal(next.crystals,expected)
    assert.equal(treasure(next,run),undefined)
  }
})
test('Old pending bosses and prior level, charge and duo records migrate without awarding spent chests',()=>{
  const old=initAdventure({gems:12,total:44,pets:{levels:[3],charge:[14],duos:{'01':5}},chests:[{id:1,gems:13,big:true,key:'gems',amount:3}]})
  const p=initPets(old)
  assert.equal(old.crystals,0)
  assert.deepEqual(p.unlocked,Array(6).fill(0))
  assert.deepEqual(p.active,Array(6).fill(0))
  assert.equal(claim(old,1).crystals,1)
  assert.equal(evolve(old,0,1),'unlock')
  assert.equal(p.charge[0],14)
  assert.equal(p.duos['01'],5)
  const restored=garden(JSON.parse(JSON.stringify(old)))
  assert.deepEqual(restored.pets,p)
  assert.equal(restored.crystals,0)
  assert.equal(evolve(restored,0,2),false)
  assert.equal(evolve(restored,0,0),'switch')
  assert.equal(evolve(restored,0,1),'switch')
  assert.equal(restored.crystals,0)
})
test('Both branches unlock independently at level 3, cannot double-spend or equip invalid forms',()=>{
  const g=garden()
  assert.equal(evolve(g,1,1),false)
  train(g,1)
  assert.equal(evolve(g,1,2),false)
  train(g,1)
  for(const args of [[-1,1],[1,3],[6,2],[1,'1'],[2,1],[1,0],[1,-1]]){
    assert.equal(evolve(g,...args),false)
  }
  assert.equal(g.crystals,12)
  for(const k of [1,2]){
    assert.equal(evolve(g,1,k),'unlock')
    assert.equal(evolve(g,1,k),false)
    assert.equal(g.crystals,12-k)
  }
  assert.equal(g.pets.unlocked[1],3)
  for(const k of [0,2,1,2,1])assert.equal(evolve(g,1,k),'switch')
  assert.equal(g.crystals,10)
  const bad=garden({crystals:-6,pets:{levels:[2,3,3],active:[1,3,2],unlocked:[1,3,1]}})
  assert.equal(bad.crystals,0)
  assert.deepEqual(bad.pets.active,Array(6).fill(0))
})
test('All 12 attacks use distinct moves with working bonuses in all modes, including timed play',()=>{
  const seen=new Set()
  for(const mode of Object.keys(MODES))for(let k=0;k<6;k++)for(const f of [1,2]){
    const {pets}=evolved(k,f)
    const game=new Game(mode,40)
    game.power=4
    const boss=game.boss
    boss.shield=5
    boss.hp=Math.floor(boss.max/2)
    const {steps,seconds}=game
    const m=forms[k][f]
    const [phase]=[...game.act('ultimate',[k],pets)]
    assert.equal(phase.title,m.name)
    seen.add(phase.title)
    assert.deepEqual(phase.stages,[f])
    assert.equal(phase.damage,m.damage+(m.finish||0)+(m.shatter||0)-(m.breaks?0:5))
    assert.equal(boss.shield,0)
    assert.equal(game.power,4+(m.energy||0))
    assert.equal(boss.count,4+(m.delay||0))
    assert.equal(Number(boss.ward||0),m.wards||0)
    assert.equal(game.steps,mode==='rush'?null:steps+(m.steps||0))
    if(mode==='rush')assert.equal(game.seconds,seconds+(m.time||0))
    assert.equal(pets.charge[k],0)
    assert.equal(pets.charge[(k+1)%6],m.feed||0)
  }
  assert.equal(seen.size,12)
})
test('All 60 evolved pair combinations retain their existing pair tier, both branches and no order dependency',()=>{
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(const a of [1,2])for(const b of [1,2]){
    const {pets}=evolved(j,b,evolved(i,a))
    const key=''+i+j,game=new Game('swap',20)
    game.boss.shield=7
    pets.duos[key]=7
    assert.deepEqual(ability(pets,[j,i],game),ability(pets,[i,j],game))
    const [phase]=[...game.act('ultimate',[j,i],pets)]
    assert.equal(phase.percent,35)
    assert.deepEqual(phase.stages,[a,b])
    assert.equal(pets.duos[key],8)
    assert.ok(phase.levelUp)
    assert.equal(pets.charge[i]+pets.charge[j],0)
    for(const [k,v] of pets.charge.entries())assert.ok(v<=need(pets.levels[k]))
  }
})
test('Lunar owl blocks two actual spells, saves a charge on manual interrupts, and survives reload',()=>{
  const {pets}=evolved(5,2)
  const game=new Game('group',10)
  ;[...game.act('ultimate',[5],pets)]
  game.boss.count=1
  counter(game,true)
  assert.equal(game.boss.ward,2)
  game.boss.count=1
  assert.equal(counter(game,false).wardName,'月蚀结界')
  const saved=new Game('group',10,JSON.parse(JSON.stringify(game)))
  saved.boss.count=1
  assert.equal(counter(saved,false).wardName,'月蚀结界')
  saved.boss.count=1
  assert.equal(counter(saved,false).blocked,false)
  assert.equal(saved.boss.ward,false)
})
