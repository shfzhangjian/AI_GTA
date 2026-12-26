import {chromium} from 'playwright-core'
import fs from 'node:fs'
export async function start(width=1366,height=768,capture=true){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--force_high_performance_gpu','--use-angle=d3d11','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width,height}})
 page.on('console',m=>console.log(m.text().slice(0,1500)))
 page.on('pageerror',e=>console.log(e))
 await page.goto('file:///'+process.cwd().replaceAll('\\','/')+'/Wingfall.html'+(capture?'?capture=1':''))
 console.log(await page.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 await page.waitForFunction(()=>window.wingReady,null,{timeout:60000})
 return {page,browser}
}
if(process.argv[1]?.endsWith('preview.mjs')){
 const {page,browser}=await start()
 await page.screenshot({path:'work/home.jpg',quality:94})
 for(const i of [1,2,0]){
 const info=await page.evaluate(i=>simulate(i),i)
 console.log(i,info.mode,info.lastResult,info.p.s,info.p.y,info.p.passed)
 fs.writeFileSync('work/run'+i+'.json',JSON.stringify(info))
 }
 for(const [sec,cam] of [[.24,0],[1.27,0],[3.2,0],[9,0],[19,1],[28,0],[47,0],[57,0],[66,1],[77,0],[79,1],[95,0],[119,0],[139,0]]){
 const raw=await page.evaluate(([t,c])=>frame(t,c),[sec,cam])
 fs.writeFileSync('work/f'+sec+'.jpg',Buffer.from(raw,'base64'))
 }
 await browser.close()
}
