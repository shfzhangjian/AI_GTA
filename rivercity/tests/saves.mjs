import assert from 'node:assert/strict'
import {create,build,tick,choose} from '../src/sim.js'
import {size,plan} from '../src/map.js'
import {save,load,download,importSave} from '../src/saves.js'

const backing=new Map()
const storage={
  getItem:key=>backing.get(key)??null,
  setItem:(key,value)=>backing.set(key,value)
}
globalThis.localStorage=storage
const fresh=(mode='normal')=>create(plan(mode),size,mode)
const file=s=>new Blob([JSON.stringify(s)],{type:'application/json'})
const fail=async data=>assert.rejects(importSave(data),/存档|文件/)
const first=s=>s.event.options.findIndex(o=>!o.disabled)

assert.equal(load(),null)
assert.equal(load('bad'),null)
assert.ok(save(fresh(),4))
assert.equal(backing.size,0)
for(const [slot,mode] of [[1,'normal'],['2','empty'],[3,'sandbox'],['auto','normal']]){
  const s=fresh(mode)
  assert.equal(save(s,slot),'')
  assert.deepEqual(load(String(slot)),s)
  const copy=load(slot)
  copy.pop++
  assert.deepEqual(load(slot),s)
}
assert.equal(backing.size,4)
assert.equal(load(2).mode,'empty')
assert.equal(load('3').mode,'sandbox')

const s=fresh()
build(s,0,'villa',3)
build(s,0,'upgrade')
s.policies.talent=true
tick(s)
tick(s)
assert.ok(s.event)
assert.equal(save(s),'')
assert.deepEqual(load(),s)
assert.deepEqual(await importSave(file(s)),s)
assert.deepEqual(await importSave(new Blob(['\uFEFF',JSON.stringify(s)])),s)
const changes=[
  t=>t.version=8, t=>t.size=30, t=>t.mode='world',t=>t.money='5',t=>t.tax=2.5,
  t=>t.tiles.pop(),t=>t.tiles[0].level=10,t=>t.tiles[0].rot=-1,t=>t.tiles[0].id='unknown',
  t=>t.tiles[0].id='constructor', t=>t.tiles[0].id='bridge',t=>t.tiles[0]={id:'hall',rot:0,level:1},
  t=>t.tiles[t.tiles.findIndex(x=>x?.id==='hall')]=null,
  t=>t.tiles[18*size]=t.tiles[0], t=>t.history[0].happy=104,t=>t.history[0].net=Infinity,
  t=>t.log[0]='<b>无效</b>',t=>t.policies.clean=1,t=>t.policies.unknown=false,
  t=>t.built.road=-1,t=>t.recent.push('unknown'),t=>t.awarded.push('unknown'),
  t=>t.event.key='other',t=>t.event.desc='&lt;b&gt;',t=>t.event.title='<i>',
  t=>t.event.index=size*size,t=>t.event.options[0].cash=999999,
  t=>t.event.options[0].effect.months=-1,t=>t.event.options[0].effect.name='<i>',
  t=>t.event.options[1].disabled='"坏数据"',t=>t.event.options.length=0,
  t=>t.event.options.forEach(o=>o.disabled='禁止'),t=>t.unknown=55,
  t=>Object.defineProperty(t,'__proto__',{enumerable:true,value:{extra:1}})
]
for(const alter of changes){
  const invalid=structuredClone(s)
  alter(invalid)
  await fail(file(invalid))
  assert.ok(save(invalid))
  assert.deepEqual(load(),s)
}
for(const malformed of [null,{},[],{mode:'normal'},{tiles:plan()}])await fail(file(malformed))
await fail(new Blob(['{']))
await fail(new Blob([' '.repeat(512*1024+1)]))
await fail({text(){throw new Error('io')}})
await fail(null)

const downloadMock={}
const originalURL=globalThis.URL,originalTimer=globalThis.setTimeout
globalThis.URL={
  createObjectURL(blob){downloadMock.file=blob;return 'blob:test'},
  revokeObjectURL(url){downloadMock.revoked=url}
}
globalThis.setTimeout=fn=>fn()
globalThis.document={
  createElement(){return {click(){downloadMock.clicked=true},remove(){downloadMock.removed=true}}},
  body:{appendChild(link){downloadMock.link=link}}
}
assert.equal(download(s),'')
assert.ok(downloadMock.clicked&&downloadMock.removed)
assert.equal(downloadMock.revoked,'blob:test')
assert.match(downloadMock.link.download,/澜江市_2030年03月\.json/)
assert.deepEqual(await importSave(downloadMock.file),s)
globalThis.URL=originalURL
globalThis.setTimeout=originalTimer
delete globalThis.document

globalThis.localStorage={getItem(){throw Error('denied')},setItem(){throw Error('denied')}}
assert.ok(save(s))
assert.equal(load(),null)
globalThis.localStorage=storage
assert.deepEqual(load(),s)
const key=[...backing.keys()].find(k=>k.endsWith('.auto'))
backing.set(key,'[]')
assert.equal(load(),null)
assert.ok(load(1))

for(const mode of ['normal','empty','sandbox']){
  const sim=fresh(mode)
  for(let i=0;i<150;i++){
    tick(sim)
    assert.equal(save(sim),'')
    assert.deepEqual(load(),sim)
    if(sim.event)choose(sim,first(sim))
  }
}
const debt=fresh()
debt.money=-8000
tick(debt)
assert.equal(debt.event.key,'debt')
assert.equal(save(debt),'')
assert.deepEqual(load(),debt)
choose(debt,1)
assert.equal(save(debt),'')
assert.deepEqual(load(),debt)
console.log('Saves OK: 4 slots, portable JSON, 450 monthly round trips, 2 debt snapshots and',changes.length,'invalid states rejected.')
