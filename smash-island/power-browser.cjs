const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  for(const [touch,key,word] of [[false,'KeyI','强力发球'],[true,'soft','轻发球']]){
   const page=await browser.newPage({viewport:{width:touch?390:1280,height:touch?844:720},hasTouch:touch})
   const errs=[]
   page.on('pageerror',e=>errs.push(e))
   await page.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
   await page.click('[data-act=quick]')
   if(touch)await page.tap('[data-key=soft]')
   else await page.keyboard.down(key)
   await page.waitForFunction(word=>document.querySelector('#strength span').textContent===word,word,{timeout:9000})
   console.log(key,word)
   await page.screenshot({path:'checks/'+key+'.jpg',quality:90})
   if(!touch)await page.keyboard.up(key)
   assert.equal(errs.length,0)
   await page.close()
  }
 }finally{await browser.close()}
})()
