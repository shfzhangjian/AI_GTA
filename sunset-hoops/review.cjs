const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
;(async()=>{
 let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 let p=await browser.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>console.log(e));p.on('console',m=>console.log(m.text().slice(0,800)))
 await p.addInitScript(()=>{
 window.requestAnimationFrame=cb=>{window.cb=cb}
 window.tick=ms=>{window.t??=performance.now();for(let j=0;j<ms;j+=100)window.cb(window.t+=Math.min(100,ms-j))}
 })
 await p.goto(pathToFileURL(require('path').resolve('index.html')).href)
 const tick=ms=>p.evaluate(ms=>tick(ms),ms)
 const shot=async name=>{await p.waitForTimeout(80);await p.screenshot({path:name+'.png'})}
 await tick(290);await shot('preview')
 if(process.argv[2]=='one')return
 await p.locator('#play').click();await tick(340);await shot('duel')

 await p.keyboard.down('Space');await tick(720);await shot('load')
 await p.keyboard.up('Space');await tick(340);await shot('release')
 await tick(1260);await shot('score')
 await tick(1200);await shot('defend')
 await p.keyboard.down('KeyD');await tick(1400);await shot('right');await p.keyboard.up('KeyD')
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150);await tick(260);await shot('mobile')
 await p.click('#pause');await p.click('#backHome');await tick(80);await shot('home-mobile')
 await p.click('[data-mode="spots"]');await p.click('#play');await tick(1200);await shot('mobile-spots')
 await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(200);await tick(120);await shot('spots')
 }finally{await browser.close()}
})()
