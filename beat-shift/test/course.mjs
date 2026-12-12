import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Chase,Cypher,raceTime} from '../src/course.js'
import {tracks,maxScore} from '../src/rhythm.js'
import {dummyRig} from '../src/dance.js'
import {streetPose} from '../src/breaking.js'

test('Course timing stays stable across frame rates, including dropped frames',()=>{
  const a=new Chase('run',0,1),b=new Chase('run',0,1)
  a.advance(40)
  for(let i=1;i<=1440;i++)b.advance(i/36)
  assert.equal(a.points,b.points);assert.equal(a.crashes,b.crashes)
  assert.equal(raceTime(42938),'00:42.94')
})
test('Parkour distinguishes slide, vault, collision, blocked lane and movement',()=>{
  const run=new Chase('run',0,1)
  run.advance(1.61);assert.equal(run.input(1),true)
  run.advance(2.034);assert.equal(run.clears,1)
  run.advance(3.3);run.input(0)
  run.advance(6.11);assert.equal(run.lane,-1);assert.ok(!run.input(0));run.input(2)
  run.advance(6.51);assert.equal(run.clears,2);assert.equal(run.crashes,0)
  run.advance(64);assert.equal(run.finished,true);assert.ok(run.crashes>0)
})
for(let track=0;track<3;track++)for(let level=0;level<3;level++){
  test(tracks[track].title+' '+level+' · full parkour, race and dance round',()=>{
    const p=60/tracks[track].bpm
    const race=new Chase('skate',track,level),run=new Chase('run',track,level)
    const slow=new Chase('skate',track,level)
    slow.advance(128*p)
    assert.ok(slow.finished)
    for(const course of [race,run]){
      let last=-1
      for(let frame=0;frame<17100&&!course.finished;frame++){
        const t=frame/120
        course.advance(t)
        const hint=course.hint
        if(hint&&hint.seconds<.405&&hint.object!==last){
          last=hint.object
          course.input(hint.lane)
        }
        if(course.race&&Math.abs(t/p-Math.round(t/p))<.009)course.input(2)
      }
      assert.ok(course.finished)
      assert.equal(course.distance,course.length)
      assert.ok(course.clears>1)
      assert.ok(course.crashes===0,'Route should be passable, got '+course.crashes+' crashes')
    }
    assert.equal(race.place,1)
    assert.ok(race.t<slow.t)
    const dance=new Cypher(track,level)
    assert.equal(dance.phrases.length,16)
    for(const [i,n] of dance.notes.entries()){
      assert.ok(n.beat%8>=4)
      assert.equal(n.beat,dance.demos[i].beat+4)
      assert.equal(n.lane,dance.demos[i].lane)
      assert.equal(dance.tap(n.lane,n.time),'perfect')
    }
    assert.equal(dance.score,maxScore)
  })
}
test('Power moves keep all joint positions finite and rotations normalised',()=>{
  const rig=dummyRig()
  for(let lane=0;lane<4;lane++)for(let frame=0;frame<72;frame++){
    const age=frame/60
    streetPose(rig,age*2,{lane,age})
    for(const {position,quaternion} of Object.values(rig)){
      assert.ok(position.toArray().every(Number.isFinite))
      assert.ok(Math.abs(quaternion.length()-1)<1e-6)
    }
  }
})
