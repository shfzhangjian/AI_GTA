const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
;(async()=>{
 const server=spawn(process.execPath,['link.cjs','--test'],{stdio:['ignore','pipe','inherit'],windowsHide:true})
 let browser
 try{
  const [data]=await Promise.race([once(server.stdout,'data'),once(server,'exit')])
  const hostURL=data.toString().trim().split(' ').at(-1)
  console.log('host',hostURL)
  browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
  const errors=[]
  async function open(mobile=false){
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1180,height:740},hasTouch:mobile,ignoreHTTPSErrors:true})
   p.setDefaultTimeout(22000)
   p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
   p.on('console',e=>{if(/error|wasm|delegate/i.test(e.text()))console.log(e.text().slice(0,200))})
   return p
  }
  async function snap(p,name){await p.waitForTimeout(450);await p.screenshot({path:'checks/'+name+'.jpg',quality:85})}
  const click=(p,k)=>p.locator('[data-act="'+k+'"]:visible').first().click()
  async function testMotion(p){
   await p.evaluate(async()=>{
    for(const x of [0,0,0,0,0,0,0,0,0,14,14,14,0,0]){
     const e=new Event('devicemotion')
     Object.assign(e,{acceleration:{x,y:0,z:0},rotationRate:{alpha:0,beta:0,gamma:0}})
     window.dispatchEvent(e);await new Promise(r=>setTimeout(r,55))
    }
   })
  }
  const camera=await open()
  const sample=require('fs').existsSync('checks/pose.jpg')
  if(sample)await camera.addInitScript(src=>{
    navigator.mediaDevices.getUserMedia=async()=>{
     const c=document.createElement('canvas');c.width=640;c.height=426
     const image=new Image();image.src=src;await image.decode()
     const ctx=c.getContext('2d')
     setInterval(()=>ctx.drawImage(image,0,0,640,426),65)
     return window.mockStream=c.captureStream(15)
    }
  },'data:image/jpeg;base64,'+require('fs').readFileSync('checks/pose.jpg').toString('base64'))
  await camera.goto(url);await snap(camera,'sense-home')
  await click(camera,'controls');await snap(camera,'sense-select')
  await camera.click('#permit')
  await camera.waitForFunction(()=>!document.querySelector('#liveInput span').innerText.includes('启动'))
  await snap(camera,'sense-ar')
  const read=await camera.locator('#liveInput span').innerText()
  console.log('AR status',read)
  assert.match(read,/入镜|就绪/)
  if(sample){
   await camera.waitForFunction(()=>!document.querySelector('#goInput').disabled)
   await snap(camera,'pose-found')
   await camera.click('#goInput');await snap(camera,'pose-ingame')
   assert.ok(await camera.evaluate(()=>!document.querySelector('#arView video').paused))
   await click(camera,'pause');await click(camera,'home')
   assert.equal(await camera.evaluate(()=>mockStream.getVideoTracks()[0].readyState),'ended')
  }else await click(camera,'close')
  await camera.close()
  const p=await open()
  let pair
  p.on('response',async r=>{if(r.url().includes('/pair/'))pair=await r.json()})
  await p.goto(hostURL)
  await p.waitForSelector('#device img')
  await snap(p,'sense-pair')
  const phone=await open(true)
  await phone.goto(pair.link)
  await phone.waitForFunction(()=>document.querySelector('#link').innerText==='已连接')
  await p.click('#goInput')
  await p.waitForFunction(()=>document.querySelector('#prompt').innerText.includes('挥拍发球'))
  await phone.click('#enable')
  await testMotion(phone)
  await snap(phone,'sense-phone')
  console.log('phone',await phone.locator('#status').innerText())
  console.log('remote swing',await p.locator('#game #liveInput span').innerText())
  await p.waitForFunction(()=>document.querySelector('#en0').style.getPropertyValue('--amount')!=='35%')
  await snap(p,'sense-play')
  await phone.close()
  await p.waitForSelector('#modal:not([hidden])')
  console.log('Disconnect paused')
  await p.close()
  const mobile=await open(true)
  await mobile.goto(url)
  await snap(mobile,'sense-small')
  await click(mobile,'controls')
  await mobile.click('#permit')
  await testMotion(mobile)
  await snap(mobile,'sense-mobile')
  await mobile.click('#goInput')
  await mobile.waitForFunction(()=>document.querySelector('#prompt').innerText.includes('挥拍发球'))
  await testMotion(mobile)
  await mobile.waitForFunction(()=>document.querySelector('#en0').style.getPropertyValue('--amount')!=='35%')
  await snap(mobile,'sense-solo')
  assert.equal(errors.length,0)
  console.log('All browser tests passed')
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
