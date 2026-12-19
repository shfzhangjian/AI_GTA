import {chromium} from 'playwright'
import {listen,lanAddress} from '../online/server.mjs'
import assert from 'node:assert/strict'
const active=process.env.GAME_URL
const lan=active?null:await listen({file:'index.html',host:lanAddress(),port:0,speed:process.argv.includes('quick')?5:1})
const url=active||lan.url
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
const log=[],errors=[]
async function connect(link,player){
 const tab=await browser.newPage({viewport:{width:1344,height:796}})
 tab.setDefaultTimeout(16000)
 tab.on('pageerror',e=>{errors.push(e.message);console.error(player,e.stack.slice(0,480))})
 tab.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('Console:',player,m.text().slice(0,230))}})
 tab.on('websocket',socket=>socket.on('framereceived',({payload})=>{
   let d=JSON.parse(payload)
   if(d.op==='room')log[player].room=d
   if(d.op==='state'){log[player].state=d;log[player].events.push(...d.events.map(x=>x.type))}
 }))
 log[player]={events:[]}
 await tab.goto(link)
 await tab.waitForSelector('#menu')
 return tab
}
const btn=(p,id)=>p.locator('[data-net="'+id+'"]').click()
const wait=ms=>new Promise(res=>setTimeout(res,ms))
const shot=(p,n)=>p.screenshot({path:'shots/'+n+'.png'})
try{
 console.log('LAN target',url)
 const a=await connect(url,0)
 await a.click('#multiplayer');await a.fill('#pilot','凌霄');await btn(a,'create')
 await a.waitForSelector('.lobby')
 let invite=await a.inputValue('.invite')
 assert(invite.startsWith(url+'#'))
 await btn(a,'switchmap')
 await a.waitForSelector('.netMap:has-text("霜月天桥")')
 const b=await connect(invite,1)
 await b.fill('#pilot','明澈');await btn(b,'join')
 await b.waitForSelector('.lobby')
 await btn(b,'side')
 await b.waitForSelector('.s1 .mySeat')
 await btn(b,'side');await b.waitForSelector('.s0 .mySeat')
 await btn(b,'pick-storm');await b.waitForSelector('[data-net="pick-storm"].picked')
 await btn(b,'ready');await a.waitForSelector('[data-net="begin"]:enabled')
 await shot(a,'lobby');await btn(a,'begin')
 await Promise.all([a.waitForSelector('#battle'),b.waitForSelector('#battle')])
 await wait(500)
 for(let r of log){
  let seats=r.room.players
  assert(seats.every(h=>h.team===0)&&seats[0].hero==='sun'&&seats[1].hero==='storm')
  assert(r.state.rows.filter(row=>row[34]).length===2)
 }
 const x=(peer,k)=>log[peer].state.rows.find(row=>row[34]===k)
 let orig=x(0,'凌霄')[3],orig2=x(0,'明澈')[3]
 await a.keyboard.down('d');await a.keyboard.down('w')
 await b.keyboard.down('d');await b.keyboard.down('w')
 await wait(900)
 assert(x(0,'凌霄')[3]>orig+30&&x(1,'明澈')[3]>orig2+30,'both players move')
 assert(Math.abs(x(1,'凌霄')[3]-x(0,'凌霄')[3])<195)
 await a.keyboard.press('g')
 await a.keyboard.press('q')
 await b.keyboard.press('x')
 await b.click('[data-go=item0]')
 await wait(440)
 assert.deepEqual(x(0,'明澈')[19],[0])
 await b.keyboard.press('Escape')
 await b.keyboard.up('d');await b.keyboard.up('w')
 await b.keyboard.down('d');await b.keyboard.down('w')
 await wait(process.argv.includes('quick')?140:3600)
 await a.keyboard.up('d');await a.keyboard.up('w')
 await b.keyboard.up('d');await b.keyboard.up('w')
 await a.keyboard.down('Space');await b.keyboard.down('Space')
 await a.keyboard.press('e');await b.keyboard.press('r')
 await wait(480);await shot(b,'network-2');await shot(a,'network-1')
 await a.keyboard.up('Space');await b.keyboard.up('Space')
 console.log('two players',log.map(r=>r.state.t),log[0].events.includes('cast'),x(0,'明澈')[19])
 assert(log[0].events.includes('cast')&&log[1].events.includes('cast'))
 const originalSlot=log[1].room.me
 await b.reload();await b.waitForSelector('#battle')
 await wait(380);assert.equal(log[1].room.me,originalSlot)
 console.log('Reload rejoined, room id retained. Errors:',errors)
 if(!process.argv.includes('short')){
   await Promise.all([a.waitForSelector('.sheet.over',{timeout:380000}),b.waitForSelector('.sheet.over',{timeout:380000})])
   let [s1,s2]=log.map(x=>x.state)
   console.log('end',s1.t,s1.score,s1.winner,s2.score,s2.winner)
   assert.equal(s1.winner,s2.winner);assert.deepEqual(s1.score,s2.score)
   await shot(b,'teamresult')
   await btnReset(a);await b.waitForSelector('.lobby')
   console.log('Reset ok')
 }
 await a.close();await b.close()
 assert.equal(errors.length,0)
}finally{await browser.close();lan?.stop()}
async function btnReset(p){await p.click('[data-go=again]');await p.waitForSelector('.lobby')}
