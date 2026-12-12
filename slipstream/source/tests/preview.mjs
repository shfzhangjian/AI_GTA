import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const args=process.argv.slice(2)
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('console',e=>{if(!['debug','log'].includes(e.type()))console.log(e.type(),e.text().slice(0,1500))})
page.on('pageerror',e=>console.log('error',e))
await page.goto(process.env.URL||'http://127.0.0.1:5188/')
const shot=async(name,delay=420)=>{await page.waitForTimeout(delay);await page.screenshot({path:'/tmp/sl-'+name+'.jpg',quality:92})}
const click=async act=>page.locator('[data-act='+act+']').first().click({timeout:5000})
await page.waitForLoadState('networkidle')
await page.evaluate(()=>document.fonts.ready)
await shot('home')
if(args.includes('phone')){
  await page.setViewportSize({width:390,height:844});await shot('phone')
  await click('shop');await shot('shop-phone')
  await page.setViewportSize({width:844,height:390});await shot('shop-landscape')
  await click('home');await shot('landscape')
}else if(args.includes('fly')){
  for(const scene of ['ridge','coast','zone']){
    if(scene!=='ridge')await page.locator('[data-id='+scene+']').click()
    await click('start')
    await shot(scene,4100)
    await page.keyboard.down('w')
    await page.waitForTimeout(1350)
    await page.keyboard.up('w')
    await shot(scene+'-near',100)
    await click('pause')
    await click('quit')
  }
}else{
  await click('shop');await shot('shop')
  await click('online');await shot('online')
}
await browser.close()
