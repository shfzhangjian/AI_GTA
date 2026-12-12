import test from 'node:test'
import assert from 'node:assert/strict'
import {Round,tracks,makeChart,maxScore,durationBeats} from '../src/rhythm.js'
import {dummyRig,pose} from '../src/dance.js'

for (const [index,song] of tracks.entries()){
  test(song.title+' · playable charts and scoring at each difficulty',()=>{
    let previous=0
    for(let level=0;level<3;level++){
      const notes=makeChart(index,level)
      assert.ok(notes.length>previous)
      assert.deepEqual([...new Set(notes.map(n=>n.lane))].sort(),[0,1,2,3])
      previous=notes.length
      let last=-5
      const round=new Round(index,level),late=new Round(index,level)
      for(const n of notes){
        assert.ok(n.beat>=0&&n.beat<durationBeats)
        assert.ok(n.time-last>.2)
        assert.equal(round.tap(n.lane,n.time),'perfect')
        assert.equal(late.tap(n.lane,n.time+.103),'good')
        last=n.time
      }
      assert.equal(round.best,notes.length);assert.equal(round.score,maxScore)
      assert.equal(round.n,notes.length);assert.equal(round.accuracy,'100.0%')
      assert.equal(late.accuracy,'65.0%')
      assert.equal(round.tap(0,last),null)
      const miss=new Round(index,level)
      assert.ok(miss.expire(durationBeats*60/song.bpm))
      assert.equal(miss.stats.miss,notes.length)
      assert.equal(miss.score,0);assert.equal(miss.combo,0)
    }
  })
}
test('A wrong key consumes only its note and breaks the combo',()=>{
  const round=new Round(0,1)
  assert.equal(round.tap(0,-.31),null)
  assert.equal(round.tap(0,.01),'perfect')
  assert.equal(round.tap(3,.49),'miss')
  assert.equal(round.tap(1,.50),null)
  assert.equal(round.combo,0)
  assert.equal(round.best,1)
  assert.equal(round.n,2)
  assert.equal(round.score,Math.round(maxScore/round.notes.length))
})
test('All joint transforms finite and quaternions normalized for every move',()=>{
  const rig=dummyRig()
  for(let lane=-1;lane<4;lane++){
    for(let i=0;i<=120;i++){
      const age=i/240
      pose(rig,3.2+age*2,{lane,age})
      for(const joint of Object.values(rig)){
        assert.ok(joint.position.toArray().every(Number.isFinite))
        assert.ok(Math.abs(joint.quaternion.length()-1)<.00001)
      }
    }
  }
})
