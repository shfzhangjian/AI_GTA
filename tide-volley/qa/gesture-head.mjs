// View head and visor clearance along Z during an embrace, X during other gestures.
import {duetSample,reaction} from '../src/reactions.js'
import {measure} from './gesture-contact.mjs'
import assert from 'node:assert/strict'
const args=process.argv.slice(2)
const phases=process.env.PHASES?process.env.PHASES.split(',').map(Number):[.33,.38,.43,.47,.55,.73,.78]
for(const entry of args.length?args:['01','23','45','67','57','01L','06:low']){
 const [code,kind='hug']=entry.split(':')
 const ids=code.slice(0,2).split('').map(Number)
 const loss=code.endsWith('L'),score=reaction(ids,loss)
 const step=score.steps.find(s=>s.kind===kind)
 assert.ok(step,code+' has no '+kind+' in its routine')
 for(const phase of phases){
  const p=(step.start+phase*(step.end-step.start))/score.length
  const {min,info}=measure(ids,duetSample(ids,loss,p),true)
  console.log(entry,phase,...info.map(([name,g])=>name+' '+g.gap.toFixed(1)+'mm'))
  assert.ok(min>0,'Head or visor overlap on '+code+' at '+phase)
 }
}
