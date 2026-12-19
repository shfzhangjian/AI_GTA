import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage({viewport:{width:1440,height:900}})
p.on("pageerror",e=>console.log(e))
p.on("console",m=>console.log(m.type(),m.text().slice(0,150)))
await p.goto(pathToFileURL('index.html').href)
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(720)
for(const arg of process.argv.slice(2)){
  const [width,height,target]=arg.split('x')
  await p.setViewportSize({width:+width,height:+height})
  if(target)await p.locator(target).first().click({timeout:1800})
  await p.waitForTimeout(650)
  await p.screenshot({path:'preview/'+arg+'.png'})
}
await browser.close()
