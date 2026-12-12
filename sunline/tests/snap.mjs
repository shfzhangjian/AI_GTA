import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
const page=await browser.newPage({viewport:{width:1536,height:864},offline:true})
page.on('pageerror',e=>console.error(e));page.on('console',m=>console.log(m.type(),m.text().slice(0,1650)))
await page.goto(pathToFileURL('index.html').href+'?qa&hold')
await page.waitForFunction(()=>window.sunlineReady,null,{timeout:25000})
const snap=async name=>{await page.waitForTimeout(150);await page.screenshot({path:'captures/'+name+'.jpg',quality:94})}
let act=async(fn)=>page.evaluate(fn)
console.log(await act(()=>{const {r,g}=qa;return [r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),r.info.memory,g.nearest?.kind]}))
await snap('start')
await act(()=>{let {g,tick,draw}=qa;g.key('KeyF');g.keys.add('KeyW');tick(2.25);draw()})
await snap('drive')
await act(()=>{let {g,tick,draw}=qa;tick(4.1);draw();console.log(g.stage,JSON.stringify(g.p))})
await snap('chase')
await act(()=>{let {g,tick,draw}=qa;tick(2.45);draw();console.log(g.stage,JSON.stringify(g.p))})
await snap('crash')
await act(()=>{let {g,tick,draw}=qa;g.reset();g.p.set(-344,0,124);g.key('KeyF');g.keys.add('Space');tick(5.3);g.cameraYaw=-1.08;g.tilt=.38;g.orbit=2;tick(.03);draw()})
await snap('fly')
}finally{await browser.close()}
