import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {Cypher,Chase} from '../src/course.js'
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
const errors=[]
try{
const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.addInitScript(()=>{
  window.testTime=0
  window.AudioContext=class extends AudioContext {
    get currentTime(){return window.testTime}
  }
})
await page.goto(pathToFileURL(resolve('./BeatShift.html')).href)
await page.locator('#loading.done').waitFor({state:'attached',timeout:8000})
const desktop={width:1366,height:768},mobile={width:390,height:844}
const snap=(name)=>page.screenshot({path:'/tmp/bs-v2-'+name+'.png'})
async function tick(time,letters=''){
  await page.evaluate(async({time,letters})=>{
    window.testTime=time
    for(const key of letters)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+key}))
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  },{time,letters})
}
for(const kind of ['skate','run','street']){
  await page.setViewportSize(desktop)
  await page.click('#disciplines button[data-kind='+kind+']')
  await page.waitForTimeout(400)
  await snap(kind+'-home')
  await page.click(kind==='street'?'#help':'#how');await page.getByText('知道了').click()
  await page.setViewportSize(mobile)
  await page.waitForTimeout(190)
  await snap(kind+'-phone')
  await page.click('#start')
  let t0=(await page.evaluate(()=>testTime))+2.075
  await tick(t0+.02)
  await snap(kind+'-play-phone')
  await page.setViewportSize(desktop)
  await tick(t0+.17)
  await snap(kind+'-play')
  await page.keyboard.press('Escape')
  await page.getByText('继续游戏').click()
  t0+=1
  if(kind==='skate'){
    await tick(t0+.50,'J')
    await tick(t0+.91)
    await tick(t0+1,'J')
    await tick(t0+1.52,'J')
    await tick(t0+1.73,'F')
    await tick(t0+2.05)
    await snap('kickflip')
    await tick(t0+2.54,'D')
    await tick(t0+2.75)
    await snap('carve')
    for(let i=6;i<128&&!await page.locator('.result').count();i++)await tick(t0+.5*i,'J')
  }else if(kind==='run'){
    await tick(t0+1.55,'F')
    await tick(t0+1.97)
    await snap('vault')
    await tick(t0+3.25,'D')
    await tick(t0+5.07)
    await tick(t0+6.13,'J')
    await tick(t0+6.48)
    await snap('slide')
    await tick(t0+64.04)
  }else{
    const dance=new Cypher(0,1)
    for(let i=1;i<128;i++){
      const key=dance.notes.find(n=>n.beat===i)?.lane
      await tick(t0+i*.5,key!==undefined?'DFJK'[key]:'')
      if(i===5||i===6||i===10){
        await page.waitForTimeout(i===5?180:430)
        await snap('dance'+i)
      }
    }
    await tick(t0+64.1)
  }
  await page.waitForSelector('.result',{timeout:3000})
  console.log(kind,await page.locator('#overlay').innerText())
  if(kind==='street')assert.match(await page.locator('#overlay').innerText(),/999999/)
  await snap(kind+'-end')
  await page.getByText('返回选曲').click()
  assert.ok((await page.locator('#best').innerText())!=='000000')
  await page.keyboard.press('Space')
  await page.click('#pause')
  await page.getByText('重新开始').click()
  await page.click('#pause');await page.getByText('返回选曲').click()
}
assert.deepEqual(errors,[])
console.log('PASS · new modes, rhythm input, results, records, restart, pause and return')
}finally{await browser.close()}
