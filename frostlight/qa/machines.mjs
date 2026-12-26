import * as T from 'three'
import {strict as assert} from 'node:assert'
import {createCarousel,createWheel} from '../src/machines.js'
import {createCurling} from '../src/curling.js'
import {colors} from '../src/shared.js'

const valid=s=>assert.ok([s.yaw,...s.position,...s.camera,...s.target].every(Number.isFinite))
const ids=[0,1,2,3]
for(const [create,duration] of [[createCarousel,30],[createWheel,50]]) {
  const ride=create()
  for(const start of [0,1,6372.3]) {
    for(let k=0;k<duration*15;k++) {
      const t=start+k/15
      ride.update(t)
      for(const gap of [0,.121,2.5]) {
        const states=ids.map(i=>ride.ride(i,k/15+gap*i,start-gap*i))
        states.forEach(valid)
        for(let i=0;i<states.length;i++)for(let j=0;j<i;j++)
          assert.ok(states[i].position.distanceTo(states[j].position)>.51,'Seats overlap')
      }
    }
  }
  console.log(create.name,'passed simultaneous and staggered entry')
}
const scene=new T.Scene(),start=createCurling(scene)
let baseline
for(const fps of [30,60,120]) {
  const rounds=ids.map(i=>start(i,colors[i]))
  const results=[]
  let states=rounds.map(run=>run.update(0,{}))
  for(let shot=0;shot<3;shot++) {
    for(let k=0;k<.9*fps;k++) {
      states=rounds.map((run,i)=>run.update(1/fps,{held:true,press:k===0,x:i===3?1:0,y:i===1?-1:1}))
      states.forEach(valid)
    }
    rounds.forEach(run=>run.update(1/fps,{release:true}))
    let next=Array(4).fill(false)
    for(let k=0;k<fps*19;k++) {
      states=rounds.map((run,i)=>run.update(next[i]?0:1/fps,{held:i===2&&k<fps*.5}))
      states.forEach((s,i)=>{
        valid(s)
        assert.ok(s.score>=0&&s.score<=300)
        next[i]=s.done||s.stat.startsWith('第 '+(shot+2)+' /')
      })
      if(next.every(Boolean))break
    }
    assert.ok(next.every(Boolean),'Missed end of shot')
    results.push(states.map(s=>s.score))
  }
  assert.ok(states.every(s=>s.done))
  assert.ok(results[2][0]>0)
  assert.equal(results[2][3],0)
  rounds.forEach(run=>run.destroy())
  assert.equal(scene.children.length,1,'Round left active objects')
  if(baseline)assert.deepEqual(results,baseline,'Frame rate changed the result')
  baseline=results
  console.log(fps,'FPS, four concurrent curling rounds',results)
}
