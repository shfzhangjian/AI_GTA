import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:640,height:250}})
  const source='data:text/javascript;base64,'+(await readFile('src/rideContest.js')).toString('base64')
  const results=await page.evaluate(async url=>{
    document.body.style.cssText='background:#50739a;color:white'
    const {rideContest}=await import(url)
    const tests=[]
    for(const id of [4,5]){
      const cycle=id===4?5:3
      const targets=[.5,.37,.62,.55,.56,.65,.4,.43,.36,.48].map((mark,i)=>(i+.05+mark*.9)*cycle)
      for(const fps of [10,24,60,144]){
        for(const mode of ['perfect','idle','spam','fine','good']){
          const ride=rideContest(id,document.body),state={}
          ride.update(-1,{press:true},state)
          if(!document.querySelector('.ride-contest').hidden)throw Error('Overlay before start')
          const frames=targets.map(time=>Math.round((time+cycle*(mode==='fine'?.04:mode==='good'?.07:0))*fps))
          for(let i=0;i<10*cycle*fps;i++){
            const press=mode==='spam'||(mode!=='idle'&&frames.includes(i))
            ride.update(i/fps,{press},state)
          }
          state.done=true
          ride.update(10*cycle,{press:true},state)
          if(!document.querySelector('.ride-contest').hidden)throw Error('Overlay after finish')
          tests.push({id,fps,mode,score:state.score})
          ride.destroy()
          if(document.querySelector('.ride-contest'))throw Error('Overlay leak')
        }
      }
    }
    const preview=rideContest(5,document.body)
    preview.update(1.38,{}, {})
    return tests
  },source)
  for(const test of results){
    const expected={perfect:1000,idle:0,spam:0,fine:700,good:400}
    const {mode,score,fps}=test
    if(fps>=24||!['fine','good'].includes(mode))assert.equal(score,expected[mode],JSON.stringify(test))
  }
  if(process.argv.includes('--preview'))console.log((await page.screenshot()).toString('base64'))
  else console.log('LAN photo contest passed',results.length,'rounds from 10 to 144 FPS, both ride lengths and input lockout')
}finally{await browser.close()}
