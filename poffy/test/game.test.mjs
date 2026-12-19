import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES,ENERGY,N,LEN,near,around,cluster,matches,x,y} from '../src/game.js'

let seed=73902
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const indices=Array.from({length:LEN},(_,i)=>i)
const perform=(g,act,path=[])=>[...g.act(act,path)]
const clear=events=>events.find(e=>e.type==='clear')
function check(g){
  assert.equal(g.cells.length,LEN)
  assert.equal(new Set(g.cells.map(t=>t.id)).size,LEN)
  assert.ok(g.cells.every((t,i)=>g.holes.includes(i)?t.gap:t.k>=0&&t.k<6))
  assert.ok(g.power>=0&&g.power<=ENERGY)
  if(!g.over)assert.ok(g.hint(),'No legal move')
  if(g.classic)assert.equal(matches(g.cells).length,0,'Unresolved match')
  if(g.frost.length)assert.equal(g.goals[2].left,g.frost.length)
}
function follow(g){
  const path=g.hint()
  const event=perform(g,path.length===1?'bonus':g.classic?'swap':g.mode,path)
  assert.ok(clear(event),'unusable hint')
}
function patterned(mode='swap'){
  const g=new Game(mode)
  g.holes=[];g.cells=indices.map(i=>g.piece((x(i)+y(i)*2)%6))
  return g
}
test('board boundaries and diagonals',()=>{
  assert.equal(near(0,9,true),true)
  assert.equal(near(0,9),false)
  assert.equal(near(7,8),false)
  assert.equal(near(-1,0),false)
  assert.deepEqual(around(63,true).sort(),[54,55,62])
})
test('Sampled endless stages can deal, clear, shuffle and apply valid hinted moves',()=>{
  for(const mode of Object.keys(MODES))for(const level of [...indices.map(n=>n+1),501,1000,100001,1000001]){
    const g=new Game(mode,level)
    check(g)
    const steps=g.steps
    perform(g,'shuffle')
    check(g)
    assert.equal(g.steps,steps)
    follow(g)
    check(g)
    const power=perform(g,'power')
    assert.equal(clear(power).hit.length,g.open.length)
    if(g.steps!==null)assert.equal(steps-1,g.steps)
    check(g)
    for(let n=0;!g.over&&n<7;n++){follow(g);check(g)}
    const clone=new Game(mode,level,JSON.parse(JSON.stringify(g)))
    assert.deepEqual(clone,g)
    assert.deepEqual(clone.hint(),g.hint())
  }
})
test('invalid swaps animate back without spending steps or changing board',()=>{
  const g=patterned(),before=JSON.stringify(g)
  assert.deepEqual(perform(g,'swap',[0,1]).map(e=>e.type),['swap','undo'])
  assert.deepEqual(perform(g,'swap',[7,8]),[])
  assert.deepEqual(perform(g,'swap',[0,9]),[])
  assert.equal(before,JSON.stringify(g))
})
test('four, five, T and L shapes produce the correct bonuses',()=>{
  for(const [run,fx] of [[[24,25,26,27],'h'],[[3,11,19,27],'v'],[[9,10,11,12,13],'rainbow'],[[0,1,2,9,17],'burst'],[[0,1,2,8,16],'burst']]){
    const g=patterned()
    for(const i of run)g.cells[i].k=9
    const groups=matches(g.cells,[run[1]])
    assert.equal(groups.length,1)
    assert.equal(groups[0].fx,fx)
    assert.equal(groups[0].at,run[1])
    assert.deepEqual(groups[0].hit.sort((a,b)=>a-b),run)
  }
})
test('expansion is transitive and each cleared cell scores only once',()=>{
  const g=patterned('group')
  g.cells[2].fx='h';g.cells[7].fx='v';g.cells[63].fx='burst'
  const e=clear(perform(g,'bonus',[2]))
  assert.equal(e.triggers.length,3)
  assert.equal(e.hit.length,17)
  assert.equal(e.points,170)
  assert.equal(g.steps,31)
})
test('two adjacent specials combine and chaining a rainbow pair clears all 64',()=>{
  for(const [a,b,min] of [['h','v',15],['burst','burst',25],['burst','h',39],['rainbow','v',32],['rainbow','rainbow',64]]){
    const g=patterned()
    g.cells[26].fx=a;g.cells[27].fx=b
    const e=clear(perform(g,'swap',[26,27]))
    assert.ok(e.hit.length>=min,a+' + '+b+' hit '+e.hit.length)
    assert.equal(e.hit.length,new Set(e.hit).size)
    check(g)
  }
})
test('orthogonal group, diagonal line and closed loop use different rules',()=>{
  const g=patterned('group')
  g.cells[0].k=g.cells[9].k=0
  assert.deepEqual(cluster(g.cells,0),[0])
  assert.deepEqual(perform(g,'group',[0]),[])
  g.cells[1].k=0
  assert.equal(clear(perform(g,'group',[0])).hit.length,3)
  const line=patterned('link')
  for(const i of [0,9,18,27])line.cells[i].k=1
  assert.deepEqual(perform(line,'link',[0,18,9]),[])
  assert.deepEqual(perform(line,'link',[0,9,0]),[])
  assert.equal(clear(perform(line,'link',[0,9,18,27])).bonuses.length,1)
  const ring=patterned('link')
  for(const i of [0,1,9,8,63])ring.cells[i].k=2
  const expected=ring.cells.filter(t=>t.k===2).length
  const e=clear(perform(ring,'link',[0,1,9,8,0]))
  assert.equal(e.hit.length,expected)
  assert.ok(e.hit.includes(63))
})
test('ice layers break once per wave and each goal counts layers',()=>{
  const g=new Game('group',18)
  const start=g.frost.length,covered=new Set(g.frost).size
  perform(g,'power')
  assert.equal(g.frost.length,start-covered)
  assert.equal(g.goals[2].left,start-covered)
  assert.ok(g.frost.length)
  assert.equal(g.power,0)
  assert.deepEqual(perform(g,'power'),[])
  assert.equal(g.steps,36)
})
test('hammer can refill charge but neither booster costs a step',()=>{
  const g=patterned('group'),steps=g.steps
  g.power=ENERGY-4
  assert.equal(clear(perform(g,'hammer',[0])).hit.length,4)
  assert.equal(g.power,ENERGY)
  perform(g,'power')
  assert.equal(g.power,0)
  assert.equal(g.steps,steps)
  perform(g,'hammer',[5])
  assert.deepEqual(perform(g,'hammer',[6]),[])
  assert.equal(g.hammer,0)
})
test('automatic remix resolves a dead board',()=>{
  const g=patterned()
  assert.equal(g.hint(),null)
  g.remix();check(g)
})
test('final move can win, goal and timeout freeze play',()=>{
  const g=patterned('group')
  g.steps=1;g.goals=[{k:g.cells[0].k,left:1}];g.cells[1].k=g.cells[0].k
  perform(g,'group',[0])
  assert.equal(g.won,true)
  assert.equal(g.steps,0)
  assert.deepEqual(perform(g,'shuffle'),[])
  const rush=new Game('rush');rush.seconds=0
  assert.equal(rush.won,false);assert.equal(rush.over,true)
  assert.deepEqual(perform(rush,'power'),[])
})
