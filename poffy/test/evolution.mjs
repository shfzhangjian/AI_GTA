import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {initAdventure} from '../src/adventure.js'
import {initPets} from '../src/pets.js'
import {evolve,forms} from '../src/evolution.js'
const browser=await chromium.launch({channel:'chrome',headless:true})
const url=pathToFileURL('index.html').href
const desktop={width:1440,height:900},mobile={width:390,height:844}
const issues=[]
async function start(viewport,seed,reducedMotion='no-preference'){
  const p=await browser.newPage({viewport,hasTouch:true,reducedMotion})
  p.setDefaultTimeout(5500)
  p.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  if(seed)await p.addInitScript(values=>{
    if(!localStorage['poffy2:garden'])for(const [k,v] of Object.entries(values))localStorage['poffy2:'+k]=JSON.stringify(v)
  },seed)
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  return p
}
const btn=(action,k)=>'[data-do="'+action+'"]'+(k===undefined?'':'[data-k="'+k+'"]')
const form=f=>'[data-do=evolve][data-f="'+f+'"]'
const play=f=>'[data-do=tryForm][data-f="'+f+'"]'
const all=p=>p.evaluate(()=>['garden','progress','mode','screen','runs'].map(k=>localStorage['poffy2:'+k]))
const data=(p,key='garden')=>p.evaluate(k=>JSON.parse(localStorage['poffy2:'+k]),key)
const shot=async(p,name)=>{
  await p.mouse.move(1,1)
  await p.screenshot({path:'preview/'+name+'.png'})
}
async function layout(p){
  const wrong=await p.evaluate(()=>[...document.querySelectorAll('dialog button,dialog .perk,dialog .evoStatus,dialog .branch p')].filter(el=>{
    const r=el.getBoundingClientRect()
    return r.width&&(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||el.scrollWidth>el.clientWidth+2||
      el.tagName==='BUTTON'&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')!==el)
  }).map(el=>[el.dataset.do||el.className,el.innerText.slice(0,48),el.scrollWidth,el.clientWidth]))
  assert.deepEqual(wrong,[],JSON.stringify([p.viewportSize(),wrong]))
}
const actual=(boss,garden)=>({mode:boss.mode,screen:'play',runs:{[boss.mode]:boss},garden})
mkdirSync('preview',{recursive:true})
try{
  // Locked paths are safe to inspect. Every evolved art/attack uses a live render.
  const p=await start(desktop)
  const original=await all(p)
  await p.click('#petMap')
  for(let k=0;k<6;k++){
    await p.click(btn('forms',k))
    await p.waitForTimeout(280)
    assert.ok(await p.isDisabled(form(1)))
    for(const f of [1,2]){
      await layout(p)
      assert.equal(await p.locator('.habitat img').evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>140)),true)
      await p.tap(play(f))
      await p.waitForSelector('#spellBanner:not([hidden])')
      assert.ok((await p.innerText('#spellBanner')).includes(forms[k][f].name))
      assert.equal(await p.getAttribute('#spellBanner img','alt'),forms[k][f].species)
      if(!k||k===4){
        await p.waitForTimeout(512)
        await shot(p,forms[k][f].name)
      }
      await p.waitForSelector('#spellBanner[hidden]',{state:'attached'})
      await p.tap('[data-demo=exit]')
      await p.waitForSelector('dialog.evolution')
      await p.waitForTimeout(256)
    }
    await p.click('dialog .close')
    if(k===2)await p.setViewportSize(mobile)
  }
  assert.deepEqual(await all(p),original)
  await p.close()
  console.log('All twelve form trials, responsive dialog and unchanged saves passed')
  // A pre-evolution profile and two legacy unopened boss chests.
  const old={total:2000,seed:92,gems:18,pets:{levels:[1,1,1,1,1,1],charge:[17,4,0,3,7,2],duos:{'05':6}},seq:2,
    chests:[1,2].map(id=>({id,level:10,mode:'group',big:true,gems:12,amount:1,key:'hammer'}))}
  const t=await start(mobile,{garden:old},'reduce')
  await t.tap('#loot')
  await t.tap(btn('chest'))
  await layout(t)
  assert.equal((await data(t)).crystals,1)
  await t.reload()
  await t.tap('#loot')
  await t.tap(btn('chest'))
  assert.equal((await data(t)).crystals,2)
  await shot(t,'进化晶奖励')
  await t.tap(btn('collection'))
  await t.tap(btn('forms',0))
  assert.ok(await t.isDisabled(form(1)))
  await t.tap(btn('trainForm'))
  assert.ok(await t.isDisabled(form(2)))
  await t.tap(btn('trainForm'))
  for(const [width,height] of [[1440,900],[768,1024],[600,400],[812,375],[375,667],[800,800],[320,480],[740,662],[390,844]]){
    await t.setViewportSize({width,height})
    await layout(t)
    if(width===1440)await shot(t,'萌宠进化')
  }
  await t.tap(form(1))
  assert.equal((await data(t)).crystals,1)
  await shot(t,'手机进化')
  assert.ok(await t.isDisabled(form(1)))
  await t.tap(form(2))
  await t.tap(form(0))
  await t.tap(form(1))
  const upgraded=await data(t)
  assert.equal(upgraded.crystals,0)
  assert.equal(upgraded.pets.charge[0],17)
  assert.equal(upgraded.pets.duos['05'],6)
  assert.equal(upgraded.pets.unlocked[0],3)
  await t.reload()
  assert.deepEqual(await data(t),upgraded)
  await t.tap('#petMap')
  await t.tap(btn('forms',1))
  await t.tap(btn('trainForm'))
  await t.tap(btn('trainForm'))
  assert.ok(await t.isDisabled(form(1)))
  assert.match(await t.innerText(form(2)),/缺少/)
  await t.close()
  console.log('Mobile reward, migration, upgrade, unlocks, insufficient crystals and free switching passed')
  // Real boss board: changing forms must invalidate the tile cache without redealing the board.
  const game=new Game('group',40,null,16,83000)
  const profile=initAdventure({seed:16,total:83000,gems:88,crystals:12})
  const pets=initPets(profile)
  pets.levels.fill(3)
  pets.charge.fill(18)
  for(let k=0;k<6;k++)evolve(profile,k,1+k%2)
  const q=await start(desktop,actual(game,profile))
  const first=await data(q,'runs')
  await q.click('#companions')
  await q.waitForTimeout(350)
  await layout(q)
  await shot(q,'进化搭档')
  await q.setViewportSize(mobile)
  await layout(q)
  await q.tap(btn('forms',1))
  await q.waitForTimeout(305)
  await layout(q)
  await q.tap(form(1))
  await q.tap(btn('back'))
  await q.tap('dialog .close')
  assert.equal(await q.locator('#grid .cell[aria-label*=焰羽鸡]').count(),game.cells.filter(x=>x.k===1&&x.fx!=='rainbow').length)
  assert.deepEqual(await data(q,'runs'),first)
  await q.setViewportSize(desktop)
  await q.click('[data-view=tilt]')
  await q.waitForTimeout(2920)
  await shot(q,'进化棋盘')
  await q.click('#companions')
  await q.click(btn('pickPet',0))
  await q.click(btn('pickPet',5))
  await q.click(btn('petAction'))
  await q.waitForSelector('#spellBanner:not([hidden])')
  await q.waitForTimeout(626)
  await shot(q,'进化合击')
  await q.waitForSelector('#grid[aria-busy=false]')
  const after=(await data(q,'runs')).group
  assert.equal(after.boss.hp,game.boss.hp-47)
  assert.equal(after.boss.ward,2)
  assert.equal(after.steps,game.steps+2)
  assert.deepEqual((await data(q)).pets.charge,[0,18,18,18,18,0])
  await q.reload()
  assert.equal(await q.getAttribute('#warning img','alt'),forms[2][1].species)
  assert.equal((await data(q,'runs')).group.boss.ward,2)
  await q.close()
  assert.deepEqual(issues,[])
  console.log('Live board, saved forms, 3D evolved attack, mixed branches, duo effects and reload passed')
}finally{await browser.close()}
