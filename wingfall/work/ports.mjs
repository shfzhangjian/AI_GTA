import fs from 'node:fs'
import assert from 'node:assert/strict'
import {start} from './preview.mjs'
const {page,browser}=await start(864,486)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))})
const out='work/check6/'
fs.mkdirSync(out,{recursive:true})
try{
 for(const [k,city,sky] of [[0,'chongqing','dusk'],[1,'hongkong','night'],[2,'shenzhen','rain']]){
  for(const gear of [(k+1)%3,(k+2)%3,k]){
   let r=await page.evaluate(v=>simulate(...v),[gear,[],city,sky])
   console.log(city,gear,r.mode,r.lastResult,r.p.s,r.p.passed,r.clearance.bridge,r.clearance.building)
   assert.equal(r.mode,'done',city+' gear '+gear+' '+r.lastResult)
   assert.equal(r.p.passed,19)
   if(gear!==k)continue
   const at=d=>{let j=r.events.findIndex(a=>a[1]>=d);const a=r.events[j-1],b=r.events[j];return a[0]+(d-a[1])/(b[1]-a[1])}
   for(const d of [5040,5160,5238,5331,5418,5448,5476,5499,5512,5540,5573,5600,5620,5641,5667,5698,5732,5765,5800,5840]){
    let data=await page.evaluate(t=>frame(t,1,true),at(d))
    fs.writeFileSync(out+city+d+'.jpg',Buffer.from(data,'base64'))
   }
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
