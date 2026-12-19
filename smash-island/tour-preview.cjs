const fs=require('fs'),{chromium}=require('playwright-core'),cp=require('node:child_process')
const read=f=>fs.readFileSync(f,'utf8')
const dir='checks/tour-demo'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',e=>console.log(e.text().slice(0,210)))
  const test=read('app.js').replaceAll('requestAnimationFrame(frame)','void 0')+`
    let seed=123
    Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    action('tour')
    const starts=new Map()
    let f=0,end=0,cut=false
    function drive(){
     const m=match
     held={right:true,heavy:true}
     if(m.people[0].energy>=100)held.super=true
     if(m.state==='serve'&&!m.server&&m.time>.23)input(held.super?'super':'heavy')
     if(m.state==='play'&&!m.ball.to&&m.ball.z>5.6)m.pressed=clock
    }
    window.tick=()=>{
     window.when=f/24
     if(f===36)action('tourStart')
     const m=match
     if(m&&m.state!=='end'){
      if(m.people[0].score===1&&m.state==='point'&&m.time>.78&&!cut){
       save.sound=false;cut=true
       for(let n=0;n<24000&&m.state!=='end'&&!(m.people[0].score===4&&m.state==='serve');n++){drive();step(1/120)}
       console.log('Final point',m.people[0].score,m.people[1].score,m.quest.progress)
       world.setup(0,m.people.map(q=>q.id))
       save.sound=true
      }
      if(!m.intro)drive()
      last=1000*f/24
      frame(last+1000/24)
     }
     if(m&&m.state==='end'){
      if(!end)console.log('Complete',m.people[0].score,m.quest.progress,save.routes[0].stars)
      if(++end===39)action('chart')
     }else if(end)end++
     for(const a of document.getAnimations()){
      if(!starts.has(a)){a.pause();starts.set(a,f)}
      a.currentTime=(f-starts.get(a))*1000/24
     }
     f++
     return [end>67,!window.dry]
    }
  `
  const js=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
  await page.setContent(read('index.html').split('<script>')[0]+'</body></html>')
  await page.evaluate(dry=>{
   window.dry=dry;window.when=0;window.decoded=0
   window.AudioContext=class extends OfflineAudioContext{
    constructor(){
     super(2,48000*23,48000);window.ctx=this
     Object.defineProperty(this,'currentTime',{get(){return window.when}})
    }
    // Render after the final menu change. Keep faded buses connected until then.
    createGain(){const gain=super.createGain();gain.disconnect=()=>{};return gain}
    resume(){return Promise.resolve()}
    decodeAudioData(data,done,error){return super.decodeAudioData(data,buf=>{window.decoded++;done(buf)},error)}
   }
  },process.argv.includes('dry'))
  await page.addScriptTag({content:js})
  await page.waitForFunction(()=>decoded===20)
  let frames=0
  for(let i=0;i<520;i++){
   const [end,data]=await page.evaluate(()=>tick())
   if(data)await page.screenshot({path:dir+'/'+String(i).padStart(3,'0')+'.jpg',quality:91})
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
  if(!Buffer.from(sound,'base64').some(v=>v))throw new Error('Preview audio is silent')
  fs.writeFileSync(dir+'/game.pcm',Buffer.from(sound,'base64'))
  if(!process.argv.includes('dry'))cp.execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','24','-i',dir+'/%03d.jpg','-f','s16le','-ar','48000','-ac','2','-i',dir+'/game.pcm','-frames:v',String(frames),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','island-tour.mp4'])
 }finally{await browser.close()}
})()
