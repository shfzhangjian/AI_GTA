import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {initPets} from '../src/pets.js'
const browser=await chromium.launch({channel:'chrome',headless:true})
const url=pathToFileURL('index.html').href
const desktop={width:1440,height:900},mobile={width:390,height:844}
const errors=[]
const observe=p=>{
  p.setDefaultTimeout(5400)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
}
const snapshots=p=>p.evaluate(()=>['garden','progress','runs','mode','screen'].map(k=>localStorage['poffy2:'+k]))
const data=(p,k)=>p.evaluate(k=>JSON.parse(localStorage['poffy2:'+k]),k)
const pick=k=>'[data-do=pickPet][data-k="'+k+'"]'
const upgrade=k=>'[data-do=train][data-k="'+k+'"]'
const action='[data-do=petAction]'
const cast=p=>p.waitForSelector('#spellBanner:not([hidden])')
const idle=p=>p.waitForSelector('#grid[aria-busy=false]')
const shot=async(p,name)=>{
  await p.mouse.move(1,1)
  await p.screenshot({path:'preview/'+name+'.png'})
}
const layout=async p=>{
  const wrong=await p.evaluate(()=>[...document.querySelectorAll('dialog button')].filter(el=>{
    const r=el.getBoundingClientRect()
    return r.width&&(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
      document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')!==el)
  }).map(el=>[el.dataset.do,el.dataset.k]))
  assert.deepEqual(wrong,[],JSON.stringify(p.viewportSize())+' '+JSON.stringify(wrong))
}
mkdirSync('preview',{recursive:true})
try{
  const p=await browser.newPage({viewport:desktop,hasTouch:true,reducedMotion:'no-preference'})
  observe(p)
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  const start=await snapshots(p)
  await p.click('#petMap')
  assert.ok(await p.isDisabled(action))
  assert.ok(await p.isDisabled(upgrade(3)))
  await p.click(pick(2))
  await p.click(pick(4))
  assert.match(await p.innerText('#petSummary'),/冰焰旋风.*36/)
  await p.waitForTimeout(310)
  await shot(p,'萌宠大招')
  for(const [width,height] of [[1440,900],[768,1024],[600,400],[812,375],[375,667],[800,800],[320,480],[740,662],[390,844]]){
    await p.setViewportSize({width,height})
    await layout(p)
  }
  await shot(p,'手机萌宠')
  for(const [i,ks] of [[2,4],[0,5],[1,3]].entries()){
    if(i){
      await p.click('[data-demo=pets]')
      await p.setViewportSize(desktop)
      for(const k of ks)await p.click(pick(k))
    }
    await p.tap(action)
    await cast(p)
    await p.waitForTimeout(660)
    await shot(p,['手机冰焰旋风','星愿流心','雷鸣涌泉'][i])
    await p.waitForSelector('#spellBanner[hidden]',{state:'attached'})
    assert.deepEqual(await snapshots(p),start)
  }
  await p.click('#theater button[data-demo="40"]')
  await cast(p)
  await p.click('[data-demo=exit]')
  await p.waitForTimeout(1050)
  assert.deepEqual(await snapshots(p),start)
  await p.tap('#enter')
  const live=await snapshots(p)
  await p.keyboard.press('p')
  await p.click(pick(0))
  await p.click(action)
  await cast(p)
  await p.keyboard.press('Escape')
  assert.deepEqual(await snapshots(p),live)
  assert.equal(await p.isVisible('#journey'),false)
  await p.click('#power')
  await idle(p)
  const saved=(await data(p,'garden')).pets
  assert.ok(saved.charge.reduce((n,x)=>n+x,0)>=50)
  await p.reload()
  assert.deepEqual((await data(p,'garden')).pets,saved)
  await p.close()

  for(const [index,hp] of [130,3,130].entries()){
    const phone=index!==0
    const t=await browser.newPage({viewport:phone?mobile:desktop,hasTouch:true,reducedMotion:index?'reduce':'no-preference'})
    observe(t)
    const g=new Game('group',10,null,99)
    const profile={total:10000,seed:99,gems:18}
    const pets=initPets(profile)
    pets.charge.fill(24)
    pets.duos['05']=2
    g.boss.hp=hp
    if(index===2)g.boss.shield=18
    await t.addInitScript(({g,profile})=>{
      if(localStorage['poffy2:runs'])return
      const entries={mode:'group',screen:'play',runs:{group:g},garden:profile}
      for(const [k,v] of Object.entries(entries))localStorage['poffy2:'+k]=JSON.stringify(v)
    },{g,profile})
    await t.goto(url)
    const button=phone?'#petMobile':'#companions'
    const before=(await data(t,'runs')).group
    assert.equal(await t.innerText(button+' b'),'6')
    if(!index){
      await t.click('[data-view=tilt]')
      await t.waitForTimeout(530)
      await shot(t,'萌宠备战')
    }
    await t.tap(button)
    if(index===2){
      await t.tap(pick(5))
      await t.tap(action)
      await idle(t)
      await t.reload()
      const result=(await data(t,'runs')).group
      assert.equal(result.boss.hp,130)
      assert.equal(result.boss.shield,8)
      assert.ok(result.boss.ward)
      assert.equal((await data(t,'garden')).pets.charge[5],0)
      await t.close()
      continue
    }
    await t.tap(pick(0))
    await t.tap(upgrade(0))
    await t.tap(upgrade(0))
    assert.equal((await data(t,'garden')).gems,0)
    assert.equal((await data(t,'garden')).pets.charge[0],18)
    await t.tap(pick(5))
    await t.waitForTimeout(270)
    await layout(t)
    if(!index)await shot(t,'萌宠合击')
    await t.tap(action)
    if(!index){
      await cast(t)
      await t.waitForTimeout(646)
      await shot(t,'星月合击')
    }
    await idle(t)
    const now=await data(t,'garden')
    assert.equal(now.pets.duos['05'],3)
    assert.equal(now.pets.levels[0],3)
    assert.deepEqual(now.pets.charge,[0,24,24,24,24,0])
    if(index){
      assert.ok(await t.isVisible('.result [data-do=chest]'))
      assert.equal(now.chests.length,1)
      assert.equal(now.chests[0].big,true)
      assert.equal((await data(t,'runs')).group,undefined)
      await t.tap('.result [data-do=chest]')
      await t.waitForSelector('.treasury .drops')
      const claimed=await data(t,'garden')
      assert.equal(claimed.chests.length,0)
      assert.ok(claimed.gems>=12)
      assert.ok([1,2].includes(claimed.crystals))
      await t.tap('[data-do=collection]')
      await t.tap('[data-do=forms][data-k="0"]')
      await t.tap('[data-do=evolve][data-f="2"]')
      const evolved=await data(t,'garden')
      assert.equal(evolved.crystals,claimed.crystals-1)
      assert.equal(evolved.pets.active[0],2)
      await t.tap('dialog .close')
      await t.tap('dialog .close')
      assert.ok(await t.isVisible('.result [data-do=next]'))
      assert.equal(claimed.pets.duos['05'],3)
    }else{
      await t.reload()
      const restored=(await data(t,'runs')).group
      assert.equal(restored.boss.hp,100)
      assert.equal(restored.boss.count,before.boss.count)
      assert.equal(restored.boss.ward,true)
      assert.equal(restored.steps,before.steps+2)
      assert.equal(restored.score,300)
      assert.equal(now.total,10300)
      await t.click(button)
      await t.click(pick(0))
      await t.click(pick(5))
      assert.match(await t.innerText('#petSummary'),/Lv.2/)
      assert.equal(await t.isDisabled(action),true)
    }
    await t.close()
  }
  assert.deepEqual(errors,[])
  console.log('Pet panel, trials, touch, charge, pair tiers, ward, shield, persistence and final-blow chest passed')
}finally{await browser.close()}
