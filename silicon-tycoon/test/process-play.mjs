import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {fresh} from '../src/engine.js'

const browser=await chromium.launch({channel:'chrome'})
const url=new URL('../release/芯片大亨.html',import.meta.url).href
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
page.on('pageerror',e=>{console.error(e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
await page.context().setOffline(true)
const get=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('silicon-tycoon-1')))
const key=k=>page.locator('#overlay [data-a="'+k+'"]:visible,body:not(:has(.veil)) #hud [data-a="'+k+'"]:visible').first()
const click=async(...keys)=>{for(const k of keys)await key(k).click({timeout:4200})}
try{
  await page.goto(url)
  await page.waitForFunction(()=>window.ready)
  const old=fresh()
  delete old.qualified;delete old.siliconFlow;old.version=1;old.day=10;old.speed=0
  old.lots.filter(Boolean).forEach(l=>delete l.cells)
  const save=process.env.LEGACY?JSON.parse(await readFile(process.env.LEGACY,'utf-8')):old
  await page.evaluate(v=>localStorage.setItem('silicon-tycoon-1',JSON.stringify(v)),save)
  await page.reload();await page.waitForFunction(()=>window.ready)
  await click('speed:0')
  assert.equal((await get()).day,save.day)
  assert.equal((await get()).version,2)
  assert.deepEqual((await get()).orders,save.orders)
  await click('settings','reset','restart','speed:0','line')
  await page.locator('#machineView canvas').waitFor({timeout:5000})
  await click('cellShift:0','step')
  let s=await get()
  assert.ok(s.orders[0].flow.fab[2].n>0&&s.orders[0].fab===58)
  await click('lineTab:trace','detail:101','feedLimit:101:3','close')
  assert.equal((await get()).orders[0].feedLimit,3)
  await click('line','cellShift:-1','machine','step')
  assert.ok((await get()).orders[0].fab>58)
  await click('service','lineTab:tech','place:research')
  await page.waitForTimeout(750)
  await click('site:5','build:5','line','station:2','lineTab:tech','path:2','develop:2')
  assert.equal((await get()).project.status,'study')
  for(let j=0;j<9;j++)await click('step')
  assert.equal((await get()).project.status,'ready')
  if(await key('purchase').isVisible()){await click('purchase','waferBuy:5','back')}
  await click('pilot:2','step')
  assert.equal((await get()).project.runs,3)
  await page.reload();await page.waitForFunction(()=>window.ready)
  await click('research')
  await page.locator('.rdLink').first().click()
  await click('step','deploy:2')
  assert.equal((await get()).lots[4].cells[2].recipe,2)
  console.log('Legacy save, WIP, daily release, investment, pilot, resume and deployment OK')
  const models=new Set()
  for(const lot of [0,3,4,1,2]){
    await click('line:'+lot)
    const list=page.locator('.station')
    for(let j=0;j<await list.count();j++){
      await click('station:'+j)
      await page.locator('#machineView canvas').waitFor({timeout:2500})
      models.add(await page.locator('#machineView').getAttribute('data-model'))
    }
  }
  assert.equal(models.size,23)
  await click('line:4','station:2')
  for(const [width,height] of [[1440,900],[1024,768],[390,844],[844,390]]){
    await page.setViewportSize({width,height})
    for(const tab of ['ops','trace','tech']){
      await click('lineTab:'+tab)
      const dims=await page.locator('.content').evaluate(el=>[el.clientWidth,el.scrollWidth])
      assert.ok(dims[1]<=dims[0]+1,[width,tab,dims].join(' '))
    }
  }
  console.log('23 workstation models and 4 sizes OK')
  assert.deepEqual(errors,[])
} catch(e){
  await page.screenshot({path:'/tmp/process-error.png'})
  throw e
} finally{await browser.close()}
