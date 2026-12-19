const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:915,height:540},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.traces=[]
   const original=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    traces.push({during:this.context.state,duration:this.buffer.duration})
    return original.apply(this,args)
   }
  })
  await page.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
  const click=name=>page.locator('button[data-act='+name+']:visible').first().tap()
  await click('quick')
  await page.waitForTimeout(450);await page.locator('[data-key="heavy"]').tap()
  await page.waitForFunction(()=>traces.length>=2)
  const track=await page.evaluate(()=>traces)
  console.log('Playback',track.slice(0,4))
  assert.ok(track.some(t=>t.during==='running'))
  await click('pause')
  await click('voice');await click('crowd');await click('sound')
  let config=await page.evaluate(()=>JSON.parse(localStorage.smashIsland))
  assert.ok(!config.sound&&!config.voice&&!config.crowd)
  await click('again')
  const size=await page.evaluate(()=>traces.length)
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>document.querySelector('#en0').style.getPropertyValue('--amount')!=='35%')
  assert.equal(size,await page.evaluate(()=>traces.length))
  await click('pause');await click('sound');await click('again')
  await page.keyboard.press('Space')
  await page.waitForFunction(n=>traces.length>n,size)
  await click('pause');await click('home')
  assert.deepEqual(errors,[])
  console.log('Mute, unmute, voice and audience switches passed')
 }finally{await browser.close()}
})()
