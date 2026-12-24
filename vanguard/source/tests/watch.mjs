// Only the PeerJS directory is emulated. Signalling stays inside Playwright,
// while separate Chrome contexts negotiate real WebRTC data channels.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const code=await build({stdin:{
  contents:`import {WatchHost,WatchGuest} from './src/watch.js'
    import {Peer} from 'peerjs'
    import {inflateSync,strFromU8} from 'fflate'
    window.unpack=data=>JSON.parse(strFromU8(inflateSync(new Uint8Array(data))))
    window.host = new WatchHost()
    window.guests = []
    window.inboxes = []
    window.Peer = Peer
    window.watch = code => {
      const i=guests.length,box=inboxes[i]=[]
      const guest=guests[i]=new WatchGuest(m=>box.push(m))
      if(guest.connect(code)!==undefined)throw Error('connect must use callbacks')
      return i
    }
    window.frame=(t,winner=null)=>{
      const config={mapId:5,edits:[{kind:'clear'},{kind:'tree',x:512,z:530,secret:'PRIVATE'}],seed:72,
        endpoint:'PRIVATE',token:'PRIVATE',model:'PRIVATE'}
      const state={time:t,winner,entities:[],players:[{credits:100,apiKey:'PRIVATE'},{credits:200}],events:[],
        missiles:[],grenades:[],privateLog:'PRIVATE'}
      host.publish(config,state,{blue:'守卫基地',red:'保持现有指令',apiKey:'PRIVATE'})
    }`,resolveDir:process.cwd()
},bundle:true,write:false,platform:'browser'})
const browser=await chromium.launch({channel:'chrome',headless:true})
const peers=new Map(),errors=[],offers=[]
const root='https://vanguard.invalid/'
async function page(){
  const p=await browser.newPage()
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===root?
    r.fulfill({contentType:'text/html',body:'<title>Watch</title>'}):r.abort())
  await p.routeWebSocket('**',socket=>{
    const id=new URL(socket.url()).searchParams.get('id')
    peers.set(id,socket)
    socket.onClose(()=>peers.delete(id))
    socket.onMessage(data=>{
      const {type,dst,payload}=JSON.parse(data)
      if(!dst)return
      if(type==='OFFER')offers.push(dst)
      const other=peers.get(dst)
      if(other)other.send(JSON.stringify({type,src:id,dst,payload}))
      else if(type==='OFFER')socket.send(JSON.stringify({type:'EXPIRE',src:dst}))
    })
    socket.send(JSON.stringify({type:'OPEN'}))
  })
  await p.goto(root)
  // Do not contact public STUN/TURN services while testing locally.
  await p.evaluate(()=>{
    window.RTCPeerConnection=class extends window.RTCPeerConnection{
      constructor(config){super({...config,iceServers:[]})}
    }
  })
  await p.addScriptTag({content:code.outputFiles[0].text})
  return p
}
try{
  const [owner,audience]=await Promise.all([page(),page()])
  const invite=await owner.evaluate(()=>{
    const opened=host.open()
    if(host.code)throw Error('Invite was exposed before the room was ready')
    return opened
  })
  assert.match(invite,/^[A-Z2-9]{16}$/)
  const address=await owner.evaluate(()=>host.peer.id)
  assert.match(address,/^vanguard6-watch-[0-9a-f]{32}$/)
  assert.ok(!address.includes(invite))
  await owner.evaluate(()=>{frame(1);frame(2)})
  const join=async()=>{
    const i=await audience.evaluate(c=>watch(c),invite)
    await audience.waitForFunction(i=>inboxes[i].length,i)
    return audience.evaluate(i=>inboxes[i][0],i)
  }
  const initial=await join()
  assert.equal(initial.type,'start')
  assert.equal(initial.state.time,2)
  assert.deepEqual(initial.config,{mapId:5,edits:[{kind:'clear'},{kind:'tree',x:512,z:530}],seed:72})
  assert.deepEqual(initial.orders,{blue:'守卫基地',red:'保持现有指令'})
  assert.ok(!JSON.stringify(initial).includes('PRIVATE'))
  assert.equal(await owner.evaluate(()=>host.count),1)
  assert.equal(await audience.evaluate(()=>guests[0].conn.dataChannel.readyState),'open')
  await owner.evaluate(()=>{for(let t=3;t<=102;t++)frame(t)})
  await audience.waitForFunction(()=>inboxes[0].at(-1)?.state?.time===102)
  const updates=await audience.evaluate(()=>inboxes[0].slice(1))
  assert.ok(updates.length>0&&updates.length<=2)
  assert.ok(updates.every(m=>m.type==='tick'&&Object.keys(m).sort().join(',')==='orders,state,type'))
  assert.equal((await join()).state.time,102)
  // A second client can discover a published address. It cannot watch
  // without presenting the invite, even if it sends a game-shaped message.
  await audience.evaluate(id=>{
    const peer=window.rogue=new Peer('test-uninvited',{secure:true,debug:0})
    window.unsolicited=[]
    peer.on('open',()=>{
      const c=peer.connect(id,{reliable:true})
      c.on('open',()=>c.send(JSON.stringify({type:'command',cmd:{type:'stop'}})))
      c.on('data',d=>unsolicited.push(unpack(d)))
      c.on('close',()=>{window.refused=true})
    })
  },address)
  await audience.waitForFunction(()=>window.refused)
  assert.equal(await owner.evaluate(()=>host.count),2)
  assert.deepEqual(await audience.evaluate(()=>unsolicited),[{type:'end',reason:'invalid'}])
  // An authenticated guest trying to control the game loses that seat.
  await audience.evaluate(()=>guests[1].conn.send(JSON.stringify({type:'command',cmd:{type:'nextWave'}})))
  await audience.waitForFunction(()=>inboxes[1].at(-1)?.type==='end')
  assert.match(await audience.evaluate(()=>inboxes[1].at(-1).reason),/仅供接收/)
  assert.equal(await owner.evaluate(()=>host.count),1)
  for(let i=0;i<5;i++)assert.equal((await join()).type,'start')
  assert.equal(await owner.evaluate(()=>host.count),6)
  const full=await join()
  assert.equal(full.type,'end')
  assert.match(full.reason,/已满/)
  await audience.evaluate(()=>guests[2].close())
  await owner.waitForFunction(()=>host.count===5)
  assert.equal((await join()).type,'start')
  await audience.evaluate(()=>guests[3].conn.close())
  await audience.waitForFunction(()=>inboxes[3].at(-1)?.type==='end')
  assert.match(await audience.evaluate(()=>inboxes[3].at(-1).reason),/断开/)
  await owner.waitForFunction(()=>host.count===5)
  await owner.evaluate(()=>{frame(103,0);host.close()})
  await audience.waitForFunction(()=>[0,4,5,6,8].every(i=>inboxes[i].at(-1)?.type==='end'))
  for(const inbox of await audience.evaluate(()=>[0,4,5,6,8].map(i=>inboxes[i]))){
    assert.match(inbox.at(-1).reason,/房主已结束/)
    assert.equal(inbox.at(-2).state.winner,0)
    assert.ok(!JSON.stringify(inbox).includes('PRIVATE'))
  }
  assert.equal(await owner.evaluate(()=>host.count),0)
  assert.ok(offers.length>=9&&offers.every(id=>id===address))
  await audience.evaluate(()=>watch('bad code'))
  await audience.waitForFunction(()=>inboxes[9].at(-1)?.type==='end')
  assert.deepEqual(errors,[])
  console.log('Spectator WebRTC passed: dedicated directory ID, private invite, latest frame, no model settings, read-only seats, capacity and host close.')
}finally{await browser.close()}
