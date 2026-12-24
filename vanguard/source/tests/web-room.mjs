// Opt-in test. Uses public PeerJS signalling and isolated Chrome contexts.
// Exercise the shipped transport without requiring four active WebGL scenes.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const bundle=await build({stdin:{
  contents:`import {Session} from './src/network.js'
    window.state={}
    window.s=new Session(m=>{
      if(m.type==='lobby')window.ready=m.canStart
      if(m.type==='error')window.error=m.reason
      if(m.type==='end')window.ended=true
      if(m.type==='retry')window.retrying=true
      if(m.type==='disconnected')window.paused=true
      if(m.type==='start'){window.paused=false;window.starts=(window.starts||0)+1}
      if(m.state)window.state=m.state
    })`,resolveDir:process.cwd()
},bundle:true,write:false,platform:'browser'})
const browser=await chromium.launch({channel:'chrome',headless:true})
const root='https://vanguard.invalid/'
const errors=[]
async function open(message){
  const p=await browser.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(root,r=>r.fulfill({contentType:'text/html',body:'<title>Battle</title>'}))
  await p.goto(root)
  await p.addScriptTag({content:bundle.outputFiles[0].text})
  await p.evaluate(msg=>s.connect(msg),message)
  await p.waitForFunction(()=>s.players||window.error)
  assert.equal(await p.evaluate(()=>window.error),undefined)
  return p
}
try{
  const host=await open({type:'create',mapId:7,race:0,mode:'coop'})
  const code=await host.evaluate(()=>s.code)
  assert.match(code,/^[A-Z0-9]{16}$/)
  const group=[host]
  for(let n=1;n<4;n++)group.push(await open({type:'join',code,race:n%3}))
  const [,b,c,d]=group
  await Promise.all(group.map(p=>p.waitForFunction(()=>s.players.length===4&&window.ready)))
  await b.evaluate(()=>s.action({type:'launch'}))
  await b.waitForFunction(()=>window.error?.includes('房主'))
  await host.evaluate(()=>s.action({type:'launch'}))
  await Promise.all(group.map(p=>p.waitForFunction(()=>window.state.time>.4&&s.team===0&&window.state.defense)))
  const units=await host.evaluate(()=>state.entities.filter(e=>!e.team&&e.kind==='tank').map(e=>e.id))
  assert(units.length>=2)
  for(const [i,p] of [host,c].entries())await p.evaluate(id=>s.send({type:'control',id,dx:0,dz:0,yaw:0}),units[i])
  await d.waitForFunction(([a,b])=>state.entities.find(e=>e.id===a)?.pilot===0&&state.entities.find(e=>e.id===b)?.pilot===2,units)
  await d.evaluate(id=>s.send({type:'release',id}),units[0])
  await d.waitForFunction(()=>window.error?.includes('队友'))
  await b.evaluate(()=>s.send({type:'nextWave'}))
  await Promise.all(group.map(p=>p.waitForFunction(()=>state.defense.wave===1)))
  console.log('Four allied seats, restricted launch, two concurrent pilots and shared first wave passed.')
  await c.evaluate(()=>s.web.conn.close())
  await c.waitForFunction(()=>window.retrying)
  await host.waitForFunction(()=>window.paused)
  await Promise.all(group.map(p=>p.waitForFunction(()=>window.starts===2&&!window.paused)))
  assert.equal(await c.evaluate(()=>s.id),2)
  await d.evaluate(()=>s.close())
  await host.waitForFunction(()=>s.players.length===3)
  const t=await b.evaluate(()=>state.time)
  await b.waitForFunction(start=>state.time>start+.4,t)
  await host.evaluate(()=>s.close())
  await Promise.all([b,c].map(p=>p.waitForFunction(()=>window.ended)))
  assert.deepEqual(errors,[])
  console.log('Connection interruption, pause, seat recovery, guest exit and host teardown passed.')
}finally{await browser.close()}
