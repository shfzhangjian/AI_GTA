// Run against the offline build, using the same scrolling notes a player sees.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const errors=[]
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>errors.push(e.message))
p.on('requestfailed',r=>errors.push(r.url().slice(0,60)))
await p.goto(pathToFileURL(resolve('BeatShift.html')).href)
await p.locator('#loading.done').waitFor({state:'attached',timeout:5000})
await p.keyboard.press('ArrowLeft')
assert.equal(await p.locator('#trackName').textContent(),'REDLINE')
await p.getByText('困难',{exact:true}).first().click()
await p.keyboard.press('Space')
await p.waitForSelector('.note')
await p.evaluate(()=>{
  const sent=new WeakSet()
  let frames=0,start=performance.now(),worst=0,last=start,hits=0
  const loop=()=>{
    const now=performance.now()
    worst=Math.max(worst,now-last);last=now
    frames++
    for(const n of document.querySelectorAll('.note')){
      if(!sent.has(n)&&parseFloat(n.style.left)<=15.35&&!document.querySelector('dialog[open]')){
        sent.add(n)
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+n.textContent}));hits++
      }
    }
    window.testPerf={fps:Math.round(frames*1000/(now-start)),worst,hits}
    if(!document.querySelector('.result'))requestAnimationFrame(loop)
  }
  loop()
})
await p.waitForTimeout(4350)
console.log('early score',await p.locator('#score').textContent(),await p.evaluate(()=>window.testPerf))
await p.keyboard.press('Escape')
await p.waitForSelector('#overlay[open]')
const time=await p.locator('#timeLeft').textContent()
await p.waitForTimeout(1070)
assert.equal(await p.locator('#timeLeft').textContent(),time)
await p.keyboard.press('Space')
await p.waitForTimeout(3100)
await p.screenshot({path:'/tmp/bs-gameplay.png'})
await p.waitForSelector('.result',{timeout:67000})
console.log(await p.locator('#overlay').innerText(),await p.evaluate(()=>window.testPerf))
await p.screenshot({path:'/tmp/bs-result.png'})
const score=await p.locator('#score').textContent()
assert.ok(+score>900000)
await p.getByText('返回选曲',{exact:true}).click()
assert.equal(await p.locator('#best').textContent(),score)
await p.reload()
await p.locator('#loading.done').waitFor({state:'attached'})
await p.keyboard.press('ArrowLeft')
await p.getByText('困难',{exact:true}).first().click()
assert.equal(await p.locator('#best').textContent(),score)
assert.deepEqual(errors,[])
console.log('PASS · full offline round, pause/resume, results and local persistence')
}finally{await browser.close()}
