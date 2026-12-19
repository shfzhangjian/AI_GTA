import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage({viewport:{width:1366,height:850},hasTouch:true,reducedMotion:'no-preference'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(6500)
const idle=()=>p.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')==='false')
const game=()=>p.evaluate(()=>JSON.parse(localStorage['poffy2:runs']).group)
const cell=i=>'.cell[data-i="'+i+'"]'
const count=()=>p.innerText('#goals .rescueGoal b')
mkdirSync('preview',{recursive:true})
try{
  await p.addInitScript(()=>{
    if(!localStorage['poffy2:mode']){
      localStorage['poffy2:mode']='"group"'
      localStorage['poffy2:garden']=JSON.stringify({seed:2,total:0})
    }
  })
  await p.goto(pathToFileURL('index.html').href)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.locator('#mini .shell').count(),4)
  await p.click('#enter')
  await p.waitForTimeout(710)
  assert.equal(await count(),'4')
  const initial=await game()
  await p.click('.rescueGoal')
  await p.waitForSelector('dialog.rescuePanel[open]')
  await p.click('[data-do=resume]')
  await p.screenshot({path:'preview/动物救援.png'})
  for(const i of [10,13]){
    await p.click(cell(i))
    assert.equal(await p.locator('.nearLock').count(),await p.evaluate(i=>{
      const cells=[...document.querySelectorAll('#grid .cell')]
      return cells.filter((c,j)=>{
        const dx=Math.abs(i%8-j%8),dy=Math.abs((i>>3)-(j>>3))
        return j!==i&&!c.matches('.trapped,.gap')&&(i===10?dx+dy:Math.max(dx,dy))===1
      }).length
    },i))
    assert.deepEqual(await game(),initial)
  }
  await p.click('#power')
  await idle()
  assert.equal(await p.locator('#grid .layer1').count(),4)
  assert.equal(await p.locator('#grid use[href="#fracture"]').count(),2)
  assert.equal(await count(),'4')
  await p.click('#shuffle')
  await idle()
  await p.reload()
  for(const i of [10,13,42,45]){
    assert.equal((await game()).cells[i].id,initial.cells[i].id)
    assert.equal(await p.innerText(cell(i)+' .shell b'),'1')
  }
  await p.click('[data-view=tilt]')
  await p.waitForTimeout(700)
  await p.click('#hammer')
  await p.click(cell(10))
  await idle()
  assert.equal(await count(),'3')
  assert.equal((await game()).rescued,1)
  await p.setViewportSize({width:390,height:844})
  await p.waitForTimeout(720)
  await p.tap('#hammer')
  await p.tap(cell(13))
  await idle()
  assert.equal((await game()).rescued,2)
  await p.waitForTimeout(540)
  assert.equal(await count(),'2')
  await p.tap('#level')
  assert.equal(await p.locator('#mini .shell').count(),2)
  await p.tap('#enter')
  await p.reload()
  assert.equal(await count(),'2')
  assert.equal(await p.locator('#grid .trapped').count(),2)
  assert.deepEqual(errors,[])
  console.log('Rescue tutorial, hints, power, shuffle, cracks, persistence, ice and vine frees, touch in 3D passed.')
}finally{await browser.close()}
