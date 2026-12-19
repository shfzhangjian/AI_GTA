const fs=require('fs'),{chromium}=require('playwright-core'),cp=require('node:child_process')
const read=f=>fs.readFileSync(f,'utf8')
const dir='checks/venue'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:896,height:504}})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',e=>console.log(e.text().slice(0,210)))
  const test=read('app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
    let seed=123
    Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    setting={court:0,diff:2,goal:5};action('go');seed=583
    let old='',frameNo=0
    window.tick=()=>{
      const m=match
      for(let i=0;i<5;i++){
        window.when=(frameNo*5+i)/120
        held={}
        if(frameNo===12&&i===0)input('flat')
        if(m.state==='play'&&m.ball.to===0){
         const lead=forecast(m,m.people[0],m.ball).lead
         if(lead<.155&&!m.buffer){
          const key=m.people[0].energy===100?'super':m.rally===4?'heavy':'flat'
          input(key)
         }
         if(m.buffer==='heavy'){held.heavy=true;m.charge=1}
        }
        step(1/120)
        const tag=[m.state,m.rally,m.cheer?.type].join(' ')
        if(tag!==old){old=tag;console.log(window.when.toFixed(3),tag,m.ball.kind||'',m.people[0].energy)}
      }
      if(!window.dry){const saved=seed;world.render(m,clock,1/24);seed=saved}
      frameNo++
      return [m.state==='point'&&m.time>=1.31,window.dry?'':document.querySelector('#game canvas').toDataURL('image/jpeg',.93).split(',')[1]]
    }
  `
  const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
  await page.setContent(read('shell.html').replace('/*STYLE*/',()=>read('style.css').replace('url(hero.png)','none')))
  await page.evaluate(dry=>{
   window.dry=dry;window.when=0;window.decoded=0
   window.AudioContext=class extends OfflineAudioContext{
    constructor(){
     super(2,48000*16,48000);window.ctx=this
     Object.defineProperty(this,'currentTime',{get(){return window.when}})
    }
    resume(){return Promise.resolve()}
    decodeAudioData(data,done,error){return super.decodeAudioData(data,buf=>{window.decoded++;done(buf)},error)}
   }
  },process.argv.includes('dry'))
  await page.addScriptTag({content:js})
  await page.waitForFunction(()=>decoded===20)
  let frames=0
  for(let i=0;i<360;i++){
   const [end,data]=await page.evaluate(()=>tick())
   if(data)fs.writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
   frames++
   if(end)break
  }
  const sound=await page.evaluate(async(len)=>{
   const result=await ctx.startRendering()
   const left=result.getChannelData(0),right=result.getChannelData(1)
   const pcm=new Int16Array(len*2)
   for(let i=0;i<len;i++){pcm[2*i]=Math.round(Math.max(-1,Math.min(1,left[i]))*32766);pcm[2*i+1]=Math.round(Math.max(-1,Math.min(1,right[i]))*32766)}
   const u=new Uint8Array(pcm.buffer)
   let data=''
   for(let i=0;i<u.length;i+=16000)data+=String.fromCharCode(...u.subarray(i,i+16000))
   return btoa(data)
  },frames*2000)
  fs.writeFileSync(dir+'/game.pcm',Buffer.from(sound,'base64'))
  if(!process.argv.includes('dry'))cp.execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','24','-i',dir+'/%03d.jpg','-f','s16le','-ar','48000','-ac','2','-i',dir+'/game.pcm','-frames:v',String(frames),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','venue.mp4'])
 }finally{await browser.close()}
})()
