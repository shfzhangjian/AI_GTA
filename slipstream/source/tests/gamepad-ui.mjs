// Run against the dev server. A virtual standard gamepad follows the course
// via analog axes. Read the simulated state without editing pilot positions.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:940,height:580}})
  page.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,160))})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.URL||'http://127.0.0.1:5188/')
  await page.waitForSelector('.start')
  await page.locator('[data-act=settings]').click()
  await page.locator('[data-set=quality]').selectOption('low')
  await page.locator('[data-act=close]').click()
  await page.evaluate(async()=>{
    const mod=performance.getEntriesByType('resource').find(e=>e.name.includes('/src/flight.js'))
    const {Flight,clamp,wrap}=await import(mod.name)
    const tick=Flight.prototype.tick
    let pilot
    Flight.prototype.tick=function(...input){pilot=this;return tick.apply(this,input)}
    const buttons=Array.from({length:16},()=>({pressed:false}))
    window.press=(index,down)=>buttons[index].pressed=down
    Object.defineProperty(navigator,'getGamepads',{value:()=>{
      const f=pilot,t=f?.target
      let axes=[0,0,0,0]
      if(t){
        const dx=t.x-f.x,dz=t.z-f.z
        const b=wrap(Math.atan2(dx,-dz)-f.yaw)
        const amount=clamp((Math.hypot(dx,dz)*1.45+6)/f.stats.speed,0,.86)
        axes=[b*1.9,-(t.y-f.y)*.22,amount*Math.sin(b)/.72,-amount*Math.max(0,Math.cos(b))]
          .map(x=>Math.sign(x)*(.13+.87*clamp(Math.abs(x))))
      }
      return [{index:1,connected:true,mapping:'standard',axes,buttons}]
    }})
  })
  const press=async index=>{
    await page.evaluate(i=>window.press(i,true),index)
    await page.waitForTimeout(240)
    await page.evaluate(i=>window.press(i,false),index)
  }
  await page.waitForTimeout(600)
  await press(9)
  await page.locator('#hud').waitFor()
  await press(3)
  await page.locator('#feedback').filter({hasText:'第一人称 FPV'}).waitFor()
  await press(3)
  await page.locator('#dialog .result').waitFor({timeout:90000})
  const text=await page.locator('#dialog').innerText()
  console.log(text)
  assert.match(text,/12 个目标/)
  assert.match(text,/碰撞 0 次/)
  assert.deepEqual(errors,[])
  await page.locator('[data-act=quit]').click()
  assert.doesNotMatch(await page.locator('.best').innerText(),/--:--/)
  console.log('PASS gamepad, full course, result and personal record')
}finally{
  await browser.close()
}
