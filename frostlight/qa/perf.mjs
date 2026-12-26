import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const session=await page.context().newCDPSession(page)
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(pathToFileURL('play/冰雪大世界.html')+'?qa=1')
 await page.waitForFunction(()=>!!window.__park)
 await page.click('#go')
 const g=await page.evaluate(()=>{const gl=__park.renderer.getContext();return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 console.log(g)
 let received=0,bytes=0,initial,last
 session.on('Page.screencastFrame',e=>{
   session.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
   initial??=e.metadata.timestamp;last=e.metadata.timestamp
   bytes+=e.data.length;received++
 })
 await session.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:1,maxWidth:1280,maxHeight:720})
 await page.waitForTimeout(3600)
 console.log({received,bytes,duration:last-initial,rate:received/(last-initial)})
 await session.send('Page.stopScreencast')
}finally{await browser.close()}
