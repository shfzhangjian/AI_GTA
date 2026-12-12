// node tools/tourDemo.mjs [--test] [--dev]
// Capture the released game in memory. Each shot starts at a marked section
// of the track and then uses keyboard controls. No score or result is shown.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,renameSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

const test=process.argv.includes('--test')
const dev=process.argv.includes('--dev')||test
const fps=30,rate=44100,open=177,section=162,outro=65
// The fraction targets a line of crates in each city, in the direction of travel.
const cuts=[
  ['wh',.042], ['bj',.714], ['sh',.042], ['cq',.594], ['cd',.042],
  ['gz',.375], ['hrb',.369], ['xa',.366], ['hz',.143], ['sy',.854]
]
const frames=open+section*cuts.length+outro
const source=readFileSync(dev?'dev.html':'index.html','utf8')
// The game's own subtitle and sound for the city item are the focus of each
// clip. Leave out incidental chatter and countdowns at the hard cuts.
const code=source
  .replace(/\b[\w$]+\.ren\.setAnimationLoop\(([\w$]+)\)/,'window.fixedFrame=$1')
  .replace(/\b[\w$]+\.getDelta\(\)/,'(1/'+fps+')')
  .replace(/([\w$]+)\("countdown"\),([\w$]+)=3,/,'$1("race"),$2=0,')
  .replace(/([\w$]+)=2\.94,/,'$1=1e8,')
  .replace(/\.type==="hit"&&[\w$]+\(2\)/,'.type==="hit"&&false')
  .replace(/\b[\w$]+\.event\("tick"\),(?=[\w$]+\("instructions"\))/,'')
assert(code.includes('window.fixedFrame=') && code.includes('(1/'+fps+')'))
assert(code.includes('window.debugRace=') && code.includes('data:audio/mpeg;base64,'))

function install({fps,rate,open,section,frames,cuts,test}){
  let clock=0
  let random=829
  Math.random=()=>((random=(Math.imul(1664525,random)+1013904223)>>>0)/4294967296)
  const mix=new OfflineAudioContext(2,frames*rate/fps,rate)
  const gameGain=mix.createGain()
  gameGain.connect(mix.destination)
  const voices=[],decodes=[]
  window.AudioContext=class {
    constructor(){
      return new Proxy(mix,{get(c,k){
        if(k==='currentTime')return clock
        if(k==='state')return 'running'
        if(k==='destination')return gameGain
        const v=c[k]
        return typeof v==='function'?v.bind(c):v
      }})
    }
  }
  // Get the exact MP3 and precise timestamp from the in-game voice channel.
  HTMLMediaElement.prototype.play=function(){
    const data=Uint8Array.from(atob(this.src.split(',')[1]),s=>s.charCodeAt(0))
    const box=document.getElementById('subtitle')
    const at=clock
    const row={at,city:window.debugRace.track.city.id,text:box.textContent,shown:!box.hidden}
    voices.push(row)
    decodes.push(mix.decodeAudioData(data.buffer).then(buffer=>{
      const v=buffer.getChannelData(0)
      let sum=0,peak=0
      for(const x of v){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
      if(peak<.02)throw Error('Silent voice: '+row.city)
      const level=Math.min(.69/peak,.16/Math.sqrt(sum/v.length))
      const gain=mix.createGain(),part=mix.createBufferSource()
      const end=at+buffer.duration
      row.seconds=+buffer.duration.toFixed(2)
      part.buffer=buffer
      gain.gain.setValueAtTime(0,at)
      gain.gain.linearRampToValueAtTime(level,at+.014)
      gain.gain.setValueAtTime(level,end-.018)
      gain.gain.linearRampToValueAtTime(0,end)
      part.connect(gain).connect(mix.destination)
      part.start(at)
      const duck=gameGain.gain
      duck.setValueAtTime(.88,Math.max(0,at-.105))
      duck.linearRampToValueAtTime(.305,at+.01)
      duck.setValueAtTime(.305,end)
      duck.linearRampToValueAtTime(.88,end+.225)
    }))
    return Promise.resolve()
  }
  const held=new Set()
  function key(code,on){
    if(held.has(code)===on)return
    if(on)held.add(code)
    else held.delete(code)
    dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
  }
  function release(){for(const k of held)key(k,false)}
  function tap(k){key(k,true);key(k,false)}

  let collection=0,goal
  function cue(d,id,f,n){
    release()
    if(id!==d.track.city.id)d.visit(id)
    const now=Date.now
    Date.now=()=>[2117,2218,2320,2430,2535,2624,2737,2824,2925,3030][n]
    d.start()
    Date.now=now
    if(d.mode!=='race')throw Error('Unable to skip countdown')
    const g=d.game
    goal=g.slots.filter(t=>t.kind==='box'&&t.x===0)
      .sort((a,b)=>Math.abs(a.d-f*d.L)-Math.abs(b.d-f*d.L))[0].d
    const lead=f<.06?52:23
    const start=goal-lead
    g.time=Math.max(4.11,1.76+(start+19)/31.5)
    // Arrange the grid at the selected milepost before releasing the controls.
    for(const r of g.entries){
      r.d=start+[0,38,30,22,15,-12][r.i]
      r.v=[29,27.2,26.3,28.8,27.5,29][r.i]
      r.lane=r.x=[0,3.36,-3.56,3.56,-3.42,3.67][r.i]
      r.ai=r.i?1.45:0
    }
    g.order()
    d.view.camX=g.p.x
    collection=0
  }

  function drive(d,t,id) {
    const g=d.game,p=g.p
    if(t%3===0){
      const bend=d.frame(p.d+11).curve
      const force=bend*p.v*p.v
      let target=force*.061
      if(goal>p.d)target=.019*force
      else{
        for(const s of g.slots){
          if(s.kind!=='box'&&s.d>p.d&&s.d-p.d<38){
            target=s.x+.013*force;break
          }
        }
      }
      const error=target-p.x-p.vx*.268
      key('KeyW',true)
      key('KeyD',error>.46);key('KeyA',error<-.46)
      key('ShiftLeft',Math.abs(bend)>.008&&p.charge<1.35)
      if(p.item===id&&!p.roll&&t>=collection+34&&!p.specials)tap('Space')
    }
    if(p.d>goal+2&&!p.pickups)throw Error('Missed the city pickup for '+id)
    if(p.pickups&&!collection)collection=t
    if(id==='hrb')key('KeyC',t>=100&&t<132)
  }

  const results=[]
  window.advance=(i,capture=true)=>{
    const d=window.debugRace
    clock=i/fps
    if(!i){
      tap('KeyX')
      d.atlas()
    }
    const idx=Math.floor((i-open)/section)
    const f=(i-open)%section
    if(i<open){
      if(i===28)tap('ArrowDown')
      if(i===52)tap('ArrowUp')
      if(i===79){
        document.activeElement?.blur()
        tap('Enter')
        if(d.mode!=='menu')d.visit('wh')
      }
      if(i===110)tap('ArrowRight')
      if(i===135)tap('ArrowLeft')
    }else if(idx<cuts.length) {
      const [id,point]=cuts[idx]
      if(f===0)cue(d,id,point,idx)
      drive(d,f,id)
    }else if(!f){release();d.atlas()}
    const ren=d.view.ren,draw=ren.render
    if(test&&!capture)ren.render=()=>{}
    window.fixedFrame()
    ren.render=draw
    if(f===section-1&&idx>=0&&idx<cuts.length){
      const p=d.game.p
      results.push({id:d.track.city.id,car:p.car.name,pickups:p.pickups,
        powers:p.specials,drifts:p.drifts,hits:p.hits})
    }
    for(const a of document.getAnimations())if(a.animationName==='glint'){
      a.pause();a.currentTime=clock*1000
    }
    return [d.mode,d.track.city.id,d.game?.p.specials,voices.length]
  }
  window.review=async()=>{
    await Promise.all(decodes)
    return {voices,results}
  }
  window.audioResult=async()=>{
    const result=await mix.startRendering()
    const l=result.getChannelData(0),r=result.getChannelData(1),n=l.length
    const pcm=new Int16Array(n*2)
    const limit=x=>Math.max(-.97,Math.min(.97,x))
    for(let i=0;i<n;i++){
      const fade=Math.min(1,i/(rate*.12),(n-i)/(rate*.68))
      pcm[i*2]=Math.round(limit(l[i])*32767*fade)
      pcm[i*2+1]=Math.round(limit(r[i])*32767*fade)
    }
    const bytes=new Uint8Array(pcm.buffer),b=[]
    for(let j=0;j<bytes.length;j+=24576)
      b.push(btoa(String.fromCharCode(...bytes.subarray(j,j+24576))))
    return b.join('')
  }
}

function ffmpeg(args){
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],
    {windowsHide:true,stdio:['pipe','ignore','inherit']})
  const status=once(ff,'close')
  return {
    async push(data){
      if(!ff.stdin.write(data))await once(ff.stdin,'drain')
    },
    async end(){ff.stdin.end();assert.equal((await status)[0],0,'Encoding failed')},
    stop(){if(ff.exitCode===null)ff.kill()}
  }
}
const work=mkdtempSync(join(tmpdir(),'jiejiao-tour-'))
const silent=join(work,'frames.mp4'),video=join(work,'tour.mp4')
let browser,encoder
try {
  browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--disable-background-timer-throttling','--enable-unsafe-swiftshader','--enable-gpu','--disable-frame-rate-limit']})
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
  const cdp=await page.context().newCDPSession(page)
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  await page.route('http://localhost/tour',r=>r.fulfill({contentType:'text/html; charset=UTF-8',body:code}))
  await page.addInitScript(install,{fps,rate,open,section,cuts,frames,test})
  await page.goto('http://localhost/tour#check')
  await page.waitForFunction(()=>window.fixedFrame&&window.debugRace?.mode==='menu')
  await page.evaluate(()=>document.fonts.ready)
  if(!test)encoder=ffmpeg(['-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0',
    '-vf','scale=1280:720:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264',
    '-preset','fast','-threads','10','-b:v','2250k','-maxrate','3250k','-bufsize','5100k',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',silent])
  const start=Date.now()
  for(let i=0;i<frames;i++){
    const take=!test||[12,123].includes(i)||(i>=open&&(i-open)%section===93)
    const state=await page.evaluate(([i,take])=>window.advance(i,take),[i,take])
    assert(!errors.length)
    if(i===123||i===152)assert.equal(state[0],'menu')
    if(take){
      const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,
        fromSurface:true,optimizeForSpeed:true})
      if(!test)await encoder.push(Buffer.from(data,'base64'))
      else if(process.argv.includes('--proof')){
        await page.evaluate(async data=>{
          const c=window.proof??=Object.assign(document.createElement('canvas'),{width:1440,height:1080})
          const img=new Image()
          img.src='data:image/jpeg;base64,'+data
          await img.decode()
          const n=window.shot||0
          c.getContext('2d').drawImage(img,n%3*480,Math.floor(n/3)*270,480,270)
          window.shot=n+1
        },data)
      }
    }
    if(i%section===0)console.log('frame',i,'elapsed',((Date.now()-start)/1000).toFixed(1),...state)
  }
  if(test&&process.argv.includes('--proof'))console.log(await page.evaluate(()=>window.proof.toDataURL('image/jpeg',.86)))
  if(!test)await encoder.end()
  const report=await page.evaluate(()=>window.review())
  console.table(report.results)
  console.table(report.voices)
  for(const [id] of cuts) {
    assert(report.results.some(row=>row.id===id&&row.powers===1),'Missing local power '+id)
    assert(report.voices.some(v=>v.city===id&&v.shown&&v.text.length>=4&&v.seconds>0),'Missing voice '+id)
  }
  assert.equal(report.voices.length,cuts.length)
  const audio=Buffer.from(await page.evaluate(()=>window.audioResult()),'base64')
  assert.equal(audio.length,frames*rate/fps*4)
  if(!test){
    encoder=ffmpeg(['-i',silent,'-f','s16le','-ar',String(rate),'-ac','2','-i','pipe:0',
      '-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',video])
    await encoder.push(audio)
    await encoder.end()
    renameSync(video,resolve('previews/tour.mp4'))
  }
  console.log(test?'Test complete':'previews/tour.mp4',frames/fps,'seconds')
}finally{
  encoder?.stop()
  await browser?.close()
  rmSync(work,{recursive:true,force:true})
}
