import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,MODES,around,matches,cluster} from '../src/game.js'
import {RESCUE,RESCUE_BONUS,rescueWave} from '../src/rescue.js'

const act=(g,op,path=[])=>Array.from(g.act(op,path))
const cages=g=>g.cells.flatMap((t,i)=>t.lock?[[i,t.id,t.k,t.lock.kind,t.lock.left]]:[])
const sites=g=>cages(g).map(([i,,,kind,l])=>[i,kind,l])
test('Rescue boards have reproducible sites, clear neighbours and legal openings',()=>{
 for(const mode of Object.keys(MODES))for(const level of [1,2,4,5,7,8,10,11,16,23,41,67,134,2005]){
   const a=new Game(mode,level,null,39420,34000,{twins:3})
   const b=new Game(mode,level,null,39420)
   assert.deepEqual(sites(a),sites(b))
   if(a.frost.length||a.boss){assert.equal(cages(a).length,0);continue}
   assert.ok(cages(a).length>=4)
   assert.ok(a.hint().every(i=>!a.cells[i].lock))
   for(const [i,,,,left] of cages(a)){
     assert.equal(a.cells[i].fx,'')
     assert.ok(left>=2&&left<=3)
     assert.ok(around(i).filter(j=>!a.cells[j].gap&&!a.cells[j].lock).length>=2)
   }
   if(mode==='rush')assert.deepEqual(a.goals,[])
   else assert.equal(a.goals[2].left,cages(a).length)
 }
})
test('Ice needs edge contact, vines also accept corners. Multiple overlaps strip just one layer',()=>{
 const c=Array.from({length:64},()=>({}))
 c[18].lock={kind:'ice',left:3}
 c[21].lock={kind:'vine',left:3}
 assert.deepEqual(rescueWave(c,[9,12],around).changes.map(t=>t.i),[21])
 const targets=[10,17,18,19,21,22,29]
 const hit=rescueWave(c,targets,around)
 assert.equal(c[18].lock.left,2)
 assert.equal(c[21].lock.left,1)
 assert.deepEqual(hit.cleared,[10,17,19,22,29])
 const last=rescueWave(c,[21,20,28,29],around)
 assert.deepEqual(last.freed,[21])
 assert.equal(last.cleared.filter(i=>i===21).length,1)
})
test('Locks stop swap, group, links and automatic lines. No invalid move charges a turn',()=>{
 for(const mode of Object.keys(MODES)){
   const g=new Game(mode,1,null,2)
   const [[i]]=cages(g)
   const j=around(i).find(j=>!g.cells[j].gap)
   const before=JSON.stringify(g)
   assert.deepEqual(act(g,g.classic?'swap':g.mode,[i,j]),[])
   assert.equal(JSON.stringify(g),before)
   assert.deepEqual(cluster(g.cells,i),[])
   for(const j of [i-1,i,i+1])g.cells[j].k=12
   assert.ok(!matches(g.cells).some(m=>m.hit.includes(i)))
 }
})
test('Power, gravity, shuffle, resume and hammer keep the same animal until the final blow',()=>{
 const g=new Game('group',1,null,2)
 const initial=cages(g)
 const [wave]=act(g,'power')
 assert.equal(wave.freed.length,0)
 assert.equal(wave.changes.length,initial.length)
 assert.equal(g.score,10*(g.open.length-initial.length))
 assert.equal(g.power,0)
 assert.equal(g.goals[2].left,initial.length)
 act(g,'shuffle')
 const restored=new Game('group',1,JSON.parse(JSON.stringify(g)))
 assert.deepEqual(cages(restored),initial.map(([i,id,k,kind,left])=>[i,id,k,kind,left-1]))
 const id=g.cells[10].id
 const [hammer]=act(restored,'hammer',[10])
 assert.deepEqual(hammer.freed,[10])
 assert.equal(hammer.points,hammer.cleared.length*10+RESCUE_BONUS)
 assert.equal(restored.rescued,1)
 assert.equal(restored.goals[2].left,initial.length-1)
 assert.ok(!restored.cells.some(t=>t.id===id))
})
test('Three separate waves are required. Only the last one counts toward rescue and colour goals',()=>{
 const g=new Game('group',4,null,2)
 const [[i,id,k]]=cages(g).filter(t=>t[4]===3)
 g.goals=[{k:RESCUE,left:1},{k,left:1}]
 for(const [j,t] of g.cells.entries())if(i!==j&&t.k===k)t.k=(k+1)%6
 for(const op of ['hammer','hammer','power']){
   const [wave]=act(g,op,op==='power'?[]:[i])
   if(op!=='power'){
     assert.equal(g.cells[i].id,id)
     assert.equal(g.won,false)
     assert.ok(g.goals.every(t=>t.left===1))
     assert.ok(!wave.cleared.includes(i))
     for(const [j,t] of g.cells.entries())if(i!==j&&t.k===k)t.k=(k+1)%6
   }else{
     assert.ok(wave.freed.includes(i))
     assert.ok(g.won)
   }
 }
})
test('No new objectives are injected into an existing pre-rescue round',()=>{
 const slot=new Game('group',1,null,2)
 for(const t of slot.cells)delete t.lock
 slot.goals[2]={k:4,need:10,left:10}
 delete slot.rescued
 const fresh=new Game('group',1,structuredClone(slot))
 assert.equal(cages(fresh).length,4)
 const active=new Game('group',1,{...slot,turn:2})
 assert.equal(cages(active).length,0)
 assert.deepEqual(active.goals,slot.goals)
})
