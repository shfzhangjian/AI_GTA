import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const base=process.env.QUARTET_URL||pathToFileURL(resolve('dist/index.html')).href
const output=resolve('checks/skyline')
mkdirSync(output,{recursive:true})
async function tour(width,height){
  const touch=width<950
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const click=s=>p.locator(s)[touch?'tap':'click']()
  try{
    await p.goto(base+'?map=21&mode=city&v=69',{waitUntil:'domcontentloaded',timeout:99000})
    const seen=new Set()
    for(let i=0;i<5;i++){
      await p.waitForSelector('#city-tour')
      await p.waitForTimeout(270)
      const name=await p.textContent('#city-place')
      seen.add(name)
      await p.screenshot({path:output+'/'+width+'-'+i+'.jpg',quality:90})
      await click('[data-action="next-place"]')
    }
    assert.equal(seen.size,5)
    await click('#city-tour [data-action="cinema"]')
    await p.waitForSelector('#q-event')
    assert.equal(await p.textContent('#q-event strong'),'开始战役')
    await click('#q-event')
    await click('#q-brief')
    await click('#q-tour')
    await p.waitForSelector('body.city-tour')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#q-event')
    assert.deepEqual(errors,[])
    console.log(width,[...seen],'OK')
  }finally{await p.close()}
}
try{await Promise.all([tour(1366,768),tour(390,844)])}
finally{await browser.close()}
