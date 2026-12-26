import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const dest=process.env.CINEMA_URL
const child=dest?null:spawn(process.execPath,['dist/server.cjs'],{env:{...process.env,PORT:'0'}})
const base=dest||'http://localhost:'+String((await once(child.stdout,'data'))[0]).split(' ')[1]+'/cinema/'
const browser=await chromium.launch({channel:'chrome',headless:true})
fs.mkdirSync('checks',{recursive:true})
const prefix=process.env.REPORT||'cinema'
const play=async(p,t)=>{
 await p.waitForFunction(x=>{
   const v=document.querySelector('video')
   return !v.paused&&!v.seeking&&v.readyState>=2&&v.currentTime>x+.12&&v.currentTime<x+6
 },t,{timeout:24000})
}
async function check(width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
 const errors=[],media=[]
 page.on('pageerror',e=>{console.error('page error',e);errors.push(e)})
 page.on('request',r=>{if(/\.(m3u8|m4s|mp4|vtt)(\?|$)/.test(r.url()))media.push(r.url())})
 page.on('response',r=>{if(r.status()>=400)console.warn('HTTP',r.status(),r.url())})
 try{
  await page.goto(base)
  await page.waitForSelector('#list button')
  const shot=key=>page.screenshot({path:'checks/'+prefix+'-'+width+'-'+key+'.jpg',type:'jpeg',quality:89,fullPage:true})
  await shot('cover')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.equal(await page.locator('#list button').count(),6)
  assert.equal(media.length,0,'media transfer before play')
  await page.click('#cover')
  await play(page,0)
  console.log(width,'started',media.slice(0,5))
  await page.click('#cc')
  await page.waitForFunction(()=>document.querySelector('track')?.track.cues?.length===100)
  await page.click('#full')
  await page.waitForFunction(()=>document.fullscreenElement||document.querySelector('.cinema-mode'))
  await page.evaluate(()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('#close-full').click())
  await page.click('#scenes')
  assert.equal(await page.locator('#list button').count(),36)
  await page.selectOption('#quality','480')
  await page.locator('#list button').nth(31).click()
  await play(page,1814)
  await page.evaluate(()=>document.querySelector('video').pause())
  await shot('flyby')
  await page.click('#trailer')
  await page.click('#cover')
  await play(page,0)
  await page.selectOption('#quality','720')
  await page.locator('#list button').last().click()
  await play(page,157)
  await page.waitForFunction(()=>document.querySelector('video').videoHeight===720)
  await page.click('#feature')
  await page.click('#cover')
  await play(page,1814)
  await page.reload()
  await page.click('#cover')
  await play(page,1814)
  await page.goto(base+'?film=trailer#t=73')
  await page.click('#cover')
  await play(page,73)
  await page.evaluate(()=>document.querySelector('video').currentTime=178.8)
  await page.waitForFunction(()=>!document.getElementById('cover').hidden)
  console.log('OK',width,media.length,'media requests')
  assert.equal(errors.length,0)
 }catch(e){
  console.error('at failure',await page.evaluate(()=>{const v=document.querySelector('video');return [location.href,v.currentTime,v.duration,v.paused,v.readyState,v.videoHeight,v.error?.message,document.body.innerText.slice(0,240)]}),media.slice(-6))
  await page.screenshot({path:'checks/'+prefix+'-error'+width+'.jpg'})
  throw e
 }finally{await page.close()}
}
try{
 if(!dest){
  const res=await fetch(base+'streams/trailer/480/0000.m4s',{headers:{Range:'bytes=8-135'}})
  assert.equal(res.status,206)
  assert.equal((await res.arrayBuffer()).byteLength,128)
  assert.equal((await fetch(base+'../server.cjs')).status,404)
 }
 await Promise.all([check(1440,900),check(390,844)])
}finally{child?.kill();await browser.close()}
