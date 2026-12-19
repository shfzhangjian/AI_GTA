const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 let dunk=process.argv[2]==='dunk'
 let encoder=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-r','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-preset','fast','-crf','17','-movflags','+faststart',dunk?'previews/dunk.mp4':'previews/gameplay.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
 try{
 let p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',console.error)
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.nextFrame=f}})
 await p.goto(pathToFileURL(require('path').resolve('index.html')).href)
 await p.waitForTimeout(340)
 let commands={18:'+2',19:'-2',33:'+Enter',34:'-Enter',47:'+a',61:'-a',65:'+Space',86:'-Space',176:'+d',177:'+s',184:'-s',187:'-d',192:'+Enter',215:'-Enter',216:'+Space',221:'-Space',276:'+ArrowLeft',277:'+/',279:'-/',302:'-ArrowLeft',307:'+Enter',327:'-Enter'}
 if(dunk){
 await p.keyboard.press('4');await p.keyboard.press('Enter')
 commands={9:'+Shift',10:'+w',43:'+k',44:'-k',45:'-w',46:'-Shift'}
 }
 for(let i=0;i<(dunk?120:397);i++){
 if(i in commands){
 let op=commands[i]
 await p.keyboard[op[0]==='+'?'down':'up'](op.slice(1))}
 await p.evaluate(()=>{window.tm??=performance.now();window.nextFrame(window.tm+=1000/30)})
 let frame=await p.screenshot({type:'jpeg',quality:94})
 if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain')
 if(!(i%20))console.log(i,await p.locator('.board').innerText(),await p.locator('#feedback').innerText())
 }
 }finally{encoder.stdin.end();await browser.close();if(encoder.exitCode===null)await once(encoder,'exit')}
})()
