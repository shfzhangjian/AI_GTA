import {chromium} from 'playwright'
import path from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
const args=process.argv.slice(2)
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const pg=await b.newPage({viewport:{width:+args[0]||1440,height:+args[1]||810},hasTouch:args.includes('touch')})
pg.on('pageerror',e=>console.error(e.stack));pg.on('console',m=>{if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,3200))})
await pg.goto(pathToFileURL(path.resolve('index.html')).href);await pg.waitForTimeout(320)
if (args.includes('play')){await pg.locator('#start').click();await pg.waitForTimeout(+args[3]||2500)}
await pg.screenshot({path:path.join(tmpdir(),'neonview.png')})
await b.close()
