const {chromium}=require('playwright-core'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1080,height:608}})
 p.on('pageerror',console.error)
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForSelector('#load',{state:'hidden',timeout:6000})
 for(let i=0;i<5;i++){
  if(i){await p.click('#level');await p.click('[data-i="'+i+'"]')}
  for(let [key,name] of [['1','first'],['2','side'],['3','orbit']]){
   await p.keyboard.press(key)
   await p.waitForTimeout(key==='3'?850:150);await p.screenshot({path:name+i+'.png'})
  }
 }
 }finally{await browser.close()}
})()
