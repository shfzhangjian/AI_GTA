import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>console.log('Error',e.stack))
 p.on('console',m=>{if(!m.text().includes('ReadPixels')) console.log(m.text().slice(0,320))})
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 if(!process.env.GAME_URL)await (await import('./route.mjs')).route(p)
 await p.goto(process.env.GAME_URL||'http://meridian.test/')
 await p.locator('#boot').waitFor({state:'hidden',timeout:30000}).catch(()=>console.log('no boot'))
 const shot=async n=>{await p.waitForTimeout(1200);await p.screenshot({path:'qa/'+n+'.png'});console.log(n)}
 await shot('world')
 const click=async a=>p.locator('[data-act="'+a+'"]').first().click({timeout:6000})
 if(process.argv.includes('quick')){await p.setViewportSize({width:1366,height:768});await shot('laptop')}
 else {
 await click('orbit');await shot('orbit')
 await click('city');await p.waitForTimeout(1200);await shot('city')
 await click('world');await click('arms');await shot('arms');await click('close')
 await click('tech');await shot('tech');await click('close')
 await p.setViewportSize({width:1366,height:768});await shot('laptop')
 await p.setViewportSize({width:390,height:844});await shot('phone')
 }
}finally{await b.close()}
