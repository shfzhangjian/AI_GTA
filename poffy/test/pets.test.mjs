import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES} from '../src/game.js'
import {initAdventure,counter,treasure} from '../src/adventure.js'
import {initPets,feed,train,need,readyPet,unleash,ability,strength,trialBoss} from '../src/pets.js'

const garden=()=>{
  const profile=initAdventure({seed:124,total:900,gems:18})
  initPets(profile)
  return profile
}
const charged=()=>{
  const pets=garden().pets
  pets.charge.fill(24)
  return pets
}
const cast=(g,ks,pets=charged())=>[...g.act('ultimate',ks,pets)][0]

test('Old profiles keep rewards, levels and current charges survive reload and tier changes',()=>{
  const profile=garden()
  assert.deepEqual(profile.pets.charge,Array(6).fill(0))
  assert.deepEqual(profile.pets.levels,Array(6).fill(1))
  profile.pets.charge[0]=21
  assert.equal(train(profile,0),true)
  assert.equal(profile.gems,12)
  assert.ok(readyPet(profile.pets,0))
  assert.equal(train(profile,0),true)
  assert.equal(profile.pets.charge[0],18)
  assert.equal(strength(0,3),15)
  assert.equal(profile.gems,0)
  assert.equal(train(profile,1),false)
  profile.gems=99
  for(const k of [0,6,-1,NaN,1.2])assert.equal(train(profile,k),false)
  assert.equal(profile.gems,99)
  assert.deepEqual(initPets(structuredClone(profile)),profile.pets)
  assert.equal(profile.total,900)
})
test('All four modes feed the actual species from every wave, respecting the cap and surviving locks',()=>{
  for(const mode in Object.keys(MODES)){
    const g=new Game(mode,10),pets=garden().pets
    const i=g.open[0],tile=g.cells[i]
    tile.lock={kind:'ice',left:2,max:2}
    const expect=pets.charge.slice()
    let waves=0
    for(const phase of g.act('power',[],pets)){
      if(phase.type!=='clear')continue
      if(!waves++)assert.ok(!phase.cleared.includes(i))
      for(const index of phase.cleared){
        const k=g.cells[index].k
        expect[k]=Math.min(expect[k]+1,24)
      }
      assert.deepEqual(pets.charge,expect)
    }
    assert.ok(waves>0)
    const before=pets.charge.slice()
    if(!g.over)[...g.act('shuffle',[],pets)]
    assert.deepEqual(pets.charge,before)
    const saved=JSON.parse(JSON.stringify(pets))
    assert.deepEqual(initPets({pets:saved}),pets)
  }
  const pets=garden().pets
  pets.charge[4]=23
  assert.deepEqual(feed(pets,[{k:4},{k:4},{k:-1}],[0,1,2]),[4])
  assert.equal(pets.charge[4],24)
})
test('Rescue charges only on the final layer, including a direct hit overlapping adjacent clears',()=>{
  const g=new Game('group',10),pets=garden().pets
  const original=g.cells[27]
  g.cells.forEach(t=>{if(!t.gap)t.k=0})
  original.k=2
  original.lock={kind:'vine',left:2,max:2}
  assert.equal([...g.act('hammer',[27],pets)][0].freed.length,0)
  assert.equal(pets.charge[2],0)
  g.cells.forEach(t=>{if(!t.gap&&!t.lock)t.k=0})
  assert.deepEqual([...g.act('hammer',[27],pets)][0].freed,[27])
  assert.equal(pets.charge[2],1)
})
test('Invalid commands never spend resources, damage enemies, or start a turn',()=>{
  const pets=charged()
  pets.charge[5]=23
  const g=new Game('group',10)
  const before=JSON.stringify([g,pets])
  for(const ks of [[],[0,0],[5],[1,5],[2,3,4],['2'],[1,7],[-1],null,Array(1)]){
    assert.equal(cast(g,ks,pets),undefined)
    assert.equal(JSON.stringify([g,pets]),before)
  }
  assert.equal(cast(new Game('group',1),[0],pets),undefined)
  assert.equal(unleash(g,null,[0]),undefined)
  g.steps=0
  assert.equal(cast(g,[1],pets),undefined)
})
test('Each pet has an independent effect, no regular turn is consumed and time mode gets seconds',()=>{
  for(const mode of Object.keys(MODES)){
    for(let k=0;k<6;k++){
      const g=new Game(mode,10),pets=charged()
      g.power=5
      if(k===1)g.boss.shield=15
      if(k===4)g.boss.hp=Math.floor(g.boss.max/2)
      const {seconds,steps}=g
      const phase=cast(g,[k],pets)
      assert.equal(phase.damage,strength(k,1)+(k===4?6:0))
      assert.equal(g.boss.count,k===2?5:4)
      assert.equal(g.boss.shield,0)
      assert.equal(g.power,k===3?15:5)
      assert.equal(!!g.boss.ward,k===5)
      assert.equal(g.steps,k===0&&mode!=='rush'?steps+1:steps)
      assert.equal(g.seconds,k===0&&mode==='rush'?seconds+3:seconds)
      assert.equal(pets.charge[k],0)
      assert.equal(cast(g,[k],pets),undefined)
      assert.equal(g.turn,1)
      assert.equal(g.score,phase.damage*10)
    }
  }
})
test('Shield may absorb a skill, ward persists through weakness interruption and protects once',()=>{
  const g=new Game('group',10),pets=charged()
  g.boss.shield=12
  assert.equal(cast(g,[5],pets).damage,0)
  assert.equal(g.boss.shield,2)
  assert.equal(pets.charge[5],0)
  g.boss.count=1
  assert.equal(counter(g,true).blocked,true)
  assert.equal(g.boss.ward,true)
  const restored=new Game('group',10,JSON.parse(JSON.stringify(g)))
  restored.boss.count=1
  assert.ok(counter(restored,false).ward)
  assert.equal(restored.boss.ward,false)
  restored.boss.count=1
  assert.ok(!counter(restored,false).blocked)
})
test('All 15 unordered duos are unique, retain both effects and grow independently at 3 and 8 casts',()=>{
  const pets=charged(),titles=new Set()
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
    const g=new Game('group',20)
    pets.charge.fill(24)
    assert.deepEqual(ability(pets,[i,j],g),ability(pets,[j,i],g))
    const phase=cast(g,[j,i],pets)
    assert.equal(phase.times,0)
    titles.add(phase.title)
    assert.equal(phase.raw,Math.round((strength(i,1)+strength(j,1))*1.2))
    assert.equal(phase.damage,phase.raw)
    assert.deepEqual(pets.charge,Array.from({length:6},(_,k)=>[i,j].includes(k)?0:24))
  }
  assert.equal(titles.size,15)
  assert.ok(!titles.has(undefined))
  for(let n=2;n<=9;n++){
    const g=new Game('group',10)
    pets.charge.fill(24)
    const phase=cast(g,[5,0],pets)
    assert.equal(phase.percent,n<=3?20:n<=8?35:50)
    assert.equal(phase.levelUp,n===3||n===8)
    assert.ok(g.boss.ward)
    assert.equal(g.steps,new Game('group',10,null,g.seed).steps+1)
    assert.equal(pets.duos['05'],n)
    assert.equal(pets.duos['01'],1)
  }
})
test('Demo forecasts reflect the half-health bonus and live final blows award steps and one chest',()=>{
  const pets=charged(),g=new Game('group',10)
  Object.assign(g.boss,trialBoss([1,4],g.boss.max))
  assert.equal(ability(pets,[1,4],g).raw,37)
  g.boss.hp=3
  const phase=cast(g,[1,4],pets)
  assert.equal(phase.damage,3)
  assert.ok(g.won)
  assert.equal(g.score,30+g.steps*20)
  assert.equal(cast(g,[2],pets),undefined)
  const profile=garden()
  assert.ok(treasure(profile,g))
  assert.equal(profile.chests.length,1)
  assert.ok(profile.chests[0].big)
})
