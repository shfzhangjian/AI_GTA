// Capture the standalone webpage at fixed simulation intervals, via browser input.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events')
const fs=require('node:fs'),T=require('three')
const W=1920,H=1080,FPS=30
const verify=process.argv.includes('--check')
const ease=u=>.5-.5*Math.cos(u*Math.PI)
function project(level,mode,yaw,tilt,x,y){
 const v=13.33125,aspect=W/H,h=[7.72,5.48,5.3,5.35,8.15][level]
 const side=mode==='2D',near=.142
 const center=new T.Vector3(1.56*Math.sin(yaw),v*.197+(side?0:-.23)+Math.max(0,h-6)*.42,0)
 const eye=new T.Vector3(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt))
 let vh=side?v:v*.98
 for(let [a,b] of [[10,h],[3.7,h],[-9.7,0],[10,0],[-7.12,3.22]]){
  const r=new T.Vector3(a,b,0).sub(center)
  const up=r.y*Math.cos(tilt)-r.x*Math.sin(yaw)*Math.sin(tilt)
  vh=Math.max(vh,Math.abs(up)*(side?1:25/(25-r.dot(eye)))/(.5-near))
 }
 const camera=side?new T.OrthographicCamera(-vh*aspect/2,vh*aspect/2,vh/2,-vh/2):new T.PerspectiveCamera(Math.atan(vh/50)*360/Math.PI,aspect,.1,120)
 camera.position.copy(center).addScaledVector(eye,side?40:25)
 camera.lookAt(center);camera.updateMatrixWorld()
 const point=new T.Vector3(x,y,0).project(camera)
 return [(1+point.x)*W/2,(1-point.y)*H/2]
}
async function record(browser,mode){
 const filename='FoxSling-'+mode
 const p=await browser.newPage({viewport:{width:W,height:H}})
 let errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('console',msg=>{if(msg.text().includes('Context Lost'))errors.push(msg.text())})
 await p.addInitScript(()=>{
  let frame,clock,seconds=0,audio
  window.requestAnimationFrame=f=>{frame=f}
  // Schedule the game's own Web Audio nodes on the same clock as the frames.
  window.AudioContext=class{
   constructor(){audio=new OfflineAudioContext(1,48000*80,48000)}
   get destination(){return audio.destination}
   get currentTime(){return seconds}
   createOscillator(){return audio.createOscillator()}
   createGain(){return audio.createGain()}
  }
  window.audioTrack=async()=>{
   const rendered=await audio.startRendering()
   const samples=rendered.getChannelData(0).subarray(0,Math.round(seconds*48000))
   const bytes=new Uint8Array(samples.buffer,0,samples.byteLength),parts=[]
   for(let i=0;i<bytes.length;i+=16384)parts.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
   return btoa(parts.join(''))
  }
  window.advance=()=>{
   clock??=performance.now()
   frame(clock+=1000/30)
   seconds+=1/30
   for(let a of document.getAnimations())if(a.animationName==='rise'){
    if(!a.frozen){a.frozen=true;a.pause();a.currentTime=0}
    a.currentTime+=1000/30
    if(a.currentTime>1090)a.effect.target.remove()
   }
   return [!document.getElementById('veil').hidden,document.getElementById('hint').hidden,document.getElementById('score').innerText,document.getElementById('targets').innerText]
  }
 })
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForFunction(()=>window.advance&&document.getElementById('load').hidden,null,{polling:100,timeout:16000})
 const session=await p.context().newCDPSession(p)
 const video=filename+'.capture.mp4'
 const enc=verify?null:spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-threads','5','-crf','16',video],{stdio:['pipe','inherit','inherit']})
 let n=0,info,level=0,yaw=mode==='3D'?-.57:0,tilt=mode==='3D'?.33:.075
 async function next(count=1){
  for(let i=0;i<count;i++){
   info=await p.evaluate(()=>window.advance())
   if(errors.length)throw Error(errors.join())
   if(!verify){
    const s=await session.send('Page.captureScreenshot',{format:'jpeg',quality:94,optimizeForSpeed:true})
    if(!enc.stdin.write(Buffer.from(s.data,'base64')))await once(enc.stdin,'drain')
   }
   n++
  }
 }
 const cursor=(a,b,t)=>p.mouse.move(a[0]+(b[0]-a[0])*ease(t),a[1]+(b[1]-a[1])*ease(t))
 async function drag(a,b,frames){
  await p.mouse.move(...a);await p.mouse.down()
  for(let j=1;j<=frames;j++){await cursor(a,b,j/frames);await next()}
 }
 async function click(sel){
  const rect=await p.locator(sel).boundingBox()
  if(!rect)throw Error('No '+sel+' at '+n)
  await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
  await p.mouse.move(10,10)
 }
 async function orbit(d,e){
  await drag([W*.49,H*.41],[W*(.49-d/3),H*(.41+e/2)],27)
  await p.mouse.up();yaw+=d;tilt+=e;await next(10)
 }
 async function shot(a,b){
  if(mode==='POV'){
   const end=[a*W/1080,b*H/608]
   await drag([W*.5,H*.5],end,24)
   await next(16)
   const hint=await p.innerText('#hint')
   if(!hint.includes('松开发射'))throw Error(hint)
   console.log('Target',hint.replaceAll('\n',' '))
  }else{
   const projectPull=(x,y)=>project(level,mode,yaw,tilt,-7.12-x,2.33-y)
   await drag(projectPull(0,0),projectPull(a,b),31)
   await next(14)
  }
  await p.mouse.up()
  await next(23)
  for(let j=0;j<245&&!info[0]&&info[1];j++)await next()
  console.log(filename,'stage',level+1,'frame',n,info)
  if(!info[0])await next(13)
 }
 async function finish(advance=true){
  if(!info[0])throw Error('Unfinished level at '+n+' '+info)
  const title=await p.innerText('h1')
  if(!/闯关成功|环球之旅完成/.test(title))throw Error(title)
  await next(advance?34:46)
  if(advance){await click('.action.gold');level++;await next(26)}
 }
 try{
  if(mode!=='POV')await p.keyboard.press(mode==='2D'?'2':'3')
  if(mode==='3D'){
   await p.evaluate(()=>{document.getElementById('level').click();document.querySelector('[data-i="2"]').click()})
   level=2
  }
  await next(31)
  if(mode==='2D'){
   await shot(2,1.1)
   if(!info[0])await shot(2.31,1.07)
   await finish()
   await shot(2.12,.96)
   if(!info[0])await shot(2.3,.93)
   if(!info[0])await shot(2.31,1.07)
   if(!info[0])await shot(2.48,.98)
   await finish(false)
  }else if(mode==='3D'){
   await orbit(.29,.116)
   await shot(2.48,.98)
   if(!info[0])await shot(2.3,.93)
   await finish()
   await orbit(-.26,-.16)
   await shot(2.21,1.23)
   if(!info[0])await shot(2,1.1)
   await finish()
   await orbit(.34,.085)
   await shot(2.48,.98)
   if(!info[0])await shot(2.3,.93)
   if(!info[0])await shot(2.21,1.23)
   await finish(false)
  }else{
   await shot(608,478)
   if(!info[0])await shot(470,475)
   await finish()
   await shot(680,311)
   await shot(540,429)
   if(!info[0])await shot(402,311)
   if(!info[0])await shot(402,435)
   await finish(false)
  }
  console.log(filename,n,'frames')
  if(!verify){
   const track=await p.evaluate(()=>window.audioTrack())
   enc.stdin.end()
   const [code]=await once(enc,'close');if(code)throw Error('encoder '+code)
   execFileSync('ffmpeg',['-loglevel','error','-y','-i',video,'-f','f32le','-ar','48000','-ac','1','-i','pipe:0','-c:v','copy','-af','volume=1.55,alimiter=limit=0.93:latency=1','-c:a','aac','-b:a','160k','-movflags','+faststart',filename+'.mp4'],{input:Buffer.from(track,'base64')})
   fs.unlinkSync(video)
  }
 }finally{
  if(enc&&!enc.stdin.writableEnded)enc.stdin.end()
  await p.close()
 }
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const mode of ['2D','3D','POV'])if(!process.argv[2]||process.argv[2]==='--check'||process.argv.includes(mode))await record(browser,mode)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
