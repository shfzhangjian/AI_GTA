// Connect four isolated real clients and capture the two-tier and wide stage.
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {once} from 'node:events'
import {createRelay} from '../server/index.mjs'
import assert from 'node:assert/strict'

const relay=createRelay(),path='/tmp/beatshift3'
mkdirSync(path,{recursive:true})
relay.server.listen(0,'127.0.0.1')
await once(relay.server,'listening')
const url='http://127.0.0.1:'+relay.server.address().port
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--mute-audio']})
const errors=[],names=['火花','薄荷','小满','晴空'],heroes=['橘焰','霓猫','磁带','疾风']
try{
  const players=await Promise.all(names.map(async(name,i)=>{
    const viewport=[{width:1440,height:850},{width:390,height:844},{width:844,height:390},{width:1024,height:768}][i]
    const p=await browser.newPage({viewport,hasTouch:true})
    p.setDefaultTimeout(12000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(()=>{
      window.testTime=0
      window.AudioContext=class extends AudioContext{get currentTime(){return window.testTime}}
    })
    await p.goto(url)
    await p.waitForSelector('#loading.done',{state:'attached'})
    await p.click('#heroButton')
    await p.click('.crewCards button[data-id="'+i+'"]')
    await p.click('#multiButton')
    await p.click('.seg [data-party=net]')
    await p.fill('#alias',name)
    return p
  }))
  const [host,phone,land]=players
  const all=fn=>Promise.all(players.map(fn))
  const snap=(p,name)=>p.screenshot({path:path+'/four-'+name+'.png'})
  await host.click('#createRoom')
  await host.waitForSelector('.codeLine b')
  const code=await host.innerText('.codeLine b')
  for(const p of players.slice(1)){
    await p.fill('#roomCode',code)
    await p.click('#joinRoom')
    await p.waitForSelector('.codeLine b')
  }
  await all(async p=>{
    await p.waitForSelector('.seats div:nth-child(4)')
    assert.deepEqual(await p.locator('.seats small').evaluateAll(els=>els.map(e=>e.innerText.split(' · ')[0])),heroes)
    await p.getByRole('button',{name:'准备',exact:true}).click()
  })
  await all(p=>p.waitForFunction(()=>document.querySelectorAll('.seats .ok').length===4))
  await snap(phone,'lobby')
  await host.getByRole('button',{name:'开始比赛'}).click()
  await all(p=>p.waitForSelector('body[data-party=net] #partyScores section:nth-child(4)'))
  const advance=async(p,t)=>p.evaluate(async t=>{
    testTime=t
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  },t)
  await all(p=>advance(p,4.58))
  const start=await all(p=>p.locator('#progress b').evaluate(el=>4.58-64*parseFloat(el.style.transform.slice(7))))
  await all(async(p,i)=>{
    await advance(p,start[i]+1)
    await p.keyboard.press(['j','k','d','f'][i])
    await advance(p,start[i]+1.15)
  })
  await host.waitForTimeout(400)
  await all((p,i)=>advance(p,start[i]+1.24))
  await snap(host,'wide');await snap(phone,'phone');await snap(land,'land')
  await all(p=>advance(p,75))
  await all(p=>p.getByText('本局排名',{exact:true}).waitFor())
  assert.deepEqual(errors,[])
  console.log('PASS · 4 independent browsers, 4 heroes, synchronized start and results')
}finally{await browser.close();await relay.close()}
