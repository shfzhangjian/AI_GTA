import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Drive the actual offline build with timed keystrokes. Do not write to game state.
// A virtual RAF clock keeps screenshots in sync with the offline WebAudio render.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { demo } from './runs.mjs'
const out=process.argv[2]||join(tmpdir(),'astral-preview')
const fast=process.argv.includes('--check')
mkdirSync(out,{recursive:true})
const take=228,fps=30,duration=3*take/fps
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1440,height:900}})
const client=await page.context().newCDPSession(page)
let errors=[]
page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
await page.addInitScript(({duration})=>{
 let t=0,raf,interval
 window.requestAnimationFrame=fn=>{raf=fn;return 1}
 performance.now=()=>t*1000
 const offline=new OfflineAudioContext(2,Math.round(48000*duration),48000)
 window.AudioContext=class{
  constructor(){
   return new Proxy(offline,{get(ctx,p){
    if(p==='currentTime')return t
    if(p==='state')return 'running'
    let v=ctx[p];return typeof v==='function'?v.bind(ctx):v
   }})
  }
 }
 window.setInterval=fn=>{interval=fn;return 1}
 window.clearInterval=()=>interval=null
 const timeout=window.setTimeout
 window.setTimeout=(fn,ms,...args)=>ms===400?0:timeout(fn,ms,...args)
 let prev=''
 window.playFrame=(frame,keys,scene)=>{
  if(scene)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit'+scene}))
  for(const [k,code] of [['S','Space'],['L','ArrowLeft'],['R','ArrowRight']]){
   let next=keys.includes(k)
   if(next!==prev.includes(k))window.dispatchEvent(new KeyboardEvent(next?'keydown':'keyup',{code}))
  }
  prev=keys
  t=(frame+1)*.03333334
  if(interval)interval()
  raf(performance.now())
 }
 window.saveAudio=async()=>{
  const result=await offline.startRendering()
  let left=result.getChannelData(0),right=result.getChannelData(1),bytes=new Int16Array(left.length*2)
  for(let i=0;i<left.length;i++){
   bytes[i*2]=Math.round(Math.max(-1,Math.min(left[i],1))*32766)
   bytes[i*2+1]=Math.round(Math.max(-1,Math.min(right[i],1))*32766)
  }
  let str='',arr=new Uint8Array(bytes.buffer)
  for(let i=0;i<arr.length;i+=16384)str+=String.fromCharCode(...arr.subarray(i,i+16384))
  return btoa(str)
 }
},{duration})
try{
 await page.goto(pathToFileURL('index.html').href)
 await page.waitForTimeout(1000)
 let bestCount=0
 for(let i=0;i<3;i++){
  const [charge,wait]=[[28,9],[25,12],[24,9]][i]
  let {ls}=demo(i,charge,wait,take)
  for(let f=0;f<take;f++){
   const n=i*take+f
   let state=await page.evaluate(([n,keys,tab])=>{
    window.playFrame(n,keys,tab)
    return document.querySelector('#tip').textContent
   },[n,(f>=wait&&f<wait+charge?'S':'')+ls[f],!f&&i?i+1:0])
   if(state.includes('双倍'))bestCount++
   if(!fast||[105,127,186,211].includes(f)){
    const {data}=await client.send('Page.captureScreenshot',{format:'jpeg',quality:96,optimizeForSpeed:true})
    writeFileSync(out+'/frame_'+String(n).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
   }
  }
  console.log('Finished table',i+1,await page.locator('#score').textContent(),bestCount)
 }
 const pcm=Buffer.from(await page.evaluate(()=>window.saveAudio()),'base64')
 const wav=Buffer.alloc(44)
 wav.write('RIFF');wav.writeUInt32LE(pcm.length+36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
 wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(48000,24);wav.writeUInt32LE(192000,28)
 wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length,40)
 writeFileSync(out+'/mix.wav',Buffer.concat([wav,pcm]))
 if(errors.length||!bestCount)throw Error('Replay failed')
}finally{await browser.close()}
