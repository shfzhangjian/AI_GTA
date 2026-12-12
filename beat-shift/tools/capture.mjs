// Capture repeatable keyboard input against the actual self-contained build.
// The browser's offline audio and video clocks advance in 1/30-second steps.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {Cypher} from '../src/course.js'
import {makeChart} from '../src/rhythm.js'
const out=process.argv[2]||'/tmp/bs-demo-frames'
mkdirSync(out,{recursive:true})
const rate=48000,fps=30,expanded=process.argv.includes('--modes')
let first=0
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
const pcm=[]
try{
const scenes=expanded?['skate','run','street']:['jam','play']
for(const [scene,type] of scenes.entries()){
  const beat=expanded?60/[120,100,144][scene]:.5
  const seconds=beat*16
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  page.on('pageerror',e=>{throw e})
  const offset=type==='jam'?.085:4*beat+.075
  await page.addInitScript(({rate,seconds,offset})=>{
    let now=0
    const jobs=new Map(),timeouts=new Map()
    let id=0, frame
    const request=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=cb=>window.manual?(frame=cb,1):request(cb)
    window.enableOffline=()=>{
    window.setInterval=(f)=>{jobs.set(++id,f);return id}
    window.clearInterval=n=>jobs.delete(n)
    window.setTimeout=(f,delay)=>{timeouts.set(++id,[now+delay/1000,f]);return id}
    window.clearTimeout=n=>timeouts.delete(n)
    }
    window.AudioContext=class extends OfflineAudioContext{
      constructor(){super(2,Math.ceil((seconds+offset)*rate),rate);window.mix=this}
      get currentTime(){return now}
      get state(){return 'running'}
      async resume(){}
    }
    performance.now=()=>now*1000
    window.drawFrame=({t,key,listen})=>{
      now=t+offset
      for(const [id,[end,fn]] of timeouts){
        if(end<=now){timeouts.delete(id);fn()}
      }
      for(const job of jobs.values())job()
      if(listen)document.querySelector('#record').click()
      if(key)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+key}))
      frame(now*1000)
      for(const anim of document.getAnimations()){
        if(anim.demoStart===undefined){anim.pause();anim.demoStart=now}
        anim.currentTime=(now-anim.demoStart)*1000
      }
    }
  },{rate,offset,seconds})
  await page.goto(pathToFileURL(resolve('BeatShift.html')).href)
  await page.waitForFunction(()=>document.querySelector('#loading.done'),null,{polling:80,timeout:7000})
  await page.evaluate(()=>{document.querySelector('#loading').remove();window.manual=true;window.enableOffline()})
  await page.waitForTimeout(160)
  if(expanded)await page.evaluate(({type,scene})=>{
    document.querySelector('#disciplines button[data-kind='+type+']').click()
    for(let n=0;n<scene;n++)document.querySelector('#next').click()
  },{type,scene})
  await page.evaluate(type=>document.querySelector(type==='jam'?'#jam':'#start').click(),type)
  await page.waitForTimeout(90)
  const notes=type==='street'?new Cypher(scene,1).notes:makeChart(0,1)
  for(let i=0;i<Math.round(seconds*fps);i++){
    const t=i/fps
    let key
    if(type==='jam')key='DFJ KDJF'[t*2]?.trim()
    else if(type==='skate')key=({50:'F',79:'D',145:'K',159:'K',191:'F'})[i]||(i%30===0?'J':undefined)
    else if(type==='run')key=({60:'F',119:'D',222:'J'})[i]
    else key='DFJK'[notes.find(n=>Math.round(n.time*fps)===i)?.lane]
    await page.evaluate(windowArgs=>window.drawFrame(windowArgs),{t,key,listen:type==='jam'&&t===4})
    const name='frame_'+String(first+i).padStart(4,'0')+'.jpg'
    await page.screenshot({path:resolve(out,name),type:'jpeg',quality:96})
    if(i%60===0)console.log(type,i)
  }
  console.log(await page.locator('main').innerText())
  first+=Math.round(seconds*fps)
  const encoded=await page.evaluate(async({offset,rate,seconds})=>{
    const buffer=await mix.startRendering()
    const L=buffer.getChannelData(0),R=buffer.getChannelData(1)
    const n=Math.round(rate*seconds), skip=Math.round(offset*rate)
    const sample=new Int16Array(n*2)
    for(let i=0;i<n;i++){
      const fade=Math.min(1,i/100,(n-i)/2304)
      sample[i*2]=Math.round(32767*L[i+skip]*fade)
      sample[i*2+1]=Math.round(32767*R[i+skip]*fade)
    }
    let s=''
    const u=new Uint8Array(sample.buffer)
    for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.slice(i,i+8192))
    return btoa(s)
  },{offset,rate,seconds})
  const buf=Buffer.from(encoded,'base64')
  if(!buf.some(Boolean))throw Error('empty audio')
  pcm.push(buf)
  await page.close()
}
const raw=Buffer.concat(pcm),wav=Buffer.alloc(44)
wav.write('RIFF');wav.writeUInt32LE(raw.length+36,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28)
wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34)
wav.write('data',36);wav.writeUInt32LE(raw.length,40)
writeFileSync(resolve(out,'mix.wav'),Buffer.concat([wav,raw]))
}finally{await browser.close()}
