import {start} from './preview.mjs'
import assert from 'node:assert/strict'
const {browser,page}=await start(1600,900,false)
const issues=[]
page.on('pageerror',e=>issues.push(e.message))
const key=k=>page.keyboard.press(k)
const mode=()=>page.evaluate(()=>document.body.dataset.mode)
try{
 await page.waitForTimeout(340)
 await page.screenshot({path:'video/Wingfall.jpg',quality:96})
 for(let i=1;i<=3;i++){
  await key(String(i))
  assert.equal(await page.locator('.suit.selected b').textContent(),['猎隼','雨燕','金雕'][i-1])
 }
 await key('1');await key('g');await key('g')
 await key('Space');assert.equal(await mode(),'flying')
 await page.waitForTimeout(950)
 await page.screenshot({path:'work/live-exit.jpg',quality:94})
 await page.waitForTimeout(3660)
 for(const k of ['1','2','3','4']){
  await key(k)
  if(k==='2'){
   await page.keyboard.down('x');await page.waitForTimeout(675)
   await page.screenshot({path:'work/live-dip.jpg',quality:94})
   await page.keyboard.up('x')
   await page.mouse.move(715,347);await page.mouse.down();await page.mouse.move(1090,615,{steps:9})
   await page.waitForTimeout(420)
   await page.screenshot({path:'work/live-wing.jpg',quality:94})
   await page.mouse.up();await page.waitForTimeout(525)
  }
  if(k==='3'){await page.mouse.move(780,460);await page.mouse.down();await page.mouse.move(535,360,{steps:8});await page.mouse.up()}
  await page.waitForTimeout(240)
  await page.screenshot({path:'work/live-cam'+k+'.jpg',quality:91})
 }
 await key('m');await key('v');await key('v')
 await key('p');assert.equal(await mode(),'pause')
 await key('p');assert.equal(await mode(),'flying')
 await key('r');assert.equal(await mode(),'flying')
 await key('Escape')
 await page.locator('#back').click()
 assert.equal(await mode(),'hangar')
 for(const [stage,keyName] of [['narrows','5'],['avenue','6']]){
  if(stage==='narrows')await key(keyName)
  else {
    await page.locator('[data-district="shanghai"]').click()
    await page.locator('[data-sky="rain"]').click()
    assert.equal(await page.locator('[data-district="shanghai"]').getAttribute('aria-pressed'),'true')
    await page.locator('#'+stage).click()
  }
  await page.waitForTimeout(720)
  assert.equal(await mode(),'flying')
  await page.screenshot({path:'work/live-'+stage+'.jpg',quality:94})
  await key('Escape');await page.locator('#back').click()
  assert.equal(await mode(),'hangar')
 }
 await page.locator('#quality').click()
 console.log('new resolution',await page.locator('#view').evaluate(c=>[c.width,c.height]))
 await key('Space');await page.waitForTimeout(2800)
 assert.equal(await mode(),'flying')
 const entry=page.url()
 for(const [city,sky] of [['chongqing','dusk'],['hongkong','night'],['shenzhen','rain'],['shanghai','rain'],['beijing','dusk'],['paris','day']]){
  await page.goto(entry+'?demo='+city)
  await page.waitForFunction(()=>window.wingReady,null,{timeout:90000})
  assert.equal(await mode(),'briefing')
  assert.equal(await page.locator('[data-district][aria-pressed=true]').getAttribute('data-district'),city)
  assert.equal(await page.locator('[data-sky][aria-pressed=true]').getAttribute('data-sky'),sky)
  await page.click('#demoGo')
  assert.equal(await mode(),'flying')
  await key('Escape')
  await page.click('#back')
  assert.equal(await mode(),'hangar')
 }
 assert.deepEqual(issues,[])
 console.log('Interactive smoke test passed')
}finally{await browser.close()}
