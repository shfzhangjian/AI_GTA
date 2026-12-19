import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES,around,matches} from '../src/game.js'
import {counter,spellStats,guardian,STAR_RETURN} from '../src/adventure.js'
import {rescueWave} from '../src/rescue.js'

let state=144
Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const cast=(g,blocked=false)=>{g.boss.count=1;return counter(g,blocked)}
test('Interrupting any cast changes weakness and resets the clock without applying its effects',()=>{
  for(const n of [10,20,30,40,90,100,110,120]){
    const g=new Game('group',n)
    const {weak}=g.boss
    const before=structuredClone(g.cells)
    const {steps,power}=g
    const event=cast(g,true)
    assert.ok(event.blocked)
    assert.deepEqual(event.targets,[])
    assert.notEqual(g.boss.weak,weak)
    assert.deepEqual(g.cells,before)
    assert.equal(g.power,power)
    assert.equal(g.steps,steps)
    assert.equal(g.boss.shield,0)
  }
})
test('Each mode scales by climb height, with a warning before every faster cast',()=>{
  for(const mode of Object.keys(MODES)){
    const levels=[10,20,30,40,50,80,90,120,130,170,410,1000]
    const hp=levels.map(n=>guardian(mode,n).max)
    assert.ok(hp.slice(1).every((v,i)=>v>hp[i]))
    for(const n of [10,50,90,170]){
      const g=new Game(mode,n)
      assert.equal(g.boss.count,n===10?4:3)
      const normal=spellStats(g)
      g.boss.hp=Math.floor(g.boss.max/2)
      const rage=spellStats(g)
      assert.ok(rage.count>=normal.count&&rage.layers>=normal.layers&&rage.interval<=normal.interval)
      assert.equal(g.boss.count,n===10?4:3)
      const castEvent=cast(g)
      assert.ok(castEvent.rage)
      assert.equal(g.boss.count,n>=90?2:3)
      assert.equal(castEvent.layers,n>10?3:2)
      while(g.boss.count>1)assert.equal(counter(g,false),undefined)
      assert.equal(g.boss.count,1)
    }
  }
})
test('Even repeated enraged casts keep the board playable and protect tools, terrain and escape lanes',()=>{
  for(const mode of Object.keys(MODES))for(const n of [10,20,30,170,180,190]){
    const g=new Game(mode,n,null,31,34000,{twins:3})
    const specials=g.cells.filter(t=>t.fx).map(t=>t.fx).sort()
    g.boss.hp=12
    for(let turn=0;turn<6;turn++){
      const e=cast(g)
      assert.ok(e.targets.length<=e.count)
      if(!turn)assert.ok(e.targets.length)
      assert.equal(new Set(e.targets).size,e.targets.length)
      for(const i of e.targets){
        assert.equal(g.cells[i].lock.left,e.layers)
        assert.equal(g.cells[i].lock.kind,({stump:'vine',yeti:'ice',drake:'bubble'})[e.art])
      }
      const locked=g.open.filter(i=>g.cells[i].lock)
      assert.ok(locked.length<=e.limit)
      for(const i of locked){
        assert.ok(![3,4].includes(i%8)&&![3,4].includes(i>>3))
        assert.ok(!g.cells[i].fx&&!g.cells[i].gap)
        assert.ok(around(i).filter(j=>!g.cells[j].gap&&!g.cells[j].lock).length>=2)
      }
      assert.deepEqual(g.cells.filter(t=>t.fx).map(t=>t.fx).sort(),specials)
      assert.ok(g.hint().every(i=>!g.cells[i].lock))
      if(g.classic)assert.equal(matches(g.cells).length,0)
    }
    const restored=new Game(mode,n,structuredClone(g))
    assert.deepEqual(restored,g)
    const wave=Array.from(restored.act('power'))[0]
    assert.ok(wave.changes.length)
    assert.ok(wave.changes.every(h=>h.left===(n>100?2:1)))
    assert.equal(restored.boss.count,g.boss.count)
  }
})
test('Bubbles respond to a distant row or column once, even with overlapping hits',()=>{
  const c=Array.from({length:64},()=>({}))
  c[9].lock={kind:'bubble',left:3,max:3}
  rescueWave(c,[18,27,36],around)
  assert.equal(c[9].lock.left,3)
  rescueWave(c,[15,49,57],around)
  assert.equal(c[9].lock.left,2)
  rescueWave(c,[57],around)
  assert.equal(c[9].lock.left,1)
  assert.deepEqual(rescueWave(c,[14],around).freed,[9])
})
test('Star curses follow the animals, refresh within budget and repay charge exactly once',()=>{
  const g=new Game('group',40,null,13)
  g.power=6
  const e=cast(g)
  assert.equal(g.power,0)
  assert.equal(e.targets.length,3)
  const ids=e.targets.map(i=>g.cells[i].id).sort()
  Array.from(g.act('shuffle'))
  assert.deepEqual(g.cells.filter(t=>t.hex).map(t=>t.id).sort(),ids)
  g.power=g.capacity
  const [wave]=Array.from(g.act('power'))
  assert.equal(wave.starsReleased.length,3)
  assert.equal(g.power,3*STAR_RETURN)
  assert.ok(g.cells.every(t=>!t.hex))
  for(let i=0;i<4;i++)cast(g)
  assert.equal(g.cells.filter(t=>t.hex).length,3)
})
test('No counter after the winning move or an exhausted clock',()=>{
  for(const n of [10,20,30,40]){
    const g=new Game('group',n)
    g.boss.count=1
    g.boss.hp=1
    const phases=Array.from(g.act('group',g.hint()))
    assert.equal(g.won,true)
    assert.ok(!phases.some(p=>p.type==='counter'))
    const timed=new Game('rush',n)
    timed.seconds=0
    assert.equal(cast(timed),undefined)
  }
})
