// Exercise the release page without app test hooks, including touch and red.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const base=process.env.QUARTET_URL||pathToFileURL(resolve('dist/index.html')).href
const output=resolve('checks/quartet')
mkdirSync(output,{recursive:true})
async function play(width,height,red=false){
  const touch=width<950
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=selector=>p.locator(selector)[touch?'tap':'click']()
  const shot=label=>p.screenshot({path:output+'/'+label+width+'.jpg',quality:94})
  const follow=p.locator('#q-follow')
  try{
    await p.goto(base+'?map=21&v=70'+(red?'&side=red':''),{waitUntil:'domcontentloaded',timeout:99000})
    await p.waitForSelector('#q-event.start')
    assert.equal(await p.textContent('#mapname'),'断潮群岛')
    assert.equal(await p.locator('[data-q-front]').count(),4)
    assert.equal(await p.textContent('#side'),red?'红方':'蓝方')
    await shot('start')
    await click('#q-event')
    assert.equal(await follow.getAttribute('aria-pressed'),'true')
    await click('[data-action=rate]')
    await p.waitForFunction(()=>document.querySelector('#q-event strong').textContent==='四港登船')
    await shot('loading')
    await click('[data-q-front="1"]')
    await p.waitForSelector('#q-follow[aria-pressed="false"]')
    await click('#q-brief')
    await p.waitForSelector('#q-log')
    await click('#q-lines')
    await shot('chart')
    await click('[data-transports="1"]')
    await p.waitForSelector('#chart',{state:'hidden'})
    if(!red){
      const marine=p.locator('[data-action=marine]')
      await p.waitForFunction(()=> !document.querySelector('[data-action=marine]').disabled)
      await marine[touch?'tap':'click']()
      await p.waitForSelector('body.fp.riding')
      await shot('soldier')
      await p.keyboard.press('f')
      await p.waitForSelector('body:not(.fp)')
    }
    await click('#q-follow')
    await p.waitForSelector('#q-follow[aria-pressed=true]')
    await click('[data-action=rate]')
    await p.waitForFunction(()=>+document.querySelector('#q-event i').textContent>=4)
    assert.deepEqual(errors,[])
    console.log('OK',width,height,red?'defend':'invade',await p.textContent('#q-event strong'))
  }finally{if(errors.length)console.error(errors);await p.close()}
}
try{
  await Promise.all([play(1366,850),play(844,390,true),play(390,844)])
}finally{await browser.close()}
