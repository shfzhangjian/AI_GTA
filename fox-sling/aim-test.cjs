const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForSelector('#load',{state:'hidden'})
 // Known screen positions from the five original level previews.
 const imps=[[[470,477],[540,352],[540,240]],[[402,435],[678,435],[402,311],[678,311]],[[403,431],[677,431],[540,262],[540,150]],[[442,432],[637,432],[540,207]],[[631,509],[475,394],[416,276],[659,276],[540,174]]]
 for(let i=0;i<5;i++){
  await p.click('#level');await p.click('[data-i="'+i+'"]')
  await p.waitForTimeout(190)
  let good=0
  for(let [x,y] of imps[i]){
   await p.mouse.move(x,y);await p.mouse.down()
   await p.waitForTimeout(120)
   const hint=await p.innerText('#hint')
   if(hint.includes('守塔怪'))good++;else console.log(i,x,y,hint)
   await p.keyboard.press('Escape');await p.mouse.up()
  }
  console.log('level',i+1,'locks:',good,'/',imps[i].length)
  assert.equal(good,imps[i].length)
 }
 await p.click('#level');await p.click('[data-i="0"]')
 for(let [x,y] of imps[0]){
  await p.keyboard.press('r');await p.waitForTimeout(150)
  await p.touchscreen.tap(x,y)
  await p.waitForFunction(()=>document.getElementById('targets').innerText.includes('2'),null,{timeout:3000})
  console.log('touch hit',x,y,await p.innerText('#score'))
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
