import assert from 'node:assert/strict'
import WebSocket from 'ws'
const url='ws://localhost:8787'
const a=new WebSocket(url,{origin:'http://localhost:8787'})
const b=new WebSocket(url,{origin:'http://localhost:8787'})
const send=(ws,obj)=>ws.send(JSON.stringify(obj))
const wait=setTimeout(()=>{console.error('multiplayer timeout');a.terminate();b.terminate();process.exitCode=1},16000)
let room,started=false,used=false
a.on('open',()=>send(a,{type:'create',index:1,laps:1,nick:'One',model:7}))
function join(){if(room&&b.readyState===1)send(b,{type:'join',code:room,nick:'Two',model:4})}
b.on('open',join)
a.on('message',raw=>{
 const m=JSON.parse(raw)
 if(m.type==='lobby'&&m.names.length===1&&!started){room=m.code;join()}
 if(m.type==='lobby'&&m.names.length===2){
  assert.deepEqual(m.models,[7,4]);started=true;send(a,{type:'start'})
 }
 if(m.type==='sync'&&m.race.players[0].kit===0&&!used){
  used=true;send(a,{type:'input',skill:true})
 }
})
b.on('message',raw=>{
 const m=JSON.parse(raw)
 if(m.type==='sync'&&used&&m.race.players[0].active>0&&m.race.players[1].kit===1){
  const [host,guest]=m.race.players
  assert.equal(host.model,7);assert.equal(guest.model,4)
  assert(host.cool>0)
  console.log('PASS: remote model',host.model,'kit',host.kit,'duration',host.active,'guest',guest.model,guest.kit)
  a.close();b.close();clearTimeout(wait)
 }
})
