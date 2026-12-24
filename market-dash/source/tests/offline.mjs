import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push('external URL')})
 await p.addInitScript(()=>{
  const start=AudioBufferSourceNode.prototype.start
  window.played=[]
  AudioBufferSourceNode.prototype.start=function(...args){window.played.push(this.buffer.duration);return start.apply(this,args)}
 })
 await p.goto(pathToFileURL(resolve('dist/超市大作战.html')).href)
 const click=name=>p.locator('[data-act="'+name+'"]').first().click()
 await click('setup');await click('count:3');await click('player:1');await click('job:stock')
 await click('player:2');await click('job:cashier');await click('play')
 await p.waitForSelector('.jobtext')
 await click('g:2:use')
 await p.keyboard.down('ArrowUp');await p.waitForTimeout(550);await p.keyboard.up('ArrowUp');await p.waitForTimeout(240)
 await p.keyboard.press('Enter')
 await p.locator('.repricer').waitFor({timeout:7000})
 await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter')
 await p.locator('.repricer').waitFor({state:'detached'})
 await p.waitForTimeout(740)
 await p.screenshot({path:'checks/employee-round.jpg',quality:94})
 assert.equal(await p.locator('.view').count(),3)
 assert.match(await p.locator('.desklist').last().innerText(),/双扫/)
 assert.match(await p.locator('.jobtext').first().innerText(),/操作 1 次/)
 const played=await p.evaluate(()=>window.played)
 assert.ok(played.some(t=>t>38))
 assert.ok(played.some(t=>t>29&&t<31))
 assert.ok(played.some(t=>t>1&&t<1.45))
 assert.deepEqual(errors,[])
 console.log('Offline roles, announcing, music and ambience OK')
}finally{await browser.close()}
