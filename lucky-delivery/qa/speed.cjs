const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await page.click('[data-a=go]');await page.click('[data-a=accept]');await page.waitForSelector('#hud:visible')
 await page.waitForTimeout(1100)
 console.log(await page.evaluate(async()=>{
 const start=performance.now(),raf=()=>new Promise(r=>requestAnimationFrame(r))
 let frames=0
 while(performance.now()-start<1800){await raf();frames++}
 const fps=frames*1000/(performance.now()-start)
 const t=performance.now();window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
 let max=0
 while(performance.now()-t<1400){await raf();max=Math.max(max,+document.querySelector('#speed b').textContent)}
 return {fps,max}
 }))
 }finally{await browser.close()}
})()
