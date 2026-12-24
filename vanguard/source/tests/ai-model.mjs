import assert from 'node:assert/strict'
import {endpoint,parseOrder,query} from '../src/ai-model.js'
import {Commander} from '../src/ai-control.js'

globalThis.location={protocol:'https:'}
const provider='openai'
const local='http://127.0.0.1:8080'
assert.equal(endpoint({provider,url:local}).chat,local+'/v1/chat/completions')
assert.equal(endpoint({provider,url:local+'/v1/chat/completions/'}).list,local+'/v1/models')
assert.equal(endpoint({provider:'ollama',url:local+'/api/chat'}).list,local+'/api/tags')
assert.equal(endpoint({provider:'ollama',url:local}).chat,local+'/api/chat')
for(const url of ['file:///tmp/chat','https://user:pass@invalid.example','https://example.org/api?secret=1','http://example.org'])
  assert.throws(()=>endpoint({provider,url}))
const decision={action:'hold',reason:'保留资源'}
assert.deepEqual(parseOrder('<think>omit</think>\n```json\n'+JSON.stringify(decision)+'\n```',['hold']),decision)
for(const raw of ['null','',null,'{"action":"eval"}','{"action":"toString"}','{"action":"__proto__"}','{"action":"tank"}'])
  assert.throws(()=>parseOrder(raw,['hold']))
const requests=[]
const original=globalThis.fetch
try{
  globalThis.fetch=async(url,init)=>{
    requests.push([url,init.method])
    assert.equal(init.credentials,'omit')
    assert.equal(init.redirect,'error')
    assert.equal(init.referrerPolicy,'no-referrer')
    assert.equal(init.headers.Authorization,'Bearer local-test')
    if(!init.body)return Response.json({data:[{id:'test-model'}],models:[{name:'test-model'}]})
    const body=JSON.parse(init.body)
    assert.equal(body.model,'test-model')
    assert.equal(body.stream,false)
    assert(!init.body.includes('local-test'))
    assert.deepEqual(Object.keys(JSON.parse(body.messages.at(-1).content).actions),['hold'])
    const message={content:JSON.stringify({...decision,cmd:{type:'train',id:4}})}
    return Response.json(url.endsWith('/chat')?{message}:{choices:[{message}]})
  }
  const c=new Commander({})
  c.tick()
  assert(!c.connected&&!requests.length)
  for(const type of [provider,'ollama']){
    const client=endpoint({provider:type,url:local,key:'local-test'})
    assert.deepEqual(await query(client,{team:1,actions:['hold']},new AbortController().signal),decision)
  }
  assert.deepEqual(requests.map(x=>x[1]),['GET','POST','GET','POST'])
}finally{globalThis.fetch=original}
console.log('AI disabled by default, endpoint routing, both model lists, key isolation and action validation passed.')
