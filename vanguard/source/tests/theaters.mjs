// Drive the release build through the same commands available to players.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const output=resolve('checks/theaters')
mkdirSync(output,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url=pathToFileURL(resolve('dist/index.html')).href
async function test(width,height){
  const touch=width<950
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
  p.setDefaultTimeout(16000)
  const click=selector=>touch?p.locator(selector).tap():p.locator(selector).click()
  const label=selector=>p.locator(selector).textContent()
  const snap=name=>p.screenshot({path:resolve(output,name+'-'+width+'.jpg'),quality:94})
  try{
    await p.goto(url+'?map=10')
    await p.waitForSelector('#theater')
    assert.equal(await label('#mapname'),'双帆水道')
    assert.equal(await label('#unitname'),'两栖登陆舰')
    assert.match(await label('#reserves'),/1\/4/)
    await snap('coast')
    if(touch)await click('#ship-orders [data-action=special]')
    else await p.keyboard.press('r')
    await p.waitForFunction(()=>document.querySelector('#ship-orders [data-action=special] span').textContent==='已登陆')
    await p.waitForFunction(()=>document.querySelector('time').textContent>='00:04')
    await snap('assault')
    await click('#theater')
    assert(await p.isVisible('#chart'))
    await snap('chart')
    await click('#chart')
    assert(await p.isHidden('#modal'))
    await click('#battle')
    for(const [chapter,count] of [[0,9],[1,7],[2,3],[3,2]]){
      await click('[data-chapter="'+chapter+'"]')
      assert.equal(await p.locator('[data-map]').count(),count)
    }
    await click('[data-map="20"]')
    await click('[data-force="1"]')
    await click('[data-menu=start]')
    await p.waitForSelector('#modal',{state:'hidden'})
    assert.equal(await label('#mapname'),'烬湾空袭')
    assert.equal(await label('#side'),'红方')
    assert.equal(await label('#unitname'),'战斗机')
    await snap('defender')
    if(!touch){
      await p.keyboard.press('f')
      await p.waitForSelector('body.fp')
      await snap('interceptor')
      await p.keyboard.press('f')
      await p.waitForSelector('body:not(.fp)')
    }
    await click('#battle')
    await click('[data-chapter="2"]')
    await click('[data-map="19"]')
    await click('[data-force="0"]')
    await click('[data-menu=start]')
    assert.equal(await label('#mapname'),'旧城广场')
    assert.equal(await label('#side'),'蓝方')
    assert(await p.isHidden('#reserves'))
    assert(await p.isHidden('#fleet'))
    await click('#theater')
    await snap('city')
    await click('[data-jump="0"]')
    assert.equal(await label('#unitname'),'指挥中心')
    assert.deepEqual(errors,[])
    console.log(width,height,'landing, chart, side switch, air defense and city passed')
  }finally{
    if(errors.length)console.warn(errors)
    await p.close()
  }
}
try{
  await test(1440,900)
  await test(844,390)
  await test(390,844)
}finally{await browser.close()}
