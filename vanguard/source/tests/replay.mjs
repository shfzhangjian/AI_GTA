import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {brief,plan} from '../src/ai-tactics.js'
import {snapshot} from '../src/sim.js'

// Bundle the JSON exactly as in build.mjs, without importing DOM or WebGL.
const {outputFiles}=await build({entryPoints:['src/replay.js'],bundle:true,format:'esm',write:false})
const {Replay}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))

for(const [match,file,expected] of [
  ['classic','match.json',{turns:28,tick:10832,winner:0}],
  ['cinema','match-cinema.json',{turns:50,tick:19665,winner:1}]
]){
  const data=JSON.parse(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'))
  const replay=match==='classic'?new Replay():new Replay(match)
  const game=replay.game
  assert.equal(game.tick,0)
  assert.equal(game.modelOpponent,true)
  const rounds=new Map(data.turns.map(t=>[t.tick,t.orders]))
  assert.equal(rounds.size,expected.turns)
  assert.equal(!!game.legacyDuel,match==='classic')
  assert.equal(replay.match,match)
  let turns=0
  const destroyed=[]
  while(game.winner==null&&game.tick<data.result.tick){
    const orders=rounds.get(game.tick)
    if(orders){
      const state=snapshot(game)
      assert.equal(orders.length,2)
      for(const [team,{cmd,action}] of orders.entries()){
        assert(brief(state,team).actions.includes(action))
        assert.deepEqual(plan(state,team,action,game.map).cmd,cmd)
      }
      turns++
    }
    replay.step()
    for(const e of game.events)if(e.type==='death')destroyed.push(e)
    game.events.length=0
    assert.equal(!!replay.mismatch,false)
  }
  assert.equal(turns,rounds.size)
  assert.equal(game.tick,data.result.tick)
  assert.equal(game.winner,data.result.winner)
  assert.equal(game.tick,expected.tick)
  assert.equal(game.winner,expected.winner)
  assert.equal(destroyed.at(-1).kind,'hq')
  assert.equal(destroyed.at(-1).team,1-game.winner)
  assert.deepEqual(game.players.map(p=>p.kills),data.result.kills)
  console.log(match,'replay verified',turns*2,'commands,',game.tick,'ticks,',game.winner?'red':'blue','wins')
  // The replay button carries the selected match through the reset.
  const fresh=new Replay(replay.match)
  assert.equal(fresh.game.tick,0)
  assert.equal(fresh.match,match)
  fresh.step()
  assert.equal(fresh.index,1)
  assert.equal(!!fresh.mismatch,false)
}
assert.equal(new Replay('../other.json').match,'classic')
