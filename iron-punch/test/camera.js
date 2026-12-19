import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:1100,height:780}})
  page.on('pageerror',error=>console.log(error))
  await page.goto(process.env.URL||'file://'+process.cwd()+'/决战拳台.html')
  // Supply the included front-facing clip as a camera stream. No physical camera is opened.
  await page.evaluate(async base64=>{
    const vid=document.createElement('video')
    vid.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(base64),v=>v.charCodeAt(0))],{type:'video/mp4'}))
    vid.muted=true
    await new Promise(resolve=>{vid.onloadeddata=resolve})
    const frames=[]
    for(let i=0;i<48;i++){
      await new Promise(resolve=>{vid.onseeked=resolve;vid.currentTime=(i+.5)/30})
      const c=document.createElement('canvas')
      c.width=640;c.height=480
      c.getContext('2d').drawImage(vid,112,24,640,480,0,0,640,480)
      frames.push(c)
    }
    let start=-Infinity
    const ctx=document.createElement('canvas').getContext('2d',{alpha:false,willReadFrequently:true})
    ctx.canvas.width=640;ctx.canvas.height=480
    ctx.canvas.style='position:absolute;left:-700px'
    document.body.append(ctx.canvas)
    const stream=ctx.canvas.captureStream(30)
    const render=()=>{
      ctx.drawImage(frames[Math.floor((performance.now()-start)*.03)]??frames[0],0,0)
      ctx.fillStyle=Math.random()<.5?'white':'black'
      ctx.fillRect(0,0,1,1)
      stream.getVideoTracks()[0].requestFrame()
    }
    render()
    setInterval(render,33)
    window.combo=async()=>{
      start=performance.now()
      await new Promise(resolve=>setTimeout(resolve,1700))
    }
    navigator.mediaDevices.getUserMedia=async()=>stream
  },readFileSync('model/Kai.mp4').toString('base64'))
  await page.click('#cameraStart')
  await page.click('#actions button:nth-child(2)')
  await page.waitForTimeout(2000);await page.screenshot({path:"/tmp/iron-check.png"});console.log(await page.textContent("#copy"),await page.evaluate(()=>[document.querySelector("video").currentTime,document.querySelector("video").videoWidth]))
  await page.waitForSelector('#actions button:first-child:enabled',{timeout:15000})
  await page.waitForTimeout(1100)
  console.log('ready',await page.textContent('#status'),await page.textContent('#totals'))
  await page.evaluate(()=>window.combo())
  await page.waitForTimeout(600)
  await page.screenshot({path:'/tmp/iron-trial.png'})
  console.log('after',await page.textContent('#totals'))
  const counts=await page.locator('#totals b').allTextContents()
  await page.keyboard.press('s')
  assert.equal(await page.getAttribute('#copy [data-sensitivity]','aria-pressed'),'true')
  await page.keyboard.press('s')
  await page.click('#actions button:first-child')
  await page.waitForSelector('#play:visible',{timeout:10000})
  await page.waitForFunction(()=>!document.querySelector('#signal').classList.contains('count'),null,{timeout:10000})
  await page.evaluate(()=>window.combo())
  await page.waitForTimeout(180)
  console.log('score',await page.textContent('#score'))
  await page.screenshot({path:'/tmp/iron-fight.png'})
  assert.ok(Number(await page.textContent('#score'))>0)
  assert.ok(counts.every(n=>Number(n)>0))
}finally{await browser.close()}
