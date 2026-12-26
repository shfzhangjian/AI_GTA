import {createField,sector,loadAtlas} from '../src/terrain.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const data=p=>readFileSync('public'+p)
global.fetch=async p=>({json:async()=>JSON.parse(data(p))})
await loadAtlas()
let count=0,navies=0,short=[],fail=[]
for(const c of JSON.parse(data('/geo/world.json')).countries){
 const bytes=gunzipSync(data('/geo/terrain/'+c.id+'.bin'))
 const raw=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 assert.equal(bytes.length,c.cities.length*97*65*3)
 for(const [i,city] of c.cities.entries()){
  const info=sector(c.id,i)
  count++
  for(const sea of info.ocean?[true]:info.coastal?[false,true]:[false]){
   const f=createField(city,raw,i,sea,info)
   if(f.naval)navies++
   const p=f.home,q=f.HQ
   const r=f.route(p,q),last=r.at(-1)
   if(Math.hypot(p.x-q.x,p.z-q.z)<27)short.push(city.name)
   if(!last||last.x!==q.x||last.z!==q.z||!f.walk(p.x,p.z)||!f.walk(q.x,q.z)||sea!==f.naval)fail.push([city.name,f.naval,sea])
  }
 }
}
console.log({count,navies,short,fail})
assert.equal(fail.length,0)
