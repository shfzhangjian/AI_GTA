import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const local=spawn(process.execPath,['play/localhost.cjs','--test'],{env:{...process.env,FROSTLIGHT_PORT:'38961'}})
local.stderr.on('data',d=>console.error(d.toString()))
await once(local.stdout,'data')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:38961/'))errors.push('external request '+r.url())})
 await page.goto('http://127.0.0.1:38961/?qa=1')
 await page.waitForFunction(()=>window.__park!=null)
 await page.evaluate(async src=>{
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=640;c.height=480
   const img=new Image();img.src=src;await img.decode()
   setInterval(()=>{g.fillStyle='#213857';g.fillRect(0,0,640,480);g.drawImage(img,1198,804,300,396,170+Math.sin(performance.now()/500)*12,30,300,396)},45)
   window.requests=0;window.tracked=0
   navigator.mediaDevices.getUserMedia=async options=>{
     if(options.audio!==false)throw Error('unexpected audio')
     requests++;const stream=c.captureStream(20);window.streamTracks=stream.getTracks();return stream
   }
 },'data:image/png;base64,'+(await readFile('art/pose-preview.png')).toString('base64'))
 await page.click('#go')
 await page.evaluate(()=>{
   const person=__park.app.players[0].person,apply=person.applyWorldPose
   person.applyWorldPose=points=>{const ok=apply(points);if(ok&&points.length===33)tracked++;return ok}
 })
 await page.click('#pause')
 assert.equal(await page.evaluate(()=>requests),0)
 await page.click('#motion')
 await page.waitForFunction(()=>__park.app.live?.active)
 await page.click('#resume')
 await page.waitForFunction(()=>tracked>=2)
 await page.screenshot({path:'qa/live.jpg',quality:87})
 await page.click('#pause');await page.click('#homeBtn')
 const stats=await page.evaluate(()=>({requests,tracked,states:streamTracks.map(t=>t.readyState)}))
 assert.deepEqual(stats.states,['ended']);assert.equal(stats.requests,1)
 console.log('Local server and pose test',stats)
 await page.click('[data-n="4"]');await page.click('#go')
 await page.evaluate(()=>{
    const q=__park
    for(let i=0;i<4;i++){
      q.menus.map(i)
      document.querySelector('[data-d="'+[0,2,3,5][i]+'"]').click()
      document.getElementById('join').click()
    }
    q.step(5)
 })
 await page.waitForTimeout(1000)
 await page.screenshot({path:'qa/mixed.jpg',quality:94})
 await page.keyboard.press('r')
 await page.waitForTimeout(320);await page.screenshot({path:'qa/pov.jpg',quality:91})
 console.log('Mixed split and first person',await page.evaluate(()=>__park.app.players.map(p=>[p.run.g.name,p.run.pov])))
 assert.equal(errors.length,0,errors.join(' '))
}finally{local.kill();await browser.close()}
