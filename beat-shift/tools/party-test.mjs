// Two isolated Chrome profiles, one real WebSocket server, three full matches.
// Only audio time is accelerated. WebSocket delivery, UI interactions and the
// game loop run unchanged against the same standalone file as the LAN launcher.
import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createRelay} from '../server/index.mjs'
import {makeChart} from '../src/rhythm.js'

const relay=createRelay()
relay.server.listen(0,'127.0.0.1')
await once(relay.server,'listening')
const url='http://127.0.0.1:'+relay.server.address().port
const errors=[]
const wireRoster=new Map()
const players=[{name:'橘子',hero:3,label:'疾风'},{name:'海盐',hero:1,label:'霓猫'}]
let browser
try{
  browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--mute-audio']})
  async function client({name:alias,hero,label},viewport){
    const page=await browser.newPage({viewport,hasTouch:true})
    page.setDefaultTimeout(9000)
    page.on('pageerror',e=>errors.push(alias+': '+e.message))
    page.on('requestfailed',r=>errors.push(alias+': '+r.url().slice(0,80)))
    page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
      const packet=JSON.parse(payload.toString())
      if(packet.type==='room')wireRoster.set(page,packet.room.players.map(({name,hero})=>[name,hero]))
    }))
    await page.addInitScript(()=>{
      window.testTime=0
      window.AudioContext=class extends AudioContext{
        get currentTime(){return window.testTime}
      }
    })
    await page.goto(url)
    await page.locator('#loading.done').waitFor({state:'attached'})
    await page.click('#heroButton')
    await page.click('#crewDialog .crewCards button[data-id="'+hero+'"]')
    assert.equal(await page.innerText('#heroButton b'),label)
    if(alias==='橘子'){
      await page.click('#disciplines [data-kind=classic]')
      await page.locator('.levels button').first().click()
    }else await page.click('#disciplines [data-kind=skate]')
    await page.click('#multiButton')
    await page.click('#partyDialog [data-party=net]')
    assert.equal(await page.inputValue('#endpoint'),url)
    await page.fill('#alias',alias)
    return page
  }
  const [host,guest]=await Promise.all([
    client(players[0],{width:1280,height:800}),
    client(players[1],{width:390,height:844})
  ])
  const both=fn=>Promise.all([host,guest].map(fn))
  const lobby=p=>p.locator('#partyDialog .lobby')
  async function checkHeroes(p,reverse=false){
    assert.deepEqual(wireRoster.get(p),players.map(({name,hero})=>[name,hero]))
    const rows=await lobby(p).locator('.seats div').evaluateAll(nodes=>nodes.map(row=>[
      row.querySelector('b').innerText,row.querySelector('small').innerText.split(' · ')[0]
    ]))
    const expected=players.map(({name,label})=>[name,label])
    assert.deepEqual(rows,reverse?expected.reverse():expected)
  }
  const button=(p,name)=>lobby(p).getByRole('button',{name,exact:true})
  const heading=(p,name)=>p.locator('#partyDialog h2').filter({hasText:name}).waitFor()
  await host.click('#createRoom')
  await lobby(host).waitFor()
  const code=await host.innerText('.codeLine b')
  assert.match(code,/^\d{6}$/)
  await guest.fill('#roomCode',code)
  await guest.click('#joinRoom')
  await both(async p=>{
    await p.waitForSelector('.lobby .seats div:nth-child(2)')
    await checkHeroes(p)
    assert.match(await lobby(p).innerText(),/节奏挑战 · 简单/)
    assert.equal(await p.innerText('.codeLine b'),code)
  })
  assert.equal(await button(host,'开始比赛').isEnabled(),false)
  console.log('PASS · desktop and phone chose 疾风 / 霓猫, both received and displayed the correct heroes')

  async function tick(p,time,key=''){
    await p.evaluate(async({time,key})=>{
      window.testTime=time
      if(key)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+key}))
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    },{time,key})
  }
  async function start(){
    const bases=await both(p=>p.evaluate(()=>window.testTime))
    await both(p=>button(p,'准备').click())
    await both(p=>p.waitForSelector('.lobby .seats div.ok:nth-child(2)'))
    await button(host,'开始比赛').click()
    await both(p=>p.waitForSelector('body[data-party=net][data-kind=classic][data-mode=play] #partyScores section:nth-child(2)'))
    // Derive the local beat origin from the UI after the first note rather than
    // predicting a fixed round trip time on a busy simulator host.
    return both(async(p,index)=>{
      const sample=bases[index]+4.55
      await tick(p,sample)
      const fraction=await p.locator('#progress b').evaluate(el=>parseFloat(el.style.transform.slice(7)))
      assert.ok(fraction>0&&fraction<.04,'countdown crossed beat zero')
      return sample-fraction*64
    })
  }
  const notes=makeChart(0,0)
  async function match(winner){
    const [th,tg]=await start()
    const first=winner===host?th:tg,other=winner===host?guest:host
    const name=winner===host?'橘子':'海盐'
    const moves=winner===host?notes.slice(1):notes.slice(1,5)
    for(const note of moves){
      await tick(winner,first+note.time,'DFJK'[note.lane])
      if(note===moves[0]){
        // The idle opponent must actually receive the score via the relay.
        await tick(winner,first+note.time+.15)
        await other.waitForFunction(()=>Number(document.querySelector('#partyScores section:nth-child(2) strong').textContent)>0)
      }
    }
    await tick(winner,first+64.2)
    await heading(winner,'等待其他玩家')
    await tick(other,(other===host?th:tg)+64.2)
    await both(async p=>{
      await heading(p,'本局排名')
      await checkHeroes(p,winner===guest)
      const rows=lobby(p).locator('.seats div')
      assert.deepEqual(await rows.locator('b').allInnerTexts(),[name,other===host?'橘子':'海盐'])
      assert.deepEqual(await rows.locator('span').allInnerTexts(),[Math.round(moves.length/notes.length*999999)+' 分','0 分'])
    })
    console.log('PASS · ranking agreed on both screens, winner '+name+', hits '+moves.length)
  }
  await match(host)
  await button(host,'再来一局').click()
  await both(async p=>{
    await heading(p,'联机房间')
    await checkHeroes(p)
    assert.equal(await p.innerText('.codeLine b'),code)
    assert.equal(await lobby(p).locator('.seats .ok').count(),0)
  })
  await match(guest)
  await button(host,'离开房间').click()
  await guest.getByText('房主已离开，房间已关闭',{exact:true}).waitFor()
  console.log('PASS · synchronized gameplay, score relay, results, rematch, host exit')

  // A separate local audio endpoint emulates a public CORS-enabled music host.
  // The room relay never receives these bytes. Game IDs must match even when
  // different file names / names of the URL are used by each player.
  await guest.click('#partyDialog .sheetX')
  const bytes=await readFile(new URL('../blender/loop.wav',import.meta.url))
  const music=createServer((req,res)=>{
    res.writeHead(200,{'Content-Type':'audio/wav','Access-Control-Allow-Origin':url})
    res.end(bytes)
  })
  music.listen(0,'127.0.0.1')
  await once(music,'listening')
  try{
    await host.click('#disciplines [data-kind=skate]')
    await host.click('#musicButton')
    await host.setInputFiles('#audioFile',{name:'Test.wav',mimeType:'audio/wav',buffer:bytes})
    await host.fill('#musicDialog .rate','120')
    await host.click('#musicDialog .applyMusic')
    await both(async p=>{
      await p.click('#multiButton')
      await p.click('#partyDialog [data-party=net]')
    })
    await host.click('#createRoom')
    await lobby(host).waitFor()
    await guest.fill('#roomCode',await host.innerText('.codeLine b'))
    await guest.click('#joinRoom')
    await button(guest,'选择同一首音乐').click()
    const different=Buffer.from(bytes)
    different[different.length-23]^=1
    await guest.setInputFiles('#audioFile',{name:'Test.wav',mimeType:'audio/wav',buffer:different})
    await guest.click('#musicDialog .applyMusic')
    await button(guest,'选择同一首音乐').click()
    await guest.click('#musicDialog .urlOpen')
    await guest.fill('#musicDialog .urlForm input','http://127.0.0.1:'+music.address().port+'/network.wav')
    await guest.click('#musicDialog .urlForm button')
    await guest.locator('#musicDialog .tuneTitle strong').filter({hasText:'network'}).waitFor()
    await guest.fill('#musicDialog .rate','112')
    await guest.click('#musicDialog .applyMusic')
    await guest.locator('.lobbyHint').filter({hasText:'120 BPM'}).waitFor()
    await both(p=>checkHeroes(p))
    const times=await both(p=>p.evaluate(()=>window.testTime+4.1))
    await both(p=>button(p,'准备').click())
    await button(host,'开始比赛').click()
    await both(p=>p.waitForSelector('body[data-party=net][data-kind=skate] #partyScores section:nth-child(2)'))
    await tick(guest,times[1]+.25)
    for(let beat=1;beat<=10;beat++)await tick(host,times[0]+beat*.5,'J')
    await guest.waitForFunction(()=>parseInt(document.querySelector('#partyScores section:nth-child(2) strong').textContent)>0)
    await tick(host,times[0]+65)
    await heading(host,'等待其他玩家')
    await tick(guest,times[1]+65)
    await both(async p=>{
      await heading(p,'本局排名')
      await checkHeroes(p)
      const scores=await lobby(p).locator('.seats span').allInnerTexts()
      assert.match(scores[0],/^00:\d{2}\.\d{2}$/)
      assert.ok(scores[0]<scores[1],'shorter race time wins')
      assert.equal(await lobby(p).locator('.seats b').first().innerText(),'橘子')
    })
    console.log('PASS · custom track matching, local file vs URL, calibrated tempo and skate race')
  }finally{
    music.closeAllConnections()
    await new Promise(done=>music.close(done))
  }
  assert.deepEqual(errors,[])
}finally{
  await browser?.close()
  await relay.close()
}
